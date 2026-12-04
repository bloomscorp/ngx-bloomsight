# 1.7.0

A 1.x maintenance line for Angular 14–18 apps, on bloomsight.js 0.12.0. Same API as 1.6.0 (`NgxBloomsightModule.forRoot`, `BloomsightEventService`, `BloomsightMailService`). Tracker: RELEASE-1.7.0.md.

### Bug Fixes

* published types import the core from its package root only. 1.6.0's `.d.ts` deep-imported `@bloomscorp/bloomsight.js/dist/configuration/interface/config`, which no longer ships, so apps without `skipLibCheck` failed with TS2307
* the SDK starts once per app: both services called `init()`, so an app injecting both started it twice
* nothing starts during server-side rendering, and every method is a no-op there
* page views use `urlAfterRedirects`, one per distinct destination, and stop when the app is destroyed; calling `pageViewObserver()` again no longer records each view twice
* a core that throws while starting is logged instead of breaking the component that injected the service
* the mail engine is passed to the core without the cast through a deep-imported type

### Features

* `BloomsightEventService.pageView(options?)` and `setTrackingEnabled(enabled)`
* page views on blooms.ai (`target: 'blooms-ai'`), through bloomsight.js 0.12.0
* types `BloomsightConfig` and `BloomsightPageViewOptions`, so an app need not import the core

### Peers

* `@angular/common`, `@angular/core`, `@angular/router`: `>=14.2.0 <23.0.0` (router was imported but undeclared)
* `rxjs`: `>=6.5.3 <9.0.0` (imported but undeclared; 6.x kept for Angular 14–15 apps such as Delta Faucet)
* `@bloomscorp/bloomsight.js`: `>=0.12.0 <1.0.0` (was `>=0.7.0`)

# [1.6.0](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.22...v1.5.1) (2026-07-30)


### Features

* migrate to footprint-api and require bloomsight.js >=0.7.0 ([324bb1b](https://github.com/bloomscorp/ngx-bloomsight/commit/324bb1b684c648aafd53cb7004e2b791397eb9e9))



## [1.5.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.22...v1.5.1) (2025-02-17)

## [1.5.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.22...v1.5.1) (2025-02-17)

## [1.5.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.22...v1.5.1) (2025-02-17)

## [1.4.22](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.21...v1.4.22) (2024-08-06)

## [1.4.21](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.20...v1.4.21) (2024-05-20)

## [1.4.20](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.19...v1.4.20) (2024-05-20)

## [1.4.19](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.18...v1.4.19) (2024-05-17)

## [1.4.18](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.16...v1.4.18) (2024-05-17)

## [1.4.16](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.15...v1.4.16) (2024-05-14)

## [1.4.15](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.13...v1.4.15) (2024-05-14)

## [1.4.13](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.11...v1.4.13) (2024-05-14)

## [1.4.11](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.9...v1.4.11) (2024-05-03)

## [1.4.9](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.8...v1.4.9) (2024-05-01)

## [1.4.8](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.7...v1.4.8) (2024-04-19)

## [1.4.7](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.6...v1.4.7) (2024-04-19)

## [1.4.6](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.5...v1.4.6) (2024-04-18)

## [1.4.5](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.4...v1.4.5) (2024-04-18)

## [1.4.4](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.3...v1.4.4) (2024-04-13)

## [1.4.3](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.2...v1.4.3) (2024-04-13)

## [1.4.2](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.1...v1.4.2) (2024-04-10)

## [1.4.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.0...v1.4.1) (2024-04-09)

## [1.4.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v1.4.0...v1.4.1) (2024-04-09)

# [1.4.0](https://github.com/bloomscorp/ngx-bloomsight/compare/v0.2.0...v1.4.0) (2024-04-04)


### Features

* integrate @bloomscorp/bloomsight.js ([a5aff2d](https://github.com/bloomscorp/ngx-bloomsight/commit/a5aff2d181204571d9ac46579660d5c8926c8923))

# [0.2.0](https://github.com/bloomscorp/ngx-bloomsight/compare/v0.1.1...v0.2.0) (2024-04-04)


### Features

* add page view tracking ([a2b8eb2](https://github.com/bloomscorp/ngx-bloomsight/commit/a2b8eb21fbba701f701fd9a8d4860c5213562a67))

## [0.1.1](https://github.com/bloomscorp/ngx-bloomsight/compare/v0.1.0...v0.1.1) (2024-04-04)

# 0.1.0 (2024-04-04)


### Features

* initialize library ([349ae21](https://github.com/bloomscorp/ngx-bloomsight/commit/349ae2193474f521d58c0d0c41d99b864cea7327))
