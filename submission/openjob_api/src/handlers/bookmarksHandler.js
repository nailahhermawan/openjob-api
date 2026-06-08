const BookmarksRepository = require('../repositories/BookmarksRepository');
const JobsRepository = require('../repositories/JobsRepository');
const cacheManager = require('../utils/cacheManager');

const repo = new BookmarksRepository();
const jobsRepo = new JobsRepository();

const addBookmark = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    await jobsRepo.verifyJobExists(jobId);
    const bookmark = await repo.addBookmark(req.user.id, { job_id: jobId });
    await cacheManager.delete(`bookmarks:user:${req.user.id}`);
    return res.status(201).json({ status: 'success', data: { id: bookmark.id, ...bookmark } });
  } catch (err) { next(err); }
};

const getBookmarksByUser = async (req, res, next) => {
  try {
    const cacheKey = `bookmarks:user:${req.user.id}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: { bookmarks: cached } });
    }
    const bookmarks = await repo.getBookmarksByUser(req.user.id);
    await cacheManager.set(cacheKey, bookmarks);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: { bookmarks } });
  } catch (err) { next(err); }
};

const getBookmarkById = async (req, res, next) => {
  try {
    const bookmark = await repo.getBookmarkById(req.params.bookmarkId, req.user.id);
    return res.status(200).json({ status: 'success', data: bookmark });
  } catch (err) { next(err); }
};

const deleteBookmark = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    await repo.deleteBookmarkByJobId(jobId, req.user.id);
    await cacheManager.delete(`bookmarks:user:${req.user.id}`);
    return res.status(200).json({ status: 'success', message: 'Bookmark berhasil dihapus' });
  } catch (err) { next(err); }
};

const deleteAllBookmarks = async (req, res, next) => {
  try {
    await repo.deleteAllBookmarksByUser(req.user.id);
    await cacheManager.delete(`bookmarks:user:${req.user.id}`);
    return res.status(200).json({ status: 'success', message: 'Semua bookmark berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { addBookmark, getBookmarksByUser, getBookmarkById, deleteBookmark, deleteAllBookmarks };
