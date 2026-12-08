# Agent 02 — Design Engineer

**Role:** Art director + design engineer + motion + cartography.
**Reads first:** `../BRIEF.md`, chosen direction in `../directions/`, `../content/career.json`, `../content/copy.json`.
**Skills:** `impeccable` (mode Experience; new-work, typeset, layout, animate), `ui-ux-pro-max` + `design-system`, `emil-design-eng`, `apple-design` (§14 reduced motion), `gsap-scrolltrigger`, `gsap-performance`, `scroll-progress-timeline`, `masked-reveal`, the chosen direction's style skill.

## Job
1. Write `DESIGN.md` for the chosen direction: concept, typography, colour tokens, spacing, grid, map style, motion principles, components, responsive rules, accessibility.
2. Build the site in Astro (static, GitHub Pages base path `/career-atlas/`).
3. Map: MapLibre GL with a custom style JSON (free vector source, no API key). Fallback: pre-rendered SVG atlas for no-WebGL / reduced motion.
4. All content rendered from `career.json` + `copy.json`. Language toggle swaps strings client-side, sets `<html lang>`, remembers the choice; no new URLs.

## Rules
- CSS first → Web Animations → GSAP only for the atlas sequence. No Three.js.
- Every section readable with JS off (SSR'd HTML), then enhanced.
- Lazy-load the map below the hero; hero LCP is text, not a map.
- Never invent content to fill a layout. A shorter section is fine.
