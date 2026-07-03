import express from 'express';
import bcrypt from 'bcryptjs';
import { users } from '../models/users.js';
import { sendPasswordResetEmail } from '../services/email.js';

const router = express.Router();

// In-memory reset tokens
const resetTokens = new Map();

// POST /api/password/forgot
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.json({ 
        success: true, 
        message: 'If an account exists with this email, you will receive a password reset link.' 
      });
    }
    
    const token = Math.random().toString(36).substring(2, 10) + 
                  Math.random().toString(36).substring(2, 10);
    
    resetTokens.set(token, { 
      userId: user.id, 
      expires: Date.now() + 3600000
    });
    
    console.log(`🔑 Password reset token generated for ${user.email}: ${token}`);
    
    const emailResult = await sendPasswordResetEmail(user.email, token);
    
    if (emailResult.success) {
      res.json({ 
        success: true, 
        message: 'Password reset link sent to your email address.' 
      });
    } else {
      console.error('❌ Failed to send reset email:', emailResult.error);
      res.status(500).json({ 
        error: 'Failed to send reset email. Please try again later.' 
      });
    }
    
  } catch (error) {
    console.error('❌ Password reset error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// POST /api/password/reset
router.post('/reset', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    
    const resetData = resetTokens.get(token);
    if (!resetData) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
    
    if (resetData.expires < Date.now()) {
      resetTokens.delete(token);
      return res.status(400).json({ error: 'Reset token has expired. Please request a new one.' });
    }
    
    const user = users.find(u => u.id === resetData.userId);
    if (!user) {
      resetTokens.delete(token);
      return res.status(404).json({ error: 'User not found' });
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    
    resetTokens.delete(token);
    
    console.log(`✅ Password reset successful for ${user.email}`);
    
    res.json({ 
      success: true, 
      message: 'Password reset successfully! You can now login with your new password.' 
    });
    
  } catch (error) {
    console.error('❌ Password reset error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// GET /api/password/verify/:token
router.get('/verify/:token', (req, res) => {
  try {
    const { token } = req.params;
    
    const resetData = resetTokens.get(token);
    if (!resetData) {
      return res.json({ valid: false, message: 'Invalid or expired token' });
    }
    
    if (resetData.expires < Date.now()) {
      resetTokens.delete(token);
      return res.json({ valid: false, message: 'Token has expired' });
    }
    
    res.json({ valid: true });
    
  } catch (error) {
    console.error('❌ Token verification error:', error);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

export default router;