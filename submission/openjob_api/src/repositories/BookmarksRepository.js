const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError, AuthorizationError, ValidationError } = require('../exceptions');

class BookmarksRepository {
  async addBookmark(userId, { job_id }) {
    const existing = await pool.query('SELECT id FROM bookmarks WHERE user_id=$1 AND job_id=$2', [userId, job_id]);
    if (existing.rows.length > 0) throw new ValidationError('Job sudah ada di bookmark');

    const id = `bookmark-${nanoid(16)}`;
    const result = await pool.query(
      'INSERT INTO bookmarks (id, user_id, job_id) VALUES ($1,$2,$3) RETURNING *',
      [id, userId, job_id]
    );
    return result.rows[0];
  }

  async getBookmarksByUser(userId) {
    // Exactly 18 fields
    const result = await pool.query(
      `SELECT b.id, b.user_id, b.job_id, b.created_at,
              j.title, j.description, j.location, j.job_type, j.experience_level,
              j.salary_min, j.salary_max, j.is_salary_visible, j.status,
              j.location_city, j.location_type, j.updated_at,
              c.name AS company_name, cat.name AS category_name
       FROM bookmarks b
       JOIN jobs j ON b.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
      [userId]
    );
    return result.rows;
  }

  async getBookmarkById(id, userId) {
    const result = await pool.query('SELECT * FROM bookmarks WHERE id=$1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Bookmark tidak ditemukan');
    return result.rows[0];
  }

  async deleteBookmarkByJobId(jobId, userId) {
    const result = await pool.query('SELECT id FROM bookmarks WHERE job_id=$1 AND user_id=$2', [jobId, userId]);
    if (result.rows.length === 0) throw new NotFoundError('Bookmark tidak ditemukan');
    await pool.query('DELETE FROM bookmarks WHERE job_id=$1 AND user_id=$2', [jobId, userId]);
  }

  async deleteBookmark(id, userId) {
    const result = await pool.query('SELECT user_id FROM bookmarks WHERE id=$1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Bookmark tidak ditemukan');
    if (result.rows[0].user_id !== userId) throw new AuthorizationError('Anda tidak berhak menghapus bookmark ini');
    await pool.query('DELETE FROM bookmarks WHERE id=$1', [id]);
  }

  async deleteAllBookmarksByUser(userId) {
    await pool.query('DELETE FROM bookmarks WHERE user_id=$1', [userId]);
  }
}

module.exports = BookmarksRepository;
