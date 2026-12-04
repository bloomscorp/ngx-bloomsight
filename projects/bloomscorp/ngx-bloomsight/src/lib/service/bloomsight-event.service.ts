import {Inject, inject, Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {BLOOMSIGHT_CORE} from '../internal/bloomsight-core';
import {BloomsightStarter} from '../internal/bloomsight-starter';
import {BloomsightConfig} from '../type/bloomsight-config';
import {BloomsightPageViewOptions} from '../type/bloomsight-page-view-options';

/**
 * Events and page views. Injecting it starts the SDK, once per application,
 * and records a page view each time a navigation lands somewhere new.
 *
 * During server-side rendering every method is a no-op.
 */
@Injectable()
export class BloomsightEventService {

	private readonly starter = inject(BloomsightStarter);

	private readonly core = inject(BLOOMSIGHT_CORE);

	constructor(
		@Inject('bloomsightConfig') private _config: BloomsightConfig,
		private _router: Router
	) {
		this.init();
		this.pageViewObserver();
	}

	/** Start the SDK. The constructor already has; a second start does nothing. */
	public init(): void {
		this.starter.init(this._config);
	}

	/** Observe the router. The constructor already does; calling it again does not record views twice. */
	public pageViewObserver(): void {
		this.starter.observePageViews(this._router);
	}

	public resolveSimpleEvent(eventToken: string, label: string = ''): void {
		if (this.starter.inBrowser) this.core.resolveSimpleEvent(eventToken, label);
	}

	public resolveDataEvent(
		eventToken: string,
		eventData: {[key: string]: any},
		label: string = ''
	): void {
		if (this.starter.inBrowser) this.core.resolveDataEvent(eventToken, eventData, label);
	}

	/**
	 * Record a page view by hand, on either target — for what the router does
	 * not see, or to record a page under another `path` or `title`.
	 */
	public pageView(options?: BloomsightPageViewOptions): void {
		if (this.starter.inBrowser) this.core.pageView(options);
	}

	/** Switch recording off (`false`, the visitor opted out) or back on (`true`). */
	public setTrackingEnabled(enabled: boolean): void {
		if (this.starter.inBrowser) this.core.setTrackingEnabled(enabled);
	}
}
