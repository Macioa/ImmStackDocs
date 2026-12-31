/**
 * The accounts API's error codes as sentences, and a helper that shows them.
 *
 * @module components/auth/account/accountErrors
 * @example
 * ```ts
 * import { attemptAccount } from "@components/auth/account/accountErrors";
 * await attemptAccount(renameAccount(id, name));
 * ```
 */
import { message } from "antd";

const sentences: Record<string, string> = {
  cycle: "An account cannot be moved inside itself",
  too_deep: "Accounts cannot be nested that deeply",
  has_children: "Move or delete the sub-accounts first",
  last_account: "You cannot delete your only account",
  already_member: "That person is already a member",
  owner: "The owner always keeps this",
  inherited: "That person is a member through a parent account",
  not_a_member: "That person is not a member of this account",
  nothing_chosen: "Choose at least one tag or group",
  unknown_tag: "One of those tags does not exist",
  unknown_group: "One of those groups does not exist",
  locked: "Every account keeps its admin access",
  member_limit: "This account's plan has no room for more members",
  invalid_invitation: "That invitation has expired or was used already",
  identifier_mismatch: "That invitation is for another email",
  not_an_account_invitation: "That invitation is for registering, and you have a user already",
  reason_required: "Give a reason: this affects someone else",
  reason_too_long: "That reason is too long",
  already_appealed: "Your appeal is waiting for an answer already",
  already_decided: "That appeal was decided already",
  own_appeal: "Someone else has to decide your own appeal",
  outdated: "That was undone already, so there is nothing to appeal",
  not_dismissable: "Only the notice of a removal can be dismissed",
  account_disabled: "That account is disabled",
  invalid_token: "Sign in again to appeal: this page is too old",
  "User not found": "There is no user with that email",
};

export const sentenceOf = (error: string) => sentences[error] || error;

/** Shows the server's error as a sentence and passes the failure on. */
export const attemptAccount = <T>(request: Promise<T>) =>
  request.catch((e: Error) => {
    message.error(sentenceOf(e.message));
    throw e;
  });
