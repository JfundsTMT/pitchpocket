import splashArtwork from '@/assets/images/splash-artwork.png';
import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { CareerTheme } from '@/constants/career-theme';
import { useThemeVersion } from '@/providers/theme-context';

// The real, founder-approved splash artwork (01_Splash.png from the
// reference pack) — a single flattened hero image (night pitch photo, the
// geometric gold "P" mark, the PitchPocket wordmark and tagline), cropped
// to just the screen content (phone-mockup bezel and the mockup's baked-in
// fake status bar removed; the live StatusBar from the root layout renders
// on top instead). Shown full-bleed, edge to edge — no SafeAreaView inset,
// matching the reference exactly.
//
// Deliberately NOT decomposed into separate logo/text/photo layers: there's
// no isolated transparent logo asset and no identified font match for the
// stylised "PitchPocket" lettering in the source art, so rebuilding it from
// parts would mean silently redesigning rather than reproducing the
// approved original. Flagged rather than improvised, per the pack's own
// instruction to explain discrepancies instead of substituting a new
// design.
export function SplashScreen() {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={styles.root}>
      <Image source={splashArtwork} style={styles.artwork} resizeMode="cover" />
    </View>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    artwork: {
      width: '100%',
      height: '100%',
    },
  });
}
