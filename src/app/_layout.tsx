import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ErrorBoundary } from '@/components/error-boundary';
import { applyThemeMode } from '@/constants/career-theme';
import { OnboardingGateProvider, useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { initSync } from '@/lib/sync';
import { loadThemeMode, type ThemeMode } from '@/lib/theme-preference';
import { ThemeContextProvider } from '@/providers/theme-context';

SplashScreen.preventAutoHideAsync();
initSync();

function SplashGate() {
  const { status } = useOnboardingGate();

  useEffect(() => {
    if (status !== 'loading') {
      SplashScreen.hideAsync();
    }
  }, [status]);

  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [initialMode, setInitialMode] = useState<ThemeMode | null>(null);

  // Theme is live now (see providers/theme-context.tsx) — every screen
  // rebuilds its StyleSheet via useMemo keyed on useThemeVersion(), so a
  // toggle after boot applies instantly, no reload needed. This initial
  // read + applyThemeMode() call is only about what CareerTheme (and the
  // Account picker) should start as on cold boot, before the saved
  // preference has loaded — kept behind the native splash screen so
  // there's no flash of the wrong theme.
  useEffect(() => {
    loadThemeMode().then((mode) => {
      applyThemeMode(mode);
      setInitialMode(mode);
    });
  }, []);

  if (initialMode === null) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <ErrorBoundary>
        <ThemeContextProvider initialMode={initialMode}>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <OnboardingGateProvider>
              <SplashGate />
              <StatusBar style="light" />
              <Stack screenOptions={{ headerShown: false }} />
            </OnboardingGateProvider>
          </ThemeProvider>
        </ThemeContextProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
