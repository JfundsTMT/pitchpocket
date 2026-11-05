import { useEffect, useMemo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

type SegmentedPillsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// The pill-row segmented switcher — My Pro's Overview/Development/Health,
// Fixtures' Upcoming/Past. Selected segment gets a solid gold fill with
// dark text; everything else is bare text on the row's own dark background.
// Pills split the row evenly (flex:1) regardless of count — Development's 5
// tabs just get smaller text via adjustsFontSizeToFit rather than
// truncating, simpler and more reliable here than a horizontal ScrollView
// (tried first, broke: flex:1 pills inside a ScrollView content container
// collapsed to zero width on react-native-web).
export function SegmentedPills<T extends string>({ options, value, onChange }: SegmentedPillsProps<T>) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={styles.row}>
      {options.map((option) => (
        <Pill
          key={option.value}
          label={option.label}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
          styles={styles}
        />
      ))}
    </View>
  );
}

// A selection change is a status change, not a gesture — it eases between
// the two states rather than springing, per the design skill's guidance
// against instant colour jumps (the same reasoning as the dark/light
// theme-change note). `_themeVersion` forces the worklet's CareerTheme
// reads to refresh when the live theme toggles.
function Pill({
  label,
  selected,
  onPress,
  styles,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
}) {
  const themeVersion = useThemeVersion();
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, { duration: 180 });
  }, [selected, progress]);

  const animatedPill = useAnimatedStyle(
    () => ({
      backgroundColor: interpolateColor(progress.value, [0, 1], [CareerTheme.surface, CareerTheme.accent]),
    }),
    [themeVersion],
  ) as unknown as ViewStyle;
  const animatedLabel = useAnimatedStyle(
    () => ({
      color: interpolateColor(progress.value, [0, 1], [CareerTheme.textSecondary, CareerTheme.accentText]),
    }),
    [themeVersion],
  );

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[styles.pill, animatedPill]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}>
      <Animated.Text style={[styles.label, animatedLabel]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
        {label}
      </Animated.Text>
    </AnimatedPressable>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      backgroundColor: CareerTheme.surface,
      borderRadius: 14,
      padding: 4,
      gap: 4,
    },
    pill: {
      flex: 1,
      paddingVertical: 9,
      paddingHorizontal: 2,
      borderRadius: 10,
      alignItems: 'center',
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
    },
  });
}
