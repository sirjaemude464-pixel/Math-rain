import { expect, test } from '@playwright/test';

test('back keeps the filter and forward reopens the skin', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Skins' }).click();
  const select = page.getByRole('combobox', { name: 'Category' });
  await select.selectOption('space');
  await page.getByRole('link', { name: 'Open Rocket' }).click();
  await expect(page.getByRole('heading', { name: 'Rocket' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/skins\?category=space$/);
  await expect(select).toHaveValue('space');
  await expect(page.getByRole('link', { name: 'Open Aliens' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open Garden' })).toHaveCount(0);
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Rocket' })).toBeVisible();
});

test('a direct skin link works on first visit and reload', async ({ page }) => {
  await page.goto('/skins/rocket');
  const heading = page.getByRole('heading', { name: 'Rocket' });
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
});
