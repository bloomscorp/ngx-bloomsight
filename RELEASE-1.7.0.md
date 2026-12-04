# 1.7.0 — the 1.x line on bloomsight.js 0.12.0

Tracker for 1.7.0, a maintenance release of the 1.x API for apps that cannot
move to 2.x yet: 2.x needs Angular 19, and Delta Faucet (Angular 15, RxJS 6.6,
TypeScript 4.9, server-side rendered) is the first such app. Built on branch
`feat/1.7.0` from `v1.6.0`, with the Angular 14 toolchain that tag has.

## Scope

- **The 1.x API, unchanged.** `NgxBloomsightModule.forRoot()`,
  `BloomsightEventService` (`init`, `pageViewObserver`, `resolveSimpleEvent`,
  `resolveDataEvent`, all with the label), `BloomsightMailService.sendMail`
  (seven positional arguments), the scaffolding component and service.
- **Added:** `BloomsightEventService.pageView(options?)` and
  `setTrackingEnabled(enabled)`, and the types `BloomsightConfig` and
  `BloomsightPageViewOptions`.
- **Fixed:**
  1. Types from the core's package root only. 1.6.0's `.d.ts` imported
     `@bloomscorp/bloomsight.js/dist/configuration/interface/config`, which
     current cores do not ship (TS2307 without `skipLibCheck`). The built
     `.d.ts` files now import `@bloomscorp/bloomsight.js` and nothing below it.
  2. One start per app: both services start the SDK through one root
     `BloomsightStarter`, so injecting both no longer runs `init` twice.
  3. Browser only: no `init`, no router subscription, and no core call during
     server-side rendering. `sendMail` there calls neither callback.
  4. Page views by `urlAfterRedirects`, once per destination, unsubscribed when
     the app is destroyed, on both targets. A second `pageViewObserver()` call
     does not subscribe again.
  5. A core that throws while starting is logged, not thrown into the component
     that injected the service.
  6. `sendMail` passes the engine first, as bloomsight.js has taken it since
     0.6.0. 1.6.0 already did, through a cast; the order is now pinned by a test
     and the cast is gone.
- **Not in 1.7.0:** `startMode` / `start()` (2.2.0 only), `errors$`, an
  Observable `sendMail`, and the 2.x fix for `logOnly` mail never calling a
  callback.

## Peers

| | 1.6.0 | 1.7.0 |
|---|---|---|
| `@angular/core`, `@angular/common` | `^14.2.0` | `>=14.2.0 <23.0.0` |
| `@angular/router` | not declared (imported) | `>=14.2.0 <23.0.0` |
| `rxjs` | not declared (imported) | `>=6.5.3 <9.0.0`. Not `>=7`: Delta Faucet is on RxJS 6.6 |
| `@bloomscorp/bloomsight.js` | `>=0.7.0 <1.0.0` | `>=0.12.0 <1.0.0` |

The workspace's own dependency on the core stays `>=0.7.0 <1.0.0` with 0.7.0 in
the lock until 0.12.0 is published: moving it now would break `npm ci`.

## Verification

Toolchain: the worktree's own, Angular CLI 14.2.13 / Angular 14.3.0, TypeScript
4.7, Karma + Jasmine in headless Chrome, on Node 20.20.0 (`.node-version` says
`v20`). `npm ci` and `ng build` ran without changes to the toolchain.

As in 2.2.0, bloomsight.js 0.12.0 is not published, so `node_modules` held a
local typed stub of its contract for the build and tests, and was restored
afterwards. Tests never call the real core: it is replaced through an internal
`BLOOMSIGHT_CORE` token, since Karma cannot mock ES modules.

| | Result |
|---|---|
| `ng build @bloomscorp/ngx-bloomsight` | ✅ `minVersion` 12.0.0 / 14.0.0 in the bundle |
| Built `.d.ts` | ✅ every import of the core is `from '@bloomscorp/bloomsight.js'` |
| Library tests | ✅ 26, 100% statements, branches, functions, lines |
| Mutations | ✅ 16 deliberate bugs, all caught: init guard, init on the server, `url` for `urlAfterRedirects`, no distinct, observe twice, never unsubscribed, the pre-0.6 `sendEmail` order, default engine, mail on the server, `pageView` dropping options, tracking switch inverted, label dropped, constructor not observing, init failure escaping, data event and tracking switch on the server |
| Angular 14–22, linked and type-checked | ✅ the packed tarball, with each major's own linker and TypeScript (`skipLibCheck: false`), using every 1.x method: 14.3.0 (TS 4.8), 15.2.10 (TS 4.9), 16.2, 17.3, 18.2, 19.2, 20.3, 21.2, 22.3, and Angular 15.2.10 + RxJS 6.6 + TS 4.9 (Delta's stack). A scratch script, not in the repo: this branch has no `verify:compat` |

## Owner

- **npm dist-tag.** Publishing 1.7.0 with a plain `npm publish` makes it
  `latest`, above 2.1.0, and every `npm install @bloomscorp/ngx-bloomsight`
  would get the 1.x API. Publish with a tag:
  `npm publish --tag v1-lts` (from `dist/bloomscorp/ngx-bloomsight`). If it does
  become `latest` by mistake: `npm dist-tag add @bloomscorp/ngx-bloomsight@2.1.0 latest`.
- **How to publish.** This branch has v1.6.0's release setup: `release-it`
  requires branch `main`, publishes nothing, and has no CI workflow, so the 2.x
  trusted-publishing pipeline does not apply. Both `package.json` files already
  say 1.7.0. Decide whether to publish by hand (and from where: the trusted
  publisher on npm is set for 2.x's `release.yml`) and where the branch lives
  (e.g. a `1.x` branch).
- **Order.** bloomsight.js 0.12.0 first; then rebuild against the real core and
  rerun the checks below.

## Progress

| | Step | |
|---|---|---|
| 1 | Worktree, `npm ci`, baseline build on the Angular 14 toolchain | ✅ |
| 2 | Code + tests | ✅ |
| 3 | Mutation check: 16 caught | ✅ |
| 4 | Angular 14–22 link + type-check, and Angular 15 + RxJS 6.6 + TS 4.9 (Delta's stack), against the core stub | ✅ |
| 5 | bloomsight.js 0.12.0 published: dev dependency `^0.12.0`, rebuild, rerun 2–4 against the real core | ✅ 2026-12-04: published core; 26 tests, Angular 15 + RxJS 6.6 + TS 4.9 type-check and link |
| 6 | Publish 1.7.0 under a non-`latest` dist-tag | ✅ via `.github/workflows/release.yml` on branch `1.x`, tag `v1.7.0` |
| 7 | Delta Faucet: `@bloomscorp/ngx-bloomsight@1.7.0`, `@bloomscorp/bloomsight.js@^0.12.0`; remove its `index.html` api.bloomsight.io shim; build, SSR render, page views and events in a local run with the network stubbed | |
