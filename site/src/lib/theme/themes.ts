/**
 * The UI themes: their plain colors (for mobile StyleSheets and antd) and the switch that sets data-theme on the page.
 *
 * @module theme/themes
 * @example
 * ```ts
 * import { setTheme, themeColors } from "@theme/themes";
 * setTheme("neo_brutalism");
 * const { accent } = themeColors();
 * ```
 */
export const THEMES = {
  new_years: {
    label: "New Year's",
    dark: true,
    bg: "#0a0a1f",
    surface: "#16163a",
    surface2: "#10102c",
    sunken: "rgba(4, 4, 18, 0.6)",
    text: "#eceaf8",
    strong: "#ffffff",
    muted: "rgba(236, 234, 248, 0.65)",
    accent: "#ffcf5c",
    accent2: "#ff5fa8",
    accent3: "#4cc9f0",
    success: "#5fe3a1",
    danger: "#ff7b7b",
    warn: "#ffb347",
    info: "#8ab8ff",
    highlight: "#ffe39a",
    onAccent: "#0a0a1f",
    line: "rgba(255, 207, 92, 0.28)",
    lineStrong: "rgba(255, 207, 92, 0.6)",
  },
  default: {
    label: "Immutable Neon",
    dark: true,
    bg: "#0d0d1a",
    surface: "#1a1a2e",
    surface2: "#16213e",
    sunken: "rgba(13, 13, 26, 0.55)",
    text: "rgba(255, 255, 255, 0.87)",
    strong: "#e6fbff",
    muted: "rgba(230, 251, 255, 0.55)",
    accent: "#61dafb",
    accent2: "#b300ff",
    accent3: "#ff4500",
    success: "#3ef0a0",
    danger: "#ff6b81",
    warn: "#faad14",
    info: "#2a6df4",
    highlight: "#ffd479",
    onAccent: "#0d0d1a",
    line: "rgba(97, 218, 251, 0.25)",
    lineStrong: "rgba(97, 218, 251, 0.5)",
  },
  business_slate: {
    label: "Business Slate",
    dark: false,
    bg: "#eef0f3",
    surface: "#ffffff",
    surface2: "#f8fafc",
    sunken: "#f1f5f9",
    text: "#334155",
    strong: "#0f172a",
    muted: "#64748b",
    accent: "#475569",
    accent2: "#94a3b8",
    accent3: "#1e40af",
    success: "#15803d",
    danger: "#b91c1c",
    warn: "#b45309",
    info: "#1e40af",
    highlight: "#92400e",
    onAccent: "#ffffff",
    line: "#e2e8f0",
    lineStrong: "#cbd5e1",
  },
  schoolyard_chalk: {
    label: "Schoolyard Chalk",
    dark: true,
    bg: "#2a4d38",
    surface: "#2f5940",
    surface2: "#2a4d38",
    sunken: "rgba(20, 40, 28, 0.5)",
    text: "#f4f1e6",
    strong: "#ffffff",
    muted: "rgba(244, 241, 230, 0.6)",
    accent: "#ffd800",
    accent2: "#f4f1e6",
    accent3: "#ffb000",
    success: "#b8f5a0",
    danger: "#ff9a8a",
    warn: "#ffd800",
    info: "#9fd3ff",
    highlight: "#ffd800",
    onAccent: "#1a1a1a",
    line: "rgba(244, 241, 230, 0.35)",
    lineStrong: "rgba(244, 241, 230, 0.6)",
  },
  neo_brutalism: {
    label: "Neo-Brutalism",
    dark: false,
    bg: "#fff3d6",
    surface: "#ffffff",
    surface2: "#ffffff",
    sunken: "#fef08a",
    text: "#000000",
    strong: "#000000",
    muted: "#333333",
    accent: "#ff5ca8",
    accent2: "#3b82f6",
    accent3: "#22c55e",
    success: "#16a34a",
    danger: "#ef4444",
    warn: "#f59e0b",
    info: "#3b82f6",
    highlight: "#000000",
    onAccent: "#000000",
    line: "#000000",
    lineStrong: "#000000",
  },
  frosted_glass: {
    label: "Frosted Dark Glass",
    dark: true,
    bg: "#070b14",
    surface: "rgba(255, 255, 255, 0.07)",
    surface2: "rgba(255, 255, 255, 0.04)",
    sunken: "rgba(255, 255, 255, 0.04)",
    text: "rgba(226, 232, 240, 0.9)",
    strong: "#ffffff",
    muted: "rgba(226, 232, 240, 0.5)",
    accent: "#67e8f9",
    accent2: "#a78bfa",
    accent3: "#f0abfc",
    success: "#5eead4",
    danger: "#fda4af",
    warn: "#fcd34d",
    info: "#67e8f9",
    highlight: "#fcd34d",
    onAccent: "#070b14",
    line: "rgba(255, 255, 255, 0.12)",
    lineStrong: "rgba(255, 255, 255, 0.24)",
  },
  eink_swiss: {
    label: "E-Ink / Swiss Minimal",
    dark: false,
    bg: "#f7f7f2",
    surface: "#f7f7f2",
    surface2: "#f7f7f2",
    sunken: "#efefe8",
    text: "#111111",
    strong: "#000000",
    muted: "#6b6b6b",
    accent: "#111111",
    accent2: "#6b6b6b",
    accent3: "#e10600",
    success: "#111111",
    danger: "#e10600",
    warn: "#e10600",
    info: "#111111",
    highlight: "#e10600",
    onAccent: "#f7f7f2",
    line: "#111111",
    lineStrong: "#111111",
  },
  cozy_clay: {
    label: "Cozy Pastel / Soft Clay",
    dark: false,
    bg: "#f6efe9",
    surface: "#fbf6f1",
    surface2: "#f8f0e8",
    sunken: "#f1e6dc",
    text: "#5b4a42",
    strong: "#3d2f29",
    muted: "#9b8a80",
    accent: "#f4a6a0",
    accent2: "#a9d8c4",
    accent3: "#c7b8ea",
    success: "#7cc4a4",
    danger: "#e58c8a",
    warn: "#e8b86b",
    info: "#9ec5e8",
    highlight: "#c0785a",
    onAccent: "#3d2f29",
    line: "rgba(176, 150, 130, 0.25)",
    lineStrong: "rgba(176, 150, 130, 0.45)",
  },
  "christmas": {
    "label": "Christmas",
    "dark": true,
    "bg": "#0b2418",
    "surface": "#12361f",
    "surface2": "#0f2d1a",
    "sunken": "rgba(5, 20, 12, 0.55)",
    "text": "#f6f1e7",
    "strong": "#ffffff",
    "muted": "rgba(246, 241, 231, 0.65)",
    "accent": "#e63946",
    "accent2": "#f4c542",
    "accent3": "#2a9d5c",
    "success": "#7bd88f",
    "danger": "#ff6b6b",
    "warn": "#f4c542",
    "info": "#9fd3ff",
    "highlight": "#f4c542",
    "onAccent": "#ffffff",
    "line": "rgba(244, 197, 66, 0.3)",
    "lineStrong": "rgba(244, 197, 66, 0.6)"
  },
} as const;

