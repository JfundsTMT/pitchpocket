import type { Ionicons } from '@expo/vector-icons';

// The Master Player Map's six fixed category nodes — matches the "Mind Map
// — New User (V1)" reference mockup's own node-structure strip exactly
// (You (Player) → Technical, Tactical, Physical, Mental, Attacking,
// Defending). Angles are degrees, clockwise from the top, matching the
// mockup's layout: Technical at 12 o'clock, then Tactical/Physical/Mental/
// Defending/Attacking going clockwise.
export type MindMapCategoryId = 'technical' | 'tactical' | 'physical' | 'mental' | 'attacking' | 'defending';

export type MindMapCategory = {
  id: MindMapCategoryId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  angleDeg: number;
  keywords: string[];
};

export const MIND_MAP_CATEGORIES: MindMapCategory[] = [
  {
    id: 'technical',
    label: 'Technical',
    icon: 'sparkles-outline',
    angleDeg: -90,
    keywords: ['touch', 'pass', 'shoot', 'dribbl', 'technical', 'finish', 'cross', 'ball control', 'first touch'],
  },
  {
    id: 'tactical',
    label: 'Tactical',
    icon: 'diamond-outline',
    angleDeg: -30,
    keywords: ['position', 'shape', 'tactic', 'press', 'space', 'formation', 'role', 'decision', 'choice', 'vision', 'scan'],
  },
  {
    id: 'physical',
    label: 'Physical',
    icon: 'flash',
    angleDeg: 30,
    keywords: ['fitness', 'fatigue', 'tired', 'pace', 'strength', 'stamina', 'physical', 'injur', 'engine'],
  },
  {
    id: 'mental',
    label: 'Mental',
    icon: 'heart-outline',
    angleDeg: 90,
    keywords: [
      'confiden',
      'fear',
      'hesitat',
      'pressure',
      'anxious',
      'mindset',
      'nerve',
      'blame',
      'composure',
      'consisten',
      'repeat',
      'pattern',
      'mental',
    ],
  },
  {
    id: 'defending',
    label: 'Defending',
    icon: 'shield-outline',
    angleDeg: 150,
    keywords: ['defend', 'tackle', 'block', 'mark', 'clearance', 'last man', 'recover', 'duel', 'intercept'],
  },
  {
    id: 'attacking',
    label: 'Attacking',
    icon: 'football-outline',
    angleDeg: 210,
    keywords: ['attack', 'goal', 'chance', 'run in behind', 'movement', 'link-up', 'combination', 'overlap'],
  },
];

export function categoryForLabel(label: string): MindMapCategoryId {
  const text = label.toLowerCase();
  for (const category of MIND_MAP_CATEGORIES) {
    if (category.keywords.some((kw) => text.includes(kw))) return category.id;
  }
  return 'mental';
}

export function categoryById(id: MindMapCategoryId): MindMapCategory {
  return MIND_MAP_CATEGORIES.find((c) => c.id === id)!;
}
