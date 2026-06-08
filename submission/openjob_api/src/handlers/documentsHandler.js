const path = require('path');
const fs = require('fs');
const DocumentsRepository = require('../repositories/DocumentsRepository');
const upload = require('../utils/multerConfig');
const { ValidationError, NotFoundError } = require('../exceptions');

const repo = new DocumentsRepository();

// Middleware wrapper to handle multer errors
const uploadMiddleware = (req, res, next) => {
  upload.single('document')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ValidationError('Ukuran file melebihi batas maksimal 5 MB'));
      }
      return next(err);
    }
    // If file was rejected by fileFilter (non-PDF), req.file will be undefined
    // We check this in addDocument handler
    next();
  });
};

const addDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ValidationError('File is required dan harus berformat PDF');
    }

    const filename = req.file.filename;
    const originalName = req.file.originalname;
    const size = req.file.size;
    const fileUrl = `/documents/files/${filename}`;

    const document = await repo.addDocument(req.user.id, {
      title: originalName,
      filename,
      url: fileUrl,
    });

    return res.status(201).json({
      status: 'success',
      data: {
        documentId: document.id,
        filename: document.filename,
        originalName: document.title,
        size,
        url: document.url,
      },
    });
  } catch (err) { next(err); }
};

const getAllDocuments = async (req, res, next) => {
  try {
    const documents = await repo.getAllDocuments();
    return res.status(200).json({ status: 'success', data: { documents } });
  } catch (err) { next(err); }
};

// GET /documents/:id → serve the PDF file directly
const getDocumentById = async (req, res, next) => {
  try {
    const document = await repo.getDocumentById(req.params.id);
    const filePath = path.join(__dirname, '../../uploads/documents', document.filename);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundError('File dokumen tidak ditemukan di server');
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${document.title}"`);
    return res.sendFile(filePath);
  } catch (err) { next(err); }
};

const deleteDocument = async (req, res, next) => {
  try {
    await repo.deleteDocument(req.params.id, req.user.id);
    return res.status(200).json({ status: 'success', message: 'Dokumen berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { addDocument, getAllDocuments, getDocumentById, deleteDocument, uploadMiddleware };
