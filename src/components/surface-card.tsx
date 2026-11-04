import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

type SurfaceCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accentBorder?: boolean;
};

// The one card chrome used everywhere in the reference mockups: a dark
// raised panel, hairline border, 16px radius. `accentBorder` is the
// gold-ring treatment reserved for a single "this is the highlighted one"
// card per screen (current focus, selected archetype, selected mind-map
// node) — never applied to more than one sibling at a time.
export function SurfaceCard({ children, style, accentBorder }: SurfaceCardProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return <View style={[styles.card, accentBorder && styles.accentBorder, style]}>{children}</View>;
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    card: {
      backgroundColor: CareerTheme.surface,
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
    },
    accentBorder: {
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
    },
  });
}
