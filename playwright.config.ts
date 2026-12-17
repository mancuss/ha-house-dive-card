import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:5199' },
  webServer: { command: 'npm run dev', url: 'http://localhost:5199', reuseExistingServer: false },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1400, height: 866 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
