# Decision log

Significant technical decisions, oldest first: what was decided, and why. Add an entry at the end whenever a change makes or reverses a decision. If a later decision replaces an earlier one, mark the old entry as **Replaced by** the new one rather than deleting it.

Each entry: date, decision, why, and the trade-off when there is one.

---

## 2026-12-11 · Organise code by feature

**Replaced in part by** "Reused components go in `components/`" below: components now move on their second use, even within one feature. Hooks and helpers still follow this entry.

**Decision:** `src/features/<feature>/` holds a feature's components, hooks, styles and tests together. Code moves to `components/`, `hooks/` or `lib/` only once a second feature needs it.

**Replaced in part by** "Reused components go in `components/`" below: for components, a second use anywhere is now enough. Hooks and helpers still follow this entry.

**Why:** changing or deleting a feature touches one folder, and shared folders don't fill up with code only one feature uses.

## 2026-12-12 · Money as integers in minor units

**Decision:** amounts are `{ minorUnits, currency }` integers (cents, pence). They are formatted only for display, with `Intl.NumberFormat`. Typed amounts are parsed by splitting the string (`"12,50"` → `12 * 100 + 50`), never with `parseFloat`.

**Why:** floats can't represent most decimals exactly (`0.1 + 0.2 !== 0.3`), so money maths in floats drifts. Parsing the string also lets the form reject more than 2 decimals instead of silently rounding.

**Trade-off:** formatting assumes 2 decimal places, which holds for the supported currencies (EUR, USD, GBP) but not for JPY or BHD.

## 2026-12-12 · Validate every API response with Zod

**Decision:** every response is parsed with a Zod schema in `src/api/`, and TypeScript types are inferred from the schemas (`z.infer`). The payment form uses a Zod schema too, which also normalises the IBAN and converts the amount.

**Why:** types disappear at runtime and an API can send anything. A malformed response becomes a handled error state instead of a crash deep in a component, and types and validation can't drift apart.

## 2026-12-12 · TanStack Query for server state, classic routes

**Decision:** server data lives in TanStack Query. React Router uses `<BrowserRouter>` and `<Routes>`, not data routers (loaders and actions).

**Why:** TanStack Query gives caching, de-duplication, cancellation and retries without hand-written effects. Data routers would be a second data-loading system overlapping with it.

## 2026-12-12 · Filters, search and sort in the URL

**Replaced in part by** "Search text out of the URL" (2026-12-14): the search text is no longer in the URL.

**Decision:** filter state is read from and written to URL search params, with `replace: true`. Invalid values (e.g. `?category=travel`) fall back to defaults via the Zod schemas.

**Why:** views survive a reload, can be bookmarked and shared, and the back button works. `replace` avoids one history entry per keystroke.

## 2026-12-12 · Debounce the request, not the input

**Updated by** "Search text out of the URL" (2026-12-14): the search box now updates local state, not the URL. The debounce is unchanged.

**Decision:** the search box updates the URL on every keystroke; only the request waits 300 ms. Previous results stay on screen (`keepPreviousData`), marked `aria-busy`, while new ones load.

**Why:** the input stays responsive and controlled, there's one request per pause instead of per keystroke, and the table doesn't flash a loading state.

## 2026-12-12 · No retries on client errors

**Decision:** queries retry network errors and 5xx up to 3 times, and never retry 4xx (`shouldRetry` in `api/queryClient.ts`).

**Why:** a 404 never succeeds on retry. With the default retries, "Account not found" appeared only after several seconds.

## 2026-12-12 · jsx-a11y postponed

**Decision:** `eslint-plugin-jsx-a11y` is not installed until a release supports ESLint 10.

**Why:** its latest release supports ESLint 9 at most. Forcing the install (`--legacy-peer-deps`, `--force`) is what npm calls potentially broken, and downgrading ESLint changes the whole lint toolchain for one plugin. Tests that query by role, label and accessible name cover part of the gap meanwhile.

## 2026-12-12 · Payments: idempotency key per review

**Decision:** a key is created with `crypto.randomUUID()` when the user reaches the review step and sent as an `Idempotency-Key` header. Retrying the confirmation reuses it; editing the details creates a new one. Buttons are disabled while the request is in flight. The currency comes from the source account, not from the user.

**Why:** a timed-out request may or may not have gone through; retrying with the same key can't pay twice, and the server enforces it. A disabled button only stops double clicks, not retries or a second tab.

**Trade-off:** the key lives in memory, so reloading the review page loses it along with the draft.

