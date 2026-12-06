import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Row } from './items';

/** Fixed height lets FlatList use getItemLayout (no measurement pass per row). */
export const ROW_HEIGHT = 76;

function ListRowBase({ item }: { item: Row }) {
  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { borderColor: item.accent, backgroundColor: `${item.accent}22` }]}>
        <Text style={[styles.initials, { color: item.accent }]}>{item.initials}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.badge}</Text>
      </View>
    </View>
  );
}

export const ListRow = memo(ListRowBase);

const styles = StyleSheet.create({
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#232c44',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: '#e6e9f5',
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: '#8b93ad',
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#1b2338',
  },
  badgeText: {
    color: '#98a2c0',
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
