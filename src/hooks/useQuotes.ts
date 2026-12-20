import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { fetchQuote } from '@/services/quotes';
import type { QuoteResult } from '@/services/types';

/**
 * Fires one quote query per symbol in parallel.
 * Returns an array of React Query results in the same order as the input.
 */
export function useQuotes(symbols: string[]): UseQueryResult<QuoteResult>[] {
  return useQueries({
    queries: symbols.map((symbol) => ({
      queryKey: ['quote', symbol],
      queryFn: () => fetchQuote(symbol),
      staleTime: 25_000, // slightly under the 30-s proxy cache TTL
      retry: (failureCount: number, error: { status?: number }) => {
        // Don't retry client errors (bad symbol, etc.)
        if (error?.status != null && error.status < 500) return false;
        return failureCount < 3;
      },
    })),
  });
}
