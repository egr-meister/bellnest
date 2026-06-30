// Active Fullscreen Timer.
// - Timestamp-based countdown (no drift while app is alive).
// - Keep awake ONLY while actively running.
// - Soft sound + gentle vibration on finish.
// - Recalculates remaining time when app returns to foreground.

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  AppState,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';

import { useApp } from '../context/AppContext';
import CircularProgress from '../components/CircularProgress';
import {
  colors,
  spacing,
  radius,
  getAccent,
  accentForCategory,
} from '../theme/theme';
import { formatTime, clampSeconds } from '../utils/format';
import { playFinishSound, vibrateFinish, cancelVibration } from '../utils/sound';

const KEEP_AWAKE_TAG = 'bellnest-active-timer';

export default function ActiveTimerScreen({ route, navigation }) {
  const { settings, addHistory } = useApp();
  const params = route?.params ?? {};

  const title = params.title ?? 'Timer';
  const category = params.category ?? 'Custom';
  const note = params.note ?? '';
  const accentKey = params.accent ?? accentForCategory(category);
  const accent = getAccent(accentKey);
  const duration = clampSeconds(params.durationSeconds ?? 0);

  // status: 'running' | 'paused' | 'finished'
  const [status, setStatus] = useState(duration > 0 ? 'running' : 'finished');
  const [remaining, setRemaining] = useState(duration);

  const endAtRef = useRef(duration > 0 ? Date.now() + duration * 1000 : Date.now());
  const remainingRef = useRef(duration);
  const intervalRef = useRef(null);
  const finishedRef = useRef(false);

  // ---- Interval management ----
  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTick();
    remainingRef.current = 0;
    setRemaining(0);
    setStatus('finished');
    // History (completed).
    addHistory({
      timerTitle: title,
      category,
      durationSeconds: duration,
      completed: true,
    });
    // Sound + vibration (defensive; never throws).
    playFinishSound(settings?.selectedSound, settings?.soundEnabled ?? true);
    vibrateFinish(settings?.vibrationEnabled ?? true);
  }, [addHistory, clearTick, title, category, duration, settings]);

  const tick = useCallback(() => {
    const msLeft = endAtRef.current - Date.now();
    const secLeft = Math.max(0, Math.ceil(msLeft / 1000));
    remainingRef.current = secLeft;
    setRemaining(secLeft);
    if (secLeft <= 0) {
      handleFinish();
    }
  }, [handleFinish]);

  const startTick = useCallback(() => {
    clearTick();
    intervalRef.current = setInterval(tick, 250);
  }, [clearTick, tick]);

  // ---- Controls ----
  const pause = useCallback(() => {
    if (status !== 'running') return;
    clearTick();
    const secLeft = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
    remainingRef.current = secLeft;
    setRemaining(secLeft);
    setStatus('paused');
  }, [status, clearTick]);

  const resume = useCallback(() => {
    if (status !== 'paused') return;
    endAtRef.current = Date.now() + remainingRef.current * 1000;
    setStatus('running');
    startTick();
  }, [status, startTick]);

  const restart = useCallback(() => {
    if (duration <= 0) return;
    finishedRef.current = false;
    cancelVibration();
    remainingRef.current = duration;
    endAtRef.current = Date.now() + duration * 1000;
    setRemaining(duration);
    setStatus('running');
    startTick();
  }, [duration, startTick]);

  const cancel = useCallback(() => {
    clearTick();
    cancelVibration();
    if (!finishedRef.current) {
      // Record cancelled timer (completed = false).
      addHistory({
        timerTitle: title,
        category,
        durationSeconds: duration,
        completed: false,
      });
    }
    navigation.goBack();
  }, [clearTick, addHistory, title, category, duration, navigation]);

  const close = useCallback(() => {
    clearTick();
    cancelVibration();
    navigation.goBack();
  }, [clearTick, navigation]);

  // ---- Start the countdown on mount ----
  useEffect(() => {
    if (duration > 0) {
      startTick();
    } else {
      // Invalid / zero duration — show finished state, no history written.
      setStatus('finished');
    }
    return () => {
      clearTick();
      cancelVibration();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Keep awake ONLY while running ----
  useEffect(() => {
    let active = false;
    if (status === 'running') {
      active = true;
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    }
    return () => {
      if (active) {
        deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
      }
    };
  }, [status]);

  // ---- Recalculate when returning to foreground ----
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active' && status === 'running') {
        tick();
      }
    });
    return () => sub.remove();
  }, [status, tick]);

  // ---- Android hardware back = cancel/close cleanly ----
  useEffect(() => {
    const onBack = () => {
      if (status === 'finished') {
        close();
      } else {
        cancel();
      }
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [status, cancel, close]);

  const isFinished = status === 'finished';
  const progress = duration > 0 ? remaining / duration : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <Text style={styles.category}>{String(category).toUpperCase()}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
      </View>

      <View style={styles.center}>
        <CircularProgress
          size={264}
          strokeWidth={16}
          progress={isFinished ? 1 : progress}
          color={isFinished ? colors.teal : accent.main}
          trackColor={colors.ring}
        >
          {isFinished ? (
            <View style={styles.ringInner}>
              <Text style={styles.doneText}>Time is up</Text>
              <Text style={styles.doneSub}>{title}</Text>
            </View>
          ) : (
            <View style={styles.ringInner}>
              <Text style={styles.timeText}>{formatTime(remaining)}</Text>
              <Text style={styles.statusText}>
                {status === 'paused' ? 'Paused' : 'Running'}
              </Text>
            </View>
          )}
        </CircularProgress>

        {note ? (
          <Text style={styles.note} numberOfLines={2}>
            {note}
          </Text>
        ) : null}
      </View>

      <View style={styles.controls}>
        {isFinished ? (
          <>
            <ControlButton
              label="Restart"
              variant="primary"
              accent={accent.main}
              disabled={duration <= 0}
              onPress={restart}
            />
            <ControlButton label="Close" variant="ghost" onPress={close} />
          </>
        ) : (
          <>
            <View style={styles.controlRow}>
              <ControlButton
                label={status === 'running' ? 'Pause' : 'Resume'}
                variant="primary"
                accent={accent.main}
                onPress={status === 'running' ? pause : resume}
              />
            </View>
            <View style={styles.controlRow}>
              <ControlButton
                label="Restart"
                variant="soft"
                onPress={restart}
                flex
              />
              <View style={{ width: spacing.md }} />
              <ControlButton
                label="Cancel"
                variant="ghost"
                onPress={cancel}
                flex
              />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function ControlButton({ label, variant, accent, onPress, disabled, flex }) {
  const base = [styles.btn, flex && { flex: 1 }];
  let bg = colors.surface;
  let textColor = colors.text;
  let border = colors.border;

  if (variant === 'primary') {
    bg = accent ?? colors.coral;
    textColor = colors.textOnAccent;
    border = bg;
  } else if (variant === 'soft') {
    bg = colors.blueGraySoft;
    textColor = colors.text;
    border = colors.blueGraySoft;
  } else if (variant === 'ghost') {
    bg = 'transparent';
    textColor = colors.textMuted;
    border = colors.border;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: colors.divider }}
      style={[
        ...base,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : 1 },
      ]}
    >
      <Text style={[styles.btnText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  top: {
    alignItems: 'center',
    paddingTop: spacing.xl,
  },
  category: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.textMuted,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 52,
    fontWeight: '800',
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  statusText: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  doneText: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.teal,
  },
  doneSub: {
    fontSize: 15,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  note: {
    marginTop: spacing.xl,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  controls: {
    paddingBottom: spacing.xl,
  },
  controlRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  btn: {
    paddingVertical: 16,
    borderRadius: radius.lg,
    alignItems: 'center',
    borderWidth: 1,
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
