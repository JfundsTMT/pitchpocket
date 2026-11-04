import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { EntryScreen } from '@/features/mind-map/entry-screen';
import { MasterMapScreen } from '@/features/mind-map/master-map-screen';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadMindMapCreated, setMindMapCreated } from '@/lib/mind-map-preference';
import { useThemeVersion } from '@/providers/theme-context';

// Mind Map's tab root. Routes between two real states — EntryScreen before
// the player has ever tapped "Create My Player Map", MasterMapScreen (the
// Map/Insights toggle) after — rather than opening straight into a
// standalone skill graph. See docs/memory: this supersedes the earlier
// flat 5-node wheel; category/concept drill-down lives in
// category-map-screen.tsx / concept-screen.tsx, pushed outside the tabs.
export function MindMapScreen() {
  const { status } = useOnboardingGate();
  const [created, setCreated] = useState<boolean | null>(null);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      loadMindMapCreated().then(setCreated);
    }, [status]),
  );

  if (status === 'loading' || (status === 'complete' && created === null)) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }
  if (status === 'needed') return <Redirect href="/welcome" />;

  async function handleCreate() {
    await setMindMapCreated();
    setCreated(true);
  }

  return created ? <MasterMapScreen /> : <EntryScreen onCreate={handleCreate} />;
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    centered: { alignItems: 'center', justifyContent: 'center' },
  });
}
