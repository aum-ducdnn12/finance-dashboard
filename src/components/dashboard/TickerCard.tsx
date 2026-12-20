import type { QuoteResult } from '@/services/types';
import { formatCurrency, formatPercent, formatVolume } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { IBM_SYMBOL } from '@/store';
import styles from './TickerCard.module.css';

interface TickerCardProps {
  quote: QuoteResult;
}

export function TickerCard({ quote }: TickerCardProps) {
  const isPositive = quote.regularMarketChange >= 0;
  const isIBM = quote.symbol === IBM_SYMBOL;

  return (
    <article
      className={`${styles.card} ${isIBM ? styles.ibm : ''}`}
      data-testid={`ticker-card-${quote.symbol}`}
    >
      <div className={styles.top}>
        <div>
          <span className={styles.symbol}>{quote.symbol}</span>
          {isIBM && <span className={styles.ibmBadge}>IBM</span>}
        </div>
        <Badge
          variant={
            quote.marketState === 'REGULAR' ? 'green' :
            quote.marketState === 'CLOSED'  ? 'gray'  : 'orange'
          }
        >
          {quote.marketState}
        </Badge>
      </div>

      <p className={styles.name}>{quote.shortName}</p>

      <div className={styles.price}>
        {formatCurrency(quote.regularMarketPrice)}
      </div>

      <div className={`${styles.change} ${isPositive ? styles.positive : styles.negative}`}>
        <span>{isPositive ? '▲' : '▼'}</span>
        <span>{formatCurrency(Math.abs(quote.regularMarketChange))}</span>
        <span>({formatPercent(Math.abs(quote.regularMarketChangePercent))})</span>
      </div>

      <div className={styles.meta}>
        <span>Vol: {formatVolume(quote.regularMarketVolume)}</span>
        {quote.regularMarketDayHigh != null && (
          <span>H: {formatCurrency(quote.regularMarketDayHigh)}</span>
        )}
        {quote.regularMarketDayLow != null && (
          <span>L: {formatCurrency(quote.regularMarketDayLow)}</span>
        )}
      </div>
    </article>
  );
}
