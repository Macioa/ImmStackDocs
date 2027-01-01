/**
 * Demo-only stand-in for the network: hands the auth and billing screens their canned data, so
 * they open without calling a server. Nothing leaves the page, and actions change nothing: the
 * same samples come back each time. Only which sample user is signed in is remembered.
 *
 * @module demo/mock_api
 * @example
 * ```ts
 * import { mockFetch } from "./mock_api";
 * const res = await mockFetch(new URL("http://localhost:4001/api/users/security"));
 * ```
 */
import {
  ACCOUNT_SECURITY,
  INVITATIONS,
  NEW_INVITATION,
  OAUTH_ACCOUNTS,
  PASSKEYS,
  PERSONAS,
  PLANS,
  PREVIEWS,
  PROVIDERS,
  RECOVERY_CODES,
  SAMPLES,
  SECURITY,
  TOTP,
  type Persona,
} from "./sample_data";

/** Long enough for loading states to show */
const PAUSE_MS = 250;
const SIGNED_IN = "imm-demo-user";

/** The sample user picked in the menu. Passkey and provider sign-ins send no email to tell by */
const picked: { persona: Persona } = { persona: "individual" };

export const choosePersona = (persona: Persona) => {
  picked.persona = persona;
};

/** Kept in the tab, as the app reloads the page when the account changes */
const signedIn = () => sessionStorage.getItem(SIGNED_IN) as Persona | null;

const userOf = (persona: Persona) => {
  const { id, email } = PERSONAS[persona],
    { accounts } = SAMPLES[persona],
    [first] = accounts,
    { inserted_at } = first;
  return {
    data: {
      id,
      email,
      confirmed_at: inserted_at,
      access_tags: [],
      accounts,
      current_account_id: first.id,
      account_scope: "self",
      inserted_at,
      updated_at: inserted_at,
    },
  };
};

const signIn = (persona: Persona) => {
  sessionStorage.setItem(SIGNED_IN, persona);
  return userOf(persona);
};

const signOut = () => {
  sessionStorage.removeItem(SIGNED_IN);
  return { count: 1 };
};

const page = <T>(data: T[]) => ({ data, total: data.length });

/** "METHOD path" -> response body. Anything not listed is an action, answered with "ok" */
const answer = (key: string, body: any) => {
  const sample = SAMPLES[signedIn() ?? picked.persona],
    [, , account = ""] = key.split("/");
  switch (true) {
    case key === "GET api/users/settings":
      return userOf(signedIn() ?? picked.persona);
    case key === "POST api/users/log_in":
    case key === "POST auth/authentication":
    case key === "POST auth/recovery":
      return signIn(picked.persona);
    case key === "POST api/users/register":
    case key === "POST auth/registration" && !body.label:
      return { ...signIn("individual"), recovery_codes: RECOVERY_CODES };
    case key === "DELETE api/users/log_out":
    case key === "DELETE api/users/sessions":
      return signOut();

    case key === "GET api/oauth/providers":
      return { data: PROVIDERS };
    case key === "GET api/users/oauth":
      return { data: OAUTH_ACCOUNTS };
    case key === "POST api/users/oauth/link":
      return { token: "demo-link-token" };
    case key.endsWith("/challenge"):
      return { challenge: "demo" };
    case key === "POST auth/registration":
      return { data: PASSKEYS[0] };
    case key === "GET api/users/passkeys":
      return { data: PASSKEYS };
    case key === "POST api/users/security/totp":
      return TOTP;
    case key.includes(" api/users/security"):
      return { data: SECURITY };
    case key === "GET api/users/recovery_codes":
      return { remaining: SECURITY.recovery_codes_remaining };
    case key === "POST api/users/recovery_codes":
      return { recovery_codes: RECOVERY_CODES };
    case key === "POST api/users/email":
      return { status: "verify", email: body.email };
    case key === "PUT api/users/email":
      return { status: "changed", email: body.email };
    case key === "GET api/invitations":
      return { data: INVITATIONS };

    case key === "GET api/users/notices":
      return page(sample.notices);
    case /notices\/[^/]+\/appeal$/.test(key):
      return { data: { ...sample.appeals[0], message: body.message, status: "open" } };
    case key.endsWith("/appeals"):
      return page(sample.appeals);
    case key.includes(" api/account_appeals/"):
      return { data: sample.appeals[0] };
    case key.endsWith("/admin_logs"):
      return page(sample.log);

    case key === "GET api/accounts":
      return { data: sample.accounts };
    case /^GET .*\/members$/.test(key):
      return { data: sample.members[account] ?? [] };
    case /^GET .*\/invitations$/.test(key):
      return { data: sample.account_invitations[account] ?? [] };
    case /^POST .*invitations$/.test(key):
      return { data: { ...NEW_INVITATION, email: body.email || null } };
    case /accounts\/[^/]+\/security$/.test(key):
      return { data: ACCOUNT_SECURITY };
    case /accounts\/[^/]+\/access/.test(key):
    case key.includes(" api/account_access"):
      return { data: sample.access };
    case /^(POST|PUT) api\/accounts/.test(key):
      return { data: sample.accounts[0] };

    case key === "GET api/payments/providers":
      return { data: ["stripe", "paypal"] };
    case key === "GET api/payments/plans":
      return { data: { subscription_plans: PLANS, purchase_plans: [] } };
    case key === "GET api/payments/disabled_accounts":
      return { data: sample.disabled_accounts };
    case key === "GET api/payments":
      return { data: sample.payments };
    case key === "POST api/payments/subscription/preview":
      return { data: PREVIEWS[body.plan_id] };
    case key === "PUT api/payments/subscription":
      return { data: { subscription: sample.subscription, payment: null } };
    case key.includes(" api/payments/subscription"):
      return { data: sample.subscription };
    default:
      return { status: "ok", data: [] };
  }
};

/** Signed out, the current-user check fails like the real 401, so the page loads signed out */
const refused = (key: string) =>
  !signedIn() && ["GET api/users/settings", "POST api/users/token"].includes(key);

const respond = ({ pathname }: URL, { method = "GET", body }: RequestInit) => {
  const key = `${method} ${pathname.replace(/^\/+/, "")}`;
  return refused(key)
    ? Response.json({ error: "Not signed in" }, { status: 401 })
    : Response.json(answer(key, body ? JSON.parse(String(body)) : {}));
};

/** Stands in for fetch, so the request code around it is the app's own */
export const mockFetch = (url: URL, options: RequestInit = {}): Promise<Response> =>
  new Promise((resolve) => setTimeout(() => resolve(respond(url, options)), PAUSE_MS));

/** Sends the page the message a provider's window would, without opening one */
export const mockOAuth = (provider: string, origin: string, linking: boolean) =>
  setTimeout(
    () =>
      window.dispatchEvent(
        new MessageEvent("message", {
          origin,
          data: linking
            ? { type: "oauth_linked", provider }
            : { type: "oauth_success", userData: signIn(picked.persona) },
        }),
      ),
    PAUSE_MS,
  );
