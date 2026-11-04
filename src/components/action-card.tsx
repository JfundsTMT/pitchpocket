import { Ionicons } from '@expo/vector-icons';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useThemeVersion } from '@/providers/theme-context';

type ActionCardProps = {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  // Defaults to the brand accent — overridable for category-coded icons
  // (e.g. Fixtures' per-session-type colours).
  iconColor?: string;
  // Omit when there's genuinely nothing to navigate to yet — the card
  // renders without a chevron rather than a tap target that does nothing.
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

// Apple/Strava-style tappable card — the app's general "button" chrome
// wherever a row navigates somewhere: title (with an optional leading icon
// badge) at top, free-form content below, and a quiet chevron tucked into
// the card's own bottom-right corner rather than sitting inline/trailing —
// the whole card is the tap target, the chevron is just a corner affordance.
// Floating (no border, pure background-colour contrast), matching the
// floating-card language already established on the tab bar.
export function ActionCard({ title, icon, iconColor, onPress, accessibilityLabel, children, style }: ActionCardProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const resolvedIconColor = iconColor ?? CareerTheme.accent;

  const titleBlock = (
    <>
      <View style={styles.titleRow}>
        {icon ? (
          <View style={[styles.icon, { borderColor: resolvedIconColor }]}>
            <Ionicons name={icon} size={18} color={resolvedIconColor} />
          </View>
        ) : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {children}
    </>
  );

  if (!onPress) {
    return <View style={[styles.card, style]}>{titleBlock}</View>;
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[styles.card, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}>
      {titleBlock}
      <Ionicons name="chevron-forward" size={18} color={CareerTheme.textMuted} style={styles.chevron} />
    </AnimatedPressable>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    card: {
      backgroundColor: CareerTheme.surface,
      borderRadius: 20,
      padding: Spacing.four,
      paddingRight: Spacing.six,
      paddingBottom: Spacing.five,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    icon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '800',
    },
    chevron: {
      position: 'absolute',
      right: Spacing.three,
      bottom: Spacing.three,
    },
  });
}
