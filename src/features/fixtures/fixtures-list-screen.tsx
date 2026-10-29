import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { loadDebriefHistory, type DebriefRecord } from '@/lib/debrief-history';
import { deleteFixture, loadFixtures, type Fixture } from '@/lib/fixtures';

export function FixturesListScreen() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [history, setHistory] = useState<DebriefRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadFixtures(), loadDebriefHistory()]).then(([loadedFixtures, loadedHistory]) => {
        setFixtures(loadedFixtures);
        setHistory(loadedHistory);
        setLoaded(true);
      });
    }, []),
  );

  function confirmDelete(fixture: Fixture) {
    Alert.alert('Delete fixture', `Remove vs ${fixture.opponent} from your fixtures? This can't be undone.`, [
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

  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const debriefedFixtureIds = new Set(history.map((r) => r.fixtureId).filter(Boolean));
  const now = Date.now();
  const upcoming = fixtures
    .filter((f) => new Date(f.date).getTime() >= now)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = fixtures
    .filter((f) => new Date(f.date).getTime() < now)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Fixtures" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <PrimaryButton label="Add a fixture" onPress={() => router.push('/add-fixture')} />

          <Text style={styles.sectionLabel}>UPCOMING</Text>
          {upcoming.length === 0 ? (
            <Text style={styles.emptyText}>Nothing booked yet.</Text>
          ) : (
            upcoming.map((fixture) => (
              <View key={fixture.id} style={styles.row}>
                <View style={styles.rowTop}>
                  <View style={styles.rowMain}>
                    <Text style={styles.rowTitle}>vs {fixture.opponent}</Text>
                    <Text style={styles.rowDate}>{formatFixtureDate(fixture.date)}</Text>
                    {fixture.competition ? <Text style={styles.rowMeta}>{fixture.competition}</Text> : null}
                  </View>
                  <AnimatedPressable
                    onPress={() => confirmDelete(fixture)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete fixture vs ${fixture.opponent}`}>
                    <Text style={styles.deleteLink}>Delete</Text>
                  </AnimatedPressable>
                </View>
              </View>
            ))
          )}

          <Text style={styles.sectionLabel}>PAST</Text>
          {past.length === 0 ? (
            <Text style={styles.emptyText}>No past fixtures yet.</Text>
          ) : (
            past.map((fixture) => {
              const debriefed = debriefedFixtureIds.has(fixture.id);
              return (
                <View key={fixture.id} style={styles.row}>
                  <View style={styles.rowTop}>
                    <View style={styles.rowMain}>
                      <Text style={styles.rowTitle}>vs {fixture.opponent}</Text>
                      <Text style={styles.rowDate}>{formatFixtureDate(fixture.date)}</Text>
                      {fixture.competition ? <Text style={styles.rowMeta}>{fixture.competition}</Text> : null}
                    </View>
                    <AnimatedPressable
                      onPress={() => confirmDelete(fixture)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete fixture vs ${fixture.opponent}`}>
                      <Text style={styles.deleteLink}>Delete</Text>
                    </AnimatedPressable>
                  </View>
                  {debriefed ? (
                    <View style={styles.debriefedTag}>
                      <Text style={styles.debriefedTagText}>DEBRIEFED</Text>
                    </View>
                  ) : (
                    <AnimatedPressable
                      onPress={() => router.push({ pathname: '/debrief', params: { fixtureId: fixture.id } })}
                      style={styles.debriefButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Debrief vs ${fixture.opponent} with Echo`}>
                      <Text style={styles.debriefButtonText}>DEBRIEF WITH ECHO</Text>
                    </AnimatedPressable>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function formatFixtureDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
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
  sectionLabel: {
    color: CareerTheme.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: Spacing.three,
    marginBottom: Spacing.one,
  },
  emptyText: {
    color: CareerTheme.textSecondary,
    fontSize: 13,
  },
  row: {
    backgroundColor: CareerTheme.surface,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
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
  deleteLink: {
    color: CareerTheme.textMuted,
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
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
});
