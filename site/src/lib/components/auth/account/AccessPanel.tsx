/**
 * Profile panel for account admins, as three list boxes: the tags and the groups the current
 * account offers, each with Add and Remove, and its members, each with the access
 * they hold, edited in a modal with Add and Remove. The selected tag or group shows how far it reaches.
 *
 * A change to access that others hold asks for a reason, which they are emailed.
 *
 * Taking access away can end the admin's own, so the signed-in user is read again afterwards.
 * The modal only lists it for an account admin, and the server checks every request.
 *
 * @module components/auth/account/AccessPanel
 * @example
 * ```tsx
 * import { AccessPanel } from "@components/auth/account/AccessPanel";
 * <AccessPanel {...panelProps} />;
 * ```
 */
import React, { useCallback, useEffect, useState } from "react";
import { Button, Checkbox } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import type { Dispatch } from "redux";
import {
  addAccess,
  createAccessGroup,
  deleteAccessGroup,
  getAccountAccess,
  giveAccess,
  removeAccess,
  takeAccess,
  updateAccess,
  updateAccessGroup,
  type AccessOffer,
  type AccountAccess,
  type GroupFields,
} from "../../../requests/AccountAccess";
import { requestCurrentUser } from "../../../requests/User";
import { selectCurrentAccount, selectUserdata } from "../../../state/User";
import { AddPicker } from "./AddPicker";
import { attemptAccount } from "./accountErrors";
import { GroupModal } from "./GroupModal";
import { ListBox } from "./ListBox";
import { MemberAccess } from "./MemberAccess";
import { PanelHeader, type PanelProps } from "./panel";
import { useReason } from "./useReason";

const NO_ACCESS: AccountAccess = { access: [], tags: [], groups: [], people: [] };

type Reach = { offer?: AccessOffer; onReach: (offer: AccessOffer, reach: object) => unknown };

const ReachChoices: React.FC<Reach> = ({ offer, onReach }) =>
  offer ? (
    <div className="list-box-reach">
      <Checkbox
        checked={offer.applies_to === "subaccounts"}
        onChange={(e) =>
          onReach(offer, { applies_to: e.target.checked ? "subaccounts" : "account" })
        }
      >
        Sub-accounts
      </Checkbox>
      <Checkbox
        checked={offer.members}
        onChange={(e) => onReach(offer, { members: e.target.checked })}
      >
        Members' data
      </Checkbox>
    </div>
  ) : null;

