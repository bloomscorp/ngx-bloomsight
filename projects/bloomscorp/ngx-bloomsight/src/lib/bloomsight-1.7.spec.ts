import {Component, PLATFORM_ID, Provider} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {NavigationEnd, Router, Routes} from '@angular/router';
import {RouterTestingModule} from '@angular/router/testing';
import {Subject} from 'rxjs';
import * as bloomsight from '@bloomscorp/bloomsight.js';

import * as api from '../public-api';
import {
	BloomsightConfig,
	BloomsightEmailEngine,
	BloomsightEventService,
	BloomsightMailService,
	BloomsightPageViewOptions,
	NgxBloomsightModule
} from '../public-api';
import {BLOOMSIGHT_CORE, BloomsightCore} from './internal/bloomsight-core';

/**
 * 1.7.0: the 1.x API on bloomsight.js 0.12.0, for Angular 14–18 apps.
 *
 * The core is replaced through BLOOMSIGHT_CORE with spies, so nothing here
 * reaches a server: these tests check what the services ask the core to do.
 */

@Component({template: ''})
class PageComponent {
}

const routes: Routes = [
	{path: 'home', component: PageComponent},
	{path: 'about', component: PageComponent},
	{path: 'old-home', redirectTo: 'home'},
	{path: 'locked', component: PageComponent, canActivate: [() => false]}
];

const config: BloomsightConfig = {propertyToken: '65aff299adae2d98edc72d03', isDevelopmentMode: false};

let core: jasmine.SpyObj<BloomsightCore>;

function setUp(options: {config?: BloomsightConfig; providers?: Provider[]; router?: 'real' | 'reload' | 'none'} = {}): void {
	core = jasmine.createSpyObj<BloomsightCore>('core', [
		'init', 'resolveSimpleEvent', 'resolveDataEvent', 'pageViewObserver', 'pageView', 'setTrackingEnabled', 'sendEmail'
	]);
	const router = options.router ?? 'real';
	TestBed.configureTestingModule({
		declarations: [PageComponent],
		imports: [
			NgxBloomsightModule.forRoot(options.config ?? config),
			...(router === 'none' ? [] : [RouterTestingModule.withRoutes(routes, router === 'reload' ? {onSameUrlNavigation: 'reload'} : {})])
		],
		providers: [{provide: BLOOMSIGHT_CORE, useValue: core}, ...(options.providers ?? [])]
	});
}

function fakeRouter(): {events: Subject<unknown>; provider: Provider} {
	const events = new Subject<unknown>();
	return {events, provider: {provide: Router, useValue: {events}}};
}

const onServer: Provider = {provide: PLATFORM_ID, useValue: 'server'};

describe('the public API (1.7.0)', () => {

	it('exports exactly the 1.x runtime surface', () => {
		// The core seam and the starter stay internal.
		expect(Object.keys(api).sort()).toEqual([
			'BloomsightEventService', 'BloomsightMailService', 'NgxBloomsightComponent', 'NgxBloomsightModule', 'NgxBloomsightService'
		]);
	});

	it('wires the real core by default, from its package root', () => {
		// Read only: nothing is called, so nothing is sent.
		TestBed.configureTestingModule({});
		const real = TestBed.inject(BLOOMSIGHT_CORE);

		expect(real.init).toBe(bloomsight.init);
		expect(real.resolveSimpleEvent).toBe(bloomsight.resolveSimpleEvent);
		expect(real.resolveDataEvent).toBe(bloomsight.resolveDataEvent);
		expect(real.pageViewObserver).toBe(bloomsight.pageViewObserver);
		expect(real.pageView).toBe(bloomsight.pageView);
		expect(real.setTrackingEnabled).toBe(bloomsight.setTrackingEnabled);
		expect(real.sendEmail).toBe(bloomsight.sendEmail);
	});

	it('names the config, page-view and engine types without importing the core', () => {
		const typed: BloomsightConfig = {propertyToken: 't', isDevelopmentMode: false, target: 'blooms-ai'};
		const view: BloomsightPageViewOptions = {path: '/a', title: 'A'};
		const engine: BloomsightEmailEngine = 'CUSTOM_SMTP';

		expect([typed.target, view.path, engine]).toEqual(['blooms-ai', '/a', 'CUSTOM_SMTP']);
	});
});

