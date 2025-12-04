// middlewares/authMiddleware.js
import { verifyToken } from '../utils/generateToken.js';
import StoreManager from '../models/StoreManager.js';

export const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Please login to access this resource'
    });
  }
  
  try {
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    
    const storeManager = await StoreManager.findById(decoded.id).select('-password');
    
    if (!storeManager) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    req.user = storeManager;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }
};