import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { ARCHETYPES } from '@/features/onboarding/archetypes';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import {
  ONBOARDING_STEP_COUNT,
  initialOnboardingState,
  isAmbitionsStepComplete,
  isArchetypeStepComplete,
  isFirstExperienceStepComplete,
  isPlayerInfoStepComplete,
  onboardingReducer,
  type OnboardingAction,
  type OnboardingState,
} from '@/features/onboarding/onboarding-reducer';
import { AmbitionsStep } from '@/features/onboarding/steps/ambitions-step';
import { ArchetypeStep } from '@/features/onboarding/steps/archetype-step';
import { FirstExperienceStep } from '@/features/onboarding/steps/first-experience-step';
import { PlayerInfoStep } from '@/features/onboarding/steps/player-info-step';
import type { PlayerProfile } from '@/lib/player-profile';
import { useThemeVersion } from '@/providers/theme-context';

// Reference pack's own header pattern (every onboarding screen, 03-06): a
// gold back chevron inline with a bold headline, a shorter subtitle below,
// then the progress bar — one shared header rather than each step
// re-rendering its own title. Titles for steps 1-3 (archetype/ambitions/
// first-experience) are provisional best-reads of the reference screenshots
// (their headline text runs off the edge of the mock at this width); exact
// wording gets confirmed when each of those screens is implemented in full.
const STEP_META: { title: string; subtitle: string }[] = [
  { title: "Let's get to know you.", subtitle: 'This helps Echo understand your game.' },
  { title: 'Which player are you most like?', subtitle: 'Choose the style that feels closest to you.' },
  { title: 'What are your main ambitions?', subtitle: 'Select up to three areas you want to focus on.' },
  { title: "Let's start with a quick debrief.", subtitle: "What's on your mind right now?" },
];

export function OnboardingFlow() {
  const [state, dispatch] = useReducer(onboardingReducer, initialOnboardingState);
  const { completeOnboarding } = useOnboardingGate();
  const opacity = useSharedValue(1);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  useEffect(() => {
    opacity.value = 0;
    opacity.value = withTiming(1, { duration: 200 });
  }, [state.step, opacity]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const handleComplete = useCallback(async () => {
    const archetype = ARCHETYPES.find((a) => a.id === state.primaryArchetypeId);
    const profile: PlayerProfile = {
      schemaVersion: 1,
      name: state.name.trim(),
      position: state.position!,
      level: state.level!,
      ageBracket: state.ageBracket!,
      foot: 'right',
      biggestStrengthId: archetype?.defaultStrengthId ?? 'consistency',
      greatestWeaknessId: archetype?.defaultWeaknessId ?? 'decision_making',
      primaryArchetypeId: state.primaryArchetypeId!,
      ambitions: state.ambitions,
      hasRecentMatchAtOnboarding: true,
      onboardingComplete: true,
      onboardingCompletedAt: new Date().toISOString(),
    };
    await completeOnboarding(profile);
    // TODO(first-experience): `state.firstExperienceTopic` is captured but
    // not yet consumed anywhere — Echo's opening message in the debrief
    // screen is generated server-side from PlayerContext + history only,
    // with no "what should I open with" input channel. Wiring this up is a
    // separate change to the Echo prompt pipeline, not this screen.
    router.replace('/debrief');
  }, [state, completeOnboarding]);

  const handleContinue = useCallback(() => {
    if (state.step === ONBOARDING_STEP_COUNT - 1) {
      handleComplete();
    } else {
      dispatch({ type: 'GO_NEXT' });
    }
  }, [state.step, handleComplete]);

  const handleBack = useCallback(() => {
    dispatch({ type: 'GO_BACK' });
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dispatch({ type: 'GO_BACK' });
      return true;
    });
    return () => subscription.remove();
  }, []);

  const canContinue = getCanContinue(state);
  const progress = (state.step + 1) / ONBOARDING_STEP_COUNT;
  const meta = STEP_META[state.step];

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            {state.step > 0 ? (
              <AnimatedPressable
                onPress={handleBack}
                style={styles.backButton}
                accessibilityRole="button"
                accessibilityLabel="Back">
                <Ionicons name="chevron-back" size={24} color={CareerTheme.accent} />
              </AnimatedPressable>
            ) : (
              <View style={styles.backButtonSpacer} />
            )}
            <Text style={styles.title}>{meta.title}</Text>
          </View>
          <Text style={styles.subtitle}>{meta.subtitle}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>

        <Animated.View style={[styles.stepContainer, fadeStyle]}>{renderStep(state, dispatch)}</Animated.View>

        <PrimaryButton
          label={state.step === ONBOARDING_STEP_COUNT - 1 ? 'Start with Echo' : 'Continue'}
          onPress={handleContinue}
          disabled={!canContinue}
          style={styles.continueButton}
        />
      </SafeAreaView>
    </View>
  );
}

function renderStep(state: OnboardingState, dispatch: (action: OnboardingAction) => void) {
  switch (state.step) {
    case 0:
      return <PlayerInfoStep state={state} dispatch={dispatch} />;
    case 1:
      return <ArchetypeStep state={state} dispatch={dispatch} />;
    case 2:
      return <AmbitionsStep state={state} dispatch={dispatch} />;
    case 3:
      return <FirstExperienceStep state={state} dispatch={dispatch} />;
    default:
      return null;
  }
}

function getCanContinue(state: OnboardingState): boolean {
  switch (state.step) {
    case 0:
      return isPlayerInfoStepComplete(state);
    case 1:
      return isArchetypeStepComplete(state);
    case 2:
      return isAmbitionsStepComplete(state);
    case 3:
      return isFirstExperienceStepComplete(state);
    default:
      return false;
  }
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    safeArea: {
      flex: 1,
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.two,
    },
    header: {
      marginBottom: Spacing.four,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
    },
    backButton: {
      width: 28,
      marginLeft: -4,
    },
    backButtonSpacer: {
      width: 24,
    },
    title: {
      flex: 1,
      color: CareerTheme.text,
      fontSize: 28,
      fontWeight: '800',
      lineHeight: 34,
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 15,
      marginTop: Spacing.one,
      marginLeft: 28,
    },
    progressTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: CareerTheme.surfaceRaised,
      overflow: 'hidden',
      marginTop: Spacing.three,
    },
    progressFill: {
      height: '100%',
      backgroundColor: CareerTheme.accent,
      borderRadius: 2,
    },
    stepContainer: {
      flex: 1,
    },
    continueButton: {
      borderRadius: 16,
      paddingVertical: Spacing.three,
      marginBottom: Spacing.three,
    },
  });
}
