const UsersRepository = require('../repositories/UsersRepository');
const AuthenticationsRepository = require('../repositories/AuthenticationsRepository');
const TokenManager = require('../utils/tokenManager');
const { validate, userLoginSchema, refreshTokenSchema } = require('../validators');

const usersRepo = new UsersRepository();
const authRepo = new AuthenticationsRepository();

const login = async (req, res, next) => {
  try {
    validate(userLoginSchema, req.body);
    const user = await usersRepo.verifyUserCredential(req.body);
    const accessToken = TokenManager.generateAccessToken({ id: user.id, email: user.email, role: user.role });
    const refreshToken = TokenManager.generateRefreshToken({ id: user.id, email: user.email, role: user.role });
    await authRepo.addRefreshToken(refreshToken);
    return res.status(200).json({ status: 'success', data: { accessToken, refreshToken } });
  } catch (err) { next(err); }
};

const refreshToken = async (req, res, next) => {
  try {
    validate(refreshTokenSchema, req.body);
    const { refreshToken: token } = req.body;
    await authRepo.verifyRefreshToken(token);
    const payload = TokenManager.verifyRefreshToken(token);
    const accessToken = TokenManager.generateAccessToken({ id: payload.id, email: payload.email, role: payload.role });
    return res.status(200).json({ status: 'success', data: { accessToken } });
  } catch (err) { next(err); }
};

const logout = async (req, res, next) => {
  try {
    validate(refreshTokenSchema, req.body);
    const { refreshToken: token } = req.body;
    await authRepo.verifyRefreshToken(token);
    await authRepo.deleteRefreshToken(token);
    return res.status(200).json({ status: 'success', message: 'Logout berhasil' });
  } catch (err) { next(err); }
};

module.exports = { login, refreshToken, logout };
