require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hms';

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

// Health Check / Default Root
app.get('/', (req, res) => {
  res.json({ message: 'Hospital Management System (HMS) API is running.' });
});

// Database Connection & Server Startup
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB Database');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database connection error:', error.message);
    console.log('\n--- Troubleshooting MongoDB Connection ---');
    console.log('1. Make sure MongoDB Service is running locally (e.g. systemctl start mongod or via Services.msc on Windows)');
    console.log('2. Ensure MONGODB_URI in your server/.env is configured correctly');
    console.log('--------------------------------------------\n');
    
    // We will still start the server on a dummy mode or just exit. 
    // It's helpful if the server runs so we can test routes even with mock handlers, 
    // but in MERN it is best to just log error and allow user to restart.
    // For local resilience, let's start the Express server anyway, showing database error in status queries.
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT} (Database offline)`);
    });
  });

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});
