/**
 * Profile panel: what admins changed for the signed-in user and why. A disabled account or a
 * removal can be appealed while it lasts, and the notice of a removal can be dismissed.
 *
 * @module components/auth/account/NoticesPanel
 * @example
 * ```tsx
 * import { NoticesPanel } from "@components/auth/account/NoticesPanel";
 * <NoticesPanel {...panelProps} />;
 * ```
 */
import React from "react";
import { Button, Typography } from "antd";
import { appealNotice, dismissNotice, listNotices, type Notice } from "../../../requests/AdminLog";
import { attemptAccount } from "./accountErrors";
import { AppealForm } from "./AppealForm";
import { ChangeList } from "./ChangeList";
import { PanelHeader, when, type PanelProps } from "./panel";
import { usePage } from "./usePage";

export const NoticesPanel: React.FC<PanelProps> = () => {
  const notices = usePage(listNotices),
    run = (request: Promise<unknown>) => attemptAccount(request).then(notices.reload),
    dismiss = (id: string) => run(dismissNotice(id)).catch(() => null),
    dismissal = ({ id, dismissable }: Notice) =>
      dismissable
        ? [
            <Button key="dismiss" size="small" onClick={() => dismiss(id)}>
              Dismiss
            </Button>,
          ]
        : [];

  return (
    <>
      <PanelHeader title="Notices">Changes admins made to your login and accounts.</PanelHeader>
      <ChangeList
        page={notices}
        empty="Nothing was changed for you"
        testId="notice"
        actions={dismissal}
      >
        {(notice) => (
          <>
            <Typography.Text strong>{notice.change}</Typography.Text>
            <Typography.Text type="secondary">
              {notice.made_by}, {when(notice.inserted_at)}
            </Typography.Text>
            {notice.reason && <Typography.Text>Reason: {notice.reason}</Typography.Text>}
            <AppealForm
              appeal={notice.appeal}
              appealable={notice.appealable}
              onAppeal={(message) => run(appealNotice(notice.id, message))}
            />
          </>
        )}
      </ChangeList>
    </>
  );
};
