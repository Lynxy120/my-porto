import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, { message: "Email is required." })
  .max(254, { message: "Email must be 254 characters or fewer." })
  .toLowerCase()
  .email({ message: "Enter a valid email address." });

export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters." })
  .max(72, { message: "Password must be 72 characters or fewer." });

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, { message: "Enter the 6-digit code from your authenticator app." });

export const factorIdSchema = z
  .string()
  .uuid({ message: "A valid MFA factor id is required." });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  redirectTo: z.string().max(2048).optional(),
});

export const mfaVerifySchema = z.object({
  factorId: factorIdSchema,
  code: totpCodeSchema,
  redirectTo: z.string().max(2048).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type MfaVerifyInput = z.infer<typeof mfaVerifySchema>;
