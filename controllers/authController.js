// controllers/authController.js
import StoreManager from '../models/StoreManager.js';
import { generateToken } from '../utils/generateToken.js';

// @desc    Login store manager
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    // Validation
    if (!phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide phone number and password'
      });
    }

    // Find store manager with password
    const storeManager = await StoreManager.findOne({ phoneNumber })
      .select('+password');

    if (!storeManager) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone number or password'
      });
    }

    // Check password
    const isPasswordMatch = await storeManager.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid phone number or password'
      });
    }

    // Check account status
    if (storeManager.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Your account is not active'
      });
    }

    // Generate token
    const token = generateToken(storeManager._id);

    // Remove password from response
    const storeManagerObj = storeManager.toObject();
    delete storeManagerObj.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        ...storeManagerObj,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get current logged in store manager
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const storeManager = await StoreManager.findById(req.user._id)
      .select('-password');

    if (!storeManager) {
      return res.status(404).json({
        success: false,
        message: 'Store manager not found'
      });
    }

    res.json({
      success: true,
      data: storeManager
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};