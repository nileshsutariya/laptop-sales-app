const bcrypt = require('bcryptjs');
const prisma = require('../../config/db');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { sanitizeUser } = require('../auth/auth.service');

// GET /api/users (admin only) - paginated list with optional search
const listUsers = asyncHandler(async (req, res) => {
  const { page, pageSize, search } = req.query;
  const where = search
    ? {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    success: true,
    data: users.map(sanitizeUser),
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});

// GET /api/users/:id (admin only)
const getUser = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, data: sanitizeUser(user) });
});

// POST /api/users (admin only)
const createUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, 'A user with this email already exists');

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { firstName, lastName, email, password: hashed, role: role || 'USER' },
  });
  res.status(201).json({ success: true, data: sanitizeUser(user) });
});

// PUT /api/users/:id (admin only)
const updateUser = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.password) {
    payload.password = await bcrypt.hash(payload.password, 10);
  }
  const user = await prisma.user.update({ where: { id: req.params.id }, data: payload });
  res.json({ success: true, data: sanitizeUser(user) });
});

// DELETE /api/users/:id (admin only)
const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' });
});

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };
