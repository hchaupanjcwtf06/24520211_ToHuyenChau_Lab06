import { expect, test } from '@playwright/test';
test('starts the real app in an isolated browser without service credentials', async ({ page }) => {
  await page.route('**/api/v2/posts', route => route.fulfill({ json: [] }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Góc nhìn chung.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đăng nhập', exact: true })).toBeVisible();
});
