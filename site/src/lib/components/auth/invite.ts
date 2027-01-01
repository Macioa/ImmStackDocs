/**
 * The invitation token of a ?invite= link, and registering with it.
 *
 * @module components/auth/invite
 * @example
 * ```ts
 * import { inviteToken, withInvite } from "@components/auth/invite";
 * await withInvite((token) => registerPasskey(email, dispatch, token));
 * ```
 */
export const inviteToken = () => new URLSearchParams(window.location.search).get("invite");

export const clearInvite = () =>
  window.history.replaceState({}, document.title, window.location.pathname);

/**
 * Registering uses the invitation up, so its token leaves the address before the user is signed
 * in, and comes back when the request fails
 */
export const withInvite = <T>(register: (token: string | null) => Promise<T>) => {
  const token = inviteToken(),
    { href } = window.location;
  if (token) clearInvite();
  return register(token).catch((error) => {
    window.history.replaceState({}, document.title, href);
    throw error;
  });
};
