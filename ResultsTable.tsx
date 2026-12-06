import { StyleSheet, Text, View } from 'react-native';

import type { FrameStats } from './useFrameStats';

export type RunResult = FrameStats & { mountMs: number | null };

export type ListMode = 'scrollview' | 'flatlist';

export const MODE_LABEL: Record<ListMode, string> = {
  scrollview: 'ScrollView',
  flatlist: 'FlatList',
};

type Props = {
  results: Partial<Record<ListMode, RunResult>>;
};

const COLUMNS = ['Mount', 'Avg FPS', 'Min FPS', 'Janky'] as const;

export function ResultsTable({ results }: Props) {
  const modes: ListMode[] = ['scrollview', 'flatlist'];

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Last run per component</Text>

      <View style={styles.headerRow}>
        <Text style={[styles.headCell, styles.nameCell]}> </Text>
        {COLUMNS.map((column) => (
          <Text key={column} style={[styles.headCell, styles.valueCell]}>
            {column}
          </Text>
        ))}
      </View>

      {modes.map((mode) => {
        const result = results[mode];

        return (
          <View key={mode} style={styles.dataRow}>
            <Text style={[styles.nameCell, styles.name]} numberOfLines={1}>
              {MODE_LABEL[mode]}
            </Text>
            <Text style={[styles.valueCell, styles.value]}>
              {result?.mountMs != null ? `${Math.round(result.mountMs)}ms` : '—'}
            </Text>
            <Text style={[styles.valueCell, styles.value]}>
              {result?.avgFps ? result.avgFps.toFixed(0) : '—'}
            </Text>
            <Text style={[styles.valueCell, styles.value]}>
              {result?.minFps ? result.minFps.toFixed(0) : '—'}
            </Text>
            <Text style={[styles.valueCell, styles.value]}>
              {result?.frames ? `${Math.round((result.jank / result.frames) * 100)}%` : '—'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    backgroundColor: '#141a2d',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  cardTitle: {
    color: '#8b93ad',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 2,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headCell: {
    color: '#5f677f',
    fontSize: 10,
    fontWeight: '600',
  },
  nameCell: {
    flex: 1.4,
  },
  valueCell: {
    flex: 1,
    textAlign: 'right',
  },
  name: {
    color: '#e6e9f5',
    fontSize: 13,
    fontWeight: '600',
  },
  value: {
    color: '#c3cae0',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
});
