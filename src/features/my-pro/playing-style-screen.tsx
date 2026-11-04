import { Ionicons } from '@expo/vector-icons';
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { SurfaceCard } from '@/components/surface-card';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { ARCHETYPES } from '@/features/onboarding/archetypes';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

// My Pro → Playing style. Not in the 15-screen reference pack (no mockup
// to match) — real archetype data in a plain layout rather than a
// fabricated design, per the global instructions' "explain discrepancy"
// rule for anything the pack doesn't cover.
export function PlayingStyleScreen() {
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

  const identity = resolvePlayerContext(profile);
  const archetype = ARCHETYPES.find((a) => a.id === profile.primaryArchetypeId);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Playing style" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SurfaceCard style={styles.card}>
            <View style={styles.iconBadge}>
              <Ionicons name={archetype?.icon ?? 'person-outline'} size={24} color={CareerTheme.accent} />
            </View>
            <Text style={styles.archetypeName}>{identity.archetypeName}</Text>
            <Text style={styles.archetypeDescription}>{archetype?.description ?? identity.archetypeDescription}</Text>
          </SurfaceCard>

          <Text style={styles.sectionTitle}>Position</Text>
          <SurfaceCard style={styles.rowCard}>
            <Text style={styles.rowValue}>{identity.positionLabel}</Text>
          </SurfaceCard>

          <Text style={styles.sectionTitle}>Strengths</Text>
          <SurfaceCard style={styles.rowCard}>
            <Text style={styles.rowValue}>{identity.biggestStrength}</Text>
          </SurfaceCard>

          <Text style={styles.sectionTitle}>Areas to develop</Text>
          <SurfaceCard style={styles.rowCard}>
            <Text style={styles.rowValue}>{identity.greatestWeakness}</Text>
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
    card: {
      alignItems: 'center',
      padding: Spacing.four,
      gap: Spacing.one,
      marginBottom: Spacing.two,
    },
    iconBadge: {
      width: 56,
      height: 56,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      backgroundColor: CareerTheme.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.two,
    },
    archetypeName: {
      color: CareerTheme.text,
      fontSize: 19,
      fontWeight: '800',
    },
    archetypeDescription: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 19,
      marginTop: 4,
    },
    sectionTitle: {
      color: CareerTheme.textMuted,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.5,
      marginTop: Spacing.two,
    },
    rowCard: { padding: Spacing.three },
    rowValue: {
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
