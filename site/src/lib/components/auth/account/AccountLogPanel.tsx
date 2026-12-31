/**
 * Profile panel for account admins: the appeals of people removed from the current account, each
 * to reinstate or decline with a reason, and the log of every change made in it. The log can only
 * be read.
 *
 * @module components/auth/account/AccountLogPanel
 * @example
 * ```tsx
 * import { AccountLogPanel } from "@components/auth/account/AccountLogPanel";
 * <AccountLogPanel {...panelProps} />;
 * ```
 */
import React, { useCallback } from "react";
import { Button, Typography } from "antd";
import { useSelector } from "react-redux";
import {
  decideAppeal,
  listAccountAppeals,
  listAccountLog,
  type AccountAppeal,
  type Decision,
} from "../../../requests/AdminLog";
import { selectCurrentAccount } from "../../../state/User";
import { attemptAccount } from "./accountErrors";
import { ChangeList } from "./ChangeList";
import { PanelHeader, when, type PanelProps } from "./panel";
import { usePage } from "./usePage";
import { useReason } from "./useReason";

const decisions: { decision: Decision; label: string; title: string }[] = [
  { decision: "reinstate", label: "Reinstate", title: "Add this person back?" },
  { decision: "decline", label: "Decline", title: "Decline this appeal?" },
];

export const AccountLogPanel: React.FC<PanelProps> = () => {
  const account = useSelector(selectCurrentAccount),
    id = account?.id as string,
    appeals = usePage(useCallback((page: number) => listAccountAppeals(id, page), [id])),
    log = usePage(useCallback((page: number) => listAccountLog(id, page), [id])),
    { ask, dialog } = useReason(),
    decide = (appeal: AccountAppeal, decision: Decision) => (reason: string) =>
      attemptAccount(decideAppeal(appeal.id, decision, reason))
        .catch(() => null)
        .then(() => Promise.all([appeals.reload(), log.reload()])),
    choices = (appeal: AccountAppeal) =>
      appeal.status === "open"
        ? decisions.map(({ decision, label, title }) => (
            <Button
              key={decision}
              size="small"
              onClick={() => ask({ title, note: appeal.email || "" }, decide(appeal, decision))}
            >
              {label}
            </Button>
          ))
        : [<Typography.Text key="status">{appeal.status}</Typography.Text>];

  return (
    <>
      <PanelHeader title="Log and appeals">
        Changes admins made in {account?.name}, and appeals of people who were removed.
      </PanelHeader>
      <ChangeList
        page={appeals}
        header="Appeals"
        empty="No appeals"
        testId="account-appeal"
        actions={choices}
      >
        {(appeal) => (
          <>
            <Typography.Text strong>{appeal.email}</Typography.Text>
            <Typography.Text>{appeal.message}</Typography.Text>
            <Typography.Text type="secondary">
              {appeal.change} Reason: {appeal.reason}
            </Typography.Text>
          </>
        )}
      </ChangeList>
      <ChangeList page={log} header="Log" empty="No changes yet" testId="log-entry">
        {(entry) => (
          <>
            <Typography.Text strong>{entry.change}</Typography.Text>
            <Typography.Text type="secondary">
              {entry.actor_email}, {when(entry.inserted_at)}
            </Typography.Text>
            {entry.reason && <Typography.Text>Reason: {entry.reason}</Typography.Text>}
          </>
        )}
      </ChangeList>
      {dialog}
    </>
  );
};
