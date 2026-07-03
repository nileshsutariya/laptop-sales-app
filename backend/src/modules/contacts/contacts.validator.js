const { z } = require('zod');

const idParamSchema = z.object({ id: z.string().uuid('Invalid contact id') });

const createContactSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  address: z.string().max(255).optional(),
  company: z.string().max(150).optional(),
  email: z.string().email('Invalid email address'),
  phone: z
    .string()
    .min(7, 'Phone number is too short')
    .max(20)
    .regex(/^[0-9+\-()\s]+$/, 'Invalid phone number format'),
});

const updateContactSchema = createContactSchema.partial();

const listContactsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().optional(),
});

module.exports = { idParamSchema, createContactSchema, updateContactSchema, listContactsQuerySchema };
