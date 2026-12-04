import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  use: { baseURL, browserName: 'chromium' },
  webServer: [
    {
      command: 'node tests/fixtures/reels-test-server.js',
      url: 'http://127.0.0.1:4101/api/v2/reels',
      timeout: 120_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
      url: baseURL,
      timeout: 30_000,
    },
  ],
});
