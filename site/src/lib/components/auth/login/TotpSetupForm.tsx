/**
 * Sign-in modal view for an account that must use two-factor but has no method the app accepts
 * (emailed codes are off): scan a new authenticator secret and sign in with its first code.
 *
 * @module components/auth/login/TotpSetupForm
 * @example
 * ```tsx
 * import { TotpSetupForm } from "./login/TotpSetupForm";
 * <TotpSetupForm challenge={pending.challenge} onSignedIn={finish} onBack={back} />;
 * ```
 */
import React, { useEffect, useState } from "react";
import { Button, Form, Input, QRCode, Typography, message } from "antd";
import { useDispatch } from "react-redux";
import type { Dispatch } from "redux";
import { completeTotpSetup, newSignInTotp } from "../../../requests/Account";

export interface TotpSetupFormProps {
  challenge: string;
  onSignedIn: () => void;
  onBack: () => void;
}

export const TotpSetupForm: React.FC<TotpSetupFormProps> = ({ challenge, onSignedIn, onBack }) => {
  const dispatch = useDispatch<Dispatch>(),
    [totp, setTotp] = useState<{ secret: string; uri: string } | null>(null),
    [loading, setLoading] = useState(false),
    verify = ({ code }: { code: string }) => {
      if (!totp) return;
      setLoading(true);
      completeTotpSetup(challenge, totp.secret, code.trim(), dispatch)
        .then(onSignedIn)
        .catch((e) =>
          message.error(
            e.message === "invalid_challenge" ? "Sign-in expired, start again" : "Invalid code",
          ),
        )
        .finally(() => setLoading(false));
    };

  useEffect(() => {
    newSignInTotp(challenge)
      .then(setTotp)
      .catch((e) => message.error(e.message));
  }, [challenge]);

  return (
    <Form layout="vertical" onFinish={verify} autoComplete="off">
      <Typography.Paragraph>
        Two-factor is required for your account. Scan this code with an authenticator app, then
        enter the six digit code it shows.
      </Typography.Paragraph>
      {totp && (
        <Form.Item>
          <QRCode value={totp.uri} bgColor="#fff" color="#000" />
          <Typography.Text type="secondary" copyable={{ text: totp.secret }}>
            {totp.secret}
          </Typography.Text>
        </Form.Item>
      )}
      <Form.Item name="code" rules={[{ required: true, message: "Enter your code" }]}>
        <Input size="large" placeholder="123456" inputMode="numeric" maxLength={6} autoFocus />
      </Form.Item>
      <Button type="primary" htmlType="submit" block size="large" loading={loading}>
        Turn on and sign in
      </Button>
      <Button type="link" block onClick={onBack}>
        Back
      </Button>
    </Form>
  );
};
