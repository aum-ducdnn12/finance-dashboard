/**
 * UI tests for TimeWindowTabs.
 *
 * TimeWindowTabs reads from and writes to the Zustand windowSlice, so we
 * reset the store before each test to guarantee isolation.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimeWindowTabs } from '@/components/dashboard/TimeWindowTabs';
import { useWindowStore } from '@/store/windowSlice';

beforeEach(() => {
  useWindowStore.setState({ activeWindow: 'day' });
});

describe('TimeWindowTabs — rendering', () => {
  it('renders all three tab buttons', () => {
    render(<TimeWindowTabs />);
    expect(screen.getByRole('tab', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Last 7 Days' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Last Quarter' })).toBeInTheDocument();
  });

  it('renders a tablist container with accessible label', () => {
    render(<TimeWindowTabs />);
    expect(screen.getByRole('tablist', { name: 'Time window' })).toBeInTheDocument();
  });

  it('"Today" tab is selected by default', () => {
    render(<TimeWindowTabs />);
    const todayTab = screen.getByRole('tab', { name: 'Today' });
    expect(todayTab).toHaveAttribute('aria-selected', 'true');
  });

  it('"Last 7 Days" and "Last Quarter" are not selected by default', () => {
    render(<TimeWindowTabs />);
    expect(screen.getByRole('tab', { name: 'Last 7 Days' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(screen.getByRole('tab', { name: 'Last Quarter' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('renders with "Last 7 Days" pre-selected when store is set to 7d', () => {
    useWindowStore.setState({ activeWindow: '7d' });
    render(<TimeWindowTabs />);
    expect(screen.getByRole('tab', { name: 'Last 7 Days' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Today' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });
});

describe('TimeWindowTabs — interaction', () => {
  it('clicking "Last 7 Days" updates aria-selected', async () => {
    const user = userEvent.setup();
    render(<TimeWindowTabs />);

    await user.click(screen.getByRole('tab', { name: 'Last 7 Days' }));

    expect(screen.getByRole('tab', { name: 'Last 7 Days' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Today' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('clicking "Last Quarter" updates the Zustand store', async () => {
    const user = userEvent.setup();
    render(<TimeWindowTabs />);

    await user.click(screen.getByRole('tab', { name: 'Last Quarter' }));

    expect(useWindowStore.getState().activeWindow).toBe('quarter');
  });

  it('clicking the already-active tab keeps it selected', async () => {
    const user = userEvent.setup();
    render(<TimeWindowTabs />);

    // "Today" is already active; click it again
    await user.click(screen.getByRole('tab', { name: 'Today' }));

    expect(screen.getByRole('tab', { name: 'Today' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(useWindowStore.getState().activeWindow).toBe('day');
  });

  it('tab switching is reversible', async () => {
    const user = userEvent.setup();
    render(<TimeWindowTabs />);

    await user.click(screen.getByRole('tab', { name: 'Last Quarter' }));
    expect(useWindowStore.getState().activeWindow).toBe('quarter');

    await user.click(screen.getByRole('tab', { name: 'Today' }));
    expect(useWindowStore.getState().activeWindow).toBe('day');
  });
});
