import {IConfig} from '@bloomscorp/bloomsight.js';

/**
 * The configuration `NgxBloomsightModule.forRoot()` accepts: the core's
 * `IConfig`, under this package's name, so an app can type it without
 * importing `@bloomscorp/bloomsight.js`.
 *
 * Imported from the core's package root. 1.6.0 reached into
 * `@bloomscorp/bloomsight.js/dist/configuration/interface/config`, a path that
 * no longer ships, so its published types failed to compile (TS2307) in any
 * app without `skipLibCheck`.
 */
export type BloomsightConfig = IConfig;
