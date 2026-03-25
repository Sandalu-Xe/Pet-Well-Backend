const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const petRoutes = require('./routes/petRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const productRoutes = require('./routes/productRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');

const app = express();

// ── Middleware ──
app.use(cors({
  origin: '*', // Allow all origins for dev, restrict in prod
  credentials: true
}));
app.use(express.json());

// ── Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/products', productRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/feedback', feedbackRoutes);

// ── Health Check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PetWell Backend is running!' });
});

// ── Error Handler ──
app.use((err, req, res, next) => {
  console.error('[Error]:', err.message || err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

const { supabaseAdmin } = require('./config/supabase');

// ── Start Server ──
const PORT = process.env.PORT || 5000;

// Test the connection before listening
supabaseAdmin.from('users').select('id').limit(1).then(({ error }) => {
  if (error) {
    console.error('❌ Failed to connect to Supabase:', error.message);
  } else {
    console.log('✅ Backend successfully connected to Supabase database!');
  }
  
  app.listen(PORT, () => {
    console.log(`🐾 PetWell Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('❌ Connection error:', err.message);
});
