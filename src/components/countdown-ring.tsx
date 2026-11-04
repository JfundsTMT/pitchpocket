import { useMemo } from 'react';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, Text, View } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

type CountdownRingProps = {
  progress: number; // 0–1, fraction of the ring filled
  size?: number;
  timeLabel: string;
  title: string;
  subtitle: string;
};

// Flow Recipe's full-circle countdown ring. The "glow" is faked with a
// second, wider, low-opacity stroke behind the real progress arc — there's
// no blur filter available on react-native-svg's RN renderer, and a plain
// hairline ring read as flat/cheap against the reference's glowing version.
export function CountdownRing({ progress, size = 260, timeLabel, title, subtitle }: CountdownRingProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const filled = circumference * Math.max(0, Math.min(1, progress));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={cx} cy={cy} r={r} stroke={CareerTheme.surfaceRaised} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={CareerTheme.accent}
          strokeOpacity={0.25}
          strokeWidth={strokeWidth + 10}
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={CareerTheme.accent}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${circumference - filled}`}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.time}>{timeLabel}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    center: {
      position: 'absolute',
      inset: 0,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    time: {
      fontSize: 40,
      fontWeight: '800',
      color: CareerTheme.text,
      fontVariant: ['tabular-nums'],
    },
    title: {
      fontSize: 15,
      fontWeight: '700',
      color: CareerTheme.text,
      marginTop: 8,
    },
    subtitle: {
      fontSize: 12,
      color: CareerTheme.textMuted,
      marginTop: 2,
    },
  });
}
