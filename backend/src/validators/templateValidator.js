const { z } = require('zod');
const { objectIdSchema, idParamSchema } = require('./commonValidator');

const templateTaskSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional().default(''),
  category: z.enum(['documentation', 'it_setup', 'compliance', 'training', 'orientation', 'other']).default('other'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  relativeDueDays: z.coerce.number().int().min(0).max(365).default(7),
});

const createTemplateSchema = {
  body: z.object({
    name: z.string({ required_error: 'Template name is required' }).trim().min(2).max(120),
    description: z.string().trim().max(1000).optional().default(''),
    department: z.string().trim().max(80).default('All'),
    jobRole: z.string().trim().max(100).default('General'),
    tasks: z.array(templateTaskSchema).min(1, 'At least one task is required'),
  }),
};

const updateTemplateSchema = {
  params: idParamSchema,
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(1000).optional(),
    department: z.string().trim().max(80).optional(),
    jobRole: z.string().trim().max(100).optional(),
    isActive: z.boolean().optional(),
    tasks: z.array(templateTaskSchema).min(1).optional(),
  }),
};

const applyTemplateSchema = {
  params: idParamSchema,
  body: z.object({
    employeeId: objectIdSchema,
    startDate: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Valid start date is required' })
      .optional(),
  }),
};

module.exports = {
  createTemplateSchema,
  updateTemplateSchema,
  applyTemplateSchema,
  templateIdParamSchema: { params: idParamSchema },
};

