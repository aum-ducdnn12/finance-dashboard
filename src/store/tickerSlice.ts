import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MOCK_DEFAULT_COMPETITORS } from '@/services/mockData';

/** IBM is always present and cannot be removed. */
export const IBM_SYMBOL = 'IBM';
export const MAX_COMPETITORS = 4;

/**
 * When VITE_USE_MOCK=true the store starts with the four default competitors
 * pre-loaded so the dashboard shows a fully-populated view on first load.
 * In live mode the initial list is empty (user starts fresh or restores from
 * localStorage via the persist middleware).
 */
const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const INITIAL_COMPETITORS: string[] = IS_MOCK ? [...MOCK_DEFAULT_COMPETITORS] : [];

interface TickerState {
  /** Competitor symbols added by the user (IBM is always implicitly included). */
  competitors: string[];
  /** All tracked symbols: IBM first, then competitors in insertion order. */
  allSymbols: () => string[];
  addCompetitor: (symbol: string) => void;
  removeCompetitor: (symbol: string) => void;
}

export const useTickerStore = create<TickerState>()(
  persist(
    (set, get) => ({
      competitors: INITIAL_COMPETITORS,

      allSymbols: () => [IBM_SYMBOL, ...get().competitors],

      addCompetitor: (symbol) => {
        const upper = symbol.toUpperCase();
        if (upper === IBM_SYMBOL) return;
        const { competitors } = get();
        if (competitors.includes(upper)) return;
        if (competitors.length >= MAX_COMPETITORS) return;
        set({ competitors: [...competitors, upper] });
      },

      removeCompetitor: (symbol) => {
        const upper = symbol.toUpperCase();
        set((state) => ({
          competitors: state.competitors.filter((s) => s !== upper),
        }));
      },
    }),
    {
      name: 'finance-dashboard-tickers', // localStorage key
      partialize: (state) => ({ competitors: state.competitors }),
    },
  ),
);
