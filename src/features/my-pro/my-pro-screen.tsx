import myProBackground from '@/assets/images/my-pro-background.png';
import { Redirect, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CareerTheme } from '@/constants/career-theme';
import { Hub } from '@/constants/hub-palette';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';

// The dedicated home for the player's identity and progress — the deeper
// insights CLAUDE.md describes (attributes, patterns) land here once
// there's real debrief history to evidence them honestly. Deliberately
// sparse right now: My Pro and Training Focus already live on Central, and
// what belongs here instead of just duplicating them is still an open
// question — don't fill the space with anything until that's settled.
export function MyProScreen() {
  const { status } = useOnboardingGate();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'complete') return;
      let cancelled = false;
      loadPlayerProfile().then((loadedProfile) => {
        if (cancelled) return;
        setProfile(loadedProfile);
        setDataLoaded(true);
      });
      return () => {
        cancelled = true;
      };
    }, [status]),
  );

  if (status === 'loading') {
    return null;
  }

  if (status === 'needed') {
    return <Redirect href="/onboarding" />;
  }

  if (!dataLoaded || !profile) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator color={CareerTheme.accent} />
      </View>
    );
  }

  const identity = resolvePlayerContext(profile);
  const positionCode = profile.position.replace('_', '/');

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Full scene, uncropped — sized to the art's own aspect ratio rather
              than cover-cropped to fill the screen, so nothing gets cut off. */}
          <View style={styles.banner}>
            <Image source={myProBackground} style={styles.bannerImage} resizeMode="cover" />
            <LinearGradient colors={['transparent', Hub.field]} style={styles.bannerFade} />
          </View>

          <View style={styles.body}>
            <View style={styles.identityRow}>
              <View style={styles.crest}>
                <Text style={styles.crestText}>{positionCode}</Text>
              </View>
              <View style={styles.identityText}>
                <Text style={styles.identityName} numberOfLines={1}>
                  {identity.archetypeName}
                </Text>
                <Text style={styles.identityLevel} numberOfLines={1}>
                  {identity.level}
                </Text>
              </View>
            </View>
            <Text style={styles.ticker} numberOfLines={2}>
              “{identity.ambition}”
            </Text>

            <Text style={styles.insightsNote}>
              What lives on this screen is still being worked out — My Pro and Training Focus stay on Central for
              now. Attributes and deeper patterns will show up here once there’s real debrief history to evidence
              them honestly.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Hub.field,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.six,
  },
  // Sized to the art's own aspect ratio (1600×928 after cropping out the
  // photographed screen's bezel) rather than cover-cropped to fill the
  // screen — the whole scene stays visible, full width, natural height.
  banner: {
    width: '100%',
    aspectRatio: 1600 / 928,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.three,
    marginTop: -Spacing.four,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  crest: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: CareerTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crestText: {
    color: CareerTheme.accent,
    fontSize: 16,
    fontWeight: '900',
  },
  identityText: {
    flexShrink: 1,
    gap: 2,
  },
  identityName: {
    color: CareerTheme.text,
    fontSize: 22,
    fontWeight: '900',
  },
  identityLevel: {
    color: CareerTheme.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  ticker: {
    color: CareerTheme.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  insightsNote: {
    color: CareerTheme.textMuted,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    paddingHorizontal: Spacing.two,
  },
});
