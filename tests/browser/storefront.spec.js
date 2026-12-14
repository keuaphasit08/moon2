import { test, expect } from '@playwright/test';
import { defaults } from '../../src/defaults.js';

test('quote and contact open before site content finishes loading', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const requestedProduct = 'สินค้าทดสอบจากหลังบ้าน';
  const content = {
    ...defaults,
    products: [...defaults.products, { id: 30000, name: requestedProduct, category: 'กระเป๋า', visible: true }],
  };
  let releaseContent;
  const waiting = new Promise(resolve => { releaseContent = resolve; });
  await page.route('**/rest/v1/site_content?*', async route => {
    const { pathname, searchParams } = new URL(route.request().frame().url());
    if (searchParams.has('product')) {
      await waiting;
      await route.fulfill({ json: { id: 1, content } });
    } else if (pathname === '/quote') {
      await route.abort();
    } else {
      await route.fulfill({ json: { id: 1, content: defaults } });
    }
  });

  await page.goto('/');
  await page.locator('.header-quote').click();
  await expect(page.getByRole('heading', { name: 'ขอใบเสนอราคาฟรี' })).toBeVisible();
  await page.getByRole('navigation', { name: 'เมนูหลัก' }).getByRole('link', { name: 'ติดต่อเรา' }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.getByRole('region', { name: 'ติดต่อเรา' }).getByRole('link', { name: 'LINE' })).toBeInViewport();

  await page.goto(`/quote?${new URLSearchParams({ product: requestedProduct })}`);
  const product = page.getByLabel('เลือกสินค้าที่สนใจ');
  await expect(product).toHaveValue('');
  releaseContent();
  await expect(product).toHaveValue(requestedProduct);
});

test('the last three portfolio photos open at full size and can be closed', async ({ page }) => {
  await page.route('**/rest/v1/site_content?*', route => route.fulfill({ json: { id: 1, content: defaults } }));
  await page.goto('/#portfolio');

  for (const id of [24, 34, 36]) {
    const { name } = defaults.products.find(product => product.id === id);
    const thumbnail = page.getByRole('button', { name: `ดูภาพ ${name}` });
    await thumbnail.click();
    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.getByRole('img', { name }).evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    if (id === 24) await page.keyboard.press('Escape');
    else await dialog.getByRole('button', { name: 'ปิดภาพ' }).click();
    await expect(dialog).toBeHidden();
    await expect(thumbnail).toBeFocused();
  }
});
