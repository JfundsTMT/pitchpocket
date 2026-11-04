import { readJson, writeJson } from '@/lib/storage';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'pitchpocket.themeMode.v1';

export async function loadThemeMode(): Promise<ThemeMode> {
  const stored = await readJson<string>(STORAGE_KEY, 'dark');
  return stored === 'light' ? 'light' : 'dark';
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await writeJson(STORAGE_KEY, mode);
}
