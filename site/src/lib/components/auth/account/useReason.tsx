/**
 * Asks for the reason of a change before it is made. Everyone the change affects is emailed the
 * reason, so it is required unless it only affects the person making it.
 *
 * @module components/auth/account/useReason
 * @example
 * ```tsx
 * const { ask, dialog } = useReason();
 * ask({ title: "Remove Ada?" }, (reason) => removeAccountMember(id, ada, reason));
 * return <>{dialog}</>;
 * ```
 */
import { useState } from "react";
import { Form, Modal } from "antd";
import { ReasonField } from "./ReasonField";

type Question = { title: string; note?: string; needed?: boolean; danger?: boolean };
type Change = (reason: string) => unknown;
type Asked = Question & { change: Change };

export const useReason = () => {
  const [asked, setAsked] = useState<Asked | null>(null),
    [form] = Form.useForm<{ reason?: string }>(),
    reason: string = (Form.useWatch("reason", form) || "").trim(),
    close = () => setAsked(null),
    confirm = () => {
      close();
      asked?.change(reason);
    },
    needed = asked?.needed ?? true;

  return {
    ask: (question: Question, change: Change) => {
      form.resetFields();
      setAsked({ ...question, change });
    },
    dialog: (
      <Modal
        title={asked?.title}
        open={!!asked}
        okText="Confirm"
        okButtonProps={{ danger: asked?.danger, disabled: needed && !reason }}
        onOk={confirm}
        onCancel={close}
        destroyOnHidden
        rootClassName="auth-modal"
      >
        {asked?.note && <p>{asked.note}</p>}
        <Form form={form} layout="vertical" preserve={false}>
          <ReasonField needed={needed} autoFocus />
        </Form>
      </Modal>
    ),
  };
};
