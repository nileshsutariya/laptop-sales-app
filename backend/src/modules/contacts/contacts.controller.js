const prisma = require('../../config/db');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');

const listContacts = asyncHandler(async (req, res) => {
  const { page, pageSize, search } = req.query;
  const where = search
    ? {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contact.count({ where }),
  ]);

  res.json({
    success: true,
    data: contacts,
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});

const getContact = asyncHandler(async (req, res) => {
  const contact = await prisma.contact.findUnique({ where: { id: req.params.id } });
  if (!contact) throw new ApiError(404, 'Contact not found');
  res.json({ success: true, data: contact });
});

const createContact = asyncHandler(async (req, res) => {
  const existing = await prisma.contact.findUnique({ where: { email: req.body.email } });
  if (existing) throw new ApiError(409, 'A contact with this email already exists');
  const contact = await prisma.contact.create({ data: req.body });
  res.status(201).json({ success: true, data: contact });
});

const updateContact = asyncHandler(async (req, res) => {
  const contact = await prisma.contact.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: contact });
});

const deleteContact = asyncHandler(async (req, res) => {
  await prisma.contact.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Contact deleted' });
});

module.exports = { listContacts, getContact, createContact, updateContact, deleteContact };
