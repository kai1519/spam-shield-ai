import express from 'express';
import axios from 'axios';
import mongoose from 'mongoose';
import Email from '../models/Email.js';
import { getRandomEmail, getRandomEmails, getDatasetStats } from '../utils/datasetLoader.js';
import statsTracker from '../utils/statsTracker.js';

const router = express.Router();

// Helper to check if DB is connected
const isDBConnected = () => mongoose.connection.readyState === 1;

// Predict spam/ham
router.post('/predict', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Email text is required' });
    }

    if (text.length > 10000) {
      return res.status(400).json({ error: 'Text exceeds maximum length of 10,000 characters' });
    }

    // Call Python ML API
    const mlResponse = await axios.post(`${process.env.ML_API_URL}/predict`, {
      text: text.trim()
    }, {
      timeout: 10000
    });

    const { prediction, label, confidence, input_length } = mlResponse.data;

    // Track statistics in memory
    statsTracker.addPrediction({
      text: text.trim(),
      prediction,
      label,
      confidence
    });

    // Save to database only if connected
    let emailId = null;
    if (isDBConnected()) {
      try {
        const email = await Email.create({
          text: text.trim(),
          prediction,
          label,
          confidence,
          ipAddress: req.ip
        });
        emailId = email._id;
      } catch (dbError) {
        console.warn('Failed to save to database:', dbError.message);
      }
    }

    res.status(200).json({
      id: emailId || 'no-db',
      prediction,
      label,
      confidence,
      input_length,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Prediction error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({ 
        error: 'ML service unavailable. Please ensure the Python API is running.' 
      });
    }

    res.status(500).json({ 
      error: 'Failed to process prediction',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Submit user feedback
router.post('/feedback/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { feedback } = req.body;

    if (!['correct', 'incorrect'].includes(feedback)) {
      return res.status(400).json({ error: 'Invalid feedback value' });
    }

    if (!isDBConnected()) {
      return res.status(200).json({ 
        message: 'Feedback received (database not available)',
        feedback 
      });
    }

    const email = await Email.findByIdAndUpdate(
      id,
      { userFeedback: feedback },
      { new: true }
    );

    if (!email) {
      return res.status(404).json({ error: 'Email record not found' });
    }

    res.status(200).json({ 
      message: 'Feedback recorded successfully',
      feedback: email.userFeedback 
    });

  } catch (error) {
    console.error('Feedback error:', error.message);
    res.status(500).json({ error: 'Failed to record feedback' });
  }
});

// Get statistics
router.get('/stats', async (req, res) => {
  try {
    // Use in-memory stats if DB is not connected
    if (!isDBConnected()) {
      return res.status(200).json(statsTracker.getStats());
    }

    const [totalCount, spamCount, hamCount, avgConfidence] = await Promise.all([
      Email.countDocuments(),
      Email.countDocuments({ prediction: 'spam' }),
      Email.countDocuments({ prediction: 'ham' }),
      Email.aggregate([
        { $group: { _id: null, avgConf: { $avg: '$confidence' } } }
      ])
    ]);

    const recentPredictions = await Email.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('text prediction confidence createdAt -_id');

    res.status(200).json({
      total: totalCount,
      spam: spamCount,
      ham: hamCount,
      averageConfidence: avgConfidence[0]?.avgConf || 0,
      recentPredictions
    });

  } catch (error) {
    console.error('Stats error:', error.message);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Health check for ML service
router.get('/health', async (req, res) => {
  try {
    const mlHealth = await axios.get(`${process.env.ML_API_URL}/`, {
      timeout: 5000
    });

    res.status(200).json({
      backend: 'healthy',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      mlService: mlHealth.data.status === 'ok' ? 'healthy' : 'unhealthy',
      mlModelLoaded: mlHealth.data.model_loaded
    });

  } catch (error) {
    res.status(200).json({
      backend: 'healthy',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      mlService: 'unavailable',
      mlModelLoaded: false
    });
  }
});

// Get random email example from dataset
router.get('/example/random', (req, res) => {
  try {
    const { type } = req.query; // 'spam', 'ham', or null for any
    const email = getRandomEmail(type);
    
    if (!email) {
      return res.status(404).json({ error: 'No emails found in dataset' });
    }

    res.status(200).json({
      text: email.text,
      actualLabel: email.label,
      isSpam: email.isSpam
    });
  } catch (error) {
    console.error('Random example error:', error.message);
    res.status(500).json({ error: 'Failed to get random example' });
  }
});

// Get multiple random examples
router.get('/examples', (req, res) => {
  try {
    const count = parseInt(req.query.count) || 10;
    const type = req.query.type; // 'spam', 'ham', or null
    
    const emails = getRandomEmails(count, type);
    
    res.status(200).json({
      count: emails.length,
      examples: emails.map(e => ({
        text: e.text,
        actualLabel: e.label,
        isSpam: e.isSpam
      }))
    });
  } catch (error) {
    console.error('Examples error:', error.message);
    res.status(500).json({ error: 'Failed to get examples' });
  }
});

// Get dataset statistics
router.get('/dataset/stats', (req, res) => {
  try {
    const stats = getDatasetStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error('Dataset stats error:', error.message);
    res.status(500).json({ error: 'Failed to get dataset statistics' });
  }
});

export default router;
