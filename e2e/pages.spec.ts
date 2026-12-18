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
  await page.goto('/skins/rocket');
  const use = page.getByRole('button', { name: 'Use this skin' });
  await expect(use).toHaveAttribute('aria-pressed', 'false');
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
