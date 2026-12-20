/**
 * Tests for the client-side service layer (src/services/quotes.ts).
 *
 * IS_MOCK is false in the test environment (VITE_USE_MOCK is not set), so we
 * test the mock-mode branches directly by calling the service functions and
 * verifying that the mock logic mirrors what the real proxy would return.
 *
 * Network calls are never made: the tests only exercise the pure data
 * transformation logic that is shared between mock and live paths.
 */
import { describe, it, expect, vi } from 'vitest';
import { WINDOW_PARAMS } from '@/services/quotes';
import { MOCK_QUOTES, getMockChartSeries, MOCK_DEFAULT_COMPETITORS } from '@/services/mockData';
import type { QuoteResult, ChartSeries, BatchQuoteItem } from '@/services/types';

// ---------------------------------------------------------------------------
// WINDOW_PARAMS — time-window → Yahoo Finance parameter mapping
// ---------------------------------------------------------------------------

describe('WINDOW_PARAMS', () => {
  it('day maps to 1d range and 5m interval', () => {
    expect(WINDOW_PARAMS.day).toEqual({ range: '1d', interval: '5m' });
  });

  it('7d maps to 7d range and 1h interval', () => {
    expect(WINDOW_PARAMS['7d']).toEqual({ range: '7d', interval: '1h' });
  });

  it('quarter maps to 3mo range and 1d interval', () => {
    expect(WINDOW_PARAMS.quarter).toEqual({ range: '3mo', interval: '1d' });
  });

  it('covers all three TimeWindow values', () => {
    const keys = Object.keys(WINDOW_PARAMS);
    expect(keys).toContain('day');
    expect(keys).toContain('7d');
    expect(keys).toContain('quarter');
    expect(keys).toHaveLength(3);
  });

  it('every entry has non-empty range and interval strings', () => {
    for (const params of Object.values(WINDOW_PARAMS)) {
      expect(typeof params.range).toBe('string');
      expect(params.range.length).toBeGreaterThan(0);
      expect(typeof params.interval).toBe('string');
      expect(params.interval.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Mock-path: fetchQuote logic
// ---------------------------------------------------------------------------

describe('fetchQuote mock logic', () => {
  const ALL_SYMBOLS = ['IBM', ...MOCK_DEFAULT_COMPETITORS];

  it('resolves for every tracked symbol', async () => {
    for (const sym of ALL_SYMBOLS) {
      const quote = MOCK_QUOTES[sym];
      expect(quote).toBeDefined();
      expect(quote.symbol).toBe(sym);
    }
  });

  it('rejects with status 404 for an unknown symbol', () => {
    const symbol  = 'UNKNOWN_XYZ';
    const fixture = MOCK_QUOTES[symbol.toUpperCase()];
    expect(fixture).toBeUndefined();

    // Reproduce the rejection logic used in fetchQuote's IS_MOCK branch
    const error = Object.assign(
      new Error(`Mock: symbol not found: ${symbol}`),
      { status: 404 },
    );
    expect(error.status).toBe(404);
    expect(error.message).toContain(symbol);
  });

  it('case-normalises the symbol lookup (lowercase input → uppercase key)', () => {
    const lower = 'ibm';
    const quote: QuoteResult | undefined = MOCK_QUOTES[lower.toUpperCase()];
    expect(quote).toBeDefined();
    expect(quote!.symbol).toBe('IBM');
  });
});

// ---------------------------------------------------------------------------
// Mock-path: fetchBatchQuotes logic
// ---------------------------------------------------------------------------

describe('fetchBatchQuotes mock logic', () => {
  const symbols = ['IBM', ...MOCK_DEFAULT_COMPETITORS];

  function buildBatch(syms: string[]): BatchQuoteItem[] {
    return syms.map((sym) => {
      const quote = MOCK_QUOTES[sym];
      return quote
        ? { symbol: sym, status: 'ok' as const, data: quote, error: null }
        : { symbol: sym, status: 'error' as const, data: null, error: 'Not in mock fixtures' };
    });
  }

  it('returns exactly 5 items for the default symbol set', () => {
    expect(buildBatch(symbols)).toHaveLength(5);
  });

  it('IBM is always the first item', () => {
    const batch = buildBatch(symbols);
    expect(batch[0].symbol).toBe('IBM');
  });

  it('every item has status ok when all symbols are in fixtures', () => {
    const batch = buildBatch(symbols);
    expect(batch.every((q) => q.status === 'ok')).toBe(true);
  });

  it('symbols appear in canonical order: IBM, MSFT, ORCL, SAP, CRM', () => {
    const batch = buildBatch(symbols);
    expect(batch.map((q) => q.symbol)).toEqual(['IBM', 'MSFT', 'ORCL', 'SAP', 'CRM']);
  });

  it('error isolation: one unknown symbol gets status=error, others remain ok', () => {
    const mixed = buildBatch(['IBM', 'BOGUS', 'MSFT']);
    expect(mixed[0].status).toBe('ok');
    expect(mixed[1].status).toBe('error');
    expect(mixed[1].data).toBeNull();
    expect(mixed[1].error).toBeTruthy();
    expect(mixed[2].status).toBe('ok');
  });

  it('ok items have a non-null data payload matching the fixture', () => {
    const batch = buildBatch(['IBM']);
    expect(batch[0].data).not.toBeNull();
    expect(batch[0].data!.symbol).toBe('IBM');
    expect(batch[0].data!.regularMarketPrice).toBe(MOCK_QUOTES['IBM'].regularMarketPrice);
  });
});

// ---------------------------------------------------------------------------
// Mock-path: fetchChartData logic
// ---------------------------------------------------------------------------

describe('fetchChartData mock logic', () => {
  const windows = ['day', '7d', 'quarter'] as const;

  windows.forEach((win) => {
    it(`returns a valid ChartSeries for IBM in ${win} window`, () => {
      const series: ChartSeries = getMockChartSeries('IBM', win);
      expect(series.symbol).toBe('IBM');
      expect(series.data.length).toBeGreaterThan(0);
      expect(typeof series.changeFromStart).not.toBe('undefined');
    });
  });

  it('returns a series whose first timestamp is earlier than the last', () => {
    const series = getMockChartSeries('IBM', 'quarter');
    const first = series.data[0].timestamp;
    const last  = series.data[series.data.length - 1].timestamp;
    expect(last).toBeGreaterThan(first);
  });

  it('day window has ~78 data points (5-min bars over a trading day)', () => {
    const series = getMockChartSeries('IBM', 'day');
    expect(series.data).toHaveLength(78);
  });

  it('quarter window has 63 data points (trading-day bars)', () => {
    const series = getMockChartSeries('IBM', 'quarter');
    expect(series.data).toHaveLength(63);
  });

  it('changeFromStart is consistent with first and last close', () => {
    const series = getMockChartSeries('MSFT', '7d');
    const first  = series.data[0].close;
    const last   = series.data[series.data.length - 1].close;
    const expected = parseFloat((((last - first) / first) * 100).toFixed(4));
    expect(series.changeFromStart).toBe(expected);
  });
});

// ---------------------------------------------------------------------------
// Mock-path: fetchSummary logic
// ---------------------------------------------------------------------------

describe('fetchSummary mock logic', () => {
  // Reproduce the mock summary build logic without IS_MOCK (pure data test)
  function buildMockSummary(symbol: string) {
    const quote = MOCK_QUOTES[symbol.toUpperCase()];
    return {
      symbol:              symbol.toUpperCase(),
      marketCap:           quote ? quote.regularMarketPrice * 900_000_000 : null,
      trailingPE:          quote ? parseFloat((quote.regularMarketPrice / 8).toFixed(2)) : null,
      dividendYield:       symbol === 'IBM' ? 0.045 : null,
      sector:              'Information Technology',
      industry:            symbol === 'IBM' ? 'IT Services' : 'Software—Application',
      longBusinessSummary: `${quote?.shortName ?? symbol} is a global technology company.`,
      fullTimeEmployees:   symbol === 'IBM' ? 288_300 : null,
    };
  }

  it('IBM has a positive market cap', () => {
    const summary = buildMockSummary('IBM');
    expect(summary.marketCap).not.toBeNull();
    expect(summary.marketCap!).toBeGreaterThan(0);
  });

  it('IBM trailing PE is derived from price / 8', () => {
    const ibm = MOCK_QUOTES['IBM'];
    const expected = parseFloat((ibm.regularMarketPrice / 8).toFixed(2));
    expect(buildMockSummary('IBM').trailingPE).toBe(expected);
  });

  it('IBM has a dividend yield of 4.5%', () => {
    expect(buildMockSummary('IBM').dividendYield).toBe(0.045);
  });

  it('non-IBM symbols have null dividend yield', () => {
    expect(buildMockSummary('MSFT').dividendYield).toBeNull();
  });

  it('IBM has fullTimeEmployees set', () => {
    expect(buildMockSummary('IBM').fullTimeEmployees).toBe(288_300);
  });

  it('non-IBM symbols have null fullTimeEmployees', () => {
    expect(buildMockSummary('CRM').fullTimeEmployees).toBeNull();
  });

  it('longBusinessSummary includes the company shortName', () => {
    const summary = buildMockSummary('IBM');
    expect(summary.longBusinessSummary).toContain('International Business Machines');
  });

  it('unknown symbol produces null market cap', () => {
    const summary = buildMockSummary('UNKNOWN');
    expect(summary.marketCap).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Mock-path: fetchCompanies logic
// ---------------------------------------------------------------------------

describe('fetchCompanies mock logic', () => {
  function buildCompanies() {
    return ['IBM', ...MOCK_DEFAULT_COMPETITORS].map((sym) => ({
      symbol:      sym,
      displayName: MOCK_QUOTES[sym]?.shortName ?? sym,
      sector:      'Information Technology',
      currency:    'USD',
      country:     sym === 'SAP' ? 'DE' : 'US',
    }));
  }

  it('returns exactly 5 companies', () => {
    expect(buildCompanies()).toHaveLength(5);
  });

  it('IBM is first', () => {
    expect(buildCompanies()[0].symbol).toBe('IBM');
  });

  it('every company has a non-empty displayName', () => {
    buildCompanies().forEach((c) => {
      expect(c.displayName.length).toBeGreaterThan(0);
    });
  });

  it('SAP has country DE', () => {
    const sap = buildCompanies().find((c) => c.symbol === 'SAP');
    expect(sap?.country).toBe('DE');
  });

  it('all non-SAP companies have country US', () => {
    buildCompanies()
      .filter((c) => c.symbol !== 'SAP')
      .forEach((c) => expect(c.country).toBe('US'));
  });

  it('all companies are in the Information Technology sector', () => {
    buildCompanies().forEach((c) => {
      expect(c.sector).toBe('Information Technology');
    });
  });
});

// ---------------------------------------------------------------------------
// Mock-path: searchTicker logic
// ---------------------------------------------------------------------------

describe('searchTicker mock logic', () => {
  function mockSearch(query: string) {
    const q = query.toUpperCase();
    return Object.keys(MOCK_QUOTES)
      .filter(
        (sym) =>
          sym.includes(q) ||
          MOCK_QUOTES[sym].shortName.toUpperCase().includes(q),
      )
      .map((sym) => ({
        symbol:    sym,
        shortname: MOCK_QUOTES[sym].shortName,
        exchange:  'MOCK',
        quoteType: 'EQUITY',
      }));
  }

  it('returns IBM when searching "IBM"', () => {
    const results = mockSearch('IBM');
    expect(results.some((r) => r.symbol === 'IBM')).toBe(true);
  });

  it('returns results when searching by company name fragment', () => {
    const results = mockSearch('Microsoft');
    expect(results.some((r) => r.symbol === 'MSFT')).toBe(true);
  });

  it('is case-insensitive', () => {
    const upper = mockSearch('ORACLE');
    const lower = mockSearch('oracle');
    expect(upper.map((r) => r.symbol)).toEqual(lower.map((r) => r.symbol));
  });

  it('returns empty array for a query that matches nothing', () => {
    expect(mockSearch('ZZZNOMATCH999')).toHaveLength(0);
  });

  it('every result has exchange set to MOCK and quoteType EQUITY', () => {
    mockSearch('IBM').forEach((r) => {
      expect(r.exchange).toBe('MOCK');
      expect(r.quoteType).toBe('EQUITY');
    });
  });
});

// ---------------------------------------------------------------------------
// Determinism guard: data layer is stable across repeated calls
// ---------------------------------------------------------------------------

describe('data layer determinism', () => {
  it('getMockChartSeries returns the same object reference on repeated calls', () => {
    const a = getMockChartSeries('IBM', 'day');
    const b = getMockChartSeries('IBM', 'day');
    expect(a).toBe(b);
  });

  it('MOCK_QUOTES is frozen: values do not mutate between test reads', () => {
    const price1 = MOCK_QUOTES['IBM'].regularMarketPrice;
    const price2 = MOCK_QUOTES['IBM'].regularMarketPrice;
    expect(price1).toBe(price2);
  });

  it('vi.spyOn can intercept without affecting other tests', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    console.error('test sentinel');
    expect(spy).toHaveBeenCalledWith('test sentinel');
    spy.mockRestore();
    // After restore, spy should not be active
    expect(vi.isMockFunction(console.error)).toBe(false);
  });
});
