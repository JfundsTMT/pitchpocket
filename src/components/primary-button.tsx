import { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useThemeVersion } from '@/providers/theme-context';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
};

// The one "this is the button to press" visual signature. Before this
// existed, the primary action was a different fill on every screen family
// — near-white on some, teal-green on others, a completely different
// yellow-green on Home's hero CTA. CareerTheme.accent is the canonical
// brand color; every primary action should render this exact fill.
export function PrimaryButton({ label, onPress, disabled, busy, style }: PrimaryButtonProps) {
  const isDisabled = disabled || busy;
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  // A disabled/busy state is a status change, not a gesture — it eases in
  // rather than springing, per the design skill's "ease dark↔light theme
  // changes" guidance against abrupt brightness jumps.
  const disabledOpacity = useSharedValue(isDisabled ? 0.4 : 1);
  useEffect(() => {
    disabledOpacity.value = withTiming(isDisabled ? 0.4 : 1, { duration: 150 });
  }, [isDisabled, disabledOpacity]);
  const animatedOpacity = useAnimatedStyle(() => ({ opacity: disabledOpacity.value })) as unknown as ViewStyle;

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isDisabled}
      style={[styles.button, animatedOpacity, style]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}>
      {busy ? <ActivityIndicator color={CareerTheme.accentText} /> : <Text style={styles.label}>{label}</Text>}
    </AnimatedPressable>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    button: {
      backgroundColor: CareerTheme.accent,
      borderRadius: Spacing.three,
      paddingVertical: Spacing.three,
      paddingHorizontal: Spacing.four,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      color: CareerTheme.accentText,
      fontSize: 15,
      fontWeight: '700',
    },
  });
}
