const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError, AuthorizationError } = require('../exceptions');

const COMPANY_FIELDS = 'id, user_id, name, description, location, website, created_at, updated_at';

class CompaniesRepository {
  async addCompany(userId, { name, description, location, website }) {
    const id = `company-${nanoid(16)}`;
    const result = await pool.query(
      `INSERT INTO companies (id, user_id, name, description, location, website)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${COMPANY_FIELDS}`,
      [id, userId, name, description, location, website]
    );
    return result.rows[0];
  }

  async getAllCompanies() {
    const result = await pool.query(
      `SELECT id, name, description, location, website, created_at FROM companies ORDER BY created_at DESC`
    );
    return result.rows;
  }

  async getCompanyById(id) {
    const result = await pool.query(
      `SELECT ${COMPANY_FIELDS} FROM companies WHERE id = $1`, [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Company tidak ditemukan');
    return result.rows[0];
  }

  async getCompanyByUserId(userId) {
    const result = await pool.query(
      `SELECT ${COMPANY_FIELDS} FROM companies WHERE user_id = $1`, [userId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Company tidak ditemukan');
    return result.rows[0];
  }

  async updateCompany(id, userId, { name, description, location, website }) {
    const check = await pool.query('SELECT id, user_id FROM companies WHERE id = $1', [id]);
    if (check.rows.length === 0) throw new NotFoundError('Company tidak ditemukan');
    if (check.rows[0].user_id !== userId) throw new AuthorizationError('Anda tidak berhak mengubah company ini');

    const result = await pool.query(
      `UPDATE companies SET name=$1, description=$2, location=$3, website=$4, updated_at=current_timestamp
       WHERE id=$5 RETURNING ${COMPANY_FIELDS}`,
      [name, description, location, website, id]
    );
    return result.rows[0];
  }

  async deleteCompany(id, userId) {
    const check = await pool.query('SELECT id, user_id FROM companies WHERE id = $1', [id]);
    if (check.rows.length === 0) throw new NotFoundError('Company tidak ditemukan');
    if (check.rows[0].user_id !== userId) throw new AuthorizationError('Anda tidak berhak menghapus company ini');
    await pool.query('DELETE FROM companies WHERE id = $1', [id]);
  }

  async verifyCompanyOwner(companyId, userId) {
    const result = await pool.query('SELECT user_id FROM companies WHERE id = $1', [companyId]);
    if (result.rows.length === 0) throw new NotFoundError('Company tidak ditemukan');
    if (result.rows[0].user_id !== userId) throw new AuthorizationError('Anda tidak berhak mengakses resource ini');
  }
}

module.exports = CompaniesRepository;
