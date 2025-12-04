// debug-routes.js
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Test route working' });
});

// Debug order route
app.get('/api/orders/debug', (req, res) => {
  console.log('DEBUG: /api/orders called');
  res.json({
    success: true,
    message: 'Debug route working',
    reqHeaders: req.headers,
    reqQuery: req.query
  });
});

const PORT = 5001;

app.listen(PORT, () => {
  console.log(`🔍 Debug server on port ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}/test`);
  console.log(`🔗 http://localhost:${PORT}/api/orders/debug`);
});