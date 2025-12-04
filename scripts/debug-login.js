// scripts/debug-login.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const debugLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');

    // Define schema
    const storeManagerSchema = new mongoose.Schema({
      storeId: String,
      phoneNumber: String,
      password: String
    });

    const StoreManager = mongoose.model('StoreManager', storeManagerSchema);

    // Find user
    const user = await StoreManager.findOne({ phoneNumber: '+919876543210' })
      .select('+password');
    
    if (!user) {
      console.log('❌ User not found in database');
      return;
    }

    console.log('\n📊 USER FOUND IN DATABASE:');
    console.log('Phone:', user.phoneNumber);
    console.log('Password (hashed):', user.password);
    console.log('Password length:', user.password.length);
    
    // Test password
    const testPasswords = [
      '123456',
      'Password123', 
      'password123',
      'Password@123',
      'Admin@123'
    ];
    
    console.log('\n🔍 Testing passwords:');
    for (const pass of testPasswords) {
      const isMatch = await bcrypt.compare(pass, user.password);
      console.log(`"${pass}": ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}`);
    }

    // Check if password starts with bcrypt pattern
    console.log('\n🔍 Password hash analysis:');
    console.log('Starts with $2a$:', user.password.startsWith('$2a$'));
    console.log('Starts with $2b$:', user.password.startsWith('$2b$'));
    console.log('Starts with $2y$:', user.password.startsWith('$2y$'));

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

debugLogin();