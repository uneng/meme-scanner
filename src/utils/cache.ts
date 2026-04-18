class SimpleCache {
  private cache: Map<string, { value: unknown; expiry: number }>;

  constructor() {
    this.cache = new Map();
  }

  set(key: string, value: unknown, ttlMs: number) {
    const expiry = Date.now() + ttlMs;
    this.cache.set(key, { value, expiry });
  }

  get(key: string) {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }

  clear() {
    this.cache.clear();
  }
}

const cache = new SimpleCache();

export const getCached = <T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number,
): Promise<T> => {
  const cached = cache.get(key);
  if (cached !== null) {
    return Promise.resolve(cached as T);
  }
  return fetcher().then((data) => {
    cache.set(key, data, ttlMs);
    return data;
  });
};
