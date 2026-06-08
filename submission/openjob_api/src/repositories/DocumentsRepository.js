const pool = require('../utils/pool');
const { nanoid } = require('nanoid');
const { NotFoundError, AuthorizationError } = require('../exceptions');
const path = require('path');
const fs = require('fs');

class DocumentsRepository {
  async addDocument(userId, { title, filename, url }) {
    const id = `document-${nanoid(16)}`;
    const result = await pool.query(
      'INSERT INTO documents (id, user_id, title, filename, url) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [id, userId, title, filename, url]
    );
    return result.rows[0];
  }

  async getAllDocuments() {
    const result = await pool.query(
      'SELECT d.*, u.name AS user_name FROM documents d JOIN users u ON d.user_id = u.id ORDER BY d.created_at DESC'
    );
    return result.rows;
  }

  async getDocumentById(id) {
    const result = await pool.query('SELECT * FROM documents WHERE id=$1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Dokumen tidak ditemukan');
    return result.rows[0];
  }

  async deleteDocument(id, userId) {
    const result = await pool.query('SELECT user_id, filename FROM documents WHERE id=$1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Dokumen tidak ditemukan');
    if (result.rows[0].user_id !== userId) throw new AuthorizationError('Anda tidak berhak menghapus dokumen ini');

    // Delete physical file
    const filename = result.rows[0].filename;
    if (filename) {
      const filePath = path.join(__dirname, '../../uploads/documents', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await pool.query('DELETE FROM documents WHERE id=$1', [id]);
  }
}

module.exports = DocumentsRepository;
