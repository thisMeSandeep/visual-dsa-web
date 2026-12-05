import { defineConfig, devices } from '@playwright/test';

/** The built site is served here for end-to-end tests (`next dev` keeps port 3000). */
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

/**
 * End-to-end tests against the static export, in Chromium, Firefox and WebKit
 * (docs/tech-stack.md §13). `bun run e2e` builds the site first unless one is already being
 * served on PORT.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Otherwise every page of every test would start precaching the whole site. The offline spec
    // allows them again.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: `bun run build && bunx serve out --listen ${PORT} --no-clipboard`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
