// controllers/orderController.js
import Order from '../models/Order.js'; // ✅ Add this import

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  try {
    const storeId = req.user?.storeId || 'STORE001'; // Default if no auth
    const { customer, items, paymentMethod, notes } = req.body;
    
    console.log('Creating order for store:', storeId);
    console.log('Order data:', req.body);
    
    // Validation
    if (!customer || !customer.name || !customer.phone) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and phone are required'
      });
    }
    
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required'
      });
    }
    
    // Calculate item totals
    const itemsWithTotals = items.map(item => ({
      productName: item.productName,
      quantity: item.quantity || 1,
      price: item.price || 0,
      total: (item.price || 0) * (item.quantity || 1)
    }));
    
    // Calculate total amount
    const totalAmount = itemsWithTotals.reduce((sum, item) => sum + item.total, 0);
    
    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(3, '0')}`;
    
    console.log('Generated order number:', orderNumber);
    console.log('Total amount:', totalAmount);
    
    // Create order with all required fields
    const orderData = {
      orderNumber,
      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        address: customer.address || ''
      },
      items: itemsWithTotals,
      totalAmount,
      storeId,
      status: 'pending',
      paymentMethod: paymentMethod || 'cash',
      notes: notes || ''
    };
    
    console.log('Order data to save:', orderData);
    
    const order = await Order.create(orderData);
    
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
    
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
export const getAllOrders = async (req, res) => {
  try {
    const storeId = req.user?.storeId || 'STORE001';
    
    console.log('Getting orders for store:', storeId);
    
    const orders = await Order.find({ storeId })
      .sort({ createdAt: -1 });
    
    // Get counts
    const counts = {
      all: await Order.countDocuments({ storeId }),
      pending: await Order.countDocuments({ storeId, status: 'pending' }),
      confirmed: await Order.countDocuments({ storeId, status: 'confirmed' }),
      delivered: await Order.countDocuments({ storeId, status: 'delivered' })
    };
    
    res.json({
      success: true,
      message: 'Orders fetched successfully',
      data: orders,
      counts
    });
    
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get dashboard statistics - ✅ ADD THIS FUNCTION
// @route   GET /api/orders/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    const storeId = req.user?.storeId || 'STORE001';
    
    console.log('Getting dashboard stats for store:', storeId);
    
    const [
      totalOrders,
      pendingOrders,
      confirmedOrders,
      deliveredOrders,
      recentOrders
    ] = await Promise.all([
      Order.countDocuments({ storeId }),
      Order.countDocuments({ storeId, status: 'pending' }),
      Order.countDocuments({ storeId, status: 'confirmed' }),
      Order.countDocuments({ storeId, status: 'delivered' }),
      Order.find({ storeId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderNumber customer.name items totalAmount status createdAt')
    ]);
    
    res.json({
      success: true,
      data: {
        counts: {
          totalOrders,
          pendingOrders,
          confirmedOrders,
          deliveredOrders
        },
        recentOrders
      }
    });
    
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const storeId = req.user?.storeId || 'STORE001';
    const order = await Order.findOne({ 
      _id: req.params.id, 
      storeId 
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      data: order
    });
    
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
export const updateOrderStatus = async (req, res) => {
  try {
    const storeId = req.user?.storeId || 'STORE001';
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'processing', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }
    
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, storeId },
      { status },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Order status updated',
      data: order
    });
    
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};