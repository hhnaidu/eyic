const db = require('../config/db');
const { sendError } = require('../utils/http');

const RANGE_TO_SQL = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
};

async function getLatest(req, res) {
  const pondId = req.query.pond_id || null;
  let connection;

  try {
    connection = await db.getConnection();

    const params = [req.user.id];
    let pondFilter = '';
    if (pondId) {
      pondFilter = 'AND sr.pond_id = ?';
      params.push(pondId);
    }

    const [latestRows] = await connection.execute(
      `SELECT sr.sensor_id, sr.value, sr.unit, sr.recorded_at
       FROM sensor_readings sr
       INNER JOIN (
         SELECT sensor_id, MAX(recorded_at) AS max_recorded
         FROM sensor_readings
         WHERE farmer_id = ? ${pondFilter.replace('sr.', '')}
         GROUP BY sensor_id
       ) grouped
       ON sr.sensor_id = grouped.sensor_id AND sr.recorded_at = grouped.max_recorded
       WHERE sr.farmer_id = ? ${pondFilter}
       ORDER BY sr.sensor_id ASC`,
      pondId ? [req.user.id, pondId, req.user.id, pondId] : [req.user.id, req.user.id]
    );

    const results = [];
    for (const row of latestRows) {
      const trendParams = [req.user.id, row.sensor_id];
      let trendPond = '';
      if (pondId) {
        trendPond = 'AND pond_id = ?';
        trendParams.push(pondId);
      }

      const [trendRows] = await connection.execute(
        `SELECT value
         FROM sensor_readings
         WHERE farmer_id = ? AND sensor_id = ? ${trendPond}
         ORDER BY recorded_at DESC
         LIMIT 8`,
        trendParams
      );

      results.push({
        id: row.sensor_id,
        value: Number(row.value),
        unit: row.unit || '',
        recorded_at: row.recorded_at,
        trend: trendRows.map((item) => Number(item.value)).reverse(),
      });
    }

    return res.json(results);
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to fetch latest sensor values', 'SENSOR_LATEST_FAILED');
  } finally {
    if (connection) connection.release();
  }
}

async function getHistory(req, res) {
  const sensorId = req.query.sensor_id;
  const range = req.query.range || '24h';
  const pondId = req.query.pond_id || null;

  if (!sensorId) {
    return sendError(res, 400, 'sensor_id is required', 'SENSOR_ID_REQUIRED');
  }

  if (!RANGE_TO_SQL[range]) {
    return sendError(res, 400, 'range must be one of 24h, 7d, 30d', 'SENSOR_RANGE_INVALID');
  }

  let connection;
  try {
    connection = await db.getConnection();

    const params = [req.user.id, sensorId];
    let pondFilter = '';
    if (pondId) {
      pondFilter = 'AND pond_id = ?';
      params.push(pondId);
    }

    const [rows] = await connection.execute(
      `SELECT recorded_at AS ts, value
       FROM sensor_readings
       WHERE farmer_id = ?
         AND sensor_id = ?
         ${pondFilter}
         AND recorded_at >= NOW() - (?::interval)
       ORDER BY recorded_at ASC`,
      [...params, RANGE_TO_SQL[range]]
    );

    return res.json({
      sensor_id: sensorId,
      points: rows.map((row) => ({ ts: row.ts, value: Number(row.value) })),
    });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to fetch sensor history', 'SENSOR_HISTORY_FAILED');
  } finally {
    if (connection) connection.release();
  }
}

async function addReading(req, res) {
  const { sensor_id: sensorId, value, unit = '', pond_id: pondId = null, recorded_at: recordedAt = null } = req.body;

  if (!sensorId || typeof value !== 'number') {
    return sendError(res, 400, 'sensor_id and numeric value are required', 'SENSOR_READING_INVALID');
  }

  let connection;
  try {
    connection = await db.getConnection();

    const [result] = await connection.execute(
      `INSERT INTO sensor_readings (farmer_id, pond_id, sensor_id, value, unit, recorded_at)
       VALUES (?, ?, ?, ?, ?, COALESCE(?, NOW()))
       RETURNING id`,
      [req.user.id, pondId, sensorId, value, unit, recordedAt]
    );

    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    return sendError(res, 500, 'Failed to save sensor reading', 'SENSOR_READING_FAILED');
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  getLatest,
  getHistory,
  addReading,
};
