const { z } = require('zod');
const { idParamSchema } = require('./commonValidator');

const chatSchema = {
  body: z.object({
    question: z
      .string({
        required_error: 'Question is required',
        invalid_type_error: 'Question must be a string',
      })
      .trim()
      .min(2, 'Question cannot be empty')
      .max(2000, 'Question cannot exceed 2000 characters'),
  }),
};

const askSchema = {
  body: z.object({
    question: z
      .string({
        required_error: 'Question is required',
        invalid_type_error: 'Question must be a string',
      })
      .trim()
      .min(2, 'Question cannot be empty')
      .max(2000, 'Question cannot exceed 2000 characters'),
    userId: z.string().optional(),
  }),
};

const ingestFaqSchema = {
  body: z
    .object({
      force: z.boolean().optional().default(false),
    })
    .optional()
    .default({ force: false }),
};

const uploadDocumentSchema = {
  body: z.object({
    title: z.string({ required_error: 'Document title is required' }).trim().min(2).max(150),
    description: z.string().trim().max(1000).optional().default(''),
    category: z
      .enum([
        'handbook',
        'policy',
        'hr_guideline',
        'it_guide',
        'leave_policy',
        'workplace_guideline',
        'onboarding_instruction',
      ])
      .default('policy'),
    accessLevel: z.enum(['all', 'admin', 'department']).default('all'),
    allowedDepartments: z
      .union([z.array(z.string().trim()), z.string()])
      .optional()
      .transform((val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val.filter(Boolean);
        return val
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean);
      }),
  }),
};

module.exports = {
  chatSchema,
  askSchema,
  ingestFaqSchema,
  uploadDocumentSchema,
  documentIdParamSchema: { params: idParamSchema },
};

