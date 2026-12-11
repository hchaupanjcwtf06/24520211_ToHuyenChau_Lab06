import type { MediaType } from '../src/media/contracts';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';
import { HttpError } from './errors';

function png(buffer: Buffer) {
  if (buffer.length < 45 || !buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return false;
  let offset = 8, imageData = false;
  while (offset + 12 <= buffer.length) {
    const size = buffer.readUInt32BE(offset), kind = buffer.toString('ascii', offset + 4, offset + 8);
    if (size > buffer.length - offset - 12) return false;
    if (offset === 8 && (kind !== 'IHDR' || size !== 13 || !buffer.readUInt32BE(offset + 8) || !buffer.readUInt32BE(offset + 12))) return false;
    if (kind === 'IDAT' && size > 0) imageData = true;
    offset += size + 12;
    if (kind === 'IEND') return size === 0 && imageData && offset === buffer.length;
  }
  return false;
}
function jpeg(buffer: Buffer) {
  if (buffer.length < 20 || buffer[0] !== 255 || buffer[1] !== 216) return false;
  let offset = 2, frame = false;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset++] !== 255) return false;
    while (buffer[offset] === 255) offset++;
    const marker = buffer[offset++];
    if (marker === undefined || marker === 217 || offset + 2 > buffer.length) return false;
    const size = buffer.readUInt16BE(offset);
    if (size < 2 || offset + size > buffer.length) return false;
    if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) {
      if (size < 8 || !buffer.readUInt16BE(offset + 3) || !buffer.readUInt16BE(offset + 5)) return false;
      frame = true;
    }
    offset += size;
    if (marker === 218) {
      return frame && offset < buffer.length - 2 && buffer[buffer.length - 2] === 255 && buffer[buffer.length - 1] === 217;
    }
  }
  return false;
}
function webp(buffer: Buffer) {
  if (buffer.length < 26 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP'
    || buffer.readUInt32LE(4) + 8 !== buffer.length) return false;
  let offset = 12, image = false;
  while (offset + 8 <= buffer.length) {
    const kind = buffer.toString('ascii', offset, offset + 4), size = buffer.readUInt32LE(offset + 4);
    if (size > buffer.length - offset - 8) return false;
    if (kind === 'VP8L') image ||= size >= 5 && buffer[offset + 8] === 47;
    if (kind === 'VP8 ') image ||= size >= 10 && buffer.toString('hex', offset + 11, offset + 14) === '9d012a';
    offset += 8 + size + size % 2;
  }
  return image && offset === buffer.length;
}
export function validateImageBytes(buffer: Buffer, declared: string): MediaType {
  if (!buffer.length || buffer.length > MAX_MEDIA_BYTES) throw new HttpError(400, 'Invalid avatar size.');
  const type = png(buffer) ? 'image/png' : jpeg(buffer) ? 'image/jpeg' : webp(buffer) ? 'image/webp' : null;
  if (!type || type !== declared) throw new HttpError(400, 'Image bytes are truncated, unsupported or do not match the declared MIME.');
  return type;
}
