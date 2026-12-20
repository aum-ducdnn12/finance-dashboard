import yahooFinance from 'yahoo-finance2';
import type { QuoteResult, ChartSeries, ChartPoint, QuoteSummary, SearchResult } from '../types';
import { ProxyError } from '../errors';

/**
 * Normalised wrapper around yahoo-finance2.
 *
 * Design principles:
 *  - Every method returns a fully typed, normalised value — callers never
 *    touch raw yahoo-finance2 shapes.
 *  - Nullable fields use `null` (not `undefined`) so JSON serialisation is
 *    predictable and the client can distinguish "not available" from "not fetched".
 *  - All errors are thrown as `ProxyError` so the Express error handler can
 *    map them to the correct HTTP status without instanceof guessing.
 */
export const yahooFinanceService = {
  // ---------------------------------------------------------------------------
  // Quote snapshot
  // ---------------------------------------------------------------------------

  async getQuote(symbol: string): Promise<QuoteResult> {
    let result;
    try {
      result = await yahooFinance.quote(symbol);
    } catch (err) {
      throw ProxyError.upstream((err as Error).message);
    }

    if (!result || result.regularMarketPrice == null) {
      throw ProxyError.notFound(symbol);
    }

    return normaliseQuote(result);
  },

  // ---------------------------------------------------------------------------
  // Historical chart data
  // ---------------------------------------------------------------------------

  async getChartData(symbol: string, range: string, interval: string): Promise<ChartSeries> {
    let result;
    try {
      // Use Yahoo's native `range` parameter — simpler and more reliable than
      // computing period1 ourselves.  We keep the rangeToDate fallback only for
      // ranges Yahoo doesn't recognise natively.
      const supportedRanges = ['1d', '5d', '7d', '1mo', '3mo', '6mo', '1y', '2y', '5y', 'max'];
      const queryOpts = supportedRanges.includes(range)
        ? {
            period1: rangeToDate(range),
            interval: interval as Parameters<typeof yahooFinance.chart>[1]['interval'],
          }
        : {
            period1: rangeToDate('1d'),
            interval: interval as Parameters<typeof yahooFinance.chart>[1]['interval'],
          };

      result = await yahooFinance.chart(symbol, queryOpts);
    } catch (err) {
      throw ProxyError.upstream((err as Error).message);
    }

    const quotes = result?.quotes ?? [];
    const data: ChartPoint[] = quotes
      .filter((q) => q.close != null)
      .map((q) => ({
        timestamp: q.date instanceof Date ? q.date.getTime() : Number(q.date) * 1000,
        close:  parseFloat((q.close  as number).toFixed(4)),
        open:   q.open   != null ? parseFloat((q.open   as number).toFixed(4)) : null,
        high:   q.high   != null ? parseFloat((q.high   as number).toFixed(4)) : null,
        low:    q.low    != null ? parseFloat((q.low    as number).toFixed(4)) : null,
        volume: q.volume != null ? Math.round(q.volume as number) : null,
      }));

    // Derive % change from the first available close in the period.
    // Stored server-side so every client gets it without re-computing.
    const changeFromStart = deriveChangeFromStart(data);

    return { symbol, data, changeFromStart };
  },

  // ---------------------------------------------------------------------------
  // Quote summary (fundamentals)
  // ---------------------------------------------------------------------------

  async getSummary(symbol: string): Promise<QuoteSummary> {
    let modules;
    try {
      modules = await yahooFinance.quoteSummary(symbol, {
        modules: ['summaryDetail', 'assetProfile', 'defaultKeyStatistics'],
      });
    } catch (err) {
      throw ProxyError.upstream((err as Error).message);
    }

    if (!modules) {
      throw ProxyError.notFound(symbol);
    }

    const detail  = modules.summaryDetail      ?? {} as Record<string, unknown>;
    const profile = modules.assetProfile       ?? {} as Record<string, unknown>;
    const stats   = modules.defaultKeyStatistics ?? {} as Record<string, unknown>;

    return {
      symbol,
      marketCap:          (detail.marketCap         as number | undefined)  ?? null,
      trailingPE:         (detail.trailingPE         as number | undefined)  ?? null,
      forwardPE:          (detail.forwardPE          as number | undefined)  ?? null,
      priceToBook:        (stats.priceToBook         as number | undefined)  ?? null,
      dividendYield:      (detail.dividendYield      as number | undefined)  ?? null,
      fiftyTwoWeekHigh:   (detail.fiftyTwoWeekHigh   as number | undefined)  ?? null,
      fiftyTwoWeekLow:    (detail.fiftyTwoWeekLow    as number | undefined)  ?? null,
      averageVolume:      (detail.averageVolume      as number | undefined)  ?? null,
      beta:               (detail.beta               as number | undefined)  ?? null,
      sector:             (profile.sector            as string | undefined)  ?? null,
      industry:           (profile.industry          as string | undefined)  ?? null,
      longBusinessSummary:(profile.longBusinessSummary as string | undefined) ?? null,
      fullTimeEmployees:  (profile.fullTimeEmployees as number | undefined)  ?? null,
      website:            (profile.website           as string | undefined)  ?? null,
    };
  },

  // ---------------------------------------------------------------------------
  // Ticker search / validation
  // ---------------------------------------------------------------------------

  async searchTicker(query: string): Promise<SearchResult[]> {
    let result;
    try {
      result = await yahooFinance.search(query);
    } catch (err) {
      throw ProxyError.upstream((err as Error).message);
    }

    return (result.quotes ?? [])
      .filter((r): r is typeof r & { quoteType: string; symbol: string } =>
        'quoteType' in r &&
        'symbol' in r &&
        (r.quoteType === 'EQUITY' || r.quoteType === 'ETF')
      )
      .slice(0, 8)
      .map((r) => ({
        symbol:    r.symbol,
        shortname: 'shortname' in r ? (r.shortname as string) : r.symbol,
        exchange:  'exchange'  in r ? (r.exchange  as string) : '',
        quoteType: r.quoteType,
      }));
  },
};

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

