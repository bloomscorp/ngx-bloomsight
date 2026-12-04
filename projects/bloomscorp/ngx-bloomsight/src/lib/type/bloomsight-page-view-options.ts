import {pageView} from '@bloomscorp/bloomsight.js';

/**
 * What `BloomsightService.pageView()` accepts: `{path?, title?}`, to record a
 * page other than the one the browser shows, or under another title.
 *
 * Derived from the core's own `pageView` signature, the same way the mail engine
 * type follows the core: the core owns the shape, this package owns the name,
 * and an app never has to import `@bloomscorp/bloomsight.js` to type it.
 */
export type BloomsightPageViewOptions = NonNullable<Parameters<typeof pageView>[0]>;
