const jwt = require('jsonwebtoken');
const { AuthenticationError } = require('../exceptions');

const TokenManager = {
  generateAccessToken(payload) {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, { expiresIn: '3h' });
  },

  generateRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY);
  },

  verifyRefreshToken(refreshToken) {
    try {
      const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
      return payload;
    } catch {
      throw new AuthenticationError('Refresh token tidak valid');
    }
  },

  verifyAccessToken(accessToken) {
    try {
      const payload = jwt.verify(accessToken, process.env.ACCESS_TOKEN_KEY);
      return payload;
    } catch {
      throw new AuthenticationError('Access token tidak valid');
    }
  },
};

module.exports = TokenManager;
