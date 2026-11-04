import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useThemeVersion } from '@/providers/theme-context';

type GuideCard = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap | 'nested-square';
  title: string;
  subtitle: string;
  // Only "Key reminders" has a real destination — the other three are
  // presentational, matching the reference, until a dedicated breathing/
  // focus/visualisation flow actually exists. No fake tap targets.
  onPress?: () => void;
};

// Flow Guide (reference screen 14) — the merged replacement for the
// previous separate Pre-Match Reset and Flow Recipe screens, per the
// reference pack's explicit instruction not to keep them apart. The
// routine itself (the countdown/step timer) and the personal-reminder
// list editor still live in flow-recipe-screen.tsx/flow-recipe.ts — this
// screen is the single entry point that fans out to them, reached from
// both Central's "Create a plan" and Fixtures' pre-match CTA (both
// previously pointed at the two screens this one now replaces).
export function FlowGuideScreen() {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  const cards: GuideCard[] = [
    { id: 'calm', icon: 'moon-outline', title: 'Calm your mind', subtitle: 'Manage nerves and pressure' },
    { id: 'focus', icon: 'radio-button-on-outline', title: 'Focus your attention', subtitle: 'Get into the right mindset' },
    { id: 'visualise', icon: 'sparkles-outline', title: 'Visualise your game', subtitle: 'Build confidence' },
    {
      id: 'reminders',
      icon: 'nested-square',
      title: 'Key reminders',
      subtitle: 'Tactical and personal',
      onPress: () => router.push({ pathname: '/flow-recipe', params: { mode: 'edit' } }),
    },
  ];

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Flow Guide" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>Prepare. Reset. Perform.</Text>

          {cards.map((card) => {
            const icon =
              card.icon === 'nested-square' ? (
                <View style={styles.nestedSquare} />
              ) : (
                <Ionicons name={card.icon} size={20} color={CareerTheme.accent} />
              );
            return card.onPress ? (
              <AnimatedPressable
                key={card.id}
                onPress={card.onPress}
                style={styles.card}
                accessibilityRole="button"
                accessibilityLabel={card.title}>
                <View style={styles.cardIcon}>{icon}</View>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
                <Ionicons name="chevron-forward" size={18} color={CareerTheme.textMuted} style={styles.cardChevron} />
              </AnimatedPressable>
            ) : (
              <View key={card.id} style={styles.card}>
                <View style={styles.cardIcon}>{icon}</View>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
              </View>
            );
          })}

          <AnimatedPressable
            onPress={() => router.push({ pathname: '/flow-recipe', params: { mode: 'run' } })}
            style={styles.startButton}
            accessibilityRole="button"
            accessibilityLabel="Start your flow guide">
            <Text style={styles.startButtonText}>Start your flow guide</Text>
          </AnimatedPressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: CareerTheme.background },
    safeArea: { flex: 1 },
    content: {
      padding: Spacing.three,
      gap: Spacing.three,
      paddingBottom: Spacing.six,
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 15,
      marginTop: -Spacing.two,
      marginBottom: Spacing.one,
    },
    card: {
      backgroundColor: CareerTheme.surface,
      borderRadius: 18,
      padding: Spacing.four,
      paddingBottom: Spacing.five,
      gap: 4,
    },
    cardChevron: {
      position: 'absolute',
      right: Spacing.three,
      bottom: Spacing.three,
    },
    cardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.two,
    },
    nestedSquare: {
      width: 14,
      height: 14,
      borderRadius: 3,
      backgroundColor: CareerTheme.accent,
    },
    cardTitle: {
      color: CareerTheme.text,
      fontSize: 19,
      fontWeight: '800',
    },
    cardSubtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
    },
    startButton: {
      backgroundColor: CareerTheme.accent,
      borderRadius: 16,
      paddingVertical: Spacing.three,
      alignItems: 'center',
      marginTop: Spacing.two,
    },
    startButtonText: {
      color: CareerTheme.accentText,
      fontSize: 17,
      fontWeight: '800',
    },
  });
}
