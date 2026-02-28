# Bug Tracking

We use GitHub Issues at: https://github.com/gboreece/golf-stats-app/issues

No Bugzilla or Jira at this scale — GitHub Issues is sufficient for a solo/small team project.

## Bug Severity Labels
- `critical` — app crashes, data loss
- `high` — feature broken, no workaround
- `medium` — feature partially broken, workaround exists  
- `low` — cosmetic, minor UX issue
- `enhancement` — not a bug, new feature request

## Sprint 1 Bugs

### FIXED
- **Analysis crash**: RadarChart and related imports from recharts were imported but
  not used. In some recharts versions this causes a runtime module resolution error.
  Fixed by removing unused imports.

### OPEN
- **Short-game `!<=` operator**: TypeScript/JS does not have a `!<=` operator.
  Expression evaluates unexpectedly. Should be `> threshold`.
- **GPS corrections not persisted**: Tapping GIR/FIR on scorecard corrects state
  in memory only. Page refresh loses corrections. Fix: persist to localStorage.
