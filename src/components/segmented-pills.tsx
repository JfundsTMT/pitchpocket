import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <AnimatedPressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.pill, selected && styles.pillSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}>
            <Text
              style={[styles.label, selected && styles.labelSelected]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}>
              {option.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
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
    pillSelected: {
      backgroundColor: CareerTheme.accent,
    },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: CareerTheme.textSecondary,
    },
    labelSelected: {
      color: CareerTheme.accentText,
    },
  });
}
