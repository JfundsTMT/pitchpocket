// Fixed dark palette for career-mode hub screens — deliberately NOT tied to
// system light/dark mode. Broadcast-graphics data-dense aesthetic, original
// colour values (CLAUDE.md design brief: take the structure/density freely,
// keep the palette our own, never a competitor's exact values).
//
// Cool stadium blue — both the earlier pitch-green and gold accents read as
// a betting-app palette (saturated warm/hot colour glowing on near-black is
// the gambling-app house style, independent of which hue fills it in). The
// actual FIFA career-mode reference isn't built around one loud accent on
// every button — it's mostly cool blue stadium lighting and white text,
// with colour used sparingly. accentText stays light since this blue reads
// best with white text on it, same as the reference's own white labels.
export const CareerTheme = {
  background: '#070B1D',
  surface: '#10172E',
  surfaceRaised: '#171F3D',
  border: '#232C4F',
  accent: '#2F7DE3',
  accentMuted: 'rgba(47, 125, 227, 0.16)',
  accentText: '#F5F7FA',
  text: '#F6F7FB',
  textSecondary: '#9198C2',
  textMuted: '#5C6390',
} as const;
