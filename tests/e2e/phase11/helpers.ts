import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page, type TestInfo } from '@playwright/test';

export interface TelemetryCollector {
  consoleErrors: string[];
  pageErrors: string[];
  networkFailures: Array<{ url: string; method: string; reasonOrStatus: string | number }>;
  externalFontHosts: string[];
  unexpectedExternalHosts: string[];
  assertClean: () => Promise<void>;
}

const ALLOWED_EXTERNAL_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

function sanitizeUrlForArtifact(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    // Strip query parameters or credentials that could accidentally contain tokens
    parsed.username = '';
    parsed.password = '';
    parsed.search = '';
    return parsed.toString();
  } catch {
    return rawUrl.split('?')[0] ?? rawUrl;
  }
}

export function resolveExpectedOrigin(baseURL: string | undefined): string {
  const allowLocalhost = process.env.PW_ALLOW_LOCALHOST === 'true';
  const configured = process.env.STAGING_URL?.trim();

  if (!configured && !allowLocalhost) {
    throw new Error(
      'BLOCKED: STAGING_URL is not configured and PW_ALLOW_LOCALHOST is not "true". Refusing silent fallback to localhost.',
    );
  }

  if (!baseURL) {
    throw new Error('BLOCKED: Playwright baseURL is undefined. Provide STAGING_URL.');
  }

  return new URL(baseURL).origin;
}

export async function gotoVerifiedApp(
  page: Page,
  baseURL: string | undefined,
  route = '/',
): Promise<void> {
  const origin = resolveExpectedOrigin(baseURL);
  const response = await page.goto(route, { waitUntil: 'domcontentloaded' });

  if (!response) {
    throw new Error(`BLOCKED: Navigation to ${origin}${route} produced no HTTP response.`);
  }

  const finalUrl = page.url();
  if (finalUrl.includes('__cookie_check.html') || finalUrl.includes('accounts.google.com')) {
    throw new Error(
      `BLOCKED: Staging origin redirected to authentication gate (${sanitizeUrlForArtifact(finalUrl)}). Provide authorized Cloud Run credentials.`,
    );
  }

  const status = response.status();
  if (status >= 400) {
    throw new Error(
      `BLOCKED: Staging origin ${sanitizeUrlForArtifact(finalUrl)} returned HTTP ${status}.`,
    );
  }

  await expect(
    page.getByRole('heading', { name: /Token-Native React UI Ecosystem/i }),
  ).toBeVisible();
}

export function attachTelemetryAndGuards(
  page: Page,
  testInfo: TestInfo,
  baseURL: string | undefined,
): TelemetryCollector {
  const origin = resolveExpectedOrigin(baseURL);
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const networkFailures: Array<{ url: string; method: string; reasonOrStatus: string | number }> =
    [];
  const externalFontHosts = new Set<string>();
  const unexpectedExternalHosts = new Set<string>();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  page.on('requestfailed', (req) => {
    const failureText = req.failure()?.errorText ?? 'requestfailed';
    // Ignore aborted navigation noise only if explicitly aborted by page navigation, keep everything else
    networkFailures.push({
      url: sanitizeUrlForArtifact(req.url()),
      method: req.method(),
      reasonOrStatus: failureText,
    });
  });

  page.on('request', (req) => {
    const reqUrl = req.url();
    if (reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) return;
    try {
      const parsed = new URL(reqUrl);
      if (parsed.origin !== origin) {
        if (ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname)) {
          externalFontHosts.add(parsed.hostname);
        } else {
          unexpectedExternalHosts.add(parsed.hostname);
        }
      }
    } catch {
      // Ignore non-HTTP pseudo URLs
    }
  });

  page.on('response', (res) => {
    if (res.status() >= 400) {
      networkFailures.push({
        url: sanitizeUrlForArtifact(res.url()),
        method: res.request().method(),
        reasonOrStatus: res.status(),
      });
    }
  });

  return {
    consoleErrors,
    pageErrors,
    networkFailures,
    get externalFontHosts() {
      return [...externalFontHosts];
    },
    get unexpectedExternalHosts() {
      return [...unexpectedExternalHosts];
    },
    async assertClean() {
      const payload = {
        testTitle: testInfo.title,
        targetOrigin: origin,
        consoleErrors,
        pageErrors,
        networkFailures,
        externalFontHosts: [...externalFontHosts],
        unexpectedExternalHosts: [...unexpectedExternalHosts],
      };

      await testInfo.attach('browser-telemetry.json', {
        body: Buffer.from(JSON.stringify(payload, null, 2), 'utf8'),
        contentType: 'application/json',
      });

      const logDir = path.resolve(process.cwd(), 'test-results/phase11/logs');
      fs.mkdirSync(logDir, { recursive: true });
      const slug = testInfo.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 80);
      fs.writeFileSync(
        path.join(logDir, `${slug}.telemetry.json`),
        JSON.stringify(payload, null, 2),
        'utf8',
      );

      expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Browser console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
      expect(
        networkFailures,
        `Failed network requests: ${JSON.stringify(networkFailures)}`,
      ).toEqual([]);
      expect([...unexpectedExternalHosts], `Unexpected external host requests detected`).toEqual(
        [],
      );
    },
  };
}
