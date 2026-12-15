/**
 * A dropdown that switches the page's theme live, and the hook that re-renders a component on a switch.
 *
 * @module components/ThemeSelect
 * @example
 * ```tsx
 * import { ThemeSelect, useThemeName } from "@components/ThemeSelect";
 * <ThemeSelect />;
 * const name = useThemeName();
 * ```
 */
import { useSyncExternalStore } from "react";
import { THEMES, currentTheme, setTheme, type ThemeName } from "@theme/themes";

const THEME_EVENT = "imm-theme";

const subscribe = (onChange: () => void) => {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
};

const OPTIONS = Object.entries(THEMES).map(([name, { label }]) => (
  <option key={name} value={name}>
    {label}
  </option>
));

/** The active theme name; re-renders the caller when setTheme switches it */
export const useThemeName = () => useSyncExternalStore(subscribe, currentTheme);

export const ThemeSelect = () => {
  const name = useThemeName();
  return (
    <select
      className="theme-select"
      aria-label="Theme"
      value={name}
      onChange={(event) => setTheme(event.target.value as ThemeName)}
    >
      {OPTIONS}
    </select>
  );
};
