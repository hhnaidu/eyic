const { verifyAuthToken } = require('../utils/jwt');
const { sendError } = require('../utils/http');

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return sendError(res, 401, 'No token provided', 'AUTH_MISSING_TOKEN');
  }

  const token = header.split(' ')[1];

  try {
    const decoded = verifyAuthToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    return sendError(res, 401, 'Invalid token', 'AUTH_INVALID_TOKEN');
  }
}

module.exports = auth;
