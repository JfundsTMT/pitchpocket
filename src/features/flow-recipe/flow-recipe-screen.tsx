import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { FLOW_RECIPE_PHRASES } from '@/constants/loading-phrases';
import { Hub } from '@/constants/hub-palette';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useLoadingPhrase } from '@/hooks/use-loading-phrase';
import { buildRecentDebriefContext, loadDebriefHistory } from '@/lib/debrief-history';
import { synthesizeFlowRecipe } from '@/lib/echo-api';
import { loadFlowRecipe, newFlowItem, saveFlowRecipe, type FlowItem } from '@/lib/flow-recipe';
import { loadPlayerProfile } from '@/lib/player-profile';

export function FlowRecipeScreen() {
  const [items, setItems] = useState<FlowItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [synthesizeError, setSynthesizeError] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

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

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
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
    color: Hub.badgeRed,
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
});
