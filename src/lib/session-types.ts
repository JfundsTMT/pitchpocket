import type { Ionicons } from '@expo/vector-icons';

import { CategoryColor } from '@/constants/career-theme';

export type SessionTypeId = 'training' | 'casual' | 'competitive';

export type SessionType = {
  id: SessionTypeId;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

// The one "what kind of session is this" catalog, shared by onboarding's
// First Debrief step and Fixtures' "Add new" quick-create row — the
// reference uses the exact same three options with the same icon language
// in both places.
export const SESSION_TYPES: SessionType[] = [
  {
    id: 'training',
    label: 'Training session',
    description: 'Individual or team training',
    icon: 'walk-outline',
    color: CategoryColor.blue,
  },
  {
    id: 'casual',
    label: 'Casual game',
    description: 'e.g. 5-a-side, with friends',
    icon: 'people-outline',
    color: CategoryColor.orange,
  },
  {
    id: 'competitive',
    label: 'Competitive match',
    description: 'League, tournament or trial',
    icon: 'shirt-outline',
    color: CategoryColor.red,
  },
];
