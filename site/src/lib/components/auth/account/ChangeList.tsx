/**
 * A paged list of admin changes: each row shows what happened, and the actions it offers.
 *
 * @module components/auth/account/ChangeList
 * @example
 * ```tsx
 * import { ChangeList } from "./ChangeList";
 * <ChangeList page={usePage(listNotices)} empty="Nothing was changed for you" testId="notice">
 *   {(notice) => notice.change}
 * </ChangeList>;
 * ```
 */
import React from "react";
import { List } from "antd";
import type { usePage } from "./usePage";

type Row = { id: string };

type Props<T extends Row> = {
  page: Pick<ReturnType<typeof usePage<T>>, "rows" | "pagination">;
  empty: string;
  testId: string;
  header?: string;
  actions?: (row: T) => React.ReactNode[];
  children: (row: T) => React.ReactNode;
};

export const ChangeList = <T extends Row>({
  page,
  empty,
  testId,
  header,
  actions,
  children,
}: Props<T>) => (
  <List
    className="admin-changes"
    header={header}
    locale={{ emptyText: empty }}
    dataSource={page.rows}
    rowKey="id"
    pagination={page.pagination}
    renderItem={(row) => (
      <List.Item actions={actions?.(row)} data-testid={testId}>
        <div className="admin-change">{children(row)}</div>
      </List.Item>
    )}
  />
);
