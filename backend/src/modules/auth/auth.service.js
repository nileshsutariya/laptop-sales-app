const bcrypt = require('bcryptjs');
const prisma = require('../../config/db');
const ApiError = require('../../utils/ApiError');
const { signAccessToken, signRefreshToken } = require('../../utils/jwt');

async function registerUser({ firstName, lastName, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashed = await bcrypt.hash(password, 10);

  // First ever registered user becomes ADMIN automatically; subsequent ones are USER.
  const userCount = await prisma.user.count();
  const role = userCount === 0 ? 'ADMIN' : 'USER';

  const user = await prisma.user.create({
    data: { firstName, lastName, email, password: hashed, role },
  });

  return sanitizeUser(user);
}

async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return { user: sanitizeUser(user), accessToken, refreshToken };
}

function sanitizeUser(user) {
  const { password, ...rest } = user;
  return rest;
}

module.exports = { registerUser, loginUser, sanitizeUser };
