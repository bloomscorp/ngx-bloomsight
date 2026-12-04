import {Inject, inject, Injectable} from '@angular/core';
import {BLOOMSIGHT_CORE} from '../internal/bloomsight-core';
import {BloomsightStarter} from '../internal/bloomsight-starter';
import {BloomsightConfig} from '../type/bloomsight-config';
import {BloomsightEmailEngine} from '../type/bloomsight-email-engine';

/**
 * Mail. Injecting it starts the SDK, once per application, shared with
 * `BloomsightEventService`.
 *
 * During server-side rendering `sendMail` sends nothing and calls neither
 * callback.
 */
@Injectable()
export class BloomsightMailService {

	private readonly starter = inject(BloomsightStarter);

	private readonly core = inject(BLOOMSIGHT_CORE);

	constructor(
		@Inject('bloomsightConfig') private _config: BloomsightConfig
	) {
		this.init();
	}

	/** Start the SDK. The constructor already has; a second start does nothing. */
	public init(): void {
		this.starter.init(this._config);
	}

	/**
	 * Send a mail. Arguments in the 1.x order; the core's own order (engine
	 * first) is applied here.
	 */
	public sendMail(
		engineId: string,
		templateId: string,
		templateOwnerId: string,
		emailMetaData: FormData,
		onSuccess: () => void,
		onError: () => void,
		engineType: BloomsightEmailEngine = 'GMAIL'
	): void {
		if (!this.starter.inBrowser) return;
		this.core.sendEmail(engineType, engineId, templateId, templateOwnerId, emailMetaData, onSuccess, onError);
	}
}
