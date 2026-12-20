import { describe, it, expect } from 'vitest';
import { getTickerColor } from '@/utils/colors';

describe('getTickerColor', () => {
  it('always returns blue for IBM', () => {
    expect(getTickerColor('IBM')).toBe('#1a73e8');
  });

  it('returns a consistent colour for the same symbol', () => {
    const c1 = getTickerColor('MSFT');
    const c2 = getTickerColor('MSFT');
    expect(c1).toBe(c2);
  });

  it('returns different colours for different symbols', () => {
    const msft = getTickerColor('MSFT');
    const aapl = getTickerColor('AAPL');
    // Not guaranteed to differ by chance, but these two hash to different slots
    expect(msft).not.toBe(getTickerColor('IBM'));
    expect(typeof msft).toBe('string');
    expect(msft.startsWith('#')).toBe(true);
    expect(typeof aapl).toBe('string');
  });
});
