# 2.2.0 — page views on blooms.ai, consent

Tracker and design record for 2.2.0. Same rules as `RELEASE-2.1.0.md`: written
with the code, then kept in step with what was built.

## Why

bloomsight.js 0.12.0 (being built on `feat/0.12.0` in that repo) closes the last
gap of the blooms.ai move: page views.

- `pageViewObserver()` sends page views to blooms.ai
  (`/api/bloomsight/ingest/pageview`) under `target: 'blooms-ai'`. Under the
  default target nothing changes.
- New `pageView(options?: {path?, title?})`: a page view by hand, on both
  targets.
- New `setTrackingEnabled(enabled)`: opt-out and consent.
- `init` is idempotent, and every function is a safe no-op on the server.

ngx-bloomsight 2.1 cannot use any of it. Under `target: 'blooms-ai'` it does
not watch the router at all, so a migrated app would send no page views even on
0.12.0. And the two new functions are only reachable by importing the core,
which the facade rule forbids. lens shows the cost: it asks for analytics
consent, so it cannot start the SDK with the app, and its
`BloomsightStarter` calls the core's `init` and `pageViewObserver` by hand.

## Rule: the core does the work

As in 2.1. Where page views go, how they are sent, and what opting out means
all stay in bloomsight.js. 2.2.0 only watches the router on both targets, passes
the two new functions through, and adds a start switch, which is Angular's
business (when the app starts) and not the core's.

## Design

### D1. Page views on both targets

The `target === 'blooms-ai'` early return in the router observer is removed.
Page views follow the router on both targets, by the same rules as 2.0:
`urlAfterRedirects`, once per destination (`distinctUntilChanged`),
`takeUntilDestroyed`, browser only, and through the core's
`pageViewObserver()`, which picks the endpoint. The debug-only console line
about blooms.ai having no page views goes.

### D2. `pageView(options?)` and `setTrackingEnabled(enabled)`

Both on `BloomsightService`, passed straight to the core.

| | Server | Mail-only app | `startMode: 'manual'`, before `start()` |
|---|---|---|---|
| `pageView` | no-op | no-op, one console warning (shared with `track`) | dropped |
| `setTrackingEnabled` | no-op | passed through | passed through, does not start |

`BloomsightPageViewOptions` is the core's own parameter type
(`NonNullable<Parameters<typeof pageView>[0]>`), so the core owns the shape.

### D3. `startMode: 'immediate' | 'manual'` and `start()`

Shaped on lens's `BloomsightStarter`:

1. `BloomsightConfig` becomes `IConfig & {startMode?: BloomsightStartMode}`.
   `startMode` is the wrapper's and is not passed to the core's `init`.
2. `'immediate'` (the default): unchanged. The app initializer starts the SDK.
3. `'manual'`: the initializer starts nothing. `BloomsightService.start()` runs
   `init` and starts observing the router, once (an internal root
   `BloomsightStartup` holds the flag shared by the initializer and the
   service). If the router has already navigated, the page on screen counts as a
   view, once, and seeds the comparison, as lens does.
4. **Mail does not wait for consent.** `sendMail()` works before `start()`.
   If `emailTarget` is set, the initializer gives the mail fields
   (`emailTarget`, `emailApiBase`, `debug`, `onError` wrapped for `errors$`) to
   the core's `configureEmail()` at app start, since `init` may never run.
   Under `logOnly`, until `start()`, the wrapper logs the mail itself, as it does
   for a mail-only app, because the core's `logOnly` comes only from `init`.
5. Events and page views before `start()` are dropped, not queued: queueing
   them would record what the visitor did before agreeing to be recorded.
6. `start()` under `'immediate'`, a second time, or on the server does nothing.
   Under `provideBloomsightMail()` it does nothing and shares the one warning.

### D4. Version

- Peer `@bloomscorp/bloomsight.js` becomes `>=0.12.0 <1.0.0`.
- A minor: nothing is removed, and nothing changes for an app on the
  standalone server. On blooms.ai, page views start arriving.
- Public runtime surface unchanged: `provideBloomsight`, `provideBloomsightMail`,
  `BLOOMSIGHT_CONFIG`, `BloomsightService`. New types: `BloomsightStartMode`,
  `BloomsightPageViewOptions`.
- **The dev dependency stays `^0.10.0` until 0.12.0 is published.** Moving it
  now would put an unresolvable range in `package-lock.json` and break
  `npm ci`. At release: `npm install -D @bloomscorp/bloomsight.js@^0.12.0`.

## Open decisions (owner)

