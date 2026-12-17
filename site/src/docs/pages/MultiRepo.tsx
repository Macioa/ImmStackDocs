/**
 * The Monolithic Multi Repo docs page: an intro slot, then a tutorial for immgit, the git utility
 * that runs one command across an umbrella whose apps are each their own repository. Each section
 * has its commands, what to check, and an icon from MultiRepoDiagrams.tsx.
 *
 * @module docs/pages/MultiRepo
 * @example
 * ```tsx
 * <MultiRepo />
 * ```
 */
import type { ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import { FanoutDiagram, MultiRepoIcon } from "./MultiRepoDiagrams";
import { PuzzleLanes } from "./PuzzleLanes";
import "./dataflow.css";
import "./code.css";
import "./multirepo.css";

type Section = { icon: string; title: string; body: ReactNode; check?: ReactNode };

const IMMGIT_REPO = "https://github.com/Macioa/ImmGit";

const IMMUTABLE_STACK = "https://github.com/Macioa/ImmutableStack";

const PHOENIX = "https://www.phoenixframework.org/";

const UMBRELLA = "https://hexdocs.pm/elixir/dependencies-and-umbrella-projects.html#umbrella-projects";

const MONOREPO = "https://en.wikipedia.org/wiki/Monorepo";

const GIT_CLI = "https://git-scm.com/docs";

const SUBMODULES = "https://git-scm.com/book/en/v2/Git-Tools-Submodules";

const REPO_TOOL = "https://gerrit.googlesource.com/git-repo";

const PULL_REQUESTS = "https://docs.github.com/en/pull-requests";

const MCP = "https://modelcontextprotocol.io/";

const WIKI = "https://en.wikipedia.org/wiki/";

const GIT_DOCS = "https://git-scm.com/docs/";

const REACT_COMPONENTS = "https://react.dev/learn/your-first-component";

const GH_REPOS = "https://docs.github.com/en/repositories";

const README =
  "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes";

const ADE = "https://www.warp.dev/articles/what-is-an-agentic-development-environment";

const MULTI_REPO = "https://github.com/joelparkerhenderson/monorepo-vs-polyrepo";

const DX = "https://en.wikipedia.org/wiki/User_experience#Developer_experience";

const BRANCHES ="https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell";

// Internal docs pages sit beside this one, at ../<key>/
const CODEGEN = "../codegen/";

const STATEFLOW = "../stateflow/";

const COMPOSABILITY = "../composability/";

const FILESTRUCTURE = "../filestructure/";

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

const INSTALL = `# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/Macioa/ImmGit/main/install.sh | sh

# Windows (PowerShell)
irm https://raw.githubusercontent.com/Macioa/ImmGit/main/install.ps1 | iex`;

const README_BLOCK = `<!-- immgit:repos -->
## Repositories

Apps in this project:

- [my_proj_lib](https://github.com/my_org/my_proj_lib) (apps/my_proj_lib)
- [my_proj_billing_queue](https://github.com/my_org/my_proj_billing_queue) (apps/my_proj_billing_queue)
<!-- /immgit:repos -->`;

const TOOLS = `immgit pr create          # GitHub CLI
immgit priority           # show the tool order
immgit list               # every command immgit routes
immgit help-tool gh`;

const SECTIONS: Section[] = [
  {
    icon: "os",
    title: "Install immgit",
    body: (
      <>
        <p>
          Repo:{" "}
          <a href={IMMGIT_REPO} target="_blank" rel="noreferrer">
            github.com/Macioa/ImmGit
          </a>
        </p>
        <p>Install the binary for your OS. The installer adds its folder to your PATH; open a new terminal afterwards.</p>
        <CodeBlock lang="shell" code={INSTALL} />
        <CodeBlock lang="shell" code={"immgit version\nimmgit tools-status"} />
      </>
    ),
    check: (
      <>
        <code>tools-status</code> lists git, gh, glab and repo. Missing tools are fine: immgit installs one the first time
        a command needs it.
      </>
    ),
  },
  {
    icon: "remote",
    title: "Tell ImmutableStack where repos live",
    body: (
      <>
        <p>Save the git domain once. Every new project and app gets its repository under it.</p>
        <CodeBlock lang="shell" code="immutable -settings gitDom: github.com/my_org" />
      </>
    ),
    check: (
      <>
        <code>immutable -settings -get gitDom</code> prints <code>github.com/my_org</code>.
      </>
    ),
  },
  {
    icon: "newrepo",
    title: "Create a project",
    body: (
      <>
        <p>
          With <code>gitDom</code> set, init creates the umbrella repo and one private repo per app, and adds each app as a
          submodule.
        </p>
        <CodeBlock lang="shell" code={"immutable -init my_proj\ncd my_proj_umbrella"} />
      </>
    ),
    check: (
      <>
        Your git host has <code>my_proj_umbrella</code> plus one repo per app, and <code>.gitmodules</code> lists every folder
        under <code>apps/</code>.
      </>
    ),
  },
  {
    icon: "route",
    title: "Commit across every app",
    body: (
      <>
        <p>
          Edit files in two apps, then run the usual commands from the umbrella root with <code>immgit</code> in front.
        </p>
        <CodeBlock lang="shell" code={'immgit status\nimmgit add .\nimmgit commit -m "Add todos"'} />
        <p>
          <code>add</code> stages in every submodule, then in the parent. <code>commit</code> commits each changed app with
          the same message, then records the new app commits in the parent.
        </p>
      </>
    ),
    check: (
      <>
        <code>immgit log -1</code> shows <i>Add todos</i> in each app you changed and in the umbrella.
      </>
    ),
  },
  {
    icon: "remote",
    title: "Push",
    body: (
      <>
        <CodeBlock lang="shell" code="immgit push" />
        <p>
          Each app's <code>origin</code> is checked, its upstream is set on first push, and the parent is pushed last, so it
          never points at commits the remotes don't have yet.
        </p>
      </>
    ),
    check: <>Each changed app repo and the umbrella repo show the new commit.</>,
  },
  {
    icon: "newrepo",
    title: "Add an app",
    body: (
      <>
        <p>Add a component the usual way, then commit from the root.</p>
        <CodeBlock
          lang="shell"
          code={'immutable -add_queue billing\nimmgit add .\nimmgit commit -m "Add billing queue"\nimmgit push'}
        />
        <p>
          On commit, a new folder beside the submodules that has a <code>mix.exs</code>, <code>package.json</code>,{" "}
          <code>go.mod</code>, <code>Cargo.toml</code> or <code>pyproject.toml</code> becomes its own repo on{" "}
          <code>main</code> and a submodule. On push, a missing remote is created with <code>gh</code>.
        </p>
      </>
    ),
    check: (
      <>
        A new private repo for the app, and a new entry in <code>.gitmodules</code>.
      </>
    ),
  },
  {
    icon: "readme",
    title: "Check the README links",
    body: (
      <>
        <p>Open the umbrella README and any app README. immgit keeps a block of repo links between markers:</p>
        <CodeBlock lang="markdown" code={README_BLOCK} />
      </>
    ),
    check: <>The parent lists every app; each app links to the parent and its siblings. Edit anything outside the markers.</>,
  },
  {
    icon: "safe",
    title: "Know what immgit won't touch",
    body: (
      <ul>
        <li>
          <b>README.md:</b> only the marker block is updated. A README is created only when the app has none.
        </li>
        <li>
          <b>.gitignore:</b> never written.
        </li>
        <li>
          <b>.gitattributes:</b> a default (LF on every OS) is written only when the app has none.
        </li>
      </ul>
    ),
  },
  {
    icon: "remote",
    title: "Optional: make new repos public",
    body: (
      <>
        <p>Repos are private by default. To create public ones for this project, run in the umbrella:</p>
        <CodeBlock lang="shell" code="immgit config immgit.visibility public" />
      </>
    ),
  },
  {
    icon: "tools",
    title: "Use gh, glab and repo through immgit",
    body: (
      <>
        <p>Commands that aren't git go to the first tool, in priority order, that knows them:</p>
        <CodeBlock lang="shell" code={TOOLS} />
        <p>
          Outside an umbrella (no <code>.gitmodules</code>), immgit behaves exactly like the tool it wraps.
        </p>
      </>
    ),
  },
  {
    icon: "mcp",
    title: "Let agents commit",
    body: (
      <>
        <p>
          With <code>gitDom</code> set, the Immutable MCP <code>git</code> tool runs immgit from the umbrella root, whatever
          folder the agent passes. Ask the agent to commit after each <code>immutable</code> command:
        </p>
        <CodeBlock lang="prompt" code='Commit everything in this project with the message "Add billing", then push.' />
      </>
    ),
  },
  {
    icon: "safe",
    title: "Clean up a test project",
    body: (
      <>
        <p>
          Delete every remote repo the project created (umbrella and apps) on your <code>gitDom</code>:
        </p>
        <CodeBlock lang="shell" code="immutable -delete_repos my_proj" />
        <p>This is permanent. The local folder is left alone.</p>
      </>
    ),
  },
];

const TutorialSection = ({ section, index }: { section: Section; index: number }) => (
  <section className="mr-card">
    <MultiRepoIcon name={section.icon} />
    <h2>
      <span className="mr-num">{index + 1}</span>
      {section.title}
    </h2>
    {section.body}
    {section.check && (
      <div className="mr-check">
        <b>Check:</b> {section.check}
      </div>
    )}
  </section>
);

export const MultiRepo = () => (
  <div className="df-doc">
    <p>
      The <Ext href={IMMUTABLE_STACK}>Immutable Stack</Ext> provides tools for a suite of{" "}
      <Ext href={`${WIKI}Service-oriented_architecture`}>services</Ext> that can run together or{" "}
      <Ext href={`${WIKI}Standalone_program`}>stand-alone</Ext>. Deeply
      integrated with <Ext href={PHOENIX}>Phoenix</Ext>'s <Ext href={UMBRELLA}>umbrella structure</Ext>, it allows a{" "}
      <a href={FILESTRUCTURE}>library of utilities</a> to be shared across multiple services, including{" "}
      <Ext href={`${WIKI}API`}>APIs</Ext>, <Ext href={`${WIKI}Job_queue`}>workers</Ext>, and{" "}
      <Ext href={`${WIKI}Frontend_and_backend`}>front ends</Ext>. <a href={STATEFLOW}>State</a>,{" "}
      <Ext href={REACT_COMPONENTS}>rendering components</Ext>, and{" "}
      <Ext href={`${WIKI}Pipeline_(computing)`}>data pipelines</Ext> can be <a href={COMPOSABILITY}>reused</a> across the{" "}
      <Ext href={`${WIKI}Software_ecosystem`}>ecosystem</Ext>.
    </p>
    <p>
      This naturally brings <Ext href={IMMUTABLE_STACK}>Immutable Stack</Ext> projects into the long-running{" "}
      <Ext href={MONOREPO}>monorepo</Ext> vs. <Ext href={MULTI_REPO}>multi-repo</Ext> debate. As such, the{" "}
      <Ext href={IMMUTABLE_STACK}>Immutable Stack</Ext> provides an <strong>optional</strong>{" "}
      <Ext href={IMMGIT_REPO}>git utility</Ext>, <Ext href={IMMGIT_REPO}>ImmGit</Ext>, that routes between the{" "}
      <Ext href={GIT_CLI}>git CLI</Ext>, <Ext href={SUBMODULES}>git submodules</Ext>, and Google's{" "}
      <Ext href={REPO_TOOL}>Repo tool</Ext> for a seamless <Ext href={MULTI_REPO}>mono-multi</Ext>{" "}
      <Ext href={DX}>developer experience</Ext>. It automates creating <Ext href={GH_REPOS}>repos</Ext> with{" "}
      <Ext href={SUBMODULES}>submodules</Ext>, and a single <Ext href={`${GIT_DOCS}git-pull`}>pull</Ext> or{" "}
      <Ext href={`${GIT_DOCS}git-fetch`}>fetch</Ext> gets the entire{" "}
      <Ext href={`${WIKI}Software_ecosystem`}>ecosystem</Ext>. A single <Ext href={BRANCHES}>branch</Ext> or{" "}
      <Ext href={`${GIT_DOCS}git-commit`}>commit</Ext> from the <Ext href={`${WIKI}Root_directory`}>project root</Ext> is
      routed to the appropriate <Ext href={SUBMODULES}>submodule repository</Ext>, so{" "}
      <Ext href={GIT_CLI}>git</Ext> works like a <Ext href={MONOREPO}>monorepo</Ext>, with the same{" "}
      <Ext href={GIT_CLI}>git commands</Ext>, but within a larger{" "}
      <Ext href={`${WIKI}Software_ecosystem`}>ecosystem</Ext>. This creates isolated, focused{" "}
      <Ext href={PULL_REQUESTS}>pull requests</Ext>. It even creates and maintains navigation links in the{" "}
      <Ext href={README}>README</Ext> as new <Ext href={`${WIKI}Component-based_software_engineering`}>subcomponents</Ext>{" "}
      are added.
    </p>
    <p>
      This <Ext href={IMMGIT_REPO}>utility</Ext> is, of course, optional. Ignoring it lets{" "}
      <Ext href={IMMUTABLE_STACK}>Immutable Stack</Ext> <Ext href={GH_REPOS}>repositories</Ext> function as a normal{" "}
      <Ext href={`${WIKI}Monolithic_application`}>monolith</Ext>. It's also integrated with the{" "}
      <a href={CODEGEN}>Immutable Stack</a> <Ext href={MCP}>MCP</Ext>, so using it is as easy as telling your{" "}
      <Ext href={ADE}>ADE</Ext> to use it.
    </p>

    <section className="mr-card">
      <h2 className="mr-centered">The Umbrella Mono-Multi Repo</h2>
      <FanoutDiagram />
    </section>

    <section className="mr-card">
      <h2 className="mr-centered">One commit, One push, routed to the right place</h2>
      <PuzzleLanes />
    </section>

    <section className="mr-card mr-prereq">
      <h2>Before you start</h2>
      <ul>
        <li>
          ImmutableStack installed (<code>immutable -install</code>)
        </li>
        <li>
          A GitHub account and the GitHub CLI signed in: <code>gh auth login</code>
        </li>
        <li>
          A user or org to hold the repos, e.g. <code>github.com/my_org</code>
        </li>
      </ul>
    </section>

    {SECTIONS.map((section, index) => (
      <TutorialSection key={section.title} section={section} index={index} />
    ))}
  </div>
);
