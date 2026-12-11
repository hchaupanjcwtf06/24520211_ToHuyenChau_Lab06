export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type MediaType = typeof MEDIA_TYPES[number];

export interface SigningRequest { mime: MediaType; size: number }
export interface SignedUpload { uploadUrl: string; publicUrl: string }
export interface PostMetadata { caption: string; mediaUrl: string }

// Main media is sent straight to object storage. Express receives only these JSON contracts.
// Lab05 local video/reel records are not deleted, migrated or represented as uploaded images.
