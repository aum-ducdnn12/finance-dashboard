# Finance Dashboard

A React-based market analytics dashboard that tracks **IBM** and up to **four competitor** stocks using Yahoo Finance data. Presents three time-window views: Today, Last 7 Days, and Last Quarter.

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| UI framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Charting | Recharts |
| Server state | TanStack Query (React Query v5) |
| Client state | Zustand |
| HTTP client | Axios |
| Data proxy | Express + yahoo-finance2 |
| Tests | Vitest + React Testing Library |

---

## Getting started

### Prerequisites

- Node.js ≥ 20
- npm ≥ 10

### Install

```bash
# Install client dependencies
npm install

# Install proxy dependencies
cd proxy && npm install && cd ..
```

### Run in development

```bash
npm run dev
```

This starts both the **Vite dev server** (`http://localhost:5173`) and the **Express proxy** (`http://localhost:3001`) concurrently. Vite proxies all `/api` requests to the proxy automatically.

---

## Available scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite + proxy concurrently |
| `npm run build` | TypeScript check + production build |
| `npm run typecheck` | Type-check client code only |
| `npm run lint` | ESLint with zero-warning policy |
| `npm run test` | Run all unit & integration tests |
| `npm run test:coverage` | Run tests with V8 coverage report |

---

## Project structure

```
finance-dashboard/
├── proxy/                   Node.js data-fetching proxy
│   └── src/
│       ├── index.ts         Express server entry point
│       ├── routes/quotes.ts /api/quote, /api/chart, /api/search
│       ├── services/        yahoo-finance2 wrapper
│       └── middleware/      TTL cache + error handler
│
└── src/                     React application
    ├── components/
    │   ├── layout/          AppShell, Header
    │   ├── dashboard/       DashboardPage, TickerCard, TimeWindowTabs, …
    │   ├── charts/          PriceLineChart, ChangeBarChart, ChartContainer
    │   └── common/          ErrorBoundary, Spinner, Badge
    ├── hooks/               useQuotes, useChartData, useTimeWindow
    ├── services/            api.ts (Axios), quotes.ts, types.ts
    ├── store/               Zustand slices (tickers, time window)
    ├── utils/               formatters.ts, colors.ts
    └── __tests__/           Unit and integration tests
```

---

## Contributing

1. Pick or create an issue.
2. Create a branch: `feat/<issue-number>-short-slug` or `fix/<issue-number>-short-slug`.
3. Run all validation locally before opening a PR:

```bash
npm run typecheck && npm run lint && npm run test && npm run build
```

4. Open a PR — the template will guide you through the required fields.
5. CI must pass before merge.

See [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/) for bug and feature templates.

---

## Architecture notes

- **Data flow is unidirectional.** Only `DashboardPage` owns hooks that fire network requests; all chart and card components receive data as props.
- **IBM is always present.** The ticker store treats IBM as a fixed anchor; competitors (max 4) are user-managed and persisted to `localStorage`.
- **Proxy cache.** The Express proxy caches Yahoo Finance responses in memory — 30 s for live quotes, 5–120 min for historical data — to stay well within rate limits.
- **Stable colours.** `utils/colors.ts` assigns colours deterministically from ticker symbols, so IBM is always blue and each competitor keeps its colour across all views.
