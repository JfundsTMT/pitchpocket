export type PositionGroupId = 'GK' | 'CB' | 'FB' | 'CDM_CM' | 'CAM' | 'W' | 'ST';

// `personLabel` is the grammatically correct noun for a player of this position
// (used when templating a sentence, e.g. the seeded first-debrief prompt) — distinct
// from `label`, which is the short chip text shown in the picker.
export const POSITION_GROUPS: { id: PositionGroupId; label: string; personLabel: string }[] = [
  { id: 'GK', label: 'Goalkeeper', personLabel: 'goalkeeper' },
  { id: 'CB', label: 'Centre-back', personLabel: 'centre-back' },
  { id: 'FB', label: 'Full-back', personLabel: 'full-back' },
  { id: 'CDM_CM', label: 'Central midfield', personLabel: 'central midfielder' },
  { id: 'CAM', label: 'Attacking mid', personLabel: 'attacking midfielder' },
  { id: 'W', label: 'Winger', personLabel: 'winger' },
  { id: 'ST', label: 'Striker', personLabel: 'striker' },
];

export type PlayerLevelId = 'sunday_league' | 'semi_pro' | 'academy' | 'pro_pathway';

export const PLAYER_LEVELS: { id: PlayerLevelId; label: string }[] = [
  { id: 'sunday_league', label: 'Sunday league' },
  { id: 'semi_pro', label: 'Semi-pro' },
  { id: 'academy', label: 'Academy' },
  { id: 'pro_pathway', label: 'Pro pathway' },
];

// Age bracket cutoffs aren't specified in CLAUDE.md — placeholder buckets, easy to adjust.
export type AgeBracketId = 'u16' | '16_18' | '19_21' | '22_25' | '25_plus';

export const AGE_BRACKETS: { id: AgeBracketId; label: string }[] = [
  { id: 'u16', label: 'Under 16' },
  { id: '16_18', label: '16–18' },
  { id: '19_21', label: '19–21' },
  { id: '22_25', label: '22–25' },
  { id: '25_plus', label: '25+' },
];

export type FootId = 'left' | 'right' | 'both';

export const FEET: { id: FootId; label: string }[] = [
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'both', label: 'Both' },
];

// Onboarding's Ambitions checklist — matches 05_Ambitions.png exactly,
// including its one deliberately different row: "Dominate the game" is the
// only option with a subtitle, rendered as a featured checkbox card (same
// squircle-badge language as the archetype cards); every other option is a
// plain selectable text row. No "Other"/free-text option in this reference.
export const AMBITIONS: { label: string; subtitle?: string }[] = [
  { label: 'Dominate the game', subtitle: 'Be more influential on the pitch' },
  { label: 'Improve technical ability' },
  { label: 'Make better decisions' },
  { label: 'Be more consistent' },
  { label: 'Increase confidence' },
  { label: 'Improve physical fitness' },
  { label: 'Play at a higher level' },
  { label: 'Enjoy the game more' },
];
