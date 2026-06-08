const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError, AuthorizationError, ValidationError } = require('../exceptions');

class ApplicationsRepository {
  async applyJob(userId, { job_id, cover_letter }) {
    const existing = await pool.query('SELECT id FROM applications WHERE user_id=$1 AND job_id=$2', [userId, job_id]);
    if (existing.rows.length > 0) throw new ValidationError('Anda sudah melamar pekerjaan ini');

    const id = `application-${nanoid(16)}`;
    const result = await pool.query(
      'INSERT INTO applications (id, user_id, job_id, cover_letter) VALUES ($1,$2,$3,$4) RETURNING *',
      [id, userId, job_id, cover_letter]
    );
    return result.rows[0];
  }

  async getAllApplications() {
    // Exactly 13 fields
    const result = await pool.query(
      `SELECT a.id, a.user_id, a.job_id, a.cover_letter, a.status,
              a.created_at, a.updated_at,
              u.name AS user_name, u.email AS user_email,
              j.title AS job_title, j.location AS job_location,
              c.name AS company_name, cat.name AS category_name
       FROM applications a
       JOIN users u ON a.user_id = u.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       ORDER BY a.created_at DESC`
    );
    return result.rows;
  }

  async getApplicationById(id) {
    const result = await pool.query(
      `SELECT a.id, a.user_id, a.job_id, a.cover_letter, a.status,
              a.created_at, a.updated_at,
              u.name AS user_name, u.email AS user_email,
              j.title AS job_title, j.location AS job_location,
              c.name AS company_name, cat.name AS category_name
       FROM applications a
       JOIN users u ON a.user_id = u.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE a.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Lamaran tidak ditemukan');
    return result.rows[0];
  }

  async getApplicationsByUser(userId) {
    // Profile: exactly 15 fields (13 + job_type + experience_level)
    const result = await pool.query(
      `SELECT a.id, a.user_id, a.job_id, a.cover_letter, a.status,
              a.created_at, a.updated_at,
              u.name AS user_name, u.email AS user_email,
              j.title AS job_title, j.location AS job_location,
              j.job_type, j.experience_level,
              c.name AS company_name, cat.name AS category_name
       FROM applications a
       JOIN users u ON a.user_id = u.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE a.user_id = $1 ORDER BY a.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async getApplicationsByJob(jobId) {
    const result = await pool.query(
      `SELECT a.id, a.user_id, a.job_id, a.cover_letter, a.status,
              a.created_at, a.updated_at,
              u.name AS user_name, u.email AS user_email,
              j.title AS job_title, j.location AS job_location,
              c.name AS company_name, cat.name AS category_name
       FROM applications a
       JOIN users u ON a.user_id = u.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE a.job_id = $1 ORDER BY a.created_at DESC`,
      [jobId]
    );
    return result.rows;
  }

  async updateApplicationStatus(id, status) {
    const result = await pool.query(
      'UPDATE applications SET status=$1, updated_at=current_timestamp WHERE id=$2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Lamaran tidak ditemukan');
    return result.rows[0];
  }

  async deleteApplication(id, userId) {
    const app = await this.getApplicationById(id);
    if (app.user_id !== userId) throw new AuthorizationError('Anda tidak berhak menghapus lamaran ini');
    await pool.query('DELETE FROM applications WHERE id=$1', [id]);
  }
}

module.exports = ApplicationsRepository;
