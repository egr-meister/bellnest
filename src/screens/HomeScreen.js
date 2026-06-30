// Quick Timer Panel — the main, distinctive BellNest screen.
// "Round Timer Nest Panel": compact header, category chips, a grid of round
// timer dials, a recent-timers mini-strip, and a plus dial for new timers.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Line, G } from 'react-native-svg';

import { useApp } from '../context/AppContext';
import { PRESETS, getPresetsByCategory } from '../data/presets';
import TimerBubble from '../components/TimerBubble';
import CategoryChips from '../components/CategoryChips';
import {
  colors,
  spacing,
  radius,
  getAccent,
  accentForCategory,
} from '../theme/theme';
import { formatDurationLabel } from '../utils/format';

const PANEL_CATEGORIES = ['Cooking', 'Laundry', 'Cleaning', 'Rest', 'Custom'];

function SettingsIcon({ color = colors.text }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={2} fill="none" />
      <Path
        d="M12 3.5v2.2M12 18.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function HistoryIcon({ color = colors.text }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={2} fill="none" />
      <Path
        d="M12 7.5V12l3 2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function PlusDial({ onPress, size = 104 }) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.tealSoft, borderless: false }}
      style={({ pressed }) => [
        styles.bubbleWrap,
        { width: size, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View
        style={[
          styles.plusDial,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <Svg width={34} height={34} viewBox="0 0 24 24">
          <Line x1={12} y1={5} x2={12} y2={19} stroke={colors.teal} strokeWidth={2.6} strokeLinecap="round" />
          <Line x1={5} y1={12} x2={19} y2={12} stroke={colors.teal} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
      </View>
      <Text style={styles.bubbleLabel}>New Timer</Text>
    </Pressable>
  );
}

export default function HomeScreen({ navigation }) {
  const { customTimers, history } = useApp();
  const [activeCategory, setActiveCategory] = useState('Cooking');

  const startTimer = (timer) => {
    navigation.navigate('ActiveTimer', {
      title: timer?.title ?? 'Timer',
      category: timer?.category ?? 'Custom',
      durationSeconds: Number(timer?.durationSeconds ?? 0),
      accent: timer?.accent ?? accentForCategory(timer?.category),
      note: timer?.note ?? '',
    });
  };

  const bubbles = useMemo(() => {
    if (activeCategory === 'Custom') return customTimers ?? [];
    return getPresetsByCategory(activeCategory);
  }, [activeCategory, customTimers]);

  const recent = (history ?? []).slice(0, 8);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Compact header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>BellNest</Text>
          <Text style={styles.brandSub}>Calm home timers</Text>
        </View>
        <View style={styles.headerIcons}>
          <Pressable
            onPress={() => navigation.navigate('History')}
            android_ripple={{ color: colors.divider, borderless: true }}
            style={styles.iconBtn}
            hitSlop={8}
          >
            <HistoryIcon />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            android_ripple={{ color: colors.divider, borderless: true }}
            style={styles.iconBtn}
            hitSlop={8}
          >
            <SettingsIcon />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Category chips */}
        <CategoryChips
          categories={PANEL_CATEGORIES}
          active={activeCategory}
          onSelect={setActiveCategory}
        />

        {/* Timer dial grid */}
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>
            {activeCategory === 'Custom'
              ? 'Your Timers'
              : `${activeCategory} Timers`}
          </Text>

          {activeCategory === 'Custom' && bubbles.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No custom timers yet</Text>
              <Text style={styles.emptyBody}>
                Create a timer for your own routine.
              </Text>
            </View>
          ) : null}

          <View style={styles.grid}>
            {bubbles.map((t) => (
              <TimerBubble
                key={t.id}
                title={t.title}
                durationSeconds={t.durationSeconds}
                accentKey={t.accent ?? accentForCategory(t.category)}
                subtitle={activeCategory === 'Custom' ? 'Hold to edit' : t.description}
                onPress={() => startTimer(t)}
                onLongPress={
                  activeCategory === 'Custom'
                    ? () =>
                        navigation.navigate('CustomTimer', { timerId: t.id })
                    : undefined
                }
              />
            ))}

            {activeCategory === 'Custom' ? (
              <PlusDial
                onPress={() => navigation.navigate('CustomTimer', {})}
              />
            ) : null}
          </View>
        </View>

        {/* Recent mini-strip */}
        <View style={styles.recentHeaderRow}>
          <Text style={styles.sectionTitle}>Recent</Text>
          {recent.length > 0 ? (
            <Pressable onPress={() => navigation.navigate('History')} hitSlop={8}>
              <Text style={styles.linkText}>See all</Text>
            </Pressable>
          ) : null}
        </View>

        {recent.length === 0 ? (
          <Text style={styles.recentEmpty}>
            Recent timers will appear here.
          </Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentStrip}
          >
            {recent.map((h) => {
              const accent = getAccent(accentForCategory(h.category));
              return (
                <Pressable
                  key={h.id}
                  onPress={() =>
                    startTimer({
                      title: h.timerTitle,
                      category: h.category,
                      durationSeconds: h.durationSeconds,
                    })
                  }
                  android_ripple={{ color: colors.divider }}
                  style={styles.recentCard}
                >
                  <View
                    style={[styles.recentDot, { backgroundColor: accent.main }]}
                  />
                  <Text style={styles.recentTitle} numberOfLines={1}>
                    {h.timerTitle}
                  </Text>
                  <Text style={styles.recentMeta}>
                    {formatDurationLabel(h.durationSeconds)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  brandSub: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 1,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconBtn: {
    padding: spacing.sm,
    marginLeft: spacing.xs,
    borderRadius: radius.pill,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
  },
  panel: {
    backgroundColor: colors.clay,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  empty: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  emptyBody: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.coral,
  },
  recentEmpty: {
    fontSize: 13,
    color: colors.textMuted,
  },
  recentStrip: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.lg,
  },
  recentCard: {
    width: 130,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginRight: spacing.sm,
  },
  recentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: spacing.sm,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  recentMeta: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  bubbleWrap: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  plusDial: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.teal,
    borderStyle: 'dashed',
  },
  bubbleLabel: {
    marginTop: spacing.sm,
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
});
