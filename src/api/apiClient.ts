/**
 * API Client with built-in retry logic and rate limit handling.
 */

interface FetchOptions extends RequestInit {
  retries?: number;
  backoff?: number;
  timeout?: number;
}

export async function fetchWithRetry(
  url: string,
  options: FetchOptions = {},
): Promise<Response> {
  const {
    retries = 3,
    backoff = 1000,
    timeout = 10000,
    ...fetchOptions
  } = options;

  let lastError: Error | null = null;

  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: options.signal || controller.signal,
      });

      // Handle successful response
      if (response.ok) {
        clearTimeout(id);
        return response;
      }

      // Handle Rate Limiting (429) specifically
      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        const wait = retryAfter
          ? parseInt(retryAfter, 10) * 1000
          : backoff * Math.pow(2, i);
        console.warn(`[API] Rate limit hit (429). Retrying in ${wait}ms...`);
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }

      // Handle Server Errors (5xx)
      if (response.status >= 500) {
        const wait = backoff * Math.pow(2, i);
        console.warn(
          `[API] Server error (${response.status}). Retrying in ${wait}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }

      // Other non-ok responses (4xx) - don't retry by default
      clearTimeout(id);
      return response;
    } catch (error: unknown) {
      clearTimeout(id);
      const e = error as Error;
      lastError = e instanceof Error ? e : new Error(String(error));
      if ((e as { name?: string })?.name === "AbortError") {
        throw e;
      }
      const wait = backoff * Math.pow(2, i);
      console.warn(
        `[API] Fetch error: ${(e as { message?: string })?.message ?? String(error)}. Retrying in ${wait}ms...`,
      );
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }

  throw (
    lastError || new Error(`Failed to fetch ${url} after ${retries} retries`)
  );
}

/**
 * Standardized API client object.
 */
export const apiClient = {
  get: async (url: string, options: FetchOptions = {}) => {
    const res = await fetchWithRetry(url, { ...options, method: "GET" });
    return res.json();
  },
  post: async (url: string, body: unknown, options: FetchOptions = {}) => {
    const res = await fetchWithRetry(url, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", ...options.headers },
    });
    return res.json();
  },
};
