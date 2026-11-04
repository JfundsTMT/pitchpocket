import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimatedPressable } from '@/components/animated-pressable';
import { CareerTheme } from '@/constants/career-theme';
import { Spacing } from '@/constants/theme';
import {
  AGE_BRACKETS,
  PLAYER_LEVELS,
  POSITION_GROUPS,
  type AgeBracketId,
  type PlayerLevelId,
  type PositionGroupId,
} from '@/features/onboarding/onboarding-options';
import type { OnboardingAction, OnboardingState } from '@/features/onboarding/onboarding-reducer';
import { useThemeVersion } from '@/providers/theme-context';

type PlayerInfoStepProps = {
  state: OnboardingState;
  dispatch: (action: OnboardingAction) => void;
};

// Screen 3 of the reference: a plain form — name as text, age/position/level
// each a native-feeling dropdown sheet (age is a bracket select, not a
// typed number, matching the reference's "Select your age ▾" field exactly).
export function PlayerInfoStep({ state, dispatch }: PlayerInfoStepProps) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Field label="What should we call you?">
        <TextInput
          value={state.name}
          onChangeText={(name) => dispatch({ type: 'SET_NAME', name })}
          placeholder="Name or nickname"
          placeholderTextColor={CareerTheme.textMuted}
          style={styles.input}
          accessibilityLabel="Name or nickname"
        />
      </Field>

      <Field label="How old are you?">
        <DropdownField
          value={state.ageBracket}
          options={AGE_BRACKETS.map((a) => ({ id: a.id, label: a.label }))}
          placeholder="Select your age"
          onSelect={(ageBracket) => dispatch({ type: 'SET_AGE_BRACKET', ageBracket: ageBracket as AgeBracketId })}
        />
      </Field>

      <Field label="What's your primary position?">
        <DropdownField
          value={state.position}
          options={POSITION_GROUPS.map((p) => ({ id: p.id, label: p.label }))}
          placeholder="Select position"
          onSelect={(position) => dispatch({ type: 'SET_POSITION', position: position as PositionGroupId })}
        />
      </Field>

      <Field label="What best describes your level?">
        <DropdownField
          value={state.level}
          options={PLAYER_LEVELS.map((l) => ({ id: l.id, label: l.label }))}
          placeholder="Select level"
          onSelect={(level) => dispatch({ type: 'SET_LEVEL', level: level as PlayerLevelId })}
        />
      </Field>
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function DropdownField({
  value,
  options,
  placeholder,
  onSelect,
}: {
  value: string | null;
  options: { id: string; label: string }[];
  placeholder: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const themeVersion = useThemeVersion();
  const styles = useMemo(() => createStyles(themeVersion), [themeVersion]);
  const selectedLabel = options.find((o) => o.id === value)?.label;

  return (
    <>
      <AnimatedPressable
        onPress={() => setOpen(true)}
        style={styles.input}
        accessibilityRole="button"
        accessibilityLabel={selectedLabel ?? placeholder}>
        <View style={styles.dropdownRow}>
          <Text style={[styles.dropdownText, !selectedLabel && styles.dropdownPlaceholder]}>
            {selectedLabel ?? placeholder}
          </Text>
          <Text style={styles.dropdownChevron}>⌄</Text>
        </View>
      </AnimatedPressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet}>
            {options.map((option) => (
              <AnimatedPressable
                key={option.id}
                onPress={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
                style={styles.modalOption}
                accessibilityRole="button"
                accessibilityLabel={option.label}>
                <Text style={[styles.modalOptionText, option.id === value && styles.modalOptionTextSelected]}>
                  {option.label}
                </Text>
              </AnimatedPressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

function createStyles(_themeVersion: number) {
  return StyleSheet.create({
    content: {
      paddingBottom: Spacing.six,
    },
    field: {
      marginBottom: Spacing.five,
    },
    fieldLabel: {
      color: CareerTheme.text,
      fontSize: 17,
      fontWeight: '700',
      marginBottom: Spacing.two,
    },
    input: {
      backgroundColor: CareerTheme.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: CareerTheme.border,
      borderRadius: 14,
      paddingVertical: 14,
      paddingHorizontal: Spacing.three,
      fontSize: 16,
      color: CareerTheme.text,
    },
    dropdownRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    dropdownText: {
      fontSize: 16,
      color: CareerTheme.text,
    },
    dropdownPlaceholder: {
      color: CareerTheme.textMuted,
    },
    dropdownChevron: {
      color: CareerTheme.textMuted,
      fontSize: 18,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: CareerTheme.surfaceRaised,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingVertical: Spacing.two,
      paddingBottom: Spacing.six,
    },
    modalOption: {
      paddingVertical: 14,
      paddingHorizontal: Spacing.four,
    },
    modalOptionText: {
      fontSize: 16,
      color: CareerTheme.text,
    },
    modalOptionTextSelected: {
      color: CareerTheme.accent,
      fontWeight: '700',
    },
  });
}
