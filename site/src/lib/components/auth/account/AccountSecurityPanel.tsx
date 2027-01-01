/**
 * Account modal panel, for admins and owners: the current account's security settings,
 * requiring two-factor and allowing emailed codes. Each covers the account and its
 * sub-accounts, who are emailed the reason; one is locked when the server or an account above
 * already decides it.
 *
 * @module components/auth/account/AccountSecurityPanel
 * @example
 * ```tsx
 * import { AccountSecurityPanel } from "@components/auth/account/AccountSecurityPanel";
 * <AccountSecurityPanel {...panelProps} />;
 * ```
 */
import React, { useEffect, useState } from "react";
import { Space, Switch, Typography } from "antd";
import { useSelector } from "react-redux";
import {
  getAccountSecurity,
  listAccountMembers,
  updateAccountSecurity,
  type AccountMember,
  type AccountSecurity,
  type AccountSecuritySettings,
} from "../../../requests/Account";
import {
  descendantIds,
  selectAccounts,
  selectCurrentAccount,
  selectUserdata,
} from "../../../state/User";
import { attemptAccount } from "./accountErrors";
import { PanelHeader, type PanelProps } from "./panel";
import { useReason } from "./useReason";

type Setting = keyof AccountSecuritySettings;

/** Whether a source above the account (the server, or the accounts above it) already decides a setting: require_2fa when it is on there, allow_email_codes when it is off there. */
const decidedAbove: Record<Setting, (source: AccountSecuritySettings) => boolean> = {
  require_2fa: (source) => source.require_2fa,
  allow_email_codes: (source) => !source.allow_email_codes,
};

/** Who already decides a setting above this account, or null when the account decides. */
const lockedBy = (settings: AccountSecurity, key: Setting) => {
  const decides = decidedAbove[key];
  switch (true) {
    case decides(settings.server):
      return "Set by the server for every account.";
    case decides(settings.inherited):
      return "Set by an account above this one.";
    default:
      return null;
  }
};

const rows: { key: Setting; label: string; help: string }[] = [
  {
    key: "require_2fa",
    label: "Require two-factor",
    help: "Everyone in this account and its sub-accounts signs in with a second factor.",
  },
  {
    key: "allow_email_codes",
    label: "Allow emailed codes",
    help: "Codes sent by email count as a second factor. Off, people use an authenticator app.",
  },
];

const hasOthers = (members: AccountMember[], me?: string | null) =>
  members.some(({ user_id }) => user_id !== me);

export const AccountSecurityPanel: React.FC<PanelProps> = ({ refresh }) => {
  const account = useSelector(selectCurrentAccount),
    id = account?.id,
    me = useSelector(selectUserdata)?.id,
    beneath = descendantIds(useSelector(selectAccounts), id as string),
    [shared, setShared] = useState(true),
    [settings, setSettings] = useState<AccountSecurity | null>(null),
    { ask, dialog } = useReason(),
    ignoreShownError = () => null,
    change = (key: Setting, label: string, value: boolean) =>
      id &&
      ask(
        { title: `Turn ${value ? "on" : "off"}: ${label}?`, needed: shared || beneath.length > 0 },
        (reason) =>
          attemptAccount(updateAccountSecurity(id, { [key]: value, reason }))
            .then(setSettings)
            .then(refresh)
            .catch(ignoreShownError),
      );

  useEffect(() => {
    if (!id) return;
    attemptAccount(getAccountSecurity(id)).then(setSettings, ignoreShownError);
    listAccountMembers(id).then(
      (members) => setShared(hasOthers(members, me)),
      () => setShared(true),
    );
  }, [id, me]);

  return (
    <>
      <PanelHeader title="Security settings">
        Settings for {account?.name || "this account"} and every account below it.
      </PanelHeader>
      {settings && (
        <Space direction="vertical" size="large">
          {rows.map(({ key, label, help }) => {
            const locked = lockedBy(settings, key);
            return (
              <Space key={key} align="start" data-testid={`account-security-${key}`}>
                <Switch
                  aria-label={label}
                  checked={locked ? key === "require_2fa" : settings[key]}
                  disabled={!!locked || !settings.can_edit}
                  onChange={(value) => change(key, label, value)}
                />
                <div>
                  <Typography.Text strong>{label}</Typography.Text>
                  <Typography.Paragraph type="secondary">{locked || help}</Typography.Paragraph>
                </div>
              </Space>
            );
          })}
        </Space>
      )}
      {dialog}
    </>
  );
};
