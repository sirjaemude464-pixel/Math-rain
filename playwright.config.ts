import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173/Math-rain/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'node server/skinsServer.ts',
      url: 'http://localhost:4100/api/skins',
      env: { PORT: '4100', MOCK_DELAY_MS: '0', MOCK_FAIL: '0' },
    },
    {
      command: 'node server/pagesServer.ts',
      url: 'http://localhost:4173/Math-rain/',
    },
  ],
});
