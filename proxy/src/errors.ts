/**
 * Typed error class for the proxy layer.
 * Replaces the Object.assign(new Error(), { status }) pattern so that
 * instanceof checks and TypeScript narrowing both work correctly.
 */
export class ProxyError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ProxyError';
    this.status = status;
    // Restore prototype chain (required when targeting ES5 / CommonJS)
    Object.setPrototypeOf(this, ProxyError.prototype);
  }

  static notFound(symbol: string): ProxyError {
    return new ProxyError(`Symbol not found: ${symbol}`, 404);
  }

  static badRequest(message: string): ProxyError {
    return new ProxyError(message, 400);
  }

  static upstream(message: string): ProxyError {
    return new ProxyError(`Upstream error: ${message}`, 502);
  }
}
