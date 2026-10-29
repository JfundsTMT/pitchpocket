import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';

// The one persistent, native-feeling nav surface in the app — translucent,
// icon + label, gold active state, matching iOS's own tab bar. Everything
// else (Fixtures, Account, Debrief, Recipe) stays reachable as pushed stack
// screens from within these tabs — the same mix Apple's own apps use.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: CareerTheme.accent,
        tabBarInactiveTintColor: CareerTheme.textSecondary,
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopColor: CareerTheme.border,
          borderTopWidth: StyleSheet.hairlineWidth,
        },
        tabBarBackground: () => <BlurView tint="dark" intensity={80} style={StyleSheet.absoluteFill} />,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Central',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-pro"
        options={{
          title: 'My Pro',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mind-map"
        options={{
          title: 'Mind Map',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? 'git-network' : 'git-network-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
