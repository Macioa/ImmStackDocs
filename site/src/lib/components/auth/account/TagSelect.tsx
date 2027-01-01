/**
 * Listbox for choosing several account access tags. Form.Item supplies the value and onChange.
 *
 * @module components/auth/account/TagSelect
 * @example
 * ```tsx
 * import { TagSelect } from "./TagSelect";
 * <Form.Item name="tags" label="Tags">
 *   <TagSelect tags={tags} />
 * </Form.Item>;
 * ```
 */
import React from "react";
import { Select, type SelectProps } from "antd";
import type { AccountAccess } from "../../../requests/AccountAccess";

type Props = SelectProps<string[]> & { tags: AccountAccess["tags"] };

export const TagSelect: React.FC<Props> = ({ tags, ...props }) => (
  <Select
    mode="multiple"
    placeholder="Choose tags"
    options={tags.map(({ name, desc }) => ({ value: name, label: name, title: desc || name }))}
    {...props}
  />
);
