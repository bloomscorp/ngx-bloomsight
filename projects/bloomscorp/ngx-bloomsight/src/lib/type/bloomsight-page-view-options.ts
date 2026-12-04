import {pageView} from '@bloomscorp/bloomsight.js';

/**
 * What `BloomsightEventService.pageView()` accepts: `{path?, title?}`, derived
 * from the core's own `pageView` signature (bloomsight.js 0.12.0).
 */
export type BloomsightPageViewOptions = NonNullable<Parameters<typeof pageView>[0]>;
