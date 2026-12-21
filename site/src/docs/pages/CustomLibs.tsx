/**
 * The Custom Libs docs page: the libraries made for ImmutableStack, each with its repo, registry,
 * language, a one sentence description and a stoplight for use outside ImmutableStack.
 *
 * @module docs/pages/CustomLibs
 * @example
 * ```tsx
 * <CustomLibs />
 * ```
 */
import "./dataflow.css";
import "./custom_libs.css";

type Light = "green" | "yellow" | "red";

type Lib = { name: string; repo: string; registry: string; lang: string; about: string; use: string; light: Light; note: string };

const GH = "https://github.com/Macioa/";

const LIBS: Lib[] = [
  {
    name: "imm_queue",
    use: "Allows migratory queueing systems.",
    repo: `${GH}imm_queue`,
    registry: "Hex",
    lang: "Elixir",
    about: "One config for queues, pub-sub, and logstreams that moves from on-server queues to dedicated or cloud queues with no code migration.",
    light: "green",
    note: "Yes",
  },
  {
    name: "imm_dep_manager",
    use: "Dependency and code shaking for minimal compiled output.",
    repo: `${GH}imm_dep_manager`,
    registry: "Hex",
    lang: "Elixir",
    about: "Fetches only the dependencies your imm_queue config actually uses.",
    light: "yellow",
    note: "Needs imm_queue",
  },
  {
    name: "imm_release_manager",
    use: "Creates unified, detachable, or composite releases for umbrella children.",
    repo: `${GH}imm_release_manager`,
    registry: "Hex",
    lang: "Elixir",
    about: "Runs every component of an umbrella on one server, or releases any one alone with only the code and packages it uses.",
    light: "yellow",
    note: "Umbrella apps",
  },
  {
    name: "imm_embed",
    use: "Simplified typing, migrations, and Ecto queries for vectorized fields.",
    repo: `${GH}imm_embed`,
    registry: "Hex",
    lang: "Elixir",
    about: "Embedded text columns for Ecto and PostgreSQL with semantic, hybrid, and two-stage search.",
    light: "green",
    note: "Yes",
  },
  {
    name: "imm_ql",
    use: "Gives an app a GraphQL API by listing table and field names.",
    repo: `${GH}imm_ql`,
    registry: "Hex",
    lang: "Elixir",
    about: "Auto-GraphQL for Ecto with whitelist/blacklist control. Works with any auth system and any Elixir server, inside an app or detached.",
    light: "green",
    note: "Yes",
  },
  {
    name: "imm_spec_n_swag",
    use: "Typed OpenAPI specs and Swagger UI from controller code, with @auth access declarations.",
    repo: `${GH}imm_spec_n_swag`,
    registry: "GitHub",
    lang: "Elixir",
    about: "mix swagger.update writes each Phoenix app's spec from its typespecs, request params, and @auth, then serves it in Swagger UI. The imm_* presets add ImmutableStack's error body, access tags, and headers.",
    light: "green",
    note: "Phoenix apps",
  },
  {
    name: "ImmGit",
    use: "Easy git management of multi-repo umbrella projects. Keeps umbrella and app repo READMEs linked.",
    repo: `${GH}ImmGit`,
    registry: "GitHub Releases",
    lang: "Go",
    about: "A Git, GitHub CLI, GitLab CLI, and Repo wrapper built for umbrella projects: commands at the top level are routed to every app's submodule.",
    light: "yellow",
    note: "Umbrella apps",
  },
  {
    name: "mincurrypipe",
    use: "Composable TypeScript through pipelined functions. Curry with type safety.",
    repo: `${GH}MinCurryPipe`,
    registry: "npm",
    lang: "TypeScript",
    about: "Pipelines that pass each result to the next function, with curried steps, per-step hooks, and fault-safe runs. Designed for front-end use. It can be used with Node, but it has memory implications that should be considered.",
    light: "green",
    note: "Yes",
  },
  {
    name: "ts-neverfalse",
    use: "Type-level checks that fail the build with every error collected.",
    repo: `${GH}ts-neverfalse`,
    registry: "npm",
    lang: "TypeScript",
    about: "Built for mincurrypipe: automated error coalescing and aggregation to simplify advanced type evaluations.",
    light: "green",
    note: "Yes",
  },
  {
    name: "imm_stack_install",
    use: "Installs ImmutableStack, its dependencies, internal tools, and dev tools through a CLI or a web-based GUI.",
    repo: `${GH}imm_stack_install`,
    registry: "GitHub Releases",
    lang: "Go",
    about: "Go port and installer for the Immutable Stack: one small binary that downloads the toolchain and bundle with progress.",
    light: "red",
    note: "ImmutableStack only",
  },
];

