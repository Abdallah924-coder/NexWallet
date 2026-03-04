const CONNECT_SOURCES = [
  "'self'",
  "https://api.coingecko.com",
  "https://eth.llamarpc.com",
  "https://rpc.ankr.com",
  "https://bsc-dataseed.binance.org",
  "https://bsc-dataseed1.defibit.io",
  "https://polygon-rpc.com",
  "https://arb1.arbitrum.io",
  "https://api.avax.network",
  "https://mainnet.base.org",
  "https://api.bscscan.com",
  "https://api.etherscan.io",
  "https://api.polygonscan.com",
  "https://api.arbiscan.io",
  "https://api.snowtrace.io",
  "https://api.basescan.org",
  "https://relay.walletconnect.com",
  "wss://relay.walletconnect.com",
  "https://rpc.walletconnect.com",
  "https://explorer-api.walletconnect.com",
  "https://verify.walletconnect.org",
];

const DIRECTIVES = {
  "default-src": ["'self'"],
  "base-uri": ["'none'"],
  "frame-ancestors": ["'none'"],
  "form-action": ["'none'"],
  "object-src": ["'none'"],
  "script-src": ["'self'"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "https:"],
  "font-src": ["'self'", "data:"],
  "connect-src": CONNECT_SOURCES,
  "worker-src": ["'self'", "blob:"],
  "manifest-src": ["'self'"],
  "upgrade-insecure-requests": [],
  "block-all-mixed-content": [],
};

export function buildCsp() {
  return Object.entries(DIRECTIVES)
    .map(([directive, values]) => values.length ? `${directive} ${values.join(" ")}` : directive)
    .join("; ");
}
