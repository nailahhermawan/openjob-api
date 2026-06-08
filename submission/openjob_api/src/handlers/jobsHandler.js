const JobsRepository = require('../repositories/JobsRepository');
const CompaniesRepository = require('../repositories/CompaniesRepository');
const { validate, jobSchema } = require('../validators');

const jobsRepo = new JobsRepository();
const companiesRepo = new CompaniesRepository();

const createJob = async (req, res, next) => {
  try {
    validate(jobSchema, req.body);
    const company = await companiesRepo.getCompanyByUserId(req.user.id);
    const job = await jobsRepo.addJob(company.id, req.body);
    return res.status(201).json({ status: 'success', data: { id: job.id, ...job } });
  } catch (err) { next(err); }
};

const getAllJobs = async (req, res, next) => {
  try {
    // Postman kirim 'company-name' (strip), bukan underscore
    const title = req.query.title;
    const company_name = req.query['company-name'] || req.query.company_name;
    const jobs = await jobsRepo.getAllJobs({ title, company_name });
    return res.status(200).json({ status: 'success', data: { jobs } });
  } catch (err) { next(err); }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await jobsRepo.getJobById(req.params.id);
    return res.status(200).json({ status: 'success', data: job });
  } catch (err) { next(err); }
};

const getJobsByCompany = async (req, res, next) => {
  try {
    const jobs = await jobsRepo.getJobsByCompany(req.params.companyId);
    return res.status(200).json({ status: 'success', data: { jobs } });
  } catch (err) { next(err); }
};

const getJobsByCategory = async (req, res, next) => {
  try {
    const jobs = await jobsRepo.getJobsByCategory(req.params.categoryId);
    return res.status(200).json({ status: 'success', data: { jobs } });
  } catch (err) { next(err); }
};

const updateJob = async (req, res, next) => {
  try {
    validate(jobSchema, req.body);
    const company = await companiesRepo.getCompanyByUserId(req.user.id);
    const job = await jobsRepo.updateJob(req.params.id, company.id, req.body);
    return res.status(200).json({ status: 'success', message: 'Job berhasil diperbarui' });
  } catch (err) { next(err); }
};

const deleteJob = async (req, res, next) => {
  try {
    const company = await companiesRepo.getCompanyByUserId(req.user.id);
    await jobsRepo.deleteJob(req.params.id, company.id);
    return res.status(200).json({ status: 'success', message: 'Job berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { createJob, getAllJobs, getJobById, getJobsByCompany, getJobsByCategory, updateJob, deleteJob };
