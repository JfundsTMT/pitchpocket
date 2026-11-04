import { Ionicons } from '@expo/vector-icons';
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconBadge } from '@/components/icon-badge';
import { ScreenHeader } from '@/components/screen-header';
import { SurfaceCard } from '@/components/surface-card';
import { CareerTheme, CategoryColor } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { ARCHETYPES } from '@/features/onboarding/archetypes';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadFocusBlocks, type FocusBlock } from '@/lib/focus-blocks';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

// My Pro → Overview, one of the five navigable sections 09_My_Pro.png
// lists (the other four: Development and Health & Recovery get their own
// screens in this pack too; Playing style and Goals & ambitions don't have
// a supplied mockup, so those two reuse real profile data in a minimal
// layout rather than inventing a design for them).
export function OverviewScreen() {
  const { status } = useOnboardingGate();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [focusBlocks, setFocusBlocks] = useState<FocusBlock[]>([]);
  const [loaded, setLoaded] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      Promise.all([loadPlayerProfile(), loadFocusBlocks()]).then(([loadedProfile, loadedFocusBlocks]) => {
        setProfile(loadedProfile);
        setFocusBlocks(loadedFocusBlocks);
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

  const identity = resolvePlayerContext(profile);
  const archetype = ARCHETYPES.find((a) => a.id === profile.primaryArchetypeId);
  const activeFocus = focusBlocks.find((b) => b.status === 'active') ?? null;

  const rows: { icon: keyof typeof Ionicons.glyphMap; color: string; label: string; value: string }[] = [
    { icon: 'football-outline', color: CategoryColor.green, label: 'Playing style', value: archetype?.description ?? identity.archetypeDescription },
    { icon: 'flag-outline', color: CategoryColor.blue, label: 'Main ambition', value: identity.ambition },
    {
      icon: 'bookmark-outline',
      color: CareerTheme.accent,
      label: 'Current focus',
      value: activeFocus?.label ?? 'None yet — pin an insight in a debrief to start one',
    },
    { icon: 'shirt-outline', color: CareerTheme.textSecondary, label: 'Strengths', value: identity.biggestStrength },
    { icon: 'trending-up-outline', color: CategoryColor.orange, label: 'Areas to develop', value: identity.greatestWeakness },
  ];

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Overview" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Key information</Text>
          <SurfaceCard>
            {rows.map((row, index) => (
              <View key={row.label} style={[styles.infoRow, index === rows.length - 1 && styles.infoRowLast]}>
                <IconBadge name={row.icon} color={row.color} size={32} ringed={false} />
                <View style={styles.infoTextBlock}>
                  <Text style={styles.infoLabel}>{row.label}</Text>
                  <Text style={styles.infoValue}>{row.value}</Text>
                </View>
              </View>
            ))}
          </SurfaceCard>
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
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.three,
      padding: Spacing.three,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: CareerTheme.border,
    },
    infoRowLast: { borderBottomWidth: 0 },
    infoTextBlock: { flex: 1 },
    infoLabel: {
      color: CareerTheme.textMuted,
      fontSize: 12,
      marginBottom: 2,
    },
    infoValue: {
      color: CareerTheme.text,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 19,
    },
  });
}
