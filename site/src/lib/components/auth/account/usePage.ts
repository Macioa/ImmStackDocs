/**
 * Loads one page of a list and gives antd's List the pagination to turn it.
 *
 * @module components/auth/account/usePage
 * @example
 * ```tsx
 * const { rows, reload, pagination } = usePage(listNotices);
 * <List dataSource={rows} pagination={pagination} />;
 * ```
 */
import { useCallback, useEffect, useState } from "react";
import { PAGE_SIZE, type Page } from "../../../requests/AdminLog";
import { attemptAccount } from "./accountErrors";

/** list must keep its identity between renders (useCallback), as a new one is loaded again. */
export const usePage = <T>(list: (page: number) => Promise<Page<T>>) => {
  const [current, setCurrent] = useState(1),
    [loaded, setPage] = useState<Page<T>>({ data: [], total: 0 }),
    { data, total } = loaded,
    reload = useCallback(
      () => attemptAccount(list(current)).then(setPage, () => setPage({ data: [], total: 0 })),
      [list, current],
    );

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    rows: data,
    reload,
    pagination: {
      current,
      total,
      pageSize: PAGE_SIZE,
      onChange: setCurrent,
      hideOnSinglePage: true,
      showSizeChanger: false,
      size: "small" as const,
    },
  };
};
