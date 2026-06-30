// Timer History — recent completed/cancelled timers (latest 30).

import React from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import {
  colors,
  spacing,
  radius,
  getAccent,
  accentForCategory,
} from '../theme/theme';
import { formatDurationLabel, formatWhen } from '../utils/format';

export default function HistoryScreen({ navigation }) {
  const { history, clearHistory, deleteHistoryItem } = useApp();
  const items = history ?? [];

  const startAgain = (h) => {
    navigation.navigate('ActiveTimer', {
      title: h?.timerTitle ?? 'Timer',
      category: h?.category ?? 'Custom',
      durationSeconds: Number(h?.durationSeconds ?? 0),
      accent: accentForCategory(h?.category),
    });
  };

  const confirmClear = () => {
    if (items.length === 0) return;
    Alert.alert('Clear history', 'Remove all timer history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const confirmDelete = (h) => {
    Alert.alert('Delete entry', `Remove "${h.timerTitle}" from history?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteHistoryItem(h.id),
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const accent = getAccent(accentForCategory(item.category));
    return (
      <View style={styles.card}>
        <View style={[styles.bar, { backgroundColor: accent.main }]} />
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.timerTitle}
          </Text>
          <Text style={styles.cardMeta}>
            {item.category} · {formatDurationLabel(item.durationSeconds)} ·{' '}
            {item.completed ? 'Completed' : 'Cancelled'}
          </Text>
          <Text style={styles.cardWhen}>{formatWhen(item.completedAt)}</Text>
        </View>
        <View style={styles.cardActions}>
          <Pressable
            onPress={() => startAgain(item)}
            android_ripple={{ color: colors.coralSoft }}
            style={styles.againBtn}
            hitSlop={6}
          >
            <Text style={styles.againText}>Start</Text>
          </Pressable>
          <Pressable
            onPress={() => confirmDelete(item)}
            android_ripple={{ color: colors.divider }}
            style={styles.delBtn}
            hitSlop={6}
          >
            <Text style={styles.delText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No timer history yet.</Text>
          <Text style={styles.emptyBody}>
            Finished and cancelled timers will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.headerRow}>
              <Text style={styles.count}>{items.length} recent</Text>
              <Pressable onPress={confirmClear} hitSlop={8}>
                <Text style={styles.clearText}>Clear all</Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  count: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 14,
    color: colors.danger,
    fontWeight: '700',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  bar: {
    width: 6,
  },
  cardBody: {
    flex: 1,
    padding: spacing.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  cardMeta: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  cardWhen: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  cardActions: {
    justifyContent: 'center',
    paddingRight: spacing.md,
    alignItems: 'flex-end',
  },
  againBtn: {
    backgroundColor: colors.coral,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  againText: {
    color: colors.textOnAccent,
    fontWeight: '700',
    fontSize: 13,
  },
  delBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  delText: {
    color: colors.textMuted,
    fontWeight: '600',
    fontSize: 13,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  emptyBody: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
