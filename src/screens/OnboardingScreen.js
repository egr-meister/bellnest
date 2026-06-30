// Welcome / Onboarding — shown only on first launch.

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, G, Line } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme/theme';

function BellMark() {
  return (
    <Svg width={120} height={120} viewBox="0 0 120 120">
      <G>
        <Circle
          cx={60}
          cy={58}
          r={46}
          stroke={colors.coral}
          strokeWidth={6}
          fill="none"
          strokeDasharray="230 60"
          strokeLinecap="round"
        />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180;
          const r1 = 34;
          const r2 = 28;
          return (
            <Line
              key={a}
              x1={60 + r1 * Math.cos(rad)}
              y1={58 + r1 * Math.sin(rad)}
              x2={60 + r2 * Math.cos(rad)}
              y2={58 + r2 * Math.sin(rad)}
              stroke={colors.teal}
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}
        <Path
          d="M45 70 C45 55 48 46 60 46 C72 46 75 55 75 70 Z"
          fill={colors.text}
        />
        <Path
          d="M40 70 L80 70 L78 76 L42 76 Z"
          fill={colors.text}
        />
        <Circle cx={60} cy={80} r={4} fill={colors.text} />
        <Circle cx={60} cy={42} r={3} fill={colors.text} />
      </G>
    </Svg>
  );
}

export default function OnboardingScreen({ navigation }) {
  const { completeOnboarding } = useApp();

  const open = () => {
    completeOnboarding();
    navigation.replace('Home');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.mark}>
          <BellMark />
        </View>

        <Text style={styles.brand}>BellNest</Text>
        <Text style={styles.tagline}>
          Simple timers for everyday home routines.
        </Text>

        <View style={styles.points}>
          <Point
            title="One-tap timers"
            body="Start cooking, laundry, cleaning, or rest timers in one tap."
          />
          <Point
            title="Active in-app timers"
            body="Timers run while BellNest is open. The screen stays awake on the active timer. No background alarms or notifications."
          />
          <Point
            title="Private & offline"
            body="Works offline. No account needed. Everything stays on this device."
          />
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryBtn}
          android_ripple={{ color: colors.coralSoft }}
          onPress={open}
        >
          <Text style={styles.primaryText}>Open Timer Panel</Text>
        </Pressable>
        <Pressable
          style={styles.skipBtn}
          android_ripple={{ color: colors.divider }}
          onPress={open}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Point({ title, body }) {
  return (
    <View style={styles.point}>
      <View style={styles.pointDot} />
      <View style={{ flex: 1 }}>
        <Text style={styles.pointTitle}>{title}</Text>
        <Text style={styles.pointBody}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  mark: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  points: {
    marginTop: spacing.sm,
  },
  point: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  pointDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.coral,
    marginTop: 5,
    marginRight: spacing.md,
  },
  pointTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  pointBody: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 19,
  },
  actions: {
    paddingBottom: spacing.lg,
  },
  primaryBtn: {
    backgroundColor: colors.coral,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryText: {
    color: colors.textOnAccent,
    fontSize: 16,
    fontWeight: '700',
  },
  skipBtn: {
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  skipText: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
});
