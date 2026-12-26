import { expect, test } from '@playwright/test';

const SKINS = '**/api/skins*';
const garden = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: /Garden/ });

test('a failed load can be retried without reloading the page', async ({
  page,
}) => {
  let failing = true;
  await page.route(SKINS, (route) =>
    failing ? route.fulfill({ status: 500, body: '{}' }) : route.continue(),
  );
  await page.goto('/skins');
  await expect(page.getByRole('alert')).toBeVisible();
  failing = false;
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(garden(page)).toBeVisible();
});

test('fast category changes show the latest choice', async ({ page }) => {
  await page.route(SKINS, async (route) => {
    if (
      new URL(route.request().url()).searchParams.get('category') === 'nature'
    ) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    await route.continue().catch(() => undefined);
  });
  await page.goto('/skins');
  const select = page.getByRole('combobox', { name: 'Category' });
  await select.selectOption('nature');
  await select.selectOption('space');
  await page.waitForTimeout(1500);
  await expect(page.getByRole('button', { name: /Rocket/ })).toBeVisible();
  await expect(garden(page)).toHaveCount(0);
});
