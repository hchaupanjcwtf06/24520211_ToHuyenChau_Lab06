import { randomUUID } from 'node:crypto';
import { z } from 'zod/v4';
import { createStorage } from '../server/storage';
import { validateImageBytes } from '../server/image-bytes';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';

async function check() {
  const storage = createStorage(process.env), key = `lab06/verification/${randomUUID()}`;
  const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHTsAAAAASUVORK5CYII=', 'base64');
  validateImageBytes(bytes, 'image/png');
  const signed = await storage.sign(key, 'image/png');
  let uploaded = false;
  try {
    const postData = new FormData();
    for (const [name, value] of Object.entries(signed.fields)) postData.append(name, value);
    postData.append('file', new Blob([bytes], { type: 'image/png' }), 'fixture.png');
    const response = await fetch(signed.uploadUrl, { method: 'POST', body: postData, signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`Signed upload rejected (HTTP ${response.status}).`);
    const raw: unknown = await response.json();
    const asset = z.object({ public_id: z.string(), bytes: z.number(), format: z.string() }).parse(raw);
    uploaded = true;
    console.info(`Provider fixture metadata: format=${asset.format}, bytes=${asset.bytes}, matching public ID=${asset.public_id === key}.`);
    if (asset.public_id !== key || asset.bytes <= 0 || asset.bytes > MAX_MEDIA_BYTES || asset.format !== 'png') throw new Error('Provider result did not match fixture.');
    const actual = await storage.inspect(key);
    if (actual.size !== asset.bytes || actual.mime !== 'image/png') throw new Error('Provider metadata verification failed.');
    console.info('Real signed Cloudinary upload and authenticated resource verification: PASS.');
  } finally {
    if (uploaded) { await storage.remove(key); console.info('Temporary Cloudinary verification asset cleanup: PASS.'); }
  }
}
check().catch(() => { console.error('Real Cloudinary check failed. Review local provider configuration; no credentials printed.'); process.exitCode = 1; });
