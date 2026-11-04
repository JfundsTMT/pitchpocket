import { readJson, writeJson } from '@/lib/storage';
import type { SessionTypeId } from '@/lib/session-types';
import { requestPush } from '@/lib/sync-signal';
import { addTombstone } from '@/lib/sync-tombstones';

const STORAGE_KEY = 'pitchpocket.fixtures.v1';

export type Fixture = {
  id: string;
  type: SessionTypeId;
  // Required only for a competitive match — training/casual sessions don't
  // need a named opponent (see session-types.ts).
  opponent?: string;
  date: string; // ISO string — the start time
  endDate?: string; // ISO string — omit for a single point-in-time fixture
  location?: string;
  competition?: string;
  createdAt: string;
};

export async function loadFixtures(): Promise<Fixture[]> {
  const parsed = await readJson<unknown>(STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  // Drop malformed entries rather than letting one bad record break every
  // screen that maps over the list. migrateFixture backfills `type` for
  // records saved before it existed — same default ('competitive') as the
  // Supabase migration, so local and cloud-restored fixtures agree.
  return parsed.filter(isFixtureLike).map(migrateFixture);
}

function isFixtureLike(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const f = value as Record<string, unknown>;
  return typeof f.id === 'string' && typeof f.date === 'string';
}

export function migrateFixture(raw: Record<string, unknown>): Fixture {
  return {
    id: raw.id as string,
    type: (typeof raw.type === 'string' ? raw.type : 'competitive') as SessionTypeId,
    opponent: typeof raw.opponent === 'string' && raw.opponent.length > 0 ? raw.opponent : undefined,
    date: raw.date as string,
    endDate: typeof raw.endDate === 'string' ? raw.endDate : undefined,
    location: typeof raw.location === 'string' ? raw.location : undefined,
    competition: typeof raw.competition === 'string' ? raw.competition : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

export async function addFixture(input: {
  type: SessionTypeId;
  opponent?: string;
  date: string;
  endDate?: string;
  location?: string;
  competition?: string;
}): Promise<Fixture> {
  const fixtures = await loadFixtures();
  const fixture: Fixture = {
    id: generateId(),
    type: input.type,
    opponent: input.opponent,
    date: input.date,
    endDate: input.endDate,
    location: input.location,
    competition: input.competition,
    createdAt: new Date().toISOString(),
  };
  await writeJson(STORAGE_KEY, [...fixtures, fixture]);
  requestPush();
  return fixture;
}

export async function deleteFixture(id: string): Promise<void> {
  const fixtures = await loadFixtures();
  await writeJson(STORAGE_KEY, fixtures.filter((f) => f.id !== id));
  await addTombstone('fixtures', id);
  requestPush();
}

/** Sync-engine use only: overwrite local state without re-triggering a push. */
export async function replaceAllFixtures(fixtures: Fixture[]): Promise<void> {
  await writeJson(STORAGE_KEY, fixtures);
}

/** Fresh-save / account-switch use: wipe locally without tombstoning (the cloud copy survives). */
export async function clearAllFixtures(): Promise<void> {
  await writeJson(STORAGE_KEY, []);
}

function generateId(): string {
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}
