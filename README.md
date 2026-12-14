# Open Banking Dashboard

**[Live demo](https://fromthewell.github.io/banking-dashboard/)** (mock data, no real bank connection)

A React + TypeScript single-page app for viewing bank accounts and starting payments.

Users can see their accounts and balances, search and filter transactions, open a transaction's detail, and make a "pay by bank" payment with a review and consent step. All data comes from a mocked REST API, so the app runs without any real bank connection.

The goal is **clear, maintainable code over feature count**: a new team member should be able to understand any file quickly.

> **Status:** accounts, transactions with their detail, and pay by bank are built and tested.

## Features

| Feature | Status |
| --- | --- |
| **Accounts:** list of accounts with current balances (IBANs masked), and the total balance per currency | Done |
| **Transactions:** an account header with the bank, masked IBAN (with a button that copies the full IBAN) and balance; search, filter and sort, with the filter and sort kept in the URL so views survive reloads and can be shared (the search text stays out of it) | Done |
| **Transaction detail:** a side panel over the list with the description, amount, date and time, the other party's IBAN (with a copy button) and the reference. Its URL can be shared (`?transaction=…`); Escape or the back button closes it | Done |
| **Pay by bank:** payment form, then a consent step that shows the amount, recipient and account before the user confirms. Started from an account page (`/payments/new?from=…`), with a link back to that account; a retried confirmation can't pay twice; a payment the bank hasn't settled yet shows as pending | Done |

Across every view:

- Loading, empty and error states, with a retry on error.
- Keyboard accessible with a visible focus style, mobile-first, WCAG AA contrast.
- A sticky header with the product name, and content on white cards over a light grey background.
- One consistent look: solid blue buttons for the main action, outlined for the secondary one, and the same field style in every form.
- Error messages in plain language; status codes and server error codes are never shown.

## Try the unhappy paths

In a banking app the failures matter as much as the happy path, so the demo can show them on purpose. Add `?scenario=` to any demo URL. It's read when the page loads and lasts until you reload, so you can move around the app in that scenario.

| Scenario | What you'll see | Try it |
| --- | --- | --- |
| `slow` | Every response takes about 3 seconds, so the loading states stay on screen, and the table dims while a new search loads | [Accounts](https://fromthewell.github.io/banking-dashboard/?scenario=slow) · [Transactions](https://fromthewell.github.io/banking-dashboard/accounts/acc-001?scenario=slow) |
| `error` | The data never loads. The app retries on its own first, so the error appears after about 9 seconds, in plain language, with **Try again** | [Accounts](https://fromthewell.github.io/banking-dashboard/?scenario=error) · [Transactions](https://fromthewell.github.io/banking-dashboard/accounts/acc-001?scenario=error) |
| `flaky` | The same failure, but **Try again** then works: the recovery path | [Accounts](https://fromthewell.github.io/banking-dashboard/?scenario=flaky) · [Transactions](https://fromthewell.github.io/banking-dashboard/accounts/acc-001?scenario=flaky) |
| `empty` | No accounts, and no transactions on an account | [Accounts](https://fromthewell.github.io/banking-dashboard/?scenario=empty) · [Transactions](https://fromthewell.github.io/banking-dashboard/accounts/acc-001?scenario=empty) |
| `pending` | Payments are accepted but not settled yet: **Payment pending**, and the balance doesn't change | [Make a payment](https://fromthewell.github.io/banking-dashboard/payments/new?from=acc-001&scenario=pending) |

**Payment errors.** In [the payment form](https://fromthewell.github.io/banking-dashboard/payments/new?from=acc-001), these payee names behave like a payment provider's test cards. Any valid IBAN works with them, for example `DE89 3704 0044 0532 0130 00`.

| Payee name | What happens |
| --- | --- |
| `Declined Ltd` | The bank refuses the payment: a generic error, with no technical details |
| `Wrong Currency Ltd` | The account can't pay in that currency |
| `Timeout Ltd` | The first attempt fails. **Confirm and pay** again: the retry reuses the same idempotency key and goes through, so the payment is made once |
| `Pending Ltd` | Accepted but not settled: **Payment pending** |

Paying more than an account holds (for example, more than €12,890.00 from the Savings account) shows the insufficient funds message.

**Not found.** An [unknown account](https://fromthewell.github.io/banking-dashboard/accounts/acc-999), a [transaction from another account](https://fromthewell.github.io/banking-dashboard/accounts/acc-001?transaction=txn-007) and an [unknown page](https://fromthewell.github.io/banking-dashboard/no-such-page) each have their own message.

All of this lives in the mock API (`src/mocks/`), which only runs in development and in this demo. Production builds leave it out.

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
| Formatting | Prettier |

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
| `npm run format` | Format all files with Prettier |
| `npm run format:check` | Check formatting without changing files |
| `npm run test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |

## CI/CD

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request:

1. **Checks:** `npm ci`, then `format:check`, `lint`, `test` and `build`, the same checks `AGENTS.md` requires before a change is done.
2. **Deploy:** on `master` only, once the checks pass, it builds the demo and publishes it to GitHub Pages.

The demo build differs from a normal `npm run build` in two ways:

- `--base=/<repo>/`, because Pages serves the site from a subfolder. The router reads the same base path.
- `VITE_ENABLE_MOCKS=true`, because Pages has no API. The mock API (MSW) then runs in the browser, as in dev. Without the flag, production builds leave the mocks out.

It also copies `index.html` to `404.html`, so a reload on a deep link such as `/accounts/acc-001` still opens the app.

**One-time setup:** in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

## Project structure

```
src/
  api/              # fetch client, endpoint functions, Zod schemas, query client
  features/
    accounts/       # components, hooks and tests for accounts
    transactions/   # list, filters, detail panel
    payments/       # payment form, review and consent, result
  components/       # reused presentational UI (CopyButton, MaskedMoney)
  hooks/            # shared hooks (useDebounce)
  lib/              # pure helpers (money formatting and parsing, IBAN masking)
  styles/           # Sass tokens, mixins and global styles
  mocks/            # MSW handlers, fixture data and a writable mock db
  App.tsx           # routes
  main.tsx          # providers: TanStack Query, router, MSW in development
  setupTests.ts     # jest-dom matchers and the MSW server for Vitest
  testUtils.tsx     # renderApp(route): the real app with fresh providers, for tests
```

Code is organised by feature. A component used in more than one place moves to `components/`, even within one feature; hooks and helpers move to `hooks/` or `lib/` once a second feature needs them. Tests sit next to the file they test.

## Key design decisions

- **Money as integers.** Amounts are stored in minor units (pence, cents) with a currency code and formatted only for display with `Intl.NumberFormat`. Typed amounts such as `12,50` are converted to minor units by splitting the string, not with `parseFloat`. No float arithmetic on money.
- **Validated API boundary.** Every response is parsed with Zod; TypeScript types are inferred from the schemas so they cannot drift apart. The payment form is validated with Zod too, which also normalises the IBAN and converts the amount.
- **State in the right place.** Server data in TanStack Query, filters and sorting in URL search params (free-text search kept out of the URL), local UI state in `useState`, derived values computed during render.
- **Debounced search.** The search text updates on every keystroke (kept in local state, out of the URL), but the request waits 300 ms after the last keystroke. Previous results stay visible (marked `aria-busy`) while new ones load.
- **Smart retries and caching.** Network failures and server errors (5xx) are retried up to 3 times. Client errors (4xx) are not, so an unknown account shows "Account not found" straight away. Data is reused for 30 seconds when moving between pages; after a payment, the balance and transactions are refetched.
- **Sensitive data shown sparingly.** IBANs show only their last 4 characters.
- **Safe payments.** Each payment gets an idempotency key when the user reaches the review step, sent as an `Idempotency-Key` header. Retrying a failed confirmation reuses the key, so the server returns the original payment instead of charging twice; editing the details creates a new key. Buttons are disabled while the request is in flight.
- **Accessible forms.** Errors appear on submit, are linked to their fields (`aria-describedby`, `aria-invalid`), and focus moves to the first invalid field. After a payment, focus moves to the result so screen readers announce it.
- **Shared styles from tokens and mixins.** Colours, spacing and breakpoints live in `styles/_tokens.scss`. Repeated patterns (fields, primary and secondary buttons, back links) are Sass mixins in `styles/_mixins.scss`, so a component applies one with a single `@include` and links that act as buttons look the same as real buttons. Plain `<button>` and `<a>` elements get a base style globally; layouts are mobile-first, e.g. the transaction filters stack on phones and sit in three columns from tablet width.
- **Mocked network.** MSW serves fixture data in development and tests. Payments change a copy of that data (balances and transactions), which tests reset after each run. The repository contains no real credentials or personal data.

## Contributing

Conventions, boundaries and the definition of done are in [AGENTS.md](AGENTS.md). Significant technical decisions and the reasons for them are in [docs/DECISIONS.md](docs/DECISIONS.md). Before opening a change, run `npm run format`, then make sure `npm run lint`, `npm run test` and `npm run build` all pass.
