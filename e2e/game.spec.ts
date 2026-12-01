import { expect, test } from '@playwright/test';
import { SIZE } from '../src/rules.ts';
import { cell, seedGame } from './helpers.ts';

test('opening a mine loses the game', async ({ page }) => {
  await seedGame(page);
  await page.goto('/');
  await cell(page, 0).click();
  await expect(page.getByText('Boom!')).toBeVisible();
});

test('opening every safe cell wins the game', async ({ page }) => {
  await seedGame(page);
  await page.goto('/');
  for (let i = 10; i < SIZE * SIZE; i++) await cell(page, i).click();
  await expect(page.getByText('You Win!')).toBeVisible();
});
