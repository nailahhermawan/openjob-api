const pool = require('../utils/pool');
const { ClientError } = require('../exceptions');

// Refresh token invalid = 400 (bukan 401) sesuai komentar reviewer
class InvalidTokenError extends ClientError {
  constructor(message) {
    super(message, 400);
    this.name = 'InvalidTokenError';
  }
}

class AuthenticationsRepository {
  async addRefreshToken(token) {
    await pool.query('INSERT INTO authentications (token) VALUES ($1)', [token]);
  }

  async verifyRefreshToken(token) {
    const result = await pool.query('SELECT token FROM authentications WHERE token = $1', [token]);
    if (result.rows.length === 0) {
      throw new InvalidTokenError('Refresh token tidak valid');
    }
  }

  async deleteRefreshToken(token) {
    await pool.query('DELETE FROM authentications WHERE token = $1', [token]);
  }
}

module.exports = AuthenticationsRepository;
