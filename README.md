# Open Banking Dashboard

A React + TypeScript single-page app for viewing bank accounts and starting payments.

Users can see their accounts and balances, search and filter transactions, open a transaction's details, and start a "pay by bank" payment with a consent step. All data comes from a mocked REST API, so the app runs without any real bank connection.

The goal is **clear, maintainable code over feature count**: a new team member should be able to understand any file quickly.

> **Status:** early setup. The repository currently contains the Vite + React + TypeScript scaffold. The features, folders and tooling below are the planned design.

## Features (planned)

- **Accounts:** list of accounts with current balances.
- **Transactions:** search, filter and sort, with state kept in the URL so views survive reloads and can be shared.
- **Transaction detail:** full information for a single transaction.
- **Pay by bank:** payment form, then a consent step that shows the amount, recipient and account before the user confirms.
- Loading, empty and error states (with retry) on every data view.
- Keyboard accessible, mobile-first, WCAG AA contrast.

## Tech stack

| Area | Tool |
| --- | --- |
| Build | Vite |
| UI | React, TypeScript (strict) |
| Routing | React Router |
| Server state | TanStack Query |
| Validation | Zod (API responses and form input) |
| Styling | Sass with CSS Modules and shared design tokens |
| Testing | Vitest, React Testing Library, user-event, jest-dom, MSW |
| Linting | ESLint (typescript-eslint, react-hooks, jsx-a11y) |

Items not yet in `package.json` will be added as the features that need them are built.

## Getting started

Requirements: Node.js 20 or later and npm.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest once *(planned)* |
| `npm run test:watch` | Run Vitest in watch mode *(planned)* |

## Project structure

```
src/
  api/              # fetch client, endpoint functions, Zod schemas
  features/
    accounts/       # components, hooks and tests for accounts
    transactions/   # list, filters, detail
    payments/       # payment form and consent step
  components/       # shared presentational UI (Button, Table, Spinner, ...)
  hooks/            # shared hooks (e.g. useDebounce)
  lib/              # pure helpers (money formatting, dates)
  styles/           # Sass tokens, mixins, global styles
  mocks/            # MSW handlers and fixture data
  App.tsx
  main.tsx
```

Code is organised by feature. Something moves to `components/`, `hooks/` or `lib/` only once a second feature needs it. Tests sit next to the file they test.

## Key design decisions

- **Money as integers.** Amounts are stored in minor units (pence, cents) with a currency code and formatted only for display with `Intl.NumberFormat`. No float arithmetic on money.
- **Validated API boundary.** Every response is parsed with Zod; TypeScript types are inferred from the schemas so they cannot drift apart.
- **State in the right place.** Server data in TanStack Query, filters in URL search params, local UI state in `useState`, derived values computed during render.
- **Safe payments.** The submit button is disabled while a request is in flight, and each payment carries an idempotency key.
- **Mocked network.** MSW serves fixture data in development and tests. The repository contains no real credentials or personal data.

## Contributing

Conventions, boundaries and the definition of done are in [agents/AGENTS.md](agents/AGENTS.md). Before opening a change, make sure `npm run lint`, `npm run test` and `npm run build` all pass.
