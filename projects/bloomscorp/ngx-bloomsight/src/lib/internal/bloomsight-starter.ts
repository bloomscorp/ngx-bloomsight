import {inject, Injectable, OnDestroy, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {NavigationEnd, Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {distinctUntilChanged, filter, map} from 'rxjs/operators';
import {BloomsightConfig} from '../type/bloomsight-config';
import {BLOOMSIGHT_CORE} from './bloomsight-core';

/**
 * Starts the SDK once per application, whichever service asks first.
 *
 * Internal — not exported from the public API. One per application
 * (`providedIn: 'root'`), so the guard holds even when `forRoot()` is imported
 * again in a lazy-loaded module.
 *
 * - **Once.** `BloomsightEventService` and `BloomsightMailService` both start
 *   the SDK from their constructors. In 1.6.0 each called `init()`, so an app
 *   injecting both initialised it twice (two property checks).
 * - **Browser only.** Nothing is initialised or observed during server-side
 *   rendering.
 * - **Never fatal.** A core that throws while starting is reported to the
 *   console; it does not stop the service, or the page, from being created.
 */
@Injectable({providedIn: 'root'})
export class BloomsightStarter implements OnDestroy {

	readonly inBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

	private readonly core = inject(BLOOMSIGHT_CORE);

	private initialised: boolean = false;

	private pageViews: Subscription | null = null;

	init(config: BloomsightConfig): void {
		if (!this.inBrowser || this.initialised) return;
		this.initialised = true;
		try {
			this.core.init(config);
		} catch (cause) {
			console.error('ngx-bloomsight: bloomsight.js failed to initialise:', cause instanceof Error ? cause.message : String(cause));
		}
	}

	/**
	 * Record a page view each time a navigation lands somewhere new, on either
	 * target (bloomsight.js 0.12.0 records them on blooms.ai too).
	 *
	 * - `urlAfterRedirects`, not `url`: after a redirect or guard, only the
	 *   first is where the user is.
	 * - Distinct: the same destination twice in a row is one page view.
	 * - Once: a second call, such as the public `pageViewObserver()`, does not
	 *   subscribe again — in 1.6.0 that recorded every view twice.
	 * - Unsubscribed when the application is destroyed. 1.6.0 never was.
	 */
	observePageViews(router: Router): void {
		if (!this.inBrowser || this.pageViews) return;
		this.pageViews = router.events.pipe(
			filter((event): event is NavigationEnd => event instanceof NavigationEnd),
			map((event) => event.urlAfterRedirects),
			distinctUntilChanged()
		).subscribe(() => this.core.pageViewObserver());
	}

	ngOnDestroy(): void {
		this.pageViews?.unsubscribe();
		this.pageViews = null;
	}
}
