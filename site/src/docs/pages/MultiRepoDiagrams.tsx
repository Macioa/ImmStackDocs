/**
 * The Monolithic Multi Repo page's diagrams: one immgit command fanning out from the umbrella to
 * every app repo, and a small icon per tutorial section. Colours come from the theme variables
 * (multirepo.css), so every diagram follows the theme switch.
 *
 * @module docs/pages/MultiRepoDiagrams
 * @example
 * ```tsx
 * <FanoutDiagram />
 * <MultiRepoIcon name="route" />
 * ```
 */
import type { ReactNode } from "react";
import "./multirepo.css";

const APPS: [string, string][] = [
  ["my_proj", "cyan"],
  ["my_proj_web", "purple"],
  ["my_proj_ui", "orange"],
  ["my_proj_billing_db", "ok"],
];

const TOOL_TONES = ["cyan", "purple", "orange", "ok"];

const FanoutApp = ({ name, tone, index }: { name: string; tone: string; index: number }) => {
  const y = 30 + index * 85;
  return (
    <g>
      <path d={`M250,180 C400,180 420,${y + 30} 560,${y + 30}`} className={`mr-flow mr-s-${tone}`} markerEnd="url(#mr-arrow)" />
      <rect x="565" y={y} width="200" height="60" rx="10" className="mr-box" />
      <circle cx="590" cy={y + 30} r="8" className={`mr-f-${tone}`} />
      <text x="608" y={y + 26} fontSize="14" className="mr-strong">
        {name}
      </text>
      <text x="608" y={y + 45} fontSize="11" className="mr-muted">
        own repo · main
      </text>
      <path d={`M765,${y + 30} L830,${y + 30}`} className={`mr-flow mr-s-${tone}`} markerEnd="url(#mr-arrow)" />
      <text x="845" y={y + 35} fontSize="20" className={`mr-f-${tone}`}>
        ☁
      </text>
    </g>
  );
};

export const FanoutDiagram = () => (
  <svg
    className="mr-diagram"
    viewBox="-210 0 1110 360"
    role="img"
    aria-label="Changes go into the umbrella app, and immgit push routes them to every app repo"
  >
    <defs>
      <marker id="mr-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0L10,5L0,10z" className="mr-muted" />
      </marker>
    </defs>
    <rect x="-190" y="30" width="170" height="70" rx="10" className="mr-box" />
    <text x="-105" y="60" textAnchor="middle" fontSize="14" fontWeight="700" className="mr-strong">
      changes
    </text>
    <text x="-105" y="82" textAnchor="middle" fontSize="11" className="mr-muted">
      edits across apps
    </text>
    <path d="M-20,65 L36,65" className="mr-flow mr-s-orange" markerEnd="url(#mr-arrow)" />
    <rect x="40" y="30" width="210" height="70" rx="14" className="mr-hub" />
    <text x="145" y="60" textAnchor="middle" fontSize="15" fontWeight="700" className="mr-strong">
      umbrella app
    </text>
    <text x="145" y="82" textAnchor="middle" fontSize="11" className="mr-muted">
      my_proj_umbrella
    </text>
    <path d="M145,100 L145,136" className="mr-flow mr-s-cyan" markerEnd="url(#mr-arrow)" />
    <rect x="40" y="140" width="210" height="80" rx="14" className="mr-hub" />
    <text x="145" y="172" textAnchor="middle" fontSize="15" fontWeight="700" className="mr-strong">
      $ immgit push
    </text>
    <text x="145" y="198" textAnchor="middle" fontSize="12" className="mr-muted">
      umbrella root (.gitmodules)
    </text>
    {APPS.map(([name, tone], index) => (
      <FanoutApp key={name} name={name} tone={tone} index={index} />
    ))}
  </svg>
);

const Icon = ({ children }: { children: ReactNode }) => (
  <svg className="mr-icon" viewBox="0 0 120 80" aria-hidden="true">
    {children}
  </svg>
);

