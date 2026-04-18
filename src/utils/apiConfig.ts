const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

const withPath = (base: string, path: string) =>
  `${trimTrailingSlash(base)}${path}`;

const proxyPaths: Record<string, string> = {
  coingecko: "/coingecko",
  pumpfun: "/pumpapi",
  pumpfunAdvanced: "/pumpapi-advanced",
  dexscreener: "/dexscreener",
};

type ImportMetaEnv = {
  VITE_COINGECKO_API_BASE?: string;
  VITE_PUMPFUN_API_BASE?: string;
  VITE_PUMPFUN_ADVANCED_API_BASE?: string;
  VITE_DEXSCREENER_API_BASE?: string;
  DEV?: boolean;
};

const env = (import.meta as unknown as { env: ImportMetaEnv }).env;

const configuredBases: Record<string, string | undefined> = {
  coingecko: env.VITE_COINGECKO_API_BASE?.trim(),
  pumpfun: env.VITE_PUMPFUN_API_BASE?.trim(),
  pumpfunAdvanced: env.VITE_PUMPFUN_ADVANCED_API_BASE?.trim(),
  dexscreener: env.VITE_DEXSCREENER_API_BASE?.trim(),
};

const warnedServices = new Set<string>();

export const getApiUrl = (service: string, path: string): string => {
  const configuredBase = configuredBases[service];
  if (configuredBase) return withPath(configuredBase, path);

  if (!env.DEV && !warnedServices.has(service)) {
    warnedServices.add(service);
    console.warn(
      `API base untuk "${service}" belum dikonfigurasi. ` +
        "Production memerlukan reverse proxy atau backend Anda sendiri.",
    );
  }

  return `${proxyPaths[service]}${path}`;
};
