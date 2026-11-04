import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { FOCUS_PLAN_PHRASES } from '@/constants/loading-phrases';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useLoadingPhrase } from '@/hooks/use-loading-phrase';
import { loadDebriefHistory, type DebriefTurn } from '@/lib/debrief-history';
import { draftFocusPlan } from '@/lib/echo-api';
import { createFocusBlock, loadFocusBlocks, setFocusBlockStatus, type FocusBlock, type FocusBlockStatus } from '@/lib/focus-blocks';
import { deleteMindMapNode, loadMindMapNodes, type MindMapNode } from '@/lib/mind-map-nodes';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

type ConceptScreenProps = {
  nodeId?: string;
  title?: string;
};

// A concept node's detail screen — reference panel 5. Two real states, no
// fabricated middle ground: a "+" placeholder slot that's never been
// explored shows the mockup's plain "not explored yet" copy; a real pinned
// insight shows its own detail (when it was pinned, its focus-block state,
// delete) — the same actions the old wheel's bottom-sheet exposed, just as
// a full pushed screen now that Mind Map navigates rather than overlays.
export function ConceptScreen({ nodeId, title }: ConceptScreenProps) {
  const [node, setNode] = useState<MindMapNode | null>(null);
  const [focusBlock, setFocusBlock] = useState<FocusBlock | undefined>(undefined);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [turn, setTurn] = useState<DebriefTurn | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const draftingPhrase = useLoadingPhrase(drafting, FOCUS_PLAN_PHRASES);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      if (!nodeId) {
        setLoaded(true);
        return;
      }
      Promise.all([loadMindMapNodes(), loadFocusBlocks(), loadPlayerProfile(), loadDebriefHistory()]).then(
        ([nodes, focusBlocks, loadedProfile, history]) => {
          const found = nodes.find((n) => n.id === nodeId) ?? null;
          setNode(found);
          setFocusBlock(focusBlocks.find((b) => b.nodeId === nodeId));
          setProfile(loadedProfile);
          if (found?.debriefId) {
            const record = history.find((r) => r.id === found.debriefId);
            setTurn(record?.turns.find((t) => t.nodeOffer?.status === 'accepted' && t.nodeOffer.label === found.label));
          }
          setLoaded(true);
        },
      );
    }, [nodeId]),
  );

  function confirmDelete() {
    if (!node) return;
    Alert.alert('Remove this insight', "This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await deleteMindMapNode(node.id);
          router.back();
        },
      },
    ]);
  }

  async function handleStartFocus() {
    if (!node || !profile) return;
    setDrafting(true);
    setDraftError(null);
    const result = await draftFocusPlan(resolvePlayerContext(profile), node.label, {
      transcript: turn?.transcript ?? '',
      echoResponse: turn?.echoResponse ?? '',
    });
    setDrafting(false);
    if (!result.ok || result.data.plan.length === 0) {
      setDraftError(result.ok ? "Couldn't draft a plan from that — try again?" : result.error.message);
      return;
    }
    const block = await createFocusBlock({ nodeId: node.id, label: node.label, plan: result.data.plan });
    setFocusBlock(block);
  }

  async function handleSetFocusStatus(status: FocusBlockStatus) {
    if (!focusBlock) return;
    const updated = await setFocusBlockStatus(focusBlock.id, status);
    if (updated) setFocusBlock(updated);
  }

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
        <View style={styles.header}>
          <AnimatedPressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={22} color={CareerTheme.accent} />
          </AnimatedPressable>
          <Text style={styles.title} numberOfLines={1}>
            {node?.label ?? title ?? 'Concept'}
          </Text>
          <View style={styles.backButton} />
        </View>

        {node ? (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.sheetLabel}>PINNED</Text>
            <Text style={styles.sheetDate}>
              {new Date(node.createdAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
            </Text>

            {focusBlock ? (
              <View style={styles.focusSection}>
                <Text style={styles.sheetLabel}>
                  {focusBlock.status === 'active' ? 'ACTIVE FOCUS' : focusBlock.status === 'eased' ? 'FOCUS · EASED' : 'FOCUS · DROPPED'}
                </Text>
                {focusBlock.plan.map((line, i) => (
                  <Text key={i} style={styles.sheetBody}>
                    {'•'} {line}
                  </Text>
                ))}
                {focusBlock.status === 'active' ? (
                  <View style={styles.focusActions}>
                    <AnimatedPressable
                      onPress={() => handleSetFocusStatus('eased')}
                      accessibilityRole="button"
                      accessibilityLabel="Mark focus as eased">
                      <Text style={styles.focusActionText}>Mark as eased</Text>
                    </AnimatedPressable>
                    <AnimatedPressable
                      onPress={() => handleSetFocusStatus('dropped')}
                      accessibilityRole="button"
                      accessibilityLabel="Drop this focus">
                      <Text style={styles.focusActionText}>Drop</Text>
                    </AnimatedPressable>
                  </View>
                ) : null}
              </View>
            ) : drafting ? (
              <View style={styles.focusSection}>
                <ActivityIndicator color={CareerTheme.accent} />
                <Text style={styles.focusActionText}>{draftingPhrase}</Text>
              </View>
            ) : (
              <View style={styles.focusSection}>
                {draftError ? <Text style={styles.focusErrorText}>{draftError}</Text> : null}
                <AnimatedPressable
                  onPress={handleStartFocus}
                  style={styles.startFocusButton}
                  accessibilityRole="button"
                  accessibilityLabel="Start training plan">
                  <Text style={styles.startFocusButtonText}>Start training plan</Text>
                </AnimatedPressable>
              </View>
            )}

            <AnimatedPressable
              onPress={confirmDelete}
              style={styles.deleteButton}
              accessibilityRole="button"
              accessibilityLabel="Remove this insight">
              <Text style={styles.deleteButtonText}>Remove this insight</Text>
            </AnimatedPressable>
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="ban-outline" size={30} color={CareerTheme.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Not explored yet</Text>
            <Text style={styles.emptyBody}>
              This concept will become available once it&apos;s relevant to your game (e.g. through a debrief or conversation with
              Echo).
            </Text>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    centered: { alignItems: 'center', justifyContent: 'center' },
    safeArea: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.three,
      paddingVertical: Spacing.two,
    },
    backButton: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      flex: 1,
      textAlign: 'center',
      color: CareerTheme.text,
      fontSize: 18,
      fontWeight: '800',
    },
    content: {
      padding: Spacing.four,
      gap: Spacing.two,
    },
    sheetLabel: {
      color: CareerTheme.textMuted,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1,
      marginBottom: Spacing.one,
    },
    sheetDate: {
      color: CareerTheme.text,
      fontSize: 18,
      fontWeight: '700',
    },
    focusSection: {
      marginTop: Spacing.three,
      paddingTop: Spacing.three,
      borderTopWidth: 1,
      borderTopColor: CareerTheme.border,
      gap: Spacing.one,
    },
    focusActions: {
      flexDirection: 'row',
      gap: Spacing.four,
      marginTop: Spacing.two,
    },
    focusActionText: {
      color: CareerTheme.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    focusErrorText: {
      color: '#E5484D',
      fontSize: 13,
      marginBottom: Spacing.one,
    },
    sheetBody: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
    startFocusButton: {
      borderWidth: 1,
      borderColor: CareerTheme.accent,
      borderRadius: 8,
      paddingVertical: Spacing.two,
      alignItems: 'center',
    },
    startFocusButtonText: {
      color: CareerTheme.accent,
      fontSize: 14,
      fontWeight: '700',
    },
    deleteButton: {
      marginTop: Spacing.four,
      borderWidth: 1,
      borderColor: '#E5484D',
      borderRadius: 8,
      paddingVertical: Spacing.two,
      alignItems: 'center',
    },
    deleteButtonText: {
      color: '#E5484D',
      fontSize: 14,
      fontWeight: '700',
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: Spacing.five,
      gap: Spacing.two,
      marginTop: -Spacing.six,
    },
    emptyIcon: {
      width: 76,
      height: 76,
      borderRadius: 38,
      borderWidth: 1.5,
      borderColor: CareerTheme.border,
      alignItems: 'center',
      justifyContent: 'center',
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
    },
  });
}
