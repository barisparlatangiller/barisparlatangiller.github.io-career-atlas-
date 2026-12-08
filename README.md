# Career Atlas — Bariş Parlatangiller

**Urban Systems & Spatial Intelligence.** A bilingual (English / German) career portfolio: an interactive atlas of where the work happened, the full career with consulting engagements, 25 projects from street to region, the #30DayMapChallenge series and CVs for three roles.

Live: `https://barisparlatangiller.github.io/<repository-name>/`

## How it works

- **One source of truth.** Every fact on the site comes from [`content/career.json`](content/career.json). Interface labels live in [`content/ui.json`](content/ui.json). Both hold English and German side by side (`{"en": "...", "de": "..."}`).
- **Static build, no framework.** `src/build.mjs` turns the JSON into plain HTML in `dist/`. The atlas is drawn at build time as SVG from Natural Earth country shapes (`world-atlas`), so there are no map tiles, API keys or trackers.
- **Language switch without new URLs.** Pages are rendered in English; `src/app.js` swaps every `data-en` / `data-de` pair in place and remembers the choice. German browsers start in German.
- **Works without JavaScript.** Map, career, projects and CV links are all in the HTML; JavaScript only adds layer filters, zoom, the info panel, the CV lens and the language switch.

## Edit the content

| I want to… | Edit |
|---|---|
| Change a job, date or bullet | `content/career.json` → `experience` |
| Add a consulting engagement | `experience` → item `freelance` → `engagements` (add `coords` to show it on the map) |
| Add a project | `projects` (id like `gi12`, `section` = `pp` / `gi` / `dc`) + images `public/images/<id>-thumb.jpg`, `-full.jpg`, optional `-board.jpg` |
| Write a case study | `projects[].case_study` → `problem` / `approach` / `outcome` / `evidence` (EN + DE). Empty fields stay hidden. |
| Link a #30DayMapChallenge day | `series.days[].url` |
| Replace a CV | `public/cv/` (keep the file names, or update them in `src/build.mjs` → `cv()`) |

Then commit to `main`. GitHub Actions builds and publishes automatically.

## Run locally

```bash
npm install
npm run build      # → dist/
npm run serve      # http://localhost:4321
```

## Deploy

1. Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions** (once).
2. Push to `main`. The workflow in `.github/workflows/pages.yml` builds with the right base URL for whatever the repository is called.

## Project files

- `BRIEF.md` — the agreed brief · `DESIGN.md` — design system · `agents/` — the four agent roles used to build and review it · `QA_REPORT.md` — review results
- `content/CONTENT_REVIEW.md` — open content questions

## Credits

Country shapes: Natural Earth via `world-atlas` (public domain). Fonts: Oswald, Newsreader, DM Sans, DM Mono (SIL Open Font License), self-hosted. All project images © Bariş Parlatangiller.
