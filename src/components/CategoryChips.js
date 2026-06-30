// Rounded category chips (Cooking / Laundry / Cleaning / Rest / Custom).

import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme/theme';

export default function CategoryChips({ categories, active, onSelect }) {
  const list = Array.isArray(categories) ? categories : [];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {list.map((cat) => {
        const selected = cat === active;
        return (
          <Pressable
            key={cat}
            onPress={() => onSelect && onSelect(cat)}
            android_ripple={{ color: colors.coralSoft }}
            style={[
              styles.chip,
              selected ? styles.chipActive : styles.chipIdle,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: selected ? colors.textOnAccent : colors.text },
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    marginRight: 8,
    borderWidth: 1,
  },
  chipIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
