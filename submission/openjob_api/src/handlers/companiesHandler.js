const CompaniesRepository = require('../repositories/CompaniesRepository');
const { validate, companySchema } = require('../validators');
const cacheManager = require('../utils/cacheManager');

const repo = new CompaniesRepository();

const createCompany = async (req, res, next) => {
  try {
    validate(companySchema, req.body);
    const company = await repo.addCompany(req.user.id, req.body);
    return res.status(201).json({ status: 'success', data: { id: company.id, ...company } });
  } catch (err) { next(err); }
};

const getAllCompanies = async (req, res, next) => {
  try {
    const companies = await repo.getAllCompanies();
    return res.status(200).json({ status: 'success', data: { companies } });
  } catch (err) { next(err); }
};

const getCompanyById = async (req, res, next) => {
  try {
    const cacheKey = `companies:id:${req.params.id}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: cached });
    }

    const company = await repo.getCompanyById(req.params.id);
    await cacheManager.set(cacheKey, company);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: company });
  } catch (err) { next(err); }
};

const updateCompany = async (req, res, next) => {
  try {
    await repo.getCompanyById(req.params.id);
    validate(companySchema, req.body);
    await repo.updateCompany(req.params.id, req.user.id, req.body);
    await cacheManager.delete(`companies:id:${req.params.id}`);
    return res.status(200).json({ status: 'success', message: 'Company berhasil diperbarui' });
  } catch (err) { next(err); }
};

const deleteCompany = async (req, res, next) => {
  try {
    await repo.deleteCompany(req.params.id, req.user.id);
    await cacheManager.delete(`companies:id:${req.params.id}`);
    return res.status(200).json({ status: 'success', message: 'Company berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { createCompany, getAllCompanies, getCompanyById, updateCompany, deleteCompany };
