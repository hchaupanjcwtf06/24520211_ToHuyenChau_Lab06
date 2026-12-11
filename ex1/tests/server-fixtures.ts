import { vi } from 'vitest';
import type { StorageAdapter } from '../server/storage';
import { createStorage } from '../server/storage';
export function storageFixture() {
  const signer = createStorage({ CLOUDINARY_CLOUD_NAME: 'fixture', CLOUDINARY_API_KEY: 'synthetic-key', CLOUDINARY_API_SECRET: 'synthetic-secret' });
  return { ...signer, sign: vi.fn(signer.sign), inspect: vi.fn(async () => ({ size: 12, mime: 'image/png' })),
    remove: vi.fn(async () => {}), putAvatar: vi.fn(async () => {}) } satisfies StorageAdapter;
}
export const verifyFixture = async (token: string) => {
  if (token !== 'synthetic-valid') throw new Error('Invalid fixture');
  return { uid: 'canonical/user', name: 'Chau' };
};
