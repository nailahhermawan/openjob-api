const TokenManager = require('../utils/tokenManager');
const { AuthenticationError } = require('../exceptions');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing authentication token');
    }
    const token = authHeader.split(' ')[1];
    const payload = TokenManager.verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { authenticate };
