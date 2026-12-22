import { useState, useCallback, type FormEvent } from 'react';
import { searchTicker } from '@/services/quotes';
import type { ChartSeries, SearchResult, TimeWindow } from '@/services/types';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { ComparisonChart } from '@/components/charts/ComparisonChart';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import styles from './SelectedCompanyPanel.module.css';

/** Letters, digits and the punctuation Yahoo uses in symbols (BRK-B, BF.B, ^GSPC, EURUSD=X). */
const SYMBOL_PATTERN = /^[A-Za-z0-9.\-^=]{1,12}$/;

interface SelectedCompanyPanelProps {
  selectedSymbol: string | null;
  /** Series to plot: selected company first, then IBM (omitted when IBM is selected). */
  series: ChartSeries[];
  isLoading: boolean;
  /** Error from the selected company's chart query, if any. Expected to carry `status`. */
  error: unknown;
  window: TimeWindow;
  onSelect: (symbol: string) => void;
  onClear: () => void;
}

/** Maps a failed chart query to a user-facing message. */
export function describeSelectionError(symbol: string, error: unknown): string {
  const status = (error as { status?: number } | null)?.status;
  if (status === 404 || status === 400) {
    return `"${symbol}" is not a recognised or supported symbol. Check the spelling and try again.`;
  }
  return `Unable to load data for "${symbol}". The proxy may be unavailable.`;
}

/**
 * Lets the user pick one company (free text or search suggestion) and shows
 * its % change against IBM. Purely presentational apart from ticker search:
 * the chart data is fetched by DashboardPage and passed in as props.
 */
export function SelectedCompanyPanel({
  selectedSymbol,
  series,
  isLoading,
  error,
  window,
  onSelect,
  onClear,
}: SelectedCompanyPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const handleChange = useCallback(async (value: string) => {
    setQuery(value);
    setInputError(null);
    if (value.trim().length < 1) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      setResults(await searchTicker(value.trim()));
    } catch {
      // Suggestions are optional; free-text entry still works.
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const choose = (symbol: string) => {
    onSelect(symbol);
    setQuery('');
    setResults([]);
    setInputError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!SYMBOL_PATTERN.test(trimmed)) {
      setInputError('Enter a valid ticker symbol, for example NVDA.');
      return;
    }
    choose(trimmed);
  };

  return (
    <div className={styles.root}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.searchWrap}>
          <input
            className={styles.input}
            type="text"
            placeholder="Company symbol (e.g. NVDA)"
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            aria-label="Selected company symbol"
            aria-describedby={inputError ? 'selected-company-error' : undefined}
          />
          {results.length > 0 && (
            <ul className={styles.dropdown} role="listbox">
              {results.map((r) => (
                <li
                  key={r.symbol}
                  className={styles.option}
                  role="option"
                  aria-selected={r.symbol === selectedSymbol}
                  onClick={() => choose(r.symbol)}
                >
                  <span className={styles.optionSymbol}>{r.symbol}</span>
                  <span className={styles.optionName}>{r.shortname}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" className={styles.button}>
          Show chart
        </button>
        {isSearching && <span className={styles.hint}>Searching…</span>}
      </form>

      {inputError && (
        <p id="selected-company-error" className={styles.error} role="alert">
          {inputError}
        </p>
      )}

      {selectedSymbol && (
        <div className={styles.chips}>
          <span className={styles.chip}>
            {selectedSymbol}
            <button
              type="button"
              className={styles.chipRemove}
              onClick={onClear}
              aria-label={`Clear ${selectedSymbol}`}
            >
              ×
            </button>
          </span>
        </div>
      )}

      {!selectedSymbol ? (
        <p className={styles.empty}>
          Enter a company symbol to compare its % change against IBM.
        </p>
      ) : (
        <>
          {selectedSymbol === 'IBM' && (
            <p className={styles.note}>
              IBM is already the baseline, so only IBM is shown. Pick another company to compare.
            </p>
          )}
          <ErrorBoundary>
            <ChartContainer
              isLoading={isLoading}
              isError={error != null}
              errorMessage={describeSelectionError(selectedSymbol, error)}
            >
              <ComparisonChart series={series} window={window} />
            </ChartContainer>
          </ErrorBoundary>
        </>
      )}
    </div>
  );
}
