import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { AMBITIONS } from '@/features/onboarding/onboarding-options';
import { MAX_AMBITIONS, type OnboardingAction, type OnboardingState } from '@/features/onboarding/onboarding-reducer';
import { useThemeVersion } from '@/providers/theme-context';

type AmbitionsStepProps = {
  state: OnboardingState;
  dispatch: (action: OnboardingAction) => void;
};

// 05_Ambitions.png treats its first option ("Dominate the game") as a
// featured card — checkbox badge + subtitle, same squircle-badge language
// as the archetype cards — while the other seven are plain selectable text
// rows. Not a copy/paste inconsistency: implemented exactly as shown.
export function AmbitionsStep({ state, dispatch }: AmbitionsStepProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const atLimit = state.ambitions.length >= MAX_AMBITIONS;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {AMBITIONS.map((ambition) => {
        const selected = state.ambitions.includes(ambition.label);
        const disabled = !selected && atLimit;
        const onPress = () => dispatch({ type: 'TOGGLE_AMBITION', ambition: ambition.label });

        if (ambition.subtitle) {
          return (
            <AnimatedPressable
              key={ambition.label}
              onPress={onPress}
              disabled={disabled}
              style={[styles.featuredCard, selected && styles.cardSelected, disabled && styles.rowDisabled]}
              accessibilityRole="button"
              accessibilityLabel={`${ambition.label}. ${ambition.subtitle}`}
              accessibilityState={{ selected, disabled }}>
              <View style={[styles.checkBadge, selected && styles.checkBadgeSelected]}>
                {selected ? <Ionicons name="checkmark" size={20} color={CareerTheme.accent} /> : null}
              </View>
              <View style={styles.featuredTextBlock}>
                <Text style={styles.featuredTitle}>{ambition.label}</Text>
                <Text style={styles.featuredSubtitle}>{ambition.subtitle}</Text>
              </View>
            </AnimatedPressable>
          );
        }

        return (
          <AnimatedPressable
            key={ambition.label}
            onPress={onPress}
            disabled={disabled}
            style={[styles.row, selected && styles.cardSelected, disabled && styles.rowDisabled]}
            accessibilityRole="button"
            accessibilityLabel={ambition.label}
            accessibilityState={{ selected, disabled }}>
            <Text style={styles.rowLabel}>{ambition.label}</Text>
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
    cardSelected: {
      borderColor: CareerTheme.accent,
    },
    rowDisabled: {
      opacity: 0.4,
    },
    featuredCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Spacing.three,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1.5,
      borderColor: 'transparent',
      borderRadius: 18,
      padding: Spacing.four,
      marginBottom: Spacing.three,
    },
    checkBadge: {
      width: 44,
      height: 44,
      borderRadius: 13,
      borderWidth: 1.5,
      borderColor: CareerTheme.border,
      backgroundColor: CareerTheme.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkBadgeSelected: {
      borderColor: CareerTheme.accent,
    },
    featuredTextBlock: {
      flex: 1,
      paddingTop: 2,
    },
    featuredTitle: {
      color: CareerTheme.text,
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 3,
    },
    featuredSubtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
    },
    row: {
      justifyContent: 'center',
      minHeight: 76,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1.5,
      borderColor: 'transparent',
      borderRadius: 16,
      paddingHorizontal: Spacing.four,
      marginBottom: Spacing.three,
    },
    rowLabel: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '700',
    },
  });
}
