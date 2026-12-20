import { useWindowStore } from '@/store';
import type { TimeWindow } from '@/services/types';

interface TimeWindowConfig {
  activeWindow: TimeWindow;
  setActiveWindow: (w: TimeWindow) => void;
  /** Human-readable label for the active window. */
  label: string;
  /** Whether the market is likely open in this window (used for refetch hints). */
  isIntraday: boolean;
}

const LABELS: Record<TimeWindow, string> = {
  day:     'Today',
  '7d':    'Last 7 Days',
  quarter: 'Last Quarter',
};

/**
 * Convenience hook that wraps the window store and exposes derived config.
 */
export function useTimeWindow(): TimeWindowConfig {
  const { activeWindow, setActiveWindow } = useWindowStore();
  return {
    activeWindow,
    setActiveWindow,
    label: LABELS[activeWindow],
    isIntraday: activeWindow === 'day',
  };
}
