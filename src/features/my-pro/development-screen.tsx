import { Ionicons } from '@expo/vector-icons';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { IconBadge } from '@/components/icon-badge';
import { PrimaryButton } from '@/components/primary-button';
import { ProgressBar } from '@/components/progress-bar';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedPills } from '@/components/segmented-pills';
import { SurfaceCard } from '@/components/surface-card';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadFocusBlocks, type FocusBlock } from '@/lib/focus-blocks';
import { useThemeVersion } from '@/providers/theme-context';

type DevTab = 'overview' | 'technical' | 'tactical' | 'physical' | 'mental';

const KEY_AREAS: { label: string; tab: DevTab }[] = [
  { label: 'Technical', tab: 'technical' },
  { label: 'Tactical', tab: 'tactical' },
  { label: 'Physical', tab: 'physical' },
  { label: 'Mental', tab: 'mental' },
];

const TAB_EMPTY_BODY: Record<Exclude<DevTab, 'overview'>, string> = {
  technical: "Technical insights from your debriefs will appear here once Echo's noticed a pattern.",
  tactical: "Tactical insights from your debriefs will appear here once Echo's noticed a pattern.",
  physical: "Physical insights from your debriefs will appear here once Echo's noticed a pattern.",
  mental: "Mental insights from your debriefs will appear here once Echo's noticed a pattern.",
};

// My Pro → Development (10_Development.png). "Evidence-aware empty state"
// per that screen's prompt doc — the literal empty state (bar-chart icon,
// "No development data yet", Start your first debrief CTA) only shows when
// there's genuinely no evidence; a real active focus block (from pinning an
// insight in a debrief) renders instead of being hidden behind a fake
// empty state. Technical/Tactical/Physical/Mental have no per-category
// evidence in the data model yet, so those four always render their own
// empty state — not fabricated, just honestly unimplemented.
export function DevelopmentScreen() {
  const { status } = useOnboardingGate();
  const [focusBlocks, setFocusBlocks] = useState<FocusBlock[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<DevTab>('overview');
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      loadFocusBlocks().then((blocks) => {
        setFocusBlocks(blocks);
        setLoaded(true);
      });
    }, [status]),
  );

  if (status === 'loading') return null;
  if (status === 'needed') return <Redirect href="/welcome" />;
  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const activeFocus = focusBlocks.find((b) => b.status === 'active') ?? null;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Development" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>Track your progress and focus.</Text>

          <SegmentedPills
            value={tab}
            onChange={setTab}
            options={[
              { value: 'overview', label: 'Overview' },
              { value: 'technical', label: 'Technical' },
              { value: 'tactical', label: 'Tactical' },
              { value: 'physical', label: 'Physical' },
              { value: 'mental', label: 'Mental' },
            ]}
          />

          {tab === 'overview' ? (
            activeFocus ? (
              <>
                <Text style={styles.sectionTitle}>Development focus</Text>
                <SurfaceCard style={styles.focusCard}>
                  <IconBadge name="bookmark" color={CareerTheme.accent} size={44} />
                  <View style={styles.focusTextBlock}>
                    <Text style={styles.focusCardLabel} numberOfLines={2}>
                      {activeFocus.label}
                    </Text>
                    <Text style={styles.focusCardMeta}>Started {formatRelative(activeFocus.createdAt)}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={CareerTheme.textMuted} />
                </SurfaceCard>

                <Text style={styles.sectionTitle}>Objectives</Text>
                <SurfaceCard>
                  {activeFocus.plan.map((line, index) => (
                    <View key={line} style={[styles.objectiveRow, index === activeFocus.plan.length - 1 && styles.rowLast]}>
                      <View style={styles.objectiveDot} />
                      <Text style={styles.objectiveText}>{line}</Text>
                    </View>
                  ))}
                </SurfaceCard>
              </>
            ) : (
              <EmptyState
                title="No development data yet"
                body="Your insights and progress will appear here as you use the app."
                ctaLabel="Start your first debrief"
                onPress={() => router.push('/debrief')}
              />
            )
          ) : (
            <EmptyState
              title={`No ${tab} data yet`}
              body={TAB_EMPTY_BODY[tab]}
              ctaLabel="Start your first debrief"
              onPress={() => router.push('/debrief')}
            />
          )}

          {tab === 'overview' ? (
            <>
              <Text style={styles.sectionTitle}>Key areas</Text>
              <SurfaceCard>
                {KEY_AREAS.map((area, index) => (
                  <AnimatedPressable
                    key={area.label}
                    onPress={() => setTab(area.tab)}
                    style={[styles.areaRow, index === KEY_AREAS.length - 1 && styles.rowLast]}
                    accessibilityRole="button"
                    accessibilityLabel={area.label}>
                    <Text style={styles.areaLabel}>{area.label}</Text>
                    <View style={styles.areaTrack}>
                      <ProgressBar progress={0} />
                    </View>
                  </AnimatedPressable>
                ))}
              </SurfaceCard>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function EmptyState({
  title,
  body,
  ctaLabel,
  onPress,
}: {
  title: string;
  body: string;
  ctaLabel: string;
  onPress: () => void;
}) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={styles.emptyState}>
      <Ionicons name="bar-chart-outline" size={48} color={CareerTheme.accent} style={styles.emptyIcon} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      <PrimaryButton label={ctaLabel} onPress={onPress} style={styles.emptyButton} />
    </View>
  );
}

function formatRelative(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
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
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      marginTop: -Spacing.two,
    },
    sectionTitle: {
      color: CareerTheme.text,
      fontSize: 16,
      fontWeight: '800',
    },
    focusCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
      padding: Spacing.three,
    },
    focusTextBlock: { flex: 1 },
    focusCardLabel: {
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '700',
    },
    focusCardMeta: {
      color: CareerTheme.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    objectiveRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      padding: Spacing.three,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: CareerTheme.border,
    },
    rowLast: { borderBottomWidth: 0 },
    objectiveDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: CareerTheme.accent,
    },
    objectiveText: {
      flex: 1,
      color: CareerTheme.text,
      fontSize: 14,
      lineHeight: 19,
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
    emptyButton: {
      width: '100%',
      borderRadius: 16,
      paddingVertical: Spacing.three,
    },
    areaRow: {
      gap: 8,
      padding: Spacing.three,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: CareerTheme.border,
    },
    areaLabel: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      fontWeight: '600',
    },
    areaTrack: {
      width: '100%',
    },
  });
}
