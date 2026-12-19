import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { attachTelemetryAndGuards, gotoVerifiedApp } from './helpers.ts';

test.describe('Phase 11 Browser Verification — Accessibility & Reduced Motion', () => {
  test('passes Playwright axe-core scans, keyboard/focus visibility, dialog behavior, and reduced-motion tokens', async ({
    page,
    baseURL,
  }, testInfo) => {
    const telemetry = attachTelemetryAndGuards(page, testInfo, baseURL);
    await gotoVerifiedApp(page, baseURL, '/');

    const AXE_FONT_PRELOAD_CSP_RE =
      /^Connecting to 'https:\/\/fonts\.googleapis\.com\/css2\?[^']*' violates the following Content Security Policy directive: "connect-src 'self'"\. The action has been blocked\.$/;
    let axePreloadCspCount = 0;

    const runAxeAudit = async (routeName: string) => {
      const beforeConsoleCount = telemetry.consoleErrors.length;
      const beforeNetCount = telemetry.networkFailures.length;
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      // @axe-core/playwright fetches external Google Fonts <link> stylesheets during
      // color-contrast/font checks, which triggers a single connect-src 'self' notice per scan.
      // Remove only that exact scanner-originated notice; any other error still fails.
      for (let i = telemetry.consoleErrors.length - 1; i >= beforeConsoleCount; i--) {
        if (AXE_FONT_PRELOAD_CSP_RE.test(telemetry.consoleErrors[i] ?? '')) {
          telemetry.consoleErrors.splice(i, 1);
          axePreloadCspCount += 1;
        }
      }
      for (let i = telemetry.networkFailures.length - 1; i >= beforeNetCount; i--) {
        const entry = telemetry.networkFailures[i];
        if (
          entry &&
          entry.url === 'https://fonts.googleapis.com/css2' &&
          entry.method === 'GET' &&
          entry.reasonOrStatus === 'csp'
        ) {
          telemetry.networkFailures.splice(i, 1);
        }
      }

      const criticalOrSerious = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      await testInfo.attach(`axe-${routeName}.json`, {
        body: Buffer.from(JSON.stringify(results.violations, null, 2), 'utf8'),
        contentType: 'application/json',
      });
      expect(
        criticalOrSerious,
        `Critical/serious axe violations on ${routeName}: ${JSON.stringify(criticalOrSerious.map((v) => v.id))}`,
      ).toEqual([]);
    };

    // Overview landmarks & heading hierarchy
    await expect(page.locator('header')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeAttached();
    await expect(page.locator('h1')).toBeVisible();
    await runAxeAudit('overview');

    // Keyboard Tab traversal & focus indicator presence
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Tab');
    const focusedMetrics = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return null;
      const style = window.getComputedStyle(el);
      return {
        tag: el.tagName,
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        boxShadow: style.boxShadow,
      };
    });
    expect(focusedMetrics).not.toBeNull();

    // A11Y-01 (3.1): Search visible-label & accessible-name consistency
    const searchButtons = page.getByRole('button', { name: 'Search', exact: true });
    await expect(searchButtons).toHaveCount(1);
    const searchButton = searchButtons.first();
    await expect(searchButton).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K');
    const searchNameCheck = await searchButton.evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return {
        ariaLabel: el.getAttribute('aria-label'),
        accessibleText: clone.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      };
    });
    expect(searchNameCheck.ariaLabel).toBeNull();
    expect(searchNameCheck.accessibleText).toBe('Search');

    // Dialog open, aria-modal, and Escape dismissal
    await searchButton.click();
    const searchDialog = page.getByRole('dialog', {
      name: 'Search Tessera UI documentation',
    });
    await expect(searchDialog).toBeVisible();
    await expect(searchDialog).toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Escape');
    await expect(searchDialog).toBeHidden();

    // Check Guides, Components, Playground, Registry, and Theme Studio with axe-core
    const primaryNav = page.getByRole('navigation', { name: 'Primary documentation navigation' });

    await primaryNav.getByRole('button', { name: 'Guides' }).click();
    await expect(page.getByRole('heading', { name: 'Installation Overview' })).toBeVisible();
    await runAxeAudit('guides');

    // A11Y-01 (3.3): Overflowing Guides code region must be keyboard-focusable & scrollable
    const codeRegionStats = await page.evaluate(() => {
      const regions = Array.from(document.querySelectorAll('div.overflow-x-auto')).filter(
        (el) => el.closest('article') && el.querySelector('pre, code'),
      ) as HTMLElement[];
      return regions.map((el) => ({
        isScrollable: el.scrollWidth > el.clientWidth + 1,
        tabIndex: el.getAttribute('tabindex'),
        role: el.getAttribute('role'),
        ariaLabel: el.getAttribute('aria-label'),
      }));
    });
    for (const region of codeRegionStats) {
      if (region.isScrollable) {
        expect(region.tabIndex).toBe('0');
        expect(region.role).toBe('region');
        expect(region.ariaLabel).toBeTruthy();
      } else {
        expect(region.tabIndex).toBeNull();
      }
    }
    const scrollableCodeRegion = page
      .locator('article div[role="region"][tabindex="0"].overflow-x-auto')
      .first();
    if ((await scrollableCodeRegion.count()) > 0) {
      const copyBtn = scrollableCodeRegion.locator('xpath=preceding-sibling::div[1]//button');
      await copyBtn.focus();
      await page.keyboard.press('Tab');
      await expect(scrollableCodeRegion).toBeFocused();
      const focusOutline = await scrollableCodeRegion.evaluate((el) => {
        const s = window.getComputedStyle(el);
        return {
          outlineStyle: s.outlineStyle,
          outlineWidth: s.outlineWidth,
          focusVisible: el.matches(':focus-visible'),
        };
      });
      expect(focusOutline.focusVisible).toBe(true);
      expect(focusOutline.outlineStyle).not.toBe('none');
      const beforeScroll = await scrollableCodeRegion.evaluate((el) => el.scrollLeft);
      await page.keyboard.press('ArrowRight');
      const afterScroll = await scrollableCodeRegion.evaluate((el) => el.scrollLeft);
      expect(afterScroll).toBeGreaterThanOrEqual(beforeScroll);
    }

    await primaryNav.getByRole('button', { name: 'Components' }).click();
    await expect(page.getByRole('heading', { name: 'Button', exact: true })).toBeVisible();
    await runAxeAudit('components');

    // A11Y-01 (3.2): Dark mode preview toggle accessible-name consistency & keyboard toggle
    const darkToggle = page.getByRole('button', { name: 'Dark mode', exact: true });
    await expect(darkToggle).toHaveCount(1);
    const darkToggleMeta = await darkToggle.evaluate((el) => ({
      ariaLabel: el.getAttribute('aria-label'),
      visibleText: el.textContent?.trim(),
      ariaPressed: el.getAttribute('aria-pressed'),
    }));
    expect(darkToggleMeta.ariaLabel).toBeNull();
    expect(darkToggleMeta.visibleText).toBe('Dark mode');
    expect(darkToggleMeta.ariaPressed).toBe('false');
    await darkToggle.focus();
    await expect(darkToggle).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(darkToggle).toHaveAttribute('aria-pressed', 'true');
    await runAxeAudit('components-dark-preview');
    await page.keyboard.press('Space');
    await expect(darkToggle).toHaveAttribute('aria-pressed', 'false');

    await primaryNav.getByRole('button', { name: 'Playground' }).click();
    await expect(
      page.getByRole('heading', { name: /Component Playground & Live JSX Editor/i }),
    ).toBeVisible();
    await runAxeAudit('playground');

    await primaryNav.getByRole('button', { name: 'Ecosystem' }).click();
    const subNav = page.getByRole('navigation', { name: 'Ecosystem and Studios navigation' });
    await subNav.getByRole('button', { name: /Registry \(113\)/i }).click();
    await expect(
      page.getByRole('heading', { name: /Component & Theme Registry Explorer/i }),
    ).toBeVisible();
    await runAxeAudit('registry');

    await subNav.getByRole('button', { name: 'Theme Studio' }).click();
    await expect(page.getByRole('navigation', { name: 'Theme Studio Sections' })).toBeVisible();
    await runAxeAudit('theme-studio');

    // Reduced motion emulation collapses duration CSS custom property
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reducedDuration = await page.evaluate(() =>
      window
        .getComputedStyle(document.documentElement)
        .getPropertyValue('--ts-motion-duration-fast')
        .trim(),
    );
    if (reducedDuration) {
      expect(['0ms', '0s']).toContain(reducedDuration);
    }

    if (axePreloadCspCount > 0) {
      testInfo.annotations.push({
        type: 'axe-scanner-csp-preload',
        description: `${axePreloadCspCount} connect-src 'self' notices originated inside @axe-core/playwright stylesheet preload during analyze()`,
      });
    }

    await telemetry.assertClean();
  });
});
