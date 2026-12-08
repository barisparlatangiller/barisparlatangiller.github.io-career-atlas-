# QA report — Career Atlas

Two review passes by an independent reviewer agent (critic/QA + hiring-manager personas, see `agents/03` and `agents/04`), which did not build the site. Tests were run on the built `dist/` served locally (no gzip), Chromium via Playwright, 8 Dec 2026.

## What was actually measured

| Check | Pass 1 | Pass 2 (after fixes) |
|---|---|---|
| Lighthouse 13.7 mobile, Performance | 84 | **96** |
| Lighthouse Accessibility / Best practices / SEO | 96 / 100 / 100 | 96 / 100 / 100 |
| LCP (simulated mobile) | 3.3 s | **2.3 s** |
| CLS / TBT | 0.002 / 160 ms | 0.002 / 90 ms |
| index.html gzip | 157 KB | **95 KB** |
| axe-core serious issues | nested-interactive (map) + contrast | contrast in dimmed cards (fixed after pass 2) |
| JS console errors | none | none (home, 25 project pages, mobile, JS disabled) |
| Horizontal overflow at 390 / 768 / 1100 / 1440 / 1920 | none | none |
| Phone number anywhere in `dist/` (HTML + PDF text) | none | none |
| Personal documents in `dist/` | none | none |

Lighthouse ran locally without compression; on GitHub Pages (gzip) transfer sizes will be smaller. Field data (INP) is not available before launch.

## Fixed after pass 1
- Project pages had no text → case studies for all 11 GI projects (from the technical boards) and role + overview for all 5 PP projects (from the plates); concept boards for the 9 competitions.
- Map points drifted when zoomed → overlap offsets now in screen pixels; İzmir zoom replaced by a wider Aegean view (the 1:50m coastline is too coarse for city scale).
- Map text alternative depended on JS and the SVG contained focusable buttons → list rendered at build time; markers removed from the tab order; SVG is a single image with title/description.
- Contrast failures (sand/sage/slate/terracotta text, white on sage tags) → darker text tokens (≥ 4.8:1).
- German leaks (“25 projects”, Munich, Turkey) and wording (“Haltung”, “Geodaten-Intelligenz”, “Technisches Board”) → fixed.
- First screen did not say who he is → name is the H1 with role line; Contact button added; section nav visible on tablet/mobile.
- Weight → topology simplified and clipped; WebP thumbnails with `srcset`.
- ISOCARP fact reworded as a team award; Gantt grid lines aligned to year labels.

## Fixed after pass 2
- Remaining contrast issue in dimmed engagement cards.
- Map hint now points keyboard users to the list.
- İzmir label placed below its cluster.
- Research question removed where it repeated the lead (gi02, gi04, gi05, gi06, gi08).
- Project places bilingual; mobile nav shows a fade so it reads as scrollable; employer name spelled consistently.

## Known limitations / open
- **Impressum:** the site mentions independent consulting; German law (§5 DDG) may require an Impressum with an address. Owner decision.
- German CV PDFs contain typos from the source Word files; the web PDFs show a blank where the phone number was removed. Re-export recommended.
- No German CV for the Site Selection lens.
- Data-source and limitation texts on GI pages are English in both languages (taken verbatim from the boards).
- Several #30DayMapChallenge days still link to the series hub instead of their own repo (URLs not available).
- Map is built from Natural Earth 1:50m; fine for Europe / Middle East and country zooms, coarse at city scale.
- Open content questions: `content/CONTENT_REVIEW.md`.
