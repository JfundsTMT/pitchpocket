import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useThemeVersion } from '@/providers/theme-context';

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: 'layers-outline', title: 'See the bigger picture', body: 'Explore key areas of your game' },
  { icon: 'git-network-outline', title: 'Connect ideas', body: 'Understand how different parts link' },
  { icon: 'trending-up-outline', title: 'Build your understanding', body: 'Add insights as you play and reflect' },
];

// Mind Map's one-time welcome card (reference: "Mind Map — New User (V1)",
// panel 1) — shown only before `loadMindMapCreated()` resolves true. Purely
// introductory chrome; nothing here is player data, so there's nothing to
// get wrong by rendering it identically for every new player.
export function EntryScreen({ onCreate }: { onCreate: () => void }) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Welcome to{'\n'}your <Text style={styles.titleAccent}>Mind Map</Text>
          </Text>
          <Text style={styles.subtitle}>A visual space to explore, connect and understand your game.</Text>

          <View style={styles.diagram}>
            <View style={[styles.diagramDot, styles.diagramDotTopLeft]} />
            <View style={[styles.diagramDot, styles.diagramDotTopRight]} />
            <View style={[styles.diagramDot, styles.diagramDotBottomLeft]} />
            <View style={[styles.diagramDot, styles.diagramDotBottomRight]} />
            <View style={[styles.diagramLine, styles.diagramLineTopLeft]} />
            <View style={[styles.diagramLine, styles.diagramLineTopRight]} />
            <View style={[styles.diagramLine, styles.diagramLineBottomLeft]} />
            <View style={[styles.diagramLine, styles.diagramLineBottomRight]} />
            <View style={styles.diagramCenter}>
              <Ionicons name="person" size={28} color={CareerTheme.accent} />
            </View>
          </View>

          <View style={styles.featureList}>
            {FEATURES.map((feature) => (
              <View key={feature.title} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Ionicons name={feature.icon} size={18} color={CareerTheme.accent} />
                </View>
                <View style={styles.featureTextBlock}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureBody}>{feature.body}</Text>
                </View>
              </View>
            ))}
          </View>

          <AnimatedPressable
            onPress={onCreate}
            style={styles.createButton}
            accessibilityRole="button"
            accessibilityLabel="Create My Player Map">
            <Text style={styles.createButtonText}>Create My Player Map</Text>
            <Ionicons name="arrow-forward" size={17} color={CareerTheme.accentText} />
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const DIAGRAM_SIZE = 180;
const DIAGRAM_CENTER = 76;
const DIAGRAM_DOT = 12;

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    safeArea: { flex: 1 },
    content: {
      flex: 1,
      padding: Spacing.four,
      gap: Spacing.three,
    },
    title: {
      color: CareerTheme.text,
      fontSize: 30,
      fontWeight: '800',
      lineHeight: 36,
      marginTop: Spacing.two,
    },
    titleAccent: {
      color: CareerTheme.accent,
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 15,
      lineHeight: 21,
    },
    diagram: {
      width: DIAGRAM_SIZE,
      height: DIAGRAM_SIZE,
      alignSelf: 'center',
      marginVertical: Spacing.two,
    },
    diagramCenter: {
      position: 'absolute',
      left: DIAGRAM_SIZE / 2 - DIAGRAM_CENTER / 2,
      top: DIAGRAM_SIZE / 2 - DIAGRAM_CENTER / 2,
      width: DIAGRAM_CENTER,
      height: DIAGRAM_CENTER,
      borderRadius: DIAGRAM_CENTER / 2,
      backgroundColor: '#8A6416',
      borderWidth: 2.5,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    diagramDot: {
      position: 'absolute',
      width: DIAGRAM_DOT,
      height: DIAGRAM_DOT,
      borderRadius: DIAGRAM_DOT / 2,
      backgroundColor: CareerTheme.surfaceRaised,
      borderWidth: 1.5,
      borderColor: CareerTheme.border,
    },
    diagramDotTopLeft: { left: 0, top: 24 },
    diagramDotTopRight: { right: 0, top: 24 },
    diagramDotBottomLeft: { left: 0, bottom: 24 },
    diagramDotBottomRight: { right: 0, bottom: 24 },
    diagramLine: {
      position: 'absolute',
      height: 1.5,
      backgroundColor: CareerTheme.border,
      width: 56,
    },
    diagramLineTopLeft: { left: 12, top: 30, transform: [{ rotate: '28deg' }] },
    diagramLineTopRight: { right: 12, top: 30, transform: [{ rotate: '-28deg' }] },
    diagramLineBottomLeft: { left: 12, bottom: 30, transform: [{ rotate: '-28deg' }] },
    diagramLineBottomRight: { right: 12, bottom: 30, transform: [{ rotate: '28deg' }] },
    featureList: {
      gap: Spacing.three,
    },
    featureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    featureIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      backgroundColor: CareerTheme.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    featureTextBlock: { flex: 1 },
    featureTitle: {
      color: CareerTheme.text,
      fontSize: 15,
      fontWeight: '700',
    },
    featureBody: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      marginTop: 1,
    },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.two,
      backgroundColor: CareerTheme.accent,
      borderRadius: 16,
      paddingVertical: Spacing.three,
      marginTop: 'auto',
      marginBottom: Spacing.two,
    },
    createButtonText: {
      color: CareerTheme.accentText,
      fontSize: 16,
      fontWeight: '800',
    },
  });
}
