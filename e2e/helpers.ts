import type { Page } from '@playwright/test';
import { SIZE, buildState } from '../src/rules.ts';

export const cell = (page: Page, index: number) =>
  page.getByRole('button', {
    name: `Cell ${Math.floor(index / SIZE) + 1} ${(index % SIZE) + 1}`,
    exact: true,
  });

export const seedGame = (page: Page) =>
  page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [
      'minesweeper-save',
      JSON.stringify(buildState([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'Ann')),
    ],
  );
