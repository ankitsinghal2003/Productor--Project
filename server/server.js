const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middlewares/errorHandler');
const path = require('path');

// Load environment variables first
const envResult = dotenv.config({ path: path.join(__dirname, '.env') });


// Initialize and validate Cloudinary configuration
const cloudinary = require('./config/cloudinary');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Health check
app.get('/api/health', (req, res) => {
  const cloudinaryConfigured = cloudinary.hasConfig && cloudinary.hasConfig();
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    cloudinary: cloudinaryConfigured ? 'configured' : 'not configured'
  });
});

// Cloudinary diagnostic endpoint (for debugging)
app.get('/api/cloudinary-check', (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  
  const diagnostics = {
    cloudName: {
      exists: !!cloudName,
      type: typeof cloudName,
      length: cloudName ? cloudName.length : 0,
      isEmpty: !cloudName || (typeof cloudName === 'string' && cloudName.trim() === ''),
      hasSpaces: cloudName && typeof cloudName === 'string' && (cloudName.startsWith(' ') || cloudName.endsWith(' ')),
      value: cloudName ? (cloudName.length > 0 ? `${cloudName.substring(0, 3)}...` : 'empty') : 'undefined'
    },
    apiKey: {
      exists: !!apiKey,
      type: typeof apiKey,
      length: apiKey ? apiKey.length : 0,
      isEmpty: !apiKey || (typeof apiKey === 'string' && apiKey.trim() === ''),
      hasSpaces: apiKey && typeof apiKey === 'string' && (apiKey.startsWith(' ') || apiKey.endsWith(' ')),
      value: apiKey ? (apiKey.length > 0 ? `${apiKey.substring(0, 3)}...` : 'empty') : 'undefined'
    },
    apiSecret: {
      exists: !!apiSecret,
      type: typeof apiSecret,
      length: apiSecret ? apiSecret.length : 0,
      isEmpty: !apiSecret || (typeof apiSecret === 'string' && apiSecret.trim() === ''),
      hasSpaces: apiSecret && typeof apiSecret === 'string' && (apiSecret.startsWith(' ') || apiSecret.endsWith(' ')),
      value: apiSecret ? (apiSecret.length > 0 ? `${apiSecret.substring(0, 3)}...` : 'empty') : 'undefined'
    },
    hasCloudinaryConfig: cloudinary.hasCloudinaryConfig && cloudinary.hasCloudinaryConfig(),
    isConfigured: cloudinary.hasConfig && cloudinary.hasConfig(),
    initError: cloudinary.getInitError && cloudinary.getInitError()
  };
  
  res.status(200).json(diagnostics);
});

// Error Handler Middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Verify Cloudinary configuration on startup
  const hasEnvVars = cloudinary.hasCloudinaryConfig && cloudinary.hasCloudinaryConfig();
  const cloudinaryConfigured = cloudinary.hasConfig && cloudinary.hasConfig();
  const initError = cloudinary.getInitError && cloudinary.getInitError();
  
  if (cloudinaryConfigured) {
    console.log('Cloudinary is configured and ready for image uploads');
  } else {
    console.log(' Cloudinary is NOT configured - image uploads will fail');
    // if (!hasEnvVars) {
    //   console.log('Missing environment variables in .env file');
    //   console.log('Required: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET');
    // } else if (initError) {
    //   // console.log(`Configuration error: ${initError}`);
    //   // console.log('Please verify your Cloudinary credentials are correct');
    // } else {
    //   console.log('Check your .env file for CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET');
    // }
    // console.log('   Visit http://localhost:' + PORT + '/api/cloudinary-check for detailed diagnostics');
  }
});