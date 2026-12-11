import { S3Client, HeadObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod/v4';
import type { MediaType } from '../src/media/contracts';

const ConfigSchema = z.object({
  STORAGE_ENDPOINT: z.url({ protocol: /^https$/ }), STORAGE_BUCKET: z.string().min(1),
  STORAGE_REGION: z.string().min(1), STORAGE_ACCESS_KEY_ID: z.string().min(1),
  STORAGE_SECRET_ACCESS_KEY: z.string().min(1), STORAGE_CDN_BASE_URL: z.url({ protocol: /^https$/ }),
});
export function storageConfig(env: NodeJS.ProcessEnv) {
  const result = ConfigSchema.safeParse(env);
  if (!result.success) throw new Error('Configure STORAGE_ENDPOINT, BUCKET, REGION, ACCESS_KEY_ID, SECRET_ACCESS_KEY and CDN_BASE_URL on the server.');
  const base = new URL(result.data.STORAGE_CDN_BASE_URL);
  if (base.username || base.password || base.search || base.hash) throw new Error('CDN base URL must not contain credentials, query or fragment.');
  return result.data;
}

export interface StorageAdapter {
  sign: (key: string, mime: MediaType) => Promise<string>;
  publicUrl: (key: string) => string;
  inspect: (key: string) => Promise<{ size: number; mime: string }>;
  putAvatar: (key: string, body: Uint8Array, mime: MediaType) => Promise<void>;
}
export function createStorage(env: NodeJS.ProcessEnv): StorageAdapter {
  const config = storageConfig(env);
  const client = new S3Client({ endpoint: config.STORAGE_ENDPOINT, region: config.STORAGE_REGION,
    credentials: { accessKeyId: config.STORAGE_ACCESS_KEY_ID, secretAccessKey: config.STORAGE_SECRET_ACCESS_KEY },
    requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' });
  const base = config.STORAGE_CDN_BASE_URL.replace(/\/?$/, '/');
  return {
    publicUrl: key => new URL(key.split('/').map(encodeURIComponent).join('/'), base).href,
    sign: (key, mime) => getSignedUrl(client, new PutObjectCommand({ Bucket: config.STORAGE_BUCKET, Key: key, ContentType: mime }),
      { expiresIn: 120, signableHeaders: new Set(['content-type']) }),
    async inspect(key) {
      const result = await client.send(new HeadObjectCommand({ Bucket: config.STORAGE_BUCKET, Key: key }));
      return { size: result.ContentLength ?? -1, mime: result.ContentType ?? '' };
    },
    async putAvatar(key, body, mime) {
      await client.send(new PutObjectCommand({ Bucket: config.STORAGE_BUCKET, Key: key, Body: body, ContentType: mime }));
    },
  };
}
