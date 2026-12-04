import {inject, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {configureEmail} from '@bloomscorp/bloomsight.js';
import {BLOOMSIGHT_CONFIG} from '../bloomsight-config.token';
import {BloomsightConfig} from '../type/bloomsight-config';
import {BloomsightErrors} from './bloomsight-errors';
import {BloomsightStartup} from './bloomsight-startup';

/**
 * The app initializer `provideBloomsight()` registers.
 *
 * By default it starts the SDK when the application starts: an initializer
 * runs once per application, whether or not anything injects anything (B1, B7,
 * B8).
 *
 * Under `startMode: 'manual'` it starts nothing: `BloomsightService.start()`
 * does, once the visitor consents (2.2.0, D3). Mail is not analytics and does
 * not wait for consent, so if the app moved mail with `emailTarget`, that
 * setting goes to the core's `configureEmail()` now, rather than with `init()`
 * at a start that may never come (D3.4).
 *
 * Nothing runs during server-side rendering (A3).
 */
export function startBloomsight(): void {
	if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

	const config = inject(BLOOMSIGHT_CONFIG);
	if (config.startMode !== 'manual') {
		inject(BloomsightStartup).start();
		return;
	}
	if (config.emailTarget) moveMailNow(config, inject(BloomsightErrors));
}

/**
 * `init`'s mail fields, as `configureEmail()` takes them. Failures reach
 * `errors$` and the app's `onError`, as they would through `init()`.
 */
function moveMailNow(config: BloomsightConfig, errors: BloomsightErrors): void {
	try {
		configureEmail({
			target: config.emailTarget,
			apiBase: config.emailApiBase,
			debug: config.debug,
			onError: (error) => {
				errors.report(error);
				config.onError?.(error);
			}
		});
	} catch (cause) {
		// As with init (RV4): a broken SDK must not abort the app's bootstrap.
		console.error('ngx-bloomsight: bloomsight.js refused the mail settings:', cause instanceof Error ? cause.message : String(cause));
	}
}
