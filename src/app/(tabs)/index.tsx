import centralArtwork from '@/assets/images/central-artwork.png';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme, CategoryColor } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { SplashScreen } from '@/features/splash/splash-screen';
import { syncNow } from '@/lib/sync';
import { useThemeVersion } from '@/providers/theme-context';

// Central/Home — rebuilt against 07_Central_Home.png, the pack's own
// "previously approved" screenshot (global instructions: use it exactly,
// don't substitute a generated alternative). That design is a static brand
// moment (hero artwork + one CTA + four quick actions), not the data-dense
// dashboard this screen was before — the per-user greeting, "Current
// focus" card and "Your week" fixture strip the earlier version showed are
// dropped here to match it. Nothing they linked to was removed from the
// app: current focus is still visible on My Pro's Development tab and
// Mind Map; the week/fixture view is still the Fixtures tab's job. This
// screen no longer reads profile/fixtures/history/focus-block data at all
// (nothing here displays it any more) — it still kicks off a background
// sync on focus so other tabs see fresh data, but doesn't block its own
// render on that round-trip the way the old data-dense layout had to.
// Source art is 930×932px (founder-supplied full-resolution original,
// cropped shorter than its first pass, plus trimmed spacing below, so the
// whole screen — hero, "Start your journey" card, and all four quick
// actions — fits in one viewport with a comfortable margin on an actual
// phone, not just in the web preview used to verify it (which has no
// bottom-safe-area/home-indicator inset eating into the same space).
// Explicit pixel height is computed from the live screen width rather than
// CSS `aspectRatio`, which behaved inconsistently inside this ScrollView on
// a real device even though it measured correctly on web.
const ARTWORK_ASPECT_RATIO = 930 / 932;

export default function HomeScreen() {
  const { status } = useOnboardingGate();
  const windowWidth = useWindowDimensions().width;
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      syncNow();
    }, [status]),
  );

  if (status === 'loading') {
    return <SplashScreen />;
  }

  if (status === 'needed') {
    return <Redirect href="/welcome" />;
  }

  const openDebrief = () => router.push('/debrief');

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.welcomeLine}>Welcome to</Text>
              <Text style={styles.brandLine}>PitchPocket.</Text>
              <Text style={styles.headerSub}>Your personal football development companion.</Text>
            </View>
            {/* No notification system exists yet — decorative only, not wired to a fake inbox. */}
            <View style={styles.bellButton}>
              <Ionicons name="notifications-outline" size={22} color={CareerTheme.accent} />
            </View>
          </View>

          <Image
            source={centralArtwork}
            style={{ width: windowWidth, height: windowWidth / ARTWORK_ASPECT_RATIO }}
            resizeMode="cover"
          />

          <AnimatedPressable
            onPress={openDebrief}
            style={styles.journeyCard}
            accessibilityRole="button"
            accessibilityLabel="Start your journey — have a conversation with Echo">
            <View style={styles.journeyIcon}>
              <Ionicons name="chatbubbles-outline" size={22} color={CareerTheme.accent} />
            </View>
            <View style={styles.journeyDivider} />
            <View style={styles.journeyTextBlock}>
              <Text style={styles.journeyTitle}>Start your journey</Text>
              <Text style={styles.journeyBody}>
                Have a conversation with Echo to talk about your game, a challenge or anything on your mind.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={CareerTheme.accent} />
          </AnimatedPressable>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
            <View style={styles.actionRow}>
              <QuickAction
                color={CategoryColor.blue}
                icon="chatbubble-ellipses-outline"
                label={'New\ndebrief'}
                onPress={openDebrief}
              />
              <QuickAction
                color={CategoryColor.red}
                icon="help-circle-outline"
                label={'Ask a\nquestion'}
                onPress={openDebrief}
              />
              <QuickAction
                color={CareerTheme.accent}
                icon="create-outline"
                label={'Create\na plan'}
                onPress={() => router.push('/flow-guide')}
              />
              <QuickAction
                color={CategoryColor.green}
                icon="compass-outline"
                label={'Explore\ninsights'}
                onPress={() => router.push('/mind-map')}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function QuickAction({
  color,
  icon,
  label,
  onPress,
}: {
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <AnimatedPressable
      onPress={onPress}
      style={[styles.actionCard, { backgroundColor: `${color}1F`, borderColor: `${color}66` }]}
      accessibilityRole="button"
      accessibilityLabel={label.replace('\n', ' ')}>
      <View style={[styles.actionIconChip, { backgroundColor: `${color}33`, borderColor: color }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </AnimatedPressable>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    safeArea: {
      flex: 1,
    },
    content: {
      paddingBottom: Spacing.six,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.three,
      paddingTop: Spacing.one,
      paddingBottom: Spacing.two,
    },
    headerText: {
      flex: 1,
      gap: 2,
    },
    welcomeLine: {
      color: CareerTheme.text,
      fontSize: 26,
      fontWeight: '800',
      lineHeight: 31,
    },
    brandLine: {
      color: CareerTheme.accent,
      fontSize: 26,
      fontWeight: '800',
      lineHeight: 31,
    },
    headerSub: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      marginTop: Spacing.one,
      lineHeight: 19,
    },
    bellButton: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    journeyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
      marginHorizontal: Spacing.three,
      marginTop: -Spacing.two,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      borderRadius: 18,
      padding: Spacing.three,
    },
    journeyIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      backgroundColor: CareerTheme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    journeyDivider: {
      width: StyleSheet.hairlineWidth,
      alignSelf: 'stretch',
      backgroundColor: CareerTheme.border,
    },
    journeyTextBlock: {
      flex: 1,
      gap: 3,
    },
    journeyTitle: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '800',
    },
    journeyBody: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    section: {
      gap: Spacing.two,
      paddingHorizontal: Spacing.three,
      marginTop: Spacing.three,
    },
    sectionTitle: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '800',
    },
    actionRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    actionCard: {
      flex: 1,
      alignItems: 'center',
      gap: Spacing.one,
      borderRadius: 16,
      borderWidth: 1,
      paddingVertical: Spacing.three,
      paddingHorizontal: 4,
    },
    actionIconChip: {
      width: 36,
      height: 36,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionLabel: {
      fontSize: 11,
      fontWeight: '700',
      textAlign: 'center',
      lineHeight: 14,
    },
  });
}
