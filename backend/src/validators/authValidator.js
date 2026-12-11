const { z } = require('zod');

const loginSchema = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Valid email is required').trim().toLowerCase(),
    password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
  }),
};

const updateProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
      currentPassword: z.string().min(1).optional(),
      newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128).optional(),
      phone: z.string().trim().max(30).optional(),
      location: z.string().trim().max(100).optional(),
    })
    .refine(
      (data) => {
        if (data.newPassword && !data.currentPassword) return false;
        return true;
      },
      { message: 'Current password is required to set a new password', path: ['currentPassword'] }
    ),
};

module.exports = {
  loginSchema,
  updateProfileSchema,
};

