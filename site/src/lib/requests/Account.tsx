/**
 * Requests for the signed-in user's account: email changes, connected OAuth accounts, two-factor
 * security, passwords, sessions and the second step of a password sign-in.
 *
 * @module requests/Account
 * @example
 * ```ts
 * import { getSecurity, listOAuthAccounts } from "@requests/Account";
 * const security = await getSecurity();
 * ```
 */
import type { Dispatch } from "redux";
import { Request, type RequestError } from "./index";
import { api, signedIn, type Invitation } from "./Passkeys";
import type { Account } from "../state/User";

type TwoFactorMethod = "totp" | "email";

type Security = {
  two_factor_enabled: boolean;
  methods: TwoFactorMethod[];
  totp_enabled: boolean;
  email_otp_enabled: boolean;
  email_available: boolean;
  /** The server's require_2fa: email codes count as on and the requirement is locked */
  required_by_server: boolean;
  /** An account the user owns, or one above it, requires two-factor (only while the server does not) */
  required_by_account: boolean;
  /** Emailed codes count as a second factor: off when the server or an account above turns them off */
  email_codes_allowed: boolean;
  /** Two-factor is required but no method the user has is accepted: set up an authenticator */
  setup_required: boolean;
  has_password: boolean;
  recovery_codes_remaining: number;
};

/** A password sign-in that still needs a second factor answers with a challenge instead of a token. verify_email: under require_2fa a new or unverified email is confirmed with an emailed code first. */
type TwoFactorChallenge = {
  challenge: string;
  methods: TwoFactorMethod[];
  verify_email?: boolean;
  /** Two-factor is required and nothing the user has is accepted: scan an authenticator first */
  setup_required?: boolean;
};

type AccountSecuritySettings = {
  require_2fa: boolean;
  allow_email_codes: boolean;
};

/** An account's own security settings, what accounts above it and the server set, and whether the user may change them */
type AccountSecurity = AccountSecuritySettings & {
  id: string;
  inherited: AccountSecuritySettings;
  server: AccountSecuritySettings;
  can_edit: boolean;
};

/** Why a change is made. The server requires it when anyone else is affected, and emails it to them */
type Reason = { reason?: string };

const security = (res: { data: Security }) => res.data;

/** Account security (signed in) */
const getSecurity = (): Promise<Security> => api("users/security").then(security);
const setTwoFactorRequired = (enabled: boolean): Promise<Security> =>
  api("users/security", "PUT", { two_factor_enabled: enabled }).then(security);

const newTotpSecret = (): Promise<{ secret: string; uri: string }> =>
  api("users/security/totp", "POST");
const enableTotp = (secret: string, code: string): Promise<Security> =>
  api("users/security/totp", "PUT", { secret, code }).then(security);
const disableTotp = (): Promise<Security> => api("users/security/totp", "DELETE").then(security);

const sendEmailSetupCode = () => api("users/security/email", "POST");
const enableEmailCodes = (code: string): Promise<Security> =>
  api("users/security/email", "PUT", { code }).then(security);
const disableEmailCodes = (): Promise<Security> =>
  api("users/security/email", "DELETE").then(security);

const changePassword = (attrs: {
  current_password?: string;
  password: string;
  password_confirmation: string;
}) => api("users/password", "PUT", attrs);

const signOutEverywhere = () => api("users/sessions", "DELETE");

/** Signed out */
const passwordSignIn = (
  credentials: { email: string; password: string },
  dispatch: Dispatch,
): Promise<{ two_factor?: TwoFactorChallenge }> =>
  api("users/log_in", "POST", { user: credentials }).then((res) =>
    res.two_factor ? res : signedIn(dispatch)(res),
  );

const sendSignInEmailCode = (challenge: string) =>
  api("users/log_in/two_factor/email", "POST", { challenge });
/** A verified email can still need an authenticator set up: then the answer is a new challenge. */
const signedInOrChallenge =
  (dispatch: Dispatch) => (res: { two_factor?: TwoFactorChallenge; recovery_codes?: string[] }) =>
    res.two_factor ? res : signedIn(dispatch)(res);
const completeTwoFactor = (
  challenge: string,
  method: TwoFactorMethod,
  code: string,
  dispatch: Dispatch,
) =>
  api("users/log_in/two_factor", "POST", { challenge, method, code }).then(
    signedInOrChallenge(dispatch),
  );
const newSignInTotp = (challenge: string): Promise<{ secret: string; uri: string }> =>
  api("users/log_in/two_factor/totp", "POST", { challenge });
const completeTotpSetup = (challenge: string, secret: string, code: string, dispatch: Dispatch) =>
  api("users/log_in/two_factor", "POST", {
    challenge,
    method: "totp_setup",
    secret,
    code,
  }).then(signedIn(dispatch));

/** Account security settings (admins and owners change them) */
const getAccountSecurity = (id: string): Promise<AccountSecurity> =>
  api(`accounts/${id}/security`).then(result);
const updateAccountSecurity = (
  id: string,
  attrs: Partial<AccountSecuritySettings> & Reason,
): Promise<AccountSecurity> => api(`accounts/${id}/security`, "PUT", attrs).then(result);

const requestPasswordReset = (email: string) => api("users/reset_password", "POST", { email });
const resetPassword = (token: string, password: string, password_confirmation: string) =>
  api(`users/reset_password/${token}`, "PUT", {
    password,
    password_confirmation,
  });
/** Email (signed in): "verify" means a code went to the new email (require_2fa); "changed" means it is saved. */
type EmailChange = { status: "changed" | "verify"; email: string };
const requestEmailChange = (email: string): Promise<EmailChange> =>
  api("users/email", "POST", { email });
