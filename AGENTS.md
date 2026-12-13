# AGENTS.md
 
Instructions for AI coding agents working in this repository. Read this file before making any change.
 
## Project
 
**Open Banking Dashboard**: a React + TypeScript single-page app for viewing bank accounts and starting payments.
 
A user sees their bank accounts and balances, searches and filters transactions, opens a transaction detail, and starts a "pay by bank" payment with a consent step. Data comes from a mocked REST API, so the app runs without real bank connections. The priority is **clear, maintainable code over feature count**: a new team member should be able to understand any file quickly.
 
## Stack
 
- **Build:** Vite
- **UI:** React, TypeScript (strict mode)
- **Routing:** React Router
- **Server state:** TanStack Query
- **Validation:** Zod (API responses and form input)
- **Styling:** Sass with CSS Modules (`*.module.scss`) and shared design tokens
- **Testing:** Vitest, React Testing Library, user-event, jest-dom, MSW
- **Formatting:** Prettier (config in `.prettierrc.json`)
- **Linting:** ESLint (typescript-eslint, react-hooks, jsx-a11y\*)

\* **jsx-a11y is planned but not installed yet.** Its latest release (6.10.2) supports ESLint 9 at most, and this project uses ESLint 10. Add it only once a release supports ESLint 10. Do not install it with `--legacy-peer-deps` or `--force`, and do not downgrade ESLint to make it fit: no changes that npm flags as potentially broken. Until then, cover accessibility in tests by querying by role, label and accessible name.
 
Do not add new dependencies without asking first. In particular: no Redux, no UI component libraries, no CSS-in-JS, no date libraries unless agreed.
 
## Commands
 
```bash
npm install          # install dependencies
npm run dev          # start the dev server (http://localhost:5173)
npm run build        # type-check and build for production
npm run lint         # run ESLint
npm run format       # format all files with Prettier
npm run format:check # check formatting without changing files
npm run test         # run Vitest once
npm run test:watch   # run Vitest in watch mode
```
 
Before saying a task is done, run `npm run format`, then `npm run lint`, `npm run test` and `npm run build`. All three checks must pass.
 
## Folder structure
 
```
src/
  api/              # fetch client, endpoint functions, Zod schemas
  features/
    accounts/       # components, hooks and tests for accounts
    transactions/   # list, filters, detail
    payments/       # payment form and consent step
  components/       # shared, presentational UI (Button, Table, Spinner, ErrorState, EmptyState)
  hooks/            # shared hooks (e.g. useDebounce)
  lib/              # pure helpers (money formatting, dates)
  styles/           # Sass tokens, mixins, global styles
  mocks/            # MSW handlers and fixture data
  App.tsx
  main.tsx
```
 
- Organise by **feature**. Code used by one feature lives inside that feature.
- Move something to `components/`, `hooks/` or `lib/` only when a second feature needs it.
- Tests live next to the file they test: `TransactionList.tsx` → `TransactionList.test.tsx`.
 
## Code conventions
 
### TypeScript
- Strict mode stays on. No `any`; use `unknown` and narrow it.
- No type assertions (`as`) on API data. Parse it with Zod instead.
- Infer types from Zod schemas (`z.infer<typeof AccountSchema>`) so types and validation never drift apart.
- Use named exports. One component per file.
 
### React
- Function components and hooks only.
- Components stay small and focused. If a component passes ~150 lines or mixes data fetching with complex UI, split it.
- Keep data fetching in feature hooks (`useAccounts`, `useTransactions`), not inside presentational components.
- **State placement:**
  - Server data → TanStack Query.
  - Filters, search and sorting → URL search params, so they survive reloads and can be shared.
  - Purely local UI state (open/closed, input drafts) → `useState`.
  - Derived values → calculate during render. Do not copy props or query data into state.
- Use `useMemo`, `useCallback` and `React.memo` only for a measured problem, with a short comment explaining why.
- Lists use stable ids as `key`, never the array index.
- Every `useEffect` must have correct dependencies and a cleanup when it subscribes, listens or fetches. Prefer TanStack Query over hand-written fetch effects.
 
