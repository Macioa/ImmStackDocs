/**
 * Every docs page in full, for the build only (vite_doc_pages.ts): the outline from sections.ts
 * with each page's text, figure or frame, plus the module pages from modules_internal.json and
 * modules_project.json (written by scripts/module_docs.mjs), one section per ImmutableStack folder
 * and per generated app. The site never imports this, so none of it ships in a bundle: each page
 * gets its own content written into its HTML, and the module lists become small files under
 * docs-data/ that the menu and footer fetch when opened.
 *
 * @module docs/doc_data
 * @example
 * ```ts
 * import { DOC_PAGES, groupList } from "./src/docs/doc_data.ts";
 * groupList("internal"); // [{ key: "stack-assets", title: "assets", first: "stack-assets-index", count: 1 }, ...]
 * ```
 */
import INTERNAL_MODULES from "./modules_internal.json" with { type: "json" };
import PROJECT_MODULES from "./modules_project.json" with { type: "json" };
import type { Revision } from "./revisions.ts";
import { DOC_SECTIONS, MODULE_GROUPS, type OutlinePage, type Subtitle } from "./sections.ts";

export type DocPage = OutlinePage & {
  /** Meta description; falls back to body. */
  description?: string;
  body?: string;
  /** Path from the site root to a generated HTML file shown in a frame. */
  href?: string;
  /** Path from the site root to a figure shown above the body, with its alt text. */
  image?: { src: string; alt: string };
  /** A written page's component in docs/pages/index.ts, shown in place of body. */
  content?: string;
  subtitle?: Subtitle;
  /** First and latest commit of the page's text; for pages that began as a root .md file, that file's. */
  created?: Revision;
  edited?: Revision;
};

export type DocSection = {
  key: string;
  title: string;
  /** Module sections: the MODULE_GROUPS key of the group they sit in. */
  group?: string;
  pages: DocPage[];
};

/** One module from scripts/module_docs.mjs: its section, page key, name and generated page. */
type ModuleEntry = { section: string; key: string; title: string; href: string };

/** A module group's list entry: a folder or app, its first page and how many modules it has. */
export type GroupEntry = { key: string; title: string; first: string; count: number };

const placeholder = (topic: string) => `${topic}: coming soon. This page is a placeholder.`;

// Each guide page's text beyond its outline entry; a pending page defaults to a placeholder
const GUIDE_CONTENT: Record<string, Partial<DocPage>> = {
  "what-why": { body: placeholder("What it is and why it exists") },
  architecture: {
    image: {
      src: "architecture_evolution.svg",
      alt: "Client - Server, then Clustered, then Cloud, Micro, or Dedicated Queues and APIs",
    },
  },
  stateflow: {
    description:
      "State flow in the ImmutableStack centers around principles of determinism and composability: RESTful API requests, live data over a socket with pub/sub, and Phoenix channels.",
    content: "stateflow",
    subtitle: { before: "(in ", link: { text: "Immutable Stack", href: "https://github.com/macioa/immutablestack" }, after: ")" },
    created: { date: "2025-04-21", commit: "2d19c8efeff64a0a45ef78f4cdf011c832d3fe44" },
    edited: { date: "2026-12-08", commit: "5b8fd91d59b04e239c006615ac1710e4f4f36a4e" },
  },
  determinism: {
    description:
      'The term "deterministic" applies to any process that, when given the exact same conditions, yields the exact same result.',
    content: "determinism",
    subtitle: { before: "(and their relevance in software)" },
    created: { date: "2025-04-11", commit: "45e2cd3f69cd06cf67a61df37754b375f7611bb3" },
    edited: { date: "2025-04-24", commit: "b0a9fc70530e78405c25243878a4ed19faece4e0" },
  },
  codegen: {
    description:
      "Code generation in Immutable Stack combines deterministic flows with agentic coding: a built in MCP, ADE agnostic rulesets, Graphify navigation and a templated genfile entity generator.",
    content: "codegen",
    created: { date: "2026-12-08", commit: "639e75ebbfd12c630cb3e88de895afc82812949d" },
    edited: { date: "2026-12-08", commit: "639e75ebbfd12c630cb3e88de895afc82812949d" },
  },
  filestructure: {
    description:
      "The Immutable Stack is generated with Phoenix's umbrella app generator. Code is divided into three categories in the app folder.",
    content: "filestructure",
    created: { date: "2025-04-17", commit: "252baed55e736e2ddcd02f149722407c3b903f53" },
    edited: { date: "2025-04-24", commit: "d9439ccee86f693621288d1fe3074535601e21ef" },
  },
  "react-liveview": {
    description:
      "React and Phoenix LiveView in the Immutable Stack: generated live data follows LiveView patterns, so one generated stream serves a React UI over SSE and a LiveView page alike.",
    content: "react-liveview",
    subtitle: { before: "(in Immutable Stack)" },
    created: { date: "2026-12-10", commit: "9b47929d53f8a6d5bdc505972eec957a7d5ee9b5" },
    edited: { date: "2026-12-10", commit: "9b47929d53f8a6d5bdc505972eec957a7d5ee9b5" },
  },
  composability: {
    description:
      "Software Composability is the degree to which components of a software can be rearranged without additional process edits.",
    content: "composability",
    subtitle: { before: "(in software)" },
    created: { date: "2025-04-20", commit: "2deb78c0146653c9b757138dffe1d84e58397a85" },
    edited: { date: "2025-04-22", commit: "dde7c2d71cbb5ca91761f076784bb522f782f59b" },
  },
  security: {
    description:
      "Authentication and security in the Immutable Stack: Infisical secrets, service isolation, account security, tag/group access, cookie-only PASETO tokens and the secure vault.",
    content: "security",
    subtitle: { before: "(what the stack generates, and why)" },
    created: { date: "2026-12-10", commit: "f062fa91330f4df7cd36718bf6975c0f66bc36a4" },
    edited: { date: "2026-12-10", commit: "a53512974b9165e5e9d108c6cf972719f16c541e" },
  },
  "multi-repo": {
    description:
      "The Monolithic Multi Repo: immgit runs one git command across an Immutable Stack umbrella whose apps are each their own repository.",
    content: "multi-repo",
    created: { date: "2026-12-16", commit: "eabb321153e5c20d444218209af69dbbc066f318" },
    edited: { date: "2026-12-16", commit: "dd7d58463d8a111f153fa642319fd83c2259764e" },
  },
  "custom-libs": {
    description:
      "These libraries were created for use with ImmutableStack and are included in install and Immutable Stack projects.",
    content: "custom-libs",
    created: { date: "2026-12-18", commit: "afc63bbcb4db6d9676f23e36f5088ed9933237fc" },
    edited: { date: "2026-12-18", commit: "afc63bbcb4db6d9676f23e36f5088ed9933237fc" },
  },
  "getting-started": { body: placeholder("Install and your first project") },
  release: { body: placeholder("immutable -release") },
  internal: { href: "module-docs/internal/index.html" },
  project: { href: "module-docs/project/landing.html" },
};

