import mongoose from 'mongoose';

const emailSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 10000
  },
  prediction: {
    type: String,
    enum: ['spam', 'ham'],
    required: true
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  label: {
    type: Number,
    enum: [0, 1],
    required: true
  },
  userFeedback: {
    type: String,
    enum: ['correct', 'incorrect', null],
    default: null
  },
  ipAddress: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
emailSchema.index({ createdAt: -1 });
emailSchema.index({ prediction: 1 });

const Email = mongoose.model('Email', emailSchema);

export default Email;
