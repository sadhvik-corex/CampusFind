require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    imgSrc: ["'self'", 'data:', 'https:'],
  } },
}));
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'REUNITE API is running', timestamp: new Date().toISOString() }));
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/items', require('./src/routes/itemRoutes'));
app.use('/api/claims', require('./src/routes/claimRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.post('/api/setup-admin', async (req, res) => {
  if (process.env.NODE_ENV !== 'production' || req.get('x-admin-bootstrap-key') !== process.env.JWT_SECRET) return res.status(404).json({ success: false, message: 'Route not found' });
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    const passwordHash = await bcrypt.hash(password, 12);
    if (user) {
      user.name = name.trim();
      user.password = passwordHash;
      user.role = 'admin';
      await user.save();
    } else {
      await User.create({ name: name.trim(), email: normalizedEmail, password: passwordHash, role: 'admin' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Admin setup failed.' });
  }
});

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Request body must contain valid JSON.' });
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: 'The submitted data is invalid.', details: Object.values(err.errors).map(error => error.message) });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'The supplied ID or value is invalid.' });
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'A record with those details already exists.' });
  console.error(err);
  res.status(err.status && err.status < 500 ? err.status : 500).json({ success: false, message: err.status && err.status < 500 ? err.message : 'Server error. Please try again.' });
});

const PORT = process.env.PORT || 5000;
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error('Missing MONGODB_URI or JWT_SECRET. Copy .env.example to .env and configure it.');
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must contain at least 32 characters.');
  process.exit(1);
}
mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`REUNITE running on http://localhost:${PORT}`)))
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
