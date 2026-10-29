import { BlurView } from 'expo-blur';
import { Link, Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Hub } from '@/constants/hub-palette';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { AGE_BRACKETS, FEET } from '@/features/onboarding/onboarding-options';
import { loadDebriefHistory, type DebriefRecord } from '@/lib/debrief-history';
import { loadFixtures, type Fixture } from '@/lib/fixtures';
import { loadFocusBlocks, type FocusBlock } from '@/lib/focus-blocks';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { syncNow } from '@/lib/sync';

const DAY_MS = 24 * 60 * 60 * 1000;
const STRIP_DAYS = 5;

export default function HomeScreen() {
  const { status, resetOnboarding } = useOnboardingGate();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [history, setHistory] = useState<DebriefRecord[]>([]);
  const [focusBlocks, setFocusBlocks] = useState<FocusBlock[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      let cancelled = false;
      const loadAll = () =>
        Promise.all([loadPlayerProfile(), loadFixtures(), loadDebriefHistory(), loadFocusBlocks()]).then(
          ([loadedProfile, loadedFixtures, loadedHistory, loadedFocusBlocks]) => {
            if (cancelled) return;
            setProfile(loadedProfile);
            setFixtures(loadedFixtures);
            setHistory(loadedHistory);
            setFocusBlocks(loadedFocusBlocks);
            setDataLoaded(true);
          },
        );
      loadAll();
      // Background sync after the local render; reload only if it pulled
      // anything new — the network is never on the critical path.
      syncNow().then(({ changed }) => {
        if (changed && !cancelled) loadAll();
      });
      return () => {
        cancelled = true;
      };
    }, [status]),
  );

  if (status === 'loading') {
    return null;
  }

  if (status === 'needed') {
    return <Redirect href="/onboarding" />;
  }

  if (!dataLoaded || !profile) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const identity = resolvePlayerContext(profile);
  const activeFocusBlocks = focusBlocks.filter((b) => b.status === 'active');
  const { upcomingFixture, fixtureNeedingDebrief } = deriveFixtureState(fixtures, history);
  const nextFixture = fixtureNeedingDebrief ?? upcomingFixture;
  const stripDays = buildCalendarStrip(nextFixture?.date ?? null);
  const heroHeadline = fixtureNeedingDebrief ? 'FULL TIME' : nextFixture ? 'MATCHDAY' : 'ADVANCE';
  const monthAnchor = nextFixture ? new Date(nextFixture.date) : new Date();
  const positionCode = profile.position.replace('_', '/');
  const ageLabel = AGE_BRACKETS.find((b) => b.id === profile.ageBracket)?.label ?? '—';
  const footLabel = FEET.find((f) => f.id === profile.foot)?.label ?? '—';

  const openDebrief = () =>
    router.push({
      pathname: '/debrief',
      params: fixtureNeedingDebrief ? { fixtureId: fixtureNeedingDebrief.id } : {},
    });

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Identity — alone, compact. Deeper stats live on the My Pro tab now. */}
          <View style={styles.topRow}>
            <BlurView intensity={45} tint="dark" style={styles.identityCard}>
              <View style={styles.crestSmall}>
                <Text style={styles.crestText}>{positionCode}</Text>
              </View>
              <View style={styles.plateTextBlock}>
                <Text style={styles.plateName} numberOfLines={1}>
                  {identity.archetypeName}
                </Text>
                <Text style={styles.plateSub} numberOfLines={1}>
                  {identity.level}
                </Text>
              </View>
            </BlurView>
          </View>
          <Text style={styles.ticker} numberOfLines={1}>
            “{identity.ambition}”
          </Text>

          {/* Hero advance panel — compact week strip + compose bar */}
          <BlurView intensity={50} tint="dark" style={styles.hero}>
            <View style={styles.heroHeader}>
              <Text style={styles.heroHeadline}>{heroHeadline}</Text>
              <Text style={styles.heroMonth}>{formatMonthYear(monthAnchor)}</Text>
            </View>
            <View style={styles.stripRow}>
              {stripDays.map((day) => (
                <View key={day.date.toISOString()} style={styles.stripCell}>
                  <Text style={[styles.stripWeekday, day.isMatchday && styles.stripMatchText]}>
                    {formatWeekday(day.date)}
                  </Text>
                  <Text style={[styles.stripNumber, day.isMatchday && styles.stripMatchText]}>
                    {day.date.getDate()}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.heroRule} />
            {nextFixture ? (
              <>
                <Text style={styles.heroOpponent}>vs {nextFixture.opponent}</Text>
                {nextFixture.competition ? <Text style={styles.heroMeta}>{nextFixture.competition}</Text> : null}
              </>
            ) : (
              <Text style={styles.heroMeta}>No fixture set yet.</Text>
            )}

            {/* Compose bar — a small white space to talk or record, not a shouty button */}
            <AnimatedPressable
              onPress={openDebrief}
              style={styles.composeBar}
              accessibilityRole="button"
              accessibilityLabel="Debrief with Echo — type or record">
              <Text style={styles.composePlaceholder} numberOfLines={1}>
                Talk to Echo, or hit record…
              </Text>
              <View style={styles.micButton}>
                <View style={styles.micBody} />
              </View>
            </AnimatedPressable>

            {upcomingFixture && !fixtureNeedingDebrief ? (
              <AnimatedPressable
                onPress={() => router.push('/pre-match-reset')}
                style={styles.heroGhostButton}
                accessibilityRole="button"
                accessibilityLabel="Pre-match reset">
                <Text style={styles.heroGhostButtonText}>PRE-MATCH RESET</Text>
              </AnimatedPressable>
            ) : null}
            {!nextFixture ? (
              <Link href="/add-fixture" asChild>
                <AnimatedPressable style={styles.heroGhostButton} accessibilityRole="button" accessibilityLabel="Add a fixture">
                  <Text style={styles.heroGhostButtonText}>ADD YOUR NEXT FIXTURE</Text>
                </AnimatedPressable>
              </Link>
            ) : null}
          </BlurView>

          {/* My Pro + Training Focus — same pair that's on the My Pro tab, kept
              here too for the at-a-glance version on Central. */}
          <View style={styles.statsRow}>
            <BlurView intensity={30} tint="light" style={styles.lightCardCompact}>
              <View style={styles.lightCardTint} />
              <Text style={styles.lightCardTitle}>MY PRO</Text>
              <Text style={styles.proPosition}>{positionCode}</Text>
              <StatRow label="Level" value={identity.level} />
              <StatRow label="Age" value={ageLabel} />
              <StatRow label="Foot" value={footLabel} />
            </BlurView>

            <Link href="/mind-map" asChild>
              <AnimatedPressable style={styles.lightCardCompact} accessibilityRole="button" accessibilityLabel="Training focus">
                <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
                <View style={styles.lightCardTint} />
                <Text style={styles.lightCardTitle}>TRAINING FOCUS</Text>
                {activeFocusBlocks.length > 0 ? (
                  <Text style={styles.trainingCompactItem} numberOfLines={1}>
                    {'•'} {activeFocusBlocks[0].label}
                  </Text>
                ) : (
                  <Text style={styles.trainingCompactEmpty} numberOfLines={2}>
                    Pin an insight to start one.
                  </Text>
                )}
              </AnimatedPressable>
            </Link>
          </View>

          {/* Apple Health — placeholder only. Real HealthKit/Health Connect
              wiring is stage 8 (needs a paid Apple Developer account and a
              custom dev build, neither in place yet); this just holds the
              section's place so the layout is ready when it lands. */}
          <BlurView intensity={30} tint="light" style={styles.healthCard}>
            <View style={styles.lightCardTint} />
            <View style={styles.healthHeader}>
              <Text style={styles.lightCardTitle}>APPLE HEALTH</Text>
              <View style={styles.soonPill}>
                <Text style={styles.soonPillText}>SOON</Text>
              </View>
            </View>
            <Text style={styles.healthBody}>
              Steps, sessions, and recovery will show up here to back up what you tell Echo — corroborating
              evidence, not a score on your football.
            </Text>
          </BlurView>

          {/* Footer control hints — Mind Map dropped: it's a bottom tab now, having
              it here too was pure redundancy. */}
          <View style={styles.hintRow}>
            <AnimatedPressable onPress={openDebrief} style={styles.hint} accessibilityRole="button" accessibilityLabel="Debrief">
              <View style={styles.hintKey}>
                <Text style={styles.hintKeyText}>D</Text>
              </View>
              <Text style={styles.hintLabel}>Debrief</Text>
            </AnimatedPressable>
            <Link href="/fixtures" asChild>
              <AnimatedPressable style={styles.hint} accessibilityRole="button" accessibilityLabel="Fixtures">
                <View style={styles.hintKey}>
                  <Text style={styles.hintKeyText}>F</Text>
                </View>
                <Text style={styles.hintLabel}>Fixtures</Text>
              </AnimatedPressable>
            </Link>
            <Link href="/flow-recipe" asChild>
              <AnimatedPressable style={styles.hint} accessibilityRole="button" accessibilityLabel="Flow recipe">
                <View style={styles.hintKey}>
                  <Text style={styles.hintKeyText}>R</Text>
                </View>
                <Text style={styles.hintLabel}>Recipe</Text>
              </AnimatedPressable>
            </Link>
            <Link href="/account" asChild>
              <AnimatedPressable style={styles.hint} accessibilityRole="button" accessibilityLabel="Account and backup">
                <View style={styles.hintKey}>
                  <Text style={styles.hintKeyText}>A</Text>
                </View>
                <Text style={styles.hintLabel}>Account</Text>
              </AnimatedPressable>
            </Link>
          </View>

          {__DEV__ ? (
            <AnimatedPressable
              onPress={resetOnboarding}
              style={styles.devResetButton}
              accessibilityRole="button"
              accessibilityLabel="Reset onboarding (dev)">
              <Text style={styles.devResetText}>Reset onboarding (dev)</Text>
            </AnimatedPressable>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function deriveFixtureState(fixtures: Fixture[], history: DebriefRecord[]) {
  const now = Date.now();
  const debriefedFixtureIds = new Set(history.map((r) => r.fixtureId).filter(Boolean));

  const past = fixtures
    .filter((f) => new Date(f.date).getTime() < now)
    .sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = fixtures
    .filter((f) => new Date(f.date).getTime() >= now)
    .sort((a, b) => a.date.localeCompare(b.date));

  const fixtureNeedingDebrief = past.find((f) => !debriefedFixtureIds.has(f.id));

  return {
    upcomingFixture: upcoming[0],
    fixtureNeedingDebrief,
  };
}

// Five-day window ending on the matchday, matching the console advance strip
// where the fixture sits at the end of the visible week. With no fixture the
// strip just shows the next five days, nothing highlighted.
function buildCalendarStrip(matchIso: string | null): { date: Date; isMatchday: boolean }[] {
  const anchor = matchIso ? new Date(matchIso) : new Date();
  return Array.from({ length: STRIP_DAYS }, (_, i) => {
    const offset = matchIso ? i - (STRIP_DAYS - 1) : i;
    return {
      date: new Date(anchor.getTime() + offset * DAY_MS),
      isMatchday: matchIso !== null && i === STRIP_DAYS - 1,
    };
  });
}

function formatWeekday(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function formatMonthYear(date: Date): string {
  return `${date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()} ${date.getFullYear()}`;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Hub.field,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  topRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  identityCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 16,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    overflow: 'hidden',
  },
  crestSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CareerTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crestText: {
    color: CareerTheme.accent,
    fontSize: 11,
    fontWeight: '900',
  },
  plateTextBlock: {
    flexShrink: 1,
    gap: 1,
  },
  plateName: {
    color: CareerTheme.text,
    fontSize: 14,
    fontWeight: '800',
  },
  plateSub: {
    color: CareerTheme.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  ticker: {
    color: CareerTheme.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
  hero: {
    borderRadius: 22,
    padding: Spacing.three,
    gap: Spacing.two,
    overflow: 'hidden',
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  heroHeadline: {
    color: CareerTheme.accent,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 1,
  },
  heroMonth: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  // Compact two-line day cells — no separate crest badge underneath, which
  // was most of the strip's old height. Matchday reads by color alone.
  stripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stripCell: {
    alignItems: 'center',
    gap: 1,
    width: 44,
  },
  stripWeekday: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: '700',
  },
  stripNumber: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '700',
  },
  stripMatchText: {
    color: CareerTheme.accent,
  },
  heroRule: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  heroOpponent: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  heroMeta: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    fontWeight: '600',
  },
  // The compose bar — a small white space to talk or record, replacing what
  // used to be a shouty full-width CTA.
  composeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'rgba(238,241,248,0.94)',
    borderRadius: 24,
    paddingVertical: 6,
    paddingLeft: Spacing.three,
    paddingRight: 6,
    marginTop: Spacing.one,
  },
  composePlaceholder: {
    flex: 1,
    color: Hub.cardSubtle,
    fontSize: 13,
    fontWeight: '600',
  },
  micButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Hub.cardInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBody: {
    width: 8,
    height: 13,
    borderRadius: 4,
    backgroundColor: Hub.cardLight,
  },
  heroGhostButton: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 10,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  heroGhostButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  // Shared by My Pro and Training Focus — same light-glass material so the
  // paired row reads as one matched set, not two different card styles.
  lightCardCompact: {
    flex: 1,
    borderRadius: 16,
    padding: Spacing.two,
    gap: 0,
    overflow: 'hidden',
  },
  // BlurView's "light" tint on iOS blurs whatever dark content sits behind
  // it, so without bright background art the card reads as dull grey. This
  // opaque-ish tint sits under the content to guarantee a genuinely light
  // card regardless of what's behind the blur.
  lightCardTint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(238,241,248,0.88)',
  },
  lightCardTitle: {
    color: Hub.cardInk,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  proPosition: {
    color: Hub.cardInk,
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    gap: Spacing.two,
  },
  statLabel: {
    color: Hub.cardSubtle,
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    color: Hub.cardInk,
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
    textAlign: 'right',
  },
  trainingCompactItem: {
    color: Hub.cardInk,
    fontSize: 12,
    fontWeight: '700',
  },
  trainingCompactEmpty: {
    color: Hub.cardSubtle,
    fontSize: 11,
    lineHeight: 14,
  },
  healthCard: {
    borderRadius: 18,
    padding: Spacing.three,
    overflow: 'hidden',
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  soonPill: {
    borderWidth: 1,
    borderColor: Hub.cardSubtle,
    borderRadius: 999,
    paddingVertical: 2,
    paddingHorizontal: Spacing.two,
  },
  soonPillText: {
    color: Hub.cardSubtle,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  healthBody: {
    color: Hub.cardSubtle,
    fontSize: 13,
    lineHeight: 19,
  },
  hintRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.three,
    marginTop: Spacing.one,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  hintKey: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: Hub.cardRule + '33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintKeyText: {
    color: CareerTheme.text,
    fontSize: 11,
    fontWeight: '900',
  },
  hintLabel: {
    color: CareerTheme.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  devResetButton: {
    alignItems: 'center',
    padding: Spacing.two,
  },
  devResetText: {
    color: CareerTheme.textMuted,
    fontSize: 13,
  },
});
