import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  index: { active: 'home', inactive: 'home-outline' },
  'my-pro': { active: 'person', inactive: 'person-outline' },
  'mind-map': { active: 'git-network', inactive: 'git-network-outline' },
  fixtures: { active: 'calendar', inactive: 'calendar-outline' },
  account: { active: 'settings', inactive: 'settings-outline' },
};

// Strava's floating-pill bottom nav. Critically, this FLOATS: it's
// position:absolute over the screen's own content rather than sitting in
// its own reserved flex slot below it — a reserved slot has its own
// background behind it (the navigator's root container, not the screen),
// which reads as a boxed-in "border" around the bar even with no border
// property set. Absolute + blur means real screen content continues
// underneath and shows through, which is what makes it read as floating
// rather than contained.
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.pill}>
        <BlurView tint="dark" intensity={60} style={StyleSheet.absoluteFill} />
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const label = descriptor?.options.title ?? route.name;
          const focused = state.index === index;
          const icons = TAB_ICONS[route.name] ?? TAB_ICONS.index;

          function onPress() {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={descriptor?.options.tabBarAccessibilityLabel ?? label}
              style={styles.tabTouchArea}>
              <View style={[styles.tabHighlight, focused && styles.tabHighlightActive]}>
                <Ionicons
                  name={focused ? icons.active : icons.inactive}
                  size={21}
                  color={focused ? CareerTheme.accent : CareerTheme.textSecondary}
                />
                <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
                  {label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    wrapper: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 16,
      paddingTop: 8,
      backgroundColor: 'transparent',
    },
    pill: {
      flexDirection: 'row',
      borderRadius: 32,
      overflow: 'hidden',
      backgroundColor: `${CareerTheme.surface}B3`,
      paddingVertical: 8,
      paddingHorizontal: 6,
    },
    tabTouchArea: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabHighlight: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      paddingVertical: 6,
      paddingHorizontal: 10,
      borderRadius: 20,
      minWidth: 56,
    },
    tabHighlightActive: {
      backgroundColor: CareerTheme.accentMuted,
    },
    label: {
      fontSize: 10,
      fontWeight: '700',
      color: CareerTheme.textSecondary,
    },
    labelActive: {
      color: CareerTheme.accent,
    },
  });
}