// Each registry's page for a lib: Hex and npm by package name, GitHub Releases on the repo
const registryUrl = ({ name, repo, registry }: Lib) => {
  switch (registry) {
    case "Hex":
      return `https://hex.pm/packages/${name}`;
    case "npm":
      return `https://www.npmjs.com/package/${name}`;
    default:
      return `${repo}/releases`;
  }
};

// Small language marks, drawn here so no image files load; each keeps its language's colour
const LangIcon = ({ lang }: { lang: string }) => {
  switch (lang) {
    case "Elixir":
      return (
        <svg className="cl-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#6e4a7e" d="M12 2c3 4 7 9 7 13.5A7 7 0 0 1 5 15.5C5 11 9 6 12 2z" />
          <path fill="#b29cc9" d="M10.5 8c-1.6 2.6-2.6 5-2.6 7a4 4 0 0 0 3 3.9c-1.4-2.2-1.4-6.4-.4-10.9z" />
        </svg>
      );
    case "Go":
      return (
        <svg className="cl-icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#00add8" />
          <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="800" fontStyle="italic" fill="#fff" fontFamily="sans-serif">GO</text>
        </svg>
      );
    default:
      return (
        <svg className="cl-icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#3178c6" />
          <text x="20" y="20" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#fff" fontFamily="sans-serif">TS</text>
        </svg>
      );
  }
};

const LIGHTS: Light[] = ["red", "yellow", "green"];

const Stoplight = ({ light, note }: { light: Light; note: string }) => (
  <span className="cl-stop" aria-label={`${light}: ${note}`}>
    <span className="cl-lamps" aria-hidden="true">
      {LIGHTS.map((l) => (
        <span key={l} className={`cl-lamp cl-${l}${l === light ? " cl-on" : ""}`} />
      ))}
    </span>
    <span className={`cl-note cl-${light}`}>{note}</span>
  </span>
);

const Row = (lib: Lib) => {
  const { name, repo, registry, lang, about, use, light, note } = lib;
  return (
  <tr>
    <td>
      <a className="cl-name" href={repo} target="_blank" rel="noreferrer">
        {name}
      </a>
    </td>
    <td>
      <a className="cl-registry" href={registryUrl(lib)} target="_blank" rel="noreferrer">
        {registry}
      </a>
    </td>
    <td>
      <span className="cl-lang">
            <LangIcon lang={lang} />
            {lang}
          </span>
    </td>
    <td>
      {about}
      <span className="cl-use">
        <strong>Use:</strong> {use}
      </span>
    </td>
    <td>
      <Stoplight light={light} note={note} />
    </td>
  </tr>
  );
};

export const CustomLibs = () => (
  <div className="df-doc">
    <p>
      These libraries were created for use with ImmutableStack and are included in install and Immutable Stack projects.
    </p>
    <div className="cl-wrap">
      <table className="cl-table">
        <thead>
          <tr>
            <th>Lib</th>
            <th>Registry</th>
            <th>Lang</th>
            <th>Description</th>
            <th>Can be used outside of ImmutableStack</th>
          </tr>
        </thead>
        <tbody>
          {LIBS.map((lib) => (
            <Row key={lib.name} {...lib} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
