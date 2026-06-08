const ApplicationsRepository = require('../repositories/ApplicationsRepository');
const JobsRepository = require('../repositories/JobsRepository');
const { validate, applicationSchema } = require('../validators');
const { publishApplicationNotification } = require('../utils/rabbitmq');
const cacheManager = require('../utils/cacheManager');

const repo = new ApplicationsRepository();
const jobsRepo = new JobsRepository();

const applyJob = async (req, res, next) => {
  try {
    validate(applicationSchema, req.body);
    await jobsRepo.verifyJobExists(req.body.job_id);
    const application = await repo.applyJob(req.user.id, req.body);

    // Invalidate related caches
    await cacheManager.delete(`applications:user:${req.user.id}`);
    await cacheManager.delete(`applications:job:${req.body.job_id}`);

    // Publish to RabbitMQ (non-blocking)
    try {
      await publishApplicationNotification({
        application_id: application.id,
        job_id: req.body.job_id,
        user_id: req.user.id,
      });
    } catch (mqErr) {
      console.error('RabbitMQ publish error:', mqErr.message);
    }

    return res.status(201).json({ status: 'success', data: { id: application.id, ...application } });
  } catch (err) { next(err); }
};

const getAllApplications = async (req, res, next) => {
  try {
    const applications = await repo.getAllApplications();
    return res.status(200).json({ status: 'success', data: { applications } });
  } catch (err) { next(err); }
};

const getApplicationById = async (req, res, next) => {
  try {
    const cacheKey = `applications:id:${req.params.id}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: cached });
    }
    const application = await repo.getApplicationById(req.params.id);
    await cacheManager.set(cacheKey, application);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: application });
  } catch (err) { next(err); }
};

const getApplicationsByUser = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;
    const cacheKey = `applications:user:${userId}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: { applications: cached } });
    }
    const applications = await repo.getApplicationsByUser(userId);
    await cacheManager.set(cacheKey, applications);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: { applications } });
  } catch (err) { next(err); }
};

const getApplicationsByJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const cacheKey = `applications:job:${jobId}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: { applications: cached } });
    }
    const applications = await repo.getApplicationsByJob(jobId);
    await cacheManager.set(cacheKey, applications);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: { applications } });
  } catch (err) { next(err); }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const application = await repo.updateApplicationStatus(req.params.id, req.body.status);

    // Invalidate caches
    await cacheManager.delete(`applications:id:${req.params.id}`);
    await cacheManager.delete(`applications:user:${application.user_id}`);
    await cacheManager.delete(`applications:job:${application.job_id}`);

    return res.status(200).json({ status: 'success', data: application });
  } catch (err) { next(err); }
};

const deleteApplication = async (req, res, next) => {
  try {
    const app = await repo.getApplicationById(req.params.id);
    await repo.deleteApplication(req.params.id, req.user.id);

    // Invalidate caches
    await cacheManager.delete(`applications:id:${req.params.id}`);
    await cacheManager.delete(`applications:user:${app.user_id}`);
    await cacheManager.delete(`applications:job:${app.job_id}`);

    return res.status(200).json({ status: 'success', message: 'Lamaran berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { applyJob, getAllApplications, getApplicationById, getApplicationsByUser, getApplicationsByJob, updateApplicationStatus, deleteApplication };
