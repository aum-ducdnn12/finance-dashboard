import { describe, it, expect, beforeEach } from 'vitest';
import { useSelectedCompanyStore } from '@/store/selectedCompanySlice';
import { useTickerStore, IBM_SYMBOL } from '@/store/tickerSlice';

beforeEach(() => {
  useSelectedCompanyStore.setState({ selectedSymbol: null });
  useTickerStore.setState({ competitors: ['MSFT', 'ORCL'] });
});

describe('useSelectedCompanyStore', () => {
  it('starts with no selection', () => {
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBeNull();
  });

  it('selects a company', () => {
    useSelectedCompanyStore.getState().selectCompany('NVDA');
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBe('NVDA');
  });

  it('normalises to uppercase and trims whitespace', () => {
    useSelectedCompanyStore.getState().selectCompany('  nvda ');
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBe('NVDA');
  });

  it('ignores blank input and keeps the previous selection', () => {
    const { selectCompany } = useSelectedCompanyStore.getState();
    selectCompany('NVDA');
    selectCompany('   ');
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBe('NVDA');
  });

  it('replaces the previous selection', () => {
    const { selectCompany } = useSelectedCompanyStore.getState();
    selectCompany('NVDA');
    selectCompany('AMD');
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBe('AMD');
  });

  it('clears the selection', () => {
    const { selectCompany, clearSelection } = useSelectedCompanyStore.getState();
    selectCompany('NVDA');
    clearSelection();
    expect(useSelectedCompanyStore.getState().selectedSymbol).toBeNull();
  });
});

// Regression guard: the selected company must never leak into the tracked set.
describe('selected company does not affect the tracked-ticker store', () => {
  it('leaves allSymbols() unchanged after selecting a company', () => {
    const before = useTickerStore.getState().allSymbols();
    useSelectedCompanyStore.getState().selectCompany('NVDA');
    expect(useTickerStore.getState().allSymbols()).toEqual(before);
    expect(before).toEqual([IBM_SYMBOL, 'MSFT', 'ORCL']);
  });

  it('leaves competitors unchanged after selecting and clearing', () => {
    const { selectCompany, clearSelection } = useSelectedCompanyStore.getState();
    selectCompany('NVDA');
    clearSelection();
    expect(useTickerStore.getState().competitors).toEqual(['MSFT', 'ORCL']);
  });

  it('is not persisted to localStorage', () => {
    useSelectedCompanyStore.getState().selectCompany('NVDA');
    const stored = Object.keys(localStorage).map((k) => localStorage.getItem(k) ?? '');
    expect(stored.some((v) => v.includes('NVDA'))).toBe(false);
  });
});
