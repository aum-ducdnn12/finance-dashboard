import type { TimeWindow } from '@/services/types';

// ---------------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------------

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
  return usdFormatter.format(value);
}

// ---------------------------------------------------------------------------
// Percent
// ---------------------------------------------------------------------------

const pctFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a number as a percentage.
 * Accepts either a decimal fraction (0.054) or a whole-number percent (5.4).
 * Values above 1 are treated as already-percentage (e.g. from Yahoo Finance).
 */
export function formatPercent(value: number): string {
  const fraction = Math.abs(value) > 1 ? value / 100 : value;
  return pctFormatter.format(fraction);
}

// ---------------------------------------------------------------------------
// Volume
// ---------------------------------------------------------------------------

export function formatVolume(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000)     return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000)         return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString('en-US');
}

// ---------------------------------------------------------------------------
// Dates for chart x-axis labels
// ---------------------------------------------------------------------------

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const dayFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});

const dayTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  hour12: false,
});

export function formatChartDate(timestamp: number, window: TimeWindow): string {
  const date = new Date(timestamp);
  if (window === 'day')     return timeFormatter.format(date);
  if (window === '7d')      return dayTimeFormatter.format(date);
  return dayFormatter.format(date);
}
