import 'dotenv/config';
import supabase from './supabaseClient.js';
import express from 'express';
import cors from 'cors';
import studentVerificationRoutes from './routes/studentVerification.js';
import adminRoutes from './routes/admin.js';
import contentRoutes from './routes/content.js';
import studentOrderRoutes from './routes/student-orders.js';
import rewardsRoutes from './routes/rewards.js';
// ==========================================
// EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10kb' }));

app.use(express.urlencoded({
  extended: true,
  limit: '10kb',
}));

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'KainTap API is running.',
  });
});

// ==========================================
// ROUTES
// ==========================================

app.use(
  '/api/student-verification',
  studentVerificationRoutes
);
app.use('/api/student-orders', studentOrderRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/rewards', rewardsRoutes);

app.get('/api/test-supabase', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('id')
      .limit(1);

    if (error) {
      console.error('SUPABASE TEST FAILED:', error);

      return res.status(500).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return res.json({
      success: true,
      message: 'Supabase connection successful.',
    });

  } catch (error) {
    console.error('SUPABASE CONNECTION ERROR:', error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});
// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error('Server error:', err);

  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('================================');
  console.log('KainTap Backend Started');
  console.log(`Server running on port ${PORT}`);
  console.log('Student Verification API Ready');
  console.log('================================');
});