### API and data
- All requests go through the client in `src/api/`. Components never call `fetch` directly.
- Validate every response with its Zod schema at the API boundary.
- Every data view handles **loading, empty and error** states, with a retry on error.
- Never show raw error messages or stack traces to the user.
 
### Money and payments
- Represent amounts as **integers in minor units** (pence, cents) plus a currency code. Never do money maths with floats.
- Format amounts only for display, with `Intl.NumberFormat`.
- The payment submit button is disabled while a request is in flight, to prevent double submission. Send an idempotency key with each payment request.
- The consent step must clearly show the amount, recipient and account before the user confirms.
 
### Styling
- Use CSS Modules (`Component.module.scss`) for component styles.
- Use the tokens in `src/styles/` for colours, spacing, typography and breakpoints. No hard-coded hex values or magic pixel numbers in components.
- Mobile-first layouts with `min-width` media queries.
 
### Accessibility
- Semantic HTML first: `button` for actions, `a` for navigation, real `table` for tabular data, `label` for every input.
- Everything must work with the keyboard, with a visible focus style.
- Use ARIA only when native HTML cannot express the meaning.
- Error messages are linked to their inputs (`aria-describedby`) and announced.
- Keep colour contrast at WCAG AA or above.
 
### Security
- Never use `dangerouslySetInnerHTML`.
- Never build URLs or `href` values from unvalidated user input.
- No tokens or sensitive data in `localStorage`, URLs or console logs.
- No real credentials, API keys or personal data anywhere in the repository, including mocks.
 
## Testing
 
- Test behaviour the way a user experiences it: query by role, label and text, not by class names or test ids unless there is no alternative.
- Use `@testing-library/user-event` for interactions.
- Mock the network with MSW handlers in `src/mocks/`. Do not mock `fetch` or internal modules directly.
- Every feature covers at least: the happy path, the loading state, an error state, and the empty state where it applies.
- Pure helpers in `lib/` get plain unit tests, including edge cases (zero, negative amounts, currencies).
 
## Boundaries
 
**Always**
- Follow the conventions in this file. If a request conflicts with them, say so before writing code.
- Keep changes small and focused on the task.
- Update or add tests with every change in behaviour.
- Explain non-obvious decisions in a short comment or in the summary of your change.
 
**Ask first**
- Adding or upgrading a dependency.
- Changing the folder structure, the routing, or the API client.
- Changing ESLint, TypeScript or Vite configuration.
 
**Never**
- Disable lint rules, use `// @ts-ignore`, or skip tests to make checks pass.
- Copy code or data from other projects without a compatible licence.
- Commit secrets or real personal or financial data.
- Delete or rewrite tests to make them pass.
 
## Project report

`reports/report.md` explains the project's architecture, technology choices and design decisions, and why each was made. It also lists questions about the project with answers. The `reports/` folder is git-ignored, so the file exists only locally; if it is missing, skip this section.

- **Before starting a feature**, read the report so the new work stays consistent with the decisions already recorded there. If the feature has to go against a recorded decision, say so before writing code.
- **After finishing a feature or a significant change**, update the report:
  - the sections the change affects (architecture, technology choices, design decisions, testing numbers, known limitations);
  - one new row in the **Feature log**: date, what changed, the decisions and why;
  - new questions and answers if the change introduces something worth explaining;
  - any problem hit during development and how it was solved, under **Problems hit during development**.

## Definition of done
 
- [ ] `npm run lint`, `npm run test` and `npm run build` pass.
- [ ] Loading, empty and error states exist for any new data view.
- [ ] The change works with the keyboard and on a mobile-width screen.
- [ ] New behaviour is covered by tests.
- [ ] No new dependency was added without agreement.
- [ ] The code is easy for another developer to read and review.
- [ ] `reports/report.md` is updated, if it exists locally (see [Project report](#project-report)).
 