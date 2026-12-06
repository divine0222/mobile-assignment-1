import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ListRow, ROW_HEIGHT } from './ListRow';
import { MetricsBar } from './MetricsBar';
import {
  MODE_LABEL,
  ResultsTable,
  type ListMode,
  type RunResult,
} from './ResultsTable';
import { ITEM_COUNT, ROWS, type Row } from './items';
import { now } from './now';
import { useFrameStats } from './useFrameStats';

const MODES: ListMode[] = ['scrollview', 'flatlist'];

const keyExtractor = (item: Row) => item.id;
const renderRow = ({ item }: { item: Row }) => <ListRow item={item} />;
const getItemLayout = (_data: ArrayLike<Row> | null | undefined, index: number) => ({
  length: ROW_HEIGHT,
  offset: ROW_HEIGHT * index,
  index,
});

export default function ListPerformanceScreen({ onBack }: { onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  const { statsRef, subscribe, reset } = useFrameStats();

  const [mode, setMode] = useState<ListMode>('scrollview');
  const [runKey, setRunKey] = useState(0);
  const [mountMs, setMountMs] = useState<number | null>(null);
  const [results, setResults] = useState<Partial<Record<ListMode, RunResult>>>({});

  const mountStart = useRef<number | null>(null);
  const waitingForMount = useRef(true);

  // The clock for the very first run (the list mounted at launch) starts here.
  if (mountStart.current === null) {
    mountStart.current = now();
  }

  // First layout after a (re)mount is the moment the whole list has been
  // mounted, laid out and attached — that is the cost we want to compare.
  const handleListLayout = () => {
    if (!waitingForMount.current) return;
    waitingForMount.current = false;
    setMountMs(now() - (mountStart.current ?? now()));
  };

  const beginRun = (next: ListMode) => {
    if (next === mode) return;

    // Store the run we are leaving so the two components can be compared.
    setResults((previous) => ({ ...previous, [mode]: { ...statsRef.current, mountMs } }));

    setMode(next);
    setMountMs(null);
    reset();
    setRunKey((key) => key + 1);
    waitingForMount.current = true;
    mountStart.current = now();
  };

  const restartRun = () => {
    setMountMs(null);
    reset();
    setRunKey((key) => key + 1);
    waitingForMount.current = true;
    mountStart.current = now();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            >
              <MaterialCommunityIcons name="chevron-left" size={18} color="#c8cfe6" />
            </Pressable>
          ) : null}
          <Text style={styles.kicker}>Task 1 · List performance</Text>
        </View>
        <Text style={styles.title}>
          1,000 items: {MODE_LABEL[mode]}
        </Text>

        <View style={styles.segmentRow}>
          <View style={styles.segment}>
            {MODES.map((value) => {
              const active = value === mode;

              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => beginRun(value)}
                  style={[styles.segmentButton, active && styles.segmentButtonActive]}
                >
                  <Text style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                    {MODE_LABEL[value]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Restart measurement"
            onPress={restartRun}
            style={({ pressed }) => [styles.restart, pressed && styles.pressed]}
          >
            <Text style={styles.restartLabel}>⟳</Text>
          </Pressable>
        </View>

        <MetricsBar subscribe={subscribe} mountMs={mountMs} />

        <Text style={styles.hint}>
          {ITEM_COUNT} rows mounted at once in ScrollView vs 12 initial + windowed in FlatList.
          For native numbers: shake the device or press ⌘D / Ctrl+M → “Show Perf Monitor”.
        </Text>
      </View>

      <View style={styles.listWrap}>
        {mode === 'scrollview' ? (
          <ScrollView
            key={`scroll-${runKey}`}
            onLayout={handleListLayout}
            style={styles.list}
            contentContainerStyle={styles.listContent}
          >
            {ROWS.map((item) => (
              <ListRow key={item.id} item={item} />
            ))}
          </ScrollView>
        ) : (
          <FlatList
            key={`flat-${runKey}`}
            data={ROWS}
            keyExtractor={keyExtractor}
            renderItem={renderRow}
            getItemLayout={getItemLayout}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            updateCellsBatchingPeriod={50}
            windowSize={7}
            removeClippedSubviews
            onLayout={handleListLayout}
            style={styles.list}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      <View style={styles.footer}>
        <ResultsTable results={results} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0b1020',
    paddingHorizontal: 16,
    gap: 12,
  },
  header: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  back: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#141a2d',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
  },
  kicker: {
    color: '#7c9cff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#f2f4fd',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 12,
    backgroundColor: '#141a2d',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#7c9cff',
  },
  segmentLabel: {
    color: '#98a2c0',
    fontSize: 13,
    fontWeight: '600',
  },
  segmentLabelActive: {
    color: '#0b1020',
  },
  restart: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#141a2d',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
  },
  restartLabel: {
    color: '#98a2c0',
    fontSize: 17,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.65,
  },
  hint: {
    color: '#6f7896',
    fontSize: 11,
    lineHeight: 15,
  },
  listWrap: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#0f1526',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 8,
  },
  footer: {
    gap: 8,
  },
});
