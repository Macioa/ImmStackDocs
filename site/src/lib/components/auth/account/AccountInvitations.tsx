/**
 * Invites people into an account by email or link, with the reason they see once they join, and lists the invitations nobody has accepted.
 *
 * @module components/auth/account/AccountInvitations
 * @example
 * ```tsx
 * import { AccountInvitations } from "@components/auth/account/AccountInvitations";
 * <AccountInvitations accountId={account.id} />;
 * ```
 */
import React, { useCallback, useEffect, useState } from "react";
import { Button, Form, Input, List, Typography } from "antd";
import {
  inviteToAccount,
  listAccountInvitations,
  withdrawAccountInvitation,
} from "../../../requests/Account";
import { inviteLink, type Invitation } from "../../../requests/Passkeys";
import { attemptAccount } from "./accountErrors";
import { useReason } from "./useReason";

export const AccountInvitations: React.FC<{ accountId: string }> = ({ accountId }) => {
  const [form] = Form.useForm(),
    [pending, setPending] = useState<Invitation[]>([]),
    [link, setLink] = useState(""),
    { ask, dialog } = useReason(),
    load = useCallback(
      () => attemptAccount(listAccountInvitations(accountId)).then(setPending),
      [accountId],
    ),
    ignoreShownError = () => null,
    invite = ({ email }: { email?: string }) =>
      ask({ title: `Invite ${email || "anyone with the link"}?` }, (reason) =>
        attemptAccount(inviteToAccount(accountId, { email, reason }))
          .then(({ token }) => setLink(inviteLink(token as string)))
          .then(() => form.resetFields())
          .then(load)
          .catch(ignoreShownError),
      ),
    withdraw = (id: string) =>
      attemptAccount(withdrawAccountInvitation(accountId, id)).then(load).catch(ignoreShownError);

  useEffect(() => {
    setLink("");
    load().catch(ignoreShownError);
  }, [load]);

  return (
    <div data-testid="account-invitations">
      <Form form={form} layout="inline" onFinish={invite}>
        <Form.Item name="email" rules={[{ type: "email" }]}>
          <Input placeholder="Email, or empty for a link" aria-label="Invite email" />
        </Form.Item>
        <Button htmlType="submit">Invite</Button>
      </Form>
      {link && (
        <Typography.Paragraph copyable data-testid="account-invite-link">
          {link}
        </Typography.Paragraph>
      )}
      {pending.length > 0 && (
        <List
          size="small"
          header="Invited"
          dataSource={pending}
          rowKey="id"
          renderItem={({ id, email }) => (
            <List.Item
              actions={[
                <Button key="withdraw" size="small" onClick={() => withdraw(id)}>
                  Withdraw
                </Button>,
              ]}
            >
              {email || "Anyone with the link"}
            </List.Item>
          )}
        />
      )}
      {dialog}
    </div>
  );
};
