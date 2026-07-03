const { z } = require('zod');

const chatSchema = z.object({
  message: z.string().min(1, 'Message is required').max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

module.exports = { chatSchema };
