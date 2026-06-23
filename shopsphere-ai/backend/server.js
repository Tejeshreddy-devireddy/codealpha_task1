/**
 * ShopSphere AI - Express Server
 * Main application entry point
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

// Import Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');

// Connect to Database
connectDB();

const app = express();

// ==============================
// Middleware
// ==============================
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500', '*'],
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// ==============================
// API Routes
// ==============================
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// ==============================
// Health Check
// ==============================
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ShopSphere AI API is running 🚀',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ==============================
// Serve Frontend
// ==============================
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ==============================
// Error Handler
// ==============================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════╗
  ║    ShopSphere AI Backend Server    ║
  ║    Running on port ${PORT}            ║
  ║    Environment: ${process.env.NODE_ENV}      ║
  ╚════════════════════════════════════╝
  `);
});
