// Structural/panel colors for the broadcast-hub glass-card look, shared by
// every screen that uses it (Home, My Pro). The brand accent itself is
// CareerTheme.accent (cool blue), not duplicated here. field matches
// CareerTheme.background exactly so these screens don't read as a
// different surface than the rest of the app. cardLight/cardInk are cool
// near-whites/navy-inks — previously warmed toward cream to pair with a
// gold accent; that accent is gone, so these cooled back down with it.
//
// Previously duplicated per-screen (as a local `Hub` object) — pulled out
// after the accent/background theme changed and both copies had to be
// hand-updated in lockstep. One source now.
export const Hub = {
  field: '#070B1D',
  cardLight: '#EEF1F8',
  cardInk: '#161B30',
  cardSubtle: '#5C6584',
  cardRule: '#D8DCE8',
  badgeRed: '#E5484D',
} as const;
