import {DestroyRef, inject, Injectable, Injector} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {NavigationEnd, Router} from '@angular/router';
import {distinctUntilChanged, filter, map, Observable, startWith} from 'rxjs';
import {init, pageViewObserver} from '@bloomscorp/bloomsight.js';
import {BLOOMSIGHT_CONFIG} from '../bloomsight-config.token';
import {BloomsightConfig} from '../type/bloomsight-config';
import {BloomsightErrors} from './bloomsight-errors';

/**
 * Starts the SDK, once per application: the core's `init()`, then page views
 * from the router.
 *
 * Internal — not exported from the public API. Two callers share it, so that
 * "once" holds across both: the app initializer `provideBloomsight()` registers
 * (`startMode: 'immediate'`, the default), and `BloomsightService.start()`
 * (`startMode: 'manual'`, after the visitor consents; 2.2.0, D3).
 *
 * In 1.x the services started the SDK from their constructors, which is what
 * B1, B7 and B8 all came from. Both callers check for the browser first, so
 * nothing here runs during server-side rendering (A3).
 */
@Injectable({providedIn: 'root'})
export class BloomsightStartup {

	private readonly injector = inject(Injector);

	private readonly destroyRef = inject(DestroyRef);

	private hasStarted: boolean = false;

	/** Whether `start()` has run. */
	get started(): boolean {
		return this.hasStarted;
	}

	/**
	 * Start the SDK. Only the first call does anything. Needs
	 * `provideBloomsight()`, and the browser: the caller checks.
	 *
	 * The router is looked up here, not injected up front, so that a mail-only
	 * app, which never starts, does not create one.
	 */
	start(): void {
		if (this.hasStarted) return;
		this.hasStarted = true;

		const config = this.injector.get(BLOOMSIGHT_CONFIG);
		initialise(config, this.injector.get(BloomsightErrors));
		observePageViews(this.injector.get(Router), this.destroyRef);
	}
}

/**
 * Start the core, and never let a failure escape.
 *
 * A throw here would abort the application's bootstrap, so a broken analytics
 * SDK would take the whole app down with it (RV4). The failure is reported
 * instead, and the app carries on without the SDK.
 *
 * The core is given a copy of the config with its own `onError`, which feeds
 * `errors$` and then calls the app's handler, and without `startMode`, which is
 * the wrapper's. The app's object is never touched either way.
 */
function initialise(config: BloomsightConfig, errors: BloomsightErrors): void {
	const {startMode, ...settings} = config;
	try {
		init({
			...settings,
			onError: (error) => {
				errors.report(error);
				config.onError?.(error);
			}
		});
	} catch (cause) {
		reportInitFailure(config, cause);
	}
}

function reportInitFailure(config: BloomsightConfig, cause: unknown): void {
	const error = {
		code: 'INIT_FAILED',
		message: `bloomsight.js failed to initialise: ${cause instanceof Error ? cause.message : String(cause)}`
	};
	console.error('ngx-bloomsight:', error.message);
	try {
		config.onError?.(error);
	} catch {
		// A throwing handler must not turn a reported failure back into a crash.
	}
}

/**
 * Record a page view each time a navigation lands somewhere new, on either
 * target. Since bloomsight.js 0.12.0 blooms.ai records page views too, so 2.2.0
 * observes the router there as well (D1); 2.0 and 2.1 skipped it.
 *
 * - `urlAfterRedirects`, not `url` (B3): a redirect or guard means the two
 *   differ, and only the first is where the user actually is.
 * - `distinctUntilChanged`: two requested URLs resolving to the same page are
 *   one page view, as is a same-URL reload.
 * - `takeUntilDestroyed` (B4): 1.x never unsubscribed. Here the subscription
 *   ends with the application's injector.
 * - Started after the first navigation — `start()` once the visitor consents —
 *   the page already on screen counts, once: it seeds the comparison, so
 *   navigating to it again is not a second view.
 */
function observePageViews(router: Router, destroyRef: DestroyRef): void {
	const landings: Observable<string> = router.events.pipe(
		filter((event): event is NavigationEnd => event instanceof NavigationEnd),
		map((event) => event.urlAfterRedirects)
	);

	(router.navigated ? landings.pipe(startWith(router.url)) : landings).pipe(
		distinctUntilChanged(),
		takeUntilDestroyed(destroyRef)
	).subscribe(() => pageViewObserver());
}
