import { expect, test } from '@playwright/test';
import { attachTelemetryAndGuards, gotoVerifiedApp } from './helpers.ts';

declare global {
  interface Window {
    __tesseraXssTriggered?: boolean;
  }
}

test.describe('Phase 11 Browser Verification — Interactive Playground & Real Sandbox', () => {
  test('switches presets, edits props/code, toggles viewports/themes, and blocks unsafe JSX execution', async ({
    page,
    baseURL,
  }, testInfo) => {
    const telemetry = attachTelemetryAndGuards(page, testInfo, baseURL);
    const dialogsTriggered: string[] = [];

    page.on('dialog', async (dialog) => {
      dialogsTriggered.push(dialog.message());
      await dialog.dismiss();
    });

    await gotoVerifiedApp(page, baseURL, '/');
    await page.evaluate(() => {
      window.__tesseraXssTriggered = false;
    });

    const primaryNav = page.getByRole('navigation', { name: 'Primary documentation navigation' });
    await primaryNav.getByRole('button', { name: 'Playground' }).click();

    const componentSelect = page.getByLabel('Playground component');
    await expect(componentSelect).toBeVisible();
    await componentSelect.selectOption('badge');

    // Interactive prop control editing updates synchronized code & preview
    const controlsAside = page.getByRole('complementary', { name: 'Component prop controls' });
    const firstSelectControl = controlsAside.locator('select').first();
    await expect(firstSelectControl).toBeVisible();
    const options = await firstSelectControl.locator('option').allTextContents();
    if (options.length > 1) {
      await firstSelectControl.selectOption(options[1]!);
    }

    const editor = page.getByLabel('Editable JSX playground source');
    await expect(editor).toHaveValue(/<Badge/i);

    // Viewport switching inside Playground
    const frame = page.getByTestId('playground-viewport-frame');
    await page.getByRole('button', { name: 'Mobile (375px)' }).click();
    await expect(frame).toHaveCSS('width', '375px');
    await page.getByRole('button', { name: 'Tablet (768px)' }).click();
    await expect(frame).toHaveCSS('width', '768px');
    await page.getByRole('button', { name: 'Desktop (100%)' }).click();

    // Scoped Theme & Color Scheme switching
    await page.getByLabel('Preview theme').selectOption('ocean');
    const darkToggle = page.getByRole('button', { name: 'Dark mode', exact: true });
    await expect(darkToggle).toHaveAttribute('aria-pressed', 'false');
    await darkToggle.click();
    await expect(darkToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(/Theme: ocean \(dark\)/i)).toBeVisible();

    // Safe JSX edit updates rendered preview
    await editor.fill(`<Badge tone="success">Live Chromium Verified</Badge>`);
    await expect(frame.getByText('Live Chromium Verified')).toBeVisible();

    // Invalid JSX fails safely with sandbox alert
    await editor.fill(`<UnclosedComponent`);
    await expect(frame.getByRole('alert')).toContainText(/JSX Sandbox Error/i);

    // Real browser XSS / CSS injection / dangerous URI payloads must be rejected & never execute
    const maliciousPayloads = [
      `<Button onClick="window.__tesseraXssTriggered=true;alert(1)">Evil Click</Button>`,
      `<div onmouseover={"window.__tesseraXssTriggered=true"}>Hover</div>`,
      `<a href={"javascript:window.__tesseraXssTriggered=true"}>Bad JS Link</a>`,
      `<a href="&#x6a;avascript:alert(1)">Entity Link</a>`,
      `<div srcDoc="<script>window.__tesseraXssTriggered=true</script>">Frame</div>`,
      `<div style={{"backgroundImage":"url(https://evil.example/tracker.png)"}}>CSS</div>`,
    ];

    for (const payload of maliciousPayloads) {
      await editor.fill(payload);
      await expect(frame.getByRole('alert')).toContainText(/JSX Sandbox Error/i);
    }

    const xssExecuted = await page.evaluate(() => Boolean(window.__tesseraXssTriggered));
    expect(xssExecuted).toBe(false);
    expect(dialogsTriggered).toEqual([]);

    // Reset restores clean default state
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(frame.getByRole('alert')).toHaveCount(0);

    await telemetry.assertClean();
  });
});
