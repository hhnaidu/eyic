const jwt = require('jsonwebtoken');

const JWT_FALLBACK = 'bluefarm_dev_secret_change_me';
const JWT_SECRET = process.env.JWT_SECRET || JWT_FALLBACK;

function signAuthToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function verifyAuthToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = {
  JWT_FALLBACK,
  JWT_SECRET,
  signAuthToken,
  verifyAuthToken,
};
