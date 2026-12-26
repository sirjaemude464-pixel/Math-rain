import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { App } from '../../src/App.tsx';
import { GameProvider } from '../../src/context/GameContext.tsx';
import { SettingsProvider } from '../../src/context/SettingsContext.tsx';
import { SkinProvider } from '../../src/context/SkinContext.tsx';
import { buildState } from '../../src/rules.ts';

const cell = (column: number) =>
  screen.getByRole('button', { name: `Cell 1 ${column}` });

beforeEach(() => {
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  localStorage.setItem(
    'minesweeper-save',
    JSON.stringify(buildState([0, 55, 56, 57, 58, 59, 60, 61, 62, 63], 'Ann')),
  );
  render(
    <SettingsProvider>
      <SkinProvider>
        <GameProvider>
          <MemoryRouter>
            <App />
          </MemoryRouter>
        </GameProvider>
      </SkinProvider>
    </SettingsProvider>,
  );
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

test('right click places a flag', () => {
  fireEvent.contextMenu(cell(1));
  expect(cell(1).textContent).toBe('🚩');
});

test('an opened cell shows its number', () => {
  fireEvent.click(cell(2));
  expect(cell(2).textContent).toBe('1');
});

test('the reset button starts a new game', () => {
  fireEvent.click(cell(1));
  fireEvent.click(screen.getByRole('button', { name: '😵' }));
  expect(screen.getByText('Playing')).toBeTruthy();
});