| | Question | Today |
|---|---|---|
| O1 | lens refuses to report paths that carry an order number. Should `provideBloomsight` take a filter or rewrite for router page views (e.g. `pageViewPath: (url) => string \| null`)? Without one lens keeps its own starter | not built |
| O2 | Should `start()` also call `setTrackingEnabled(true)`, for a visitor who opted out and later accepts? Kept separate for now, so an explicit opt-out is never undone without a call that says so | separate |
| O3 | Once 0.12.0 is published: check that `pageViewObserver()` (router) and `pageView()` (by hand) behave alike on blooms.ai (delay, deduplication, title), and that `setTrackingEnabled` before `init` is kept | to check |

## Tests

- **Library unit tests** (core mocked with `vi.mock`, 111 tests, 100% per file):
  blooms.ai page views recorded, by `urlAfterRedirects`, distinct, unsubscribed
  on destroy, none on the server, no console line; `pageView` and
  `setTrackingEnabled` pass through by reference, and are no-ops on the server
  and under mail-only; `startMode: 'manual'`: no `init`, router or mail
  settings at startup, `start()` once and without `startMode`, the page on
  screen counted once, events dropped before `start()`, mail sent, `logOnly`
  kept by the wrapper before `start()`, `emailTarget` through
  `configureEmail()` with `errors$`, a throwing core survived; the public
  surface pin and the new types, including `@ts-expect-error` for a wrong
  `startMode` or page-view option.
- **Mutation-checked**: 18 deliberate bugs in the new code, all caught (list in
  the progress table).
- **Demo integration tests** (real core, `fetch` stubbed): 90 pass. The old
  "page views are not sent on blooms.ai" test is replaced by "never go to the
  standalone server", which holds for every core. A test that page views reach
  `/api/bloomsight/ingest/pageview` is written and **skipped**: it needs the
  real 0.12.0 core (step 4).
- **The existing gates**: `verify:facade`, `verify:package`, `verify:compat`.
  `verify:compat` installs the core from npm, where 0.12.0 does not exist yet,
  so it fails today. A scratch copy that also installs a local typed stub of the
  0.12.0 contract passed for Angular 19.2, 20.3, 21.2 and 22.3.

## How it was built without 0.12.0

The library compiles against the core's types, and the demo bundles its
runtime, so both need `pageView` and `setTrackingEnabled` to exist. For the
local gates, `node_modules/@bloomscorp/bloomsight.js` was swapped for a stub: the
installed 0.10.0 package, versioned 0.12.0, with the two functions added as
no-ops and declared with the contract's signatures. It was swapped back
afterwards; `package.json` and `package-lock.json` were not touched for it.
Nothing here proves the real 0.12.0 behaves as the contract says: that is
step 4.

## Progress

| | Step | |
|---|---|---|
| 1 | This design | ✅ |
| 2 | Build + library tests: 111, 100% coverage, 18 mutations caught; demo 90 + 1 skipped; facade, package; compat 19–22 against the stub | ✅ |
| 3 | Docs: README, MIGRATION (2.1 → 2.2), CHANGELOG (unreleased) | ✅ |
| 4 | bloomsight.js 0.12.0 published → dev dependency `^0.12.0`, un-skip the blooms.ai page-view integration test, check O3, `npm run verify:compat` for real | ✅ 2026-12-04: published core; library 111, demo 92, compat 19–22 |
| 5 | Release 2.2.0 (merge the hand-written CHANGELOG section with what release-it generates) | |
| 6 | First blooms.ai site: page views arrive on the dashboard | |

## Checked against the real core (2026-11-29)

O3 answered against the local bloomsight.js 0.12.0 build (`feat/0.12.0`, packed and dropped into a
scratch copy): library 111/111, demo 92/92. Four demo tests had been written against the stub and
were corrected for real 0.12.0 behaviour, which is intended:

- events are **batched** — tests count events inside `{events: [...]}`, not requests
  (`integration-harness.ts` gains `items()`);
- a failed send is **retried twice** (1 s, 2 s) before `NETWORK_FAILURE` reaches `onError`;
- a page the visitor leaves within the **2 s dwell is not recorded** (only where they landed).
  This also changes counting on the standalone server (B1): two pages within 2 s used to record
  two views, both of the *second* URL (the old timer bug); now one, of the right URL. Owner input
  (events-migration-tasks.md D15).

The page-view test that needed 0.12.0 is now enabled, plus one for the dwell. Under TestBed the
router does not move `window.location`, so path assertions live in the SDK end-to-end check
(Chrome → blooms.ai server), which passed 14/14.
