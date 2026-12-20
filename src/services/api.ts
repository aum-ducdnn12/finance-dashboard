import axios, { type AxiosError } from 'axios';
import type { ApiError } from './types';

/** Axios instance pre-configured to reach the finance proxy. */
export const api = axios.create({
  baseURL: '/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// Normalise all 4xx/5xx errors to a consistent shape before React Query
// handles retries, so callers never need to inspect raw Axios internals.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.error ??
      error.message ??
      'An unexpected error occurred';

    const normalised = Object.assign(new Error(message), { status });
    return Promise.reject(normalised);
  },
);
