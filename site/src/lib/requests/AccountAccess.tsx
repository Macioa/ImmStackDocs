/**
 * Requests for what an account offers its people: access tags and groups, how far each reaches,
 * who holds it, and the account's own groups. The server needs account_admin for all of them, and
 * answers each change with the account's whole access.
 *
 * @module requests/AccountAccess
 * @example
 * ```ts
 * import { addAccess, getAccountAccess } from "@requests/AccountAccess";
 * const access = await addAccess(accountId, { tag_ids: ["reports"], applies_to: "subaccounts" });
 * ```
 */
import { api } from "./Passkeys";

type Person = { user_id: string; email: string };
type AppliesTo = "account" | "subaccounts";
type AccessReach = { applies_to: AppliesTo; members: boolean };

/** A tag or a group the account offers. locked: the account_admin every account keeps */
type AccessOffer = AccessReach & {
  id: string;
  tag_id: string | null;
  group_id: string | null;
  label: string;
  locked: boolean;
  holders: (Person & { expires_at: string | null })[];
};

/** own: made by this account, so its admins may change it */
type AccessGroup = { id: string; label: string; tags: string[]; own: boolean };

type AccountAccess = {
  access: AccessOffer[];
  tags: { name: string; desc: string | null }[];
  groups: AccessGroup[];
  people: Person[];
};

type NewAccess = Partial<AccessReach> & { tag_ids?: string[]; group_ids?: string[] };
/** reason: why it changes; everyone who holds the access is emailed it */
type GroupFields = { label: string; tags: string[]; reason?: string };

const request = (route: string, method?: string, body?: object): Promise<AccountAccess> =>
  api(route, method, body).then((res) => res.data);

const getAccountAccess = (id: string) => request(`accounts/${id}/access`);
const addAccess = (id: string, attrs: NewAccess) => request(`accounts/${id}/access`, "POST", attrs);
const updateAccess = (id: string, reach: Partial<AccessReach>, reason?: string) =>
  request(`account_access/${id}`, "PATCH", { ...reach, reason });
const removeAccess = (id: string, reason?: string) =>
  request(`account_access/${id}`, "DELETE", { reason });
const giveAccess = (id: string, user_id: string, reason?: string) =>
  request(`account_access/${id}/users/${user_id}`, "PUT", { reason });
const takeAccess = (id: string, user_id: string, reason?: string) =>
  request(`account_access/${id}/users/${user_id}`, "DELETE", { reason });
const createAccessGroup = (id: string, group: GroupFields) =>
  request(`accounts/${id}/access_groups`, "POST", group);
const updateAccessGroup = (id: string, group: GroupFields) =>
  request(`account_access_groups/${id}`, "PUT", group);
const deleteAccessGroup = (id: string, reason?: string) =>
  request(`account_access_groups/${id}`, "DELETE", { reason });

export {
  getAccountAccess,
  addAccess,
  updateAccess,
  removeAccess,
  giveAccess,
  takeAccess,
  createAccessGroup,
  updateAccessGroup,
  deleteAccessGroup,
};
export type {
  AccessGroup,
  AccessOffer,
  AccessReach,
  AccountAccess,
  GroupFields,
  NewAccess,
  Person,
};
