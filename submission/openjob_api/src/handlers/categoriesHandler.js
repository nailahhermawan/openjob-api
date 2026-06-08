const CategoriesRepository = require('../repositories/CategoriesRepository');
const { validate, categorySchema } = require('../validators');

const repo = new CategoriesRepository();

const createCategory = async (req, res, next) => {
  try {
    validate(categorySchema, req.body);
    const category = await repo.addCategory(req.body);
    return res.status(201).json({ status: 'success', data: { id: category.id, ...category } });
  } catch (err) { next(err); }
};

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await repo.getAllCategories();
    return res.status(200).json({ status: 'success', data: { categories } });
  } catch (err) { next(err); }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await repo.getCategoryById(req.params.id);
    return res.status(200).json({ status: 'success', data: category });
  } catch (err) { next(err); }
};

const updateCategory = async (req, res, next) => {
  try {
    validate(categorySchema, req.body);
    const category = await repo.updateCategory(req.params.id, req.body);
    return res.status(200).json({ status: 'success', data: category });
  } catch (err) { next(err); }
};

const deleteCategory = async (req, res, next) => {
  try {
    await repo.deleteCategory(req.params.id);
    return res.status(200).json({ status: 'success', message: 'Kategori berhasil dihapus' });
  } catch (err) { next(err); }
};

module.exports = { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };
