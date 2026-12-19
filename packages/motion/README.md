# @tessera-ui/motion

Progressive 3-tier CSS-first animation engine with optional lazy-loaded `motion` physics (`@tessera-ui/motion/framer`) and `gsap` timeline (`@tessera-ui/motion/gsap`) adapters.

## Installation

```bash
npm install @tessera-ui/motion
# Optional physics / timeline peers:
npm install motion gsap
```

**Peer Dependencies**: `react@^19.0.0` (and optional `motion@^12.0.0`, `gsap@^3.12.0`)

## Exports

- `@tessera-ui/motion` — `TesseraMotionProvider`, `MotionSlot`, `ScrollReveal`, `Parallax`, `StaggerGroup`, presets, and hooks
- `@tessera-ui/motion/framer` — Lazy-loaded `framerAdapter` (`LazyMotion` + `domAnimation`)
- `@tessera-ui/motion/gsap` — Lazy-loaded `loadGsap`, `useGsapTimeline`, `MorphingShape`
- `@tessera-ui/motion/springs.css` — CSS `@starting-style` and `linear()` spring keyframes

## License

Apache-2.0
