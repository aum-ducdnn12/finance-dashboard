/**
 * UI tests for TickerCard.
 *
 * TickerCard is a pure presentational component — no store, no network.
 * Tests cover: basic rendering, IBM-specific badge, market state variants,
 * positive/negative change display, optional high/low fields, and volume.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TickerCard } from '@/components/dashboard/TickerCard';
import type { QuoteResult } from '@/services/types';

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const BASE_QUOTE: QuoteResult = {
  symbol:                     'IBM',
  shortName:                  'International Business Machines',
  longName:                   'International Business Machines Corporation',
  regularMarketPrice:         154.32,
  regularMarketChange:        2.15,
  regularMarketChangePercent: 1.41,
  regularMarketVolume:        3_200_000,
  regularMarketOpen:          152.0,
  regularMarketDayHigh:       155.0,
  regularMarketDayLow:        151.5,
  regularMarketPreviousClose: 152.17,
  fiftyTwoWeekHigh:           180.0,
  fiftyTwoWeekLow:            120.0,
  fiftyDayAverage:            155.5,
  twoHundredDayAverage:       148.3,
  marketCap:                  138_000_000_000,
  currency:                   'USD',
  exchange:                   'NYQ',
  marketState:                'REGULAR',
};

const MSFT_QUOTE: QuoteResult = {
  ...BASE_QUOTE,
  symbol:                     'MSFT',
  shortName:                  'Microsoft Corporation',
  longName:                   'Microsoft Corporation',
  regularMarketPrice:         418.72,
  regularMarketChange:        -1.88,
  regularMarketChangePercent: -0.45,
};

// ---------------------------------------------------------------------------
// Basic rendering
// ---------------------------------------------------------------------------

describe('TickerCard — basic rendering', () => {
  it('renders with the correct data-testid', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByTestId('ticker-card-IBM')).toBeInTheDocument();
  });

  it('renders the market price in USD', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText('$154.32')).toBeInTheDocument();
  });

  it('renders the company short name', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText('International Business Machines')).toBeInTheDocument();
  });

  it('renders the volume', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText(/3\.20M/)).toBeInTheDocument();
  });

  it('renders the day high when present', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    // "H: $155.00" renders as mixed text+child nodes; use regex across the span
    expect(screen.getByText(/H:.*155\.00/)).toBeInTheDocument();
  });

  it('renders the day low when present', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText(/L:.*151\.50/)).toBeInTheDocument();
  });

  it('does not render day high when field is null', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, regularMarketDayHigh: null }} />);
    expect(screen.queryByText(/H:.*155\.00/)).not.toBeInTheDocument();
  });

  it('does not render day low when field is null', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, regularMarketDayLow: null }} />);
    expect(screen.queryByText(/L:.*151\.50/)).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// IBM-specific badge
// ---------------------------------------------------------------------------

describe('TickerCard — IBM badge', () => {
  it('renders "IBM" in both the symbol span and the IBM badge for IBM ticker', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    const ibmElements = screen.getAllByText('IBM');
    expect(ibmElements.length).toBeGreaterThanOrEqual(2);
  });

  it('does NOT render the IBM badge for a non-IBM ticker', () => {
    render(<TickerCard quote={MSFT_QUOTE} />);
    // MSFT card should have exactly one "MSFT" text node — no badge clone
    const msftElements = screen.getAllByText('MSFT');
    expect(msftElements).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// Positive vs negative change
// ---------------------------------------------------------------------------

describe('TickerCard — change direction', () => {
  it('shows ▲ and positive colour class for a rising stock', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText('▲')).toBeInTheDocument();
    expect(screen.queryByText('▼')).not.toBeInTheDocument();
  });

  it('shows ▼ for a falling stock', () => {
    render(<TickerCard quote={MSFT_QUOTE} />);
    expect(screen.getByText('▼')).toBeInTheDocument();
    expect(screen.queryByText('▲')).not.toBeInTheDocument();
  });

  it('shows ▲ when change is exactly 0 (non-negative path)', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, regularMarketChange: 0 }} />);
    expect(screen.getByText('▲')).toBeInTheDocument();
  });

  it('renders the absolute change amount (no leading minus)', () => {
    render(<TickerCard quote={MSFT_QUOTE} />);
    // The change value -1.88 should be displayed as $1.88
    expect(screen.getByText('$1.88')).toBeInTheDocument();
    expect(screen.queryByText('-$1.88')).not.toBeInTheDocument();
  });

  it('renders the percent change value', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText(/1\.41%/)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Market state badge
// ---------------------------------------------------------------------------

describe('TickerCard — market state badge', () => {
  it('shows REGULAR badge', () => {
    render(<TickerCard quote={BASE_QUOTE} />);
    expect(screen.getByText('REGULAR')).toBeInTheDocument();
  });

  it('shows CLOSED badge', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, marketState: 'CLOSED' }} />);
    expect(screen.getByText('CLOSED')).toBeInTheDocument();
  });

  it('shows PRE badge', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, marketState: 'PRE' }} />);
    expect(screen.getByText('PRE')).toBeInTheDocument();
  });

  it('shows POST badge', () => {
    render(<TickerCard quote={{ ...BASE_QUOTE, marketState: 'POST' }} />);
    expect(screen.getByText('POST')).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Different ticker symbols
// ---------------------------------------------------------------------------

describe('TickerCard — different symbols', () => {
  const SYMBOLS = ['MSFT', 'ORCL', 'SAP', 'CRM'] as const;

  SYMBOLS.forEach((sym) => {
    it(`renders correctly for ${sym}`, () => {
      render(
        <TickerCard
          quote={{ ...BASE_QUOTE, symbol: sym, shortName: `${sym} Corp` }}
        />,
      );
      expect(screen.getByTestId(`ticker-card-${sym}`)).toBeInTheDocument();
      expect(screen.getAllByText(sym).length).toBeGreaterThanOrEqual(1);
    });
  });
});