const confirmEmailChange = (email: string, code: string): Promise<EmailChange> =>
  api("users/email", "PUT", { email, code });

/** OAuth accounts (signed in) */
type OAuthAccount = {
  id: string;
  provider: string;
  provider_email: string | null;
  inserted_at: string;
};
const listOAuthAccounts = (): Promise<OAuthAccount[]> => api("users/oauth").then((res) => res.data);
const unlinkOAuthAccount = (id: string) => api(`users/oauth/${id}`, "DELETE");
/** Passed to the OAuth popup so the provider account links to this user */
const oauthLinkToken = (): Promise<string> =>
  api("users/oauth/link", "POST").then((res) => res.token);

/** OAuth sign-up: choose the account's email before it is created */
const sendOAuthSignupCode = (pending: string, email: string) =>
  api("oauth/signup/code", "POST", { pending, email });
const completeOAuthSignup =
  (pending: string, email: string, code?: string) => (dispatch: Dispatch) =>
    api("oauth/signup", "POST", { pending, email, code }).then(signedIn(dispatch));

/** From the ?confirm=<token> link in the confirmation email */
const confirmAccount = (token: string) => api(`users/confirm/${token}`, "POST");

/** Accounts and their members (signed in) */
type AccountMember = {
  user_id: string;
  email: string;
  role: Account["role"];
  admin: boolean;
  inherited: boolean;
  from_account_id: string | null;
  from_account_name: string | null;
};
const result = (res: { data: any }) => res.data;

const listAccounts = (): Promise<Account[]> => api("accounts").then(result);
const createAccount = (attrs: { name: string; parent_account_id?: string }): Promise<Account> =>
  api("accounts", "POST", attrs).then(result);
const renameAccount = (id: string, name: string, reason?: string): Promise<Account> =>
  api(`accounts/${id}`, "PUT", { name, reason }).then(result);
const moveAccount = (
  id: string,
  parent_account_id: string | null,
  reason?: string,
): Promise<Account> =>
  api(`accounts/${id}/parent`, "PUT", { parent_account_id, reason }).then(result);
const transferAccountOwnership = (id: string, user_id: string, reason: string): Promise<Account> =>
  api(`accounts/${id}/owner`, "PUT", { user_id, reason }).then(result);

const PURGE_NOT_NEEDED = [404, 409];

/**
 * Deletes the app's rows of a deleted account. The server refuses a token signed for an account that is
 * gone, so deleting the current account moves the session first (beforePurge). 404: the app has no tenant
 * entities; 409: the account still exists.
 */
const purgeAccount = (id: string) =>
  Request.API({
    name: "purgeAccount",
    route: `tenancy/${id}`,
    options: { method: "DELETE" },
  }).catch((error: RequestError) => {
    if (!PURGE_NOT_NEEDED.includes(error.status as number)) throw error;
  });
const deleteAccount = (
  id: string,
  {
    reason,
    beforePurge = () => Promise.resolve(),
  }: Reason & { beforePurge?: () => Promise<unknown> } = {},
) =>
  api(`accounts/${id}`, "DELETE", { reason })
    .then(beforePurge)
    .then(() => purgeAccount(id));

const listAccountMembers = (id: string): Promise<AccountMember[]> =>
  api(`accounts/${id}/members`).then(result);
const addAccountMember = (id: string, email: string, reason: string): Promise<AccountMember> =>
  api(`accounts/${id}/members`, "POST", { email, reason }).then(result);
const removeAccountMember = (id: string, user_id: string, reason?: string) =>
  api(`accounts/${id}/members/${user_id}`, "DELETE", { reason });

/** Invitations into an account. Without an email, anyone with the link can join */
const listAccountInvitations = (id: string): Promise<Invitation[]> =>
  api(`accounts/${id}/invitations`).then(result);
const inviteToAccount = (
  id: string,
  { email, reason }: { email?: string; reason: string },
): Promise<Invitation> =>
  api(`accounts/${id}/invitations`, "POST", { ...(email ? { email } : {}), reason }).then(result);
const withdrawAccountInvitation = (id: string, invitation_id: string) =>
  api(`accounts/${id}/invitations/${invitation_id}`, "DELETE");
const joinAccount = (token: string): Promise<Account> =>
  api("accounts/join", "POST", { token }).then(result);

export {
  listAccounts,
  createAccount,
  renameAccount,
  deleteAccount,
  moveAccount,
  transferAccountOwnership,
  listAccountMembers,
  addAccountMember,
  removeAccountMember,
  listAccountInvitations,
  inviteToAccount,
  withdrawAccountInvitation,
  joinAccount,
  completeOAuthSignup,
  confirmEmailChange,
  listOAuthAccounts,
  oauthLinkToken,
  requestEmailChange,
  sendOAuthSignupCode,
  unlinkOAuthAccount,
  confirmAccount,
  getSecurity,
  setTwoFactorRequired,
  newTotpSecret,
  enableTotp,
  disableTotp,
  sendEmailSetupCode,
  enableEmailCodes,
  disableEmailCodes,
  changePassword,
  signOutEverywhere,
  passwordSignIn,
  sendSignInEmailCode,
  completeTwoFactor,
  newSignInTotp,
  completeTotpSetup,
  getAccountSecurity,
  updateAccountSecurity,
  requestPasswordReset,
  resetPassword,
};
export type {
  AccountMember,
  AccountSecurity,
  AccountSecuritySettings,
  EmailChange,
  OAuthAccount,
  Security,
  TwoFactorMethod,
  TwoFactorChallenge,
};
