# Open Banking Dashboard

A React + TypeScript single-page app for viewing bank accounts and starting payments.

Users can see their accounts and balances, search and filter transactions, open a transaction's details, and start a "pay by bank" payment with a consent step. All data comes from a mocked REST API, so the app runs without any real bank connection.

The goal is **clear, maintainable code over feature count**: a new team member should be able to understand any file quickly.

> **Status:** in progress. Accounts and transactions are built and tested. Transaction detail and pay by bank are next.

## Features

| Feature | Status |
| --- | --- |
| **Accounts:** list of accounts with current balances (IBANs masked) | Done |
| **Transactions:** search, filter and sort, with state kept in the URL so views survive reloads and can be shared | Done |
| **Transaction detail:** full information for a single transaction | Planned |
| **Pay by bank:** payment form, then a consent step that shows the amount, recipient and account before the user confirms | Planned |

Across every view:

- Loading, empty and error states, with a retry on error.
- Keyboard accessible with a visible focus style, mobile-first, WCAG AA contrast.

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
| Linting | ESLint (typescript-eslint, react-hooks); jsx-a11y planned, see below |

**jsx-a11y is not installed yet.** Its latest release (6.10.2) supports ESLint 9 at most, and this project uses ESLint 10. It will be added once a release supports ESLint 10, without forcing the install (`--legacy-peer-deps`, `--force`) or downgrading ESLint. Until then, accessibility is checked in tests, which query elements by role, label and accessible name.

## Getting started

Requirements: Node.js 20.19+ or 22.12+ (required by Vite) and npm.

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
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |

## Project structure

```
src/
  api/              # fetch client, endpoint functions, Zod schemas, query client
  features/
    accounts/       # components, hooks and tests for accounts
    transactions/   # list, filters (detail planned)
    payments/       # payment form and consent step (planned)
  components/       # shared presentational UI (empty until a second feature needs it)
  hooks/            # shared hooks (useDebounce)
  lib/              # pure helpers (money formatting, IBAN masking)
  styles/           # Sass tokens and global styles
  mocks/            # MSW handlers and fixture data
  App.tsx           # routes
  main.tsx          # providers: TanStack Query, router, MSW in development
  setupTests.ts     # jest-dom matchers and the MSW server for Vitest
  testUtils.tsx     # renderApp(route): the real app with fresh providers, for tests
```

Code is organised by feature. Something moves to `components/`, `hooks/` or `lib/` only once a second feature needs it. Tests sit next to the file they test.

## Key design decisions

- **Money as integers.** Amounts are stored in minor units (pence, cents) with a currency code and formatted only for display with `Intl.NumberFormat`. No float arithmetic on money.
- **Validated API boundary.** Every response is parsed with Zod; TypeScript types are inferred from the schemas so they cannot drift apart.
- **State in the right place.** Server data in TanStack Query, filters in URL search params, local UI state in `useState`, derived values computed during render.
- **Debounced search.** The search box updates the URL on every keystroke, but the request waits 300 ms after the last keystroke. Previous results stay visible (marked `aria-busy`) while new ones load.
- **Smart retries.** Network failures and server errors (5xx) are retried up to 3 times. Client errors (4xx) are not, so an unknown account shows "Account not found" straight away.
- **Sensitive data shown sparingly.** IBANs show only their last 4 characters.
- **Safe payments (planned).** The submit button will be disabled while a request is in flight, and each payment will carry an idempotency key.
- **Mocked network.** MSW serves fixture data in development and tests. The repository contains no real credentials or personal data.

## Contributing

Conventions, boundaries and the definition of done are in [agents/AGENTS.md](agents/AGENTS.md). Before opening a change, make sure `npm run lint`, `npm run test` and `npm run build` all pass.
