const prisma = require('../../config/db');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');

const listItems = asyncHandler(async (req, res) => {
  const { page, pageSize, search, minPrice, maxPrice } = req.query;
  const where = {
    AND: [
      search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { barcode: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
      minPrice !== undefined ? { price: { gte: minPrice } } : {},
      maxPrice !== undefined ? { price: { lte: maxPrice } } : {},
    ],
  };

  const [items, total] = await Promise.all([
    prisma.catalogItem.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.catalogItem.count({ where }),
  ]);

  res.json({
    success: true,
    data: items,
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});

const getItem = asyncHandler(async (req, res) => {
  const item = await prisma.catalogItem.findUnique({ where: { id: req.params.id } });
  if (!item) throw new ApiError(404, 'Catalog item not found');
  res.json({ success: true, data: item });
});

const createItem = asyncHandler(async (req, res) => {
  const existing = await prisma.catalogItem.findUnique({ where: { barcode: req.body.barcode } });
  if (existing) throw new ApiError(409, 'An item with this barcode already exists');
  const item = await prisma.catalogItem.create({ data: req.body });
  res.status(201).json({ success: true, data: item });
});

const updateItem = asyncHandler(async (req, res) => {
  const item = await prisma.catalogItem.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success: true, data: item });
});

const deleteItem = asyncHandler(async (req, res) => {
  await prisma.catalogItem.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Catalog item deleted' });
});

module.exports = { listItems, getItem, createItem, updateItem, deleteItem };
