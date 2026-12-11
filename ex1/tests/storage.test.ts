import { expect, it, vi } from 'vitest';
import { v2 as cloudinary } from 'cloudinary';
import { createStorage, storageConfig } from '../server/storage';

const env = { CLOUDINARY_CLOUD_NAME: 'fixture', CLOUDINARY_API_KEY: 'synthetic-key', CLOUDINARY_API_SECRET: 'synthetic-secret' };
it('rejects incomplete server configuration without echoing credential values', () => {
  expect(() => storageConfig({ CLOUDINARY_API_SECRET: 'synthetic-secret' })).toThrow('Configure CLOUDINARY_');
});
it('creates an SDK signature with current timestamp over all browser parameters and hides the secret', async () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-11T00:00:00Z'));
  const storage = createStorage(env);
  const signed = await storage.sign('users/fixture/photo', 'image/png');
  expect(signed.uploadUrl).toBe('https://api.cloudinary.com/v1_1/fixture/image/upload');
  const { api_key, signature, ...params } = signed.fields;
  expect(api_key).toBe('synthetic-key');
  expect(signature).toBe(cloudinary.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET));
  expect(Number(params.timestamp)).toBe(Math.floor(Date.now() / 1000));
  expect(JSON.stringify(signed)).not.toContain('synthetic-secret');
  expect(signed.publicUrl).toBe('https://res.cloudinary.com/fixture/image/upload/users/fixture/photo.png');
  vi.useRealTimers();
});
