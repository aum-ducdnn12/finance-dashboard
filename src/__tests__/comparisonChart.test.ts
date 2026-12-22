import { describe, it, expect } from 'vitest';
import { mergeChangeRows } from '@/components/charts/ComparisonChart';
import type { ChartSeries } from '@/services/types';

function makeSeries(symbol: string, points: [number, number][]): ChartSeries {
  return {
    symbol,
    changeFromStart: null,
    data: points.map(([timestamp, close]) => ({
      timestamp,
      close,
      open: null,
      high: null,
      low: null,
      volume: null,
    })),
  };
}

describe('mergeChangeRows', () => {
  it('returns no rows for empty input', () => {
    expect(mergeChangeRows([])).toEqual([]);
  });

  it('returns no rows when every series is empty', () => {
    expect(mergeChangeRows([makeSeries('NVDA', [])])).toEqual([]);
  });

  it('normalises each series to % change from its own first close', () => {
    const rows = mergeChangeRows([
      makeSeries('NVDA', [[1, 500], [2, 550]]),
      makeSeries('IBM', [[1, 100], [2, 95]]),
    ]);
    expect(rows[0]).toEqual({ timestamp: 1, NVDA: 0, IBM: 0 });
    expect(rows[1].NVDA).toBeCloseTo(10);
    expect(rows[1].IBM).toBeCloseTo(-5);
  });

  it('puts companies at very different price levels on a comparable scale', () => {
    const rows = mergeChangeRows([
      makeSeries('BIG', [[1, 1000], [2, 1010]]),
      makeSeries('SMALL', [[1, 10], [2, 10.1]]),
    ]);
    expect(rows[1].BIG).toBeCloseTo(rows[1].SMALL as number);
  });

  it('builds a sorted union of timestamps and fills gaps with null', () => {
    const rows = mergeChangeRows([
      makeSeries('NVDA', [[1, 100], [3, 110]]),
      makeSeries('IBM', [[2, 50], [3, 55]]),
    ]);
    expect(rows.map((r) => r.timestamp)).toEqual([1, 2, 3]);
    expect(rows[0].IBM).toBeNull();
    expect(rows[1].NVDA).toBeNull();
    expect(rows[2].NVDA).toBeCloseTo(10);
    expect(rows[2].IBM).toBeCloseTo(10);
  });

  it('skips series whose first close is zero rather than dividing by zero', () => {
    const rows = mergeChangeRows([
      makeSeries('BAD', [[1, 0], [2, 5]]),
      makeSeries('IBM', [[1, 100], [2, 110]]),
    ]);
    expect(rows[0]).not.toHaveProperty('BAD');
    expect(rows[1].IBM).toBeCloseTo(10);
  });

  it('supports a single series (IBM selected as the company)', () => {
    const rows = mergeChangeRows([makeSeries('IBM', [[1, 100], [2, 102]])]);
    expect(rows).toHaveLength(2);
    expect(rows[1].IBM).toBeCloseTo(2);
  });
});
