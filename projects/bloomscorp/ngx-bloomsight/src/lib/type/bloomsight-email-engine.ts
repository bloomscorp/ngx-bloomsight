/**
 * Mail delivery engine, selecting the backend endpoint that handles the send.
 *
 * A union of the plain strings. bloomsight.js has accepted them as they are
 * since 0.9.2 (its `EmailEngineType`), so they are passed to `sendEmail`
 * without a cast. 1.6.0 cast through a type it deep-imported from the core's
 * `dist/` folder, which no longer ships.
 */
export type BloomsightEmailEngine = 'GMAIL' | 'CUSTOM_SMTP';
