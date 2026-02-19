const express = require('express');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');

const db = require('../config/db');
const auth = require('../middleware/auth');
const { signAuthToken } = require('../utils/jwt');
const { sendError, sendValidationError } = require('../utils/http');

const router = express.Router();

function buildUser(user) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    state: user.state,
    region: user.region,
    primary_fish: user.primary_fish,
  };
}

function checkValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    sendValidationError(res, errors.array());
    return false;
  }
  return true;
}

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('phone').trim().isMobilePhone('any').withMessage('Valid phone required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('state').trim().notEmpty().withMessage('State is required'),
    body('region').trim().notEmpty().withMessage('Region is required'),
    body('primary_fish').trim().notEmpty().withMessage('Primary fish is required'),
  ],
  async (req, res) => {
    if (!checkValidation(req, res)) return;

    const { name, phone, password, state, region, primary_fish } = req.body;

    let connection;
    try {
      connection = await db.getConnection();

      const [existingRows] = await connection.execute(
        'SELECT id FROM farmers WHERE phone = ?',
        [phone]
      );
      if (existingRows.length > 0) {
        return sendError(res, 409, 'Phone already registered', 'AUTH_PHONE_EXISTS');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const [result] = await connection.execute(
        `INSERT INTO farmers (name, phone, password, state, region, primary_fish)
         VALUES (?, ?, ?, ?, ?, ?)
         RETURNING id`,
        [name, phone, hashedPassword, state, region, primary_fish]
      );

      const [users] = await connection.execute('SELECT * FROM farmers WHERE id = ?', [result.insertId]);
      const user = users[0];
      const token = signAuthToken({ id: user.id, region: user.region });

      return res.status(201).json({ token, user: buildUser(user) });
    } catch (err) {
      console.error(err);
      return sendError(res, 500, 'Failed to register user', 'AUTH_REGISTER_FAILED');
    } finally {
      if (connection) connection.release();
    }
  }
);

router.post(
  '/login',
  [
    body('phone').trim().isMobilePhone('any').withMessage('Valid phone required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  async (req, res) => {
    if (!checkValidation(req, res)) return;

    const { phone, password } = req.body;

    let connection;
    try {
      connection = await db.getConnection();
      const [rows] = await connection.execute('SELECT * FROM farmers WHERE phone = ?', [phone]);

      if (rows.length === 0) {
        return sendError(res, 401, 'Invalid credentials', 'AUTH_INVALID_CREDENTIALS');
      }

      const user = rows[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return sendError(res, 401, 'Invalid credentials', 'AUTH_INVALID_CREDENTIALS');
      }

      const token = signAuthToken({ id: user.id, region: user.region });
      return res.json({ token, user: buildUser(user) });
    } catch (err) {
      console.error(err);
      return sendError(res, 500, 'Failed to login', 'AUTH_LOGIN_FAILED');
    } finally {
      if (connection) connection.release();
    }
  }
);

router.get('/me', auth, async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.execute('SELECT * FROM farmers WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return sendError(res, 404, 'User not found', 'AUTH_USER_NOT_FOUND');
    }

    return res.json({ user: buildUser(rows[0]) });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to fetch user', 'AUTH_ME_FAILED');
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
