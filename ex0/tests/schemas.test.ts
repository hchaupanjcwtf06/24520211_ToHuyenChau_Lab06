import { expect, it } from 'vitest';
import { CredentialsSchema, RegistrationSchema, validateAuth } from '../src/auth/schemas';

it('rejects extra identity fields, invalid email and short passwords', () => {
  expect(CredentialsSchema.safeParse({ email: 'x@example.test', password: '123456', uid: 'forged' }).success).toBe(false);
  expect(validateAuth('register', { email: 'bad', password: '1', username: ' ' })).toMatchObject({
    success: false, errors: { email: expect.any(String), password: expect.any(String), username: expect.any(String) },
  });
});
it('trims display names while keeping password whitespace', () => {
  expect(RegistrationSchema.parse({ email: 'x@example.test', password: ' 123456 ', username: ' Chau ' }))
    .toEqual({ email: 'x@example.test', password: ' 123456 ', username: 'Chau' });
});
