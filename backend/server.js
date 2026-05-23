const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { testConnection, sequelize } = require('./config/db');
const { initSocket } = require('./services/socketService');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const customerRoutes = require('./routes/customerRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// Security Midlewares
app.use(helmet({
  contentSecurityPolicy: false // disable CSP for easier local loading of styles/scripts
}));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate Limiter to guard against brute-force attacks
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // limit each IP to 300 requests per windowMs
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', apiLimiter);

// Express parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads if Cloudinary is omitted and local mock is used
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/customers', customerRoutes);

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'Healthy',
    timestamp: new Date(),
    environment: process.env.NODE_ENV || 'development',
    systemName: 'XM Bakeries Kigali ERP Backend'
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('<h1>XM Bakeries Kigali API is running successfully.</h1>');
});

// Fallback handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Authenticate Database
    await testConnection();

    // 2. Synchronize Models & Autoseed if necessary
    const { User } = require('./models');
    const seedDB = require('./scripts/seed');
    
    // Sync tables. Using force: false to persist records across server restarts.
    await sequelize.sync({ force: false });
    console.log('[Database] Database tables synchronized.');

    // Autoseed Check
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('[Database] Empty tables detected. Automatically seeding initial records...');
      await seedDB();
    } else {
      console.log(`[Database] Database contains existing data (${userCount} users found). Seeding skipped.`);
    }

    // 3. Start Listening
    server.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`XM Bakeries Backend is online and listening!`);
      console.log(`Local Access:  http://localhost:${PORT}`);
      console.log(`Health Check:  http://localhost:${PORT}/api/health`);
      console.log(`WebSocket URL: ws://localhost:${PORT}`);
      console.log(`Environment:   ${process.env.NODE_ENV || 'development'}`);
      console.log(`======================================================\n`);
    });

  } catch (error) {
    console.error('[Server] Critical failure during startup process:', error);
    process.exit(1);
  }
};

startServer();
