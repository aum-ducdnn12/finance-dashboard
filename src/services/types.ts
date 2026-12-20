// Shared TypeScript types for the React client.
// Mirror the proxy's types.ts but kept separate so the client bundle
// never imports server-only code.
//
// When adding a field to either side, update both files and the mock fixtures.

export type TimeWindow = 'day' | '7d' | 'quarter';

export type MarketState = 'REGULAR' | 'PRE' | 'POST' | 'CLOSED';

// ---------------------------------------------------------------------------
// Quote snapshot
// ---------------------------------------------------------------------------

export interface QuoteResult {
  symbol: string;
  shortName: string;
  longName: string | null;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketVolume: number;
  regularMarketOpen: number | null;
  regularMarketDayHigh: number | null;
  regularMarketDayLow: number | null;
  regularMarketPreviousClose: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  fiftyDayAverage: number | null;
  twoHundredDayAverage: number | null;
  marketCap: number | null;
  currency: string;
  exchange: string | null;
  marketState: MarketState;
}

// ---------------------------------------------------------------------------
// Batch quotes (returned by /api/quotes)
// ---------------------------------------------------------------------------

export interface BatchQuoteItem {
  symbol: string;
  status: 'ok' | 'error';
  data: QuoteResult | null;
  error: string | null;
}

export interface BatchQuotesResult {
  quotes: BatchQuoteItem[];
  /** ISO 8601 string — when the proxy fetched the data. */
  fetchedAt: string;
}

// ---------------------------------------------------------------------------
// Chart / historical data
// ---------------------------------------------------------------------------

export interface ChartPoint {
  timestamp: number;
  close: number;
  open: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
}

export interface ChartSeries {
  symbol: string;
  data: ChartPoint[];
  /**
   * Percentage change from the first close in the period to the last.
   * Computed server-side. null when fewer than two points are available.
   */
  changeFromStart: number | null;
}

// ---------------------------------------------------------------------------
// Fundamental / summary data (returned by /api/summary/:symbol)
// ---------------------------------------------------------------------------

export interface QuoteSummary {
  symbol: string;
  marketCap: number | null;
  trailingPE: number | null;
  forwardPE: number | null;
  priceToBook: number | null;
  dividendYield: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  averageVolume: number | null;
  beta: number | null;
  sector: string | null;
  industry: string | null;
  longBusinessSummary: string | null;
  fullTimeEmployees: number | null;
  website: string | null;
}

// ---------------------------------------------------------------------------
// Company registry (returned by /api/companies)
// ---------------------------------------------------------------------------

export interface CompanyMeta {
  symbol: string;
  displayName: string;
  sector: string;
  currency: string;
  country: string;
}

// ---------------------------------------------------------------------------
// API error shape
// ---------------------------------------------------------------------------

export interface SearchResult {
  symbol: string;
  shortname: string;
  exchange: string;
  quoteType: string;
}

// ---------------------------------------------------------------------------
// API error shape
// ---------------------------------------------------------------------------

export interface ApiError {
  error: string;
}
