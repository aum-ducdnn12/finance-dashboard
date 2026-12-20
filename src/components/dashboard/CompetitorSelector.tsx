import { useState, useCallback } from 'react';
import { useTickerStore, MAX_COMPETITORS } from '@/store';
import { searchTicker } from '@/services/quotes';
import type { SearchResult } from '@/services/types';
import styles from './CompetitorSelector.module.css';

export function CompetitorSelector() {
  const { competitors, addCompetitor, removeCompetitor } = useTickerStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (value: string) => {
    setQuery(value);
    setError(null);
    if (value.trim().length < 1) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const data = await searchTicker(value.trim());
      setResults(data);
    } catch {
      setError('Search failed. Try again.');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleAdd = (symbol: string) => {
    if (competitors.length >= MAX_COMPETITORS) {
      setError(`Maximum ${MAX_COMPETITORS} competitors allowed.`);
      return;
    }
    addCompetitor(symbol);
    setQuery('');
    setResults([]);
  };

  return (
    <div className={styles.root}>
      <div className={styles.searchRow}>
        <input
          className={styles.input}
          type="text"
          placeholder="Add competitor (e.g. MSFT)"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          aria-label="Search ticker symbol"
          aria-describedby={error ? 'competitor-error' : undefined}
        />
        {isSearching && <span className={styles.hint}>Searching…</span>}
      </div>

      {error && (
        <p id="competitor-error" className={styles.error} role="alert">
          {error}
        </p>
      )}

      {results.length > 0 && (
        <ul className={styles.dropdown} role="listbox">
          {results.map((r) => (
            <li
              key={r.symbol}
              className={styles.option}
              role="option"
              aria-selected={competitors.includes(r.symbol)}
              onClick={() => handleAdd(r.symbol)}
            >
              <span className={styles.optionSymbol}>{r.symbol}</span>
              <span className={styles.optionName}>{r.shortname}</span>
            </li>
          ))}
        </ul>
      )}

      {competitors.length > 0 && (
        <div className={styles.chips}>
          {competitors.map((sym) => (
            <span key={sym} className={styles.chip}>
              {sym}
              <button
                className={styles.chipRemove}
                onClick={() => removeCompetitor(sym)}
                aria-label={`Remove ${sym}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
