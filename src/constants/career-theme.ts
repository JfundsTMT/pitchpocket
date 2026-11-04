// Fixed dark palette for career-mode hub screens — deliberately NOT tied to
// system light/dark mode. Broadcast-graphics data-dense aesthetic, original
// colour values (CLAUDE.md design brief: take the structure/density freely,
// keep the palette our own).
//
// Replaced entirely to match the founder's full UI/UX reference (16-screen
// walkthrough) — the definitive spec now, superseding the earlier green →
// gold → blue guessing. That guessing was solving the wrong problem: it was
// never the hue, it was restraint. The reference uses gold too, but only on
// selected states and primary actions — a cool blue marks the player's own
// chat bubble specifically (ordinary chat-UI convention, not a second brand
// colour), and category icon chips carry their own small, deliberately
// separate palette. Smearing one saturated colour across every element is
// what read as a betting app; this doesn't do that.
type CareerThemePalette = {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  accent: string;
  accentMuted: string;
  accentText: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  selfBubble: string;
};

const DARK_PALETTE: CareerThemePalette = {
  background: '#0A0D16',
  surface: '#141928',
  surfaceRaised: '#1C2236',
  border: '#262C42',
  accent: '#E0A94B',
  accentMuted: 'rgba(224, 169, 75, 0.16)',
  accentText: '#15131A',
  text: '#F4F5F8',
  textSecondary: '#9CA3B8',
  textMuted: '#5B6378',
  // The player's own chat bubble, and nothing else brand-wide — see note above.
  selfBubble: '#3B6FE0',
};

// Light counterpart — same relationships (surface lighter than background,
// text near-black instead of near-white, same gold/blue accents), not yet
// reachable live: see applyThemeMode below for why this is "restart to
// apply" rather than instant.
const LIGHT_PALETTE: CareerThemePalette = {
  background: '#F3F4F8',
  surface: '#FFFFFF',
  surfaceRaised: '#EBEDF3',
  border: '#DDE1E8',
  accent: '#C98E2E',
  accentMuted: 'rgba(201, 142, 46, 0.14)',
  accentText: '#15131A',
  text: '#15131A',
  textSecondary: '#555E70',
  textMuted: '#8A92A3',
  selfBubble: '#3B6FE0',
};

// Mutable on purpose: every screen does `StyleSheet.create({ color:
// CareerTheme.text })` at module-load time, not inside the component, so
// there's no way to make this reactive without refactoring every screen's
// styles to be computed at render time (deferred — see applyThemeMode).
// What DOES work with this shape: mutate these properties once, before any
// consuming module has been evaluated, so every StyleSheet.create call that
// runs afterward reads the already-correct values. _layout.tsx's ThemeGate
// does exactly that — resolves the saved preference and calls
// applyThemeMode() before the rest of the app's screens are ever imported.
export const CareerTheme: CareerThemePalette = { ...DARK_PALETTE };

export function applyThemeMode(mode: 'dark' | 'light'): void {
  Object.assign(CareerTheme, mode === 'light' ? LIGHT_PALETTE : DARK_PALETTE);
}

// Small, deliberately separate palette for category icon chips (fixture
// type, archetype icon, action-card icon) — tinted rounded-square
// backgrounds behind a line icon, never used for text or primary actions.
// Keeping these out of CareerTheme itself so nothing accidentally treats
// one as "the" brand accent.
export const CategoryColor = {
  blue: '#4C8DFF',
  purple: '#9B6BFF',
  orange: '#FF8A4C',
  green: '#4CD97B',
  red: '#FF5C5C',
} as const;

// Status/readiness reporting (Health tab metrics, gauge arc zones) — a
// separate small palette for the same reason CategoryColor is separate:
// "good/fine/needs attention" is a different kind of signal than a category
// icon chip, and must stay legible against CareerTheme.surface regardless
// of what the brand accent is doing.
export const StatusColor = {
  good: '#4CD97B',
  warning: '#E0A94B',
  bad: '#FF5C5C',
} as const;
