import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { ARCHETYPES } from '@/features/onboarding/archetypes';
import type { OnboardingAction, OnboardingState } from '@/features/onboarding/onboarding-reducer';
import { useThemeVersion } from '@/providers/theme-context';

type ArchetypeStepProps = {
  state: OnboardingState;
  dispatch: (action: OnboardingAction) => void;
};

export function ArchetypeStep({ state, dispatch }: ArchetypeStepProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {ARCHETYPES.map((archetype) => {
        const selected = state.primaryArchetypeId === archetype.id;
        return (
          <AnimatedPressable
            key={archetype.id}
            onPress={() => dispatch({ type: 'SELECT_ARCHETYPE', archetypeId: archetype.id })}
            style={[styles.card, selected && styles.cardSelected]}
            accessibilityRole="button"
            accessibilityLabel={`${archetype.name}. ${archetype.description}`}
            accessibilityState={{ selected }}>
            <View style={styles.iconBadge}>
              <Ionicons name={archetype.icon} size={22} color={CareerTheme.accent} />
            </View>
            <View style={styles.cardTextBlock}>
              <Text style={styles.cardTitle}>{archetype.name}</Text>
              <Text style={styles.cardDescription}>{archetype.description}</Text>
            </View>
          </AnimatedPressable>
        );
      })}
    </ScrollView>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    content: {
      paddingBottom: Spacing.six,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.three,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1.5,
      borderColor: 'transparent',
      borderRadius: 18,
      padding: Spacing.four,
      paddingBottom: Spacing.five,
      marginBottom: Spacing.three,
    },
    cardSelected: {
      borderColor: CareerTheme.accent,
    },
    iconBadge: {
      width: 52,
      height: 52,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      backgroundColor: CareerTheme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardTextBlock: {
      flex: 1,
      paddingTop: 2,
    },
    cardTitle: {
      color: CareerTheme.text,
      fontSize: 19,
      fontWeight: '800',
      marginBottom: 4,
    },
    cardDescription: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 19,
    },
  });
}
