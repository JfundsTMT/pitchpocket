import { useMemo } from 'react';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, Text, View } from 'react-native';

import { CareerTheme, StatusColor } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

type ArcGaugeProps = {
  value: number; // 0–100
  label: string;
  labelColor?: string;
  size?: number;
};

// 270° readiness gauge — three fixed colour zones (red/amber/green) as the
// background track, a single gold progress arc drawn on top up to `value`,
// gap centred at the bottom. Matches the Health tab's "Readiness" dial.
// Zone widths are illustrative bands (0–39 bad, 40–69 watch, 70–100 good),
// not a scientific split — there's no real readiness model behind this yet.
export function ArcGauge({ value, label, labelColor = StatusColor.good, size = 140 }: ArcGaugeProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const strokeWidth = 10;
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const sweep = circumference * 0.75;
  const gap = circumference - sweep;
  const rotation = 135;

  const zones = [
    { fraction: 0.4, color: StatusColor.bad },
    { fraction: 0.3, color: StatusColor.warning },
    { fraction: 0.3, color: StatusColor.good },
  ];
  let offsetAcc = 0;

  const progressLength = sweep * (value / 100);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {zones.map((zone, index) => {
          const zoneLength = sweep * zone.fraction;
          const el = (
            <Circle
              key={index}
              cx={cx}
              cy={cy}
              r={r}
              stroke={zone.color}
              strokeOpacity={0.28}
              strokeWidth={strokeWidth}
              strokeDasharray={`${zoneLength} ${circumference - zoneLength}`}
              strokeDashoffset={-offsetAcc}
              strokeLinecap="butt"
              fill="none"
              transform={`rotate(${rotation} ${cx} ${cy})`}
            />
          );
          offsetAcc += zoneLength;
          return el;
        })}
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={CareerTheme.accent}
          strokeWidth={strokeWidth}
          strokeDasharray={`${progressLength} ${circumference - progressLength}`}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(${rotation} ${cx} ${cy})`}
        />
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={CareerTheme.surfaceRaised}
          strokeWidth={strokeWidth}
          strokeDasharray={`${gap} ${sweep}`}
          strokeDashoffset={-sweep}
          strokeLinecap="butt"
          fill="none"
          transform={`rotate(${rotation} ${cx} ${cy})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={styles.value}>{Math.round(value)}</Text>
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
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
    },
    value: {
      fontSize: 32,
      fontWeight: '800',
      color: CareerTheme.text,
    },
    label: {
      fontSize: 12,
      fontWeight: '700',
      marginTop: 2,
    },
  });
}
