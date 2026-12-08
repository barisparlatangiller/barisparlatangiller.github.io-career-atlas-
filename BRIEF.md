# PROJECT: CAREER ATLAS — Baris Parlatangiller

Revised brief (8 Dec 2026). Replaces the generic "Signature" prompt. Approved by Bars in workshop.

## 0. Decisions already made

| Topic | Decision |
|---|---|
| Repository | **New repo**, working name `career-atlas` → `https://barisparlatangiller.github.io/career-atlas/` (Bars creates the empty repo) |
| Languages | **English + German**, switched in place by a toggle. **No separate URLs** per language. Choice remembered per visitor. |
| Positioning | Whole person: professional + academic history **and** projects, portfolio-style. Featured projects up front, full archive behind. |
| Visual identity | **Portfolio 2027** (Urban Systems & Spatial Intelligence): paper, Oswald + Newsreader + DM Sans/Mono, sage/slate/sand per section I/II/III, terracotta home base. Direction D. |
| Signature visual | A **career atlas**: a custom-styled map where every job, study place, project and award sits where it happened. Not a 3D sculpture. |
| Source of truth | `content/career.json` — every visible fact comes from this one file. Adding a project = adding one entry. |
| Stack | Static **Astro**, **MapLibre GL** (own style, no paid tiles/keys), CSS-first motion, GSAP ScrollTrigger only for the atlas sequence. No Three.js, no React unless an island truly needs it. |
| Audience | (1) Recruiters / hiring managers in Germany & DACH: 5-second understanding. (2) Curious visitors from LinkedIn: immersive exploration. |

## 1. Agents

Four agents, defined in `agents/`. They run in this order; the critic never builds.

1. `01-story-architect.md` — narrative, sections, copy (EN+DE)
2. `02-design-engineer.md` — art direction, design system, build
3. `03-hiring-manager.md` — recruiter review
4. `04-critic-qa.md` — independent critique, accessibility, performance, screenshots

## 2. Skills (from `1_Skills/`, used selectively)

Read the SKILL.md before use. Do not use skills that are not listed here without a reason.

| Purpose | Skill (path in 1_Skills) |
|---|---|
| Art direction & anti-template | `impeccable-main/skill` (mode: **Experience**), `taste-skill-main` (only its house rules on edges, one section per screen, no captions on visuals, no phone numbers) |
| Portfolio structure | `Skills-main-2/agent-skills/web-design/editorial-portfolio-chapters` |
| Visual language candidates | `…/light-mode-paper-technical`, `…/technical-wireframe-info-layout`, `…/book-serif-index` |
| Design system / tokens | `ui-ux-pro-max-skill-main-2/.claude/skills/ui-ux-pro-max`, `…/design-system` |
| Motion | `skills-main-3/skills/emil-design-eng`, `skills-main-3/skills/apple-design` (reduced motion, restraint), `motion-design-skill-…/motion-design`, `skills-main-3/skills/choreograph` |
| Scroll | `gsap-skills-main/skills/gsap-scrolltrigger`, `gsap-performance`, `Skills-main-2/…/scroll-progress-timeline`, `…/masked-reveal` |
| Copy | `marketingskills-…/skills/copywriting` (no AI tells, claims must be supportable) |
| QA | `agent-skills-5a37…/skills/web-design-guidelines` (Vercel), `skills-main-3/skills/fix-layout-shift`, `review-animations`, `marketingskills-…/seo-audit`, `schema` |

Not used: shadcn/radix, react-native, swift, ads, sms, paywalls, game skills, Vercel deploy (we deploy to GitHub Pages).
Duplicate copies of the same repo (taste ×3, agent-skills ×2, 3d-website ×2): use the `-main` copy.

## 3. Information architecture

1. **Hero** — name, one-line identity, base (Frankfurt), primary actions: *View work*, *Download CV*, *Contact*. Language toggle and section nav visible immediately. No loader.
2. **Career atlas** (signature) — map + timeline in sync. Scroll or click moves through: Izmir (studies, BEB, SINIR, Konak) → Frankfurt (ASP) → Baku → Oman (Nizwa, Wadi Andam) → Munich / Unterschleißheim → independent work. Each stop: role, dates, 2–3 verified points. A static list version is always present for keyboard, screen readers and reduced motion.
3. **Works index** — 25 projects in three sections (I Professional · II Geospatial Intelligence · III Design Competitions), each with thumbnail → case-study page/panel (technical board + full-bleed). **Featured** — 6–8 case studies (Problem · Context · My role · Approach · Tools · Outcome · Evidence). Empty fields are hidden, never invented.
4. **Map archive** — all projects + 30 days of #30DayMapChallenge as filterable layers on the atlas (Professional / Competition / Research / 30DMC) and as a list.
5. **How I work** — the 5-step methodology from the portfolio (Input → Process → Model → Decision → Experience).
6. **Skills & tools** — grouped plainly; no percentages, no logos wall.
7. **Education, awards, languages**
8. **CV** — lens switch: *GIS & Geodata* / *Urban & Regional Planning* / *Site Selection*, each linking its PDF (EN/DE follows the language toggle).
9. **Contact** — email, LinkedIn, GitHub. **No phone, no address, no ID/permit/reference documents.**

## 4. Rules kept from the original prompt

- Never fabricate employers, dates, numbers, awards or outcomes. Missing → omit, or mark `needs_content` in the data file.
- No skill percentages, artificial statistics, generic marketing phrases, purple/blue SaaS gradients, glassmorphism, neon, custom cursors, loading screens, typewriter text.
- Essential information never waits for animation. No scroll hijacking. `prefers-reduced-motion` respected.
- Targets (to be measured, not claimed): WCAG 2.2 AA; Lighthouse mobile ≥ 90; LCP ≤ 2.5 s; CLS ≤ 0.1.
- Screenshots at 390 / 768 / 1440 / 1920 and at least two critique-and-fix passes before delivery.

## 5. Privacy & confidentiality

- Public: name, city, email, LinkedIn, GitHub, CV PDFs (phone removed from the web versions).
- Never published: residence permit, Arbeitszeugnis, diplomas, Anabin documents, phone number.
- Employer project imagery: only material already public or already in Bars's published portfolio. Freelance clients stay anonymous.

## 6. Process

1. Content inventory → `content/career.json` + `content/CONTENT_REVIEW.md` → **Bars verifies.**
2. Three visual directions → `directions/` → **Bars picks one.**
3. DESIGN.md for the chosen direction, then build.
4. Critique passes (agent 03 + 04), fixes.
5. Deliver: site source, DESIGN.md, README.md, GitHub Pages workflow, SEO + social preview, test results, known limitations.
