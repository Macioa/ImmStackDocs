/**
 * Profile panel: every account the user belongs to as a tree on the left, sub-accounts under their
 * parents, and the members of the account picked there on the right, each saying
 * which account shares them. Buttons to add, invite or remove members, rename, move, transfer or delete
 * only show on an account the user is an admin of. Each asks for a reason, which the people it
 * affects are emailed.
 *
 * @module components/auth/account/TeamPanel
 * @example
 * ```tsx
 * import { TeamPanel } from "@components/auth/account/TeamPanel";
 * <TeamPanel {...panelProps} />;
 * ```
 */
import React, { useCallback, useEffect, useState } from "react";
import { Button, Form, Input, List, Select, Tag } from "antd";
import { useDispatch, useSelector } from "react-redux";
import type { Dispatch } from "redux";
import {
  addAccountMember,
  deleteAccount,
  listAccountMembers,
  moveAccount,
  removeAccountMember,
  renameAccount,
  transferAccountOwnership,
  type AccountMember,
} from "../../../requests/Account";
import { requestCurrentUser, switchAccount } from "../../../requests/User";
import {
  descendantIds,
  selectAccounts,
  selectCurrentAccount,
  selectUserdata,
} from "../../../state/User";
import { reloadPage } from "../../../utils/reload";
import { attemptAccount } from "./accountErrors";
import { AccountInvitations } from "./AccountInvitations";
import { NewAccountModal } from "./NewAccountModal";
import { PanelHeader, type PanelProps } from "./panel";
import { useReason } from "./useReason";

type Action = "rename" | "move" | "transfer" | null;

const TOP_LEVEL = "top-level";

/** Members of the current account, and the changes the user may make. Access makes admins. */
/** How the panel names the signed-in user's role in the account */
const roleLabel = (isOwner: boolean, isAdmin: boolean) => {
  switch (true) {
    case isOwner:
      return "the owner";
    case isAdmin:
      return "an admin";
    default:
      return "a member";
  }
};

