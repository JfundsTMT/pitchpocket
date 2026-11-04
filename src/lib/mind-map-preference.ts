import { readJson, writeJson } from '@/lib/storage';

const STORAGE_KEY = 'pitchpocket.mindMapCreated.v1';

// The one-time "Create My Player Map" moment (Mind Map's entry screen) is
// gated behind this flag rather than inferred from whether any MindMapNode
// exists — a returning player with zero pinned insights yet should still
// land on their (empty) Master Map, not see the welcome card again.
export async function loadMindMapCreated(): Promise<boolean> {
  return readJson<boolean>(STORAGE_KEY, false);
}

export async function setMindMapCreated(): Promise<void> {
  await writeJson(STORAGE_KEY, true);
}

const STARRED_CATEGORIES_KEY = 'pitchpocket.mindMapStarredCategories.v1';

// A real, player-set preference (not fabricated data) — purely local for
// now; nothing downstream reorders by it yet, but it's honest state, not a
// decorative no-op.
export async function loadCategoryStar(categoryId: string): Promise<boolean> {
  const starred = await readJson<string[]>(STARRED_CATEGORIES_KEY, []);
  return starred.includes(categoryId);
}

export async function toggleCategoryStar(categoryId: string, starred: boolean): Promise<void> {
  const current = await readJson<string[]>(STARRED_CATEGORIES_KEY, []);
  const next = starred ? [...new Set([...current, categoryId])] : current.filter((id) => id !== categoryId);
  await writeJson(STARRED_CATEGORIES_KEY, next);
}
