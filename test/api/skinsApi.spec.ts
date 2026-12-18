import { afterEach, expect, test, vi } from 'vitest';
import { fetchSkins } from '../../src/api/skinsApi.ts';

const signal = new AbortController().signal;
const respond = (ok: boolean, body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok, status: 500, json: async () => body }),
  );

afterEach(() => vi.unstubAllGlobals());

test('rejects a response with an unexpected shape', async () => {
  respond(true, [{ id: 1 }]);
  await expect(fetchSkins('', signal)).rejects.toThrow();
});

test('rejects a server error', async () => {
  respond(false, {});
  await expect(fetchSkins('', signal)).rejects.toThrow('HTTP 500');
});
