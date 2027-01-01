/**
 * Requests for what admins changed about others: the notices the signed-in user got, their appeals,
 * and, for account admins, the account's log and the appeals of people removed from it.
 *
 * @module requests/AdminLog
 * @example
 * ```ts
 * import { appealNotice, listNotices } from "@requests/AdminLog";
 * const { data } = await listNotices();
 * await appealNotice(data[0].id, "Please look again");
 * ```
 */
import { api } from "./Passkeys";

type Page<T> = { data: T[]; total: number };

type AppealStatus = "open" | "reinstated" | "declined" | "closed";

type Appeal = {
  id: string;
  message: string;
  status: AppealStatus;
  decision_reason: string | null;
  decided_at: string | null;
  inserted_at: string;
};

/** made_by names a role, never which admin. appealable: it still stands, so it can be appealed */
type Notice = {
  id: string;
  change: string;
  made_by: string;
  reason: string | null;
  appealable: boolean;
  dismissable: boolean;
  appeal: Appeal | null;
  inserted_at: string;
};

/** Why a sign-in was refused. The token appeals the lock and does nothing else */
type Locked = {
  reason: string | null;
  locked_at: string;
  appeal: Appeal | null;
  token: string;
};

type AccountAppeal = Appeal & {
  user_id: string;
  email: string | null;
  change: string;
  reason: string | null;
};

type LogEntry = {
  id: string;
  action: string;
  change: string;
  actor_email: string;
  actor_role: string;
  target_email: string | null;
  reason: string | null;
  inserted_at: string;
};

type Decision = "reinstate" | "decline";

/** The pages the server answers, counted from 0 there and from 1 in the UI */
const PAGE_SIZE = 10;

const page = <T,>(route: string, number: number): Promise<Page<T>> =>
  api(`${route}?page=${number - 1}`);

const listNotices = (number = 1) => page<Notice>("users/notices", number);
const appealNotice = (id: string, message: string): Promise<Appeal> =>
  api(`users/notices/${id}/appeal`, "POST", { message }).then((res) => res.data);
const dismissNotice = (id: string) => api(`users/notices/${id}/dismiss`, "PUT", {});
const readLock = (token: string): Promise<Locked> =>
  api("users/locked", "POST", { token }).then((res) => res.data);
const appealLock = (token: string, message: string): Promise<Appeal> =>
  api("users/locked/appeal", "POST", { token, message }).then((res) => res.data);

const listAccountLog = (id: string, number = 1) =>
  page<LogEntry>(`accounts/${id}/admin_logs`, number);
const listAccountAppeals = (id: string, number = 1) =>
  page<AccountAppeal>(`accounts/${id}/appeals`, number);
const decideAppeal = (id: string, decision: Decision, reason: string): Promise<AccountAppeal> =>
  api(`account_appeals/${id}`, "PUT", { decision, reason }).then((res) => res.data);

export {
  PAGE_SIZE,
  listNotices,
  appealNotice,
  dismissNotice,
  readLock,
  appealLock,
  listAccountLog,
  listAccountAppeals,
  decideAppeal,
};
export type { AccountAppeal, Appeal, Decision, Locked, LogEntry, Notice, Page };
