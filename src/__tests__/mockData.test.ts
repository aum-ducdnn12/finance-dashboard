import { describe, it, expect } from 'vitest';
import { MOCK_QUOTES, getMockChartSeries, MOCK_DEFAULT_COMPETITORS } from '@/services/mockData';

describe('MOCK_QUOTES', () => {
  const expectedSymbols = ['IBM', 'MSFT', 'ORCL', 'SAP', 'CRM'];

  it('contains all required symbols', () => {
    expectedSymbols.forEach((sym) => {
      expect(MOCK_QUOTES).toHaveProperty(sym);
    });
  });

  it('every quote has required numeric fields', () => {
    expectedSymbols.forEach((sym) => {
      const q = MOCK_QUOTES[sym];
      expect(typeof q.regularMarketPrice).toBe('number');
      expect(q.regularMarketPrice).toBeGreaterThan(0);
      expect(typeof q.regularMarketChangePercent).toBe('number');
    });
  });

  it('IBM is always REGULAR market state in mock', () => {
    expect(MOCK_QUOTES['IBM'].marketState).toBe('REGULAR');
  });
});

describe('getMockChartSeries', () => {
  const windows = ['day', '7d', 'quarter'] as const;

  windows.forEach((window) => {
    it(`returns a non-empty series for IBM in ${window} window`, () => {
      const series = getMockChartSeries('IBM', window);
      expect(series.symbol).toBe('IBM');
      expect(series.data.length).toBeGreaterThan(0);
    });

    it(`returns deterministic data for the same symbol+window (${window})`, () => {
      const a = getMockChartSeries('MSFT', window);
      const b = getMockChartSeries('MSFT', window);
      expect(a.data[0].timestamp).toBe(b.data[0].timestamp);
      expect(a.data[0].close).toBe(b.data[0].close);
    });
  });

  it('returns different series for different symbols', () => {
    const ibm  = getMockChartSeries('IBM',  'day');
    const msft = getMockChartSeries('MSFT', 'day');
    expect(ibm.data[0].close).not.toBe(msft.data[0].close);
  });

  it('throws an error carrying status 404 for an unknown symbol', () => {
    expect(() => getMockChartSeries('NOPE', 'day')).toThrow(/symbol not found/i);
    try {
      getMockChartSeries('NOPE', 'day');
    } catch (err) {
      expect((err as { status?: number }).status).toBe(404);
    }
  });

  it('does not treat Object.prototype keys as known symbols', () => {
    expect(() => getMockChartSeries('constructor', 'day')).toThrow();
  });

  it('every data point has a positive close price', () => {
    const series = getMockChartSeries('ORCL', 'quarter');
    series.data.forEach((pt) => {
      expect(pt.close).toBeGreaterThan(0);
      expect(pt.timestamp).toBeGreaterThan(0);
    });
  });
});

describe('MOCK_DEFAULT_COMPETITORS', () => {
  it('contains exactly MSFT, ORCL, SAP, CRM', () => {
    expect(MOCK_DEFAULT_COMPETITORS).toEqual(['MSFT', 'ORCL', 'SAP', 'CRM']);
  });
});
