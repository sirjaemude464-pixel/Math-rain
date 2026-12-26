import { expect, test } from './fixtures.ts';

test('a direct link works the way the hosting serves it', async ({ page }) => {
  const response = await page.goto('skins/rocket');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Rocket' })).toBeVisible();
});

test('links stay under the published path', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Skins' }).click();
  await expect(page).toHaveURL(/\/Math-rain\/skins$/);
});
