import { z } from 'zod/v4';
import { MAX_MEDIA_BYTES, MEDIA_TYPES } from './contracts';

export const SigningRequestSchema = z.strictObject({
  mime: z.enum(MEDIA_TYPES), size: z.number().int().positive().max(MAX_MEDIA_BYTES),
});
export const SignedUploadSchema = z.strictObject({
  uploadUrl: z.url({ protocol: /^https$/ }), publicUrl: z.url({ protocol: /^https$/ }),
});
export const PostMetadataSchema = z.strictObject({
  caption: z.string().trim().min(1).max(2000), mediaUrl: z.url({ protocol: /^https$/ }),
});
