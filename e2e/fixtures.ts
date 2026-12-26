import { readFileSync } from 'node:fs';
import { test as base } from '@playwright/test';

const api = /VITE_API_URL=(\S+)/.exec(
  readFileSync('.env.production', 'utf8'),
)?.[1];

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(`${api}/**`, async (route) => {
      const { pathname, search } = new URL(route.request().url());
      try {
        const response = await route.fetch({
          url: `http://localhost:4100${pathname}${search}`,
        });
        await route.fulfill({ response });
      } catch {
        await route.abort().catch(() => undefined);
      }
    });
    await use(context);
  },
});

export { expect } from '@playwright/test';
