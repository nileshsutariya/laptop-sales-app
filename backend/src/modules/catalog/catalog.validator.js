const { z } = require('zod');

const idParamSchema = z.object({ id: z.string().uuid('Invalid item id') });

const createItemSchema = z.object({
  barcode: z.string().min(1, 'Barcode is required').max(50),
  name: z.string().min(1, 'Name is required').max(150),
  price: z.coerce.number().positive('Price must be greater than 0'),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  rating: z.coerce.number().min(0).max(5).optional().default(0),
  stock: z.coerce.number().int().min(0).optional().default(0),
});

const updateItemSchema = createItemSchema.partial();

const listItemsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
});

module.exports = { idParamSchema, createItemSchema, updateItemSchema, listItemsQuerySchema };
