import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPercent, formatVolume, formatChartDate } from '@/utils/formatters';

// ---------------------------------------------------------------------------
// formatCurrency
// ---------------------------------------------------------------------------

describe('formatCurrency', () => {
  it('formats a positive dollar value', () => {
    expect(formatCurrency(154.32)).toBe('$154.32');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('formats a negative value', () => {
    // Negative currency should include the minus sign
    const result = formatCurrency(-12.5);
    expect(result).toContain('12.50');
    expect(result).toMatch(/-|\u2212/); // hyphen-minus or unicode minus
  });

  it('formats a large value with thousand separators', () => {
    const result = formatCurrency(1_234_567.89);
    expect(result).toContain('1,234,567.89');
  });

  it('rounds to 2 decimal places', () => {
    expect(formatCurrency(10.999)).toBe('$11.00');
    expect(formatCurrency(10.001)).toBe('$10.00');
  });
});

// ---------------------------------------------------------------------------
// formatPercent
// ---------------------------------------------------------------------------

describe('formatPercent', () => {
  it('formats a whole-number percent — Yahoo Finance style (> 1 → divide by 100)', () => {
    expect(formatPercent(5.4)).toContain('5.40');
  });

  it('formats a decimal fraction (≤ 1 → treated as already fractional)', () => {
    expect(formatPercent(0.054)).toContain('5.40');
  });

  it('formats exactly 0 as 0.00%', () => {
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('formats exactly 1 as 1.00% (boundary — abs(1) is NOT > 1)', () => {
    // abs(1) = 1, which is NOT > 1, so treated as fraction → 100%
    expect(formatPercent(1)).toBe('100.00%');
  });

  it('formats exactly 100 as 100.00% (whole-number path)', () => {
    // abs(100) > 1 → divide by 100 → 1.0 → 100%
    expect(formatPercent(100)).toBe('100.00%');
  });

  it('handles negative percent values', () => {
    const result = formatPercent(-2.5);
    expect(result).toContain('2.50');
  });
});

// ---------------------------------------------------------------------------
// formatVolume
// ---------------------------------------------------------------------------

describe('formatVolume', () => {
  it('formats millions', () => {
    expect(formatVolume(3_500_000)).toBe('3.50M');
  });

  it('formats billions', () => {
    expect(formatVolume(1_200_000_000)).toBe('1.20B');
  });

  it('formats thousands', () => {
    expect(formatVolume(45_200)).toBe('45.2K');
  });

  it('formats exactly 1 billion', () => {
    expect(formatVolume(1_000_000_000)).toBe('1.00B');
  });

  it('formats exactly 1 million', () => {
    expect(formatVolume(1_000_000)).toBe('1.00M');
  });

  it('formats exactly 1 thousand', () => {
    expect(formatVolume(1_000)).toBe('1.0K');
  });

  it('formats small values as plain integers', () => {
    expect(formatVolume(999)).toBe('999');
  });

  it('formats zero', () => {
    expect(formatVolume(0)).toBe('0');
  });
});

// ---------------------------------------------------------------------------
// formatChartDate
// ---------------------------------------------------------------------------

describe('formatChartDate', () => {
  // Use a fixed UTC timestamp so locale time-zone differences don't flap tests.
  // 2026-06-15T14:30:00Z is consistent across any UTC-offset environment.
  const ts = new Date('2026-06-15T14:30:00Z').getTime();

  it('formats time only (HH:MM) for the day window', () => {
    const result = formatChartDate(ts, 'day');
    expect(result).toMatch(/\d{2}:\d{2}/);
  });

  it('formats month+day+hour for the 7d window', () => {
    const result = formatChartDate(ts, '7d');
    // Should include a month abbreviation and an hour digit — exact format is locale-dependent
    expect(result).toMatch(/Jun|Jul/);
    expect(result).toMatch(/\d{1,2}/); // at least one numeric component for the hour
    // 7d formatter includes more characters than the quarter formatter
    expect(result.length).toBeGreaterThan(formatChartDate(ts, 'quarter').length);
  });

  it('formats month+day (no time) for the quarter window', () => {
    const result = formatChartDate(ts, 'quarter');
    expect(result).toMatch(/Jun/);
    // Should NOT include a colon (no time component)
    expect(result).not.toMatch(/\d{2}:\d{2}/);
  });

  it('produces different strings for each window on the same timestamp', () => {
    const day     = formatChartDate(ts, 'day');
    const sevenD  = formatChartDate(ts, '7d');
    const quarter = formatChartDate(ts, 'quarter');
    expect(day).not.toBe(sevenD);
    expect(day).not.toBe(quarter);
    expect(sevenD).not.toBe(quarter);
  });
});
