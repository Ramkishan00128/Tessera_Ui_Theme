# Animation Engine Specification — `@tessera-ui/motion`

Tessera UI's animation engine provides responsive, physically grounded motion with **zero mandatory JavaScript animation dependencies**, progressive enhancement to full physics, and strict accessibility guarantees.

---

## 1. Core Architecture: Progressive 3-Tier Motion

```
+-------------------------------------------------------------------+
|                        Component Authoring                        |
|   Uses <MotionSlot preset="dialogContent" state={presenceState}>  |
+---------------------------------+---------------------------------+
                                  |
         +------------------------+------------------------+
         v                        v                        v
+-----------------+    +--------------------+    +--------------------+
|     Tier 0      |    |   Tier 1 (Default) |    |   Tier 2 (Opt-In)  |
|  Reduced / None |    |   Pure CSS Engine  |    |   Framer Adapter   |
|                 |    |                    |    |                    |
| Instant state   |    | @starting-style    |    | LazyMotion +       |
| 0ms transitions |    | linear() springs   |    | domAnimation       |
| 0 KB JS         |    | data-state hooks   |    | layoutId / gestures|
+-----------------+    +--------------------+    +--------------------+
```

---

## 2. Tier 1: Zero-JS CSS Motion Engine (Default)

Every component ships working enter, exit, hover, and press animations out of the box using **0 KB of external animation JS**:

1. **CSS Spring Approximations via `linear()`:**
   `@tessera-ui/motion/springs.css` defines precomputed physics curves:
   - `--ts-ease-spring-snappy`: crisp 240ms spring with minimal overshoot (buttons, switches, tooltips)
   - `--ts-ease-spring-gentle`: smooth 320ms spring (dialogs, drawers, sheets)
   - `--ts-ease-out-expo`: rapid deceleration curve (popovers, command menus)
2. **Discrete Entry & Exit via `Presence` + `@starting-style`:**
   - `@tessera-ui/primitives`'s `<Presence>` coordinates mount/unmount with `data-state="open" | "closing" | "closed"`.
   - Entry uses `@starting-style` (wrapped safely with `@keyframes` fallback for older browsers).
   - Exit keeps the element mounted in `"closing"` state until `animationend` / `transitionend` fires (with a bounded `duration + 50ms` fallback timer so elements can never get stuck).
3. **Origin-Aware Overlays:**
   Floating primitives expose `--ts-transform-origin` computed from `@floating-ui/dom`'s placement (`top`, `bottom-start`, etc.), ensuring popovers and menus scale directly out of their trigger anchor.

---

## 3. Tier 2: Optional Physics Adapter (`@tessera-ui/motion/framer`)

When applications want **shared-element `layoutId` transitions** (e.g., sliding tab indicators, expanding cards), **velocity-driven drag dismissal** (drawers, swipeable toasts), or **pointer-tracking kinetic effects** (`MagneticButton`, `Dock`):

1. Consumer mounts `<TesseraMotionProvider>` once near the app root:
   ```tsx
   import { TesseraMotionProvider } from '@tessera-ui/motion';
   import { framerAdapter } from '@tessera-ui/motion/framer';

   export function Providers({ children }: { children: React.ReactNode }) {
     return (
       <TesseraMotionProvider adapter={framerAdapter} reducedMotion="user">
         {children}
       </TesseraMotionProvider>
     );
   }
   ```
2. `framerAdapter` internally wraps `motion/react`'s `<LazyMotion features={loadDomAnimation} strict>` where `loadDomAnimation = () => import('motion/react').then((m) => m.domAnimation)`.
3. Result: **Initial SSR & hydration JS excludes `motion`** until client idle/interaction, and `motion` is a purely **optional `peerDependency`** of `@tessera-ui/motion`. Apps that never install `motion` still build and animate via Tier 1 CSS cleanly.

---

## 4. Global Motion Policy & Reduced Motion Contract

`<TesseraMotionProvider>` accepts `reducedMotion?: 'user' | 'always' | 'never'` (default `'user'`):

- **`useReducedMotion()` Hook:** Subscribes to `window.matchMedia('(prefers-reduced-motion: reduce)')` (SSR-safe, defaults to `false` on server, syncs cleanly on mount) combined with provider context.
- **Behavior Under Reduced Motion:**
  - Transform translations (`translateY`, `scale`, `rotate`, marquee movement, magnetic pull) are **suppressed**.
  - Cross-fade opacity transitions compress to subtle `<= 120ms` or instant state swaps.
  - `@tessera-ui/themes` injects `@media (prefers-reduced-motion: reduce)` CSS rules overriding `--ts-motion-duration-scale: 0` so Tier 1 CSS animations automatically obey OS preferences even without React JS running.

---

## 5. Standardized Motion Presets Catalog

| Preset Name | Physics / Curve | Used By | Tier 1 (CSS) | Tier 2 (Physics Upgrade) |
| :--- | :--- | :--- | :--- | :--- |
| `tactilePress` | Stiff micro-spring (`scale(0.97)`) | `Button`, `IconButton` | `:active` CSS transform | Spring pointer tap release |
| `dialogOverlay` | Linear opacity fade (`180ms`) | `Dialog`, `Drawer` | CSS `@starting-style` + fade | Synchronized backdrop spring |
| `dialogContent` | Gentle spring (`0.96 -> 1`, `y: 6px -> 0`) | `Dialog`, `Command` | CSS `linear()` spring | Interruptible spring + focus |
| `popoverOrigin` | Out-expo (`0.95 -> 1` from trigger) | `Popover`, `Select`, `Menu` | `--ts-transform-origin` CSS | Velocity-aware spring |
| `drawerSlide` | Axis slide (`100% -> 0`) | `Drawer`, `Sheet` | CSS transform transition | Velocity drag-to-dismiss |
| `tabIndicator` | Shared geometry slide | `Tabs`, `SegmentedControl` | CSS border/bg transition | `layoutId` FLIP glide |
| `toastSlide` | Stack slide + collapse | `Toast` | CSS `@keyframes` stack | Swipe-to-dismiss physics |
| `accordionExpand` | Height auto-reveal | `Accordion`, `Collapsible` | CSS `grid-template-rows: 0fr -> 1fr` | Interruptible height spring |

---

## 6. Performance Budgets & GPU Rules

- **Compositor-Only Properties:** All default presets animate exclusively `transform`, `opacity`, `clip-path`, or CSS Grid `grid-template-rows` (for accordions). Animating `top`, `left`, `margin`, or `box-shadow` directly on every frame is prohibited.
- **No Layout Thrashing:** `Floating` measurements and `SpotlightCard` mouse coordinates cache bounding rects on resize/pointer-enter and write via `requestAnimationFrame` to CSS custom properties (`--ts-pointer-x`, `--ts-pointer-y`).
- **Bundle Budget:**
  - `@tessera-ui/motion` core: **<= 1.8 KB** gzipped.
  - `@tessera-ui/motion/framer` lazy chunk: **<= 16 KB** gzipped (`domAnimation` only, never `domMax` unless explicitly requested via `./framer-max`).
