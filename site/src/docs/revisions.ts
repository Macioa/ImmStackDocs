/**
 * A docs page's created and edited dates, each with the commit it comes from: the label, shown
 * date and commit link, shared by DocPage and the prerendered copy (vite_doc_pages.ts).
 *
 * @module docs/revisions
 * @example
 * ```ts
 * revisionLinks({ created: { date: "2025-04-20", commit: "2deb78c" } });
 * // [{ label: "Created", date: "2025-04-20", text: "Apr 20, 2025", href: "https://github.com/.../commit/2deb78c" }]
 * ```
 */

/** A commit and its day (YYYY-MM-DD). */
export type Revision = { date: string; commit: string };

const COMMIT_URL = "https://github.com/Macioa/ImmStackDocs/commit/";

// UTC both ways, so the day never shifts with the reader's time zone
const dayText = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });

const toLink = (label: string, revision?: Revision) =>
  revision
    ? [{ label, date: revision.date, text: dayText(revision.date), href: `${COMMIT_URL}${revision.commit}` }]
    : [];

export const revisionLinks = ({ created, edited }: { created?: Revision; edited?: Revision } = {}) => [
  ...toLink("Created", created),
  ...toLink("Edited", edited),
];
