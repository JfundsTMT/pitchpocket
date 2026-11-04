import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { categoryForLabel, MIND_MAP_CATEGORIES, type MindMapCategoryId } from '@/features/mind-map/mind-map-categories';
import { RadialGraph, type RadialGraphNode } from '@/features/mind-map/radial-graph';
import { loadFocusBlocks, type FocusBlock } from '@/lib/focus-blocks';
import { loadMindMapNodes, type MindMapNode } from '@/lib/mind-map-nodes';
import { useThemeVersion } from '@/providers/theme-context';

type MapTab = 'map' | 'insights';

// Mind Map's main content once a player has created their map (see
// entry-screen.tsx) — the Master Player Map and the Insight List are one
// screen with a Map/Insights toggle, matching the reference mockup's shared
// header across both states, not two separate routes.
export function MasterMapScreen() {
  const [tab, setTab] = useState<MapTab>('map');
  const [nodes, setNodes] = useState<MindMapNode[]>([]);
  const [focusBlocks, setFocusBlocks] = useState<FocusBlock[]>([]);
  const [loaded, setLoaded] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadMindMapNodes(), loadFocusBlocks()]).then(([loadedNodes, loadedFocusBlocks]) => {
        setNodes(loadedNodes);
        setFocusBlocks(loadedFocusBlocks);
        setLoaded(true);
      });
    }, []),
  );

  const nodesByCategory = useMemo(() => {
    const map = new Map<MindMapCategoryId, MindMapNode[]>();
    for (const node of nodes) {
      const category = categoryForLabel(node.label);
      map.set(category, [...(map.get(category) ?? []), node]);
    }
    return map;
  }, [nodes]);

  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const graphNodes: RadialGraphNode[] = MIND_MAP_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    icon: category.icon,
  }));
  const angles = MIND_MAP_CATEGORIES.map((c) => c.angleDeg);

  function openCategory(node: RadialGraphNode) {
    router.push({ pathname: '/mind-map-category', params: { categoryId: node.id } });
  }

  const activeFocus = focusBlocks.filter((b) => b.status === 'active');
  const patternCategories = MIND_MAP_CATEGORIES.filter((c) => (nodesByCategory.get(c.id)?.length ?? 0) >= 2);
  const hasAnyInsight = nodes.length > 0 || activeFocus.length > 0 || patternCategories.length > 0;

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
          <Text style={styles.title}>Mind Map</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.toggleRow}>
          <AnimatedPressable
            onPress={() => setTab('map')}
            style={[styles.togglePill, tab === 'map' && styles.togglePillSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === 'map' }}
            accessibilityLabel="Map">
            <Text style={[styles.toggleLabel, tab === 'map' && styles.toggleLabelSelected]}>Map</Text>
          </AnimatedPressable>
          <AnimatedPressable
            onPress={() => setTab('insights')}
            style={[styles.togglePill, tab === 'insights' && styles.togglePillSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === 'insights' }}
            accessibilityLabel="Insights">
            <Text style={[styles.toggleLabel, tab === 'insights' && styles.toggleLabelSelected]}>Insights</Text>
          </AnimatedPressable>
        </View>

        {tab === 'map' ? (
          <RadialGraph centerLabel="You" centerIcon="person" nodes={graphNodes} angles={angles} onSelectNode={openCategory} />
        ) : (
          <InsightList
            hasAnyInsight={hasAnyInsight}
            nodeCount={nodes.length}
            activeFocusCount={activeFocus.length}
            patternCategories={patternCategories.map((c) => c.label)}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

function InsightList({
  hasAnyInsight,
  nodeCount,
  activeFocusCount,
  patternCategories,
}: {
  hasAnyInsight: boolean;
  nodeCount: number;
  activeFocusCount: number;
  patternCategories: string[];
}) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  const rows: { icon: keyof typeof Ionicons.glyphMap; title: string; value: string | null }[] = [
    { icon: 'flash-outline', title: 'Key takeaways', value: nodeCount > 0 ? `${nodeCount} pinned from your debriefs` : null },
    { icon: 'trending-up-outline', title: 'Patterns', value: patternCategories.length > 0 ? patternCategories.join(', ') : null },
    // No real signal in the data model yet to honestly distinguish an "open
    // question" from an observation — left as a genuine placeholder rather
    // than invented content.
    { icon: 'help-circle-outline', title: 'Questions to explore', value: null },
    { icon: 'locate-outline', title: 'Current focus', value: activeFocusCount > 0 ? `${activeFocusCount} active` : null },
  ];

  return (
    <View style={styles.insightContent}>
      {!hasAnyInsight ? (
        <View style={styles.insightEmptyIcon}>
          <Ionicons name="layers-outline" size={28} color={CareerTheme.accent} />
        </View>
      ) : null}
      {!hasAnyInsight ? (
        <>
          <Text style={styles.insightEmptyTitle}>No insights yet</Text>
          <Text style={styles.insightEmptyBody}>
            Your insights will appear here after you debrief, explore your map or have a conversation with Echo.
          </Text>
        </>
      ) : null}

      <View style={styles.insightRows}>
        {rows.map((row) => (
          <View key={row.title} style={styles.insightRow}>
            <Ionicons name={row.icon} size={20} color={CareerTheme.accent} />
            <View style={styles.insightTextBlock}>
              <Text style={styles.insightRowTitle}>{row.title}</Text>
              <Text style={[styles.insightRowValue, !row.value && styles.insightRowValueMuted]}>{row.value ?? 'Not yet added'}</Text>
            </View>
          </View>
        ))}
      </View>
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
      color: CareerTheme.text,
      fontSize: 18,
      fontWeight: '800',
    },
    toggleRow: {
      flexDirection: 'row',
      marginHorizontal: Spacing.three,
      marginBottom: Spacing.two,
      backgroundColor: CareerTheme.surface,
      borderRadius: 14,
      padding: 4,
      gap: 4,
    },
    togglePill: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      alignItems: 'center',
    },
    togglePillSelected: {
      backgroundColor: CareerTheme.accent,
    },
    toggleLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: CareerTheme.textSecondary,
    },
    toggleLabelSelected: {
      color: CareerTheme.accentText,
    },
    insightContent: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.five,
    },
    insightEmptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      backgroundColor: CareerTheme.surface,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.three,
    },
    insightEmptyTitle: {
      color: CareerTheme.text,
      fontSize: 19,
      fontWeight: '800',
    },
    insightEmptyBody: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      marginTop: 6,
      marginBottom: Spacing.four,
    },
    insightRows: {
      width: '100%',
      gap: Spacing.three,
    },
    insightRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    insightTextBlock: { flex: 1 },
    insightRowTitle: {
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '700',
    },
    insightRowValue: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      marginTop: 1,
    },
    insightRowValueMuted: {
      color: CareerTheme.textMuted,
    },
  });
}
