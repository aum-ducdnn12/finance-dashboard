import { api } from './api';
import type {
  QuoteResult,
  BatchQuotesResult,
  ChartSeries,
  QuoteSummary,
  CompanyMeta,
  SearchResult,
  TimeWindow,
} from './types';
import { MOCK_QUOTES, getMockChartSeries, MOCK_DEFAULT_COMPETITORS } from './mockData';

// ---------------------------------------------------------------------------
// Mock-mode flag — set VITE_USE_MOCK=true in your env to skip the proxy
// ---------------------------------------------------------------------------

export const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ---------------------------------------------------------------------------
// Time-window → Yahoo Finance param mapping
// ---------------------------------------------------------------------------

interface WindowParams {
  range: string;
  interval: string;
}

export const WINDOW_PARAMS: Record<TimeWindow, WindowParams> = {
  day:     { range: '1d',  interval: '5m' },
  '7d':    { range: '7d',  interval: '1h' },
  quarter: { range: '3mo', interval: '1d' },
};

// ---------------------------------------------------------------------------
// Individual quote snapshot
// ---------------------------------------------------------------------------

/**
 * Fetch a real-time snapshot quote for a single ticker.
 */
export async function fetchQuote(symbol: string): Promise<QuoteResult> {
  if (IS_MOCK) {
    const quote = MOCK_QUOTES[symbol.toUpperCase()];
    if (!quote) {
      return Promise.reject(
        Object.assign(new Error(`Mock: symbol not found: ${symbol}`), { status: 404 }),
      );
    }
    return Promise.resolve(quote);
  }
  const { data } = await api.get<QuoteResult>(`/quote/${encodeURIComponent(symbol)}`);
  return data;
}

// ---------------------------------------------------------------------------
// Batch quotes for all tracked symbols
// ---------------------------------------------------------------------------

/**
 * Fetch snapshot quotes for all tracked symbols in a single round-trip.
 * Each symbol result carries its own status so one bad ticker doesn't block the rest.
 */
export async function fetchBatchQuotes(): Promise<BatchQuotesResult> {
  if (IS_MOCK) {
    const symbols = ['IBM', ...MOCK_DEFAULT_COMPETITORS];
    const quotes = symbols.map((sym) => {
      const quote = MOCK_QUOTES[sym];
      return quote
        ? { symbol: sym, status: 'ok' as const, data: quote, error: null }
        : { symbol: sym, status: 'error' as const, data: null, error: 'Not in mock fixtures' };
    });
    return { quotes, fetchedAt: new Date().toISOString() };
  }
  const { data } = await api.get<BatchQuotesResult>('/quotes');
  return data;
}

// ---------------------------------------------------------------------------
// Historical chart data
// ---------------------------------------------------------------------------

/**
 * Fetch historical close-price series for a ticker and time window.
 * The returned series includes a pre-computed `changeFromStart` percentage.
 */
export async function fetchChartData(
  symbol: string,
  window: TimeWindow,
): Promise<ChartSeries> {
  if (IS_MOCK) {
    return Promise.resolve(getMockChartSeries(symbol.toUpperCase(), window));
  }
  const params = WINDOW_PARAMS[window];
  const { data } = await api.get<ChartSeries>(`/chart/${encodeURIComponent(symbol)}`, {
    params,
  });
  return data;
}

// ---------------------------------------------------------------------------
// Fundamental / summary data
// ---------------------------------------------------------------------------

/**
 * Fetch fundamental data for a ticker: market cap, PE ratio, sector, description, etc.
 */
export async function fetchSummary(symbol: string): Promise<QuoteSummary> {
  if (IS_MOCK) {
    // Return a minimal mock summary so the UI can render without a proxy.
    const quote = MOCK_QUOTES[symbol.toUpperCase()];
    const mockSummary: QuoteSummary = {
      symbol: symbol.toUpperCase(),
      marketCap:          quote ? quote.regularMarketPrice * 900_000_000 : null,
      trailingPE:         quote ? parseFloat((quote.regularMarketPrice / 8).toFixed(2)) : null,
      forwardPE:          null,
      priceToBook:        null,
      dividendYield:      symbol === 'IBM' ? 0.045 : null,
      fiftyTwoWeekHigh:   quote?.fiftyTwoWeekHigh  ?? null,
      fiftyTwoWeekLow:    quote?.fiftyTwoWeekLow   ?? null,
      averageVolume:      quote?.regularMarketVolume ?? null,
      beta:               null,
      sector:             'Information Technology',
      industry:           symbol === 'IBM' ? 'IT Services' : 'Software—Application',
      longBusinessSummary: `${quote?.shortName ?? symbol} is a global technology company.`,
      fullTimeEmployees:  symbol === 'IBM' ? 288_300 : null,
      website:            null,
    };
    return Promise.resolve(mockSummary);
  }
  const { data } = await api.get<QuoteSummary>(`/summary/${encodeURIComponent(symbol)}`);
  return data;
}

// ---------------------------------------------------------------------------
// Company registry
// ---------------------------------------------------------------------------

/**
 * Fetch the full company registry from the proxy.
 * Returns symbol, displayName, sector, currency, country for each tracked company.
 */
export async function fetchCompanies(): Promise<CompanyMeta[]> {
  if (IS_MOCK) {
    return ['IBM', ...MOCK_DEFAULT_COMPETITORS].map((sym) => ({
      symbol:      sym,
      displayName: MOCK_QUOTES[sym]?.shortName ?? sym,
      sector:      'Information Technology',
      currency:    'USD',
      country:     sym === 'SAP' ? 'DE' : 'US',
    }));
  }
  const { data } = await api.get<CompanyMeta[]>('/companies');
  return data;
}

// ---------------------------------------------------------------------------
// Ticker search / validation
// ---------------------------------------------------------------------------

/**
 * Search for ticker symbols by name or symbol prefix (used in CompetitorSelector).
 */
export async function searchTicker(query: string): Promise<SearchResult[]> {
  if (IS_MOCK) {
    const q = query.toUpperCase();
    return Promise.resolve(
      Object.keys(MOCK_QUOTES)
        .filter((sym) => sym.includes(q) || MOCK_QUOTES[sym].shortName.toUpperCase().includes(q))
        .map((sym) => ({
          symbol:    sym,
          shortname: MOCK_QUOTES[sym].shortName,
          exchange:  'MOCK',
          quoteType: 'EQUITY',
        })),
    );
  }
  const { data } = await api.get<SearchResult[]>('/search', { params: { q: query } });
  return data;
}
