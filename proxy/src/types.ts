// Shared types used by both the proxy services and the route layer.
// When adding a new field here, also update src/services/types.ts (client mirror).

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
  marketState: 'REGULAR' | 'PRE' | 'POST' | 'CLOSED';
}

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
   * null when fewer than two data points are available.
   */
  changeFromStart: number | null;
}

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

export interface BatchQuoteItem {
  symbol: string;
  status: 'ok' | 'error';
  data: QuoteResult | null;
  error: string | null;
}

export interface BatchQuotesResult {
  quotes: BatchQuoteItem[];
  fetchedAt: string; // ISO 8601 timestamp
}

export interface SearchResult {
  symbol: string;
  shortname: string;
  exchange: string;
  quoteType: string;
}