describe('starting the SDK (1.7.0)', () => {

	it('starts once with the config as given, when the event service is injected', () => {
		setUp();

		TestBed.inject(BloomsightEventService);

		expect(core.init).toHaveBeenCalledOnceWith(config);
		expect(core.init.calls.mostRecent().args[0]).toBe(config);
	});

	it('starts once when both services are injected — 1.6.0 started twice', () => {
		setUp();

		TestBed.inject(BloomsightEventService);
		TestBed.inject(BloomsightMailService);
		TestBed.inject(BloomsightEventService).init();
		TestBed.inject(BloomsightMailService).init();

		expect(core.init).toHaveBeenCalledTimes(1);
	});

	it('starts from the mail service alone, without observing the router', () => {
		const router = fakeRouter();
		setUp({router: 'none', providers: [router.provider]});

		TestBed.inject(BloomsightMailService);

		expect(core.init).toHaveBeenCalledTimes(1);
		expect(router.events.observed).toBeFalse();
	});

	it('does not break the app when the core throws while starting', () => {
		setUp();
		core.init.and.throwError('m.matchMedia is not a function');
		const error = spyOn(console, 'error');

		expect(() => TestBed.inject(BloomsightEventService)).not.toThrow();
		expect(error).toHaveBeenCalledOnceWith('ngx-bloomsight: bloomsight.js failed to initialise:', 'm.matchMedia is not a function');
	});

	it('reports a thrown value that is not an Error as itself', () => {
		setUp();
		core.init.and.callFake(() => {
			throw 'storage is unavailable';
		});
		const error = spyOn(console, 'error');

		TestBed.inject(BloomsightEventService);

		expect(error).toHaveBeenCalledOnceWith('ngx-bloomsight: bloomsight.js failed to initialise:', 'storage is unavailable');
	});
});

describe('page views (1.7.0)', () => {

	it('records one when a navigation completes', async () => {
		setUp();
		TestBed.inject(BloomsightEventService);

		await TestBed.inject(Router).navigateByUrl('/home');

		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});

	it('records one per distinct destination', async () => {
		setUp();
		TestBed.inject(BloomsightEventService);
		const router = TestBed.inject(Router);

		await router.navigateByUrl('/home');
		await router.navigateByUrl('/about');
		await router.navigateByUrl('/home');

		expect(core.pageViewObserver).toHaveBeenCalledTimes(3);
	});

	it('counts the URL landed on, not the one requested', async () => {
		// '/old-home' redirects to '/home': a second NavigationEnd, same page.
		setUp();
		TestBed.inject(BloomsightEventService);
		const router = TestBed.inject(Router);
		const ends: NavigationEnd[] = [];
		router.events.subscribe((e) => e instanceof NavigationEnd && ends.push(e));

		await router.navigateByUrl('/home');
		await router.navigateByUrl('/old-home');

		expect(ends.map((e) => [e.url, e.urlAfterRedirects])).toEqual([['/home', '/home'], ['/old-home', '/home']]);
		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});

	it('does not record the same destination twice in a row', async () => {
		// 'reload' makes the router emit both, so only the library can dedupe.
		setUp({router: 'reload'});
		TestBed.inject(BloomsightEventService);
		const router = TestBed.inject(Router);
		const ends: NavigationEnd[] = [];
		router.events.subscribe((e) => e instanceof NavigationEnd && ends.push(e));

		await router.navigateByUrl('/home');
		await router.navigateByUrl('/home');

		expect(ends.length).toBe(2);
		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});

	it('ignores a navigation a guard cancels', async () => {
		setUp();
		TestBed.inject(BloomsightEventService);

		const landed = await TestBed.inject(Router).navigateByUrl('/locked');

		expect(landed).toBeFalse();
		expect(core.pageViewObserver).not.toHaveBeenCalled();
	});

	it('are recorded on blooms.ai too (bloomsight.js 0.12.0)', async () => {
		setUp({config: {...config, target: 'blooms-ai'}});
		TestBed.inject(BloomsightEventService);

		await TestBed.inject(Router).navigateByUrl('/home');

		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});

	it('are not recorded twice when the app also calls pageViewObserver() — 1.6.0 subscribed again', () => {
		const router = fakeRouter();
		setUp({router: 'none', providers: [router.provider]});
		const events = TestBed.inject(BloomsightEventService);

		events.pageViewObserver();
		events.pageViewObserver();
		router.events.next(new NavigationEnd(1, '/home', '/home'));

		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});

	it('stop when the application is destroyed — 1.6.0 never unsubscribed', () => {
		const router = fakeRouter();
		setUp({router: 'none', providers: [router.provider]});
		TestBed.inject(BloomsightEventService);
		router.events.next(new NavigationEnd(1, '/home', '/home'));
		expect(router.events.observed).toBeTrue();

		TestBed.resetTestingModule();

		expect(router.events.observed).toBeFalse();
		router.events.next(new NavigationEnd(2, '/about', '/about'));
		expect(core.pageViewObserver).toHaveBeenCalledTimes(1);
	});
});