## 2026-12-12 · Invalidate queries after a payment

**Decision:** on success, the payment mutation invalidates `['accounts']` and that account's transactions, instead of editing the cache with `setQueryData`.

**Why:** the server is the source of truth for balances (fees, holds and currency rules are its business), so the client refetches rather than computing a new balance.

## 2026-12-12 · Cache data for 30 seconds

**Decision:** `staleTime: 30_000`, set in `createQueryClient` together with the retry rule.

**Why:** moving between pages reuses the cache instead of refetching and flashing a loading state. Data the user changes stays fresh because mutations invalidate it. Keeping both settings in one function (with a test) stops one of them being dropped by accident.

## 2026-12-12 · Shared styles as Sass mixins, not a Button component

**Decision:** repeated patterns (fields, primary and secondary buttons, back links) are mixins in `styles/_mixins.scss`, built on the tokens in `styles/_tokens.scss`. Plain `<button>` and `<a>` get a base style globally.

**Why:** the look is shared but the markup isn't: some actions are `<button>`s, some are router `<Link>`s. A mixin shares the CSS without a component and props for every variant. A component becomes worth it once buttons share behaviour too (icons, spinners).

## 2026-12-12 · A writable mock database, reset after each test

**Decision:** MSW handlers work on a `structuredClone` of the fixtures, and `resetDb()` runs after every test. Mock latency is 0 under Vitest (`LATENCY_MS`).

**Why:** payments change balances and add transactions, so without a reset one test's payment leaks into the next. Real delays put tests close to Testing Library's 1 s `findBy` timeout.

## 2026-12-12 · One response handler for GET and POST

**Decision:** `apiGet` and `apiPost` share `handleResponse`. On failure it throws an `ApiError` with the status and the server's error `code`. Every mock error body is `{ code }` (e.g. `account_not_found`).

**Why:** errors are read the same way whatever the method, so the UI can map any code to a plain message. Status codes and error codes are never shown to the user.

## 2026-12-13 · Prettier for formatting

**Decision:** Prettier formats the code (`npm run format`, `npm run format:check`). The config only sets what the code mostly used already (no semicolons, single quotes) plus `endOfLine: "auto"`. Markdown is excluded. No `eslint-config-prettier`.

**Why:** the format was inconsistent. Matching the majority style kept the reformat small. `endOfLine: "auto"` avoids failures on Windows checkouts with CRLF. Prettier pads wide Markdown tables into hard-to-read rows. The ESLint config has no formatting rules, so there is nothing to turn off.

## 2026-12-13 · Category labels typed by category

**Decision:** `CATEGORY_LABELS` is a `Record<Category, string>` in the transactions feature, used by both the filter and the table.

**Why:** one source for display names, and adding a category to the schema without a label fails the build.

## 2026-12-13 · Catch-all not found route

**Decision:** a `path="*"` route in `App.tsx` shows "Page not found" with a link back to the accounts list, written inline like the account 404.

**Why:** unknown URLs showed a blank page. Inline markup avoids a new folder for a few lines.

## 2026-12-13 · Tests fail on unmocked requests

