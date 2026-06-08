const UsersRepository = require('../repositories/UsersRepository');
const { validate, userRegisterSchema } = require('../validators');
const cacheManager = require('../utils/cacheManager');

const usersRepo = new UsersRepository();

const registerUser = async (req, res, next) => {
  try {
    validate(userRegisterSchema, req.body);
    const user = await usersRepo.addUser(req.body);
    return res.status(201).json({
      status: 'success',
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const cacheKey = `users:id:${req.params.id}`;
    const cached = await cacheManager.get(cacheKey);
    if (cached) {
      return res.status(200).set('X-Data-Source', 'cache').json({ status: 'success', data: cached });
    }

    const user = await usersRepo.getUserById(req.params.id);
    await cacheManager.set(cacheKey, user);
    return res.status(200).set('X-Data-Source', 'database').json({ status: 'success', data: user });
  } catch (err) { next(err); }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await usersRepo.getUserById(req.user.id);
    return res.status(200).json({ status: 'success', data: user });
  } catch (err) { next(err); }
};

module.exports = { registerUser, getUserById, getUserProfile };
