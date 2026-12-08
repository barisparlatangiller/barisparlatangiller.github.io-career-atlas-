# DESIGN.md — Career Atlas

## Concept
**The web edition of Portfolio 2027 ("Urban Systems & Spatial Intelligence").** The PDF portfolio, the CVs and the site read as one system. The signature element is the **career atlas**: the "Territories & Scales" plate made interactive — countries shaded by type of practice, every workplace, consulting engagement, project and #30DayMapChallenge map placed where it happened. It is a map because the person is a planner and geospatial analyst; no decorative 3D.

Chosen over three alternatives (A Atlas Plate, B Night Survey, C Editorial Chapters — see `directions/` in the working folder) because it reuses an identity Bars already designed and approved, keeps plan graphics legible on a light ground, and puts GIS identity in the first viewport.

## Typography
| Role | Face | Use |
|---|---|---|
| Display | **Oswald** 500/600, uppercase | H1/H2, project titles in grids, numbers |
| Serif | **Newsreader** 400 + italic | Tagline, project-page titles, section numerals I/II/III |
| Text | **DM Sans** 400/500 | Body, buttons, lists |
| Utility | **DM Mono** 400, uppercase, +0.13em | Kickers, dates, codes, metadata |

Self-hosted WOFF2, Latin + Latin-Extended subsets (Turkish characters ş ı ğ İ), `font-display: swap`, only Oswald 600 preloaded.
Scale: H1 `clamp(46px, 5.4vw, 90px)`, H2 `clamp(40px, 4.4vw, 72px)`, body 16 px, line-height 1.6.

## Colour tokens — "Ink & paper" (chosen by Bars, 8 Dec 2026)
Near-monochrome so the project images carry the colour; one accent.
| Token | Hex | Meaning |
|---|---|---|
| `--paper` | #f7f6f2 | Page ground |
| `--paper-2` / `--paper-3` | #e9e7e1 / #dcd9d1 | Other countries, placeholders |
| `--ink` | #151515 | Text, rules, workplaces, section I, primary button |
| `--muted` | #5c5b57 | Secondary text (≥ 4.5:1) |
| `--g1 … --g5` | #3d3c39 · #6b6a66 · #9c9890 · #bdb9b0 · #dedad2 | Greys: map layers (PP/GI/DC), countries, Gantt |
| `--accent` / `--accent-t` | #d2461f / #b53a17 | Home base, consulting, statement, mottos, focus ring (text uses `-t`) |

## Grid & spacing
Max width 1440 px; side margin `clamp(20px, 3.6vw, 56px)`. Sections separated by a 1 px ink rule and 96 px bottom space. Hero 5/7 split; works index 220 px label column + auto-fill grid (min 220 px). Hairline rules, no shadows, radius only on tags.

## Motion
CSS first. Only: map zoom (viewBox tween, 650 ms ease-in-out-cubic), image zoom on hover (1.03, 500 ms), button colour (180 ms), engagement dimming (250 ms). No scroll-jacking, no loaders, no text animations. `prefers-reduced-motion` turns all of it off (zoom becomes instant).

## Components
Header (sticky, mono identity, section nav, EN/DE toggle) · Atlas (SVG + info panel + layer chips + zoom buttons + text list) · Facts strip · Gantt timeline · Lens switch · Job entry · Engagement card · Works index (section header + cards) · Feature image with caption card · Method steps · Competency groups with tags · 30DMC day list · CV cards · Contact · Project page (header, meta list, full-bleed image, technical board, prev/next).

## Responsive
≤ 1100 px: header nav hidden (sections reachable by scrolling and in-page CTAs). ≤ 960 px: single column, Gantt scrolls horizontally. ≤ 560 px: info panel moves under the map, smaller display sizes.

## Accessibility
WCAG 2.2 AA target. Skip link; landmark structure; one H1 per page; visible focus (2 px terracotta). Map markers are focusable buttons with labels; the map has a title/desc and a full text list ("All places as a list"). Language switch sets `<html lang>`. Content readable without JavaScript.

## Content rules
No invented facts; empty case-study fields are hidden. No phone number, address or personal documents. Freelance clients stay anonymous.
