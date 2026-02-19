function sendError(res, status, message, code, details) {
  const payload = { message };
  if (code) payload.code = code;
  if (details) payload.details = details;
  return res.status(status).json(payload);
}

function sendValidationError(res, errors) {
  return sendError(res, 400, 'Validation failed', 'VALIDATION_ERROR', errors);
}

module.exports = {
  sendError,
  sendValidationError,
};
