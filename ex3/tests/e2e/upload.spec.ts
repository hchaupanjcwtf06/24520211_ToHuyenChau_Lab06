import { expect, test } from '@playwright/test';
import { signedFixture } from '../../../ex1/tests/fixtures';
import { login, openFeed, original, png } from './helpers';

test('signs JSON, sends native signed multipart directly, shows progress, persists metadata and deduplicates canonical delta', async ({ page }) => {
  await openFeed(page);
  const pointer = signedFixture();
  const canonical = { ...original, _id: 'uploaded', caption: 'Browser upload', mediaUrl: pointer.publicUrl };
  let signs = 0, uploads = 0, posts = 0, release: () => void = () => undefined;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v2/media/sign', async route => {
    signs++;
    expect(route.request().headers().authorization).toBe('Bearer fixture-bearer');
    expect(route.request().postDataJSON()).toEqual({ mime: 'image/png', size: png.length });
    await route.fulfill({ json: pointer });
  });
  await page.route(pointer.uploadUrl, async route => {
    uploads++;
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers()['content-type']).toMatch(/^multipart\/form-data; boundary=/);
    expect(route.request().headers().authorization).toBeUndefined();
    const body = route.request().postDataBuffer();
    expect(body?.includes(png)).toBe(true);
    expect(body?.toString('latin1')).toContain('name="signature"');
    expect(body?.toString('latin1')).toContain(pointer.fields.signature);
    expect(body?.toString('latin1')).toContain('name="file"; filename="tiny.png"');
    expect(body?.toString('latin1')).not.toContain('api_secret');
    await held;
    await route.fulfill({ json: { public_id: pointer.fields.public_id, secure_url: pointer.publicUrl, bytes: png.length, format: 'png' } });
  });
  await page.route('**/api/v2/posts', async route => {
    if (route.request().method() === 'GET') { await route.fallback(); return; }
    posts++;
    expect(route.request().headers()['content-type']).toBe('application/json');
    expect(route.request().headers().authorization).toBe('Bearer fixture-bearer');
    expect(route.request().postDataJSON()).toEqual({ caption: 'Browser upload', mediaUrl: pointer.publicUrl });
    await route.fulfill({ status: 201, json: canonical });
  });
  await login(page);
  await page.getByLabel('Chọn ảnh').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: png });
  await page.getByLabel('Nội dung', { exact: true }).fill('Browser upload');
  await page.getByRole('button', { name: 'Đăng bài', exact: true }).click();
  await expect(page.getByRole('progressbar', { name: 'Tiến độ tải ảnh' })).toBeVisible();
  await expect.poll(() => uploads).toBe(1);
  expect(posts).toBe(0);
  release();
  await expect(page.getByText('Đã đăng bài.', { exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.evaluate(post => { window.labFixture.emit(post); window.labFixture.emit(post); }, canonical);
  await expect(page.getByRole('article')).toHaveCount(1);
  expect({ signs, uploads, posts }).toEqual({ signs: 1, uploads: 1, posts: 1 });
});

test('rejects unsupported/oversized files before signing and never posts after provider failure', async ({ page }) => {
  await openFeed(page); await login(page);
  let signs = 0, posts = 0;
  const pointer = signedFixture();
  await page.route('**/api/v2/media/sign', route => { signs++; return route.fulfill({ json: pointer }); });
  await page.route('**/api/v2/posts', route => {
    if (route.request().method() === 'GET') return route.fallback();
    posts++; return route.fulfill({ status: 500, json: {} });
  });
  await page.getByLabel('Chọn ảnh').setInputFiles({ name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
  await expect(page.getByRole('alert')).toContainText('Chỉ chấp nhận');
  await expect(page.getByRole('button', { name: 'Đăng bài', exact: true })).toBeDisabled();
  await page.getByLabel('Chọn ảnh').setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  await expect(page.getByRole('alert')).toContainText('5 MiB');
  expect(signs).toBe(0);
  await page.route(pointer.uploadUrl, route => route.fulfill({ status: 503, json: { error: 'Controlled provider failure' } }));
  await page.getByLabel('Chọn ảnh').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: png });
  await page.getByLabel('Nội dung', { exact: true }).fill('Must not be posted');
  await page.getByRole('button', { name: 'Đăng bài', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Không thể đăng bài');
  expect(signs).toBe(1); expect(posts).toBe(0);
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('cancels an in-flight direct upload before metadata creation', async ({ page }) => {
  await openFeed(page); await login(page);
  const pointer = signedFixture(); let posts = 0, reachedUpload = false, release: () => void = () => undefined;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v2/media/sign', route => route.fulfill({ json: pointer }));
  await page.route(pointer.uploadUrl, async route => { reachedUpload = true; await held; await route.abort('aborted').catch(() => undefined); });
  await page.route('**/api/v2/posts', route => {
    if (route.request().method() === 'GET') return route.fallback();
    posts++; return route.fulfill({ status: 500, json: {} });
  });
  await page.getByLabel('Chọn ảnh').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: png });
  await page.getByLabel('Nội dung', { exact: true }).fill('Cancelled');
  try {
    await page.getByRole('button', { name: 'Đăng bài', exact: true }).click();
    await expect.poll(() => reachedUpload).toBe(true);
    await page.getByRole('button', { name: 'Hủy tải', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Đã hủy tải ảnh');
    expect(posts).toBe(0);
  } finally { release(); }
});
