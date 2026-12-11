import { z } from 'zod/v4';
import { MAX_MEDIA_BYTES, MEDIA_TYPES } from './contracts';

export const SigningRequestSchema = z.strictObject({
  mime: z.enum(MEDIA_TYPES), size: z.number().int().positive().max(MAX_MEDIA_BYTES),
});
export const SignedUploadSchema = z.strictObject({
  provider: z.literal('cloudinary'),
  uploadUrl: z.url({ protocol: /^https$/ }).refine(value => /^https:\/\/api\.cloudinary\.com\/v1_1\/[a-zA-Z0-9_-]+\/image\/upload$/.test(value)),
  publicUrl: z.url({ protocol: /^https$/ }).refine(value => new URL(value).hostname === 'res.cloudinary.com'),
  fields: z.strictObject({ api_key: z.string().min(1), timestamp: z.string().regex(/^\d+$/),
    signature: z.string().regex(/^[a-f0-9]{40,64}$/), public_id: z.string().min(1),
    overwrite: z.literal('false'), allowed_formats: z.literal('jpg,png,webp') }),
});
export const PostMetadataSchema = z.strictObject({
  caption: z.string().trim().min(1).max(2000), mediaUrl: z.url({ protocol: /^https$/ }),
});
