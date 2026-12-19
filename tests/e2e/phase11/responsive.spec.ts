import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { attachTelemetryAndGuards, gotoVerifiedApp } from './helpers.ts';

const REQUIRED_VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'compact-desktop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

test.describe('Phase 11 Browser Verification — Responsive Viewports', () => {
  for (const vp of REQUIRED_VIEWPORTS) {
    test(`renders Overview, Components, Playground, and Theme Studio cleanly at ${vp.width}x${vp.height} (${vp.name})`, async ({
      page,
      baseURL,
    }, testInfo) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const telemetry = attachTelemetryAndGuards(page, testInfo, baseURL);

      const screenshotDir = path.resolve(process.cwd(), 'test-results/phase11/screenshots');
      fs.mkdirSync(screenshotDir, { recursive: true });

      const navigate = async (label: string) => {
        if (vp.width < 768) {
          const toggle = page.getByRole('button', { name: /Open navigation menu/i });
          await expect(toggle).toBeVisible();
          const box = await toggle.boundingBox();
          expect(box).not.toBeNull();
          expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width);
          await toggle.click();
          const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
          await expect(mobileNav).toBeVisible();
          await mobileNav.getByRole('button', { name: label, exact: true }).click();
        } else {
          const primaryNav = page.getByRole('navigation', {
            name: 'Primary documentation navigation',
          });
          await primaryNav.getByRole('button', { name: label, exact: true }).click();
        }
      };

      const checkNoOverflowAndCapture = async (routeSlug: string) => {
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${routeSlug} at ${vp.name}: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}`,
        ).toBeLessThanOrEqual(overflow.innerWidth);

        await page.screenshot({
          path: path.join(screenshotDir, `${vp.name}-${vp.width}x${vp.height}-${routeSlug}.png`),
          fullPage: false,
        });
      };

      await gotoVerifiedApp(page, baseURL, '/');
      await checkNoOverflowAndCapture('overview');

      await navigate('Components');
      await expect(page.getByRole('heading', { name: 'Button', exact: true })).toBeVisible();
      await checkNoOverflowAndCapture('components');

      await navigate('Playground');
      await expect(
        page.getByRole('heading', { name: /Component Playground & Live JSX Editor/i }),
      ).toBeVisible();
      await checkNoOverflowAndCapture('playground');

      if (vp.width < 768) {
        await page.getByRole('button', { name: /Open navigation menu/i }).click();
        await page
          .getByRole('navigation', { name: 'Mobile navigation' })
          .getByRole('button', { name: 'Theme Studio', exact: true })
          .click();
      } else {
        await navigate('Ecosystem');
        await page
          .getByRole('navigation', { name: 'Ecosystem and Studios navigation' })
          .getByRole('button', { name: 'Theme Studio', exact: true })
          .click();
      }
      await expect(page.getByRole('navigation', { name: 'Theme Studio Sections' })).toBeVisible();
      await checkNoOverflowAndCapture('theme-studio');

      // RESP-01: Verify Theme Studio playground pill tab-list fits inside viewport,
      // keeps internal scrolling distinct from document overflow, and preserves keyboard navigation
      const tabList = page.getByRole('tablist', { name: 'Playground component categories' });
      await expect(tabList).toBeVisible();
      const tabMetrics = await tabList.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return {
          right: Math.round(r.right * 10) / 10,
          left: Math.round(r.left * 10) / 10,
          clientWidth: el.clientWidth,
          scrollWidth: el.scrollWidth,
          innerWidth: window.innerWidth,
          docScrollWidth: document.documentElement.scrollWidth,
          overflowX: window.getComputedStyle(el).overflowX,
        };
      });
      expect(tabMetrics.right).toBeLessThanOrEqual(tabMetrics.innerWidth + 1);
      expect(tabMetrics.docScrollWidth).toBeLessThanOrEqual(tabMetrics.innerWidth);
      if (tabMetrics.scrollWidth > tabMetrics.clientWidth) {
        expect(['auto', 'scroll']).toContain(tabMetrics.overflowX);
      }

      const controlsTab = tabList.getByRole('tab', { name: 'Actions & Forms' });
      const surfacesTab = tabList.getByRole('tab', { name: 'Surfaces & Overlays' });
      const dataTab = tabList.getByRole('tab', { name: 'Data & Charts' });
      await controlsTab.focus();
      await expect(controlsTab).toBeFocused();

      await page.keyboard.press('ArrowRight');
      await expect(surfacesTab).toBeFocused();
      await expect(surfacesTab).toHaveAttribute('aria-selected', 'true');
      const triggerFocus = await surfacesTab.evaluate((el) => {
        const s = window.getComputedStyle(el);
        return {
          outlineStyle: s.outlineStyle,
          outlineWidth: s.outlineWidth,
          focusVisible: el.matches(':focus-visible'),
        };
      });
      expect(triggerFocus.focusVisible).toBe(true);
      expect(triggerFocus.outlineStyle).not.toBe('none');
      await page.keyboard.press('ArrowRight');
      await expect(dataTab).toHaveAttribute('aria-selected', 'true');
      await expect(dataTab).toBeInViewport();
      await page.keyboard.press('ArrowRight');
      await expect(controlsTab).toHaveAttribute('aria-selected', 'true');

      await telemetry.assertClean();
    });
  }
});
