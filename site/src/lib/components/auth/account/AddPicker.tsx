/**
 * An Add button whose dropdown lists what can be added, with its own Add button.
 *
 * @module components/auth/account/AddPicker
 * @example
 * ```tsx
 * import { AddPicker } from "./AddPicker";
 * <AddPicker label="Add tag" options={[{ value: "reports", label: "reports" }]} onAdd={offer} />;
 * ```
 */
import React, { useState } from "react";
import { Button, Popover, Select } from "antd";

type Option = { value: string; label: string };

type Props = {
  label: string;
  options: Option[];
  onAdd: (value: string) => Promise<unknown>;
};

export const AddPicker: React.FC<Props> = ({ label, options, onAdd }) => {
  const [open, setOpen] = useState(false),
    [value, setValue] = useState<string | undefined>(),
    add = () =>
      value &&
      onAdd(value).then(() => {
        setValue(undefined);
        setOpen(false);
      });

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomLeft"
      content={
        <div className="add-picker">
          <Select
            aria-label={label}
            className="add-picker-select"
            placeholder="Choose"
            options={options}
            value={value}
            onChange={setValue}
            showSearch
            optionFilterProp="label"
            getPopupContainer={(node) => node.parentElement || document.body}
          />
          <Button type="primary" disabled={!value} onClick={add}>
            Add
          </Button>
        </div>
      }
    >
      <Button size="small" disabled={options.length === 0}>
        {label}
      </Button>
    </Popover>
  );
};
