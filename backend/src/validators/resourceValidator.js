const { z } = require('zod');
const { idParamSchema } = require('./commonValidator');

const createResourceSchema = {
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).trim().min(2).max(150),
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
  createResourceSchema,
  resourceIdParamSchema: { params: idParamSchema },
};

