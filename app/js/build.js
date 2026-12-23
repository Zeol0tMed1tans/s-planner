/* S-Planner — build stamp.
 *
 * This is the one file that tells a running copy of the app how old it is.
 * On boot the app re-fetches this file (never from cache) and compares the
 * stamp with the one it was loaded with. When they differ, it offers a normal
 * update; accepting it protects local records and reloads the fresh shell.
 *
 * The problem it solves: the service worker that is currently in charge may
 * be the *previous* one, which served our own JS cache-first. That meant a
 * publish only took effect on the second load, and if the user never loaded
 * it a second time, the change looked like it had never happened at all.
 *
 * BUMP THIS whenever the app's behaviour or appearance changes.
 */
window.APP_BUILD = '2026-12-23.143';
window.APP_VERSION = 'V9.2.1';
