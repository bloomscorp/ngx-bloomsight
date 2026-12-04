# ngx-bloomsight

A client side angular library to work with [Footprint](https://footprint.bloomscorp.com)

## Badges

[![ License](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE.md)

## Requirements

| | 1.7.x |
|---|---|
| Angular (`core`, `common`, `router`) | `>=14.2.0 <23.0.0`. For Angular 19 and newer, prefer 2.x |
| `@bloomscorp/bloomsight.js` | `>=0.12.0 <1.0.0` |
| RxJS | 6.5.3 or newer, up to 8 |

## Installation

Install using `npm` by running

```bash
npm install @bloomscorp/ngx-bloomsight@^1.7.0 @bloomscorp/bloomsight.js@^0.12.0
```

Type the configuration with `BloomsightConfig` from this package; there is no
need to import `@bloomscorp/bloomsight.js` in your app.

## Usage/Examples


### Configuration

Use the `app.module.ts` to configure the library.

```ts
import {NgxBloomsightModule} from '@bloomscorp/ngx-bloomsight';

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        AppRoutingModule,
        NgxBloomsightModule.forRoot({
            propertyToken: '65143f755c403e030c222340',
            isDevelopmentMode: true,
            stopAll: false,
            ...
        }),
    ],
    providers: [],
    bootstrap: [AppComponent]
})
export class AppModule { }
```

Below is the table with all the possible options that can be configured.

| Option                 | Type      | Description                                                                                                                                 | Mandatory | Default |
|:-----------------------|:----------|:--------------------------------------------------------------------------------------------------------------------------------------------|:----------|:--------|
| `propertyToken`        | `string`  | [Footprint](https://footprint.bloomscorp.com) property token                                                                                | ✅         | NA      |
| `isDevelopmentMode`    | `boolean` | if `true`, then logs data in the browser console                                                                                            | ✅         | NA      |
| `observePageViaWebAPI` | `boolean` | if `true`, will detect page view event based on web APIs. However, if `false`, `pageViewObserver` should be used to trigger page view event | ❌         | `true`  |
| `stopSimpleEvent`      | `boolean` | stops only simple event tracking                                                                                                            | ❌         | `false` |
| `stopDataEvent`        | `boolean` | stops only data event tracking                                                                                                              | ❌         | `false` |
| `stopPageViewEvent`    | `boolean` | stops only page view event tracking                                                                                                         | ❌         | `false` |
| `stopAll`              | `boolean` | stops all event tracking                                                                                                                    | ❌         | `false` |
| `logOnly`              | `boolean` | tracks event but doesn't save to database. Should be used only when `isDevelopmentMode: true`                                               | ❌         | `false` |


## Page View Event
To tracking website visits for your angular application just initialize `BloomsightEventService` service in  `app.component.ts`.

```ts
import {BloomsightEventService} from '@bloomscorp/ngx-bloomsight';

constructor(public bloomsightService: BloomsightEventService) { }
```

A page view is recorded each time a navigation lands somewhere new, by the URL
the user lands on after redirects, on both targets (`target: 'blooms-ai'` too,
from 1.7.0 with bloomsight.js 0.12.0). Do not call `pageViewObserver()`
yourself; the service already does, and a second call changes nothing.

To record a page view by hand, or under another path or title:

```ts
this.bloomsightService.pageView();
this.bloomsightService.pageView({path: '/checkout/address', title: 'Checkout · address'});
```

### Opting out

```ts
this.bloomsightService.setTrackingEnabled(false);   // the visitor opted out
this.bloomsightService.setTrackingEnabled(true);    // they opted back in
```

### Server-side rendering

Nothing runs on the server: the SDK starts in the browser only, every event
method does nothing during server rendering, and `sendMail` sends nothing and
calls neither callback. The SDK starts once per app, however many of the two
services are injected.

### Simple Event

Use the `resolveSimpleEvent` method to log simple events

```ts
import {BloomsightEventService} from '@bloomscorp/ngx-bloomsight';

constructor(public bloomsightService: BloomsightEventService) { }

this.bloomsightService
    .resolveSimpleEvent('65d735b122354c8ba6a489c2', 'Contact Us CTA button');
```
| Option       | Type     | Description        | Mandatory | Default |
|:-------------|:---------|:-------------------|:----------|:--------|
| `eventToken` | `string` | Id of simple event | ✅         | NA      |
| `label`      | `string` | a label/name for the event for future reference | ❌         | ''      |


### Data Event

Use the `resolveDataEvent` method to log data events

```ts
import {BloomsightEventService} from '@bloomscorp/ngx-bloomsight';

constructor(public bloomsightService: BloomsightEventService) { }

this.bloomsightService.resolveDataEvent(
    '66d735b122355c8ba6a456f8', 
    {
        productId: 120,
        sku: 'PROD021298'
    },
    'Add to Wishlist CTA button'
);
```
| Option       | Type     | Description                              | Mandatory | Default |
|:-------------|:---------|:-----------------------------------------|:----------|:--------|
| `eventToken` | `string` | Id of data event                         | ✅         | NA      |
| `eventData`  | `Object` | additional metadata in key, value format | ✅         | NA      |
| `label`      | `string` | a label/name for the event for future reference | ❌         | ''      |


### Send Email

Use the `sendMail` method to send email

```ts
import {BloomsightMailService} from '@bloomscorp/ngx-bloomsight';

constructor(public bloomsightMailService: BloomsightMailService) { }

this.bloomsightMailService.sendMail(
  '66d735b122355c8ba6a456f8',
  '63d735h822355s6ba6a4556k',
  '61d895h922355b6ba6a4587a',
  formData,
  () => this.sent = true,
  () => this.failed = true,
  'GMAIL'                      // or 'CUSTOM_SMTP'; optional, defaults to 'GMAIL'
)
```

| Option            | Type       | Description                                                                                | Mandatory | Default |
|:------------------|:-----------|:-------------------------------------------------------------------------------------------|:----------|:--------|
| `engineId`        | `string`   | Id of the engine that will be used to send email                                           | ✅         | NA      |
| `templateId`      | `string`   | Id of the email template that will be used as email body                                   | ✅         | NA      |
| `templateOwnerId` | `string`   | Id of the user who has created the template                                                | ✅         | NA      |
| `emailMetaData`   | `FormData` | attachment & variables used in the template & their respective values in key, value format | ✅          | NA      |
| `onSuccess`   | `function` | pass a function to trigger on successfully sending email | ✅         | NA      |
| `onError`   | `function` | pass a function to trigger when an error occurs | ✅          | NA      |
| `engineType`   | `'GMAIL' \| 'CUSTOM_SMTP'` | which endpoint delivers it | ❌          | `'GMAIL'`      |

## License

[MIT](./LICENSE.md)


## Support

Report issues or feature requests [here]()