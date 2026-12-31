/**
 * Profile panel listing the accounts the user can act in as a searchable table, each account right
 * above its own sub-accounts. Work here switches the account the app acts in; Edit, only on accounts
 * the user is an admin of, switches to the account and opens Team, where it is renamed, moved, transferred or deleted.
 *
 * @module components/auth/account/AccountsPanel
 * @example
 * ```tsx
 * import { AccountsPanel } from "@components/auth/account/AccountsPanel";
 * <AccountsPanel {...panelProps} />;
 * ```
 */
import React, { useState } from "react";
import { Button, Input, Switch, Table, Tag } from "antd";
import { useDispatch, useSelector } from "react-redux";
import type { Dispatch } from "redux";
import { switchAccount } from "../../../requests/User";
import {
  descendantIds,
  selectAccounts,
  selectCurrentAccount,
  selectIncludeSubAccounts,
} from "../../../state/User";
import { reloadPage } from "../../../utils/reload";
import { NewAccountModal } from "./NewAccountModal";
import { PanelHeader, type PanelProps } from "./panel";
import "./account.css";

export const AccountsPanel: React.FC<PanelProps> = ({ go }) => {
  const dispatch = useDispatch<Dispatch>(),
    accounts = useSelector(selectAccounts),
    current = useSelector(selectCurrentAccount),
    includeSubAccounts = useSelector(selectIncludeSubAccounts),
    [creating, setCreating] = useState(false),
    [search, setSearch] = useState(""),
    currentId = current?.id as string,
    parentName = (id: string | null | undefined) =>
      accounts.find((account) => account.id === id)?.name || "—",
    shown = accounts.filter(({ name }) =>
      (name || "").toLowerCase().includes(search.toLowerCase()),
    ),
    ancestors = (id: string) =>
      shown.filter((above) => descendantIds(accounts, above.id as string).includes(id)),
    parentOf = (id: string) => ancestors(id).at(-1)?.id ?? null,
    isLast = (id: string) => {
      const index = shown.findIndex((row) => row.id === id),
        parent = parentOf(id);
      return !shown.slice(index + 1).some((row) => parentOf(row.id as string) === parent);
    },
    lines = (id: string) => {
      const chain = [
        ...ancestors(id)
          .slice(1)
          .map(({ id: above }) => above as string),
        id,
      ];
      return chain.map((link, level) => {
        const last = isLast(link);
        switch (true) {
          case level < chain.length - 1:
            return last ? "blank" : "pipe";
          default:
            return last ? "elbow" : "tee";
        }
      });
    },
    choose = (id: string, options?: { includeSubAccounts?: boolean }) =>
      switchAccount(dispatch, id, options).then(reloadPage),
    edit = (id: string) => {
      if (id === currentId) return go("team");
      sessionStorage.setItem("immutable_profile_section", "team");
      choose(id);
    };

  return (
    <>
      <PanelHeader title="Accounts">
        {current ? `You are working in ${current.name}.` : "You have no account yet."}
        {current && (
          <label className="account-sub-switch">
            <Switch
              size="small"
              aria-label="Include sub-accounts"
              checked={includeSubAccounts}
              onChange={(on) => choose(currentId, { includeSubAccounts: on })}
            />
            Include sub-accounts
          </label>
        )}
      </PanelHeader>
      <div className="row-between">
        <Input
          aria-label="Search accounts"
          placeholder="Search accounts"
          allowClear
          className="account-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button onClick={() => setCreating(true)}>+ New account</Button>
      </div>
      <Table
        className="account-table"
        size="small"
        pagination={false}
        scroll={{ y: 320 }}
        dataSource={shown}
        rowKey={({ id }) => id as string}
        rowClassName={({ id }) => (id === currentId ? "account-table-current" : "")}
        columns={[
          {
            title: "Account",
            key: "name",
            onCell: ({ id }) => ({
              className: "account-tree-cell",
              style: {
                "--indent": `${ancestors(id as string).length * 20}px`,
              } as React.CSSProperties,
            }),
            render: (_, { id, name }) => (
              <>
                {ancestors(id as string).length > 0 &&
                  lines(id as string).map((line, level) => (
                    <span
                      key={level}
                      className={`account-tree-line ${line}`}
                      style={{ left: level * 20 }}
                    />
                  ))}
                {id === currentId ? <strong>{name}</strong> : name}
                {id === currentId && <Tag className="account-current-tag">current</Tag>}
              </>
            ),
          },
          {
            title: "Parent",
            key: "parent",
            render: (_, { parent_account_id }) => parentName(parent_account_id),
          },
          {
            title: "Your role",
            key: "role",
            render: (_, { role, admin }) => (admin && role !== "owner" ? `${role}, admin` : role),
          },
          {
            title: "",
            key: "actions",
            align: "right",
            render: (_, { id, admin }) => (
              <span className="account-row-actions">
                {id !== currentId && (
                  <Button size="small" onClick={() => choose(id as string)}>
                    Work here
                  </Button>
                )}
                {admin && (
                  <Button size="small" onClick={() => edit(id as string)}>
                    Edit
                  </Button>
                )}
              </span>
            ),
          },
        ]}
      />
      <NewAccountModal visible={creating} onCancel={() => setCreating(false)} />
    </>
  );
};