const ICONS: Record<string, ReactNode> = {
  route: (
    <>
      <rect x="8" y="30" width="30" height="20" rx="4" className="mr-hub" />
      <path d="M38,40 C60,40 60,14 82,14" className="mr-flow mr-s-cyan" />
      <path d="M38,40 H82" className="mr-flow mr-s-purple" />
      <path d="M38,40 C60,40 60,66 82,66" className="mr-flow mr-s-orange" />
      <circle cx="92" cy="14" r="8" className="mr-f-cyan" />
      <circle cx="92" cy="40" r="8" className="mr-f-purple" />
      <circle cx="92" cy="66" r="8" className="mr-f-orange" />
    </>
  ),
  newrepo: (
    <>
      <rect x="14" y="18" width="40" height="44" rx="5" className="mr-box" />
      <text x="34" y="46" textAnchor="middle" fontSize="12" className="mr-muted">
        mix
      </text>
      <path d="M58,40 H74" className="mr-flow mr-s-ok" />
      <rect x="78" y="22" width="32" height="36" rx="5" className="mr-hub" />
      <text x="94" y="47" textAnchor="middle" fontSize="18" className="mr-f-ok">
        +
      </text>
    </>
  ),
  remote: (
    <>
      <path d="M30,56 a14,14 0 0 1 4,-27 a20,20 0 0 1 38,-4 a14,14 0 0 1 16,31 z" className="mr-box" />
      <path d="M60,64 V36" className="mr-flow mr-s-cyan" />
      <path d="M52,44 L60,36 L68,44" fill="none" strokeWidth="3" className="mr-s-cyan" />
      <rect x="82" y="8" width="30" height="16" rx="8" className="mr-f-purple" />
      <text x="97" y="20" textAnchor="middle" fontSize="9" className="mr-on-accent">
        gh
      </text>
    </>
  ),
  readme: (
    <>
      <rect x="20" y="8" width="56" height="66" rx="5" className="mr-box" />
      <rect x="28" y="18" width="40" height="5" className="mr-muted" />
      <rect x="28" y="30" width="40" height="22" rx="3" strokeWidth="2" className="mr-sunken mr-s-cyan" />
      <path d="M34,37 H60 M34,45 H54" strokeWidth="2.5" className="mr-s-cyan" />
      <rect x="28" y="58" width="32" height="5" className="mr-muted" />
      <text x="98" y="46" textAnchor="middle" fontSize="22" className="mr-f-cyan">
        🔗
      </text>
    </>
  ),
  safe: (
    <>
      <path d="M60,8 L94,20 V40 C94,58 78,70 60,74 C42,70 26,58 26,40 V20 Z" className="mr-box" />
      <path d="M45,40 L56,51 L77,30" fill="none" strokeWidth="5" strokeLinecap="round" className="mr-s-ok" />
    </>
  ),
  tools: (
    <>
      {["git", "gh", "glab", "repo"].map((tool, i) => (
        <g key={tool}>
          <rect x={10 + i * 26} y={14 + i * 12} width="40" height="18" rx="9" className={`mr-f-${TOOL_TONES[i]}`} />
          <text x={30 + i * 26} y={27 + i * 12} textAnchor="middle" fontSize="10" className="mr-on-accent">
            {tool}
          </text>
        </g>
      ))}
    </>
  ),
  os: (
    <>
      {[
        ["mac", "cyan"],
        ["linux", "purple"],
        ["win", "orange"],
      ].map(([os, tone], i) => (
        <g key={os}>
          <rect x={10 + i * 35} y="22" width="30" height="36" rx="4" className="mr-box" />
          <text x={25 + i * 35} y="45" textAnchor="middle" fontSize="11" className={`mr-f-${tone}`}>
            {os}
          </text>
        </g>
      ))}
    </>
  ),
  mcp: (
    <>
      <rect x="10" y="24" width="40" height="32" rx="6" className="mr-hub" />
      <text x="30" y="45" textAnchor="middle" fontSize="11" className="mr-f-cyan">
        MCP
      </text>
      <path d="M50,40 H72" className="mr-flow mr-s-purple" />
      <rect x="74" y="24" width="38" height="32" rx="6" className="mr-box" />
      <text x="93" y="45" textAnchor="middle" fontSize="10" className="mr-strong">
        immgit
      </text>
    </>
  ),
};

export const MultiRepoIcon = ({ name }: { name: string }) => <Icon>{ICONS[name]}</Icon>;
