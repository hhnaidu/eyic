const express = require('express');

const auth = require('../middleware/auth');
const db = require('../config/db');
const { sendError } = require('../utils/http');

const router = express.Router();

router.get('/prices', auth, async (req, res) => {
  const region = (req.query.region || req.user.region || '').trim();

  let connection;
  try {
    connection = await db.getConnection();

    let rows;
    if (region) {
      [rows] = await connection.execute(
        `SELECT id, species, size, price, region, recorded_at AS updated_at
         FROM fish_prices
         WHERE region = ?
         ORDER BY recorded_at DESC`,
        [region]
      );
    } else {
      [rows] = await connection.execute(
        `SELECT id, species, size, price, region, recorded_at AS updated_at
         FROM fish_prices
         ORDER BY recorded_at DESC`
      );
    }

    return res.json({ prices: rows });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to fetch market prices', 'MARKET_FETCH_FAILED');
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
