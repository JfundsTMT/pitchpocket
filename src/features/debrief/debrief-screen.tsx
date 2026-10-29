import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { AudioWaveform } from '@/components/audio-waveform';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { Hub } from '@/constants/hub-palette';
import { ECHO_THINKING_PHRASES, FOCUS_PLAN_PHRASES, TRANSCRIBING_PHRASES } from '@/constants/loading-phrases';
import { Spacing } from '@/constants/theme';
import { resolvePlayerContext } from '@/features/debrief/resolve-player-context';
import { useLoadingPhrase } from '@/hooks/use-loading-phrase';
import {
  appendDebriefTurn,
  buildRecentDebriefContext,
  createDebriefRecord,
  loadDebriefHistory,
  saveDebriefSummary,
  setNodeOfferStatus,
  type DebriefTurn,
  type NodeOffer,
} from '@/lib/debrief-history';
import { draftFocusPlan, getEchoResponse, summarizeDebrief, transcribeAudio, updateMemory, type EchoApiError } from '@/lib/echo-api';
import { createFocusBlock } from '@/lib/focus-blocks';
import { loadFixtures, type Fixture } from '@/lib/fixtures';
import { createMindMapNode } from '@/lib/mind-map-nodes';
import { isUnsetPlayerMemory, loadPlayerMemory, savePlayerMemory, type MemoryFactDraft } from '@/lib/player-memory';
import { loadPlayerProfile, type PlayerProfile } from '@/lib/player-profile';

// Soft warning threshold shown in the UI. The real limit is enforced
// server-side (see server/api/transcribe.ts MAX_AUDIO_BYTES) — recordings
// past this point risk exceeding Vercel's 4.5MB request body cap once
// base64-encoded, which surfaces as a clear "audio_too_large" retry state.
const RECORDING_WARNING_SECONDS = 5 * 60;
// Hard stop before the upload is guaranteed to be rejected — losing a long
// debrief to a 413 after the fact is worse than cutting it off with warning.
const RECORDING_HARD_STOP_SECONDS = 10 * 60;

// One composer for both input methods: typing and voice both land in the
// same editable box. Voice transcription appends into it rather than
// sending straight away, so a mis-heard word can be fixed before it goes
// to Echo. There's no separate "choose speech or text" step — both are
// just always available from the same screen.
type ScreenState =
  | { phase: 'loading_profile' }
  | { phase: 'no_profile' }
  | { phase: 'composing' }
  | { phase: 'recording' }
  | { phase: 'transcribing'; fileUri: string }
  | { phase: 'transcribe_error'; fileUri: string; error: EchoApiError }
  | { phase: 'thinking'; pendingTranscript: string }
  | { phase: 'echo_error'; pendingTranscript: string; error: EchoApiError }
  | { phase: 'done' };

type DebriefScreenProps = {
  fixtureId?: string;
};

// A second, separate commitment beyond pinning a node — pinning means "this
// is real," starting a focus block means "I'm actively going to work on
// it." Keyed by turn index; only exists in-session (not persisted on the
// turn itself) since the FocusBlock record it produces is the real artifact.
type FocusPromptState =
  | { phase: 'offering'; nodeId: string }
  | { phase: 'drafting'; nodeId: string }
  | { phase: 'error'; nodeId: string; message: string }
  | { phase: 'started'; plan: string[] }
  | { phase: 'skipped' };

