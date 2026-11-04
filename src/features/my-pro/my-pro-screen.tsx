import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionCard } from '@/components/action-card';
import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { AGE_BRACKETS } from '@/features/onboarding/onboarding-options';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

type ProRoute = '/my-pro/overview' | '/my-pro/development' | '/my-pro/health' | '/my-pro/playing-style' | '/my-pro/goals';

const SECTIONS: { label: string; route: ProRoute; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Overview', route: '/my-pro/overview', icon: 'grid-outline' },
  { label: 'Development', route: '/my-pro/development', icon: 'trending-up-outline' },
  { label: 'Health & recovery', route: '/my-pro/health', icon: 'heart-outline' },
  { label: 'Playing style', route: '/my-pro/playing-style', icon: 'football-outline' },
  { label: 'Goals & ambitions', route: '/my-pro/goals', icon: 'flag-outline' },
];

// My Pro — rebuilt as the hub 09_My_Pro.png is: a profile summary plus
// five navigable rows, each its own screen, not the three inline segmented
// tabs this used to be.
//
// The reference shows this hub's EMPTY-profile state (placeholder avatar,
// "Your profile is empty", a "Complete profile" CTA) — that state can't
// actually occur here: the onboarding gate above this screen already
// requires name/position/level/archetype/ambitions before any tab is
// reachable, so a player literally cannot land on My Pro without a
// complete profile. Showing the real populated identity below instead of
// a permanently-dead empty-state branch, per the "no fabricated/unreachable
// states" instruction.
export function MyProScreen() {
  const { status } = useOnboardingGate();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      loadPlayerProfile().then((loadedProfile) => {
        setProfile(loadedProfile);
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
  const displayName = profile.name?.trim() || identity.archetypeName;
  const ageBracketLabel = AGE_BRACKETS.find((a) => a.id === profile.ageBracket)?.label;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>My Pro</Text>
          <Text style={styles.subtitle}>Your personal player profile.</Text>

          <AnimatedPressable
            onPress={() => router.push('/account')}
            style={styles.profileCard}
            accessibilityRole="button"
            accessibilityLabel="Edit profile">
            <View style={styles.profileAvatar}>
              <Ionicons name="person" size={26} color={CareerTheme.accent} />
            </View>
            <View style={styles.profileTextBlock}>
              <Text style={styles.profileName}>{displayName}</Text>
              <Text style={styles.profileMeta} numberOfLines={1}>
                {ageBracketLabel ? `${ageBracketLabel} · ` : ''}
                {identity.positionLabel} · {identity.level}
              </Text>
            </View>
            <View style={styles.editChip}>
              <Text style={styles.editChipText}>Edit</Text>
            </View>
          </AnimatedPressable>

          {SECTIONS.map((section) => (
            <ActionCard
              key={section.route}
              title={section.label}
              icon={section.icon}
              onPress={() => router.push(section.route)}
            />
          ))}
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
      gap: Spacing.three,
      paddingBottom: Spacing.six,
    },
    title: {
      color: CareerTheme.text,
      fontSize: 26,
      fontWeight: '800',
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      marginTop: -Spacing.two,
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
      backgroundColor: CareerTheme.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
      borderRadius: 16,
      padding: Spacing.three,
    },
    profileAvatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: CareerTheme.accentMuted,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileTextBlock: { flex: 1 },
    profileName: {
      color: CareerTheme.text,
      fontSize: 18,
      fontWeight: '800',
    },
    profileMeta: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
    editChip: {
      backgroundColor: CareerTheme.surfaceRaised,
      borderRadius: 12,
      paddingVertical: 6,
      paddingHorizontal: 12,
    },
    editChipText: {
      color: CareerTheme.text,
      fontSize: 12,
      fontWeight: '700',
    },
  });
}
