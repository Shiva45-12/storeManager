// utils/sendSMS.js
import twilio from 'twilio';

// Initialize Twilio client
const client = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export const sendSMS = async (phoneNumber, message) => {
  try {
    if (!client) {
      console.log('Twilio not configured. SMS would be sent to:', phoneNumber);
      console.log('Message:', message);
      return { success: true, simulated: true };
    }

    const response = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
    
    console.log(`SMS sent to ${phoneNumber}: ${response.sid}`);
    return { success: true, messageId: response.sid };
  } catch (error) {
    console.error('SMS sending failed:', error.message);
    return { success: false, error: error.message };
  }
};

export const sendOTP = async (phoneNumber, otp) => {
  const message = `Your Store Manager login OTP is: ${otp}. Valid for 10 minutes.`;
  return await sendSMS(phoneNumber, message);
};

export const sendResetOTP = async (phoneNumber, otp) => {
  const message = `Your password reset OTP is: ${otp}. Valid for 10 minutes.`;
  return await sendSMS(phoneNumber, message);
};