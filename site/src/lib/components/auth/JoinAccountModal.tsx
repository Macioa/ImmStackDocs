/**
 * Asks a signed-in user who opened an invitation link whether to join the account it is for.
 *
 * @module components/auth/JoinAccountModal
 * @example
 * ```tsx
 * import { JoinAccountModal } from "@components/auth/JoinAccountModal";
 * <JoinAccountModal token={token} onDone={() => setToken(null)} />;
 * ```
 */
import React from "react";
import { Button, message } from "antd";
import { useDispatch } from "react-redux";
import type { Dispatch } from "redux";
import { joinAccount } from "../../requests/Account";
import { requestCurrentUser } from "../../requests/User";
import { attemptAccount } from "./account/accountErrors";
import { AuthModal } from "./AuthModal";

interface JoinAccountModalProps {
  token: string | null;
  onDone: () => void;
}

export const JoinAccountModal: React.FC<JoinAccountModalProps> = ({ token, onDone }) => {
  const dispatch = useDispatch<Dispatch>(),
    join = () =>
      attemptAccount(joinAccount(token as string))
        .then(({ name }) => void message.success(`You are in ${name} now`))
        .then(() => requestCurrentUser(dispatch))
        .catch(() => null)
        .then(onDone);

  return (
    <AuthModal title="Join the account?" visible={!!token} onCancel={onDone}>
      <p>You opened an invitation. Joining lets its members work with you there.</p>
      <Button type="primary" block onClick={join}>
        Join
      </Button>
    </AuthModal>
  );
};