export function DebriefScreen({ fixtureId }: DebriefScreenProps) {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [memoryFacts, setMemoryFacts] = useState<MemoryFactDraft[]>([]);
  const [fixture, setFixture] = useState<Fixture | null>(null);
  const [turns, setTurns] = useState<DebriefTurn[]>([]);
  const [focusPrompts, setFocusPrompts] = useState<Record<number, FocusPromptState>>({});
  const [draft, setDraft] = useState('');
  const [state, setState] = useState<ScreenState>({ phase: 'loading_profile' });
  const recorder = useAudioRecorder({ ...RecordingPresets.LOW_QUALITY, isMeteringEnabled: true });
  const recorderState = useAudioRecorderState(recorder, 100);
  const autoStopFired = useRef(false);
  // The persisted record for this conversation — null until the first
  // exchange completes, then every reply appends to the same record instead
  // of creating a new one.
  const recordId = useRef<string | null>(null);

  useEffect(() => {
    Promise.all([loadPlayerProfile(), loadFixtures(), loadPlayerMemory(), loadDebriefHistory()]).then(
      ([loadedProfile, loadedFixtures, loadedMemory, loadedHistory]) => {
        setProfile(loadedProfile);
        setMemoryFacts(loadedMemory.facts.map((f) => ({ text: f.text, kind: f.kind, debriefIds: f.debriefIds })));
        setFixture(fixtureId ? (loadedFixtures.find((f) => f.id === fixtureId) ?? null) : null);
        setState(loadedProfile ? { phase: 'composing' } : { phase: 'no_profile' });

        // Backfill: memory only regenerates at the close of a debrief, so an
        // account with real history from before memory existed (or before
        // their first debrief since) would otherwise sit with empty memory
        // indefinitely, never reflecting anything that already happened.
        // Never on the critical path — this debrief can start before it
        // resolves; the result is ready for the next one either way.
        if (loadedProfile && isUnsetPlayerMemory(loadedMemory) && loadedHistory.length > 0) {
          updateMemory(resolvePlayerContext(loadedProfile), [], buildRecentDebriefContext(loadedHistory))
            .then((result) => {
              if (result.ok && result.data.facts.length > 0) {
                savePlayerMemory(result.data.facts);
                setMemoryFacts(result.data.facts);
              }
            })
            .catch((error) => console.warn('Memory backfill failed', error));
        }
      },
    );
  }, [fixtureId]);

  // Save the moment each exchange completes, so nothing is lost if the
  // player navigates away mid-conversation — the first exchange creates the
  // record, every reply after that appends a turn to it. Then regenerate
  // the running summary+signals from the full conversation so far — fire
  // and forget, never blocking the UI, since a missing summary just falls
  // back to raw transcript elsewhere (see buildRecentDebriefContext).
  useEffect(() => {
    if (state.phase !== 'done' || turns.length === 0) return;
    const latestTurn = turns[turns.length - 1];
    const allTurnsSoFar = turns;

    async function persistAndSummarize() {
      let id = recordId.current;
      if (!id) {
        const record = await createDebriefRecord({ fixtureId, ...latestTurn });
        id = record.id;
        recordId.current = id;
      } else {
        await appendDebriefTurn(id, latestTurn);
      }
      if (!profile) return;
      const result = await summarizeDebrief(allTurnsSoFar, resolvePlayerContext(profile));
      if (result.ok) {
        await saveDebriefSummary(id, { text: result.data.summary, signals: result.data.signals });
      }
    }

    persistAndSummarize().catch((error) => console.warn('Debrief save/summarize failed', error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turns.length, state.phase]);

  // Hard auto-stop: past this point the upload would be rejected anyway, so
  // send what we have rather than letting the player lose the whole debrief.
  // The ref guards against re-entry while the async stop is in flight.
  useEffect(() => {
    const elapsed = recorderState.durationMillis ? recorderState.durationMillis / 1000 : 0;
    if (state.phase === 'recording' && elapsed >= RECORDING_HARD_STOP_SECONDS && !autoStopFired.current) {
      autoStopFired.current = true;
      handleStopRecording();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, recorderState.durationMillis]);

  async function handleStartRecording() {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setState({
        phase: 'transcribe_error',
        fileUri: '',
        error: { kind: 'server_error', message: 'Mic permission denied. Enable it in Settings to record a debrief.' },
      });
      return;
    }
    // iOS rejects allowsRecording without playsInSilentMode also enabled —
    // .playAndRecord requires both together, whatever the documented default.
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    autoStopFired.current = false;
    recorder.record();
    setState({ phase: 'recording' });
  }

  async function handleStopRecording() {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    const uri = recorder.uri;
    if (!uri) {
      setState({ phase: 'composing' });
      return;
    }
    await runTranscription(uri);
  }

  async function handleDiscardRecording() {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    setState({ phase: 'composing' });
  }

  async function runTranscription(fileUri: string) {
    setState({ phase: 'transcribing', fileUri });
    const result = await transcribeAudio(fileUri);
    if (!result.ok) {
      setState({ phase: 'transcribe_error', fileUri, error: result.error });
      return;
    }
    const heard = result.data.transcript.trim();
    // A silent or unintelligible recording produces a near-empty transcript.
    // If there's nothing typed already either, that's worth telling the
    // player rather than silently returning to an empty box.
    if (heard.length < 5) {
      if (draft.trim().length === 0) {
        setState({
          phase: 'transcribe_error',
          fileUri,
          error: {
            kind: 'server_error',
            message: "Couldn't hear anything in that recording — try again a bit closer to the mic.",
          },
        });
        return;
      }
      setState({ phase: 'composing' });
      return;
    }
    setDraft((current) => (current.trim().length > 0 ? `${current.trim()} ${heard}` : heard));
    setState({ phase: 'composing' });
  }

  function handleSend() {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    runEchoResponse(text);
  }

  async function runEchoResponse(pendingTranscript: string) {
    if (!profile) return;
    setState({ phase: 'thinking', pendingTranscript });
    const result = await getEchoResponse(turns, pendingTranscript, resolvePlayerContext(profile), memoryFacts);
    if (!result.ok) {
      setState({ phase: 'echo_error', pendingTranscript, error: result.error });
      return;
    }
    const nodeOffer: NodeOffer | undefined = result.data.nodeOffer
      ? { label: result.data.nodeOffer.label, status: 'pending' }
      : undefined;
    setTurns((current) => [
      ...current,
      { transcript: pendingTranscript, echoResponse: result.data.echoResponse, nodeOffer },
    ]);
    setState({ phase: 'done' });
  }

  // The player accepting/declining Echo's offer to pin a discovery. Best
  // effort on the debrief-record link: if the record hasn't finished being
  // created yet (a narrow race right after the very first turn), the node
  // still gets pinned, just without that backlink.
  async function handlePinNode(turnIndex: number) {
    const turn = turns[turnIndex];
    if (!turn?.nodeOffer) return;
    const node = await createMindMapNode({ label: turn.nodeOffer.label, debriefId: recordId.current ?? undefined });
    if (recordId.current) {
      await setNodeOfferStatus(recordId.current, turnIndex, 'accepted');
    }
    setTurns((current) =>
      current.map((t, i) => (i === turnIndex && t.nodeOffer ? { ...t, nodeOffer: { ...t.nodeOffer, status: 'accepted' } } : t)),
    );
    setFocusPrompts((current) => ({ ...current, [turnIndex]: { phase: 'offering', nodeId: node.id } }));
  }

  async function handleSkipNode(turnIndex: number) {
    const turn = turns[turnIndex];
    if (!turn?.nodeOffer || !recordId.current) return;
    await setNodeOfferStatus(recordId.current, turnIndex, 'declined');
    setTurns((current) =>
      current.map((t, i) => (i === turnIndex && t.nodeOffer ? { ...t, nodeOffer: { ...t.nodeOffer, status: 'declined' } } : t)),
    );
  }

  // The player's second, separate commit: drafting and saving an actual
  // focus block from the insight they already pinned. Errors surface
  // in-place with a retry — this is a real network call, same bar as the
  // rest of the debrief pipeline.
  async function handleStartFocusBlock(turnIndex: number) {
    const promptState = focusPrompts[turnIndex];
    const turn = turns[turnIndex];
    if (!promptState || (promptState.phase !== 'offering' && promptState.phase !== 'error') || !turn?.nodeOffer || !profile) {
      return;
    }
    const { nodeId } = promptState;
    setFocusPrompts((current) => ({ ...current, [turnIndex]: { phase: 'drafting', nodeId } }));
    const result = await draftFocusPlan(resolvePlayerContext(profile), turn.nodeOffer.label, {
      transcript: turn.transcript,
      echoResponse: turn.echoResponse,
    });
    if (!result.ok || result.data.plan.length === 0) {
      setFocusPrompts((current) => ({
        ...current,
        [turnIndex]: {
          phase: 'error',
          nodeId,
          message: result.ok ? "Couldn't draft a plan from that — try again?" : result.error.message,
        },
      }));
      return;
    }
    await createFocusBlock({ nodeId, label: turn.nodeOffer.label, plan: result.data.plan });
    setFocusPrompts((current) => ({ ...current, [turnIndex]: { phase: 'started', plan: result.data.plan } }));
  }

  function handleSkipFocusBlock(turnIndex: number) {
    setFocusPrompts((current) => ({ ...current, [turnIndex]: { phase: 'skipped' } }));
  }

  // Never on the critical path — navigate away immediately, regenerate
  // memory in the background. A step-back synthesis over recent history
  // (see update-memory.ts), done once at the close of a debrief rather
  // than every turn, so it needs the freshest history, not the mount-time
  // snapshot this session started with.
  function handleFinishDebrief() {
    if (profile) {
      regenerateMemory(profile).catch((error) => console.warn('Memory update failed', error));
    }
    router.replace('/');
  }

  async function regenerateMemory(currentProfile: PlayerProfile) {
    const [freshHistory, currentMemory] = await Promise.all([loadDebriefHistory(), loadPlayerMemory()]);
    const recentDebriefs = buildRecentDebriefContext(freshHistory);
    const existingFacts = currentMemory.facts.map((f) => ({ text: f.text, kind: f.kind, debriefIds: f.debriefIds }));
    const result = await updateMemory(resolvePlayerContext(currentProfile), existingFacts, recentDebriefs);
    if (result.ok) {
      await savePlayerMemory(result.data.facts);
    }
  }

  const hideHeaderBack = state.phase === 'recording' || state.phase === 'transcribing' || state.phase === 'thinking';
  const transcribingPhrase = useLoadingPhrase(state.phase === 'transcribing', TRANSCRIBING_PHRASES);
  const thinkingPhrase = useLoadingPhrase(state.phase === 'thinking', ECHO_THINKING_PHRASES);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Debrief with Echo" hideBack={hideHeaderBack} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.select({ ios: 12, default: 0 })}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {fixture ? (
              <View style={styles.fixtureChip}>
                <Text style={styles.fixtureChipText}>
                  vs {fixture.opponent} — {formatFixtureDate(fixture.date)}
                </Text>
              </View>
            ) : null}

            {turns.length > 0 ? (
              <ConversationThread
                turns={turns}
                focusPrompts={focusPrompts}
                onPinNode={handlePinNode}
                onSkipNode={handleSkipNode}
                onStartFocus={handleStartFocusBlock}
                onSkipFocus={handleSkipFocusBlock}
              />
            ) : null}

            {renderBody(state, {
              draft,
              onChangeDraft: setDraft,
              onStartRecording: handleStartRecording,
              onStopRecording: handleStopRecording,
              onDiscardRecording: handleDiscardRecording,
              onSend: handleSend,
              onRetryTranscribe: () => runTranscription(state.phase === 'transcribe_error' ? state.fileUri : ''),
              onRetryEcho: () => runEchoResponse(state.phase === 'echo_error' ? state.pendingTranscript : ''),
              onDismissError: () => setState({ phase: 'composing' }),
              onDone: handleFinishDebrief,
              elapsedSeconds: recorderState.durationMillis ? Math.floor(recorderState.durationMillis / 1000) : 0,
              meteringDb: recorderState.metering,
              transcribingPhrase,
              thinkingPhrase,
            })}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

type BodyHandlers = {
  draft: string;
  onChangeDraft: (text: string) => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onDiscardRecording: () => void;
  onSend: () => void;
  onRetryTranscribe: () => void;
  onRetryEcho: () => void;
  onDismissError: () => void;
  onDone: () => void;
  elapsedSeconds: number;
  meteringDb: number | undefined;
  transcribingPhrase: string;
  thinkingPhrase: string;
};

function renderBody(state: ScreenState, handlers: BodyHandlers) {
  switch (state.phase) {
    case 'loading_profile':
      return <ActivityIndicator color={CareerTheme.accent} />;
    case 'no_profile':
      return <Text style={styles.plainText}>Complete onboarding first — no player profile found.</Text>;
    case 'composing':
      return <Composer {...handlers} />;
    case 'recording':
      return (
        <View style={styles.recordingCard}>
          {handlers.draft.trim().length > 0 ? (
            <View style={styles.draftPreview}>
              <Text style={styles.draftPreviewText} numberOfLines={3}>
                {handlers.draft}
              </Text>
            </View>
          ) : null}
          <View style={styles.recordingStatusRow}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingStatusText}>Recording — {formatDuration(handlers.elapsedSeconds)}</Text>
          </View>
          <AudioWaveform metering={handlers.meteringDb} active />
          {handlers.elapsedSeconds >= RECORDING_WARNING_SECONDS ? (
            <Text style={styles.recordingWarning}>Getting long — auto-sends at 10:00 so nothing gets lost.</Text>
          ) : null}
          <PrimaryButton label="Stop" onPress={handlers.onStopRecording} />
          <AnimatedPressable
            onPress={handlers.onDiscardRecording}
            style={styles.discardLink}
            accessibilityRole="button"
            accessibilityLabel="Discard recording">
            <Text style={styles.linkText}>Discard</Text>
          </AnimatedPressable>
        </View>
      );
    case 'transcribing':
      return (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={CareerTheme.accent} />
          <Text style={styles.loadingText}>{handlers.transcribingPhrase}</Text>
        </View>
      );
    case 'transcribe_error':
      return (
        <ErrorState
          message={state.error.message}
          onRetry={state.fileUri ? handlers.onRetryTranscribe : undefined}
          onReset={handlers.onDismissError}
        />
      );
    case 'thinking':
      return (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={CareerTheme.accent} />
          <Text style={styles.loadingText}>{handlers.thinkingPhrase}</Text>
        </View>
      );
    case 'echo_error':
      return <ErrorState message={state.error.message} onRetry={handlers.onRetryEcho} onReset={handlers.onDismissError} />;
    case 'done':
      return (
        <>
          <Composer {...handlers} />
          <AnimatedPressable
            onPress={handlers.onDone}
            style={styles.finishLink}
            accessibilityRole="button"
            accessibilityLabel="Finish debrief">
            <Text style={styles.finishLinkText}>FINISH & BACK TO HOME</Text>
          </AnimatedPressable>
        </>
      );
    default:
      return null;
  }
}

