// controllers/passwordController.js
import StoreManager from '../models/StoreManager.js';
import { sendResetOTP } from '../utils/sendSMS.js';
import crypto from 'crypto';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    Forgot password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    const storeManager = await StoreManager.findOne({ phoneNumber });

    if (!storeManager) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this phone number'
      });
    }

    // Check if phone is verified
    if (!storeManager.phoneVerified) {
      return res.status(400).json({
        success: false,
        message: 'Phone number not verified. Please verify your phone first.'
      });
    }

    // Generate reset OTP
    const otp = generateOTP();
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');
    
    // Save reset token
    storeManager.resetPasswordToken = hashedOTP;
    storeManager.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await storeManager.save({ validateBeforeSave: false });

    // Send OTP via SMS
    const smsResult = await sendResetOTP(phoneNumber, otp);

    if (!smsResult.success) {
      storeManager.resetPasswordToken = undefined;
      storeManager.resetPasswordExpire = undefined;
      await storeManager.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      });
    }

    res.json({
      success: true,
      message: 'OTP sent to your phone number'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Reset password with OTP
// @route   PUT /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const { phoneNumber, otp, password } = req.body;

    // Find store manager with valid reset token
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');
    
    const storeManager = await StoreManager.findOne({
      phoneNumber,
      resetPasswordToken: hashedOTP,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!storeManager) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Set new password
    storeManager.password = password;
    storeManager.resetPasswordToken = undefined;
    storeManager.resetPasswordExpire = undefined;
    storeManager.loginAttempts = 0;
    storeManager.lockUntil = undefined;
    
    await storeManager.save();

    res.json({
      success: true,
      message: 'Password reset successfully. You can now login with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Change password (logged in user)
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const storeManager = await StoreManager.findById(req.user._id).select('+password');

    if (!storeManager) {
      return res.status(404).json({
        success: false,
        message: 'Store manager not found'
      });
    }

    // Check current password
    const isMatch = await storeManager.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    storeManager.password = newPassword;
    await storeManager.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};