/**
 * Static mock fixtures used when VITE_USE_MOCK=true.
 * Prices are plausible as of late 2026 but are entirely fabricated —
 * never use these values for real financial decisions.
 */
import type { QuoteResult, ChartSeries, TimeWindow } from './types';

// ---------------------------------------------------------------------------
// Snapshot quotes
// ---------------------------------------------------------------------------

export const MOCK_QUOTES: Record<string, QuoteResult> = {
  IBM: {
    symbol:                     'IBM',
    shortName:                  'International Business Machines',
    longName:                   'International Business Machines Corporation',
    regularMarketPrice:         214.56,
    regularMarketChange:        2.34,
    regularMarketChangePercent: 1.1,
    regularMarketVolume:        3_820_000,
    regularMarketOpen:          212.80,
    regularMarketDayHigh:       215.40,
    regularMarketDayLow:        211.95,
    regularMarketPreviousClose: 212.22,
    fiftyTwoWeekHigh:           228.00,
    fiftyTwoWeekLow:            165.30,
    fiftyDayAverage:            208.14,
    twoHundredDayAverage:       195.62,
    marketCap:                  193_950_000_000,
    currency:                   'USD',
    exchange:                   'NYQ',
    marketState:                'REGULAR',
  },
  MSFT: {
    symbol:                     'MSFT',
    shortName:                  'Microsoft Corporation',
    longName:                   'Microsoft Corporation',
    regularMarketPrice:         418.72,
    regularMarketChange:        -1.88,
    regularMarketChangePercent: -0.45,
    regularMarketVolume:        18_540_000,
    regularMarketOpen:          420.10,
    regularMarketDayHigh:       421.30,
    regularMarketDayLow:        417.60,
    regularMarketPreviousClose: 420.60,
    fiftyTwoWeekHigh:           468.35,
    fiftyTwoWeekLow:            362.90,
    fiftyDayAverage:            425.80,
    twoHundredDayAverage:       411.30,
    marketCap:                  3_111_000_000_000,
    currency:                   'USD',
    exchange:                   'NMS',
    marketState:                'REGULAR',
  },
  ORCL: {
    symbol:                     'ORCL',
    shortName:                  'Oracle Corporation',
    longName:                   'Oracle Corporation',
    regularMarketPrice:         192.44,
    regularMarketChange:        3.12,
    regularMarketChangePercent: 1.65,
    regularMarketVolume:        7_210_000,
    regularMarketOpen:          189.80,
    regularMarketDayHigh:       193.10,
    regularMarketDayLow:        189.25,
    regularMarketPreviousClose: 189.32,
    fiftyTwoWeekHigh:           198.75,
    fiftyTwoWeekLow:            112.60,
    fiftyDayAverage:            185.44,
    twoHundredDayAverage:       162.88,
    marketCap:                  527_000_000_000,
    currency:                   'USD',
    exchange:                   'NYQ',
    marketState:                'REGULAR',
  },
  SAP: {
    symbol:                     'SAP',
    shortName:                  'SAP SE',
    longName:                   'SAP SE',
    regularMarketPrice:         238.90,
    regularMarketChange:        0.75,
    regularMarketChangePercent: 0.31,
    regularMarketVolume:        1_430_000,
    regularMarketOpen:          238.20,
    regularMarketDayHigh:       239.50,
    regularMarketDayLow:        237.80,
    regularMarketPreviousClose: 238.15,
    fiftyTwoWeekHigh:           252.00,
    fiftyTwoWeekLow:            173.45,
    fiftyDayAverage:            241.60,
    twoHundredDayAverage:       218.72,
    marketCap:                  285_000_000_000,
    currency:                   'USD',
    exchange:                   'NYQ',
    marketState:                'REGULAR',
  },
  CRM: {
    symbol:                     'CRM',
    shortName:                  'Salesforce, Inc.',
    longName:                   'Salesforce, Inc.',
    regularMarketPrice:         327.15,
    regularMarketChange:        -4.20,
    regularMarketChangePercent: -1.27,
    regularMarketVolume:        5_670_000,
    regularMarketOpen:          331.00,
    regularMarketDayHigh:       332.40,
    regularMarketDayLow:        326.80,
    regularMarketPreviousClose: 331.35,
    fiftyTwoWeekHigh:           369.00,
    fiftyTwoWeekLow:            212.50,
    fiftyDayAverage:            335.44,
    twoHundredDayAverage:       298.10,
    marketCap:                  318_000_000_000,
    currency:                   'USD',
    exchange:                   'NYQ',
    marketState:                'REGULAR',
  },
};

