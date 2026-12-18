/**
 * The Immutable Stack file structure as a tree: the umbrella holds apps/ and config/; apps/ holds
 * the core apps (lib, web, ui) with what each contains, and the components the add_* commands
 * create; config/ holds the shared files and one folder per env with its connections and keys.
 *
 * @module docs/pages/StructureDiagram
 * @example
 * ```tsx
 * <StructureDiagram />
 * ```
 */
import { Icons, Markers } from "./diagram_icons";

type Tone = "cyan" | "orange" | "purple";

// A folder or app: icon, name and an optional note under it
const Card = ({ x, y, w, title, note, icon, tone, h = 44 }: {
  x: number; y: number; w: number; title: string; note?: string; icon: string; tone: Tone; h?: number;
}) => (
  <g className={`df-pill df-${tone} fs-card`}>
    <rect x={x} y={y} width={w} height={h} rx={10} />
    <use href={`#${icon}`} x={x + 10} y={y + 11} width={18} height={18} />
    <text x={x + 34} y={note ? y + 19 : y + 26} className="fs-title">{title}</text>
    {note && <text x={x + 34} y={y + 35} className="fs-note">{note}</text>}
  </g>
);

// What an app holds, as a small chip
const Chip = ({ x, y, label, tone, w = 100 }: { x: number; y: number; label: string; tone: Tone; w?: number }) => (
  <g className={`fs-chip fs-chip-${tone}`}>
    <rect x={x} y={y} width={w} height={24} rx={12} />
    <text x={x + w / 2} y={y + 16} textAnchor="middle">{label}</text>
  </g>
);

const Link = ({ d }: { d: string }) => <path d={d} className="fs-link" />;

const ADDED: [string, string, string, string][] = [
  ["<name>", "API · add_api", "i-oneway", "orange"],
  ["auth", "accounts · add_auth", "i-key", "orange"],
  ["<name>_ui", "UI · add_ui", "i-screen", "cyan"],
  ["<name>_db", "database · add_db", "i-db", "purple"],
  ["<name>_queue", "queue, pubsub · add_queue", "i-merge", "orange"],
  ["<name>_worker", "worker · add_worker", "i-gear", "orange"],
  ["<name>_mobile", "Expo app · add_mobile", "i-phone", "cyan"],
];