export const TeamPanel: React.FC<PanelProps> = () => {
  const dispatch = useDispatch<Dispatch>(),
    me = useSelector(selectUserdata)?.id,
    accounts = useSelector(selectAccounts),
    current = useSelector(selectCurrentAccount),
    [picked, setPicked] = useState<string | null>(null),
    account = accounts.find((a) => a.id === (picked ?? current?.id)),
    id = account?.id as string,
    [members, setMembers] = useState<AccountMember[]>([]),
    [action, setAction] = useState<Action>(null),
    [creating, setCreating] = useState(false),
    [form] = Form.useForm(),
    { ask, dialog } = useReason(),
    isOwner = account?.role === "owner",
    isAdmin = !!account?.admin,
    beneath = descendantIds(accounts, id),
    parents = accounts.filter((a) => a.admin && a.id !== id && !beneath.includes(a.id as string)),
    candidates = members.filter((m) => !m.inherited && m.role !== "owner"),
    affectsOthers = members.some((m) => m.user_id !== me) || beneath.length > 0,
    accountName = (from: string | null) =>
      accounts.find((a) => a.id === from)?.name || "a parent account",
    currentId = current?.id as string,
    branch = accounts,
    depthIn = (accountId: string) =>
      branch.filter((a) => descendantIds(accounts, a.id as string).includes(accountId)).length,
    load = useCallback(
      () => (id ? attemptAccount(listAccountMembers(id)).then(setMembers) : Promise.resolve()),
      [id],
    ),
    ignoreShownError = () => null,
    runThenReload = (request: Promise<unknown>) =>
      attemptAccount(request)
        .then(() => setAction(null))
        .then(() => requestCurrentUser(dispatch))
        .then(load)
        .catch(ignoreShownError),
    add = ({ email }: { email: string }) =>
      ask({ title: `Add ${email}?` }, (reason) =>
        attemptAccount(addAccountMember(id, email, reason))
          .then(() => form.resetFields())
          .then(load)
          .catch(ignoreShownError),
      ),
    remove = (reason: string) =>
      id !== currentId
        ? runThenReload(deleteAccount(id, { reason })).then(() => setPicked(null))
        : attemptAccount(
            deleteAccount(id, {
              reason,
              beforePurge: () =>
                switchAccount(dispatch, accounts.find((a) => a.id !== id)?.id || null),
            }),
          )
            .then(reloadPage)
            .catch(ignoreShownError),
    memberActions = (member: AccountMember) => {
      if (member.inherited || !isAdmin || member.role === "owner") return [];
      return [
        <Button
          key="remove"
          size="small"
          danger
          onClick={() =>
            ask(
              {
                title: `Remove ${member.email}?`,
                needed: member.user_id !== me,
                danger: true,
              },
              (reason) => runThenReload(removeAccountMember(id, member.user_id, reason)),
            )
          }
        >
          Remove
        </Button>,
      ];
    },
    newAccount = (
      <>
        <Button onClick={() => setCreating(true)}>New account</Button>
        <NewAccountModal visible={creating} onCancel={() => setCreating(false)} />
      </>
    );

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  if (!account)
    return (
      <>
        <PanelHeader title="Team">You have no account yet.</PanelHeader>
        {newAccount}
      </>
    );

  return (
    <>
      <PanelHeader title="Team">Your teams. Pick one to see who works in it.</PanelHeader>
      <div className="team-split">
        <ul className="list-box team-tree" role="listbox" aria-label="Accounts">
          {branch.map((a) => (
            <li
              key={a.id}
              role="option"
              aria-selected={a.id === id}
              className={a.id === id ? "list-box-row selected" : "list-box-row"}
              style={{ paddingLeft: 10 + depthIn(a.id as string) * 16 }}
              onClick={() => {
                setAction(null);
                setPicked(a.id as string);
              }}
            >
              <span>{a.name}</span>
              {a.id === currentId && <span className="team-you">current</span>}
            </li>
          ))}
        </ul>
        <div>
          <div className="team-group-name">
            {account.name}
            <span className="team-group-note">you are {roleLabel(isOwner, isAdmin)}</span>
          </div>
          <List
            className="team-members"
            size="small"
            locale={{ emptyText: "No members" }}
            dataSource={members}
            rowKey="user_id"
            renderItem={(member) => (
              <List.Item actions={memberActions(member)}>
                <span className="team-member">
                  {member.email} {member.user_id === me && <span className="team-you">you</span>}
                  {member.role === "owner" && <Tag>owner</Tag>}
                  {member.admin && <Tag>admin</Tag>}
                  {member.inherited && (
                    <Tag className="team-from">
                      from {member.from_account_name || accountName(member.from_account_id)}
                    </Tag>
                  )}
                </span>
              </List.Item>
            )}
          />
          {isAdmin && (
            <>
              <Form form={form} layout="inline" onFinish={add}>
                <Form.Item name="email" rules={[{ required: true, type: "email" }]}>
                  <Input placeholder="Email" aria-label="Member email" />
                </Form.Item>
                <Button type="primary" htmlType="submit">
                  Add member
                </Button>
              </Form>
              <AccountInvitations accountId={id} />
              <div className="account-actions">
                {newAccount}
                <Button onClick={() => setAction("rename")}>Rename</Button>
                <Button onClick={() => setAction("move")}>Move</Button>
                {isOwner && (
                  <>
                    <Button onClick={() => setAction("transfer")}>Transfer ownership</Button>
                    <Button
                      danger
                      onClick={() =>
                        ask(
                          {
                            title: `Delete ${account.name}?`,
                            note: "Its data is deleted for every member.",
                            needed: affectsOthers,
                            danger: true,
                          },
                          remove,
                        )
                      }
                    >
                      Delete account
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
          {!isAdmin && <div className="account-actions">{newAccount}</div>}
          {isAdmin && action === "rename" && (
            <Form
              className="account-actions"
              initialValues={{ name: account.name }}
              onFinish={({ name }) =>
                ask({ title: `Rename to ${name}?`, needed: affectsOthers }, (reason) =>
                  runThenReload(renameAccount(id, name, reason)),
                )
              }
            >
              <Form.Item name="name" rules={[{ required: true, whitespace: true, max: 120 }]}>
                <Input aria-label="Account name" />
              </Form.Item>
              <Button htmlType="submit">Save name</Button>
            </Form>
          )}
          {isAdmin && action === "move" && (
            <Form
              className="account-actions"
              onFinish={({ parent }) =>
                ask(
                  {
                    title: `Move ${account.name}?`,
                    needed: affectsOthers || parent !== TOP_LEVEL,
                  },
                  (reason) =>
                    runThenReload(moveAccount(id, parent === TOP_LEVEL ? null : parent, reason)),
                )
              }
            >
              <Form.Item name="parent" rules={[{ required: true }]}>
                <Select
                  aria-label="New parent"
                  placeholder="New parent"
                  style={{ minWidth: 200 }}
                  options={[
                    { value: TOP_LEVEL, label: "Top level" },
                    ...parents.map((a) => ({ value: a.id as string, label: a.name })),
                  ]}
                />
              </Form.Item>
              <Button htmlType="submit">Move account</Button>
            </Form>
          )}
          {isOwner && action === "transfer" && (
            <Form
              className="account-actions"
              onFinish={({ user_id }) =>
                ask({ title: `Transfer ${account.name}?` }, (reason) =>
                  runThenReload(transferAccountOwnership(id, user_id, reason)),
                )
              }
            >
              <Form.Item name="user_id" rules={[{ required: true }]}>
                <Select
                  aria-label="New owner"
                  placeholder="New owner"
                  style={{ minWidth: 200 }}
                  options={candidates.map((m) => ({
                    value: m.user_id,
                    label: m.email,
                  }))}
                />
              </Form.Item>
              <Button htmlType="submit">Transfer</Button>
            </Form>
          )}
        </div>
      </div>
      {dialog}
    </>
  );
};
