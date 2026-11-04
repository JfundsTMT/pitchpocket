import type { Ionicons } from '@expo/vector-icons';

import type { TraitId } from '@/features/onboarding/trait-options';

// Founder-supplied copy from the 15-screen reference pack (04_Player_Archetype)
// — replaces the earlier 4-archetype set entirely. Selection is self-
// perception, not a verified ability rating (per that screen's own prompt
// doc), which is also why each one carries a default strength/weakness pair:
// there's no separate strength/weakness picker in this onboarding flow, so
// My Pro's "Key information" needs a starting assumption Echo can revise,
// not nothing at all.
export type Archetype = {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  defaultStrengthId: TraitId;
  defaultWeaknessId: TraitId;
};

export const ARCHETYPES: Archetype[] = [
  {
    id: 'creator',
    name: 'The Creator',
    description: 'I like to make things happen and unlock others.',
    icon: 'sparkles-outline',
    defaultStrengthId: 'passing_range',
    defaultWeaknessId: 'consistency',
  },
  {
    id: 'finisher',
    name: 'The Finisher',
    description: 'I focus on scoring goals and arriving in the right places.',
    icon: 'locate-outline',
    defaultStrengthId: 'finishing',
    defaultWeaknessId: 'work_rate',
  },
  {
    id: 'controller',
    name: 'The Controller',
    description: 'I like to keep the game organised and dictate decisions.',
    icon: 'diamond-outline',
    defaultStrengthId: 'positioning',
    defaultWeaknessId: 'pace',
  },
  {
    id: 'all_rounder',
    name: 'The All-Rounder',
    description: 'I contribute across different areas of the game.',
    icon: 'star-outline',
    defaultStrengthId: 'work_rate',
    defaultWeaknessId: 'consistency',
  },
];
