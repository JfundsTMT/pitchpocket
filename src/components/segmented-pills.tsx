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
// theme-change note).
//
// Critical: never reference CareerTheme itself inside a useAnimatedStyle
// worklet. Reanimated converts any object a worklet closes over into an
// immutable "Shareable" on native (not on web, which has no such step) —
// and per Reanimated's own docs, once *any* property of an object is read
// inside a worklet, the *entire* object is frozen, not just that property.
// Since CareerTheme is one object mutated by applyThemeMode() and read by
// styles across the whole app, a single worklet touching it silently broke
// theme switching everywhere. Read the colours as plain strings in the
// component body instead, so only primitives ever cross into the worklet.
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
  const pillOffColor = CareerTheme.surface;
  const pillOnColor = CareerTheme.accent;
  const labelOffColor = CareerTheme.textSecondary;
  const labelOnColor = CareerTheme.accentText;

  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, { duration: 180 });
  }, [selected, progress]);

  const animatedPill = useAnimatedStyle(
    () => ({
      backgroundColor: interpolateColor(progress.value, [0, 1], [pillOffColor, pillOnColor]),
    }),
    [themeVersion, pillOffColor, pillOnColor],
  ) as unknown as ViewStyle;
  const animatedLabel = useAnimatedStyle(
    () => ({
      color: interpolateColor(progress.value, [0, 1], [labelOffColor, labelOnColor]),
    }),
    [themeVersion, labelOffColor, labelOnColor],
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
