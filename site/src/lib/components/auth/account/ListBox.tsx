/**
 * A bordered, always-open, scrolling list with one row per item: click a row to select it, and
 * the buttons under the box act on the selection.
 *
 * @module components/auth/account/ListBox
 * @example
 * ```tsx
 * import { ListBox } from "./ListBox";
 * <ListBox title="Tags" items={[{ key: "reports", label: "reports" }]} selected={key} onSelect={setKey}
 *   buttons={<Button>Add</Button>} />;
 * ```
 */
import React from "react";
import { Typography } from "antd";

export type ListBoxItem = { key: string; label: React.ReactNode; extra?: React.ReactNode };

type Props = {
  title: string;
  items: ListBoxItem[];
  selected?: string | null;
  onSelect?: (key: string) => void;
  empty?: string;
  buttons?: React.ReactNode;
  children?: React.ReactNode;
};

export const ListBox: React.FC<Props> = ({
  title,
  items,
  selected,
  onSelect = () => null,
  empty = "Nothing yet",
  buttons,
  children,
}) => (
  <section className="list-box-column" aria-label={title}>
    <Typography.Title level={5}>{title}</Typography.Title>
    <ul className="list-box" role="listbox" aria-label={title}>
      {items.length === 0 && <li className="list-box-empty">{empty}</li>}
      {items.map(({ key, label, extra }) => (
        <li
          key={key}
          role="option"
          aria-selected={key === selected}
          className={key === selected ? "list-box-row selected" : "list-box-row"}
          onClick={() => onSelect(key)}
        >
          <span className="list-box-label">{label}</span>
          {extra}
        </li>
      ))}
    </ul>
    {children}
    <div className="list-box-buttons">{buttons}</div>
  </section>
);
