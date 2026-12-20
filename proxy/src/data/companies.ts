/**
 * Company registry — the single source of truth for every symbol the
 * dashboard can track.
 *
 * Adding a new company:
 *   1. Append an entry to TRACKED_COMPANIES.
 *   2. Add matching mock fixtures in src/services/mockData.ts (client).
 *   That's it — no other files need to change.
 */

export interface CompanyMeta {
  /** Yahoo Finance ticker symbol (always uppercase). */
  symbol: string;
  /** Display name used in the UI. */
  displayName: string;
  /** GICS sector label for grouping / filtering. */
  sector: string;
  /** ISO 4217 currency code the price is quoted in. */
  currency: string;
  /** Country of primary listing. */
  country: string;
}

/**
 * IBM is always the anchor.  Competitors follow in order.
 * This list drives the /api/quotes batch endpoint and the mock fixtures.
 */
export const TRACKED_COMPANIES: CompanyMeta[] = [
  {
    symbol:      'IBM',
    displayName: 'International Business Machines',
    sector:      'Information Technology',
    currency:    'USD',
    country:     'US',
  },
  {
    symbol:      'MSFT',
    displayName: 'Microsoft Corporation',
    sector:      'Information Technology',
    currency:    'USD',
    country:     'US',
  },
  {
    symbol:      'ORCL',
    displayName: 'Oracle Corporation',
    sector:      'Information Technology',
    currency:    'USD',
    country:     'US',
  },
  {
    symbol:      'SAP',
    displayName: 'SAP SE',
    sector:      'Information Technology',
    currency:    'USD',  // NYSE-listed ADR priced in USD
    country:     'DE',
  },
  {
    symbol:      'CRM',
    displayName: 'Salesforce, Inc.',
    sector:      'Information Technology',
    currency:    'USD',
    country:     'US',
  },
];

/** Look up metadata for any registered symbol (O(1)). */
export const COMPANY_MAP: Readonly<Record<string, CompanyMeta>> = Object.fromEntries(
  TRACKED_COMPANIES.map((c) => [c.symbol, c]),
);

/** All tracked symbols in canonical order: IBM first, then competitors. */
export const TRACKED_SYMBOLS: readonly string[] = TRACKED_COMPANIES.map((c) => c.symbol);
