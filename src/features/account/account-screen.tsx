import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionCard } from '@/components/action-card';
import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { SegmentedPills } from '@/components/segmented-pills';
import { CareerTheme, CategoryColor } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { useOnboardingGate } from '@/features/onboarding/onboarding-gate';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { clearAllDebriefs } from '@/lib/debrief-history';
import { clearAllFixtures } from '@/lib/fixtures';
import { clearFlowRecipe } from '@/lib/flow-recipe';
import { clearAllMindMapNodes } from '@/lib/mind-map-nodes';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';
import { isSyncConfigured, supabase } from '@/lib/supabase';
import { clearAllTombstones } from '@/lib/sync-tombstones';
import { pullCareerAfterRestore, syncNow } from '@/lib/sync';
import { useThemeMode, useThemeVersion } from '@/providers/theme-context';

type Mode =
  | 'status'
  | 'attach_email'
  | 'attach_code'
  | 'restore_email'
  | 'restore_code';

const SETTINGS_ROWS: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { icon: 'person-outline', label: 'Profile' },
  { icon: 'settings-outline', label: 'Preferences' },
  { icon: 'square-outline', label: 'Data and integrations' },
  { icon: 'diamond-outline', label: 'Privacy and security' },
  { icon: 'notifications-outline', label: 'Notifications' },
  { icon: 'help-circle-outline', label: 'Help and support' },
  { icon: 'information-circle-outline', label: 'About PitchPocket' },
];

