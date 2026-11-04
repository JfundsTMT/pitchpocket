import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionCard } from '@/components/action-card';
import { AnimatedPressable } from '@/components/animated-pressable';
import { SegmentedPills } from '@/components/segmented-pills';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { loadDebriefHistory, type DebriefRecord } from '@/lib/debrief-history';
import { deleteFixture, loadFixtures, type Fixture } from '@/lib/fixtures';
import { SESSION_TYPES } from '@/lib/session-types';
import { useThemeVersion } from '@/providers/theme-context';

type FixturesTab = 'upcoming' | 'past';

export function FixturesListScreen() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [history, setHistory] = useState<DebriefRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<FixturesTab>('upcoming');
  // Date.now() is impure to call during render (flagged under the React
  // Compiler-aligned lint rules SDK 58 brought in — even inside useMemo).
  // Computed here, in the effect that already reloads fixtures, so the
  // upcoming/past split still refreshes each time the screen refocuses.
  const [now, setNow] = useState(() => Date.now());
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadFixtures(), loadDebriefHistory()]).then(([loadedFixtures, loadedHistory]) => {
        setFixtures(loadedFixtures);
        setHistory(loadedHistory);
        setNow(Date.now());
        setLoaded(true);
      });
    }, []),
  );

  function confirmDelete(fixture: Fixture) {
    Alert.alert('Delete fixture', `Remove ${titleFor(fixture)} from your fixtures? This can't be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteFixture(fixture.id);
          setFixtures((current) => current.filter((f) => f.id !== fixture.id));
        },
      },
    ]);
  }

  function openAddFixturePicker() {
    Alert.alert(
      'Add a fixture',
      'What are you adding?',
      [
        ...SESSION_TYPES.map((type) => ({
          text: type.label,
          onPress: () => router.push({ pathname: '/add-fixture', params: { sessionType: type.id } }),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ],
    );
  }

  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const debriefedFixtureIds = new Set(history.map((r) => r.fixtureId).filter(Boolean));
  const upcoming = fixtures.filter((f) => new Date(f.date).getTime() >= now).sort((a, b) => a.date.localeCompare(b.date));
  const past = fixtures.filter((f) => new Date(f.date).getTime() < now).sort((a, b) => b.date.localeCompare(a.date));
  const visible = tab === 'upcoming' ? upcoming : past;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Fixtures</Text>
          <Text style={styles.subtitle}>Your games and training sessions.</Text>

          <SegmentedPills
            value={tab}
            onChange={setTab}
            options={[
              { value: 'upcoming', label: 'Upcoming' },
              { value: 'past', label: 'Past' },
            ]}
          />

          {visible.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconOuter}>
                <View style={styles.emptyIconInner} />
              </View>
              <Text style={styles.emptyTitle}>{tab === 'upcoming' ? 'No fixtures yet' : 'No past fixtures yet'}</Text>
              <Text style={styles.emptyBody}>
                {tab === 'upcoming'
                  ? 'Add upcoming games or training sessions to keep everything in one place.'
                  : 'Fixtures move here automatically once their date has passed.'}
              </Text>
              {tab === 'upcoming' ? (
                <AnimatedPressable
                  onPress={openAddFixturePicker}
                  style={styles.emptyCta}
                  accessibilityRole="button"
                  accessibilityLabel="Add a fixture">
                  <Text style={styles.emptyCtaText}>Add a fixture</Text>
                </AnimatedPressable>
              ) : null}
            </View>
          ) : (
            visible.map((fixture) => {
              const debriefed = debriefedFixtureIds.has(fixture.id);
              const date = new Date(fixture.date);
              return (
                <View key={fixture.id} style={styles.row}>
                  <View style={styles.rowTop}>
                    <View style={styles.dateBlock}>
                      <Text style={styles.dateWeekday}>{date.toLocaleDateString(undefined, { weekday: 'short' })}</Text>
                      <Text style={styles.dateDay}>{date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</Text>
                    </View>
                    <View style={styles.rowMain}>
                      <Text style={styles.rowTitle}>{titleFor(fixture)}</Text>
                      <Text style={styles.rowDate}>
                        {formatTime(date)}
                        {fixture.endDate ? ` – ${formatTime(new Date(fixture.endDate))}` : ''}
                      </Text>
                      {fixture.location ? <Text style={styles.rowMeta}>{fixture.location}</Text> : null}
                      {fixture.competition && !(fixture.type === 'casual' && !fixture.opponent) ? (
                        <Text style={styles.rowMeta}>
                          {fixture.type === 'training' ? `Focus: ${fixture.competition}` : fixture.competition}
                        </Text>
                      ) : null}
                    </View>
                    {fixture.type === 'competitive' ? (
                      <Ionicons name="shirt-outline" size={22} color={CareerTheme.textMuted} />
                    ) : null}
                    <AnimatedPressable
                      onPress={() => confirmDelete(fixture)}
                      hitSlop={8}
                      style={styles.deleteButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${titleFor(fixture)}`}>
                      <Ionicons name="trash-outline" size={16} color={CareerTheme.textMuted} />
                    </AnimatedPressable>
                  </View>
                  {tab === 'past' ? (
                    debriefed ? (
                      <View style={styles.debriefedTag}>
                        <Text style={styles.debriefedTagText}>DEBRIEFED</Text>
                      </View>
                    ) : (
                      <AnimatedPressable
                        onPress={() => router.push({ pathname: '/debrief', params: { fixtureId: fixture.id } })}
                        style={styles.debriefButton}
                        accessibilityRole="button"
                        accessibilityLabel={`Debrief ${titleFor(fixture)} with Echo`}>
                        <Text style={styles.debriefButtonText}>DEBRIEF WITH ECHO</Text>
                      </AnimatedPressable>
                    )
                  ) : fixture.type === 'competitive' ? (
                    <AnimatedPressable
                      onPress={() => router.push('/flow-guide')}
                      style={styles.prepareButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Prepare for ${titleFor(fixture)}`}>
                      <Text style={styles.prepareButtonText}>PRE-MATCH RESET</Text>
                    </AnimatedPressable>
                  ) : null}
                </View>
              );
            })
          )}

          {visible.length > 0 ? (
            <>
              <Text style={styles.addNewLabel}>Add new</Text>
              {SESSION_TYPES.map((type) => (
                <ActionCard
                  key={type.id}
                  title={type.label}
                  icon={type.icon}
                  iconColor={type.color}
                  onPress={() => router.push({ pathname: '/add-fixture', params: { sessionType: type.id } })}
                />
              ))}
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function titleFor(fixture: Fixture): string {
  if (fixture.opponent) return `vs ${fixture.opponent}`;
  if (fixture.type === 'training') return 'Training';
  if (fixture.type === 'casual') return fixture.competition || 'Casual game';
  return 'Competitive match';
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    centered: { alignItems: 'center', justifyContent: 'center' },
    safeArea: { flex: 1 },
    content: {
      padding: Spacing.three,
      gap: Spacing.two,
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
      marginBottom: Spacing.one,
    },
    emptyCard: {
      alignItems: 'center',
      backgroundColor: CareerTheme.surface,
      borderRadius: 20,
      padding: Spacing.five,
      marginTop: Spacing.two,
      gap: Spacing.one,
    },
    emptyIconOuter: {
      width: 64,
      height: 64,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.three,
    },
    emptyIconInner: {
      width: 28,
      height: 28,
      borderRadius: 4,
      backgroundColor: CareerTheme.accent,
    },
    emptyTitle: {
      color: CareerTheme.text,
      fontSize: 20,
      fontWeight: '800',
    },
    emptyBody: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      marginBottom: Spacing.three,
    },
    emptyCta: {
      width: '100%',
      backgroundColor: CareerTheme.accent,
      borderRadius: 14,
      paddingVertical: Spacing.three,
      alignItems: 'center',
    },
    emptyCtaText: {
      color: CareerTheme.accentText,
      fontSize: 16,
      fontWeight: '800',
    },
    row: {
      backgroundColor: CareerTheme.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.two,
    },
    rowTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    dateBlock: {
      width: 52,
      alignItems: 'center',
    },
    dateWeekday: {
      color: CareerTheme.textMuted,
      fontSize: 11,
      fontWeight: '700',
    },
    dateDay: {
      color: CareerTheme.text,
      fontSize: 14,
      fontWeight: '800',
      marginTop: 1,
    },
    rowMain: {
      flex: 1,
      gap: 2,
    },
    rowTitle: {
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '800',
    },
    rowDate: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    rowMeta: {
      color: CareerTheme.textMuted,
      fontSize: 12,
    },
    deleteButton: {
      padding: 4,
    },
    debriefedTag: {
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: CareerTheme.border,
      borderRadius: 999,
      paddingVertical: 3,
      paddingHorizontal: Spacing.two,
    },
    debriefedTagText: {
      color: CareerTheme.textSecondary,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    debriefButton: {
      backgroundColor: CareerTheme.accent,
      borderRadius: 12,
      paddingVertical: Spacing.two,
      alignItems: 'center',
    },
    debriefButtonText: {
      color: CareerTheme.accentText,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 0.8,
    },
    prepareButton: {
      borderWidth: 1,
      borderColor: CareerTheme.accent,
      borderRadius: 12,
      paddingVertical: Spacing.two,
      alignItems: 'center',
    },
    prepareButtonText: {
      color: CareerTheme.accent,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 0.8,
    },
    addNewLabel: {
      color: CareerTheme.text,
      fontSize: 16,
      fontWeight: '800',
      marginTop: Spacing.three,
      marginBottom: Spacing.one,
    },
  });
}
