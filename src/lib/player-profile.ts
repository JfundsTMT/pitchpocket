import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AgeBracketId, FootId, PlayerLevelId, PositionGroupId } from '@/features/onboarding/onboarding-options';
import type { TraitId } from '@/features/onboarding/trait-options';
import { readJson } from '@/lib/storage';
import { requestPush } from '@/lib/sync-signal';

const STORAGE_KEY = 'pitchpocket.playerProfile.v1';

export type PlayerProfile = {
  schemaVersion: 1;
  // Optional so existing profiles saved before this field existed still
  // load fine — screens that greet/display by name fall back to the
  // archetype name when it's absent. Collected on its own onboarding step.
  name?: string;
  position: PositionGroupId;
  level: PlayerLevelId;
  ageBracket: AgeBracketId;
  foot: FootId;
  biggestStrengthId: TraitId;
  greatestWeaknessId: TraitId;
  primaryArchetypeId: string;
  secondaryArchetypeId?: string;
  // Up to 3 fixed ambition labels from onboarding's checklist, plus an
  // optional free-text "Other" entry — replaces the old single free-text
  // sentence. resolvePlayerContext joins these back into a sentence for
  // Echo's prompt, so nothing downstream of PlayerContext had to change.
  ambitions: string[];
  hasRecentMatchAtOnboarding: boolean;
  onboardingComplete: true;
  onboardingCompletedAt: string;
};

export async function loadPlayerProfile(): Promise<PlayerProfile | null> {
  const raw = await readJson<Record<string, unknown> | null>(STORAGE_KEY, null);
  if (!raw) return null;
  return migrateProfile(raw);
}

// A profile saved before `ambitions: string[]` replaced the old single
// free-text `ambition: string` field crashes every screen that calls
// resolvePlayerContext — `ambitions.length` on undefined. This normalizes
// an old-shape record into the current shape rather than requiring a fresh
// onboarding; the old string becomes a single-item list. Exported so the
// cloud-restore path (sync.ts's pullCareerAfterRestore, which reads a
// profile blob straight from Supabase rather than through
// loadPlayerProfile) can normalize it too.
export function migrateProfile(raw: Record<string, unknown>): PlayerProfile {
  const ambitions = Array.isArray(raw.ambitions)
    ? raw.ambitions.filter((a): a is string => typeof a === 'string')
    : typeof raw.ambition === 'string' && raw.ambition.trim().length > 0
      ? [raw.ambition]
      : [];
  return { ...raw, ambitions } as PlayerProfile;
}

export async function savePlayerProfile(profile: PlayerProfile): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  requestPush();
}

/** Sync-engine use only: write a restored profile without re-triggering a push. */
export async function restorePlayerProfile(profile: PlayerProfile): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export async function clearPlayerProfile(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
