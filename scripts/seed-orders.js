// scripts/seed-orders.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
    
    // Order Schema
    const orderSchema = new mongoose.Schema({
      orderNumber: String,
      customer: Object,
      storeId: String,
      items: Array,
      totalAmount: Number,
      status: String
    });
    
    const Order = mongoose.model('Order', orderSchema);
    
    // Clear existing orders
    await Order.deleteMany({});
    console.log('🗑️ Cleared existing orders');
    
    // Create sample orders
    const orders = await Order.create([
      {
        orderNumber: 'ORD-001',
        customer: {
          name: 'Rahul Sharma',
          phone: '+919876543211',
          email: 'rahul@example.com',
          address: '123 Main Street, Mumbai'
        },
        storeId: 'STORE001',
        items: [
          {
            productName: 'Wireless Headphones',
            quantity: 2,
            price: 1999,
            total: 3998
          },
          {
            productName: 'Phone Case',
            quantity: 1,
            price: 499,
            total: 499
          }
        ],
        totalAmount: 4497,
        status: 'pending'
      },
      {
        orderNumber: 'ORD-002',
        customer: {
          name: 'Priya Patel',
          phone: '+919876543212',
          email: 'priya@example.com',
          address: '456 Oak Avenue, Delhi'
        },
        storeId: 'STORE001',
        items: [
          {
            productName: 'Laptop Bag',
            quantity: 1,
            price: 1499,
            total: 1499
          },
          {
            productName: 'Wireless Mouse',
            quantity: 1,
            price: 599,
            total: 599
          }
        ],
        totalAmount: 2098,
        status: 'confirmed'
      },
      {
        orderNumber: 'ORD-003',
        customer: {
          name: 'Amit Kumar',
          phone: '+919876543213',
          email: 'amit@example.com',
          address: '789 Pine Road, Bangalore'
        },
        storeId: 'STORE001',
        items: [
          {
            productName: 'Smart Watch',
            quantity: 1,
            price: 5999,
            total: 5999
          },
          {
            productName: 'Screen Protector',
            quantity: 2,
            price: 299,
            total: 598
          },
          {
            productName: 'Charger',
            quantity: 1,
            price: 999,
            total: 999
          }
        ],
        totalAmount: 7596,
        status: 'delivered'
      }
    ]);
    
    console.log(`✅ Created ${orders.length} sample orders`);
    console.log('\n📊 Sample Orders Created:');
    orders.forEach(order => {
      console.log(`   ${order.orderNumber}: ${order.customer.name} - ${order.status} - ₹${order.totalAmount}`);
    });
    
    console.log('\n🎯 Ready to test!');
    console.log('1. Login with: phone: +919876543210, password: 123456');
    console.log('2. Use token to access: GET /api/orders');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

seedOrders();