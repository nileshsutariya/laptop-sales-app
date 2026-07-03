const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const prisma = require('../../config/db');
const authService = require('./auth.service');
const { signAccessToken, verifyRefreshToken } = require('../../utils/jwt');

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  res.status(201).json({ success: true, message: 'Registration successful', data: user });
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  res
    .cookie('access_token', accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 })
    .cookie('refresh_token', refreshToken, { ...COOKIE_OPTS, maxAge: 7 * 24 * 60 * 60 * 1000 })
    .json({ success: true, message: 'Login successful', data: { user, accessToken } });
});

const logout = asyncHandler(async (req, res) => {
  res
    .clearCookie('access_token', COOKIE_OPTS)
    .clearCookie('refresh_token', COOKIE_OPTS)
    .json({ success: true, message: 'Logged out successfully' });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (!token) throw new ApiError(401, 'Refresh token missing');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const accessToken = signAccessToken({ id: decoded.id, email: decoded.email, role: decoded.role });
  res
    .cookie('access_token', accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 * 1000 })
    .json({ success: true, data: { accessToken } });
});

const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, data: authService.sanitizeUser(user) });
});

module.exports = { register, login, logout, refresh, me };
