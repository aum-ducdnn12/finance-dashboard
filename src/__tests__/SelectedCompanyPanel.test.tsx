/**
 * Component tests for SelectedCompanyPanel.
 *
 * The panel is presentational: chart data arrives as props. Only ticker search
 * touches the service layer, so that is mocked, as is the Recharts-based chart.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ComponentProps } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  SelectedCompanyPanel,
  describeSelectionError,
} from '@/components/dashboard/SelectedCompanyPanel';
import { searchTicker } from '@/services/quotes';
import type { ChartSeries } from '@/services/types';

vi.mock('@/services/quotes', () => ({
  searchTicker: vi.fn(),
}));

vi.mock('@/components/charts/ComparisonChart', () => ({
  ComparisonChart: ({ series }: { series: ChartSeries[] }) => (
    <div data-testid="comparison-chart">{series.map((s) => s.symbol).join(',')}</div>
  ),
}));

const mockSearch = vi.mocked(searchTicker);

function makeSeries(symbol: string): ChartSeries {
  return { symbol, changeFromStart: 1, data: [] };
}

function renderPanel(overrides: Partial<ComponentProps<typeof SelectedCompanyPanel>> = {}) {
  const props = {
    selectedSymbol: null,
    series: [],
    isLoading: false,
    error: null,
    window: 'quarter' as const,
    onSelect: vi.fn(),
    onClear: vi.fn(),
    ...overrides,
  };
  render(<SelectedCompanyPanel {...props} />);
  return props;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockSearch.mockResolvedValue([]);
});

describe('SelectedCompanyPanel states', () => {
  it('shows an empty prompt and no chart when nothing is selected', () => {
    renderPanel();
    expect(screen.getByText(/compare its % change against IBM/i)).toBeInTheDocument();
    expect(screen.queryByTestId('comparison-chart')).not.toBeInTheDocument();
  });

  it('shows a loading indicator while the selected company loads', () => {
    renderPanel({ selectedSymbol: 'NVDA', isLoading: true });
    expect(screen.getByText(/loading chart/i)).toBeInTheDocument();
    expect(screen.queryByTestId('comparison-chart')).not.toBeInTheDocument();
  });

  it('renders the chart with the selected company and IBM on success', () => {
    renderPanel({
      selectedSymbol: 'NVDA',
      series: [makeSeries('NVDA'), makeSeries('IBM')],
    });
    expect(screen.getByTestId('comparison-chart')).toHaveTextContent('NVDA,IBM');
    expect(screen.getByText('NVDA')).toBeInTheDocument();
  });

  it('shows a clear "not recognised" message for a 404', () => {
    renderPanel({ selectedSymbol: 'ZZZZ', error: Object.assign(new Error('nf'), { status: 404 }) });
    expect(screen.getByRole('alert')).toHaveTextContent(/"ZZZZ" is not a recognised or supported symbol/);
    expect(screen.queryByTestId('comparison-chart')).not.toBeInTheDocument();
  });

  it('shows a different message for a network/proxy failure', () => {
    renderPanel({ selectedSymbol: 'NVDA', error: Object.assign(new Error('boom'), { status: 0 }) });
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/unable to load data for "NVDA"/i);
    expect(alert).not.toHaveTextContent(/not a recognised/i);
  });

  it('explains that IBM is the baseline when IBM is selected', () => {
    renderPanel({ selectedSymbol: 'IBM', series: [makeSeries('IBM')] });
    expect(screen.getByText(/IBM is already the baseline/i)).toBeInTheDocument();
    expect(screen.getByTestId('comparison-chart')).toHaveTextContent('IBM');
  });
});

describe('SelectedCompanyPanel input', () => {
  it('selects a free-text symbol on submit', () => {
    const { onSelect } = renderPanel();
    fireEvent.change(screen.getByLabelText(/selected company symbol/i), {
      target: { value: ' nvda ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /show chart/i }));
    expect(onSelect).toHaveBeenCalledWith('nvda');
  });

  it('rejects an invalid symbol format without selecting', () => {
    const { onSelect } = renderPanel();
    fireEvent.change(screen.getByLabelText(/selected company symbol/i), {
      target: { value: 'not a symbol!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /show chart/i }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/enter a valid ticker symbol/i);
  });

  it('rejects an empty submit', () => {
    const { onSelect } = renderPanel();
    fireEvent.click(screen.getByRole('button', { name: /show chart/i }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('shows search suggestions and selects one on click', async () => {
    mockSearch.mockResolvedValue([
      { symbol: 'NVDA', shortname: 'NVIDIA Corp', exchange: 'NMS', quoteType: 'EQUITY' },
    ]);
    const { onSelect } = renderPanel();
    fireEvent.change(screen.getByLabelText(/selected company symbol/i), {
      target: { value: 'nv' },
    });
    const option = await screen.findByRole('option', { name: /NVDA/ });
    fireEvent.click(option);
    expect(onSelect).toHaveBeenCalledWith('NVDA');
  });

  it('still allows free-text entry when search fails', async () => {
    mockSearch.mockRejectedValue(new Error('search down'));
    const { onSelect } = renderPanel();
    const input = screen.getByLabelText(/selected company symbol/i);
    fireEvent.change(input, { target: { value: 'AMD' } });
    await waitFor(() => expect(mockSearch).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: /show chart/i }));
    expect(onSelect).toHaveBeenCalledWith('AMD');
  });

  it('calls onClear from the chip remove button', () => {
    const { onClear } = renderPanel({ selectedSymbol: 'NVDA', series: [makeSeries('NVDA')] });
    fireEvent.click(screen.getByRole('button', { name: /clear NVDA/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});

describe('describeSelectionError', () => {
  it('treats 400 and 404 as invalid symbol', () => {
    expect(describeSelectionError('X', { status: 400 })).toMatch(/not a recognised/);
    expect(describeSelectionError('X', { status: 404 })).toMatch(/not a recognised/);
  });

  it('treats other failures as unavailable', () => {
    expect(describeSelectionError('X', { status: 502 })).toMatch(/unable to load data/i);
    expect(describeSelectionError('X', new Error('x'))).toMatch(/unable to load data/i);
  });
});
