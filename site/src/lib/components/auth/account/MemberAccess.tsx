/**
 * The members list box of the Access panel: select a member and press Edit access to open a modal
 * listing the access they hold, each with Remove, and an Add for the access the account offers.
 * Both ask for a reason, unless the member is the signed-in user.
 *
 * @module components/auth/account/MemberAccess
 * @example
 * ```tsx
 * import { MemberAccess } from "./MemberAccess";
 * <MemberAccess access={access} people={people} me={me} onGive={give} onTake={take} />;
 * ```
 */
import React, { useState } from "react";
import { Button, Modal } from "antd";
import type { AccessOffer, Person } from "../../../requests/AccountAccess";
import { AddPicker } from "./AddPicker";
import { ListBox } from "./ListBox";
import { useReason } from "./useReason";

type Props = {
  access: AccessOffer[];
  people: Person[];
  me?: string | null;
  onGive: (offer: string, user: string, reason: string) => unknown;
  onTake: (offer: string, user: string, reason: string) => unknown;
};

const expired = (at: string | null) => !!at && new Date(at) < new Date(),
  day = (at: string) => new Date(at).toLocaleDateString(),
  until = (at: string | null) => {
    switch (true) {
      case !at:
        return "";
      case expired(at):
        return ` (expired ${day(at as string)})`;
      default:
        return ` (until ${day(at as string)})`;
    }
  },
  holding = (offer: AccessOffer, user: string) =>
    offer.holders.find(({ user_id }) => user_id === user);

export const MemberAccess: React.FC<Props> = ({ access, people, me, onGive, onTake }) => {
  const [picked, setPicked] = useState<string | null>(null),
    [editing, setEditing] = useState(false),
    member = people.find(({ user_id }) => user_id === picked),
    user = picked as string,
    { ask, dialog } = useReason(),
    needed = user !== me,
    held = access.filter((offer) => holding(offer, user)),
    givable = access.filter(
      (offer) => !holding(offer, user) || expired(holding(offer, user)?.expires_at ?? null),
    );

  return (
    <div className="list-box-wide">
      <ListBox
        title="Members"
        empty="No members"
        selected={picked}
        onSelect={setPicked}
        items={people.map(({ user_id, email }) => ({
          key: user_id,
          label: email,
          extra: (
            <span className="list-box-note">
              {access
                .filter((offer) => holding(offer, user_id))
                .map(({ label }) => label)
                .join(", ")}
            </span>
          ),
        }))}
        buttons={
          <Button size="small" disabled={!member} onClick={() => setEditing(true)}>
            Edit access
          </Button>
        }
      />
      <Modal
        title={`Access for ${member?.email}`}
        open={editing && !!member}
        onCancel={() => setEditing(false)}
        footer={null}
        rootClassName="auth-modal"
      >
        <ul className="member-access-list" aria-label="Access held">
          {held.length === 0 && <li className="list-box-empty">No access</li>}
          {held.map((offer) => (
            <li key={offer.id}>
              <span>
                {offer.label}
                {until(holding(offer, user)?.expires_at ?? null)}
              </span>
              <Button
                size="small"
                danger
                onClick={() =>
                  ask({ title: `Remove ${offer.label}?`, needed, danger: true }, (reason) =>
                    onTake(offer.id, user, reason),
                  )
                }
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <AddPicker
          label="Add access"
          options={givable.map(({ id, label }) => ({ value: id, label }))}
          onAdd={(offer) =>
            Promise.resolve(
              ask({ title: `Give access to ${member?.email}?`, needed }, (reason) =>
                onGive(offer, user, reason),
              ),
            )
          }
        />
      </Modal>
      {dialog}
    </div>
  );
};
