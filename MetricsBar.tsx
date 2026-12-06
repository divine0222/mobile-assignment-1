import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EMPTY_STATS, type FrameStats, type FrameStatsListener } from './useFrameStats';

type Props = {
  subscribe: (listener: FrameStatsListener) => () => void;
  mountMs: number | null;
};

function tone(value: number, good: number, bad: number) {
  if (value >= good) return '#34d399';
  if (value >= bad) return '#fbbf24';
  return '#fb7185';
}

/** Subscribes to the frame sampler itself, so updating it never re-renders the list. */
export function MetricsBar({ subscribe, mountMs }: Props) {
  const [stats, setStats] = useState<FrameStats>(EMPTY_STATS);

  useEffect(() => subscribe(setStats), [subscribe]);

  const jankRate = stats.frames > 0 ? stats.jank / stats.frames : 0;

  return (
    <View style={styles.row}>
      <Tile
        label="Mount"
        value={mountMs == null ? '—' : `${Math.round(mountMs)}`}
        unit="ms"
        color="#7c9cff"
      />
      <Tile
        label="FPS now"
        value={stats.fps > 0 ? stats.fps.toFixed(0) : '—'}
        unit="fps"
        color={tone(stats.fps, 55, 40)}
      />
      <Tile
        label="FPS avg"
        value={stats.avgFps > 0 ? stats.avgFps.toFixed(0) : '—'}
        unit="fps"
        color={tone(stats.avgFps, 55, 40)}
      />
      <Tile
        label="Janky"
        value={stats.frames > 0 ? `${Math.round(jankRate * 100)}` : '—'}
        unit="%"
        color={tone(100 - jankRate * 100, 100, 85)}
      />
    </View>
  );
}

function Tile({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={[styles.tileValue, { color }]} numberOfLines={1}>
        {value}
        <Text style={styles.tileUnit}> {unit}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#141a2d',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#232c44',
    gap: 2,
  },
  tileLabel: {
    color: '#8b93ad',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tileValue: {
    fontSize: 18,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  tileUnit: {
    color: '#5f677f',
    fontSize: 10,
    fontWeight: '500',
  },
});