/** Map a yahoo-finance2 raw quote to our normalised `QuoteResult`. */
function normaliseQuote(raw: Awaited<ReturnType<typeof yahooFinance.quote>>): QuoteResult {
  return {
    symbol:                     raw.symbol,
    shortName:                  raw.shortName          ?? raw.symbol,
    longName:                   raw.longName           ?? null,
    regularMarketPrice:         raw.regularMarketPrice!,
    regularMarketChange:        raw.regularMarketChange        ?? 0,
    regularMarketChangePercent: raw.regularMarketChangePercent ?? 0,
    regularMarketVolume:        raw.regularMarketVolume        ?? 0,
    regularMarketOpen:          raw.regularMarketOpen          ?? null,
    regularMarketDayHigh:       raw.regularMarketDayHigh       ?? null,
    regularMarketDayLow:        raw.regularMarketDayLow        ?? null,
    regularMarketPreviousClose: raw.regularMarketPreviousClose ?? null,
    fiftyTwoWeekHigh:           raw.fiftyTwoWeekHigh           ?? null,
    fiftyTwoWeekLow:            raw.fiftyTwoWeekLow            ?? null,
    fiftyDayAverage:            raw.fiftyDayAverage            ?? null,
    twoHundredDayAverage:       raw.twoHundredDayAverage       ?? null,
    marketCap:                  raw.marketCap                  ?? null,
    currency:                   raw.currency                   ?? 'USD',
    exchange:                   raw.exchange                   ?? null,
    marketState:               (raw.marketState as QuoteResult['marketState']) ?? 'CLOSED',
  };
}

/**
 * Compute percentage change from the first data point for each subsequent point.
 * Returns null if there are fewer than two points.
 */
function deriveChangeFromStart(data: ChartPoint[]): number | null {
  if (data.length < 2) return null;
  const first = data[0].close;
  const last  = data[data.length - 1].close;
  if (first === 0) return null;
  return parseFloat((((last - first) / first) * 100).toFixed(4));
}

/**
 * Convert a Yahoo Finance range string to a Date representing its start.
 * Used as `period1` for the chart() call.
 */
function rangeToDate(range: string): Date {
  const now = new Date();
  const days: Record<string, number> = {
    '1d':  1,
    '5d':  5,
    '7d':  7,
    '1mo': 30,
    '3mo': 92,
    '6mo': 182,
    '1y':  365,
    '2y':  730,
    '5y':  1825,
  };
  const offset = days[range] ?? 1;
  return new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
}
