import {InjectionToken} from '@angular/core';
import {
	init,
	pageView,
	pageViewObserver,
	resolveDataEvent,
	resolveSimpleEvent,
	sendEmail,
	setTrackingEnabled
} from '@bloomscorp/bloomsight.js';

/**
 * The bloomsight.js functions the services call.
 *
 * Internal — not exported from the public API. It exists so the library's
 * tests can replace the core: Karma bundles ES modules, which cannot be
 * mocked, and a test must never reach a real server.
 */
export interface BloomsightCore {
	init: typeof init;
	resolveSimpleEvent: typeof resolveSimpleEvent;
	resolveDataEvent: typeof resolveDataEvent;
	pageViewObserver: typeof pageViewObserver;
	pageView: typeof pageView;
	setTrackingEnabled: typeof setTrackingEnabled;
	sendEmail: typeof sendEmail;
}

export const BLOOMSIGHT_CORE: InjectionToken<BloomsightCore> = new InjectionToken<BloomsightCore>('BLOOMSIGHT_CORE', {
	providedIn: 'root',
	factory: (): BloomsightCore => ({
		init,
		resolveSimpleEvent,
		resolveDataEvent,
		pageViewObserver,
		pageView,
		setTrackingEnabled,
		sendEmail
	})
});
