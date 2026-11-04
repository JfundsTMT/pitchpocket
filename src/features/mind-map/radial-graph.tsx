import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

export type RadialGraphNode = {
  id: string;
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  // A "not yet explored" slot — dashed ring, a bare "+", no label. Real
  // nodes (a category, or a pinned insight) always carry label + icon.
  placeholder?: boolean;
};

type RadialGraphProps = {
  centerLabel: string;
  centerIcon: keyof typeof Ionicons.glyphMap;
  nodes: RadialGraphNode[];
  // Degrees, clockwise from the top, one per entry in `nodes`.
  angles: number[];
  onSelectNode: (node: RadialGraphNode) => void;
  viewportHeight?: number;
};

const CENTER_RADIUS = 54;
const NODE_RADIUS = 46;
const RING_DISTANCE = 136;
const CANVAS_SIZE = 420;
const MIN_SCALE = 0.6;
const MAX_SCALE = 2.2;

// The reusable "Obsidian-style" graph: a highlighted center node, up to six
// satellites radiating from it, connecting lines, smooth pan + pinch-zoom,
// and recenter/zoom controls — the same shape whether it's the Master Map
// (You → six categories) or a focused Category Map (a category → its own
// concepts). Readability over elaborate animation, per the reference spec.
export function RadialGraph({ centerLabel, centerIcon, nodes, angles, onSelectNode, viewportHeight = 380 }: RadialGraphProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const startScale = useSharedValue(1);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY;
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      startScale.value = scale.value;
    })
    .onUpdate((event) => {
      scale.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, startScale.value * event.scale));
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const canvasStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }, { scale: scale.value }],
  }));

  // react-hooks/immutability (the React Compiler ESLint rule) doesn't know
  // Reanimated's useSharedValue() `.value` is a ref-like escape hatch safe
  // to write from a JS-thread event handler — it only special-cases
  // useRef()'s `.current`. This is a known false positive for Reanimated
  // interop, not a real purity violation: these run from Pressable's
  // onPress, never during render.
  const recenter = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability
    translateX.value = withTiming(0, { duration: 250 });
    // eslint-disable-next-line react-hooks/immutability
    translateY.value = withTiming(0, { duration: 250 });
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withTiming(1, { duration: 250 });
  }, [translateX, translateY, scale]);

  const zoomIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withTiming(Math.min(MAX_SCALE, scale.value + 0.25), { duration: 150 });
  }, [scale]);

  const zoomOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability
    scale.value = withTiming(Math.max(MIN_SCALE, scale.value - 0.25), { duration: 150 });
  }, [scale]);

  const center = CANVAS_SIZE / 2;
  const positions = nodes.map((node, index) => {
    const angle = (angles[index] * Math.PI) / 180;
    return { node, x: center + RING_DISTANCE * Math.cos(angle), y: center + RING_DISTANCE * Math.sin(angle) };
  });

  return (
    <View style={[styles.viewport, { height: viewportHeight }]}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.canvas, { width: CANVAS_SIZE, height: CANVAS_SIZE }, canvasStyle]}>
          <Svg width={CANVAS_SIZE} height={CANVAS_SIZE} style={StyleSheet.absoluteFill}>
            {positions.map(({ node, x, y }) => (
              <Line key={`line-${node.id}`} x1={center} y1={center} x2={x} y2={y} stroke={CareerTheme.border} strokeWidth={1.5} />
            ))}
          </Svg>

          <View
            style={[
              styles.centerNode,
              {
                left: center - CENTER_RADIUS,
                top: center - CENTER_RADIUS,
                width: CENTER_RADIUS * 2,
                height: CENTER_RADIUS * 2,
                borderRadius: CENTER_RADIUS,
              },
            ]}>
            <Ionicons name={centerIcon} size={24} color={CareerTheme.accent} />
            <Text style={styles.centerLabel} numberOfLines={1}>
              {centerLabel}
            </Text>
          </View>

          {positions.map(({ node, x, y }) => (
            <AnimatedPressable
              key={node.id}
              onPress={() => onSelectNode(node)}
              style={[
                styles.satellite,
                node.placeholder && styles.satellitePlaceholder,
                { left: x - NODE_RADIUS, top: y - NODE_RADIUS, width: NODE_RADIUS * 2, height: NODE_RADIUS * 2, borderRadius: NODE_RADIUS },
              ]}
              accessibilityRole="button"
              accessibilityLabel={node.label ?? 'Not yet explored'}>
              {node.placeholder ? (
                <Ionicons name="add" size={20} color={CareerTheme.textMuted} />
              ) : (
                <>
                  <Ionicons name={node.icon ?? 'ellipse-outline'} size={18} color={CareerTheme.text} />
                  <Text style={styles.satelliteLabel} numberOfLines={1}>
                    {node.label}
                  </Text>
                </>
              )}
            </AnimatedPressable>
          ))}
        </Animated.View>
      </GestureDetector>

      <View style={styles.controls}>
        <AnimatedPressable onPress={recenter} style={styles.controlButton} accessibilityRole="button" accessibilityLabel="Recenter map">
          <Ionicons name="scan-outline" size={17} color={CareerTheme.text} />
        </AnimatedPressable>
        <AnimatedPressable onPress={zoomOut} style={styles.controlButton} accessibilityRole="button" accessibilityLabel="Zoom out">
          <Ionicons name="remove" size={17} color={CareerTheme.text} />
        </AnimatedPressable>
        <AnimatedPressable onPress={zoomIn} style={styles.controlButton} accessibilityRole="button" accessibilityLabel="Zoom in">
          <Ionicons name="add" size={17} color={CareerTheme.text} />
        </AnimatedPressable>
      </View>
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    viewport: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    canvas: {
      position: 'relative',
    },
    centerNode: {
      position: 'absolute',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      backgroundColor: '#8A6416',
      borderWidth: 2.5,
      borderColor: CareerTheme.accent,
    },
    centerLabel: {
      color: CareerTheme.accent,
      fontSize: 14,
      fontWeight: '800',
    },
    satellite: {
      position: 'absolute',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingHorizontal: 6,
      backgroundColor: CareerTheme.surface,
      borderWidth: 1.5,
      borderColor: CareerTheme.border,
    },
    satellitePlaceholder: {
      backgroundColor: 'transparent',
      borderStyle: 'dashed',
      borderColor: CareerTheme.textMuted,
    },
    satelliteLabel: {
      color: CareerTheme.text,
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
    controls: {
      position: 'absolute',
      left: 12,
      bottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      backgroundColor: CareerTheme.surface,
      borderRadius: 20,
      padding: 4,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
    },
    controlButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
