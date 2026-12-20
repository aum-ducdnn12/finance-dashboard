import { create } from 'zustand';
import type { TimeWindow } from '@/services/types';

interface WindowState {
  activeWindow: TimeWindow;
  setActiveWindow: (window: TimeWindow) => void;
}

export const useWindowStore = create<WindowState>()((set) => ({
  activeWindow: 'day',
  setActiveWindow: (window) => set({ activeWindow: window }),
}));
