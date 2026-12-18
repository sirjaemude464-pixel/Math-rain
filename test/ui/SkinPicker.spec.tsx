import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchSkins, type Skin } from '../../src/api/skinsApi.ts';
import { SkinPicker } from '../../src/components/SkinPicker.tsx';
import { SettingsProvider } from '../../src/context/SettingsContext.tsx';
import { SkinProvider, useSkin } from '../../src/context/SkinContext.tsx';

vi.mock('../../src/api/skinsApi.ts', () => ({
  fetchSkins: vi.fn(),
  DEFAULT_SKIN: { id: 'default', name: 'Classic', mine: 'm', flag: 'f' },
}));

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
const Probe = () => <p>board: {useSkin().name}</p>;
const renderPicker = () =>
  render(
    <SettingsProvider>
      <SkinProvider>
        <MemoryRouter>
          <SkinPicker />
        </MemoryRouter>
        <Probe />
      </SkinProvider>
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
  mocked
    .mockResolvedValueOnce([
      { ...skin('Tree'), category: 'nature' },
      { ...skin('Star'), category: 'space' },
    ])
    .mockReturnValueOnce(slow.promise)
    .mockReturnValueOnce(fast.promise);
  renderPicker();
  await screen.findByRole('option', { name: 'space' });
  const select = screen.getByRole('combobox', { name: 'Category' });
  await userEvent.selectOptions(select, 'nature');
  await userEvent.selectOptions(select, 'space');
  await act(async () => {
    fast.resolve([skin('Rocket')]);
    slow.resolve([skin('Garden')]);
  });
  expect(screen.getByRole('button', { name: /Rocket/ })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Garden/ })).toBeNull();
});

test('shows a message for an empty list', async () => {
  mocked.mockResolvedValue([]);
  renderPicker();
  expect(await screen.findByText('No skins found.')).toBeTruthy();
});

test('requests the list once and updates the board after retry', async () => {
  mocked
    .mockRejectedValueOnce(new Error('fail'))
    .mockResolvedValueOnce([skin('Rocket')]);
  renderPicker();
  await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
  await userEvent.click(await screen.findByRole('button', { name: /Rocket/ }));
  expect(screen.getByText('board: Rocket')).toBeTruthy();
  expect(mocked).toHaveBeenCalledTimes(2);
});
