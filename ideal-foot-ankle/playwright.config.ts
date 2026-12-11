import { defineConfig, devices } from '@playwright/test';

// Tests run against a production build served by scripts/serve-dist.mjs.
//   IFA_DIST   the build directory to serve and to read routes from (default: dist)
//   IFA_PORT   the port to serve it on (default: 4321)
// Give each concurrent run its own pair so runs do not collide.
// The container image ships its own Chromium; PLAYWRIGHT_CHROMIUM lets CI or a laptop override it.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM || undefined;
const DIST = process.env.IFA_DIST || 'dist';
const PORT = Number(process.env.IFA_PORT || 4321);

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
    command: `node scripts/serve-dist.mjs "${DIST}" ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
