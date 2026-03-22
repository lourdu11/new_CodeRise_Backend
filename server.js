const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');
const path = require('path');

dotenv.config();

// Connect DB
connectDB();

const app = express();

// Middleware
app.use(express.json());

// Production Proxy & CORS Configuration
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173', // Local Dev
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

// Security
app.use(helmet({
  crossOriginResourcePolicy: false,
}));

app.use(morgan('dev'));

// Static uploads
app.use('/uploads', (req, res, next) => {
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Rate limit
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use('/api/', limiter);

// Routes
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Detailed Status Check
app.get('/api/status', async (req, res) => {
  const mongoose = require('mongoose');
  const Project = require('./models/Project');
  try {
    const projectCount = await Project.countDocuments();
    res.json({
      status: 'Backend Running 🚀',
      database: mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌',
      dbName: mongoose.connection.name,
      projectsInDB: projectCount
    });
  } catch (err) {
    res.status(500).json({ status: 'Error', error: err.message });
  }
});

// Root route
app.get('/', (req, res) => {
  res.send('CodeRise Backend Running 🚀');
});

// Error handler
app.use(errorHandler);

// Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});