const { z } = require('zod');

const idParamSchema = z.object({ id: z.string().uuid('Invalid quote id') });

const quoteItemSchema = z.object({
  catalogItemId: z.string().uuid('Invalid catalog item id'),
  quantity: z.coerce.number().int().positive('Quantity must be at least 1'),
});

const createQuoteSchema = z.object({
  contactId: z.string().uuid('Invalid contact id'),
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED']).optional(),
  notes: z.string().max(2000).optional(),
  items: z.array(quoteItemSchema).min(1, 'A quote must contain at least one item'),
});

const updateQuoteSchema = z.object({
  contactId: z.string().uuid().optional(),
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED']).optional(),
  notes: z.string().max(2000).optional(),
  items: z.array(quoteItemSchema).min(1).optional(),
});

const listQuotesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(10),
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED']).optional(),
});

module.exports = { idParamSchema, createQuoteSchema, updateQuoteSchema, listQuotesQuerySchema };
