const { z } = require('zod');

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid ID format');

const idParamSchema = z.object({
  id: objectIdSchema,
});

module.exports = {
  objectIdSchema,
  idParamSchema,
};

