import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { fetchChartData } from '@/services/quotes';
import type { ChartSeries, TimeWindow } from '@/services/types';

/** Stale times per window match proxy cache TTLs (minus a small buffer). */
const STALE_TIMES: Record<TimeWindow, number> = {
  day:     4 * 60 * 1000,   // 4 min
  '7d':    28 * 60 * 1000,  // 28 min
  quarter: 115 * 60 * 1000, // ~2 h
};

/**
 * Fires one chart-data query per symbol for the active time window.
 * Re-fetches on window focus only for the day view to avoid hammering the proxy.
 */
export function useChartData(
  symbols: string[],
  window: TimeWindow,
): UseQueryResult<ChartSeries>[] {
  return useQueries({
    queries: symbols.map((symbol) => ({
      queryKey: ['chart', symbol, window],
      queryFn: () => fetchChartData(symbol, window),
      staleTime: STALE_TIMES[window],
      refetchOnWindowFocus: window === 'day',
      retry: (failureCount: number, error: { status?: number }) => {
        if (error?.status != null && error.status < 500) return false;
        return failureCount < 2;
      },
    })),
  });
}
