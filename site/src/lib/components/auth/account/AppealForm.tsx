/**
 * Where an appeal stands, and the form to make one: for a notice in the profile, or for a lock
 * at sign-in.
 *
 * @module components/auth/account/AppealForm
 * @example
 * ```tsx
 * import { AppealForm } from "./AppealForm";
 * <AppealForm appeal={notice.appeal} onAppeal={(message) => appealNotice(notice.id, message)} />;
 * ```
 */
import React from "react";
import { Alert, Button, Form, Input } from "antd";
import type { Appeal } from "../../../requests/AdminLog";

const MAX_MESSAGE = 2000;

const standing: Record<Appeal["status"], { title: string; type: "info" | "success" | "warning" }> =
  {
    open: { title: "Your appeal is waiting for an admin", type: "info" },
    reinstated: { title: "Your appeal was granted", type: "success" },
    declined: { title: "Your appeal was declined", type: "warning" },
    closed: { title: "Your appeal was closed: the account is gone", type: "info" },
  };

type Props = {
  appeal: Appeal | null;
  appealable?: boolean;
  onAppeal: (message: string) => Promise<unknown>;
};

/** A declined appeal can be made again, so its answer stays above the form. */
export const AppealForm: React.FC<Props> = ({ appeal, appealable = true, onAppeal }) => {
  const [form] = Form.useForm<{ message: string }>(),
    send = ({ message }: { message: string }) =>
      onAppeal(message).then(
        () => form.resetFields(),
        () => null,
      );

  return (
    <>
      {appeal && (
        <Alert
          type={standing[appeal.status].type}
          message={standing[appeal.status].title}
          description={appeal.decision_reason || appeal.message}
          showIcon
        />
      )}
      {appealable && appeal?.status !== "open" && (
        <Form form={form} layout="vertical" onFinish={send} className="appeal-form">
          <Form.Item
            name="message"
            label="Appeal"
            rules={[{ required: true, whitespace: true, message: "Say why this should be undone" }]}
          >
            <Input.TextArea maxLength={MAX_MESSAGE} autoSize={{ minRows: 2, maxRows: 8 }} />
          </Form.Item>
          <Button htmlType="submit">Send appeal</Button>
        </Form>
      )}
    </>
  );
};