export function AccountScreen() {
  const { status: gateStatus, completeOnboarding, resetOnboarding } = useOnboardingGate();
  const themeVersion = useThemeVersion();
  const [themeMode, setThemeMode] = useThemeMode();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [mode, setMode] = useState<Mode>('status');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dataRowExpanded, setDataRowExpanded] = useState(false);
  const [preferencesExpanded, setPreferencesExpanded] = useState(false);
  const [profileExpanded, setProfileExpanded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadPlayerProfile().then(setProfile);
    }, []),
  );

  useEffect(() => {
    if (!supabase) {
      // supabase is a module-level singleton, not reactive state — bailing
      // out of this mount-time session check is legitimate, not something
      // to derive during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSessionLoading(false);
      return;
    }
    // Kick a sync so first-time visitors get their anonymous identity, then
    // read whatever session we ended up with.
    syncNow()
      .catch(() => undefined)
      .then(() => supabase!.auth.getSession())
      .then((result) => {
        const session = result?.data.session ?? null;
        setHasSession(Boolean(session));
        setUserEmail(session?.user.email ?? null);
        setSessionLoading(false);
      });
  }, []);

  // Same-phone restore: the player reset/lost their local career but the
  // Supabase session survived (it lives outside the profile storage), so no
  // email round-trip is needed — just pull and rehydrate.
  async function restoreWithExistingSession() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const profile = await pullCareerAfterRestore();
    setBusy(false);
    if (profile) {
      await completeOnboarding(profile);
      router.replace('/');
      return;
    }
    setError('No saved career found on this account yet.');
  }

  async function beginAttach() {
    if (!supabase || busy) return;
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ email: email.trim() });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setNotice(`We sent a code to ${email.trim()}.`);
    setMode('attach_code');
  }

  async function confirmAttach() {
    if (!supabase || busy) return;
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email_change',
    });
    setBusy(false);
    if (verifyError) {
      setError(verifyError.message);
      return;
    }
    setUserEmail(email.trim());
    setNotice('Career secured — you can now restore it on any phone.');
    setMode('status');
    setCode('');
  }

  async function beginRestore() {
    if (!supabase || busy) return;
    setBusy(true);
    setError(null);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    });
    setBusy(false);
    if (otpError) {
      setError(
        otpError.message.toLowerCase().includes('signup')
          ? 'No career found under that email.'
          : otpError.message,
      );
      return;
    }
    setNotice(`We sent a code to ${email.trim()}.`);
    setMode('restore_code');
  }

  async function confirmRestore() {
    if (!supabase || busy) return;
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email',
    });
    if (verifyError) {
      setBusy(false);
      setError(verifyError.message);
      return;
    }
    // Signing into an account replaces whatever career is on this phone —
    // otherwise the local leftovers would union-push into the restored
    // account on the next sync.
    await Promise.all([
      clearAllFixtures(),
      clearAllDebriefs(),
      clearAllMindMapNodes(),
      clearFlowRecipe(),
      clearAllTombstones(),
    ]);
    const profile = await pullCareerAfterRestore();
    setBusy(false);
    if (profile) {
      if (gateStatus !== 'complete') {
        await completeOnboarding(profile);
      }
      router.replace('/');
      return;
    }
    setError('Signed in, but no saved career was found on that account.');
    setMode('status');
  }

  function confirmSignOut() {
    Alert.alert('Sign out', "This clears your career from this phone. It's safe in the cloud if you've backed it up.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await resetOnboarding();
          router.replace('/welcome');
        },
      },
    ]);
  }

  const identity = profile ? resolvePlayerContext(profile) : null;
  const displayName = profile?.name?.trim() || identity?.archetypeName || 'Player';

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Account</Text>
          <Text style={styles.subtitle}>Manage your account and preferences.</Text>

          {SETTINGS_ROWS.map((row) => (
            <View key={row.label}>
              <ActionCard
                title={row.label}
                icon={row.icon}
                onPress={
                  row.label === 'Profile'
                    ? () => setProfileExpanded((v) => !v)
                    : row.label === 'Data and integrations'
                      ? () => setDataRowExpanded((v) => !v)
                      : row.label === 'Preferences'
                        ? () => setPreferencesExpanded((v) => !v)
                        : undefined
                }
              />

              {row.label === 'Profile' && profileExpanded ? (
                <View style={styles.expandedSection}>
                  <View style={styles.profileSummaryRow}>
                    <View style={styles.profileAvatar}>
                      <Ionicons name="person" size={24} color={CareerTheme.accent} />
                    </View>
                    <View style={styles.profileTextBlock}>
                      <Text style={styles.profileName}>{displayName}</Text>
                      <Text style={styles.profileEmail} numberOfLines={1}>
                        {userEmail ?? 'Local only'}
                      </Text>
                    </View>
                  </View>
                  {identity ? (
                    <Text style={styles.body}>
                      {identity.positionLabel} · {identity.level}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {row.label === 'Preferences' && preferencesExpanded ? (
                <View style={styles.expandedSection}>
                  <Text style={styles.preferenceLabel}>Appearance</Text>
                  <SegmentedPills
                    value={themeMode}
                    onChange={setThemeMode}
                    options={[
                      { value: 'dark', label: 'Dark' },
                      { value: 'light', label: 'Light' },
                    ]}
                  />
                  <Text style={styles.body}>
                    Applies instantly. The dark/photo screens (splash, welcome, central) stay dark either way —
                    they&apos;re real photography, not colour tokens.
                  </Text>
                </View>
              ) : null}

              {row.label === 'Data and integrations' && dataRowExpanded ? (
                <View style={styles.expandedSection}>
                  {!isSyncConfigured ? (
                    <Text style={styles.body}>Cloud backup isn’t configured in this build — your career is saved on this phone only.</Text>
                  ) : sessionLoading ? (
                    <ActivityIndicator color={CareerTheme.accent} />
                  ) : (
                    <>
                      <View style={styles.statusCard}>
                        <Text style={styles.statusHeadline}>
                          {userEmail ? 'CAREER SECURED' : hasSession ? 'BACKED UP' : 'LOCAL ONLY'}
                        </Text>
                        <Text style={styles.body}>
                          {userEmail
                            ? `Your career is backed up and recoverable with ${userEmail}.`
                            : hasSession
                              ? 'Your career is backed up to the cloud, but only this phone can reach it. Add your email so you can restore it on any phone.'
                              : 'Couldn’t reach the cloud right now — your career is safe on this phone and will back up automatically when you’re back online.'}
                        </Text>
                      </View>

                      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
                      {error ? <Text style={styles.error}>{error}</Text> : null}

                      {mode === 'status' && gateStatus !== 'complete' && hasSession ? (
                        <PrimaryButton label="Restore this career" busy={busy} onPress={restoreWithExistingSession} />
                      ) : null}

                      {mode === 'status' && !userEmail && hasSession ? (
                        <PrimaryButton
                          label="Add your email"
                          onPress={() => {
                            setError(null);
                            setNotice(null);
                            setMode('attach_email');
                          }}
                        />
                      ) : null}

                      {mode === 'attach_email' || mode === 'restore_email' ? (
                        <>
                          <TextInput
                            value={email}
                            onChangeText={setEmail}
                            placeholder="you@example.com"
                            placeholderTextColor={CareerTheme.textMuted}
                            autoCapitalize="none"
                            autoComplete="email"
                            keyboardType="email-address"
                            style={styles.input}
                            accessibilityLabel="Email address"
                          />
                          <PrimaryButton
                            label="Send code"
                            busy={busy}
                            disabled={!email.includes('@')}
                            onPress={mode === 'attach_email' ? beginAttach : beginRestore}
                          />
                        </>
                      ) : null}

                      {mode === 'attach_code' || mode === 'restore_code' ? (
                        <>
                          <TextInput
                            value={code}
                            onChangeText={setCode}
                            placeholder="Code from the email"
                            placeholderTextColor={CareerTheme.textMuted}
                            keyboardType="number-pad"
                            maxLength={10}
                            style={styles.input}
                            accessibilityLabel="Verification code"
                          />
                          <PrimaryButton
                            label="Confirm"
                            busy={busy}
                            disabled={code.trim().length < 6}
                            onPress={mode === 'attach_code' ? confirmAttach : confirmRestore}
                          />
                        </>
                      ) : null}

                      {mode !== 'status' ? (
                        <AnimatedPressable
                          onPress={() => {
                            setMode('status');
                            setError(null);
                            setNotice(null);
                            setCode('');
                          }}
                          style={styles.ghostLink}
                          accessibilityRole="button"
                          accessibilityLabel="Cancel">
                          <Text style={styles.ghostLinkText}>Cancel</Text>
                        </AnimatedPressable>
                      ) : null}

                      {mode === 'status' ? (
                        <AnimatedPressable
                          onPress={() => {
                            setError(null);
                            setNotice(null);
                            setMode('restore_email');
                          }}
                          style={styles.ghostLink}
                          accessibilityRole="button"
                          accessibilityLabel="Restore a career by email">
                          <Text style={styles.ghostLinkText}>
                            {userEmail ? 'Sign into a different account' : 'Already have a career on another phone? Restore it'}
                          </Text>
                        </AnimatedPressable>
                      ) : null}
                    </>
                  )}
                </View>
              ) : null}
            </View>
          ))}

          <AnimatedPressable
            onPress={confirmSignOut}
            style={styles.signOutButton}
            accessibilityRole="button"
            accessibilityLabel="Sign out">
            <Text style={styles.signOutText}>Sign out</Text>
          </AnimatedPressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// `_themeVersion` is unused inside — it's a parameter purely so the
// useMemo call site above passing it counts as "using" the dependency
// (CareerTheme's values are read fresh each call since it's a mutable
// object; the version number itself is never read, just needed to force
// recomputation when it changes).
function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    safeArea: {
      flex: 1,
    },
    content: {
      padding: Spacing.four,
      gap: Spacing.three,
      paddingBottom: Spacing.six,
    },
    statusCard: {
      backgroundColor: CareerTheme.surface,
      borderLeftWidth: 4,
      borderLeftColor: CareerTheme.accent,
      borderRadius: 16,
      padding: Spacing.three,
      gap: Spacing.one,
    },
    statusHeadline: {
      color: CareerTheme.accent,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 1.5,
    },
    body: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
    notice: {
      color: CareerTheme.accent,
      fontSize: 13,
    },
    error: {
      color: CategoryColor.red,
      fontSize: 13,
    },
    input: {
      backgroundColor: CareerTheme.surface,
      borderWidth: 1,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      padding: Spacing.three,
      color: CareerTheme.text,
      fontSize: 16,
    },
    ghostLink: {
      alignItems: 'center',
      padding: Spacing.two,
    },
    ghostLinkText: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      textDecorationLine: 'underline',
    },
    title: {
      color: CareerTheme.text,
      fontSize: 26,
      fontWeight: '800',
    },
    subtitle: {
      color: CareerTheme.textSecondary,
      fontSize: 14,
      marginBottom: Spacing.one,
    },
    profileSummaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.three,
    },
    profileAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: CareerTheme.accentMuted,
      borderWidth: 1.5,
      borderColor: CareerTheme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileTextBlock: {
      flex: 1,
    },
    profileName: {
      color: CareerTheme.text,
      fontSize: 16,
      fontWeight: '800',
    },
    profileEmail: {
      color: CareerTheme.textSecondary,
      fontSize: 13,
      marginTop: 2,
    },
    expandedSection: {
      backgroundColor: CareerTheme.surfaceRaised,
      borderRadius: 14,
      padding: Spacing.three,
      marginTop: -Spacing.one,
      gap: Spacing.two,
    },
    preferenceLabel: {
      color: CareerTheme.textMuted,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    signOutButton: {
      backgroundColor: CareerTheme.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      paddingVertical: Spacing.three,
      alignItems: 'center',
      marginTop: Spacing.two,
    },
    signOutText: {
      color: CategoryColor.red,
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
