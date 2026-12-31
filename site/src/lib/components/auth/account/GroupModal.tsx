/**
 * Modal that names an account group and picks its tags, for a new group or an edit. An edit asks
 * for a reason, as the people who hold the group are emailed it.
 *
 * @module components/auth/account/GroupModal
 * @example
 * ```tsx
 * import { GroupModal } from "./GroupModal";
 * <GroupModal group={{ label: "", tags: [] }} tags={tags} onSave={save} onCancel={close} />;
 * ```
 */
import React from "react";
import { Form, Input, Modal } from "antd";
import type { AccountAccess, GroupFields } from "../../../requests/AccountAccess";
import { ReasonField } from "./ReasonField";
import { TagSelect } from "./TagSelect";

type Props = {
  group: GroupFields | null;
  editing: boolean;
  held?: boolean;
  tags: AccountAccess["tags"];
  onSave: (group: GroupFields) => Promise<boolean>;
  onCancel: () => void;
};

export const GroupModal: React.FC<Props> = ({
  group,
  editing,
  held = false,
  tags,
  onSave,
  onCancel,
}) => {
  const [form] = Form.useForm<GroupFields>();

  return (
    <Modal
      title={editing ? "Edit group" : "New group"}
      open={!!group}
      okText={editing ? "Save group" : "Create group"}
      onOk={() => form.validateFields().then(onSave)}
      onCancel={onCancel}
      destroyOnHidden
      rootClassName="auth-modal"
    >
      <Form form={form} layout="vertical" initialValues={group || undefined} preserve={false}>
        <Form.Item
          name="label"
          label="Group name"
          rules={[{ required: true, whitespace: true, max: 120 }]}
        >
          <Input />
        </Form.Item>
        <Form.Item name="tags" label="Tags in the group" rules={[{ required: true }]}>
          <TagSelect tags={tags} />
        </Form.Item>
        {editing && <ReasonField needed={held} />}
      </Form>
    </Modal>
  );
};
