const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const db = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const auth = require('./middleware/auth');
const { JWT_FALLBACK } = require('./utils/jwt');
const { validateAIConfig } = require('./services/aiService');

const authRoutes = require('./routes/auth');
const sensorRoutes = require('./routes/sensors');
const marketRoutes = require('./routes/market');
const aiRoutes = require('./routes/ai');
const profileRoutes = require('./routes/profile');

const app = express();
app.set('trust proxy', 1);

function getCorsOrigin() {
  const raw = process.env.CORS_ORIGIN;
  if (!raw || raw === '*') return true;
  const origins = raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (origins.length === 0) return true;
  return origins;
}

if (!process.env.JWT_SECRET) {
  console.warn(`WARNING: JWT_SECRET is not set. Using fallback secret (${JWT_FALLBACK}).`);
}

// security middleware
app.use(helmet());

// logging
app.use(morgan(process.env.MORGAN_FORMAT || 'combined'));

// basic rate limiter
app.use(
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(cors({ origin: getCorsOrigin(), credentials: true }));
app.use(express.json({ limit: '12mb' }));
app.use(requestLogger);

app.get('/', (req, res) => {
  res.json({ message: 'BlueFarm API is running' });
});

app.get('/health', async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    await connection.query('SELECT 1');
    return res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    return res.status(500).json({ status: 'error', db: 'disconnected' });
  } finally {
    if (connection) connection.release();
  }
});

app.use('/auth', authRoutes);
app.use('/sensors', sensorRoutes);
app.use('/market', marketRoutes);
app.use('/ai', aiRoutes);
app.use('/profile', profileRoutes);

// Backward-compatible market endpoint for legacy frontend.
app.get('/prices', auth, async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.execute(
      `SELECT id, species, size, price, region, recorded_at AS updated_at
       FROM fish_prices
       ORDER BY recorded_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch prices', code: 'MARKET_FETCH_FAILED' });
  } finally {
    if (connection) connection.release();
  }
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found', code: 'ROUTE_NOT_FOUND' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error', code: 'INTERNAL_SERVER_ERROR' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  validateAIConfig();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
