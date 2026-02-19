const express = require('express');
const { body, query, validationResult } = require('express-validator');

const auth = require('../middleware/auth');
const sensorController = require('../controllers/sensorController');
const { sendValidationError } = require('../utils/http');

const router = express.Router();

function ensureValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendValidationError(res, errors.array());
  }
  return next();
}

router.get('/latest', auth, [query('pond_id').optional().isInt()], ensureValidation, sensorController.getLatest);

router.get(
  '/history',
  auth,
  [
    query('sensor_id').notEmpty().withMessage('sensor_id is required'),
    query('range').optional().isIn(['24h', '7d', '30d']),
    query('pond_id').optional().isInt(),
  ],
  ensureValidation,
  sensorController.getHistory
);

router.post(
  '/readings',
  auth,
  [
    body('sensor_id').notEmpty().withMessage('sensor_id is required'),
    body('value').isNumeric().withMessage('value must be numeric'),
    body('unit').optional().isString(),
    body('pond_id').optional({ nullable: true }).isInt(),
    body('recorded_at').optional({ nullable: true }).isISO8601(),
  ],
  ensureValidation,
  sensorController.addReading
);

module.exports = router;
