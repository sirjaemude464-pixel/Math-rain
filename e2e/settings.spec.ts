import { expect, test } from '@playwright/test';

test('theme choice survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Theme/ }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
