import type { Ionicons } from '@expo/vector-icons';

export type FirstExperienceTopicId = 'recent_game' | 'specific_challenge' | 'general_development' | 'not_sure';

export type FirstExperienceTopic = {
  id: FirstExperienceTopicId;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
};

// Onboarding's final step (06_First_Experience.png) — a low-friction
// conversation starter, not a fixture/session-type picker like the product
// spec this replaced. Selecting one is just a hint for what Echo opens
// with; it carries no fabricated match history, consistent with that
// screen's own prompt doc ("launch Echo without fabricated history").
export const FIRST_EXPERIENCE_TOPICS: FirstExperienceTopic[] = [
  { id: 'recent_game', label: 'Recent game or training', description: 'Talk about how it went', icon: 'square-outline' },
  { id: 'specific_challenge', label: 'A specific challenge', description: 'Get targeted advice', icon: 'locate-outline' },
  { id: 'general_development', label: 'General development', description: 'Understand what to focus on', icon: 'sparkles-outline' },
  { id: 'not_sure', label: "I'm not sure yet", description: 'Let Echo guide me', icon: 'help-outline' },
];
