import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/services/**', 'src/utils/**', 'src/hooks/**', 'src/components/**'],
      exclude: [
        'node_modules/**',
        'src/__tests__/**',
        'src/components/charts/**',
        'src/components/layout/**',
        'src/components/dashboard/DashboardPage.tsx',
        'src/components/dashboard/TickerSelector.tsx',
        'src/services/quotes.ts',
        'src/main.tsx',
        'src/vite-env.d.ts',
      ],
      thresholds: {
        lines: 70,
        functions: 70,
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
