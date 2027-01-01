/**
 * Sign-in modal view for someone whose login is locked: why, and a form to appeal it.
 *
 * @module components/auth/login/LockedNotice
 * @example
 * ```tsx
 * import { LockedNotice, lockedIn } from "./login/LockedNotice";
 * const locked = lockedIn(error);
 * locked && <LockedNotice locked={locked} onBack={back} />;
 * ```
 */
import React, { useState } from "react";
import { Alert, Button } from "antd";
import { appealLock, type Locked } from "../../../requests/AdminLog";
import { attemptAccount } from "../account/accountErrors";
import { AppealForm } from "../account/AppealForm";
import { when } from "../account/panel";

/** What a refused sign-in says about the lock, or null when it failed for something else. */
export const lockedIn = (error: { data?: { locked?: Locked } }): Locked | null =>
  error.data?.locked ?? null;

const PREFIX = "#locked=";

/** The token of the lock a provider's sign-in came back with. The server tells the rest (readLock). */
export const lockTokenIn = (hash: string): string | null =>
  hash.startsWith(PREFIX) ? hash.slice(PREFIX.length) : null;

export const LockedNotice: React.FC<{ locked: Locked; onBack: () => void }> = ({
  locked,
  onBack,
}) => {
  const [appeal, setAppeal] = useState(locked.appeal),
    send = (message: string) => attemptAccount(appealLock(locked.token, message)).then(setAppeal);

  return (
    <div data-testid="locked-notice">
      <Alert
        type="error"
        showIcon
        message={`An admin locked your login on ${when(locked.locked_at)}`}
        description={locked.reason && `Reason: ${locked.reason}`}
      />
      <AppealForm appeal={appeal} onAppeal={send} />
      <Button type="link" block onClick={onBack}>
        Back to sign in
      </Button>
    </div>
  );
};
