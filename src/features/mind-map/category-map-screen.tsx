import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { categoryById, categoryForLabel, type MindMapCategoryId } from '@/features/mind-map/mind-map-categories';
import { RadialGraph, type RadialGraphNode } from '@/features/mind-map/radial-graph';
import { loadMindMapNodes, type MindMapNode } from '@/lib/mind-map-nodes';
import { loadCategoryStar, toggleCategoryStar } from '@/lib/mind-map-preference';
import { useThemeVersion } from '@/providers/theme-context';

const PLACEHOLDER_SLOTS = 6;

type CategoryMapScreenProps = {
  categoryId: MindMapCategoryId;
};

// A category's focused map (reference panel 4) — the same radial-graph
// pattern as the Master Map, just one level deeper: the category itself is
// the center node, and its real pinned insights (filtered from the same
// flat MindMapNode store the Master Map reads) fill as many of the six
// satellite slots as exist. Remaining slots stay honest "+" placeholders —
// never backfilled with invented concepts.
export function CategoryMapScreen({ categoryId }: CategoryMapScreenProps) {
  const category = categoryById(categoryId);
  const [nodes, setNodes] = useState<MindMapNode[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [starred, setStarred] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([loadMindMapNodes(), loadCategoryStar(categoryId)]).then(([loadedNodes, loadedStarred]) => {
        setNodes(loadedNodes.filter((n) => categoryForLabel(n.label) === categoryId));
        setStarred(loadedStarred);
        setLoaded(true);
      });
    }, [categoryId]),
  );

  async function handleToggleStar() {
    const next = !starred;
    setStarred(next);
    await toggleCategoryStar(categoryId, next);
  }

  if (!loaded) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const graphNodes: RadialGraphNode[] = Array.from({ length: PLACEHOLDER_SLOTS }, (_, index) => {
    const node = nodes[index];
    if (!node) return { id: `placeholder-${index}`, placeholder: true };
    return { id: node.id, label: node.label, icon: 'sparkles-outline' };
  });
  const angles = graphNodes.map((_, index) => -90 + index * 60);

  function openConcept(node: RadialGraphNode) {
    if (node.placeholder) {
      router.push({ pathname: '/mind-map-concept', params: { categoryId, title: 'Not explored yet' } });
    } else {
      router.push({ pathname: '/mind-map-concept', params: { categoryId, nodeId: node.id } });
    }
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
            {category.label}
          </Text>
          <AnimatedPressable
            onPress={handleToggleStar}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel={starred ? 'Unfavourite this category' : 'Favourite this category'}>
            <Ionicons name={starred ? 'star' : 'star-outline'} size={20} color={CareerTheme.accent} />
          </AnimatedPressable>
        </View>

        <RadialGraph centerLabel={category.label} centerIcon={category.icon} nodes={graphNodes} angles={angles} onSelectNode={openConcept} />

        {nodes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Start building this area</Text>
            <Text style={styles.emptyBody}>As you play, reflect or chat with Echo, relevant concepts will appear here.</Text>
          </View>
        ) : null}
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
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.two,
      gap: 4,
    },
    emptyTitle: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '800',
    },
    emptyBody: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
    },
  });
}
