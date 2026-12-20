import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTickerStore, IBM_SYMBOL, MAX_COMPETITORS } from '@/store/tickerSlice';

// Reset store state between tests
beforeEach(() => {
  useTickerStore.setState({ competitors: [] });
});

describe('useTickerStore', () => {
  it('always includes IBM in allSymbols', () => {
    const { result } = renderHook(() => useTickerStore());
    expect(result.current.allSymbols()).toContain(IBM_SYMBOL);
  });

  it('adds a competitor', () => {
    const { result } = renderHook(() => useTickerStore());
    act(() => { result.current.addCompetitor('MSFT'); });
    expect(result.current.competitors).toContain('MSFT');
  });

  it('normalises ticker to uppercase', () => {
    const { result } = renderHook(() => useTickerStore());
    act(() => { result.current.addCompetitor('msft'); });
    expect(result.current.competitors).toContain('MSFT');
  });

  it('does not add IBM as a competitor', () => {
    const { result } = renderHook(() => useTickerStore());
    act(() => { result.current.addCompetitor('IBM'); });
    expect(result.current.competitors).toHaveLength(0);
  });

  it('does not add duplicates', () => {
    const { result } = renderHook(() => useTickerStore());
    act(() => { result.current.addCompetitor('MSFT'); });
    act(() => { result.current.addCompetitor('MSFT'); });
    expect(result.current.competitors).toHaveLength(1);
  });

  it(`enforces the ${MAX_COMPETITORS}-competitor limit`, () => {
    const { result } = renderHook(() => useTickerStore());
    ['MSFT', 'AAPL', 'GOOGL', 'AMZN'].forEach((s) =>
      act(() => { result.current.addCompetitor(s); }),
    );
    act(() => { result.current.addCompetitor('TSLA'); }); // 5th — should be rejected
    expect(result.current.competitors).toHaveLength(MAX_COMPETITORS);
  });

  it('removes a competitor', () => {
    const { result } = renderHook(() => useTickerStore());
    act(() => { result.current.addCompetitor('MSFT'); });
    act(() => { result.current.removeCompetitor('MSFT'); });
    expect(result.current.competitors).not.toContain('MSFT');
  });
});
