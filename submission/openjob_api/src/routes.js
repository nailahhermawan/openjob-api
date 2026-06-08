const express = require('express');
const path = require('path');
const { authenticate } = require('./middleware/auth');

const { registerUser, getUserById, getUserProfile } = require('./handlers/usersHandler');
const { login, refreshToken, logout } = require('./handlers/authenticationsHandler');
const { createCompany, getAllCompanies, getCompanyById, updateCompany, deleteCompany } = require('./handlers/companiesHandler');
const { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory } = require('./handlers/categoriesHandler');
const { createJob, getAllJobs, getJobById, getJobsByCompany, getJobsByCategory, updateJob, deleteJob } = require('./handlers/jobsHandler');
const { applyJob, getAllApplications, getApplicationById, getApplicationsByUser, getApplicationsByJob, updateApplicationStatus, deleteApplication } = require('./handlers/applicationsHandler');
const { addBookmark, getBookmarksByUser, getBookmarkById, deleteBookmark, deleteAllBookmarks } = require('./handlers/bookmarksHandler');
const { addDocument, getAllDocuments, getDocumentById, deleteDocument, uploadMiddleware } = require('./handlers/documentsHandler');

const router = express.Router();

// Users
router.post('/users', registerUser);
router.get('/users/:id', getUserById);

// Authentications
router.post('/authentications', login);
router.put('/authentications', refreshToken);
router.delete('/authentications', authenticate, logout);

// Companies (public read)
router.get('/companies', getAllCompanies);
router.get('/companies/:id', getCompanyById);

// Categories (public read)
router.get('/categories', getAllCategories);
router.get('/categories/:id', getCategoryById);

// Jobs (public read)
router.get('/jobs', getAllJobs);
router.get('/jobs/company/:companyId', getJobsByCompany);
router.get('/jobs/category/:categoryId', getJobsByCategory);
router.get('/jobs/:id', getJobById);

// Applications - user & job filter requires auth
router.get('/applications/user/:userId', authenticate, getApplicationsByUser);
router.get('/applications/job/:jobId', authenticate, getApplicationsByJob);

// Bookmarks
router.post('/jobs/:jobId/bookmark', authenticate, addBookmark);
router.get('/jobs/:jobId/bookmark/:bookmarkId', authenticate, getBookmarkById);
router.delete('/jobs/:jobId/bookmark', authenticate, deleteBookmark);
router.get('/bookmarks', authenticate, getBookmarksByUser);

// Protected Companies
router.post('/companies', authenticate, createCompany);
router.put('/companies/:id', authenticate, updateCompany);
router.delete('/companies/:id', authenticate, deleteCompany);

// Protected Categories
router.post('/categories', authenticate, createCategory);
router.put('/categories/:id', authenticate, updateCategory);
router.delete('/categories/:id', authenticate, deleteCategory);

// Protected Jobs
router.post('/jobs', authenticate, createJob);
router.put('/jobs/:id', authenticate, updateJob);
router.delete('/jobs/:id', authenticate, deleteJob);

// Protected Applications
router.post('/applications', authenticate, applyJob);
router.get('/applications', authenticate, getAllApplications);
router.get('/applications/:id', authenticate, getApplicationById);
router.put('/applications/:id', authenticate, updateApplicationStatus);
router.delete('/applications/:id', authenticate, deleteApplication);

// Profile
router.get('/profile', authenticate, getUserProfile);
router.get('/profile/applications', authenticate, getApplicationsByUser);
router.get('/profile/bookmarks', authenticate, getBookmarksByUser);

// Documents
// POST requires auth + multer; GET list public; GET by id = serve PDF (public); DELETE auth
router.post('/documents', authenticate, uploadMiddleware, addDocument);
router.get('/documents', getAllDocuments);
router.get('/documents/:id', getDocumentById);
router.delete('/documents/:id', authenticate, deleteDocument);

module.exports = router;
