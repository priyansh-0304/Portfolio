# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are recruiters and hiring managers evaluating Priyansh Arora for full-time AI/ML roles (2026). They arrive from resume/application links and the GitHub profile, skim quickly on desktop or mobile, open a few project sheets, and shortlist for interviews.

## Product Purpose

A personal portfolio presenting 13 AI/ML and full-stack projects as a browsable exhibition. Success means a visitor quickly grasps the candidate's capability and evidence quality, opens project sheets, follows repo links, and initiates contact (email, LinkedIn, GitHub, resume PDF).

## Positioning

"Measured, not vibes": every project carries real evaluation numbers (retrieval Hit@4/MRR, AUC/recall, p99 latency, exact test counts) and explicitly stated limits. A neighbouring portfolio could copy the gallery presentation but not the underlying measured results, evaluation harnesses, and honestly reported weak outcomes.

## Operating Context

Visitors evaluate in desktop and mobile browsers, often multitasking between applications. Contact happens off-site (email, LinkedIn, résumé download). The owner maintains content in `src/data/data.js` and deploys the static build.

## Capabilities and Constraints

- Static, hash-routed single-page app (React + Vite + Three.js); no backend, no accounts.
- Open fonts only (Anton, Newsreader, IBM Plex Mono); no licensed fonts.
- No commerce features: no cart, checkout, wishlist, currency, or newsletter.
- No invented metrics: every number traces to a repository README, eval report, or resume source.
- Single content source: `src/data/data.js` (13 projects merged from 7 resume variants and GitHub repositories).
- Theme and view preferences persist locally; theme defaults to the visitor's OS preference.

## Brand Commitments

Editorial gallery identity in the rhythm of shutabug.com (3D exhibition room, clothesline of prints, light list views, project sheets), reinterpreted with dark room surfaces in both themes and warm paper document pages in light theme. Voice is precise, evidence-first, and dry; project sheets are first-person and specific.

## Evidence on Hand

- 24 public GitHub repositories under github.com/priyansh-0304 (13 linked from the portfolio, including backend repositories for Expense Tracker and Job Portal).
- Evaluation outputs inside repositories (e.g. delta-chat `reports/`, DocMind and hybrid-rag-eval harnesses) backing the metrics quoted on sheets.
- Resume PDF served from `public/priyansh-arora-resume.pdf`.

Absences not to fabricate: testimonials, employer logos, user counts, pricing, or deployment claims beyond what repositories show.

## Product Principles

1. Measure before tuning — every claim carries its number and how it was produced.
2. Honest limits — failure modes and weak results are stated on the sheet, not buried.
3. Evidence over adjectives — thresholds, datasets, and latencies instead of superlatives.
4. Respect the visitor's time — scannable structure, keyboard-first navigation, fast static load.

## Accessibility & Inclusion

Keyboard-operable gallery (arrow keys plus Enter to open the centred print), visible focus, skip link, ARIA labelling on interactive regions, `prefers-reduced-motion` honoured (boot reveal skipped, motion damped), and light/dark themes that follow the OS by default with a manual override.
