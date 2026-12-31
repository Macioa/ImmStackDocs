/**
 * Sign-in modal view that finishes a password sign-in with an authenticator or email code.
 *
 * @module components/auth/login/TwoFactorForm
 * @example
 * ```tsx
 * import { TwoFactorForm } from "./login/TwoFactorForm";
 * <TwoFactorForm pending={pending} onSignedIn={finish} onLocked={showLocked} onBack={back} />;
 * ```
 */
import React, { useState } from "react";
import { Button, Form, Input, Segmented, Typography, message } from "antd";
import { useDispatch } from "react-redux";
import type { Dispatch } from "redux";
import {
  completeTwoFactor,
  sendSignInEmailCode,
  type TwoFactorChallenge,
  type TwoFactorMethod,
} from "../../../requests/Account";
import { showRecoveryCodes } from "../RecoveryCodes";
import type { Locked } from "../../../requests/AdminLog";
import { lockedIn } from "./LockedNotice";
import { TotpSetupForm } from "./TotpSetupForm";

const labels: Record<TwoFactorMethod, string> = {
  totp: "Authenticator app",
  email: "Email code",
};
const prompts: Record<TwoFactorMethod, string> = {
  totp: "Enter the six digit code from your authenticator app.",
  email: "Send a code to your email, then enter it here.",
};

export interface TwoFactorFormProps {
  pending: TwoFactorChallenge;
  onSignedIn: () => void;
  /** Someone who just registered is never locked, so only sign-in passes it */
  onLocked?: (locked: Locked) => void;
  onBack: () => void;
}

/** Second step of a password sign-in for accounts that require two factors. A challenge that needs an authenticator set up first opens TotpSetupForm, also after its email is verified. */
export const TwoFactorForm: React.FC<TwoFactorFormProps> = (props) => {
  const [current, setCurrent] = useState(props.pending);

  return current.setup_required && !current.verify_email ? (
    <TotpSetupForm
      challenge={current.challenge}
      onSignedIn={props.onSignedIn}
      onBack={props.onBack}
    />
  ) : (
    <CodeForm {...props} pending={current} onChallenge={setCurrent} />
  );
};

const CodeForm: React.FC<
  TwoFactorFormProps & { onChallenge: (next: TwoFactorChallenge) => void }
> = ({ pending, onSignedIn, onLocked, onBack, onChallenge }) => {
  const dispatch = useDispatch<Dispatch>(),
    [method, setMethod] = useState<TwoFactorMethod>(pending.methods[0]),
    [loading, setLoading] = useState(false),
    sendCode = () =>
      sendSignInEmailCode(pending.challenge)
        .then(() => message.success("Code sent"))
        .catch((e) => message.error(e.message)),
    verify = ({ code }: { code: string }) => {
      setLoading(true);
      completeTwoFactor(pending.challenge, method, code.trim(), dispatch)
        .then((res: { recovery_codes?: string[]; two_factor?: TwoFactorChallenge }) => {
          showRecoveryCodes(res?.recovery_codes);
          return res?.two_factor ? onChallenge(res.two_factor) : onSignedIn();
        })
        .catch((e) => {
          const locked = lockedIn(e);
          if (locked) return onLocked?.(locked);
          message.error(
            e.message === "invalid_challenge" ? "Sign-in expired, start again" : "Invalid code",
          );
        })
        .finally(() => setLoading(false));
    };

  return (
    <Form layout="vertical" onFinish={verify} autoComplete="off">
      {pending.methods.length > 1 && (
        <Form.Item>
          <Segmented
            block
            value={method}
            onChange={(value) => setMethod(value as TwoFactorMethod)}
            options={pending.methods.map((value) => ({
              value,
              label: labels[value],
            }))}
          />
        </Form.Item>
      )}
      <Typography.Paragraph>
        {pending.verify_email
          ? "Confirm your email to continue. We sent a code to it; enter it below."
          : prompts[method]}
      </Typography.Paragraph>
      {method === "email" && (
        <Form.Item>
          <Button block onClick={sendCode}>
            {pending.verify_email ? "Send another code" : "Send code"}
          </Button>
        </Form.Item>
      )}
      <Form.Item name="code" rules={[{ required: true, message: "Enter your code" }]}>
        <Input size="large" placeholder="123456" inputMode="numeric" maxLength={6} autoFocus />
      </Form.Item>
      <Button type="primary" htmlType="submit" block size="large" loading={loading}>
        Verify
      </Button>
      <Button type="link" block onClick={onBack}>
        Back
      </Button>
    </Form>
  );
};
