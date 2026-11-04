import { Tabs } from 'expo-router/js-tabs';

import { FloatingTabBar } from '@/components/floating-tab-bar';

// Five tabs, matching the reference exactly — Central, My Pro, Mind Map,
// Fixtures, Account. Debrief/Echo Chat, Add Fixture, Flow Recipe, and
// Pre-Match Reset stay reachable as pushed stack screens from within these
// tabs (entry points live on Central and My Pro), the same mix Apple's own
// apps use.
//
// tabBar is fully custom (see floating-tab-bar.tsx — Strava's floating-pill
// bottom nav, reproduced structurally), so per-screen tabBarIcon/tint
// options aren't used here; FloatingTabBar owns its own icon map and reads
// each screen's `title` directly for its label.
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Central' }} />
      <Tabs.Screen name="my-pro" options={{ title: 'My Pro' }} />
      <Tabs.Screen name="mind-map" options={{ title: 'Mind Map' }} />
      <Tabs.Screen name="fixtures" options={{ title: 'Fixtures' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
