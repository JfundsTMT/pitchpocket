import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { applyThemeMode } from '@/constants/career-theme';
import { saveThemeMode, type ThemeMode } from '@/lib/theme-preference';

type ThemeContextValue = {
  mode: ThemeMode;
  // Bumped every time the mode changes — every screen's styles are built
  // via `useMemo(() => StyleSheet.create({...}), [themeVersion])`, so this
  // is what actually makes a toggle take effect immediately. CareerTheme
  // itself is a mutable object (see career-theme.ts); this version number
  // is purely a React re-render signal, not a value anything reads.
  version: number;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeContextProvider({ children, initialMode }: { children: ReactNode; initialMode: ThemeMode }) {
  const [mode, setModeState] = useState<ThemeMode>(initialMode);
  const [version, setVersion] = useState(0);

  const setMode = useCallback((next: ThemeMode) => {
    applyThemeMode(next);
    setModeState(next);
    setVersion((v) => v + 1);
    saveThemeMode(next);
  }, []);

  const value = useMemo(() => ({ mode, version, setMode }), [mode, version, setMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeContext must be used within a ThemeContextProvider');
  }
  return ctx;
}

// What every screen's style block depends on: `useMemo(() => StyleSheet.
// create({...CareerTheme refs...}), [useThemeVersion()])`.
export function useThemeVersion(): number {
  return useThemeContext().version;
}

// What Account's theme picker uses to read/set the current mode.
export function useThemeMode(): [ThemeMode, (mode: ThemeMode) => void] {
  const ctx = useThemeContext();
  return [ctx.mode, ctx.setMode];
}
