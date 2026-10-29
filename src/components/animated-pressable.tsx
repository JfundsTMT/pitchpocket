import { forwardRef, type ElementRef } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { Motion } from '@/constants/motion';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

type AnimatedPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
};

// The one press-feedback primitive: instant scale on press-in, a
// critically-damped spring back on release (Apple's default — see the
// apple-design skill). Respects the OS reduced-motion setting by dropping
// the scale and keeping only Pressable's built-in opacity dim.
export const AnimatedPressable = forwardRef<ElementRef<typeof Pressable>, AnimatedPressableProps>(
  ({ style, onPressIn, onPressOut, ...props }, ref) => {
    const reducedMotion = useReducedMotion();
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    return (
      <AnimatedPressableBase
        ref={ref}
        style={[style, reducedMotion ? null : animatedStyle]}
        onPressIn={(e) => {
          if (!reducedMotion) scale.value = withSpring(Motion.pressScale, Motion.press);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          if (!reducedMotion) scale.value = withSpring(1, Motion.press);
          onPressOut?.(e);
        }}
        {...props}
      />
    );
  },
);
AnimatedPressable.displayName = 'AnimatedPressable';
