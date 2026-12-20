import { Router } from 'express';
import { yahooFinanceService } from '../services/yahooFinance';
import { TRACKED_SYMBOLS } from '../data/companies';
import { cache } from '../middleware/cache';
import { ProxyError } from '../errors';
import type { BatchQuotesResult, BatchQuoteItem } from '../types';

export const quotesRouter = Router();

// ---------------------------------------------------------------------------
// GET /api/quote/:symbol
// Real-time snapshot for a single ticker.
// ---------------------------------------------------------------------------
quotesRouter.get('/quote/:symbol', async (req, res, next) => {
  const symbol = req.params.symbol.toUpperCase();
  const cacheKey = `quote:${symbol}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const quote = await yahooFinanceService.getQuote(symbol);
    cache.set(cacheKey, quote, 30); // 30 s — matches live-quote stale time on the client
    return res.json(quote);
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/quotes
// Batch snapshot for all tracked symbols.
// Returns every symbol in a single round-trip, with per-symbol error isolation
// (one bad symbol does not fail the entire response).
// ---------------------------------------------------------------------------
quotesRouter.get('/quotes', async (_req, res, next) => {
  const cacheKey = 'quotes:batch';
  const cached = cache.get<BatchQuotesResult>(cacheKey);
  if (cached) return res.json(cached);

  try {
    const settled = await Promise.allSettled(
      TRACKED_SYMBOLS.map((sym) => yahooFinanceService.getQuote(sym)),
    );

    const quotes: BatchQuoteItem[] = settled.map((result, i) => {
      const symbol = TRACKED_SYMBOLS[i];
      if (result.status === 'fulfilled') {
        return { symbol, status: 'ok', data: result.value, error: null };
      }
      const msg = result.reason instanceof Error ? result.reason.message : String(result.reason);
      return { symbol, status: 'error', data: null, error: msg };
    });

    const payload: BatchQuotesResult = { quotes, fetchedAt: new Date().toISOString() };
    // Cache for 30 s — same as individual quotes.
    cache.set(cacheKey, payload, 30);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/chart/:symbol?range=1d|7d|3mo&interval=5m|1h|1d
// Historical close prices for the requested time window.
// ---------------------------------------------------------------------------
quotesRouter.get('/chart/:symbol', async (req, res, next) => {
  const symbol   = req.params.symbol.toUpperCase();
  const range    = (req.query.range    as string) ?? '1d';
  const interval = (req.query.interval as string) ?? '5m';

  const ttlMap: Record<string, number> = {
    '1d':  300,   // 5 min
    '5d':  600,   // 10 min
    '7d':  1800,  // 30 min
    '3mo': 7200,  // 2 hours
    '1y':  14400, // 4 hours
  };

  const cacheKey = `chart:${symbol}:${range}:${interval}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const series = await yahooFinanceService.getChartData(symbol, range, interval);
    cache.set(cacheKey, series, ttlMap[range] ?? 300);
    return res.json(series);
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/summary/:symbol
// Fundamental data: market cap, PE, sector, description, etc.
// ---------------------------------------------------------------------------
quotesRouter.get('/summary/:symbol', async (req, res, next) => {
  const symbol   = req.params.symbol.toUpperCase();
  const cacheKey = `summary:${symbol}`;

  const cached = cache.get(cacheKey);
  if (cached) return res.json(cached);

  try {
    const summary = await yahooFinanceService.getSummary(symbol);
    cache.set(cacheKey, summary, 3600); // 1 hour — fundamentals change slowly
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/search?q=<query>
// Validates a ticker symbol before the user commits to adding it.
// ---------------------------------------------------------------------------
quotesRouter.get('/search', async (req, res, next) => {
  const q = (req.query.q as string) ?? '';
  if (!q.trim()) {
    return next(ProxyError.badRequest('Query parameter q is required'));
  }
  try {
    const results = await yahooFinanceService.searchTicker(q.trim());
    return res.json(results);
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/companies
// Returns the full company registry (symbol, displayName, sector, currency).
// Useful for the client to populate metadata without an extra quote fetch.
// ---------------------------------------------------------------------------
import { TRACKED_COMPANIES } from '../data/companies';

quotesRouter.get('/companies', (_req, res) => {
  res.json(TRACKED_COMPANIES);
});
