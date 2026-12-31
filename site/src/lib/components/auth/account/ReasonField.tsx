/**
 * The form field for why a change is made, which everyone it affects is emailed.
 *
 * @module components/auth/account/ReasonField
 * @example
 * ```tsx
 * import { ReasonField } from "./ReasonField";
 * <Form><ReasonField needed /></Form>;
 * ```
 */
import React from "react";
import { Form, Input } from "antd";

const MAX_REASON = 500;

type Props = { needed: boolean; autoFocus?: boolean };

export const ReasonField: React.FC<Props> = ({ needed, autoFocus = false }) => (
  <Form.Item
    name="reason"
    label={needed ? "Reason" : "Reason (optional)"}
    extra="Sent to everyone this affects."
    rules={[{ required: needed, whitespace: true, message: "Say why" }]}
  >
    <Input.TextArea
      maxLength={MAX_REASON}
      autoSize={{ minRows: 2, maxRows: 6 }}
      autoFocus={autoFocus}
    />
  </Form.Item>
);
