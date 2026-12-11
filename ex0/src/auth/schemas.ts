import { z } from 'zod/v4';

export const CredentialsSchema = z.strictObject({
  email: z.email('Email không hợp lệ.').trim(),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự.').max(128),
});

export const RegistrationSchema = CredentialsSchema.extend({
  username: z.string().trim().min(1, 'Nhập tên hiển thị.').max(80),
});

export type Credentials = z.infer<typeof CredentialsSchema>;
export type Registration = z.infer<typeof RegistrationSchema>;
export type AuthFields = { email: string; password: string; username: string };
export type FieldErrors = Partial<Record<keyof AuthFields, string>>;

export function validateAuth(mode: 'login' | 'register', fields: AuthFields) {
  const result = mode === 'register'
    ? RegistrationSchema.safeParse(fields)
    : CredentialsSchema.safeParse({ email: fields.email, password: fields.password });
  if (result.success) return { success: true as const, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field === 'email' || field === 'password' || field === 'username') {
      errors[field] ??= issue.message;
    }
  }
  return { success: false as const, errors };
}
