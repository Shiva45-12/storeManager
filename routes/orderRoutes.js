// routes/orderRoutes.js
import express from 'express';
const router = express.Router();

// Import controllers
import { 
  getAllOrders, 
  createOrder, 
  getDashboardStats,
  getOrderById,
  updateOrderStatus 
} from '../controllers/orderController.js';

import { protect } from '../middlewares/authMiddleware.js';

// Test route (no auth needed)
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Orders API test route working!'
  });
});

// Protected routes
router.use(protect);

// Order routes
router.get('/', getAllOrders);
router.post('/', createOrder);
router.get('/dashboard/stats', getDashboardStats);
router.get('/:id', getOrderById);
router.put('/:id/status', updateOrderStatus);

export default router;