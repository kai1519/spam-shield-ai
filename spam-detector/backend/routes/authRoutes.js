import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';

const router = express.Router();

// In-memory user storage (when MongoDB is not available)
const inMemoryUsers = new Map();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

// Helper to check if DB is connected
const isDBConnected = () => {
  try {
    return require('mongoose').connection.readyState === 1;
  } catch {
    return false;
  }
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if using in-memory storage
    if (!isDBConnected()) {
      // In-memory storage
      if (inMemoryUsers.has(email)) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = {
        id: Date.now().toString(),
        username,
        email,
        password: hashedPassword,
        createdAt: new Date()
      };

      inMemoryUsers.set(email, user);

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
      });

      return res.status(201).json({
        message: 'User registered successfully',
        token,
        user: { id: user.id, username: user.username, email: user.email }
      });
    }

    // Database storage
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Email or username already exists' });
    }

    const user = await User.create({ username, email, password });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check in-memory storage first
    if (!isDBConnected()) {
      const user = inMemoryUsers.get(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const bcrypt = await import('bcryptjs');
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
      });

      return res.status(200).json({
        message: 'Login successful',
        token,
        user: { id: user.id, username: user.username, email: user.email }
      });
    }

    // Database storage
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });

    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    if (!isDBConnected()) {
      const user = inMemoryUsers.get(email);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      user.resetPasswordToken = resetTokenHash;
      user.resetPasswordExpires = Date.now() + 3600000; // 1 hour

      // In production, send email here
      return res.status(200).json({
        message: 'Password reset token generated',
        resetToken // Only for development - remove in production
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // In production, send email with reset link
    res.status(200).json({
      message: 'Password reset email sent',
      resetToken // Only for development
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

    if (!isDBConnected()) {
      let foundUser = null;
      for (const user of inMemoryUsers.values()) {
        if (user.resetPasswordToken === resetTokenHash && user.resetPasswordExpires > Date.now()) {
          foundUser = user;
          break;
        }
      }

      if (!foundUser) {
        return res.status(400).json({ error: 'Invalid or expired token' });
      }

      const bcrypt = await import('bcryptjs');
      foundUser.password = await bcrypt.hash(newPassword, 10);
      foundUser.resetPasswordToken = undefined;
      foundUser.resetPasswordExpires = undefined;

      return res.status(200).json({ message: 'Password reset successful' });
    }

    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successful' });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (!isDBConnected()) {
      const user = Array.from(inMemoryUsers.values()).find(u => u.email === decoded.email);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      return res.status(200).json({
        user: { id: user.id, username: user.username, email: user.email, profilePicture: user.profilePicture }
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.status(200).json({ user });

  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Update or remove profile picture
router.post('/profile-picture', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    // Allow empty string or null to remove the picture
    const profilePicture = req.body.profilePicture ?? null;

    if (!isDBConnected()) {
      const user = Array.from(inMemoryUsers.values()).find(u => u.email === decoded.email);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      user.profilePicture = profilePicture || null;
      
      return res.status(200).json({
        message: profilePicture ? 'Profile picture updated' : 'Profile picture removed',
        user: { id: user.id, username: user.username, email: user.email, profilePicture: user.profilePicture }
      });
    }

    const user = await User.findByIdAndUpdate(
      decoded.id,
      { profilePicture: profilePicture || null },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: profilePicture ? 'Profile picture updated' : 'Profile picture removed',
      user
    });

  } catch (error) {
    console.error('Profile picture update error:', error);
    res.status(500).json({ error: 'Failed to update profile picture' });
  }
});

export default router;
