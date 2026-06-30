// Create / Edit a custom timer. Friendly validation, never crashes.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius, accentForCategory } from '../theme/theme';

const CATEGORIES = ['Cooking', 'Laundry', 'Cleaning', 'Rest', 'Custom'];
const MAX_SECONDS = 24 * 60 * 60;

export default function CustomTimerScreen({ route, navigation }) {
  const params = route?.params ?? {};
  const {
    customTimers,
    addCustomTimer,
    updateCustomTimer,
    deleteCustomTimer,
    duplicateCustomTimer,
  } = useApp();

  const editing = useMemo(() => {
    if (!params.timerId) return null;
    return (customTimers ?? []).find((t) => t.id === params.timerId) ?? null;
  }, [params.timerId, customTimers]);

  const initialMinutes = editing
    ? String(Math.floor((editing.durationSeconds ?? 0) / 60))
    : '5';
  const initialSeconds = editing
    ? String((editing.durationSeconds ?? 0) % 60)
    : '0';

  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState(editing?.category ?? 'Custom');
  const [minutes, setMinutes] = useState(initialMinutes);
  const [seconds, setSeconds] = useState(initialSeconds);
  const [note, setNote] = useState(editing?.note ?? '');
  const [error, setError] = useState('');

  const computeDuration = () => {
    const m = parseInt(minutes, 10);
    const s = parseInt(seconds, 10);
    const safeM = Number.isFinite(m) && m >= 0 ? m : 0;
    const safeS = Number.isFinite(s) && s >= 0 ? s : 0;
    return safeM * 60 + safeS;
  };

  const validate = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a timer name.');
      return null;
    }
    const total = computeDuration();
    if (total <= 0) {
      setError('Duration must be greater than 0 seconds.');
      return null;
    }
    if (total > MAX_SECONDS) {
      setError('Duration must not exceed 24 hours.');
      return null;
    }
    setError('');
    return {
      title: trimmed,
      category,
      durationSeconds: total,
      note: note.trim(),
      accent: accentForCategory(category),
    };
  };

  const save = () => {
    const payload = validate();
    if (!payload) return null;
    if (editing) {
      updateCustomTimer(editing.id, payload);
      return { ...editing, ...payload };
    }
    return addCustomTimer(payload);
  };

  const handleSave = () => {
    const result = save();
    if (result) navigation.goBack();
  };

  const handleStart = () => {
    const result = save();
    if (!result) return;
    navigation.replace('ActiveTimer', {
      title: result.title,
      category: result.category,
      durationSeconds: result.durationSeconds,
      accent: result.accent ?? accentForCategory(result.category),
      note: result.note ?? '',
    });
  };

  const handleDelete = () => {
    if (!editing) return;
    Alert.alert(
      'Delete timer',
      `Delete "${editing.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteCustomTimer(editing.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleDuplicate = () => {
    if (!editing) return;
    duplicateCustomTimer(editing.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Timer name</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={(v) => {
            setTitle(v);
            if (error) setError('');
          }}
          placeholder="e.g. Rice, Stretch, Steep"
          placeholderTextColor={colors.textMuted}
          maxLength={40}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.catRow}>
          {CATEGORIES.map((c) => {
            const selected = c === category;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                android_ripple={{ color: colors.coralSoft }}
                style={[
                  styles.catChip,
                  selected ? styles.catChipActive : styles.catChipIdle,
                ]}
              >
                <Text
                  style={{
                    color: selected ? colors.textOnAccent : colors.text,
                    fontWeight: '600',
                    fontSize: 13,
                  }}
                >
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Duration</Text>
        <View style={styles.durationRow}>
          <View style={styles.durationField}>
            <TextInput
              style={styles.durationInput}
              value={minutes}
              onChangeText={(v) => {
                setMinutes(v.replace(/[^0-9]/g, '').slice(0, 4));
                if (error) setError('');
              }}
              keyboardType="number-pad"
              maxLength={4}
            />
            <Text style={styles.durationUnit}>min</Text>
          </View>
          <View style={styles.durationField}>
            <TextInput
              style={styles.durationInput}
              value={seconds}
              onChangeText={(v) => {
                setSeconds(v.replace(/[^0-9]/g, '').slice(0, 2));
                if (error) setError('');
              }}
              keyboardType="number-pad"
              maxLength={2}
            />
            <Text style={styles.durationUnit}>sec</Text>
          </View>
        </View>

        <Text style={styles.label}>Note (optional)</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="A short reminder for this routine"
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={120}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.btn, styles.startBtn]}
          android_ripple={{ color: colors.coralSoft }}
          onPress={handleStart}
        >
          <Text style={styles.startText}>Start Timer</Text>
        </Pressable>

        <Pressable
          style={[styles.btn, styles.saveBtn]}
          android_ripple={{ color: colors.divider }}
          onPress={handleSave}
        >
          <Text style={styles.saveText}>Save Timer</Text>
        </Pressable>

        {editing ? (
          <>
            <Pressable
              style={[styles.btn, styles.ghostBtn]}
              android_ripple={{ color: colors.divider }}
              onPress={handleDuplicate}
            >
              <Text style={styles.ghostText}>Duplicate Timer</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.deleteBtn]}
              android_ripple={{ color: colors.coralSoft }}
              onPress={handleDelete}
            >
              <Text style={styles.deleteText}>Delete Timer</Text>
            </Pressable>
          </>
        ) : null}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.xl,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
  },
  noteInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  catChipIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  catChipActive: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  durationRow: {
    flexDirection: 'row',
  },
  durationField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    marginRight: spacing.md,
  },
  durationInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    paddingVertical: 8,
  },
  durationUnit: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  btn: {
    paddingVertical: 16,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: spacing.md,
    borderWidth: 1,
  },
  startBtn: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
    marginTop: spacing.xl,
  },
  startText: {
    color: colors.textOnAccent,
    fontSize: 16,
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: colors.blueGraySoft,
    borderColor: colors.blueGraySoft,
  },
  saveText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  ghostBtn: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  ghostText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: 'transparent',
    borderColor: colors.danger,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '700',
  },
});
