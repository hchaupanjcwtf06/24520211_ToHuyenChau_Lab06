import { expect, test } from '@playwright/test';
import { images, openFeed, original } from './helpers';

test('native dialog supports Escape/focus restoration, labels, validation and keyboard login without listener churn', async ({ page }) => {
  await openFeed(page);
  const trigger = page.getByRole('button', { name: 'Đăng nhập', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Đăng nhập' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  const email = dialog.getByLabel('Email', { exact: true }), password = dialog.getByLabel('Mật khẩu', { exact: true });
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await expect(email).toHaveAttribute('aria-describedby', /\S+/);
  await email.focus(); await page.keyboard.type('student@example.test');
  await page.keyboard.press('Tab'); await expect(password).toBeFocused();
  await page.keyboard.type('valid-password'); await page.keyboard.press('Enter');
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText('Xin chào, Chau')).toBeVisible();
  expect(await page.evaluate(() => window.labFixture.subscriptionStarts())).toBe(1);
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  await expect(trigger).toBeVisible();
});

test('shows authentication failures and supports a labelled registration flow', async ({ page }) => {
  await openFeed(page);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  const login = page.getByRole('dialog', { name: 'Đăng nhập' });
  await login.getByLabel('Email', { exact: true }).fill('student@example.test');
  await login.getByLabel('Mật khẩu', { exact: true }).fill('reject-me');
  await login.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await expect(login.getByRole('alert')).toContainText('Không thể xác thực');
  await login.getByRole('button', { name: 'Đóng hộp thoại' }).click();
  await page.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  const register = page.getByRole('dialog', { name: 'Tạo tài khoản' });
  await register.getByLabel('Tên hiển thị').fill('Chau fixture');
  await register.getByLabel('Email', { exact: true }).fill('new@example.test');
  await register.getByLabel('Mật khẩu', { exact: true }).fill('valid-password');
  await register.getByRole('button', { name: 'Tạo tài khoản', exact: true }).click();
  await expect(page.getByText('Xin chào, Chau fixture')).toBeVisible();
});

test('prepends canonical deltas once and preserves existing card state with stable keys', async ({ page }) => {
  await openFeed(page, [original]);
  const like = page.getByRole('button', { name: 'Thích bài original', exact: true });
  await like.click(); await expect(like).toHaveAttribute('aria-pressed', 'true');
  const newest = { ...original, _id: 'newest', caption: 'Newest delta' };
  await page.evaluate(post => { window.labFixture.emit(post); window.labFixture.emit(post); window.labFixture.emit({ invalid: true }); }, newest);
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.getByRole('article').first()).toContainText('Newest delta');
  await expect(like).toHaveAttribute('aria-pressed', 'true');
});

test('retains a live delta when the initial GET arrives later and surfaces failed HTTP status', async ({ page }) => {
  await images(page);
  let release: () => void = () => undefined, requests = 0;
  const held = new Promise<void>(resolve => { release = resolve; });
  const newest = { ...original, _id: 'newest', caption: 'Live before snapshot' };
  await page.route('**/api/v2/posts', async route => { requests++; await held; await route.fulfill({ json: [original, newest] }); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Góc nhìn chung.' })).toBeVisible();
  await page.evaluate(post => window.labFixture.emit(post), newest);
  release();
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.getByRole('article').first()).toContainText('Live before snapshot');
  expect(requests).toBe(1);
  await page.unroute('**/api/v2/posts');
  await page.route('**/api/v2/posts', route => route.fulfill({ status: 503, json: { error: 'Controlled failure' } }));
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('Không thể tải bảng tin');
});
