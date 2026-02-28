# Agile & Scrum — How We Work

## What is Agile?
Build in small iterations. Show real software early. Get feedback. Adjust.
Never plan everything upfront — requirements change, and that is fine.

## What is Scrum?
Scrum is a specific Agile framework. The name comes from rugby — the whole team
packing together and driving forward as one unit.

### Key concepts:
- **Sprint** — fixed time box (1-2 weeks) with a clear goal
- **Backlog** — prioritised list of all work to be done
- **Sprint Planning** — pick the top items from backlog for this sprint
- **Daily Standup** — 15 min: what did I do, what will I do, any blockers?
- **Sprint Review** — demo what was built to stakeholders
- **Retrospective** — what went well, what to improve

## Our Sprint History

### Sprint 0 — Pipeline
Goal: working deployment. Done: Next.js scaffold + Vercel deploy.

### Sprint 1 — Core Prototype
Goal: all 5 pages with real data and analytics.
Done: Dashboard, Rounds, Analysis, Short Game, Handicap — all deployed.
Bugs fixed: Analysis crash.
Debt: no tests, GPS correction not persisted.

### Sprint 2 — Quality (planned)
Goal: tests, real data input, bug fixes.
Tasks: Jest unit tests, Playwright e2e, localStorage persistence, course database.

## TDD (Test-Driven Development)
Write the test BEFORE the code. Red → Green → Refactor.
We skipped this in Sprint 1 (fast prototype). Sprint 2 will implement it.
