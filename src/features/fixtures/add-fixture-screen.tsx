import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { addFixture } from '@/lib/fixtures';
import { SESSION_TYPES, type SessionTypeId } from '@/lib/session-types';
import { useThemeVersion } from '@/providers/theme-context';

type AddFixtureScreenProps = {
  initialSessionType?: SessionTypeId;
};

type PickerTarget = 'date' | 'start' | 'end' | null;

export function AddFixtureScreen({ initialSessionType }: AddFixtureScreenProps) {
  const type: SessionTypeId = initialSessionType ?? 'competitive';
  const sessionType = SESSION_TYPES.find((t) => t.id === type)!;
  // Training/casual sessions don't require a named opponent — "vs" framing
  // only applies to a competitive match. The opponent field stays available
  // either way; it's just not required to save.
  const requiresOpponent = type === 'competitive';
  const [opponent, setOpponent] = useState('');
  const [competition, setCompetition] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(roundToNextHour(new Date()));
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [activePicker, setActivePicker] = useState<PickerTarget>(null);
  const [saving, setSaving] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);

  const canSave = (!requiresOpponent || opponent.trim().length > 0) && !saving;

  function openPicker(target: Exclude<PickerTarget, null>) {
    if (Platform.OS === 'android') {
      const value = target === 'date' ? date : target === 'start' ? startTime : (endTime ?? startTime);
      const onPicked = target === 'date' ? setDate : target === 'start' ? setStartTime : setEndTime;
      if (target === 'date') {
        DateTimePickerAndroid.open({ value, mode: 'date', onChange: (_e, d) => d && onPicked(d) });
      } else {
        DateTimePickerAndroid.open({ value, mode: 'time', onChange: (_e, d) => d && onPicked(d) });
      }
    } else {
      setActivePicker(target);
    }
  }

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    const start = mergeDateAndTime(date, startTime);
    const end = endTime ? mergeDateAndTime(date, endTime) : undefined;
    await addFixture({
      type,
      opponent: opponent.trim() || undefined,
      date: start.toISOString(),
      endDate: end?.toISOString(),
      location: location.trim() || undefined,
      competition: competition.trim() || undefined,
    });
    router.back();
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title={sessionType.label} />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>{requiresOpponent ? 'OPPONENT' : 'OPPONENT (OPTIONAL)'}</Text>
          <TextInput
            value={opponent}
            onChangeText={setOpponent}
            placeholder="Who are you playing?"
            placeholderTextColor={CareerTheme.textMuted}
            style={styles.input}
            accessibilityLabel="Opponent"
          />

          <Text style={styles.label}>DATE</Text>
          <AnimatedPressable
            onPress={() => openPicker('date')}
            style={styles.dateButton}
            accessibilityRole="button"
            accessibilityLabel={`Fixture date, ${formatDate(date)}`}
            accessibilityHint="Opens a date picker">
            <Text style={styles.dateButtonText}>{formatDate(date)}</Text>
          </AnimatedPressable>

          <View style={styles.timeRow}>
            <View style={styles.timeField}>
              <Text style={styles.label}>START TIME</Text>
              <AnimatedPressable
                onPress={() => openPicker('start')}
                style={styles.dateButton}
                accessibilityRole="button"
                accessibilityLabel={`Start time, ${formatTime(startTime)}`}>
                <Text style={styles.dateButtonText}>{formatTime(startTime)}</Text>
              </AnimatedPressable>
            </View>
            <View style={styles.timeField}>
              <Text style={styles.label}>END TIME (OPTIONAL)</Text>
              <AnimatedPressable
                onPress={() => openPicker('end')}
                style={styles.dateButton}
                accessibilityRole="button"
                accessibilityLabel={endTime ? `End time, ${formatTime(endTime)}` : 'Set an end time'}>
                <Text style={[styles.dateButtonText, !endTime && styles.dateButtonPlaceholder]}>
                  {endTime ? formatTime(endTime) : 'Not set'}
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          {Platform.OS === 'ios' && activePicker ? (
            <DateTimePicker
              value={activePicker === 'date' ? date : activePicker === 'start' ? startTime : (endTime ?? startTime)}
              mode={activePicker === 'date' ? 'date' : 'time'}
              display={activePicker === 'date' ? 'inline' : 'spinner'}
              onChange={(_event, selected) => {
                if (!selected) return;
                if (activePicker === 'date') setDate(selected);
                else if (activePicker === 'start') setStartTime(selected);
                else setEndTime(selected);
              }}
            />
          ) : null}
          {Platform.OS === 'ios' && activePicker ? (
            <AnimatedPressable onPress={() => setActivePicker(null)} style={styles.doneLink} accessibilityRole="button" accessibilityLabel="Done">
              <Text style={styles.doneLinkText}>Done</Text>
            </AnimatedPressable>
          ) : null}

          <Text style={styles.label}>LOCATION (OPTIONAL)</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            placeholder="Where is it?"
            placeholderTextColor={CareerTheme.textMuted}
            style={styles.input}
            accessibilityLabel="Location, optional"
          />

          <Text style={styles.label}>{competitionFieldLabel(type)}</Text>
          <TextInput
            value={competition}
            onChangeText={setCompetition}
            placeholder={competitionFieldPlaceholder(type)}
            placeholderTextColor={CareerTheme.textMuted}
            style={styles.input}
            accessibilityLabel={competitionFieldLabel(type)}
          />

          <PrimaryButton label="Save fixture" onPress={handleSave} disabled={!canSave} style={styles.saveButton} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function competitionFieldLabel(type: SessionTypeId): string {
  if (type === 'training') return 'FOCUS NOTE (OPTIONAL)';
  if (type === 'casual') return 'FORMAT (OPTIONAL)';
  return 'COMPETITION (OPTIONAL)';
}

function competitionFieldPlaceholder(type: SessionTypeId): string {
  if (type === 'training') return 'e.g. Receiving under pressure';
  if (type === 'casual') return 'e.g. 5-a-side';
  return 'League, cup, friendly...';
}

function roundToNextHour(date: Date): Date {
  const next = new Date(date);
  next.setMinutes(0, 0, 0);
  next.setHours(next.getHours() + 1);
  return next;
}

function mergeDateAndTime(date: Date, time: Date): Date {
  const merged = new Date(date);
  merged.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return merged;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: CareerTheme.background,
    },
    safeArea: { flex: 1 },
    content: {
      padding: Spacing.three,
      gap: Spacing.two,
      paddingBottom: Spacing.six,
    },
    label: {
      color: CareerTheme.textMuted,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1,
      marginTop: Spacing.two,
    },
    input: {
      backgroundColor: CareerTheme.surface,
      borderWidth: 1,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      padding: Spacing.three,
      fontSize: 16,
      color: CareerTheme.text,
    },
    dateButton: {
      backgroundColor: CareerTheme.surface,
      borderWidth: 1,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      padding: Spacing.three,
    },
    dateButtonText: {
      color: CareerTheme.text,
      fontSize: 16,
      fontWeight: '600',
    },
    dateButtonPlaceholder: {
      color: CareerTheme.textMuted,
      fontWeight: '400',
    },
    timeRow: {
      flexDirection: 'row',
      gap: Spacing.two,
    },
    timeField: {
      flex: 1,
    },
    doneLink: {
      alignSelf: 'flex-end',
      padding: Spacing.two,
    },
    doneLinkText: {
      color: CareerTheme.accent,
      fontSize: 14,
      fontWeight: '700',
    },
    saveButton: {
      borderRadius: 14,
      paddingVertical: Spacing.three,
      marginTop: Spacing.four,
    },
  });
}
