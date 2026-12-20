/**
 * Stable ticker → colour mapping.
 * IBM is always blue. Competitors are assigned from a consistent palette
 * derived from the ticker string so the same symbol gets the same colour
 * across all chart types and time windows.
 */

const IBM_COLOR = '#1a73e8';

const PALETTE = [
  '#e53935', // red
  '#8e24aa', // purple
  '#00897b', // teal
  '#f4511e', // deep orange
  '#6d4c41', // brown
  '#1e88e5', // light blue
  '#43a047', // green
  '#fb8c00', // orange
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0; // unsigned 32-bit
  }
  return hash;
}

/**
 * Returns a hex colour string for the given ticker symbol.
 * IBM always returns blue. All other symbols are assigned deterministically
 * from the palette so the colour never changes between renders or sessions.
 */
export function getTickerColor(symbol: string): string {
  if (symbol === 'IBM') return IBM_COLOR;
  const idx = hashString(symbol) % PALETTE.length;
  return PALETTE[idx];
}
