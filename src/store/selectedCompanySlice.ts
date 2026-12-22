import { create } from 'zustand';

/**
 * The single company the user has chosen for the "Selected Company" comparison
 * chart. Deliberately separate from `tickerSlice`: this symbol never enters
 * `allSymbols()`, so it cannot affect the IBM-vs-competitors dashboards.
 * Not persisted — the selection resets on reload.
 */
interface SelectedCompanyState {
  selectedSymbol: string | null;
  selectCompany: (symbol: string) => void;
  clearSelection: () => void;
}

export const useSelectedCompanyStore = create<SelectedCompanyState>()((set) => ({
  selectedSymbol: null,

  selectCompany: (symbol) => {
    const upper = symbol.trim().toUpperCase();
    if (!upper) return;
    set({ selectedSymbol: upper });
  },

  clearSelection: () => set({ selectedSymbol: null }),
}));
