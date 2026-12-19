import { expect, test } from '@playwright/test';
import { attachTelemetryAndGuards, gotoVerifiedApp } from './helpers.ts';

test.describe('Phase 11 Browser Verification — Theme Studio & Persistence', () => {
  test('switches built-in themes, customizes colors, tests undo/redo, rejects unsafe imports, exports, and persists across reload', async ({
    page,
    baseURL,
  }, testInfo) => {
    const telemetry = attachTelemetryAndGuards(page, testInfo, baseURL);

    await gotoVerifiedApp(page, baseURL, '/');

    const primaryNav = page.getByRole('navigation', { name: 'Primary documentation navigation' });
    await primaryNav.getByRole('button', { name: 'Ecosystem' }).click();

    const subNav = page.getByRole('navigation', { name: 'Ecosystem and Studios navigation' });
    await subNav.getByRole('button', { name: 'Theme Studio' }).click();

    const studioNav = page.getByRole('navigation', { name: 'Theme Studio Sections' });
    await expect(studioNav).toBeVisible();

    // 1. Built-in presets & light/dark toggle
    await page.getByRole('button', { name: /Ocean/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'ocean');

    // Global Theme Studio toolbar toggle (first match; second belongs to Real-Time Component Playground)
    await page.getByRole('button', { name: 'dark', exact: true }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-color-scheme', 'dark');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);

    await page.getByRole('button', { name: 'light', exact: true }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-color-scheme', 'light');

    // 2. Color customization + Undo / Redo
    await studioNav.getByRole('button', { name: 'Color Studio' }).click();
    const colorInput = page.locator('#studio-color-input');
    await expect(colorInput).toBeVisible();
    await page.getByRole('button', { name: 'HEX', exact: true }).click();
    await colorInput.focus();
    await colorInput.fill('#1d4ed8');
    await colorInput.blur();

    await expect(page.getByText('Unsaved changes')).toBeVisible();
    const undoBtn = page.getByRole('button', { name: 'Undo', exact: true });
    await expect(undoBtn).toBeEnabled();
    await undoBtn.click();

    const redoBtn = page.getByRole('button', { name: 'Redo', exact: true });
    await expect(redoBtn).toBeEnabled();
    await redoBtn.click();

    // 3. Import & Export: valid export + round-trip + invalid & unsafe rejection
    await studioNav.getByRole('button', { name: 'Import and Export' }).click();
    await page.getByRole('button', { name: 'CSS Rules' }).click();
    await expect(page.locator('pre').first()).toContainText('--ts-');
    await page.getByRole('button', { name: 'TypeScript' }).click();
    await expect(page.locator('pre').first()).toContainText('export');
    await page.getByRole('button', { name: 'JSON v2' }).click();

    // Load valid JSON and capture a realistic unsafe variant
    await page.getByRole('button', { name: 'Load Active JSON' }).click();
    const importTextarea = page.getByLabel('Theme JSON import input');
    const validJsonText = await importTextarea.inputValue();

    // Malformed JSON rejected
    await importTextarea.fill('{ invalid json payload');
    await page.getByRole('button', { name: 'Validate & Apply Theme' }).click();
    await expect(page.getByText('Schema Validation Failed')).toBeVisible();

    // Unsafe CSS injection inside valid JSON structure rejected (respecting v2 `{ theme: ... }` envelope)
    const parsedValid = JSON.parse(validJsonText) as Record<string, unknown>;
    const innerTheme =
      parsedValid.theme && typeof parsedValid.theme === 'object'
        ? (parsedValid.theme as Record<string, unknown>)
        : parsedValid;
    const unsafeInner = {
      ...innerTheme,
      id: 'unsafe-css-probe',
      label: 'Unsafe Probe',
      lightOverrides: {
        ...((innerTheme.lightOverrides as Record<string, string>) ?? {}),
        'accent-solid': 'expression(alert(1))',
      },
    };
    const unsafeTheme = parsedValid.theme ? { ...parsedValid, theme: unsafeInner } : unsafeInner;
    await importTextarea.fill(JSON.stringify(unsafeTheme));
    await page.getByRole('button', { name: 'Validate & Apply Theme' }).click();
    await expect(page.getByText('Schema Validation Failed')).toBeVisible();

    // Valid import succeeds
    await importTextarea.fill(validJsonText);
    await page.getByRole('button', { name: 'Validate & Apply Theme' }).click();
    await expect(page.getByText(/Theme validated and imported cleanly/i)).toBeVisible();

    // 4. Create & persist custom theme across browser refresh
    await studioNav.getByRole('button', { name: 'Theme Library' }).click();
    await page.getByLabel('Theme Name').fill('Staging Canary Brand');
    await page.getByRole('button', { name: 'Create Theme' }).click();
    await expect(page.getByText('Staging Canary Brand').first()).toBeVisible();

    const storedRaw = await page.evaluate(() =>
      window.localStorage.getItem('tessera-theme-studio-v2'),
    );
    expect(storedRaw).toBeTruthy();
    const parsedStored = JSON.parse(storedRaw!) as {
      activeThemeId?: string;
      customThemes?: Array<{ label: string }>;
    };
    expect(parsedStored.customThemes?.some((t) => t.label === 'Staging Canary Brand')).toBe(true);

    // Reload browser and confirm persisted state does not corrupt active theme
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { name: /Token-Native React UI Ecosystem/i }),
    ).toBeVisible();
    const persistedThemeAttr = await page.locator('html').getAttribute('data-theme');
    expect(persistedThemeAttr).toContain('staging-canary-brand');

    await telemetry.assertClean();
  });
});
