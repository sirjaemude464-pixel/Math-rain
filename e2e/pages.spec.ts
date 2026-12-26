import { expect, test } from '@playwright/test';
import { cell, seedGame } from './helpers.ts';

test('navigation marks the section and keeps the game', async ({ page }) => {
  await seedGame(page);
  await page.goto('/');
  const game = page.getByRole('link', { name: 'Game' });
  const skins = page.getByRole('link', { name: 'Skins' });
  await expect(game).toHaveAttribute('aria-current', 'page');
  await cell(page, 10).click({ button: 'right' });
  await page.evaluate(() => Object.assign(window, { marker: true }));
  await skins.click();
  await expect(skins).toHaveAttribute('aria-current', 'page');
  await expect(game).not.toHaveAttribute('aria-current', 'page');
  await game.click();
  await expect(cell(page, 10)).toHaveText('🚩');
  expect(await page.evaluate(() => 'marker' in window)).toBe(true);
});

test('an unknown address leads back to the game', async ({ page }) => {
  await page.goto('/nothing/here');
  await expect(page.getByText('Page not found')).toBeVisible();
  await page.getByRole('link', { name: 'Go to the game' }).click();
  await expect(cell(page, 0)).toBeVisible();
});

test('a removed skin is explained', async ({ page }) => {
  await page.goto('/skins/removed');
  await expect(page.getByText('This skin no longer exists.')).toBeVisible();
  await page.getByRole('link', { name: 'All skins' }).click();
  await expect(page.getByRole('link', { name: 'Open Rocket' })).toBeVisible();
});

test('a failed skin page can be retried', async ({ page }) => {
  let failing = true;
  await page.route('**/api/skins*', (route) =>
    failing ? route.fulfill({ status: 500, body: '{}' }) : route.continue(),
  );
  await page.goto('/skins/rocket');
  await expect(page.getByRole('alert')).toBeVisible();
  failing = false;
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('heading', { name: 'Rocket' })).toBeVisible();
  await expect(page).toHaveURL(/\/skins\/rocket$/);
});

test('a skin opens in a new tab', async ({ page, context }) => {
  await page.goto('/skins?category=space');
  const opened = context.waitForEvent('page');
  await page
    .getByRole('link', { name: 'Open Rocket' })
    .click({ modifiers: ['ControlOrMeta'] });
  const tab = await opened;
  await expect(tab.getByRole('heading', { name: 'Rocket' })).toBeVisible();
  await expect(page).toHaveURL(/\/skins\?category=space$/);
});

test('a shared link keeps the own skin until chosen', async ({ page }) => {
  await page.goto('/skins');
  const own = page.getByRole('button', { name: /Garden/ });
  await own.click();
  await page.goto('/skins/rocket');
  const use = page.getByRole('button', { name: 'Use this skin' });
  await expect(use).toHaveAttribute('aria-pressed', 'false');
  await page.goto('/skins');
  await expect(own).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/skins/rocket');
  await use.click();
  await page.reload();
  await expect(use).toHaveAttribute('aria-pressed', 'true');
});

test('the All skins link keeps the filter', async ({ page }) => {
  await page.goto('/skins?category=space');
  await page.getByRole('link', { name: 'Open Rocket' }).click();
  await page.getByRole('link', { name: 'All skins' }).click();
  await expect(page).toHaveURL(/\/skins\?category=space$/);
});

test('a theme change keeps the skin chosen in another tab', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const tab = await context.newPage();
  await tab.goto('/skins/rocket');
  await tab.getByRole('button', { name: 'Use this skin' }).click();
  await page.getByRole('button', { name: /theme|dark|light/i }).click();
  await tab.reload();
  await expect(
    tab.getByRole('button', { name: 'Use this skin' }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('a category skin works when the full catalog fails', async ({ page }) => {
  await page.route('**/api/skins*', (route) =>
    new URL(route.request().url()).searchParams.get('category')
      ? route.continue()
      : route.fulfill({ status: 503, body: '{}' }),
  );
  await page.goto('/skins?category=space');
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  await page.getByRole('button', { name: /Rocket/ }).click();
  await page.getByRole('link', { name: 'Open Rocket' }).click();
  await expect(page.getByRole('heading', { name: 'Rocket' })).toBeVisible();
});

test('a skin added after the first load opens', async ({ page }) => {
  const comet = {
    id: 'comet',
    name: 'Comet',
    category: 'space',
    mine: 'x',
    flag: 'y',
  };
  await page.route('**/api/skins?category=space', (route) =>
    route.fulfill({ json: [comet] }),
  );
  await page.goto('/skins');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('space');
  await page.getByRole('link', { name: 'Open Comet' }).click();
  await expect(page.getByRole('heading', { name: 'Comet' })).toBeVisible();
});

test('category=all is a single option', async ({ page }) => {
  await page.goto('/skins?category=all');
  await expect(page.getByRole('option', { name: 'all' })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Open Rocket' })).toBeVisible();
});
