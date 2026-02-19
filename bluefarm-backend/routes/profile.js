const express = require('express');
const { body, validationResult } = require('express-validator');

const auth = require('../middleware/auth');
const db = require('../config/db');
const { sendError, sendValidationError } = require('../utils/http');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.execute(
      'SELECT id, name, phone, state, region, primary_fish FROM farmers WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return sendError(res, 404, 'User profile not found', 'PROFILE_NOT_FOUND');
    }

    return res.json({ user: rows[0] });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to fetch profile', 'PROFILE_FETCH_FAILED');
  } finally {
    if (connection) connection.release();
  }
});

router.put(
  '/',
  auth,
  [
    body('name').optional().isString().trim().notEmpty(),
    body('state').optional().isString().trim().notEmpty(),
    body('region').optional().isString().trim().notEmpty(),
    body('primary_fish').optional().isString().trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationError(res, errors.array());
    }

    const updates = [];
    const values = [];

    ['name', 'state', 'region', 'primary_fish'].forEach((field) => {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(req.body[field]);
      }
    });

    if (updates.length === 0) {
      return sendError(res, 400, 'No profile fields provided', 'PROFILE_NO_UPDATES');
    }

    let connection;
    try {
      connection = await db.getConnection();
      values.push(req.user.id);

      await connection.execute(`UPDATE farmers SET ${updates.join(', ')} WHERE id = ?`, values);

      const [rows] = await connection.execute(
        'SELECT id, name, phone, state, region, primary_fish FROM farmers WHERE id = ?',
        [req.user.id]
      );

      return res.json({ user: rows[0] });
    } catch (err) {
      console.error(err);
      return sendError(res, 500, 'Failed to update profile', 'PROFILE_UPDATE_FAILED');
    } finally {
      if (connection) connection.release();
    }
  }
);

module.exports = router;
