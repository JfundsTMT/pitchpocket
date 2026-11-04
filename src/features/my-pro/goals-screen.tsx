import { Ionicons } from '@expo/vector-icons';
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { SurfaceCard } from '@/components/surface-card';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

// My Pro → Goals & ambitions. Not in the 15-screen reference pack (no
// mockup to match) — the real ambitions picked at onboarding, listed
// plainly, rather than a fabricated design.
export function GoalsScreen() {
  const { status } = useOnboardingGate();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      loadPlayerProfile().then((p) => {
        setProfile(p);
        setLoaded(true);
      });
    }, [status]),
  );

  if (status === 'loading') return null;
  if (status === 'needed') return <Redirect href="/welcome" />;
  if (!loaded || !profile) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Goals & ambitions" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>What you told Echo you&apos;re chasing</Text>
          {profile.ambitions.length === 0 ? (
            <SurfaceCard style={styles.emptyCard}>
              <Text style={styles.emptyText}>No ambitions set yet.</Text>
            </SurfaceCard>
          ) : (
            <SurfaceCard>
              {profile.ambitions.map((ambition, index) => (
                <View key={ambition} style={[styles.row, index === profile.ambitions.length - 1 && styles.rowLast]}>
                  <Ionicons name="flag-outline" size={18} color={CareerTheme.accent} />
                  <Text style={styles.rowText}>{ambition}</Text>
                </View>
              ))}
            </SurfaceCard>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    centered: { alignItems: 'center', justifyContent: 'center' },
    safeArea: { flex: 1 },
    content: {
      padding: Spacing.three,
      gap: Spacing.two,
      paddingBottom: Spacing.six,
    },
    sectionTitle: {
      color: CareerTheme.text,
      fontSize: 16,
      fontWeight: '800',
    },
    emptyCard: { padding: Spacing.three },
    emptyText: {
      color: CareerTheme.textMuted,
      fontSize: 13,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      padding: Spacing.three,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: CareerTheme.border,
    },
    rowLast: { borderBottomWidth: 0 },
    rowText: {
      flex: 1,
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