export const StructureDiagram = () => (
  <svg className="df-svg fs-svg" viewBox="0 0 1000 908" role="img" aria-label="Immutable Stack file structure">
    <defs>
      <Icons />
      <Markers />
    </defs>

    {/* umbrella → apps/, config/ */}
    <Card x={20} y={300} w={160} title="my_app_umbrella" icon="i-folder" tone="cyan" />
    <Link d="M180 322 H196 V170 H215" />
    <Link d="M196 322 V748 H215" />
    <Card x={215} y={148} w={105} title="apps" icon="i-folder" tone="cyan" />
    <Card x={215} y={726} w={105} title="config" icon="i-folder" tone="purple" />

    {/* apps/: the domain library, set apart; the thin declarations under it */}
    <Link d="M320 170 H332 V94 H352" />
    <Link d="M332 170 V196 H352" />
    <Link d="M332 196 V276 H352" />
    <Link d="M332 276 V356 H352" />
    <Link d="M332 356 V436 H352" />
    <Link d="M332 436 V565 H338" />
    <text x={655} y={28} textAnchor="middle" className="fs-head fs-head-cyan">REACT / REDUX</text>
    <text x={875} y={28} textAnchor="middle" className="fs-head fs-head-orange">PHOENIX</text>

    <rect x={338} y={38} width={650} height={98} rx={14} className="fs-lib" />
    <text x={352} y={56} className="fs-lib-label">DOMAIN LIBRARIES (80%) · reusable code</text>
    <Card x={352} y={66} w={175} h={60} title="my_app (lib)" note="reusable domain libraries" icon="i-layers" tone="cyan" />
    <Chip x={540} y={68} label="Reducers / Selectors" tone="cyan" w={112} />
    <Chip x={657} y={68} label="Request APIs" tone="cyan" w={100} />
    <Chip x={540} y={98} label="Components" tone="cyan" w={112} />
    <Chip x={657} y={98} label="Type Definitions" tone="cyan" w={100} />
    <Chip x={770} y={68} label="Context APIs" tone="orange" w={100} />
    <Chip x={875} y={68} label="Schemas" tone="orange" w={100} />
    <Chip x={770} y={98} label="Types" tone="orange" w={65} />
    <Chip x={840} y={98} label="Plugs" tone="orange" w={65} />
    <Chip x={910} y={98} label="Macros" tone="orange" w={65} />

    <rect x={338} y={152} width={650} height={320} rx={12} className="fs-thin" />
    <text x={352} y={168} className="fs-group-label">thin declarations (10%)</text>
    <Card x={352} y={174} w={175} title="my_app_web" note="web server (app) definition" icon="i-fork" tone="orange" />
    <Chip x={770} y={184} label="Controllers / Channels" tone="orange" w={130} />
    <Chip x={905} y={184} label="Router" tone="orange" w={70} />

    <Card x={352} y={254} w={175} title="my_app_ui" note="ui definition" icon="i-screen" tone="cyan" />
    <Chip x={540} y={264} label="App Definition" tone="cyan" w={112} />
    <Chip x={657} y={264} label="Global App State" tone="cyan" w={100} />

    <Card x={352} y={334} w={175} title="my_app_db" note="main database" icon="i-db" tone="purple" />
    <Chip x={770} y={344} label="Repo" tone="orange" w={100} />
    <Chip x={875} y={344} label="Database Migrations" tone="orange" w={100} />

    <Card x={352} y={414} w={175} title="my_app_emails_queue" note="queue declaration · add_queue" icon="i-merge" tone="orange" />
    <Chip x={770} y={424} label="Queue ID" tone="orange" w={100} />
    <Chip x={875} y={424} label="send/2" tone="orange" w={100} />

    {/* apps/: components the add_* commands create */}
    <rect x={338} y={490} width={650} height={150} rx={12} className="fs-group" />
    <text x={352} y={508} className="fs-group-label">added components · apps/my_app_…</text>
    {ADDED.map(([title, note, icon, tone], i) => (
      <Card key={title} x={350 + (i % 4) * 158} y={518 + Math.floor(i / 4) * 58} w={150} title={title} note={note} icon={icon} tone={tone as Tone} />
    ))}

    {/* config/ */}
    <Link d="M320 748 H332 V677 H345" />
    <Link d="M332 718 H345" />
    <Link d="M332 748 V808 H345" />
    <Card x={345} y={660} w={190} h={34} title="config.exs" icon="i-doc" tone="purple" />
    <Card x={345} y={702} w={190} h={34} title="runtime.exs" icon="i-doc" tone="purple" />
    <Card x={345} y={748} w={190} h={120} title="<env>" note="one folder per env" icon="i-folder" tone="purple" />
    <Chip x={357} y={800} label="dev" tone="purple" w={80} />
    <Chip x={443} y={800} label="test" tone="purple" w={80} />
    <Chip x={357} y={830} label="prod" tone="purple" w={80} />
    <Chip x={443} y={830} label="docker" tone="purple" w={80} />

    <Link d="M535 808 H552 V765 H570" />
    <Link d="M552 808 H570" />
    <Link d="M552 808 V851 H570" />
    <Card x={570} y={748} w={175} h={34} title="config.exs" icon="i-doc" tone="purple" />
    <Card x={570} y={791} w={175} h={34} title="connections" icon="i-folder" tone="purple" />
    <Card x={570} y={834} w={180} h={34} title="external_service_keys" icon="i-key" tone="purple" />
    <Chip x={755} y={796} label="infisical" tone="purple" w={72} />
    <Chip x={831} y={796} label="databases" tone="purple" w={76} />
    <Chip x={911} y={796} label="cluster" tone="purple" w={68} />
    <Chip x={755} y={839} label="api_token" tone="purple" w={72} />
    <Chip x={831} y={839} label="email" tone="purple" w={76} />
    <Chip x={911} y={839} label="oauth" tone="purple" w={68} />
  </svg>
);
