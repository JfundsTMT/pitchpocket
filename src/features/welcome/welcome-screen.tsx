import welcomePhoto from '@/assets/images/welcome-photo.png';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { isSyncConfigured } from '@/lib/supabase';
import { useThemeVersion } from '@/providers/theme-context';

// Value-prop screen between Splash and Onboarding. The hero photo is the
// founder-supplied full-resolution original (not cropped from the
// compressed mockup screenshot) — headline/subtitle/dots/button/link are
// all real components on top of it, matching the reference's own layout
// rhythm rather than baking any of that into the image.
export function WelcomeScreen() {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>A smarter way{'\n'}to develop your game.</Text>
          <Text style={styles.subtitle}>
            Personalised insights, guidance and support to help you become a better footballer.
          </Text>
        </View>

        <View style={styles.imageArea}>
          <Image source={welcomePhoto} style={styles.image} resizeMode="cover" />
        </View>

        <View style={styles.bottomSection}>
          <View style={styles.dots}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>

          <PrimaryButton label="Get started" onPress={() => router.push('/onboarding')} style={styles.cta} />

          {isSyncConfigured ? (
            <AnimatedPressable
              onPress={() => router.push('/(tabs)/account')}
              style={styles.restoreLink}
              accessibilityRole="button"
              accessibilityLabel="I already have an account">
              <Text style={styles.restoreText}>I already have an account</Text>
            </AnimatedPressable>
          ) : null}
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
    safeArea: {
      flex: 1,
    },
    textBlock: {
      alignItems: 'center',
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.four,
      marginBottom: Spacing.three,
    },
    title: {
      color: CareerTheme.text,
      fontSize: 26,
      fontWeight: '800',
      textAlign: 'center',
      lineHeight: 32,
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      marginTop: Spacing.two,
    },
    imageArea: {
      flex: 1,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    bottomSection: {
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.three,
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 6,
      marginBottom: Spacing.three,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: CareerTheme.border,
    },
    dotActive: {
      backgroundColor: CareerTheme.accent,
      width: 18,
    },
    cta: {
      borderRadius: 16,
      paddingVertical: Spacing.three,
    },
    restoreLink: {
      alignItems: 'center',
      paddingVertical: Spacing.three,
    },
    restoreText: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      textDecorationLine: 'underline',
    },
  });
}
