import { v2 as cloudinary } from 'cloudinary';
import { z } from 'zod/v4';
import { FORMAT_BY_MIME } from '../src/media/contracts';
import type { MediaType, SignedUpload } from '../src/media/contracts';

const ConfigSchema = z.object({ CLOUDINARY_CLOUD_NAME: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  CLOUDINARY_API_KEY: z.string().min(1), CLOUDINARY_API_SECRET: z.string().min(1) });
export function storageConfig(env: NodeJS.ProcessEnv) {
  const result = ConfigSchema.safeParse(env);
  if (!result.success) throw new Error('Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in server-only ex1/.env.');
  return result.data;
}
export interface StorageAdapter {
  sign: (key: string, mime: MediaType) => Promise<SignedUpload>;
  publicUrl: (key: string, mime: MediaType) => string;
  inspect: (key: string) => Promise<{ size: number; mime: string }>;
  remove: (key: string) => Promise<void>;
  putAvatar: (key: string, body: Uint8Array, mime: MediaType) => Promise<void>;
}
export function createStorage(env: NodeJS.ProcessEnv): StorageAdapter {
  const config = storageConfig(env);
  const options = { cloud_name: config.CLOUDINARY_CLOUD_NAME, api_key: config.CLOUDINARY_API_KEY,
    api_secret: config.CLOUDINARY_API_SECRET, secure: true };
  function publicUrl(key: string, mime: MediaType) {
    return `https://res.cloudinary.com/${config.CLOUDINARY_CLOUD_NAME}/image/upload/${key.split('/').map(encodeURIComponent).join('/')}.${FORMAT_BY_MIME[mime]}`;
  }
  return {
    publicUrl,
    async sign(key, mime) {
      const params = { timestamp: Math.floor(Date.now() / 1000), public_id: key, overwrite: false, allowed_formats: 'jpg,png,webp' as const };
      const signature = cloudinary.utils.api_sign_request(params, config.CLOUDINARY_API_SECRET);
      return { provider: 'cloudinary', uploadUrl: `https://api.cloudinary.com/v1_1/${config.CLOUDINARY_CLOUD_NAME}/image/upload`,
        publicUrl: publicUrl(key, mime), fields: { api_key: config.CLOUDINARY_API_KEY, timestamp: String(params.timestamp),
          signature, public_id: key, overwrite: 'false', allowed_formats: params.allowed_formats } };
    },
    async inspect(key) {
      const raw: unknown = await cloudinary.api.resource(key, { ...options, resource_type: 'image', type: 'upload' });
      const asset = z.object({ bytes: z.number().int().nonnegative(), format: z.enum(['jpg', 'jpeg', 'png', 'webp']) }).parse(raw);
      return { size: asset.bytes, mime: asset.format === 'jpg' || asset.format === 'jpeg' ? 'image/jpeg' : `image/${asset.format}` };
    },
    async remove(key) { await cloudinary.uploader.destroy(key, { ...options, resource_type: 'image', invalidate: true }); },
    putAvatar: (key, body, mime) => new Promise<void>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ ...options, public_id: key, resource_type: 'image',
        overwrite: false, allowed_formats: [FORMAT_BY_MIME[mime]] }, error => error ? reject(new Error('Avatar storage failed.')) : resolve());
      stream.end(Buffer.from(body));
    }),
  };
}
