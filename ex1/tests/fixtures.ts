import type { SignedUpload } from '../src/media/contracts';
export function signedFixture(): SignedUpload {
  return { provider: 'cloudinary', uploadUrl: 'https://api.cloudinary.com/v1_1/fixture/image/upload',
    publicUrl: 'https://res.cloudinary.com/fixture/image/upload/users/fixture/photo.png',
    fields: { api_key: 'synthetic-key', timestamp: '1796947200', signature: 'a'.repeat(40),
      public_id: 'users/fixture/photo', overwrite: 'false', allowed_formats: 'jpg,png,webp' } };
}
