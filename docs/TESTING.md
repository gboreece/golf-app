# Testing Strategy

## Current Status
Sprint 1 = fast prototype mode. No automated tests written yet. This is intentional — shape the product first, lock it down with tests once confirmed.

## Sprint 2 Plan

### Unit Tests (Jest)
Target: `lib/data.ts` pure functions
- calcHandicap — WHS formula correctness
- calcGIR — percentage calculation
- calcFairways — par-3 exclusion logic
- calcPutts — round average
- calcUpAndDown — up & down definition variants
- calcStrokesGained — benchmark delta
- getHcpEquivalent — boundary value tests per category
- generateSyntheticRounds — deterministic seed output

### Integration Tests (Playwright)
Target: all 5 pages render without crash
- / — Dashboard loads, panels visible
- /rounds — list renders, search filters, scorecard opens
- /analysis — all 3 charts render (no crash)
- /short-game — up & down toggle works
- /handicap — trend chart renders

### Why TDD was skipped in Sprint 1
Test-Driven Development (write test first, then code) is best when requirements are stable.
In Sprint 1, we were discovering what the app should be. Writing tests upfront for UI
that changes every hour wastes time. Now that the shape is confirmed, tests add value.

## Bug Tracking
GitHub Issues: https://github.com/gboreece/golf-stats-app/issues

### Known bugs to file
- [ ] Analysis page crash (FIXED in Sprint 1 — unused RadarChart imports)
- [ ] Short-game page: `!<=` operator (should be `> threshold`)
- [ ] GPS correction state not persisted to localStorage
- [ ] Up & down distance mode uses flagProximity null check incorrectly
