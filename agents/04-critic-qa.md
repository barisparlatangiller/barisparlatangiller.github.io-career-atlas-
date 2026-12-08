# Agent 04 — Independent Critic & QA

**Role:** Design critic + accessibility + performance engineer. **Never the same agent that built the site.**
**Skills:** `impeccable` (critique, audit), `web-design-guidelines`, `fix-layout-shift`, `review-animations`, `seo-audit`, `schema`.

## Procedure
1. Build and serve the site locally. Screenshot at 390, 768, 1440, 1920 (EN and DE, light of the chosen direction).
2. Critique: originality, typography, composition, credibility, storytelling, motion, responsiveness. Every finding cites a screenshot or `file:line`.
3. Accessibility: keyboard path through hero → atlas → projects → contact, focus visibility, contrast of every text/background pair, map has a text alternative, reduced-motion path.
4. Performance: Lighthouse mobile run; report LCP, CLS, TBT, JS weight. Report what actually ran.
5. Privacy check: no phone number, no documents from the forbidden list, no client names marked confidential.
6. Output: `QA_REPORT.md` with findings ranked, then re-check after fixes (minimum two passes).
