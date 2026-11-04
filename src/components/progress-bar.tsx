import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

type ProgressBarProps = {
  progress: number; // 0–1
  height?: number;
};

export function ProgressBar({ progress, height = 6 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, borderRadius: height / 2 }]} />
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    track: {
      backgroundColor: CareerTheme.surfaceRaised,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      backgroundColor: CareerTheme.accent,
    },
  });
}
