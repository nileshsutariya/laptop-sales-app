const prisma = require('../../config/db');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { generateQuoteNumber, buildItemsWithPricing, quoteInclude } = require('./quotes.service');

const listQuotes = asyncHandler(async (req, res) => {
  const { page, pageSize, status } = req.query;
  // Regular users only see their own quotes; admins see all
  const where = {
    ...(status ? { status } : {}),
    ...(req.user.role === 'ADMIN' ? {} : { userId: req.user.id }),
  };

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: quoteInclude,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.quote.count({ where }),
  ]);

  res.json({
    success: true,
    data: quotes,
    meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});

const getQuote = asyncHandler(async (req, res) => {
  const quote = await prisma.quote.findUnique({ where: { id: req.params.id }, include: quoteInclude });
  if (!quote) throw new ApiError(404, 'Quote not found');
  if (req.user.role !== 'ADMIN' && quote.userId !== req.user.id) {
    throw new ApiError(403, 'You do not have access to this quote');
  }
  res.json({ success: true, data: quote });
});

const createQuote = asyncHandler(async (req, res) => {
  const { contactId, items, status, notes } = req.body;

  const contact = await prisma.contact.findUnique({ where: { id: contactId } });
  if (!contact) throw new ApiError(400, 'Contact does not exist');

  const { itemsData, totalAmount } = await buildItemsWithPricing(items);
  const quoteNumber = await generateQuoteNumber();

  const quote = await prisma.quote.create({
    data: {
      quoteNumber,
      contactId,
      userId: req.user.id,
      status: status || 'DRAFT',
      notes,
      totalAmount,
      items: { create: itemsData },
    },
    include: quoteInclude,
  });

  res.status(201).json({ success: true, data: quote });
});

const updateQuote = asyncHandler(async (req, res) => {
  const existing = await prisma.quote.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, 'Quote not found');
  if (req.user.role !== 'ADMIN' && existing.userId !== req.user.id) {
    throw new ApiError(403, 'You do not have access to this quote');
  }

  const { items, contactId, status, notes } = req.body;
  const data = { ...(contactId ? { contactId } : {}), ...(status ? { status } : {}), ...(notes !== undefined ? { notes } : {}) };

  if (items) {
    const { itemsData, totalAmount } = await buildItemsWithPricing(items);
    data.totalAmount = totalAmount;
    // Replace all line items atomically
    await prisma.quoteItem.deleteMany({ where: { quoteId: req.params.id } });
    data.items = { create: itemsData };
  }

  const quote = await prisma.quote.update({ where: { id: req.params.id }, data, include: quoteInclude });
  res.json({ success: true, data: quote });
});

const deleteQuote = asyncHandler(async (req, res) => {
  const existing = await prisma.quote.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new ApiError(404, 'Quote not found');
  if (req.user.role !== 'ADMIN' && existing.userId !== req.user.id) {
    throw new ApiError(403, 'You do not have access to this quote');
  }
  await prisma.quote.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Quote deleted' });
});

module.exports = { listQuotes, getQuote, createQuote, updateQuote, deleteQuote };
