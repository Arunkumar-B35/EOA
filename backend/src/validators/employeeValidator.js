const { z } = require('zod');
const { objectIdSchema, idParamSchema } = require('./commonValidator');

const createEmployeeSchema = {
  body: z.object({
    fullName: z.string({ required_error: 'Full name is required' }).trim().min(2).max(120),
    email: z.string({ required_error: 'Email is required' }).email('Valid email is required').trim().toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128).default('Welcome123!'),
    employeeId: z.string({ required_error: 'Employee ID is required' }).trim().min(2).max(40).toUpperCase(),
    department: z.string({ required_error: 'Department is required' }).trim().min(2).max(80),
    jobRole: z.string({ required_error: 'Job role is required' }).trim().min(2).max(100),
    joiningDate: z.string({ required_error: 'Joining date is required' }).refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Valid joining date is required',
    }),
    assignedHrManager: objectIdSchema.optional().nullable(),
    onboardingStatus: z.enum(['not_started', 'in_progress', 'completed']).optional(),
    phone: z.string().trim().max(30).optional(),
    location: z.string().trim().max(100).optional(),
    templateId: objectIdSchema.optional().nullable(),
  }),
};

const updateEmployeeSchema = {
  params: idParamSchema,
  body: z.object({
    fullName: z.string().trim().min(2).max(120).optional(),
    email: z.string().email().trim().toLowerCase().optional(),
    department: z.string().trim().min(2).max(80).optional(),
    jobRole: z.string().trim().min(2).max(100).optional(),
    joiningDate: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Valid joining date is required' })
      .optional(),
    assignedHrManager: objectIdSchema.optional().nullable(),
    onboardingStatus: z.enum(['not_started', 'in_progress', 'completed']).optional(),
    phone: z.string().trim().max(30).optional(),
    location: z.string().trim().max(100).optional(),
    isActive: z.boolean().optional(),
  }),
};

const listEmployeesSchema = {
  query: z.object({
    search: z.string().trim().optional(),
    department: z.string().trim().optional(),
    onboardingStatus: z.enum(['not_started', 'in_progress', 'completed']).optional(),
    includeInactive: z.enum(['true', 'false']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

module.exports = {
  createEmployeeSchema,
  updateEmployeeSchema,
  listEmployeesSchema,
  employeeIdParamSchema: { params: idParamSchema },
};