const guidePage = (page: OutlinePage): DocPage => ({
  ...(page.pending ? { body: placeholder(page.title) } : {}),
  ...page,
  ...GUIDE_CONTENT[page.key],
});

const sectionKey = (prefix: string, title: string) =>
  `${prefix}-${title.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase()}`;

const modulePage = (group: string) => ({ key, title, href }: ModuleEntry): DocPage => ({
  key,
  title,
  href,
  description: `${title}: ${group === "internal" ? "ImmutableStack" : "generated project"} module docs`,
});

// Module entries as sections, one per folder or app, in the order the index lists them
const moduleSections = (entries: ModuleEntry[], { prefix, group }: { prefix: string; group: string }) =>
  [...new Set(entries.map(({ section }) => section))].map(
    (title): DocSection => ({
      key: sectionKey(prefix, title),
      title,
      group,
      pages: entries.filter(({ section }) => section === title).map(modulePage(group)),
    }),
  );

export const ALL_SECTIONS: DocSection[] = [
  ...DOC_SECTIONS.map((section) => ({ ...section, pages: section.pages.map(guidePage) })),
  ...moduleSections(INTERNAL_MODULES, { prefix: "stack", group: "internal" }),
  ...moduleSections(PROJECT_MODULES, { prefix: "project", group: "project" }),
];

export const DOC_PAGES = ALL_SECTIONS.flatMap(({ pages }) => pages);

const MODULE_SECTIONS = ALL_SECTIONS.filter(({ group }) => group);

export const findPage = (key: string) => DOC_PAGES.find((page) => page.key === key);

export const sectionOfPage = (pageKey?: string) =>
  ALL_SECTIONS.find(({ pages }) => pages.some(({ key }) => key === pageKey));

/** A module group's folders or apps, for docs-data/<group>.json. */
export const groupList = (group: string): GroupEntry[] =>
  MODULE_SECTIONS.filter((section) => section.group === group).map(({ key, title, pages }) => ({
    key,
    title,
    first: pages[0].key,
    count: pages.length,
  }));

/** A folder's or app's module pages, for docs-data/<section>.json. */
const sectionList = ({ pages }: DocSection) => pages.map(({ key, title }) => ({ key, title }));

/** The data files the build writes and dev serves: one per module group and per module section. */
export const dataFiles = (): Record<string, unknown> =>
  Object.fromEntries([
    ...Object.keys(MODULE_GROUPS).map((group) => [group, groupList(group)]),
    ...MODULE_SECTIONS.map((section) => [section.key, sectionList(section)]),
  ]);

/** What a page's HTML carries for DocPage (see doc_loader.ts PageData): its content and place. */
export const pageData = (page: DocPage) => {
  const section = sectionOfPage(page.key),
    { pending: _pending, description: _description, ...content } = page;
  return { ...content, section: section?.key, sectionTitle: section?.title, group: section?.group };
};

/**
 * The sections a page's prerendered link index lists: every guide page, and of the module
 * sections only the page's own; the other module sections show their first page, so the index
 * stays short on each of the hundreds of module pages.
 */
export const indexSections = (pageKey?: string): DocSection[] => {
  const own = sectionOfPage(pageKey)?.key;
  return ALL_SECTIONS.map((section) =>
    !section.group || section.key === own ? section : { ...section, pages: section.pages.slice(0, 1) },
  );
};
