# Theme Accessibility Report — WCAG 2.2 AA & AAA Verification

## 1. Automated Semantic Contrast Audit
Every built-in theme (all 8 canonical `THEME_PRESETS` and all 14 `STUDIO_THEME_PRESETS`) is verified in both `light` and `dark` color schemes by `validateContrastPairs(resolveSemanticTokens(preset, scheme))`.

Verified pairs (`minimum: 4.5:1` AA normal text, `>= 10:1` on primary ink for `high-contrast`):
1. `ink-primary on bg-canvas`
2. `ink-primary on bg-surface`
3. `ink-secondary on bg-surface`
4. `ink-on-accent on accent-solid`
5. `accent-ink on accent-soft`
6. `secondary-ink on secondary-soft`
7. `success-ink on success-soft`
8. `warning-ink on warning-soft`
9. `danger-ink on danger-soft`
10. `info-ink on info-soft`

## 2. Real-Time Repair & Cohesive Theme Generator
- When a developer edits a foreground/background token inside **Color Studio**, the contrast validator recomputes relative luminance over alpha composites in real time and offers one-click **Fix** per pair or **Fix All Contrast** using `suggestAccessibleColor(fg, bg, minRatio)`.
- `generateCohesiveTheme({ targetContrast: 'AA' | 'AAA' })` automatically adjusts accent luminance and repairs all semantic ink pairs to guarantee `allPassing: true` for both WCAG AA (`4.5:1`) and WCAG AAA (`7.0:1`).

## 3. Studio UI Accessibility & Reduced Motion
- `tests/integration/theme-studio.test.tsx` runs `vitest-axe` (`axe-core`) directly on the mounted `<ThemeStudio />` tree with **0 violations**.
- Keyboard-accessible controls across navigation tabs, listboxes (`role="listbox"` / `role="option"` / `aria-selected`), sliders (`<label htmlFor>`), live announcement region (`aria-live="polite"`), focus outlines (`--ts-focus-ring`), and system/explicit `prefers-reduced-motion` (`reducedMotion: 'user' | 'always' | 'never'`) support.
- Built-in `@media (forced-colors: active)` CSS rules map focus rings and borders to system `Highlight` and `ButtonText` keywords.
