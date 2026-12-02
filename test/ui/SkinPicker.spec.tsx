import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchSkins, type Skin } from '../../src/api/skinsApi.ts';
import { SkinPicker } from '../../src/components/SkinPicker.tsx';
import { SettingsProvider } from '../../src/context/SettingsContext.tsx';

vi.mock('../../src/api/skinsApi.ts', () => ({ fetchSkins: vi.fn() }));

const mocked = vi.mocked(fetchSkins);
const skin = (name: string): Skin => ({
  id: name,
  name,
  category: 'x',
  mine: 'm',
  flag: 'f',
});
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
};
const renderPicker = () =>
  render(
    <SettingsProvider>
      <SkinPicker />
    </SettingsProvider>,
  );

beforeEach(() => {
  mocked.mockReset();
  localStorage.clear();
});
afterEach(cleanup);

test('shows loading and then the loaded skins', async () => {
  mocked.mockResolvedValue([skin('Garden')]);
  renderPicker();
  expect(screen.getByRole('status')).toBeTruthy();
  expect(await screen.findByRole('button', { name: /Garden/ })).toBeTruthy();
});

test('shows an error and recovers after retry', async () => {
  mocked
    .mockRejectedValueOnce(new Error('fail'))
    .mockResolvedValueOnce([skin('Garden')]);
  renderPicker();
  expect(await screen.findByRole('alert')).toBeTruthy();
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('button', { name: /Garden/ })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('keeps the latest filter when an older response arrives last', async () => {
  const slow = deferred<Skin[]>();
  const fast = deferred<Skin[]>();
  mocked.mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
  renderPicker();
  await userEvent.selectOptions(
    screen.getByRole('combobox', { name: 'Category' }),
    'space',
  );
  await act(async () => {
    fast.resolve([skin('Rocket')]);
    slow.resolve([skin('Garden')]);
  });
  expect(screen.getByRole('button', { name: /Rocket/ })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Garden/ })).toBeNull();
});
