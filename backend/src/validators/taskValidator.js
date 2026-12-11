const { z } = require('zod');
const { objectIdSchema, idParamSchema } = require('./commonValidator');

const createTaskSchema = {
  body: z.object({
    title: z.string({ required_error: 'Task title is required' }).trim().min(2).max(150),
    description: z.string().trim().max(2000).optional().default(''),
    employeeId: objectIdSchema,
    category: z.enum(['documentation', 'it_setup', 'compliance', 'training', 'orientation', 'other']).default('other'),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    status: z.enum(['pending', 'in_progress', 'completed']).default('pending'),
    dueDate: z.string({ required_error: 'Due date is required' }).refine((val) => !Number.isNaN(Date.parse(val)), {
      message: 'Valid due date is required',
    }),
    notes: z.string().trim().max(1000).optional().default(''),
  }),
};

const updateTaskSchema = {
  params: idParamSchema,
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(2000).optional(),
    employeeId: objectIdSchema.optional(),
    category: z.enum(['documentation', 'it_setup', 'compliance', 'training', 'orientation', 'other']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    status: z.enum(['pending', 'in_progress', 'completed']).optional(),
    dueDate: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), { message: 'Valid due date is required' })
      .optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
};

const updateTaskStatusSchema = {
  params: idParamSchema,
  body: z.object({
    status: z.enum(['pending', 'in_progress', 'completed'], {
      required_error: 'Valid status (pending, in_progress, completed) is required',
    }),
    notes: z.string().trim().max(1000).optional(),
  }),
};

const listTasksSchema = {
  query: z.object({
    employeeId: objectIdSchema.optional(),
    status: z.enum(['pending', 'in_progress', 'completed', 'overdue']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    category: z.enum(['documentation', 'it_setup', 'compliance', 'training', 'orientation', 'other']).optional(),
    search: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
};

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  listTasksSchema,
  taskIdParamSchema: { params: idParamSchema },
};

