const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError } = require('../exceptions');

class CategoriesRepository {
  async addCategory({ name }) {
    const id = `category-${nanoid(16)}`;
    const result = await pool.query(
      'INSERT INTO categories (id, name) VALUES ($1,$2) RETURNING id, name, created_at, updated_at',
      [id, name]
    );
    return result.rows[0];
  }

  async getAllCategories() {
    const result = await pool.query('SELECT id, name, created_at, updated_at FROM categories ORDER BY name');
    return result.rows;
  }

  async getCategoryById(id) {
    const result = await pool.query('SELECT id, name, created_at, updated_at FROM categories WHERE id = $1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Kategori tidak ditemukan');
    return result.rows[0];
  }

  async updateCategory(id, { name }) {
    const result = await pool.query(
      'UPDATE categories SET name=$1, updated_at=current_timestamp WHERE id=$2 RETURNING id, name, created_at, updated_at',
      [name, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Kategori tidak ditemukan');
    return result.rows[0];
  }

  async deleteCategory(id) {
    const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Kategori tidak ditemukan');
  }
}

module.exports = CategoriesRepository;
