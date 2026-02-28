# Golf Stats App

A mobile-first golf statistics tracking web app built with Next.js, TypeScript, and Tailwind CSS.

## Live URL
https://golf-app-ebon.vercel.app

## Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Inline styles (mobile-first, dark theme)
- **Charts**: Recharts
- **Deployment**: Vercel
- **Version Control**: GitHub

## Features
- 📊 **Dashboard** — configurable stat panels with handicap equivalents, hold to remove, ⚙️ to customise
- 🏌️ **Rounds** — search/sort/filter, full scorecard with stableford, stroke index, GPS uncertainty flagging
- 📈 **Analysis** — GIR scatter, pitching proximity vs PGA/College/Amateur benchmarks
- ⛳ **Short Game** — up & down (configurable definition), flag proximity histogram
- 📉 **Handicap** — WHS index, category equivalents, trend curve, Garmin integration notes

## Methodology
Agile + Scrum. See docs/sprints/ for sprint notes.

## Development
```bash
npm install
npm run dev       # localhost:3000
npm run build     # production build
npm test          # jest unit tests
```

## Docs
- [Architecture Decision Records](docs/decisions/)
- [Sprint Notes](docs/sprints/)
- [Garmin API](docs/GARMIN_API.md)
- [Stat Benchmarks](docs/BENCHMARKS.md)