export type ThemeName = keyof typeof THEMES;

/** The theme a page starts with, and the one mobile uses */
export const DEFAULT_THEME: ThemeName = "new_years";

/** Holds only a theme the visitor picked. The older "imm-theme" key also held defaults, so it is not read. */
const STORAGE_KEY = "imm-theme-picked";

const hasDom = () => typeof document !== "undefined";

const isTheme = (name: unknown): name is ThemeName => typeof name === "string" && name in THEMES;

/** The active theme: the page's data-theme on the web, DEFAULT_THEME elsewhere */
export const currentTheme = (): ThemeName => {
  const name = hasDom() ? document.documentElement.dataset.theme : undefined;
  return isTheme(name) ? name : DEFAULT_THEME;
};

/** The plain colors of a theme, the active one by default */
export const themeColors = (name: ThemeName = currentTheme()) => THEMES[name];

const applyTheme = (name: ThemeName) => {
  if (!hasDom()) return;
  document.documentElement.dataset.theme = name;
  window.dispatchEvent(new Event("imm-theme"));
};

/** Applies a theme to the page and remembers it */
export const setTheme = (name: ThemeName) => {
  if (hasDom()) localStorage.setItem(STORAGE_KEY, name);
  applyTheme(name);
};

/** Applies the remembered theme, or DEFAULT_THEME without remembering it, so a new default reaches everyone who never picked */
export const initTheme = () => {
  const saved = hasDom() ? localStorage.getItem(STORAGE_KEY) : null;
  applyTheme(isTheme(saved) ? saved : DEFAULT_THEME);
};
