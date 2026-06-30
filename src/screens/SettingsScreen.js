// Settings — sound, vibration, keep-awake info, data resets, privacy.

import React from 'react';
import {
  View,
  Text,
  Switch,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { useApp } from '../context/AppContext';
import { SOUND_OPTIONS } from '../storage/storage';
import { SOUND_LABELS, playFinishSound } from '../utils/sound';
import { colors, spacing, radius } from '../theme/theme';

export default function SettingsScreen({ navigation }) {
  const {
    settings,
    updateSettings,
    clearHistory,
    resetCustomTimers,
    resetAllData,
    showOnboardingAgain,
  } = useApp();

  const soundEnabled = settings?.soundEnabled ?? true;
  const vibrationEnabled = settings?.vibrationEnabled ?? true;
  const selectedSound = settings?.selectedSound ?? 'soft_bell';

  const appVersion =
    Constants?.expoConfig?.version ?? Constants?.manifest?.version ?? '1.0.0';

  const pickSound = (key) => {
    updateSettings({ selectedSound: key });
    // Preview the sound (respects enabled flag; silent stays silent).
    playFinishSound(key, soundEnabled);
  };

  const confirm = (title, message, onConfirm, destructive = true) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        style: destructive ? 'destructive' : 'default',
        onPress: onConfirm,
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Sound */}
        <Section title="Sound">
          <Row
            label="Timer sound"
            description="Play a soft sound when a timer finishes."
          >
            <Switch
              value={soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              trackColor={{ true: colors.coral, false: colors.border }}
              thumbColor={colors.surface}
            />
          </Row>

          <Text style={styles.subLabel}>Selected sound</Text>
          <View style={styles.soundList}>
            {SOUND_OPTIONS.map((key) => {
              const active = key === selectedSound;
              return (
                <Pressable
                  key={key}
                  onPress={() => pickSound(key)}
                  android_ripple={{ color: colors.coralSoft }}
                  style={[
                    styles.soundChip,
                    active ? styles.soundChipActive : styles.soundChipIdle,
                  ]}
                >
                  <Text
                    style={{
                      color: active ? colors.textOnAccent : colors.text,
                      fontWeight: '600',
                      fontSize: 14,
                    }}
                  >
                    {SOUND_LABELS[key] ?? key}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.hint}>Tap a sound to preview it.</Text>
        </Section>

        {/* Vibration */}
        <Section title="Vibration">
          <Row
            label="Vibrate on finish"
            description="A gentle vibration when a timer ends."
          >
            <Switch
              value={vibrationEnabled}
              onValueChange={(v) => updateSettings({ vibrationEnabled: v })}
              trackColor={{ true: colors.coral, false: colors.border }}
              thumbColor={colors.surface}
            />
          </Row>
        </Section>

        {/* Keep awake */}
        <Section title="Keep Awake">
          <Text style={styles.bodyText}>
            BellNest keeps the screen awake only while a timer is actively
            running on the timer screen. The screen sleeps normally everywhere
            else, and whenever a timer is paused, finished, or cancelled.
          </Text>
        </Section>

        {/* Data */}
        <Section title="Data">
          <ActionRow
            label="Clear timer history"
            onPress={() =>
              confirm(
                'Clear history',
                'Remove all timer history?',
                clearHistory
              )
            }
          />
          <ActionRow
            label="Reset custom timers"
            onPress={() =>
              confirm(
                'Reset custom timers',
                'Delete all your custom timers? This cannot be undone.',
                resetCustomTimers
              )
            }
          />
          <ActionRow
            label="Reset all local data"
            danger
            onPress={() =>
              confirm(
                'Reset all data',
                'This deletes custom timers, history, and settings. This cannot be undone.',
                resetAllData
              )
            }
          />
          <ActionRow
            label="Show onboarding again"
            onPress={() => {
              showOnboardingAgain();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Onboarding' }],
              });
            }}
          />
        </Section>

        {/* About */}
        <Section title="App Information">
          <Text style={styles.bodyText}>BellNest</Text>
          <Text style={styles.mutedText}>Version {appVersion}</Text>
          <Text style={[styles.mutedText, { marginTop: spacing.sm }]}>
            A calm household timer for cooking, laundry, cleaning, and rest.
          </Text>
        </Section>

        {/* Privacy */}
        <Section title="Privacy">
          <Text style={styles.bodyText}>
            BellNest stores custom timers, settings, and timer history only on
            this device. No account, no ads, no analytics, no internet
            connection, no notification permission.
          </Text>
        </Section>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({ label, description, children }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <Text style={styles.rowLabel}>{label}</Text>
        {description ? (
          <Text style={styles.rowDesc}>{description}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function ActionRow({ label, onPress, danger }) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.divider }}
      style={styles.actionRow}
    >
      <Text
        style={[
          styles.actionLabel,
          { color: danger ? colors.danger : colors.text },
        ]}
      >
        {label}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowDesc: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  soundList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  soundChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  soundChipIdle: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
  soundChipActive: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  hint: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  bodyText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    paddingVertical: spacing.sm,
  },
  mutedText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
});
