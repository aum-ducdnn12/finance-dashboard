import NodeCache from 'node-cache';

/** Shared in-memory TTL cache for the proxy. TTL is set per-entry in seconds. */
export const cache = new NodeCache({ checkperiod: 60, useClones: false });
