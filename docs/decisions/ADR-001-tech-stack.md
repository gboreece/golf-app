# ADR-001: Technology Stack

**Date**: 2026-03-01
**Status**: Accepted

## Decision
Next.js 16 (App Router) + TypeScript + Recharts + Vercel

## Rationale
- Next.js: best-in-class React framework, Vercel native, App Router = modern patterns
- TypeScript: type safety for golf data models
- Recharts: lightweight, React-native, sufficient for golf analytics
- Vercel: zero-config deployment, preview URLs per branch, free tier

## Alternatives Considered
- Remix: less Vercel-native
- Vue/Nuxt: team familiarity lower
- D3.js: too low-level for this use case
