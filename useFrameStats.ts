import { useCallback, useEffect, useRef } from 'react';

export type FrameStats = {
  /** Frame rate over the most recent sample. */
  fps: number;
  /** Mean frame rate over the retained window (~5s). */
  avgFps: number;
  /** Worst frame rate in the retained window. */
  minFps: number;
  /** Frames that took longer than a 60Hz budget (≈24ms). */
  jank: number;
  /** Number of samples the stats are computed from. */
  frames: number;
};

export const EMPTY_STATS: FrameStats = { fps: 0, avgFps: 0, minFps: 0, jank: 0, frames: 0 };

export type FrameStatsListener = (stats: FrameStats) => void;

const JANK_MS = 24; // ~1.5 frames at 60Hz
const HISTORY = 300; // keep the last ~5s of samples
const PUBLISH_MS = 250; // publish at most 4x/second

/**
 * Samples the JS frame loop with requestAnimationFrame.
 *
 * Stats are pushed to subscribers instead of living in React state, so the meter
 * re-renders itself a few times a second without re-rendering the 1,000-row list
 * it is measuring (which would pollute the numbers it reports).
 *
 * This measures how smoothly the JS thread produces frames — what suffers when
 * 1,000 rows mount at once. It complements, and does not replace, React Native's
 * native Perf Monitor (shake / ⌘D → "Show Perf Monitor"), which also shows the
 * UI thread's FPS.
 */
export function useFrameStats() {
  const statsRef = useRef<FrameStats>(EMPTY_STATS);
  const listeners = useRef(new Set<FrameStatsListener>());
  const samples = useRef<number[]>([]);
  const jank = useRef(0);

  const publish = (next: FrameStats) => {
    statsRef.current = next;
    listeners.current.forEach((listener) => listener(next));
  };

  const subscribe = useCallback((listener: FrameStatsListener) => {
    listeners.current.add(listener);
    listener(statsRef.current);

    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    let lastPublish = 0;

    const report = () => {
      const list = samples.current;
      if (list.length === 0) return;

      let total = 0;
      let min = list[0];
      for (const fps of list) {
        total += fps;
        if (fps < min) min = fps;
      }

      publish({
        fps: list[list.length - 1],
        avgFps: total / list.length,
        minFps: min,
        jank: jank.current,
        frames: list.length,
      });
    };

    const tick = () => {
      const now = performance.now();

      if (last >= 0) {
        const delta = now - last;

        // Ignore long pauses (backgrounded app, JS blocked) instead of scoring
        // them as 0 FPS; they must not drag the average down either.
        if (delta < 250) {
          const list = samples.current;
          list.push(Math.min(1000 / Math.max(delta, 0.1), 120));
          if (list.length > HISTORY) list.shift();
          if (delta > JANK_MS) jank.current += 1;
        }
      }

      last = now;
      if (now - lastPublish >= PUBLISH_MS) {
        lastPublish = now;
        report();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const reset = useCallback(() => {
    samples.current = [];
    jank.current = 0;
    publish(EMPTY_STATS);
  }, []);

  return { statsRef, subscribe, reset };
}
