import type { QuoteResult } from '@/services/types';
import { TickerCard } from './TickerCard';
import { Spinner } from '@/components/common/Spinner';
import styles from './TickerGrid.module.css';

interface TickerGridProps {
  quotes: QuoteResult[];
  isLoading: boolean;
}

export function TickerGrid({ quotes, isLoading }: TickerGridProps) {
  if (isLoading && quotes.length === 0) {
    return (
      <div className={styles.loadingState}>
        <Spinner size="lg" />
        <span>Loading quotes…</span>
      </div>
    );
  }

  if (quotes.length === 0) {
    return (
      <p className={styles.emptyState}>
        No data available. Add a competitor to get started.
      </p>
    );
  }

  return (
    <div className={styles.grid}>
      {quotes.map((quote) => (
        <TickerCard key={quote.symbol} quote={quote} />
      ))}
    </div>
  );
}