**Decision:** `server.listen({ onUnhandledFrame: 'error' })` in `setupTests.ts` (`onUnhandledFrame` is MSW 3's name for the older `onUnhandledRequest`). Tests that depend on the amount of mock data read it from the fixtures instead of hard-coding full lists.

**Why:** a missing handler fails loudly instead of passing silently or reaching the real network. Demo data can grow without breaking unrelated tests.

## 2026-12-13 · A public decision log

**Decision:** decisions are recorded here, and `AGENTS.md` requires an entry for every significant change.

**Why:** the reasoning behind the code stays with the code, for anyone reading or changing it.

## 2026-12-13 · Pending payments

**Decision:** a payment's `status` can be `pending` or `completed`. The result screen says "Payment pending" for a pending payment, and only says "Payment sent" once it's completed. The mock still completes every payment instantly; a test with a one-off handler covers the pending screen.

**Why:** with real banks, a payment is rarely final when it's created. The user usually approves it in their bank's app first (strong customer authentication), then the bank processes it, which can take seconds or longer. Before this change a `pending` response would have failed validation and shown a generic error, even though the payment was on its way, and telling the user "sent" before the bank confirms would be untrue.

**In production** the pending state needs more than a message:

- **Follow the status.** Add `GET /payments/:id` and poll it with TanStack Query's `refetchInterval`, backing off (for example 2 s, then 5 s, then 10 s) and stopping at a final status. Better still, the backend receives the bank's webhooks and pushes the change to the browser (server-sent events or a WebSocket), with polling as the fallback.
- **More statuses.** `pending → completed`, or `rejected` / `failed`. A rejection says in plain words that no money moved. Trying again is a new payment, with a new idempotency key; nothing is resubmitted automatically.
- **Give up waiting gracefully.** After a couple of minutes, stop polling and say the payment is still being processed and will show on the account when it's done, instead of leaving a spinner.
- **Survive a reload.** Put the payment id in the URL (`/payments/:id`) so the status page can be reopened, instead of keeping it only in memory.
- **Balances.** Show the payment as a pending transaction, separate from booked ones, as banks do, and only treat the balance as changed once the payment completes.

**Trade-off:** the demo never shows the pending screen on its own, because the mock settles instantly. (Since "Demo scenarios for the unhappy paths" below, `?scenario=pending` and the payee `Pending Ltd` show it.) Making the mock pend and settle later would mean building the status endpoint and polling now, before a real API defines how statuses work.

## 2026-12-13 · App header and content on cards

**Decision:** a sticky white header with the bank icon and "Open Banking Dashboard", linking home, on every page. The page background is a very light grey (`$color-bg-page: #f5f7fa`) and content sits on white cards: the account cards, the transaction filters, the transaction results, and the payment steps. Cards use one `card` mixin.

**Why:** the app looked like a set of loose pages; a persistent header and white panels on grey make it read as one product, and separate content areas without extra lines. `position: sticky` rather than `fixed`, because it stays at the top while scrolling without offsetting every page by the header's height. `scroll-padding-top` (from `$header-height`) keeps focused or scrolled-to elements from hiding under it. The header and content share `$content-max-width`, so the brand lines up with the page titles. The header's text is a link, not a heading: each page keeps its own `<h1>`.

## 2026-12-13 · Total balance per currency, never converted

**Decision:** the accounts page shows one total per currency (`totalsByCurrency`, a pure function in the accounts feature), in the order each currency first appears. Credit card balances are negative, so debt lowers the total. A note under the totals says so.

**Why:** adding EUR to USD needs an exchange rate, a date and a source, and a made-up rate would show a number that looks exact but isn't. Per-currency totals are always correct. Totals are computed during render from the cached accounts query, not stored.

**Trade-off:** there's no single "net worth" figure. That would need a rates API and a clear "converted at … on …" label.

## 2026-12-13 · Account header on the transactions page

**Decision:** `AccountHeader` shows the bank, the account name (the page's `<h1>`), the account type with the masked IBAN, and the balance in large type, with "Make a payment" beside it. It reads the account from the cached accounts query. The account type labels moved from `AccountCard` to `lib/accountTypes.ts`, now that two features use them.

**Why:** the page showed only the account name, so users had to go back to the list to see the balance. Reusing the accounts query costs no request when coming from the list. While the accounts list loads, the header shows the title and the action only, as before.

## 2026-12-13 · Account cards: bank avatar, type badge, hidden balances

**Replaced in part by** "One button for all balances" below: the per-card and totals eye buttons became one button for the page. The rest of this entry still applies.

**Decision:** each account card shows a circle with the bank's initial, coloured per bank, a pill with the account type, a soft shadow and a small lift on hover. Balances, on the cards and in the totals, are hidden until the user presses the eye button beside them. The account name is the card's link, stretched over the whole card with `::after`; the eye button sits above it.

**Why:**
- **Colour per bank:** `bankColorIndex()` hashes the bank name into `$bank-colors`, so a new bank gets a colour without a lookup table. All colours pass WCAG AA with white text. Two banks can share a colour; the initial and the bank name still tell them apart.
- **Hidden means not in the page:** a hidden balance renders a blurred placeholder in the account's currency and the words "Hidden" for screen readers. Blurring the real number would still let screen readers, copy-paste and dev tools read it.
- **Totals are hidden too:** with one account in a currency, its total would give that balance away.
- **Stretched link:** the whole card used to be one `<a>`, and a button inside a link is invalid HTML that screen readers announce badly. The focus ring is drawn on the `::after` so it outlines the whole card.
- **Motion:** the lift only animates under `prefers-reduced-motion: no-preference`.

**Trade-off:** the "shown" state is per card and resets on reload, since it's plain `useState`. Remembering it would mean storing a preference, and AGENTS.md keeps sensitive data out of `localStorage`. The balance on an account's own page and in the payment form stays visible: the user opened them on purpose.

## 2026-12-13 · Transactions grouped by day, categories as tags

**Decision:** when sorted by date, the table has one `<tbody>` per day, headed by a `<th scope="rowgroup">` ("Today", "Yesterday", "12 December", or "12 December 2025" for another year), and drops the Date column. Sorted by amount, it stays one flat list with the Date column. Categories are coloured pills that always carry their text label. Rows get a background on hover.

**Why:** day headings are how banking apps show history, and they only make sense in date order: by amount, the same day would appear in scattered groups. Days are the user's local days, so a payment at 23:30 counts on the day it happened for them. `groupByDay` merges all transactions of a day even if they arrive out of order, so group keys stay unique while the previous results show during a sort change. The category column on phones is now hidden by class, not by position, because the columns differ between the two layouts.

## 2026-12-13 · Payment step indicator

**Decision:** an ordered list "1 Details → 2 Review → 3 Done" sits above the payment form, review and result, with `aria-current="step"` on the current step and "(completed)" in hidden text on finished ones.

**Why:** the user sees how far they are from paying, and that review comes before money moves. It's a list, not navigation: steps aren't links, and the buttons in each step move the user on.

## 2026-12-13 · CI with GitHub Actions, demo on GitHub Pages

**Decision:** one workflow (`.github/workflows/ci.yml`) runs `format:check`, `lint`, `test` and `build` on every push and pull request. On `master`, once they pass, a second job builds the demo and deploys it to GitHub Pages with the official Pages actions. The demo build passes `--base=/<repo>/` on the command line, sets `VITE_ENABLE_MOCKS=true` so the mock API runs in the browser, and copies `index.html` to `404.html`. The router's `basename`, the mock service worker's URL and the header logo read `import.meta.env.BASE_URL`.

**Why:**
- **The checks match `AGENTS.md`**, so "done" means the same thing locally and in CI. A pull request can't hide a failing check.
- **Mocks behind a flag:** Pages only serves static files, so without the mock API every view would show its error state. A normal `npm run build` still leaves the mocks out, ready for a real API.
- **`--base` on the command line**, not in `vite.config.ts`: the base path is a fact about where this build is hosted, not about the app, and local builds stay at `/`.
- **`404.html` fallback** over `HashRouter`: URLs stay clean and shareable. Pages answers a deep-link reload with HTTP status 404, but serves the app, which then shows the right page.

**Trade-off:** in the demo, the mock data lives in the browser. A payment changes the balance only until the page reloads, and every visitor starts from the same fixtures.

## 2026-12-13 · One button for all balances

**Replaced by** "Balance visibility shared across pages" below: the switch is now an eye in a card corner, on the accounts and account pages, and the choice holds between pages.

**Decision:** a single "Show balances" / "Hide balances" button next to the "Your accounts" title shows or hides every balance on the page: the account cards and the totals. `AccountsPage` holds the state and passes it down. Balances still start hidden, and a hidden amount is still not in the page. The button has visible text and the eye icon. It only appears when there are accounts.

**Why:** one eye per card meant six buttons to reveal everything, and banking apps use one switch for the whole screen. As the page's only privacy control, it gets a text label instead of an icon-only button. The account name stays the card's stretched link: with no button inside the card any more, the reason is now that the link's name stays short ("Gold Card") instead of reading the whole card.

**Trade-off:** there's no way to reveal just one account. The choice still resets when the user leaves the page, as before.

## 2026-12-13 · Transaction detail as a side panel

**Decision:** clicking a transaction's description opens a panel over the list with the description, the amount, the date and time (`DD/MM/YYYY - HH:MMh`, local time), the other party's IBAN in full with a copy button, and the reference ("No reference" when there is none). The panel is a native modal `<dialog>`. The open transaction is in the URL (`?transaction=<id>`), next to the filters. It's fetched from a new `GET /accounts/:accountId/transactions/:transactionId`, starting from the copy already in the cached list. Transactions gain two optional fields, `counterpartyIban` and `reference`. Payments now store the payee name as the description and the reference in its own field, instead of "Payee – Reference".

**Why:**
- **Panel, not a page:** the list stays in view, and closing returns to the same scroll position and filters.
- **Native `<dialog>`:** the browser traps focus, closes on Escape, makes the list inert and returns focus to the link that opened it. That would otherwise be custom code to write and test.
- **In the URL:** a detail can be shared and survives a reload. Opening adds a history entry, so the back button closes the panel. Closing goes back to that entry, or after a deep link removes the parameter, so it never leaves the app.
- **Full counterparty IBAN:** it's the other party's account, needed to pay them again, and the copy button copies exactly what's shown. The user's own IBANs stay masked everywhere.
- **Cached copy first:** opening from the list shows the transaction at once instead of a loading state. A deep link fetches it.
- **Description is a link,** not the whole row: it changes the URL, so it's a real link that works with the keyboard and screen readers.

**Trade-off:** card payments have no IBAN or reference, so their detail shows less. There's no way to open the panel for a transaction outside the account in the URL; the panel says it wasn't found.

## 2026-12-13 · Tests run the app in StrictMode

**Decision:** `renderApp` wraps the app in `<StrictMode>`, as `main.tsx` does. The jsdom stand-in for `<dialog>` fires its `close` event after `close()` returns, as browsers do, instead of during it.

**Why:** the detail panel closed itself straight after opening in the dev server, and every test passed. StrictMode runs effects, their cleanup, then the effects again. The cleanup's `dialog.close()` queued a `close` event that arrived once the panel was open again, and was taken for the user closing it. With both changes the tests failed the same way, before the fix: only a `close` event on a dialog that is still closed counts.

## 2026-12-13 · Copy your own IBAN, keep it masked on screen

**Decision:** the account header has the same copy button as the transaction detail, next to the masked IBAN. It copies the full IBAN, grouped in fours. The screen keeps showing `•••• 1234`, and the button is named "Copy full IBAN".

**Why:** sharing your IBAN to receive money is a common task, and a masked IBAN is useless on the clipboard. Copying doesn't put the number on screen, so the masking decision still holds. The button's name says what it copies, since the user can't see it.

**Trade-off:** the user can't check the copied IBAN before pasting it. Showing it in full on demand would be the next step if that matters.

## 2026-12-13 · Reused components go in `components/`

**Decision:** a component used in more than one place lives in `src/components/`, even when both uses are in the same feature. It moves there, with its styles, as soon as the second use appears. `CopyButton` (account header and transaction detail) and `MaskedMoney` (account cards and balance totals) moved. Hooks and helpers keep the earlier rule: they move to `hooks/` or `lib/` when a second feature needs them. The rule is in `AGENTS.md`.

**Why:** a reused component is a building block, not part of one screen. Keeping building blocks in one folder makes them easy to find and reuse, and makes clear that they take data through props and don't fetch anything. Waiting for a second *feature* left reusable pieces hidden inside the feature that happened to need them first.

**Trade-off:** a component can move twice: into a feature, then out on its second use. Moving one is cheap (`git mv` and an import path), and the folder only holds what is actually reused.

## 2026-12-13 · Reused components go in `components/`

**Decision:** a component used in more than one place moves to `src/components/`, with its styles and tests, as soon as the second use appears, even when both uses are in the same feature. It stays presentational: data comes in through props. Hooks and helpers still move to `hooks/` or `lib/` only when a second feature needs them. `MaskedMoney` (account cards and totals) and `CopyButton` (transaction detail and account header) moved there.

**Why:** a component used twice is already shared UI. Keeping reusable pieces in one folder makes them easy to find before someone writes a second copy. Being presentational keeps them reusable: they don't fetch data or know which feature uses them.

## 2026-12-13 · Balance visibility shared across pages

**Decision:** one switch shows or hides every balance in the app: the account cards, the totals, and the balance on an account's own page. It's an icon-only eye in the top-right corner of the "Total balance" card and of the account header card, named "Show balances" / "Hide balances" for screen readers. `App` holds the state above the routes and passes it down through a context (`useBalanceVisibility` in `hooks/`). Balances start hidden, and a reload hides them again. `PrivacyToggle` moved to `components/` now that two features use it.

**Why:** with the state in the accounts page, coming back from an account reset it to hidden, even after the user chose to show balances. And the account page showed the balance in plain view, so hiding it on the list protected little. A context in `App` outlives page changes without putting the choice in the URL (it isn't a view to share) or in storage (a reload going back to hidden is the safer default). Transaction amounts and the balances in the payment form stay visible: the user opened them to act on them.

**Trade-off:** the choice isn't remembered across reloads or tabs.

## 2026-12-13 · Demo scenarios for the unhappy paths

**Decision:** the mock API takes a scenario from `?scenario=` when it starts in the browser: `slow`, `error`, `flaky`, `empty` or `pending`. Unknown values mean normal, through a Zod enum. Four payee names (`Declined Ltd`, `Wrong Currency Ltd`, `Timeout Ltd`, `Pending Ltd`) trigger payment outcomes in any scenario, like a payment provider's test cards. `handlers.ts` exports `createHandlers(scenario)`: the test server uses the normal one, the browser worker the one from the URL. The README links each scenario to the live demo.

**Why:**
- **Unhappy paths are hard to see:** loading, error, empty and pending states were tested, but invisible in the demo. In a banking app they matter as much as the happy path.
- **Links, not a control panel:** a link in the README shows a reviewer a state in one click, with no UI to build or maintain.
- **Read once at startup:** in-app links drop the parameter, and the scenario should last until a reload.
- **`error` returns 500**, so the app's real retry behaviour shows: the error appears after about 9 seconds, not at once.
- **`flaky` fails once more than the app retries** (`MAX_RETRIES`, now exported), so the error shows and **Try again** is what recovers. A request overtaken by a newer one for the same path isn't counted. In dev, StrictMode sends a request twice and cancels the first, and MSW doesn't pass that cancellation to the handler.
- **Pending payments don't move money:** the balance and transactions stay as they are, as the "Pending payments" decision requires.

**Trade-off:** the scenarios live in `src/mocks/`, which only runs in dev and in the demo. Production builds leave them out, which I checked: the bundle has no scenario code. To try a state locally, add the same parameter to the dev server URL.

## 2026-12-14 · Search text out of the URL

**Decision:** the transactions search text lives in local state (`useState` in `useTransactionFilters`), not in `?q=`. Category and sort stay in the URL. A `?q=` in an old link is ignored. The request to the API still sends `q` as a query parameter.

**Why:** in a banking app people search for names, IBANs or payment references. A URL ends up in browser history and autocomplete, in server, proxy and analytics logs, in the `Referer` header and in shared links. Category and sort are a fixed list with nothing personal in them, so they keep the benefits of the URL.

**Trade-off:** a search doesn't survive a reload, leaving the page or a shared link. Opening and closing a transaction keeps it, because the page stays mounted. The API request still carries `q` in its query string. With a real backend, that's the next thing to look at: send the search in a `POST` body, or make sure the backend doesn't log query strings.

## 2026-12-14 · Transaction detail as a torn receipt, sliding in and out

**Decision:** the transaction detail panel looks like a receipt torn off the list. From tablet width it is still a full-height panel on the right, with its left edge cut in a zigzag. On phones it is a sheet on the bottom half of the screen (`$sheet-height`), with the zigzag along its top, and it scrolls inside when the content is longer. The tear is a CSS `mask` on the `<dialog>`: a row of conic-gradient wedges along the torn side, plus a solid block for the rest. Its depth is `$zigzag-size`. The dimmed list shows through the gaps.

The panel animates in and out with CSS keyframes, sliding from the side it's attached to: the right edge from tablet width, the bottom edge on phones. The backdrop fades with it. Entering takes 250 ms (`$motion-enter`), leaving 200 ms (`$motion-exit`). Both only run under `prefers-reduced-motion: no-preference`.

To animate out, the Close button, a backdrop click and Escape (the dialog's `cancel` event, with its default prevented) don't close the dialog straight away. They add a `closing` class, and the panel calls `dialog.close()` once `getAnimations()` says the exit animation has finished. Everything after that is as before: the `close` event, going back in history, focus returning to the row.

**Why:**
- **A receipt:** a transaction's detail is its receipt, and the torn edge says so without a word. It also marks where the panel meets the list, so the old border and shadow went (a mask would cut them off anyway).
- **Half a screen on phones:** the list stays in view above the sheet, as it does beside the panel on wider screens, and tapping it closes the detail. A full-screen panel hid where the user came from.
- **A mask, not an image or extra elements:** the teeth come from tokens, scale with them, and need no markup. The gaps really are see-through, whatever is behind.
- **Motion:** the slide shows where the panel comes from and where it goes. Waiting on `getAnimations()` instead of a fixed timer keeps CSS the only place that knows the timing. With reduced motion, or in jsdom, there is no animation to wait for, so the panel closes at once and nothing can leave it stuck open.

**Trade-off:** on short phone screens the sheet scrolls, where a full screen would show everything at once. The panel has no shadow, so the edge relies on the dimmed backdrop for contrast. Closing with the browser's back button isn't animated: the URL changes first and React removes the panel at once. Animating that too would mean keeping a closed panel on the page from `TransactionsPage`, which isn't worth the extra state.
