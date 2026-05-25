# Battery Stock Tracker

A small stock-intake / sales tracker for a car-battery shop. Built with React + TypeScript, persisted entirely in browser localStorage — no backend.

## Features

- 100 pre-seeded car batteries (SA brands: Willard, Raylite, Exide, Bosch, ACDelco, Trojan, Powabloc, Sabat)
- Record stock **intakes** (incoming) with unit cost
- Record **sales** with unit price (auto-suggests 40% markup)
- Live **dashboard** with today's units sold, revenue, profit, and low-stock alerts
- **Daily report** for any chosen date, with print support
- **Reset demo data** anytime from Settings
- Mobile-responsive dark UI

## Run locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Test

```bash
npm test
```

29 unit tests across money, date, seed, storage, and reports.

## Build

```bash
npm run build
```

## Stack

React 19 · Vite · TypeScript · React Router · Vitest · plain CSS · deployed on Vercel

## Why localStorage?

Single-user, single-device demo. No accounts, no servers, no costs. Data lives entirely in your browser. Click **Reset demo data** in Settings to wipe and re-seed.

## License

MIT