export const AccessPanel: React.FC<PanelProps> = () => {
  const dispatch = useDispatch<Dispatch>(),
    account = useSelector(selectCurrentAccount),
    id = account?.id as string,
    me = useSelector(selectUserdata)?.id,
    { ask, dialog } = useReason(),
    heldByOthers = (offer?: AccessOffer) => !!offer?.holders.some(({ user_id }) => user_id !== me),
    [offered, setAccess] = useState<AccountAccess>(NO_ACCESS),
    [tagPick, setTagPick] = useState<string | null>(null),
    [groupPick, setGroupPick] = useState<string | null>(null),
    [editing, setEditing] = useState<{ id: string | null; fields: GroupFields } | null>(null),
    { access, tags, groups, people } = offered,
    tagOffers = access.filter(({ tag_id }) => tag_id),
    groupOffers = access.filter(({ group_id }) => group_id),
    tagOffer = tagOffers.find((offer) => offer.id === tagPick),
    groupOffer = groupOffers.find((offer) => offer.id === groupPick),
    pickedGroup = groups.find((group) => group.id === groupOffer?.group_id),
    run = useCallback(
      (request: Promise<AccountAccess>) =>
        attemptAccount(request).then(
          (next) => {
            setAccess(next);
            return true;
          },
          () => false,
        ),
      [],
    ),
    runAsMe = (request: Promise<AccountAccess>) =>
      run(request)
        .then((done) => (done ? requestCurrentUser(dispatch) : null))
        .catch(() => null),
    reach = (offer: AccessOffer, change: object) =>
      heldByOthers(offer)
        ? ask({ title: `Change how far ${offer.label} reaches?` }, (reason) =>
            run(updateAccess(offer.id, change, reason)),
          )
        : run(updateAccess(offer.id, change)),
    offerNewGroup = (label: string) => (next: AccountAccess) => {
      const made = next.groups.find((group) => group.own && group.label === label);
      return made ? addAccess(id, { group_ids: [made.id] }) : Promise.resolve(next);
    },
    saveGroup = (fields: GroupFields) =>
      run(
        editing?.id
          ? updateAccessGroup(editing.id, fields)
          : createAccessGroup(id, fields).then(offerNewGroup(fields.label)),
      ).then((saved) => {
        if (saved) setEditing(null);
        return saved;
      }),
    removeTag = (offer: AccessOffer) => (reason: string) =>
      runAsMe(removeAccess(offer.id, reason)).then(() => setTagPick(null)),
    removeGroup = (offer: AccessOffer) => (reason: string) =>
      runAsMe(
        pickedGroup?.own
          ? deleteAccessGroup(offer.group_id as string, reason)
          : removeAccess(offer.id, reason),
      ).then(() => setGroupPick(null)),
    askToRemove = (offer: AccessOffer | undefined, remove: typeof removeTag) =>
      offer &&
      ask(
        {
          title: `Remove ${offer.label}?`,
          note: "Everyone holding it loses it.",
          needed: heldByOthers(offer),
          danger: true,
        },
        remove(offer),
      ),
    editGroup = () =>
      pickedGroup &&
      setEditing({
        id: pickedGroup.id,
        fields: { label: pickedGroup.label, tags: pickedGroup.tags },
      });

  useEffect(() => {
    run(getAccountAccess(id));
  }, [id, run]);

  return (
    <>
      <PanelHeader title="Access">
        Tags and groups {account?.name} offers, and who holds them. Select a tag or group to set how
        far it reaches; select a member and press Edit access to change theirs.
      </PanelHeader>
      <div className="access-editing" aria-label="Account being edited">
        <span className="access-editing-name">Editing {account?.name}</span>
        <span className="team-group-note">
          changes here apply to {account?.name} and, where Sub-accounts is ticked, the accounts
          under it
        </span>
      </div>
      <div className="list-boxes">
        <ListBox
          title="Tags"
          empty="No tags offered"
          selected={tagPick}
          onSelect={setTagPick}
          items={tagOffers.map((offer) => ({
            key: offer.id,
            label: offer.label,
            extra: offer.locked ? <LockOutlined aria-label="Always kept" /> : undefined,
          }))}
          buttons={
            <>
              <AddPicker
                label="Add tag"
                options={tags
                  .filter(({ name }) => !tagOffers.some(({ tag_id }) => tag_id === name))
                  .map(({ name }) => ({ value: name, label: name }))}
                onAdd={(tag) => run(addAccess(id, { tag_ids: [tag] }))}
              />
              <Button
                size="small"
                danger
                disabled={!tagOffer || tagOffer.locked}
                onClick={() => askToRemove(tagOffer, removeTag)}
              >
                Remove tag
              </Button>
            </>
          }
        >
          <ReachChoices offer={tagOffer} onReach={reach} />
        </ListBox>
        <ListBox
          title="Groups"
          empty="No groups offered"
          selected={groupPick}
          onSelect={setGroupPick}
          items={groupOffers.map((offer) => ({
            key: offer.id,
            label: offer.label,
            extra: (
              <span className="list-box-note">
                {groups.find((group) => group.id === offer.group_id)?.tags.join(", ")}
              </span>
            ),
          }))}
          buttons={
            <>
              <Button
                size="small"
                onClick={() => setEditing({ id: null, fields: { label: "", tags: [] } })}
              >
                New group
              </Button>
              <AddPicker
                label="Add group"
                options={groups
                  .filter((group) => !groupOffers.some(({ group_id }) => group_id === group.id))
                  .map((group) => ({ value: group.id, label: group.label }))}
                onAdd={(group) => run(addAccess(id, { group_ids: [group] }))}
              />
              <Button size="small" disabled={!pickedGroup?.own} onClick={editGroup}>
                Edit group
              </Button>
              <Button
                size="small"
                danger
                disabled={!groupOffer}
                onClick={() => askToRemove(groupOffer, removeGroup)}
              >
                Remove group
              </Button>
            </>
          }
        >
          <ReachChoices offer={groupOffer} onReach={reach} />
        </ListBox>
        <MemberAccess
          access={access}
          people={people}
          me={me}
          onGive={(offer, user, reason) => run(giveAccess(offer, user, reason))}
          onTake={(offer, user, reason) => runAsMe(takeAccess(offer, user, reason))}
        />
      </div>
      <GroupModal
        group={editing?.fields || null}
        editing={!!editing?.id}
        held={heldByOthers(groupOffer)}
        tags={tags}
        onSave={saveGroup}
        onCancel={() => setEditing(null)}
      />
      {dialog}
    </>
  );
};
