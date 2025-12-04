// scripts/seed-user.js - Updated
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const seedTestUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Schema definition
    const storeManagerSchema = new mongoose.Schema({
      storeId: String,
      phoneNumber: String,
      password: String,
      storeName: String
    });
    
    const StoreManager = mongoose.model('StoreManager', storeManagerSchema);
    
    // Delete existing
    await StoreManager.deleteMany({});
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);
    
    // Create user with storeId
    await StoreManager.create({
      storeId: 'STORE001',  // ✅ IMPORTANT: Add storeId
      phoneNumber: '+919876543210',
      password: hashedPassword,
      storeName: 'My Store'
    });
    
    console.log('✅ User created with storeId: STORE001');
    
    mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

seedTestUser();