describe('BloomsightEventService (1.7.0)', () => {

	beforeEach(() => setUp());

	it('records a simple event, with the label defaulting to empty', () => {
		const events = TestBed.inject(BloomsightEventService);

		events.resolveSimpleEvent('signup');
		events.resolveSimpleEvent('signup', 'hero');

		expect(core.resolveSimpleEvent.calls.allArgs()).toEqual([['signup', ''], ['signup', 'hero']]);
	});

	it('records a data event with its payload by reference', () => {
		const payload = {plan: 'pro'};

		TestBed.inject(BloomsightEventService).resolveDataEvent('plan', payload, 'pricing');

		expect(core.resolveDataEvent).toHaveBeenCalledOnceWith('plan', payload, 'pricing');
		expect(core.resolveDataEvent.calls.mostRecent().args[1]).toBe(payload);
		TestBed.inject(BloomsightEventService).resolveDataEvent('plan', payload);
		expect(core.resolveDataEvent.calls.mostRecent().args[2]).toBe('');
	});

	it('records a page view by hand, with the options by reference', () => {
		const options: BloomsightPageViewOptions = {path: '/checkout/2', title: 'Checkout'};
		const events = TestBed.inject(BloomsightEventService);

		events.pageView(options);
		events.pageView();

		expect(core.pageView.calls.argsFor(0)[0]).toBe(options);
		expect(core.pageView.calls.argsFor(1)[0]).toBeUndefined();
		expect(core.pageViewObserver).not.toHaveBeenCalled();
	});

	it('hands the tracking switch to the core, as given', () => {
		const events = TestBed.inject(BloomsightEventService);

		events.setTrackingEnabled(false);
		events.setTrackingEnabled(true);

		expect(core.setTrackingEnabled.calls.allArgs()).toEqual([[false], [true]]);
	});
});

describe('BloomsightMailService (1.7.0)', () => {

	beforeEach(() => setUp());

	it("passes every argument in the core's order: engine first (bloomsight.js >= 0.6)", () => {
		const data = new FormData();
		const onSuccess = (): void => undefined;
		const onError = (): void => undefined;

		TestBed.inject(BloomsightMailService).sendMail('engine-1', 'template-2', 'owner-3', data, onSuccess, onError, 'CUSTOM_SMTP');

		const args = core.sendEmail.calls.mostRecent().args;
		expect(args.length).toBe(7);
		expect(args.slice(0, 4)).toEqual(['CUSTOM_SMTP', 'engine-1', 'template-2', 'owner-3']);
		expect(args[4]).toBe(data);
		expect(args[5]).toBe(onSuccess);
		expect(args[6]).toBe(onError);
	});

	it("defaults the engine to 'GMAIL'", () => {
		TestBed.inject(BloomsightMailService).sendMail('e', 't', 'o', new FormData(), () => undefined, () => undefined);

		expect(core.sendEmail.calls.mostRecent().args[0]).toBe('GMAIL');
	});
});

describe('during server-side rendering (1.7.0)', () => {

	it('starts nothing and observes no router', () => {
		const router = fakeRouter();
		setUp({router: 'none', providers: [router.provider, onServer]});

		TestBed.inject(BloomsightEventService);
		TestBed.inject(BloomsightMailService);

		expect(core.init).not.toHaveBeenCalled();
		expect(router.events.observed).toBeFalse();
	});

	it('records nothing, and sends no mail, calling neither callback', () => {
		setUp({providers: [onServer]});
		const events = TestBed.inject(BloomsightEventService);
		const onSuccess = jasmine.createSpy('onSuccess');
		const onError = jasmine.createSpy('onError');

		events.resolveSimpleEvent('signup');
		events.resolveDataEvent('plan', {plan: 'pro'});
		events.pageView({path: '/a'});
		events.setTrackingEnabled(false);
		TestBed.inject(BloomsightMailService).sendMail('e', 't', 'o', new FormData(), onSuccess, onError);

		expect(core.resolveSimpleEvent).not.toHaveBeenCalled();
		expect(core.resolveDataEvent).not.toHaveBeenCalled();
		expect(core.pageView).not.toHaveBeenCalled();
		expect(core.setTrackingEnabled).not.toHaveBeenCalled();
		expect(core.sendEmail).not.toHaveBeenCalled();
		expect(onSuccess).not.toHaveBeenCalled();
		expect(onError).not.toHaveBeenCalled();
	});
});
