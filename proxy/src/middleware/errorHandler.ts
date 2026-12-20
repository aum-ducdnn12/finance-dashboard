import type { Request, Response, NextFunction } from 'express';
import { ProxyError } from '../errors';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const status = err instanceof ProxyError ? err.status : 500;
  const message = err.message ?? 'Internal server error';

  if (status >= 500) {
    console.error('[proxy] error:', err);
  }

  res.status(status).json({ error: message });
}