// Same light-glass compose bar family as Central's "talk to Echo" prompt —
// here it's the real, always-visible composer rather than a nav shortcut.
function Composer({ draft, onChangeDraft, onStartRecording, onSend }: BodyHandlers) {
  const canSend = draft.trim().length > 0;
  return (
    <BlurView intensity={30} tint="light" style={styles.composer}>
      <View style={styles.cardTint} />
      <TextInput
        value={draft}
        onChangeText={onChangeDraft}
        placeholder="Type your debrief, or tap the mic to speak it…"
        placeholderTextColor={Hub.cardSubtle}
        multiline
        style={styles.composerInput}
        accessibilityLabel="Debrief message"
      />
      <View style={styles.composerActions}>
        <AnimatedPressable
          onPress={onStartRecording}
          style={styles.micButton}
          accessibilityRole="button"
          accessibilityLabel="Record voice message">
          <View style={styles.micBody} />
        </AnimatedPressable>
        <PrimaryButton label="Send" onPress={onSend} disabled={!canSend} style={styles.sendButton} />
      </View>
    </BlurView>
  );
}

function ConversationThread({
  turns,
  focusPrompts,
  onPinNode,
  onSkipNode,
  onStartFocus,
  onSkipFocus,
}: {
  turns: DebriefTurn[];
  focusPrompts: Record<number, FocusPromptState>;
  onPinNode: (turnIndex: number) => void;
  onSkipNode: (turnIndex: number) => void;
  onStartFocus: (turnIndex: number) => void;
  onSkipFocus: (turnIndex: number) => void;
}) {
  return (
    <View style={styles.thread}>
      {turns.map((turn, index) => (
        <View key={index} style={styles.threadTurn}>
          <View style={styles.transcriptCard}>
            <Text style={styles.transcriptLabel}>YOU</Text>
            <Text style={styles.transcriptText}>{turn.transcript}</Text>
          </View>
          <BlurView intensity={40} tint="dark" style={styles.responseCard}>
            <Text style={styles.responseLabel}>ECHO</Text>
            <Text style={styles.responseText}>{turn.echoResponse}</Text>
          </BlurView>
          {turn.nodeOffer?.status === 'pending' ? (
            <NodeOfferPrompt offer={turn.nodeOffer} onPin={() => onPinNode(index)} onSkip={() => onSkipNode(index)} />
          ) : turn.nodeOffer?.status === 'accepted' ? (
            <>
              <Text style={styles.pinnedLabel}>Pinned to your mind map</Text>
              {focusPrompts[index] ? (
                <FocusBlockPrompt state={focusPrompts[index]} onStart={() => onStartFocus(index)} onSkip={() => onSkipFocus(index)} />
              ) : null}
            </>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function FocusBlockPrompt({ state, onStart, onSkip }: { state: FocusPromptState; onStart: () => void; onSkip: () => void }) {
  const draftingPhrase = useLoadingPhrase(state.phase === 'drafting', FOCUS_PLAN_PHRASES);

  if (state.phase === 'skipped') return null;

  if (state.phase === 'drafting') {
    return (
      <View style={styles.promptCard}>
        <ActivityIndicator color={CareerTheme.accent} />
        <Text style={styles.promptBody}>{draftingPhrase}</Text>
      </View>
    );
  }

  if (state.phase === 'started') {
    return (
      <View style={[styles.promptCard, styles.promptCardSuccess]}>
        <Text style={styles.promptTitle}>Added to your focus</Text>
        {state.plan.map((line, i) => (
          <Text key={i} style={styles.focusLine}>
            {'•'} {line}
          </Text>
        ))}
      </View>
    );
  }

  if (state.phase === 'error') {
    return (
      <View style={styles.promptCard}>
        <Text style={styles.promptBody}>{state.message}</Text>
        <AnimatedPressable onPress={onStart} accessibilityRole="button" accessibilityLabel="Retry drafting focus plan">
          <Text style={styles.linkText}>Try again</Text>
        </AnimatedPressable>
      </View>
    );
  }

  return (
    <View style={styles.promptCard}>
      <Text style={styles.promptBody}>Want to actively train on this?</Text>
      <View style={styles.promptActions}>
        <PrimaryButton label="Start focus" onPress={onStart} style={styles.promptButton} />
        <AnimatedPressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Not now">
          <Text style={styles.linkText}>Not now</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

function NodeOfferPrompt({ offer, onPin, onSkip }: { offer: NodeOffer; onPin: () => void; onSkip: () => void }) {
  return (
    <View style={styles.offerCard}>
      <Text style={styles.offerTitle}>Pin this: {offer.label}</Text>
      <View style={styles.promptActions}>
        <PrimaryButton label="Pin it" onPress={onPin} style={styles.promptButton} />
        <AnimatedPressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip this insight">
          <Text style={styles.linkText}>Not now</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

function ErrorState({ message, onRetry, onReset }: { message: string; onRetry?: () => void; onReset: () => void }) {
  return (
    <View style={styles.errorCard}>
      <Text style={styles.errorText}>{message}</Text>
      <View style={styles.promptActions}>
        {onRetry ? <PrimaryButton label="Retry" onPress={onRetry} /> : null}
        <AnimatedPressable onPress={onReset} accessibilityRole="button" accessibilityLabel="Dismiss">
          <Text style={styles.linkText}>Dismiss</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function formatFixtureDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CareerTheme.background,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  plainText: {
    color: CareerTheme.text,
    fontSize: 15,
  },
  fixtureChip: {
    alignSelf: 'flex-start',
    backgroundColor: CareerTheme.surface,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: Spacing.three,
  },
  fixtureChipText: {
    color: CareerTheme.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  // BlurView's "light" tint blurs whatever dark content sits behind it, so
  // without an opaque-ish layer under the content it reads dull grey rather
  // than genuinely light — same fix as every other light-glass card.
  cardTint: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(238,241,248,0.88)',
  },
  status: {
    marginBottom: Spacing.one,
  },
  discardLink: {
    alignItems: 'center',
    padding: Spacing.two,
  },
  finishLink: {
    alignItems: 'center',
    padding: Spacing.three,
  },
  finishLinkText: {
    color: CareerTheme.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  linkText: {
    color: CareerTheme.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  composer: {
    borderRadius: 22,
    padding: Spacing.three,
    gap: Spacing.two,
    overflow: 'hidden',
  },
  composerInput: {
    minHeight: 90,
    maxHeight: 220,
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
    color: Hub.cardInk,
  },
  composerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.two,
  },
  micButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Hub.cardInk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBody: {
    width: 9,
    height: 15,
    borderRadius: 5,
    backgroundColor: Hub.cardLight,
  },
  sendButton: {
    borderRadius: 22,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  recordingCard: {
    backgroundColor: CareerTheme.surface,
    borderRadius: 22,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  draftPreview: {
    backgroundColor: CareerTheme.surfaceRaised,
    padding: Spacing.two,
    borderRadius: 12,
  },
  draftPreviewText: {
    color: CareerTheme.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  recordingStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Hub.badgeRed,
  },
  recordingStatusText: {
    color: CareerTheme.text,
    fontSize: 15,
    fontWeight: '700',
  },
  recordingWarning: {
    color: CareerTheme.textSecondary,
    fontSize: 12,
  },
  loadingCard: {
    backgroundColor: CareerTheme.surface,
    borderRadius: 18,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  loadingText: {
    color: CareerTheme.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  thread: {
    gap: Spacing.three,
  },
  threadTurn: {
    gap: Spacing.two,
  },
  transcriptCard: {
    backgroundColor: CareerTheme.surface,
    padding: Spacing.three,
    borderRadius: 18,
    gap: Spacing.one,
  },
  transcriptLabel: {
    color: CareerTheme.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  transcriptText: {
    color: CareerTheme.text,
    fontSize: 14,
    lineHeight: 20,
  },
  // Echo's own reply — the one card in the thread with a gold edge, so it
  // reads as a distinct voice rather than another transcript bubble.
  responseCard: {
    padding: Spacing.three,
    borderRadius: 18,
    gap: Spacing.two,
    overflow: 'hidden',
    borderLeftWidth: 3,
    borderLeftColor: CareerTheme.accent,
  },
  responseLabel: {
    color: CareerTheme.accent,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  responseText: {
    color: CareerTheme.text,
    fontSize: 15,
    lineHeight: 21,
  },
  errorCard: {
    backgroundColor: CareerTheme.surface,
    padding: Spacing.three,
    borderRadius: 18,
    gap: Spacing.two,
    borderLeftWidth: 3,
    borderLeftColor: Hub.badgeRed,
  },
  errorText: {
    color: CareerTheme.text,
    fontSize: 14,
    lineHeight: 20,
  },
  promptActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  offerCard: {
    backgroundColor: CareerTheme.surface,
    padding: Spacing.three,
    borderRadius: 18,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: CareerTheme.accent,
  },
  offerTitle: {
    color: CareerTheme.text,
    fontSize: 14,
    fontWeight: '800',
  },
  promptButton: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 14,
  },
  pinnedLabel: {
    color: CareerTheme.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
  },
  promptCard: {
    backgroundColor: CareerTheme.surface,
    padding: Spacing.three,
    borderRadius: 18,
    gap: Spacing.two,
  },
  promptCardSuccess: {
    borderWidth: 1,
    borderColor: CareerTheme.accent,
  },
  promptTitle: {
    color: CareerTheme.text,
    fontSize: 14,
    fontWeight: '800',
  },
  promptBody: {
    color: CareerTheme.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  focusLine: {
    color: CareerTheme.text,
    fontSize: 13,
    lineHeight: 20,
  },
});
