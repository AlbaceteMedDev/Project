import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build served by `astro preview`.
// The container image ships its own Chromium; PLAYWRIGHT_CHROMIUM lets CI or a laptop override it.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM || undefined;
const PORT = Number(process.env.PORT || 4321);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  timeout: 30_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx astro preview --port ${PORT} --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
