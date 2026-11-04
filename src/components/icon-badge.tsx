import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

type IconBadgeProps = {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  size?: number;
  ringed?: boolean;
};

// The circular icon-in-a-ring treatment used throughout the reference —
// archetype cards, fixture-type rows, pre-match checklist items, My Pro's
// "Key information" rows. A soft tint fill plus a matching ring, never a
// hard-filled disc — that's what reads as "icon chip" rather than "button".
export function IconBadge({ name, color, size = 40, ringed = true }: IconBadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${color}26`,
          borderWidth: ringed ? 1.5 : 0,
          borderColor: `${color}80`,
        },
      ]}>
      <Ionicons name={name} size={size * 0.48} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