// ---------------------------------------------------------------------------
// Chart data generators
// ---------------------------------------------------------------------------

/** Starting prices used as the base for synthetic series generation. */
const BASE_PRICES: Record<string, number> = {
  IBM:  205.00,
  MSFT: 410.00,
  ORCL: 182.00,
  SAP:  232.00,
  CRM:  320.00,
};

/**
 * Generates a plausible walk of close prices.
 * @param base   starting price
 * @param steps  number of data points
 * @param drift  per-step mean drift (e.g. 0.001 = +0.1% per step)
 * @param noise  per-step random noise magnitude
 * @param seed   deterministic seed so the same call always returns identical data
 */
function generateWalk(
  base: number,
  steps: number,
  drift: number,
  noise: number,
  seed: number,
): number[] {
  // Simple LCG pseudo-random number generator for determinism
  let s = seed;
  const lcg = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff; // [0, 1)
  };

  const prices: number[] = [base];
  for (let i = 1; i < steps; i++) {
    const r = (lcg() - 0.5) * 2; // [-1, 1]
    const change = prices[i - 1] * (drift + noise * r);
    prices.push(Math.max(1, prices[i - 1] + change));
  }
  return prices;
}

/**
 * Returns the base timestamp (ms) for each time window.
 * Uses a fixed reference date so fixtures are always consistent.
 */
const REF_DATE = new Date('2026-12-15T16:00:00Z').getTime();

function buildSeries(symbol: string, window: TimeWindow): ChartSeries {
  const base = BASE_PRICES[symbol] ?? 100;
  const symbolSeed = symbol.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);

  let steps: number;
  let stepMs: number;
  let drift: number;

  if (window === 'day') {
    steps   = 78;                    // ~6.5 trading hours × 12 (5-min bars)
    stepMs  = 5 * 60 * 1000;
    drift   = 0.0001;
  } else if (window === '7d') {
    steps   = 7 * 7;                 // 7 days × ~7 hourly bars per day
    stepMs  = 60 * 60 * 1000;
    drift   = 0.0003;
  } else {
    steps   = 63;                    // ~63 trading days in a quarter
    stepMs  = 24 * 60 * 60 * 1000;
    drift   = 0.0005;
  }

  const startTs = REF_DATE - steps * stepMs;
  const prices = generateWalk(base, steps, drift, 0.008, symbolSeed + window.length);

  const data = prices.map((close, i) => ({
    timestamp: startTs + i * stepMs,
    close:  parseFloat(close.toFixed(2)),
    open:   null,
    high:   null,
    low:    null,
    volume: null,
  }));

  const first = data[0]?.close ?? 0;
  const last  = data[data.length - 1]?.close ?? 0;
  const changeFromStart =
    data.length >= 2 && first !== 0
      ? parseFloat((((last - first) / first) * 100).toFixed(4))
      : null;

  return { symbol, data, changeFromStart };
}

// Pre-build all chart series so they are created once and reused on every call.
const MOCK_CHART_CACHE = new Map<string, ChartSeries>();

/**
 * Returns the mock chart series for a known symbol.
 * Throws an error carrying `status: 404` for symbols not in MOCK_QUOTES,
 * mirroring the proxy's "Symbol not found" response. Called from the async
 * `fetchChartData`, so callers observe it as a rejected promise.
 */
export function getMockChartSeries(symbol: string, window: TimeWindow): ChartSeries {
  if (!Object.prototype.hasOwnProperty.call(MOCK_QUOTES, symbol)) {
    throw Object.assign(new Error(`Mock: symbol not found: ${symbol}`), { status: 404 });
  }
  const key = `${symbol}:${window}`;
  if (!MOCK_CHART_CACHE.has(key)) {
    MOCK_CHART_CACHE.set(key, buildSeries(symbol, window));
  }
  return MOCK_CHART_CACHE.get(key)!;
}

// ---------------------------------------------------------------------------
// Default competitors for mock mode
// ---------------------------------------------------------------------------

export const MOCK_DEFAULT_COMPETITORS = ['MSFT', 'ORCL', 'SAP', 'CRM'] as const;
