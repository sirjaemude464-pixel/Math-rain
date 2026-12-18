import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173' },
  webServer: [
    {
      command: 'node server/skinsServer.ts',
      url: 'http://localhost:4100/api/skins',
      env: { PORT: '4100', MOCK_DELAY_MS: '0', MOCK_FAIL: '0' },
    },
    {
      command: 'npm run build && npm run preview -- --port 4173 --strictPort',
      url: 'http://localhost:4173',
      env: { VITE_API_URL: 'http://localhost:4100' },
      timeout: 120000,
    },
  ],
});
