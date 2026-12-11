import { randomUUID } from 'node:crypto';
import type { StorageAdapter } from './storage';
import type { Identity } from './auth';
import { SigningRequestSchema, SignedUploadSchema } from '../src/media/schema';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';
import type { SigningRequest } from '../src/media/contracts';
import { HttpError } from './errors';

interface Grant { uid: string; key: string; mime: SigningRequest['mime']; size: number; expires: number; reserved: boolean }
export class UploadGrants {
  private readonly entries = new Map<string, Grant>();
  constructor(private readonly storage: StorageAdapter, private readonly now: () => number = Date.now) {}
  private prune() { for (const [url, grant] of this.entries) if (grant.expires <= this.now()) this.entries.delete(url); }
  async issue(user: Identity, input: unknown) {
    const data = SigningRequestSchema.parse(input); this.prune();
    if (this.entries.size >= 1000 || [...this.entries.values()].filter(grant => grant.uid === user.uid).length >= 10) {
      throw new HttpError(429, 'Too many pending uploads. Retry after two minutes.');
    }
    const key = `lab06/users/${Buffer.from(user.uid).toString('base64url')}/${randomUUID()}`;
    const signed = SignedUploadSchema.parse(await this.storage.sign(key, data.mime));
    if (signed.fields.public_id !== key || signed.publicUrl !== this.storage.publicUrl(key, data.mime)) throw new Error('Storage signature mismatch');
    this.entries.set(signed.publicUrl, { uid: user.uid, key, mime: data.mime, size: data.size, expires: this.now() + 120_000, reserved: false });
    return signed;
  }
  async reserve(uid: string, url: string) {
    this.prune(); const grant = this.entries.get(url);
    if (!grant || grant.uid !== uid || grant.reserved) throw new HttpError(400, 'Media was not issued for this session or its application grant expired.');
    grant.reserved = true;
    let asset;
    try { asset = await this.storage.inspect(grant.key); }
    catch { grant.reserved = false; throw new HttpError(400, 'Upload was not found or could not be verified.'); }
    if (grant.expires <= this.now() || this.entries.get(url) !== grant) {
      this.entries.delete(url);
      throw new HttpError(400, 'The application upload grant expired during verification.');
    }
    if (asset.size <= 0 || asset.size > MAX_MEDIA_BYTES || asset.mime !== grant.mime) {
      this.entries.delete(url);
      try { await this.storage.remove(grant.key); } catch { /* Metadata remains rejected even if provider cleanup is unavailable. */ }
      throw new HttpError(400, 'Stored image size or type is invalid.');
    }
    return { commit: () => { this.entries.delete(url); }, release: () => { grant.reserved = false; } };
  }
}
