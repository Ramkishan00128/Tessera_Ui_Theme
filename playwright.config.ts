import { defineConfig, devices } from '@playwright/test';

const allowLocalhost = process.env.PW_ALLOW_LOCALHOST === 'true';
const rawStagingUrl = process.env.STAGING_URL?.trim();

function resolveBaseUrl(): string | undefined {
  if (rawStagingUrl) {
    let parsed: URL;
    try {
      parsed = new URL(rawStagingUrl);
    } catch {
      throw new Error(`Invalid STAGING_URL provided to Playwright: "${rawStagingUrl}"`);
    }
    const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol !== 'https:' && !(isLocalHost && parsed.protocol === 'http:')) {
      throw new Error(
        `STAGING_URL must use https:// (got "${parsed.protocol}") unless targeting localhost`,
      );
    }
    return parsed.toString().replace(/\/$/, '');
  }

  if (allowLocalhost) {
    return 'http://127.0.0.1:4173';
  }

  return undefined;
}

const baseURL = resolveBaseUrl();
const authToken = process.env.STAGING_AUTH_TOKEN?.trim();
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH?.trim() || undefined;

export default defineConfig({
  testDir: './tests/e2e/phase11',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  outputDir: './test-results/phase11/artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report/phase11', open: 'never' }],
    ['junit', { outputFile: 'test-results/phase11/junit.xml' }],
    ['json', { outputFile: 'test-results/phase11/results.json' }],
  ],
  use: {
    baseURL,
    headless: true,
    ignoreHTTPSErrors: false,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
    launchOptions: executablePath ? { executablePath } : undefined,
    extraHTTPHeaders: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer:
    !rawStagingUrl && allowLocalhost
      ? {
          command: 'npm run preview -- --port 4173 --host 127.0.0.1 --strictPort',
          url: 'http://127.0.0.1:4173',
          reuseExistingServer: !process.env.CI,
          timeout: 60_000,
        }
      : undefined,
});
