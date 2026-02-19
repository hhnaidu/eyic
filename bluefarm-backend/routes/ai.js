const express = require('express');
const { body, validationResult } = require('express-validator');

const auth = require('../middleware/auth');
const aiService = require('../services/aiService');
const { sendError, sendValidationError } = require('../utils/http');
const db = require('../config/db');

const router = express.Router();

function ensureValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    sendValidationError(res, errors.array());
    return false;
  }
  return true;
}

function mapAIError(res, err) {
  console.error(err);
  if (err.code === 'AI_MISSING_KEY') {
    return sendError(res, 500, err.message, err.code);
  }
  if (err.code === 'AI_UNSUPPORTED_PROVIDER_FEATURE') {
    return sendError(res, 400, err.message, err.code);
  }
  return sendError(res, 502, 'AI upstream request failed', 'AI_UPSTREAM_FAILED');
}

router.post(
  '/advisor',
  auth,
  [body('message').trim().notEmpty().withMessage('message is required'), body('speed').optional().isIn(['fast', 'pro', 'think'])],
  async (req, res) => {
    if (!ensureValidation(req, res)) return;

    try {
      const result = await aiService.advisor(req.body.message, req.body.speed || 'fast');
      return res.json(result);
    } catch (err) {
      return mapAIError(res, err);
    }
  }
);

router.post(
  '/diagnosis',
  auth,
  [
    body('imageBase64').notEmpty().withMessage('imageBase64 is required'),
    body('mimeType').optional().isString(),
    body('prompt').optional().isString(),
  ],
  async (req, res) => {
    if (!ensureValidation(req, res)) return;

    try {
      const result = await aiService.diagnosis(req.body);
      return res.json(result);
    } catch (err) {
      return mapAIError(res, err);
    }
  }
);

router.post(
  '/generator',
  auth,
  [body('prompt').trim().notEmpty().withMessage('prompt is required'), body('aspectRatio').optional().isString()],
  async (req, res) => {
    if (!ensureValidation(req, res)) return;

    try {
      const result = await aiService.generator(req.body);
      return res.json(result);
    } catch (err) {
      return mapAIError(res, err);
    }
  }
);

router.post(
  '/market-enrich',
  auth,
  [body('region').trim().notEmpty().withMessage('region is required')],
  async (req, res) => {
    if (!ensureValidation(req, res)) return;

    try {
      const result = await aiService.marketEnrich(req.body.region);
      let connection;
      try {
        connection = await db.getConnection();
        await connection.execute(
          'INSERT INTO market_price_audit (region, payload_json) VALUES (?, ?::jsonb)',
          [req.body.region, JSON.stringify(result)]
        );
      } catch (auditErr) {
        console.error('Failed to write market_price_audit:', auditErr);
      } finally {
        if (connection) connection.release();
      }
      return res.json(result);
    } catch (err) {
      return mapAIError(res, err);
    }
  }
);

module.exports = router;
