import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedPills } from '@/components/segmented-pills';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useThemeVersion } from '@/providers/theme-context';

type HealthTab = 'overview' | 'health' | 'nutrition' | 'recovery';

const AREAS: { icon: keyof typeof Ionicons.glyphMap; label: string; tab: HealthTab }[] = [
  { icon: 'moon-outline', label: 'Sleep', tab: 'health' },
  { icon: 'diamond-outline', label: 'Nutrition', tab: 'nutrition' },
  { icon: 'heart-outline', label: 'Recovery', tab: 'recovery' },
  { icon: 'flash', label: 'Energy', tab: 'health' },
];

const EMPTY_COPY: Record<HealthTab, { title: string; body: string }> = {
  overview: {
    title: 'No health data yet',
    body: 'Log your sleep, nutrition and recovery when useful to get tailored guidance.',
  },
  health: {
    title: 'No sleep or energy data yet',
    body: 'Log how you slept and how your energy feels after training to get tailored guidance.',
  },
  nutrition: {
    title: 'No nutrition data yet',
    body: "Log how you're fuelling around training and matches to get tailored guidance.",
  },
  recovery: {
    title: 'No recovery data yet',
    body: 'Log how recovered you feel after sessions to get tailored guidance.',
  },
};

// My Pro → Health & Recovery (11_Health_Recovery.png). Sleep/nutrition/
// recovery/energy are explicitly "optional areas" per that screen's prompt
// doc, with no fabricated metrics — every tab renders the same honest
// empty state until a real logging/tracking feature exists (none does
// yet), just with copy specific to that area rather than one generic line
// repeated four times.
export function HealthScreen() {
  const [tab, setTab] = useState<HealthTab>('overview');
  const [exploreNotice, setExploreNotice] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const copy = EMPTY_COPY[tab];

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Health & Recovery" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>Look after your body to perform at your best.</Text>

          <SegmentedPills
            value={tab}
            onChange={(next) => {
              setTab(next);
              setExploreNotice(false);
            }}
            options={[
              { value: 'overview', label: 'Overview' },
              { value: 'health', label: 'Health' },
              { value: 'nutrition', label: 'Nutrition' },
              { value: 'recovery', label: 'Recovery' },
            ]}
          />

          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="heart-outline" size={48} color={CareerTheme.accent} />
            </View>
            <Text style={styles.emptyTitle}>{copy.title}</Text>
            <Text style={styles.emptyBody}>{copy.body}</Text>
            {exploreNotice ? <Text style={styles.exploreNotice}>Health tracking arrives in a later update.</Text> : null}
            <PrimaryButton label="Explore tracking" onPress={() => setExploreNotice(true)} style={styles.exploreButton} />
          </View>

          <Text style={styles.sectionTitle}>Areas</Text>
          <View style={styles.areasRow}>
            {AREAS.map((area) => (
              <AnimatedPressable
                key={area.label}
                onPress={() => setTab(area.tab)}
                style={styles.areaCard}
                accessibilityRole="button"
                accessibilityLabel={area.label}>
                <Ionicons name={area.icon} size={24} color={CareerTheme.accent} />
                <Text style={styles.areaLabel}>{area.label}</Text>
              </AnimatedPressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    safeArea: { flex: 1 },
    content: {
      padding: Spacing.three,
      gap: Spacing.three,
      paddingBottom: Spacing.six,
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      marginTop: -Spacing.two,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing.five,
      gap: Spacing.one,
    },
    emptyIcon: {
      marginBottom: Spacing.two,
    },
    emptyTitle: {
      color: CareerTheme.text,
      fontSize: 19,
      fontWeight: '800',
    },
    emptyBody: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      marginTop: 2,
      marginBottom: Spacing.three,
    },
    exploreNotice: {
      color: CareerTheme.accent,
      fontSize: 12,
      marginBottom: Spacing.two,
      textAlign: 'center',
    },
    exploreButton: {
      width: '100%',
      borderRadius: 16,
      paddingVertical: Spacing.three,
    },
    sectionTitle: {
      color: CareerTheme.text,
      fontSize: 20,
      fontWeight: '800',
    },
    areasRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    areaCard: {
      flex: 1,
      alignItems: 'center',
      gap: Spacing.one,
      backgroundColor: CareerTheme.surface,
      borderRadius: 14,
      paddingVertical: Spacing.three,
    },
    areaLabel: {
      color: CareerTheme.text,
      fontSize: 12,
      fontWeight: '700',
    },
  });
}
