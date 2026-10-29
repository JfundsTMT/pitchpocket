import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/animated-pressable';
import { PrimaryButton } from '@/components/primary-button';
import { ScreenHeader } from '@/components/screen-header';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import { addFixture } from '@/lib/fixtures';

export function AddFixtureScreen() {
  const [opponent, setOpponent] = useState('');
  const [competition, setCompetition] = useState('');
  const [date, setDate] = useState(new Date());
  const [showIOSPicker, setShowIOSPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const canSave = opponent.trim().length > 0 && !saving;

  function handlePickDate() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'date',
        onChange: (_event, selectedDate) => {
          if (selectedDate) setDate(selectedDate);
        },
      });
    } else {
      setShowIOSPicker(true);
    }
  }

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    await addFixture({
      opponent: opponent.trim(),
      date: date.toISOString(),
      competition: competition.trim() || undefined,
    });
    router.back();
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Add a fixture" />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.label}>OPPONENT</Text>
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
            onPress={handlePickDate}
            style={styles.dateButton}
            accessibilityRole="button"
            accessibilityLabel={`Fixture date, ${formatDate(date)}`}
            accessibilityHint="Opens a date picker">
            <Text style={styles.dateButtonText}>{formatDate(date)}</Text>
          </AnimatedPressable>
          {Platform.OS === 'ios' && showIOSPicker ? (
            <DateTimePicker
              value={date}
              mode="date"
              display="inline"
              onChange={(_event, selectedDate) => {
                setShowIOSPicker(false);
                if (selectedDate) setDate(selectedDate);
              }}
            />
          ) : null}

          <Text style={styles.label}>COMPETITION (OPTIONAL)</Text>
          <TextInput
            value={competition}
            onChangeText={setCompetition}
            placeholder="League, cup, friendly..."
            placeholderTextColor={CareerTheme.textMuted}
            style={styles.input}
            accessibilityLabel="Competition, optional"
          />

          <PrimaryButton label="Save fixture" onPress={handleSave} disabled={!canSave} style={styles.saveButton} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

const styles = StyleSheet.create({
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
  saveButton: {
    borderRadius: 14,
    paddingVertical: Spacing.three,
    marginTop: Spacing.four,
  },
});
