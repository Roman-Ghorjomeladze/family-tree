import { z } from 'zod';

export const emailSchema = z.string().email();

export const passwordSchema = z
  .string()
  .min(8)
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  });

export const displayNameSchema = z.string().min(2).max(100);

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: displayNameSchema,
  preferredLanguage: z.enum(['en', 'ka', 'ru']).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});
