import type { Page } from '@playwright/test';
import type { Post } from '../../../ex0/src/feed/schema';
export const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jFz8AAAAASUVORK5CYII=', 'base64');
export const original: Post = { _id: 'original', authorUid: 'fixture-user', username: 'Chau', caption: 'Original post',
  mediaUrl: 'https://res.cloudinary.com/fixture/image/upload/original.png', createdAt: '2026-12-11T00:00:00Z' };
export async function images(page: Page) {
  await page.route('https://res.cloudinary.com/**', route => route.fulfill({ contentType: 'image/png', body: png }));
}
export async function openFeed(page: Page, posts: Post[] = []) {
  await images(page);
  await page.route('**/api/v2/posts', route => route.request().method() === 'GET' ? route.fulfill({ json: posts }) : route.fallback());
  await page.goto('/');
}
export async function login(page: Page) {
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Đăng nhập' });
  await dialog.getByLabel('Email', { exact: true }).fill('student@example.test');
  await dialog.getByLabel('Mật khẩu', { exact: true }).fill('valid-password');
  await dialog.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).waitFor();
}
