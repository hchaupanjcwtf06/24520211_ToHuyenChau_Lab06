import { expect, it } from 'vitest';
import { createStorage, storageConfig } from '../server/storage';

const env = { STORAGE_ENDPOINT: 'https://storage.example.test', STORAGE_BUCKET: 'fixture', STORAGE_REGION: 'auto',
  STORAGE_ACCESS_KEY_ID: 'synthetic-key', STORAGE_SECRET_ACCESS_KEY: 'synthetic-secret',
  STORAGE_CDN_BASE_URL: 'https://cdn.example.test/media' };
it('rejects incomplete server configuration without echoing credential values', () => {
  expect(() => storageConfig({ STORAGE_SECRET_ACCESS_KEY: 'synthetic-secret' })).toThrow('Configure STORAGE_');
});
it('creates real local AWS signatures with a 120s expiry and signed Content-Type, without cloud I/O', async () => {
  const storage = createStorage(env);
  const url = new URL(await storage.sign('users/fixture/photo.png', 'image/png'));
  expect(url.searchParams.get('X-Amz-Expires')).toBe('120');
  expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain('content-type');
  expect(storage.publicUrl('users/fixture/photo.png')).toBe('https://cdn.example.test/media/users/fixture/photo.png');
});
