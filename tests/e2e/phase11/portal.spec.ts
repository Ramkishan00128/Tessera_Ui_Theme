import { expect, test } from '@playwright/test';
import { attachTelemetryAndGuards, gotoVerifiedApp } from './helpers.ts';

test.describe('Phase 11 Browser Verification — Documentation Portal', () => {
  test('loads homepage, navigates all top routes and Ecosystem tabs, searches docs, and inspects component APIs', async ({
    page,
    baseURL,
  }, testInfo) => {
    const telemetry = attachTelemetryAndGuards(page, testInfo, baseURL);

    await gotoVerifiedApp(page, baseURL, '/');

    // Primary navigation: Guides
    const primaryNav = page.getByRole('navigation', { name: 'Primary documentation navigation' });
    await primaryNav.getByRole('button', { name: 'Guides' }).click();
    await expect(page.getByRole('heading', { name: 'Installation Overview' })).toBeVisible();
    await page.getByRole('button', { name: /Next: Project Initialization/i }).click();
    await expect(page.getByRole('heading', { name: 'Project Initialization' })).toBeVisible();

    // Primary navigation: Components + TS/JS example toggle + Props API Reference
    await primaryNav.getByRole('button', { name: 'Components' }).click();
    await expect(page.getByRole('heading', { name: 'Button', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Props & API Reference/i })).toBeVisible();
    await page.getByRole('button', { name: 'JavaScript (.jsx)' }).click();
    await page.getByRole('button', { name: 'TypeScript (.tsx)' }).click();

    // Primary navigation: Playground
    await primaryNav.getByRole('button', { name: 'Playground' }).click();
    await expect(
      page.getByRole('heading', { name: /Component Playground & Live JSX Editor/i }),
    ).toBeVisible();

    // Primary navigation: Ecosystem -> API Reference, Registry Explorer, Theme Studio, Motion Playground, Motion Catalog
    await primaryNav.getByRole('button', { name: 'Ecosystem' }).click();
    await expect(page.getByRole('heading', { name: 'Monorepo API Reference' })).toBeVisible();

    const subNav = page.getByRole('navigation', { name: 'Ecosystem and Studios navigation' });
    await subNav.getByRole('button', { name: /Registry \(113\)/i }).click();
    await expect(
      page.getByRole('heading', { name: /Component & Theme Registry Explorer/i }),
    ).toBeVisible();
    await page.getByLabel('Search registry items').fill('accordion');
    await expect(page.getByText(/Showing \d+ of 113 registry entries/i)).toBeVisible();

    await subNav.getByRole('button', { name: 'Theme Studio' }).click();
    await expect(page.getByRole('navigation', { name: 'Theme Studio Sections' })).toBeVisible();

    await subNav.getByRole('button', { name: 'Motion Playground' }).click();
    await expect(page.getByRole('heading', { name: /Live Preset Stage/i })).toBeVisible();

    await subNav.getByRole('button', { name: 'Motion Catalog' }).click();
    await expect(page.getByRole('button', { name: 'Buttons' }).first()).toBeVisible();

    // Search dialog via header button + Escape, then Ctrl+K + query + Enter
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const searchDialog = page.getByRole('dialog', {
      name: 'Search Tessera UI documentation',
    });
    await expect(searchDialog).toBeVisible();
    await searchDialog.getByRole('button', { name: 'Close search dialog' }).click();
    await expect(searchDialog).toBeHidden();

    await page.keyboard.press('Control+k');
    await expect(searchDialog).toBeVisible();
    const searchInput = searchDialog.getByLabel('Search query');
    await searchInput.fill('Accordion');
    await expect(searchDialog.getByRole('option').first()).toBeVisible();
    await searchDialog.press('Enter');

    await expect(searchDialog).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Accordion', exact: true })).toBeVisible();

    await telemetry.assertClean();
  });
});
