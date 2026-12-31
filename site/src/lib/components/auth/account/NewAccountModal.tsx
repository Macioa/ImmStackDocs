/**
 * Modal that creates an account, at the top level or beneath one the user administers, and
 * switches to it.
 *
 * @module components/auth/account/NewAccountModal
 * @example
 * ```tsx
 * import { NewAccountModal } from "@components/auth/account/NewAccountModal";
 * <NewAccountModal visible={creating} onCancel={() => setCreating(false)} />;
 * ```
 */
import React from "react";
import { Button, Form, Input, Select } from "antd";
import { useDispatch, useSelector } from "react-redux";
import type { Dispatch } from "redux";
import { createAccount } from "../../../requests/Account";
import { switchAccount } from "../../../requests/User";
import { selectAccounts } from "../../../state/User";
import { reloadPage } from "../../../utils/reload";
import { AuthModal } from "../AuthModal";
import { attemptAccount } from "./accountErrors";

interface NewAccountModalProps {
  visible: boolean;
  onCancel: () => void;
}

export const NewAccountModal: React.FC<NewAccountModalProps> = ({ visible, onCancel }) => {
  const dispatch = useDispatch<Dispatch>(),
    accounts = useSelector(selectAccounts),
    parents = accounts.filter(({ admin }) => admin),
    create = (attrs: { name: string; parent_account_id?: string }) =>
      attemptAccount(createAccount(attrs))
        .then(({ id }) => switchAccount(dispatch, id))
        .then(reloadPage);

  return (
    <AuthModal title="New account" visible={visible} onCancel={onCancel}>
      <Form layout="vertical" onFinish={(attrs) => create(attrs).catch(() => null)}>
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, whitespace: true, max: 120 }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="parent_account_id" label="Parent (optional)">
          <Select
            allowClear
            placeholder="Top level"
            options={parents.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
          />
        </Form.Item>
        <Button type="primary" htmlType="submit" block>
          Create account
        </Button>
      </Form>
    </AuthModal>
  );
};
