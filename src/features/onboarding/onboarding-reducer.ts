import type { FirstExperienceTopicId } from '@/features/onboarding/first-experience-topics';
import type { AgeBracketId, PlayerLevelId, PositionGroupId } from '@/features/onboarding/onboarding-options';

export const ONBOARDING_STEP_COUNT = 4;
export const MAX_AMBITIONS = 3;

export type OnboardingState = {
  step: number;
  name: string;
  ageBracket: AgeBracketId | null;
  position: PositionGroupId | null;
  level: PlayerLevelId | null;
  primaryArchetypeId: string | null;
  ambitions: string[];
  firstExperienceTopic: FirstExperienceTopicId | null;
};

export const initialOnboardingState: OnboardingState = {
  step: 0,
  name: '',
  ageBracket: null,
  position: null,
  level: null,
  primaryArchetypeId: null,
  ambitions: [],
  firstExperienceTopic: null,
};

export type OnboardingAction =
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_AGE_BRACKET'; ageBracket: AgeBracketId }
  | { type: 'SET_POSITION'; position: PositionGroupId }
  | { type: 'SET_LEVEL'; level: PlayerLevelId }
  | { type: 'SELECT_ARCHETYPE'; archetypeId: string }
  | { type: 'TOGGLE_AMBITION'; ambition: string }
  | { type: 'SELECT_FIRST_EXPERIENCE_TOPIC'; topic: FirstExperienceTopicId }
  | { type: 'GO_NEXT' }
  | { type: 'GO_BACK' };

export function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case 'SET_NAME':
      return { ...state, name: action.name };
    case 'SET_AGE_BRACKET':
      return { ...state, ageBracket: action.ageBracket };
    case 'SET_POSITION':
      return { ...state, position: action.position };
    case 'SET_LEVEL':
      return { ...state, level: action.level };
    case 'SELECT_ARCHETYPE':
      return { ...state, primaryArchetypeId: action.archetypeId };
    case 'TOGGLE_AMBITION': {
      const isSelected = state.ambitions.includes(action.ambition);
      if (isSelected) {
        return { ...state, ambitions: state.ambitions.filter((a) => a !== action.ambition) };
      }
      if (state.ambitions.length >= MAX_AMBITIONS) return state;
      return { ...state, ambitions: [...state.ambitions, action.ambition] };
    }
    case 'SELECT_FIRST_EXPERIENCE_TOPIC':
      return { ...state, firstExperienceTopic: action.topic };
    case 'GO_NEXT':
      return { ...state, step: Math.min(state.step + 1, ONBOARDING_STEP_COUNT - 1) };
    case 'GO_BACK':
      return { ...state, step: Math.max(state.step - 1, 0) };
    default:
      return state;
  }
}

export function isPlayerInfoStepComplete(state: OnboardingState): boolean {
  return state.name.trim().length > 0 && state.ageBracket !== null && state.position !== null && state.level !== null;
}

export function isArchetypeStepComplete(state: OnboardingState): boolean {
  return state.primaryArchetypeId !== null;
}

export function isAmbitionsStepComplete(state: OnboardingState): boolean {
  return state.ambitions.length > 0;
}

export function isFirstExperienceStepComplete(state: OnboardingState): boolean {
  return state.firstExperienceTopic !== null;
}
