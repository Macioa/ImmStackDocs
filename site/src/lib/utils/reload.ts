/**
 * Reloads the page after the current account changes: it clears the previous account's rows from
 * the store and reconnects the sockets.
 *
 * @module utils/reload
 * @example
 * ```ts
 * import { reloadPage } from "@utils/reload";
 * reloadPage();
 * ```
 */
export const reloadPage = () => window.location.reload();
