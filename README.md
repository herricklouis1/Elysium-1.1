# Elysium-1.1

Elysium is a portfolio dashboard prototype built with **Next.js 16 (Pages Router), React 19, TypeScript and Tailwind CSS**. It shows how a brokerage-style web app can present balances, performance, allocation, holdings and activity in a clean, readable way.

Live: https://elysium-1-1.vercel.app

> All account data, prices and transactions are fictional demo data. Nothing here is investment advice.

## Features

- **Home**: hero, market snapshot (indices and featured stocks), feature overview
- **Dashboard** (sign-in required, demo auth):
  - Summary cards: total value, invested, total gain/loss, cash
  - Interactive performance chart with 1M / 3M / 6M / 1Y ranges and hover tooltip
  - Asset allocation donut chart
  - Sortable, filterable holdings table
  - Watchlist
  - Transaction history with type filters and pagination
  - Loading skeletons, empty states and error states
- **Markets**: indices and a searchable "biggest movers" table
- **About**, **Sign in** (demo: any email plus a 6+ character password, or "Continue with demo account") and a custom **404**
- Responsive from phone to desktop, with a mobile nav menu
- API routes: `/api/portfolio`, `/api/quotes`, `/api/hello`
- Charts are hand-built SVG, so there are no chart-library dependencies

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run typecheck
npm run lint
```

## Project structure

```
src/
  components/   UI building blocks (Header, Footer, StatCard, charts, tables…)
  lib/          types, mock data (data.ts), formatting helpers, demo auth
  pages/        routes + api/
  styles/       Tailwind globals and component classes
```

To switch to real data, replace `getPortfolio()` in `src/lib/data.ts` (or the `/api/portfolio` handler) with calls to your data source. The UI consumes the `Portfolio` type in `src/lib/types.ts`. Replace `src/lib/auth.tsx` with a real auth provider before handling real users.
