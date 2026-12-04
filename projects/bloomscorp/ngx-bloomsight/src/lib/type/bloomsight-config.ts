import {IConfig} from '@bloomscorp/bloomsight.js';

/**
 * When the SDK starts (2.2.0, RELEASE-2.2.0.md D3).
 *
 * - `'immediate'` (the default): when the application starts, as in 2.0 and 2.1.
 * - `'manual'`: only when the app calls `BloomsightService.start()` — for a site
 *   that may record nothing until the visitor consents. Until then nothing is
 *   initialised, no visitor id is created, and no event or page view is sent.
 */
export type BloomsightStartMode = 'immediate' | 'manual';

/**
 * The configuration object `provideBloomsight()` accepts.
 *
 * This exists so that **a consumer of this library never has to import
 * `@bloomscorp/bloomsight.js` itself**. Before this type was exported, typing
 * the configuration meant reaching into the core package — which is
 * backwards for a wrapper: the whole point of `ngx-bloomsight` is to be the
 * only thing an Angular app talks to.
 *
 * It is the core's `IConfig` rather than a redeclaration on purpose. The core
 * owns the shape, this package owns the *name*, so the core can restructure its
 * internals without changing our public API, and we can narrow or extend the
 * contract later without a breaking rename.
 *
 * `startMode` is the one field the wrapper adds and handles itself; it is not
 * passed to the core.
 *
 * See P1 in MODERNISATION.md.
 */
export type BloomsightConfig = IConfig & {
	/** When the SDK starts. Defaults to `'immediate'`. */
	startMode?: BloomsightStartMode;
};
