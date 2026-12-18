import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchSkins } from '../../src/api/skinsApi.ts';
import {
  SETTINGS_KEY,
  SettingsProvider,
} from '../../src/context/SettingsContext.tsx';
import { SkinProvider, useSkin } from '../../src/context/SkinContext.tsx';

vi.mock('../../src/api/skinsApi.ts', () => ({
  fetchSkins: vi.fn(),
  DEFAULT_SKIN: {
    id: 'default',
    name: 'Classic',
    category: '',
    mine: 'm',
    flag: 'f',
  },
}));

const Probe = () => <p>{useSkin().name}</p>;

const renderWithSaved = (skinId: string) => {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ theme: 'light', skinId }),
  );
  vi.mocked(fetchSkins).mockResolvedValue([
    { id: 'garden', name: 'Garden', category: 'x', mine: 'm', flag: 'f' },
  ]);
  render(
    <SettingsProvider>
      <SkinProvider>
        <Probe />
      </SkinProvider>
    </SettingsProvider>,
  );
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test('uses the saved skin while the partner still offers it', async () => {
  renderWithSaved('garden');
  expect(await screen.findByText('Garden')).toBeTruthy();
});

test('falls back to the classic skin when the saved one is gone', async () => {
  renderWithSaved('removed');
  await act(async () => {});
  expect(screen.getByText('Classic')).toBeTruthy();
});
