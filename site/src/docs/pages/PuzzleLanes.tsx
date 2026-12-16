/**
 * The Monolithic Multi Repo page's push picture: my_proj_lib holds the reusable pieces, and
 * my_proj_ui and my_proj_web snap the same pieces into their own arrangements. The piece added by
 * the push glows in all three. Colours come from the theme variables (multirepo.css).
 *
 * @module docs/pages/PuzzleLanes
 * @example
 * ```tsx
 * <PuzzleLanes />
 * ```
 */
import type { ReactNode } from "react";
import "./multirepo.css";

type Piece = { key: string; label: string; isNew?: boolean };

/** One 80x80 jigsaw piece: knob on the right, socket on the left, so pieces chain left to right */
const PIECE_PATH = "M0,0 H80 V28 a12,12 0 0 0 0,24 V80 H0 V52 a12,12 0 0 1 0,-24 Z";

const FETCH: Piece = { key: "fetch", label: "fetch" };

const LIST: Piece = { key: "list", label: "list" };

const PAGE: Piece = { key: "page", label: "paginate" };

const AUDIT: Piece = { key: "audit", label: "audit" };

const ARCHIVE: Piece = { key: "archive", label: "archive", isNew: true };

/** The tray: each piece with its spot and tilt */
const TRAY: [Piece, number, number, number][] = [
  [FETCH, 15, 15, -6],
  [LIST, 125, 10, 4],
  [PAGE, 235, 20, -3],
  [AUDIT, 60, 110, 5],
  [ARCHIVE, 185, 105, -4],
];

const PuzzlePiece = ({ piece, x, y, rot = 0 }: { piece: Piece; x: number; y: number; rot?: number }) => (
  <g className={`mr-pc-${piece.key}${piece.isNew ? " mr-pc-new" : ""}`} transform={`translate(${x},${y}) rotate(${rot} 40 40)`}>
    <path className="mr-pc" d={PIECE_PATH} />
    <text className="mr-pc-label" x="40" y="45">
      {piece.label}
    </text>
    {piece.isNew && (
      <>
        <circle className="mr-pc-badge" cx="72" cy="6" r="11" />
        <text className="mr-pc-badge-text" x="72" y="11">
          +
        </text>
      </>
    )}
  </g>
);

const Strip = ({ pieces, x }: { pieces: Piece[]; x: number }) => (
  <svg viewBox="0 0 345 100" role="img" aria-label={pieces.map(({ label }) => label).join(", ")}>
    {pieces.map((piece, i) => (
      <PuzzlePiece key={piece.key} piece={piece} x={x + i * 80} y={10} />
    ))}
  </svg>
);

const Tray = () => (
  <svg viewBox="0 0 340 200" role="img" aria-label="fetch, list, paginate, audit and the new archive piece">
    {TRAY.map(([piece, x, y, rot]) => (
      <PuzzlePiece key={piece.key} piece={piece} x={x} y={y} rot={rot} />
    ))}
  </svg>
);

const Lane = ({ repo, tone, role, children }: { repo: string; tone: string; role: string; children: ReactNode }) => (
  <div className="mr-lane">
    <div className="mr-lane-card">
      <div className="mr-lane-role">{role}</div>
      {children}
    </div>
    <div className="mr-lane-repo">
      <span className={`mr-lane-dot mr-f-bg-${tone}`} />
      {repo}
    </div>
  </div>
);

export const PuzzleLanes = () => (
  <>
    <div className="mr-lanes">
      <Lane repo="my_proj_lib" tone="cyan" role="pieces">
        <Tray />
      </Lane>
      <Lane repo="my_proj_ui" tone="orange" role="arrangement">
        <Strip pieces={[FETCH, LIST, PAGE, ARCHIVE]} x={10} />
      </Lane>
      <Lane repo="my_proj_web" tone="purple" role="arrangement">
        <Strip pieces={[FETCH, AUDIT, ARCHIVE]} x={50} />
      </Lane>
    </div>
    <div className="mr-lanes-legend">
      <i /> new piece in this push
    </div>
  </>
);
