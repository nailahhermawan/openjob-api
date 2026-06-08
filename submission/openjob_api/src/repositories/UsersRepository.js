const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const { NotFoundError, AuthenticationError, ValidationError } = require('../exceptions');

class UsersRepository {
  async addUser({ name, email, password, role = 'candidate' }) {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw new ValidationError('Email sudah digunakan');
    }
    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (id, name, email, password, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role',
      [id, name, email, hashedPassword, role]
    );
    return result.rows[0];
  }

  async verifyUserCredential({ email, password }) {
    const result = await pool.query('SELECT id, name, email, role, password FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      throw new AuthenticationError('Email atau password salah');
    }
    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new AuthenticationError('Email atau password salah');
    }
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async getUserById(id) {
    const result = await pool.query('SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('User tidak ditemukan');
    return result.rows[0];
  }
}

module.exports = UsersRepository;
