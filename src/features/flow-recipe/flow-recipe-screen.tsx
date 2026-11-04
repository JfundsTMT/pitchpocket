import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CountdownRing } from '@/components/countdown-ring';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme, CategoryColor } from '@/constants/career-theme';
import { FLOW_RECIPE_PHRASES } from '@/constants/loading-phrases';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useLoadingPhrase } from '@/hooks/use-loading-phrase';
import { buildRecentDebriefContext, loadDebriefHistory } from '@/lib/debrief-history';
import { synthesizeFlowRecipe } from '@/lib/echo-api';
import { loadFlowRecipe, newFlowItem, saveFlowRecipe, type FlowItem } from '@/lib/flow-recipe';
import { loadPlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

const STEP_SECONDS = 30;
const DEFAULT_STEPS = ['Breathe', 'Focus', 'Visualise', 'Commit'];

type FlowRecipeScreenProps = {
  mode: 'edit' | 'run';
};

export function FlowRecipeScreen({ mode }: FlowRecipeScreenProps) {
  const [items, setItems] = useState<FlowItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [synthesizeError, setSynthesizeError] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editorOpenInRunMode, setEditorOpenInRunMode] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      loadFlowRecipe().then((recipe) => {
        setItems(recipe.items);
        setLoaded(true);
      });
    }, []),
  );

  async function persist(next: FlowItem[]) {
    setItems(next);
    await saveFlowRecipe(next);
  }

  async function handleAdd() {
    const label = newItemText.trim();
    if (!label) return;
    setNewItemText('');
    await persist([...items, newFlowItem(label)]);
  }

  function handleStartEdit(item: FlowItem) {
    setEditingId(item.id);
    setEditingText(item.label);
  }

  async function handleCommitEdit() {
    const label = editingText.trim();
    const id = editingId;
    setEditingId(null);
    if (!id || !label) return;
    await persist(items.map((i) => (i.id === id ? { ...i, label } : i)));
  }

  function handleDelete(item: FlowItem) {
    Alert.alert('Remove this reminder', `"${item.label}"`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => persist(items.filter((i) => i.id !== item.id)) },
    ]);
  }

  async function handleSynthesize() {
    setSynthesizing(true);
    setSynthesizeError(null);
    const [profile, history] = await Promise.all([loadPlayerProfile(), loadDebriefHistory()]);
    if (!profile) {
      setSynthesizing(false);
      setSynthesizeError('Complete onboarding first — no player profile found.');
      return;
    }
    const result = await synthesizeFlowRecipe(resolvePlayerContext(profile), buildRecentDebriefContext(history));
    setSynthesizing(false);
    if (!result.ok) {
      setSynthesizeError(result.error.message);
      return;
    }
    if (result.data.items.length === 0) {
      setSynthesizeError('Nothing clear enough yet — debrief a bit more and try again.');
      return;
    }
    // Additive: never overwrite what the player already kept, skip exact
    // repeats of an existing label.
    const existingLabels = new Set(items.map((i) => i.label.trim().toLowerCase()));
    const fresh = result.data.items
      .filter((i) => !existingLabels.has(i.label.trim().toLowerCase()))
      .map((i) => newFlowItem(i.label, i.evidence));
    if (fresh.length === 0) {
      setSynthesizeError('Nothing new to add — your recipe already covers it.');
      return;
    }
    await persist([...items, ...fresh]);
  }

  const synthesizingPhrase = useLoadingPhrase(synthesizing, FLOW_RECIPE_PHRASES);

  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  if (mode === 'run' && !editorOpenInRunMode) {
    return <RunTimer items={items} onOpenEditor={() => setEditorOpenInRunMode(true)} />;
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        {mode === 'run' ? (
          <AnimatedPressable
            onPress={() => setEditorOpenInRunMode(false)}
            style={styles.backToTimerLink}
            accessibilityRole="button"
            accessibilityLabel="Back to routine">
            <Ionicons name="chevron-back" size={16} color={CareerTheme.accent} />
            <Text style={styles.backToTimerLinkText}>Back to routine</Text>
          </AnimatedPressable>
        ) : null}
        <ScreenHeader title="Flow Recipe" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>
            Your personal conditions for your best football — not advice, evidence from your own performances. Add,
            edit, or remove anything; it&apos;s yours.
          </Text>

          {items.length === 0 ? (
            <Text style={styles.emptyText}>Nothing here yet. Add your own, or let Echo draft a starting point from your debriefs.</Text>
          ) : (
            items.map((item) =>
              editingId === item.id ? (
                <View key={item.id} style={styles.itemCard}>
                  <TextInput
                    value={editingText}
                    onChangeText={setEditingText}
                    autoFocus
                    onSubmitEditing={handleCommitEdit}
                    onBlur={handleCommitEdit}
                    style={styles.editInput}
                    accessibilityLabel="Edit reminder"
                  />
                </View>
              ) : (
                <View key={item.id} style={styles.itemCard}>
                  <AnimatedPressable onPress={() => handleStartEdit(item)} style={styles.itemTextArea}>
                    <Text style={styles.itemLabel}>{item.label}</Text>
                    {item.evidence ? <Text style={styles.evidenceText}>{item.evidence}</Text> : null}
                  </AnimatedPressable>
                  <AnimatedPressable
                    onPress={() => handleDelete(item)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove: ${item.label}`}>
                    <Text style={styles.removeLink}>Remove</Text>
                  </AnimatedPressable>
                </View>
              ),
            )
          )}

          <View style={styles.addRow}>
            <TextInput
              value={newItemText}
              onChangeText={setNewItemText}
              placeholder="Add your own reminder…"
              placeholderTextColor={CareerTheme.textMuted}
              onSubmitEditing={handleAdd}
              style={styles.addInput}
              accessibilityLabel="New reminder"
            />
            <AnimatedPressable onPress={handleAdd} style={styles.addButton} accessibilityRole="button" accessibilityLabel="Add reminder">
              <Text style={styles.addButtonText}>Add</Text>
            </AnimatedPressable>
          </View>

          {synthesizeError ? <Text style={styles.errorText}>{synthesizeError}</Text> : null}

          <AnimatedPressable
            onPress={handleSynthesize}
            disabled={synthesizing}
            style={[styles.synthesizeButton, { opacity: synthesizing ? 0.5 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Let Echo draft suggestions">
            <Text style={styles.synthesizeButtonText}>{synthesizing ? synthesizingPhrase : 'LET ECHO DRAFT SUGGESTIONS'}</Text>
          </AnimatedPressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// The reference's running-routine screen: a full-circle countdown ring plus
// a numbered step list, each step getting a fixed 30s. Plays through the
// player's own saved Flow Recipe items when there are any (up to 4, so the
// routine stays the same length as the mock); falls back to the generic
// Breathe/Focus/Visualise/Commit sequence when the recipe is still empty.
function RunTimer({ items, onOpenEditor }: { items: FlowItem[]; onOpenEditor: () => void }) {
  const stepLabels = items.length > 0 ? items.slice(0, 4).map((i) => i.label) : DEFAULT_STEPS;
  const totalSeconds = stepLabels.length * STEP_SECONDS;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [playing, setPlaying] = useState(true);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          clearInterval(interval);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing]);

  const elapsed = totalSeconds - secondsLeft;
  const currentStepIndex = Math.min(stepLabels.length - 1, Math.floor(elapsed / STEP_SECONDS));
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeLabel = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <View style={styles.runRoot}>
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.runTitle}>Flow Recipe</Text>
        <Text style={styles.runSubtitle}>A personalised routine to get you in the zone.</Text>

        <View style={styles.runRingArea}>
          <CountdownRing
            progress={totalSeconds === 0 ? 0 : elapsed / totalSeconds}
            timeLabel={timeLabel}
            title="Get in the zone"
            subtitle="Breathe. Focus. Play."
          />
        </View>

        <View style={styles.runSteps}>
          {stepLabels.map((label, index) => {
            const isDone = index < currentStepIndex;
            const isActive = index === currentStepIndex;
            return (
              <View key={`${label}-${index}`} style={styles.runStepRow}>
                <View style={[styles.runStepNumber, (isDone || isActive) && styles.runStepNumberActive]}>
                  {isDone ? (
                    <Ionicons name="checkmark" size={14} color={CareerTheme.accentText} />
                  ) : (
                    <Text style={[styles.runStepNumberText, isActive && styles.runStepNumberTextActive]}>{index + 1}</Text>
                  )}
                </View>
                <Text style={styles.runStepLabel}>{label}</Text>
                <Text style={styles.runStepDuration}>{STEP_SECONDS}s</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.runControls}>
          <AnimatedPressable
            onPress={() => router.back()}
            style={styles.runControlButton}
            accessibilityRole="button"
            accessibilityLabel="Exit routine">
            <Ionicons name="close" size={20} color={CareerTheme.text} />
          </AnimatedPressable>
          <AnimatedPressable
            onPress={() => setPlaying((p) => !p)}
            style={[styles.runControlButton, styles.runControlButtonPrimary]}
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause' : 'Play'}>
            <Ionicons name={playing ? 'pause' : 'play'} size={22} color={CareerTheme.text} />
          </AnimatedPressable>
          <AnimatedPressable
            onPress={onOpenEditor}
            style={styles.runControlButton}
            accessibilityRole="button"
            accessibilityLabel="Edit reminders">
            <Ionicons name="list" size={20} color={CareerTheme.text} />
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    </View>
  );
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
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      marginBottom: Spacing.one,
    },
    emptyText: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      lineHeight: 19,
    },
    itemCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: CareerTheme.surface,
      padding: Spacing.three,
      borderRadius: 16,
      gap: Spacing.two,
    },
    itemTextArea: { flex: 1, gap: 2 },
    itemLabel: {
      color: CareerTheme.text,
      fontSize: 14,
      fontWeight: '600',
    },
    evidenceText: {
      color: CareerTheme.textMuted,
      fontSize: 12,
      fontStyle: 'italic',
    },
    removeLink: {
      color: CareerTheme.textMuted,
      fontSize: 12,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    editInput: {
      flex: 1,
      color: CareerTheme.text,
      fontSize: 15,
      paddingVertical: 2,
    },
    addRow: {
      flexDirection: 'row',
      gap: Spacing.two,
      marginTop: Spacing.two,
    },
    addInput: {
      flex: 1,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      paddingHorizontal: Spacing.three,
      paddingVertical: Spacing.two,
      fontSize: 15,
      color: CareerTheme.text,
    },
    addButton: {
      backgroundColor: CareerTheme.accent,
      borderRadius: 14,
      paddingHorizontal: Spacing.four,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButtonText: {
      color: CareerTheme.accentText,
      fontSize: 14,
      fontWeight: '800',
    },
    errorText: {
      color: CategoryColor.red,
      fontSize: 13,
    },
    synthesizeButton: {
      marginTop: Spacing.two,
      borderWidth: 1,
      borderColor: CareerTheme.accent,
      borderRadius: 14,
      paddingVertical: Spacing.three,
      alignItems: 'center',
    },
    synthesizeButtonText: {
      color: CareerTheme.accent,
      fontSize: 12,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    backToTimerLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: Spacing.three,
      paddingTop: Spacing.two,
    },
    backToTimerLinkText: {
      color: CareerTheme.accent,
      fontSize: 13,
      fontWeight: '700',
    },
    runRoot: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    runTitle: {
      color: CareerTheme.text,
      fontSize: 26,
      fontWeight: '800',
      paddingHorizontal: Spacing.four,
      marginTop: Spacing.two,
    },
    runSubtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      paddingHorizontal: Spacing.four,
      marginTop: 2,
    },
    runRingArea: {
      alignItems: 'center',
      marginVertical: Spacing.five,
    },
    runSteps: {
      paddingHorizontal: Spacing.four,
      gap: Spacing.one,
    },
    runStepRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
      paddingVertical: Spacing.two,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: CareerTheme.border,
    },
    runStepNumber: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: CareerTheme.surfaceRaised,
      alignItems: 'center',
      justifyContent: 'center',
    },
    runStepNumberActive: {
      backgroundColor: CareerTheme.accent,
    },
    runStepNumberText: {
      color: CareerTheme.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    runStepNumberTextActive: {
      color: CareerTheme.accentText,
    },
    runStepLabel: {
      flex: 1,
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '600',
    },
    runStepDuration: {
      color: CareerTheme.textMuted,
      fontSize: 13,
    },
    runControls: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.four,
      marginTop: 'auto',
      marginBottom: Spacing.five,
    },
    runControlButton: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: CareerTheme.surfaceRaised,
      alignItems: 'center',
      justifyContent: 'center',
    },
    runControlButtonPrimary: {
      width: 64,
      height: 64,
      borderRadius: 32,
    },
  });
}
