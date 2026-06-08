const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError } = require('../exceptions');

class JobsRepository {
  async addJob(companyId, data) {
    const { category_id, title, description, location, location_city, location_type,
      job_type, experience_level, salary_min, salary_max, is_salary_visible, status, type } = data;
    const id = `job-${nanoid(16)}`;
    const result = await pool.query(
      `INSERT INTO jobs (id, company_id, category_id, title, description, location, location_city,
       location_type, job_type, experience_level, salary_min, salary_max, is_salary_visible, status, type)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [id, companyId, category_id, title, description, location, location_city,
       location_type, job_type, experience_level, salary_min, salary_max, is_salary_visible, status || 'open', type]
    );
    return result.rows[0];
  }

  async getAllJobs({ title, company_name } = {}) {
    // Exactly 13 fields
    let query = `
      SELECT j.id, j.title, j.location, j.job_type, j.experience_level,
             j.salary_min, j.salary_max, j.is_salary_visible, j.status,
             j.location_type, j.location_city,
             c.name AS company_name, cat.name AS category_name
      FROM jobs j
      JOIN companies c ON j.company_id = c.id
      JOIN categories cat ON j.category_id = cat.id
      WHERE 1=1
    `;
    const params = [];

    if (title) {
      params.push(`%${title}%`);
      query += ` AND LOWER(j.title) LIKE LOWER($${params.length})`;
    }
    if (company_name) {
      params.push(`%${company_name}%`);
      query += ` AND LOWER(c.name) LIKE LOWER($${params.length})`;
    }

    query += ' ORDER BY j.created_at DESC';
    const result = await pool.query(query, params);
    return result.rows;
  }

  async getJobById(id) {
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name, c.location AS company_location,
              cat.name AS category_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       JOIN categories cat ON j.category_id = cat.id
       WHERE j.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Job tidak ditemukan');
    return result.rows[0];
  }

  async getJobsByCompany(companyId) {
    const result = await pool.query(
      `SELECT j.*, cat.name AS category_name FROM jobs j
       JOIN categories cat ON j.category_id = cat.id
       WHERE j.company_id = $1 ORDER BY j.created_at DESC`,
      [companyId]
    );
    return result.rows;
  }

  async getJobsByCategory(categoryId) {
    const result = await pool.query(
      `SELECT j.*, c.name AS company_name FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.category_id = $1 ORDER BY j.created_at DESC`,
      [categoryId]
    );
    return result.rows;
  }

  async updateJob(id, companyId, data) {
    const { category_id, title, description, location, location_city, location_type,
      job_type, experience_level, salary_min, salary_max, is_salary_visible, status, type } = data;
    const result = await pool.query(
      `UPDATE jobs SET category_id=$1, title=$2, description=$3, location=$4, location_city=$5,
       location_type=$6, job_type=$7, experience_level=$8, salary_min=$9, salary_max=$10,
       is_salary_visible=$11, status=$12, type=$13, updated_at=current_timestamp
       WHERE id=$14 AND company_id=$15 RETURNING *`,
      [category_id, title, description, location, location_city, location_type,
       job_type, experience_level, salary_min, salary_max, is_salary_visible, status, type, id, companyId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Job tidak ditemukan atau Anda tidak berhak mengubahnya');
    return result.rows[0];
  }

  async deleteJob(id, companyId) {
    const result = await pool.query('DELETE FROM jobs WHERE id=$1 AND company_id=$2 RETURNING id', [id, companyId]);
    if (result.rows.length === 0) throw new NotFoundError('Job tidak ditemukan atau Anda tidak berhak menghapusnya');
  }

  async verifyJobExists(jobId) {
    const result = await pool.query('SELECT id FROM jobs WHERE id = $1', [jobId]);
    if (result.rows.length === 0) throw new NotFoundError('Job tidak ditemukan');
  }
}

module.exports = JobsRepository;
