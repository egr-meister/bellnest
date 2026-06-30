// A round timer "dial" bubble. Tapping it starts the timer.
// Used for both presets and custom timers (compact variant).

import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { colors, radius, getAccent } from '../theme/theme';
import { formatDurationLabel } from '../utils/format';

export default function TimerBubble({
  title,
  durationSeconds,
  accentKey = 'coral',
  size = 104,
  onPress,
  onLongPress,
  subtitle,
}) {
  const accent = getAccent(accentKey);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      android_ripple={{ color: accent.soft, borderless: false }}
      style={({ pressed }) => [
        styles.wrap,
        { width: size, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View
        style={[
          styles.dial,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: accent.soft,
            borderColor: accent.main,
          },
        ]}
      >
        <Text style={[styles.duration, { color: colors.text }]} numberOfLines={1}>
          {formatDurationLabel(durationSeconds)}
        </Text>
        <View style={[styles.dot, { backgroundColor: accent.main }]} />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 8,
  },
  dial: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  duration: {
    fontSize: 17,
    fontWeight: '700',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  title: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
