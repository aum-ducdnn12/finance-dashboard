/**
 * UI tests for TickerGrid.
 *
 * TickerGrid is a pure presentational component: it receives quotes + isLoading
 * and renders either a spinner, an empty-state message, or a grid of TickerCards.
 * No store or network interaction required.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TickerGrid } from '@/components/dashboard/TickerGrid';
import type { QuoteResult } from '@/services/types';

// ---------------------------------------------------------------------------
// Minimal fixture — just enough fields for TickerCard to render without errors
// ---------------------------------------------------------------------------

function makeQuote(overrides: Partial<QuoteResult> & { symbol: string }): QuoteResult {
  return {
    symbol:                     overrides.symbol,
    shortName:                  overrides.shortName  ?? `${overrides.symbol} Corp`,
    longName:                   overrides.longName   ?? null,
    regularMarketPrice:         overrides.regularMarketPrice         ?? 100.00,
    regularMarketChange:        overrides.regularMarketChange        ?? 0.5,
    regularMarketChangePercent: overrides.regularMarketChangePercent ?? 0.5,
    regularMarketVolume:        overrides.regularMarketVolume        ?? 1_000_000,
    regularMarketOpen:          overrides.regularMarketOpen          ?? 99.50,
    regularMarketDayHigh:       overrides.regularMarketDayHigh       ?? 101.00,
    regularMarketDayLow:        overrides.regularMarketDayLow        ?? 98.00,
    regularMarketPreviousClose: overrides.regularMarketPreviousClose ?? 99.50,
    fiftyTwoWeekHigh:           overrides.fiftyTwoWeekHigh           ?? 120.00,
    fiftyTwoWeekLow:            overrides.fiftyTwoWeekLow            ?? 80.00,
    fiftyDayAverage:            overrides.fiftyDayAverage            ?? 100.00,
    twoHundredDayAverage:       overrides.twoHundredDayAverage       ?? 95.00,
    marketCap:                  overrides.marketCap                  ?? 10_000_000_000,
    currency:                   overrides.currency                   ?? 'USD',
    exchange:                   overrides.exchange                   ?? 'NYQ',
    marketState:                overrides.marketState                ?? 'REGULAR',
  };
}

const IBM_QUOTE  = makeQuote({ symbol: 'IBM',  shortName: 'International Business Machines' });
const MSFT_QUOTE = makeQuote({ symbol: 'MSFT', shortName: 'Microsoft Corporation' });
const ORCL_QUOTE = makeQuote({ symbol: 'ORCL', shortName: 'Oracle Corporation' });

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

describe('TickerGrid — loading state', () => {
  it('shows a loading spinner when isLoading=true and no quotes', () => {
    render(<TickerGrid quotes={[]} isLoading={true} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/loading quotes/i)).toBeInTheDocument();
  });

  it('does not show loading text when isLoading=false and no quotes', () => {
    render(<TickerGrid quotes={[]} isLoading={false} />);
    expect(screen.queryByText(/loading quotes/i)).not.toBeInTheDocument();
  });

  it('renders cards (not spinner) when quotes are available even if isLoading=true', () => {
    // isLoading && quotes.length === 0 is the only spinner condition
    render(<TickerGrid quotes={[IBM_QUOTE]} isLoading={true} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByTestId('ticker-card-IBM')).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

describe('TickerGrid — empty state', () => {
  it('shows an empty-state message when quotes=[] and not loading', () => {
    render(<TickerGrid quotes={[]} isLoading={false} />);
    expect(
      screen.getByText(/no data available/i),
    ).toBeInTheDocument();
  });

  it('the empty-state message mentions adding a competitor', () => {
    render(<TickerGrid quotes={[]} isLoading={false} />);
    expect(screen.getByText(/add a competitor/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Populated state
// ---------------------------------------------------------------------------

describe('TickerGrid — populated state', () => {
  it('renders one card per quote', () => {
    render(<TickerGrid quotes={[IBM_QUOTE, MSFT_QUOTE, ORCL_QUOTE]} isLoading={false} />);
    expect(screen.getByTestId('ticker-card-IBM')).toBeInTheDocument();
    expect(screen.getByTestId('ticker-card-MSFT')).toBeInTheDocument();
    expect(screen.getByTestId('ticker-card-ORCL')).toBeInTheDocument();
  });

  it('renders exactly N cards for N quotes', () => {
    const { container } = render(
      <TickerGrid quotes={[IBM_QUOTE, MSFT_QUOTE]} isLoading={false} />,
    );
    const articles = container.querySelectorAll('article');
    expect(articles).toHaveLength(2);
  });

  it('shows each symbol text at least once', () => {
    render(<TickerGrid quotes={[IBM_QUOTE, MSFT_QUOTE]} isLoading={false} />);
    expect(screen.getAllByText('IBM').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('MSFT').length).toBeGreaterThanOrEqual(1);
  });

  it('renders the company short name for each quote', () => {
    render(<TickerGrid quotes={[IBM_QUOTE, MSFT_QUOTE]} isLoading={false} />);
    expect(screen.getByText('International Business Machines')).toBeInTheDocument();
    expect(screen.getByText('Microsoft Corporation')).toBeInTheDocument();
  });

  it('single quote renders without error', () => {
    render(<TickerGrid quotes={[IBM_QUOTE]} isLoading={false} />);
    expect(screen.getByTestId('ticker-card-IBM')).toBeInTheDocument();
  });

  it('does not show loading text when quotes are present', () => {
    render(<TickerGrid quotes={[IBM_QUOTE]} isLoading={false} />);
    expect(screen.queryByText(/loading quotes/i)).not.toBeInTheDocument();
  });

  it('does not show empty-state text when quotes are present', () => {
    render(<TickerGrid quotes={[IBM_QUOTE]} isLoading={false} />);
    expect(screen.queryByText(/no data available/i)).not.toBeInTheDocument();
  });
});
