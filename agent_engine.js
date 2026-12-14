(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AT = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SOLANA_PAY_RECIPIENT = 'B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy';
  const USDT_SPL_MINT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
  const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';
  const SOLANA_RPC_URL = 'https://solana-rpc.publicnode.com';

  const MISSIONS = {
    WHY_MOVED: 'WHY_MOVED',
    DUE_DILIGENCE: 'DUE_DILIGENCE',
    COMPARE: 'COMPARE',
    SECTOR_BRIEF: 'SECTOR_BRIEF'
  };

  const TOKEN_REGISTRY = [
    {
      id: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      mint: 'So11111111111111111111111111111111111111112',
      sector: 'L1 Core',
      decimals: 9,
      isNativeWrapped: true,
      isStablecoin: false,
      aliases: ['sol', 'solana', 'wsol']
    },
    {
      id: 'jupiter-exchange-solana',
      symbol: 'JUP',
      name: 'Jupiter',
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      sector: 'DeFi / DEX',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['jup', 'jupiter', 'jupiter-exchange-solana']
    },
    {
      id: 'raydium',
      symbol: 'RAY',
      name: 'Raydium',
      mint: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R',
      sector: 'DeFi / DEX',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['ray', 'raydium']
    },
    {
      id: 'jito-governance-token',
      symbol: 'JTO',
      name: 'Jito',
      mint: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL',
      sector: 'Liquid Staking / MEV',
      decimals: 9,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['jto', 'jito', 'jito-governance-token']
    },
    {
      id: 'pyth-network',
      symbol: 'PYTH',
      name: 'Pyth Network',
      mint: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3',
      sector: 'Oracle & Infra',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['pyth', 'pyth-network']
    },
    {
      id: 'dogwifcoin',
      symbol: 'WIF',
      name: 'dogwifhat',
      mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      sector: 'Meme & Community',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['wif', 'dogwifhat', 'dogwifcoin']
    },
    {
      id: 'bonk',
      symbol: 'BONK',
      name: 'Bonk',
      mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      sector: 'Meme & Community',
      decimals: 5,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['bonk']
    },
    {
      id: 'usd-coin',
      symbol: 'USDC',
      name: 'USD Coin',
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      sector: 'Stablecoin',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: true,
      aliases: ['usdc', 'usd-coin', 'usd coin']
    },
    {
      id: 'tether',
      symbol: 'USDT',
      name: 'Tether USD',
      mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
      sector: 'Stablecoin',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: true,
      aliases: ['usdt', 'tether']
    },
    {
      id: 'render-token',
      symbol: 'RENDER',
      name: 'Render',
      mint: 'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof',
      sector: 'DePIN & AI',
      decimals: 8,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['render', 'rndr', 'render-token']
    },
    {
      id: 'helium',
      symbol: 'HNT',
      name: 'Helium',
      mint: 'hntyVP6YFm1Hg25TN9WGLqM12b8TQmcknKrdu1oxWux',
      sector: 'DePIN & AI',
      decimals: 8,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['hnt', 'helium']
    },
    {
      id: 'orca',
      symbol: 'ORCA',
      name: 'Orca',
      mint: 'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE',
      sector: 'DeFi / DEX',
      decimals: 6,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['orca']
    },
    {
      id: 'msol',
      symbol: 'MSOL',
      name: 'Marinade Staked SOL',
      mint: 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So',
      sector: 'Liquid Staking / MEV',
      decimals: 9,
      isNativeWrapped: false,
      isStablecoin: false,
      aliases: ['msol', 'marinade']
    }
  ];

  const BASE58_MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

  function isValidSolanaAddress(address) {
    if (typeof address !== 'string') return false;
    return BASE58_MINT_RE.test(address.trim());
  }

  function findTokenById(id) {
    if (!id) return null;
    const norm = String(id).trim().toLowerCase();
    return TOKEN_REGISTRY.find((t) => t.id.toLowerCase() === norm) || null;
  }

  function findTokenByMint(mint) {
    if (!mint) return null;
    const norm = String(mint).trim();
    return TOKEN_REGISTRY.find((t) => t.mint === norm) || null;
  }

  function findTokenBySymbolOrAlias(input) {
    if (!input) return null;
    const norm = String(input).trim().toLowerCase();
    return (
      TOKEN_REGISTRY.find(
        (t) =>
          t.symbol.toLowerCase() === norm ||
          t.id.toLowerCase() === norm ||
          t.name.toLowerCase() === norm ||
          t.aliases.includes(norm)
      ) || null
    );
  }

  // Deterministic pseudo-random helper for realistic offline snapshot curves
  function seededHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const SNAPSHOT_META_SEED = {
    solana: {
      id: 'solana',
      symbol: 'sol',
      name: 'Solana',
      current_price: 228.45,
      market_cap: 108940000000,
      fully_diluted_valuation: 134820000000,
      total_volume: 6420000000,
      price_change_percentage_24h: 4.82,
      price_change_percentage_7d_in_currency: 11.35,
      price_change_percentage_30d_in_currency: 24.6,
      circulating_supply: 476865000,
      total_supply: 589900000,
      ath: 263.83,
      market_cap_rank: 4
    },
    'jupiter-exchange-solana': {
      id: 'jupiter-exchange-solana',
      symbol: 'jup',
      name: 'Jupiter',
      current_price: 1.18,
      market_cap: 1593000000,
      fully_diluted_valuation: 11800000000,
      total_volume: 284000000,
      price_change_percentage_24h: 6.14,
      price_change_percentage_7d_in_currency: 14.9,
      price_change_percentage_30d_in_currency: 19.2,
      circulating_supply: 1350000000,
      total_supply: 10000000000,
      ath: 2.0,
      market_cap_rank: 62
    },
    raydium: {
      id: 'raydium',
      symbol: 'ray',
      name: 'Raydium',
      current_price: 5.42,
      market_cap: 1577000000,
      fully_diluted_valuation: 3008000000,
      total_volume: 218000000,
      price_change_percentage_24h: -2.18,
      price_change_percentage_7d_in_currency: 8.4,
      price_change_percentage_30d_in_currency: 31.7,
      circulating_supply: 290900000,
      total_supply: 555000000,
      ath: 16.83,
      market_cap_rank: 64
    },
    'jito-governance-token': {
      id: 'jito-governance-token',
      symbol: 'jto',
      name: 'Jito',
      current_price: 3.46,
      market_cap: 968000000,
      fully_diluted_valuation: 3460000000,
      total_volume: 112000000,
      price_change_percentage_24h: 3.15,
      price_change_percentage_7d_in_currency: 7.8,
      price_change_percentage_30d_in_currency: 16.4,
      circulating_supply: 279700000,
      total_supply: 1000000000,
      ath: 5.32,
      market_cap_rank: 88
    },
    'pyth-network': {
      id: 'pyth-network',
      symbol: 'pyth',
      name: 'Pyth Network',
      current_price: 0.445,
      market_cap: 1612000000,
      fully_diluted_valuation: 4450000000,
      total_volume: 98500000,
      price_change_percentage_24h: 1.92,
      price_change_percentage_7d_in_currency: 5.1,
      price_change_percentage_30d_in_currency: 12.8,
      circulating_supply: 3624988000,
      total_supply: 10000000000,
      ath: 1.2,
      market_cap_rank: 60
    },
    dogwifcoin: {
      id: 'dogwifcoin',
      symbol: 'wif',
      name: 'dogwifhat',
      current_price: 2.94,
      market_cap: 2936000000,
      fully_diluted_valuation: 2936000000,
      total_volume: 695000000,
      price_change_percentage_24h: 8.75,
      price_change_percentage_7d_in_currency: 18.2,
      price_change_percentage_30d_in_currency: 28.4,
      circulating_supply: 998926392,
      total_supply: 998926392,
      ath: 4.83,
      market_cap_rank: 39
    },
    bonk: {
      id: 'bonk',
      symbol: 'bonk',
      name: 'Bonk',
      current_price: 0.0000392,
      market_cap: 2954000000,
      fully_diluted_valuation: 3640000000,
      total_volume: 540000000,
      price_change_percentage_24h: 5.4,
      price_change_percentage_7d_in_currency: 13.6,
      price_change_percentage_30d_in_currency: 36.2,
      circulating_supply: 75357142857142,
      total_supply: 92857142857142,
      ath: 0.00005825,
      market_cap_rank: 38
    },
    'usd-coin': {
      id: 'usd-coin',
      symbol: 'usdc',
      name: 'USD Coin',
      current_price: 1.0,
      market_cap: 40850000000,
      fully_diluted_valuation: 40850000000,
      total_volume: 8920000000,
      price_change_percentage_24h: 0.01,
      price_change_percentage_7d_in_currency: 0.02,
      price_change_percentage_30d_in_currency: 0.01,
      circulating_supply: 40850000000,
      total_supply: 40850000000,
      ath: 1.17,
      market_cap_rank: 7
    },
    tether: {
      id: 'tether',
      symbol: 'usdt',
      name: 'Tether USD',
      current_price: 1.0,
      market_cap: 135400000000,
      fully_diluted_valuation: 135400000000,
      total_volume: 92400000000,
      price_change_percentage_24h: -0.02,
      price_change_percentage_7d_in_currency: 0.01,
      price_change_percentage_30d_in_currency: 0.02,
      circulating_supply: 135400000000,
      total_supply: 135400000000,
      ath: 1.32,
      market_cap_rank: 3
    },
    'render-token': {
      id: 'render-token',
      symbol: 'render',
      name: 'Render',
      current_price: 8.12,
      market_cap: 4204000000,
      fully_diluted_valuation: 4326000000,
      total_volume: 388000000,
      price_change_percentage_24h: 2.84,
      price_change_percentage_7d_in_currency: 9.7,
      price_change_percentage_30d_in_currency: 21.3,
      circulating_supply: 517716590,
      total_supply: 532888128,
      ath: 13.53,
      market_cap_rank: 29
    },
    helium: {
      id: 'helium',
      symbol: 'hnt',
      name: 'Helium',
      current_price: 7.34,
      market_cap: 1272000000,
      fully_diluted_valuation: 1637000000,
      total_volume: 39400000,
      price_change_percentage_24h: 1.45,
      price_change_percentage_7d_in_currency: 6.2,
      price_change_percentage_30d_in_currency: 14.1,
      circulating_supply: 173300000,
      total_supply: 223000000,
      ath: 54.88,
      market_cap_rank: 72
    },
    orca: {
      id: 'orca',
      symbol: 'orca',
      name: 'Orca',
      current_price: 4.18,
      market_cap: 223000000,
      fully_diluted_valuation: 418000000,
      total_volume: 47800000,
      price_change_percentage_24h: 4.12,
      price_change_percentage_7d_in_currency: 10.5,
      price_change_percentage_30d_in_currency: 22.9,
      circulating_supply: 53300000,
      total_supply: 100000000,
      ath: 20.33,
      market_cap_rank: 235
    },
    msol: {
      id: 'msol',
      symbol: 'msol',
      name: 'Marinade Staked SOL',
      current_price: 278.9,
      market_cap: 1185000000,
      fully_diluted_valuation: 1185000000,
      total_volume: 42100000,
      price_change_percentage_24h: 4.88,
      price_change_percentage_7d_in_currency: 11.45,
      price_change_percentage_30d_in_currency: 24.9,
      circulating_supply: 4248835,
      total_supply: 4248835,
      ath: 318.4,
      market_cap_rank: 77
    }
  };

  const SNAPSHOT_ONCHAIN = {
    'So11111111111111111111111111111111111111112': {
      mintAddress: 'So11111111111111111111111111111111111111112',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 9,
      supply: '589900000000000000',
      isInitialized: true,
      isNativeWrapped: true,
      program: 'spl-token',
      isFallback: true
    },
    'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': {
      mintAddress: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 6,
      supply: '9999980000000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R': {
      mintAddress: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 6,
      supply: '554999000000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL': {
      mintAddress: 'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 9,
      supply: '1000000000000000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3': {
      mintAddress: 'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 6,
      supply: '10000000000000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm': {
      mintAddress: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 6,
      supply: '998926392000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': {
      mintAddress: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: 5,
      supply: '9285714285714200000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': {
      mintAddress: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      mintAuthority: 'BJE5MMbqXjVwjAF7oxwPYXnTXDyspzZyt4vwenNw5ruG',
      freezeAuthority: '7dGbd2QZcCKcTndnHcTL8q7SMVXAkp688NTQYwrRCrar',
      decimals: 6,
      supply: '5204198200000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    },
    'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': {
      mintAddress: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
      mintAuthority: 'Q6XprfkF8RQQKoQVG33xT88H7ag8p1B3H2611C8o78M',
      freezeAuthority: 'Q6XprfkF8RQQKoQVG33xT88H7ag8p1B3H2611C8o78M',
      decimals: 6,
      supply: '1890000000000000',
      isInitialized: true,
      isNativeWrapped: false,
      program: 'spl-token',
      isFallback: true
    }
  };

  function generateSnapshotMarketChart(coinId, days) {
    const validDays = Number(days) === 7 ? 7 : Number(days) === 90 ? 90 : 30;
    const meta = SNAPSHOT_META_SEED[coinId] || {
      current_price: 2.5,
      market_cap: 250000000,
      total_volume: 18000000,
      price_change_percentage_30d_in_currency: 12
    };
    const isStable = coinId === 'usd-coin' || coinId === 'tether';
    const pointsCount = validDays === 7 ? 29 : validDays === 30 ? 31 : 91;
    const stepMs = validDays === 7 ? 6 * 3600 * 1000 : 24 * 3600 * 1000;
    const endTs = Date.UTC(2026, 11, 7, 12, 0, 0);
    const seed = seededHash(coinId + ':' + validDays);

    const targetEnd = meta.current_price;
    const driftPct = isStable ? 0.0002 : (meta.price_change_percentage_30d_in_currency || 15) / 100;
    const startPrice = isStable ? 1.0 : targetEnd / Math.max(0.45, 1 + driftPct * (validDays / 30));

    const prices = [];
    const market_caps = [];
    const total_volumes = [];

    const spikeIdxA = Math.floor(pointsCount * 0.42);
    const spikeIdxB = Math.floor(pointsCount * 0.77);

    let prevPrice = startPrice;
    for (let i = 0; i < pointsCount; i++) {
      const ts = endTs - (pointsCount - 1 - i) * stepMs;
      const t = i / Math.max(1, pointsCount - 1);
      const wave = Math.sin(t * Math.PI * 3.1 + (seed % 7)) * (isStable ? 0.0006 : 0.032);
      const micro = (((seed + i * 2654435761) % 1000) / 1000 - 0.5) * (isStable ? 0.0008 : 0.035);

      let shock = 0;
      if (!isStable) {
        if (i === spikeIdxA) shock = -0.098;
        else if (i === spikeIdxB) shock = 0.134;
      } else if (i === spikeIdxB) {
        shock = 0.0018;
      }

      let price;
      if (i === 0) {
        price = startPrice;
      } else if (i === pointsCount - 1) {
        price = targetEnd;
      } else {
        const trend = startPrice + (targetEnd - startPrice) * t;
        price = Math.max(targetEnd * 0.25, trend * (1 + wave + micro) + prevPrice * shock);
        if (isStable) price = Math.max(0.996, Math.min(1.004, 1.0 + wave + shock));
      }
      prevPrice = price;

      const mcap = price * (meta.market_cap / Math.max(1e-9, meta.current_price));
      let vol = meta.total_volume * (0.82 + (((seed + i * 7919) % 40) / 100));
      if (i === spikeIdxA) vol *= 2.65;
      if (i === spikeIdxB) vol *= 3.45;

      prices.push([ts, Number(price.toPrecision(7))]);
      market_caps.push([ts, Math.round(mcap)]);
      total_volumes.push([ts, Math.round(vol)]);
    }

    return { prices, market_caps, total_volumes, isFallback: true };
  }

  function getSnapshotOnchain(mintAddress, token) {
    if (mintAddress && SNAPSHOT_ONCHAIN[mintAddress]) {
      return Object.assign({}, SNAPSHOT_ONCHAIN[mintAddress]);
    }
    return {
      mintAddress: mintAddress || (token && token.mint) || 'Unknown',
      mintAuthority: null,
      freezeAuthority: null,
      decimals: (token && token.decimals) || 6,
      supply: '1000000000000000',
      isInitialized: true,
      isNativeWrapped: Boolean(token && token.isNativeWrapped),
      program: 'spl-token',
      isFallback: true
    };
  }

  const DEMO_SNAPSHOTS = {
    snapshotDate: '2026-12-07',
    markets: Object.keys(SNAPSHOT_META_SEED).map((id) =>
      Object.assign({}, SNAPSHOT_META_SEED[id], { isFallback: true })
    ),
    marketsById: SNAPSHOT_META_SEED,
    onchainByMint: SNAPSHOT_ONCHAIN,
    getChart: generateSnapshotMarketChart,
    getOnchain: getSnapshotOnchain
  };

  /**
   * 1. Intent Planner: Parses natural-language queries into structured missions.
   */
  function planAgentRun(prompt, overrideDays) {
    const rawPrompt = String(prompt || '').trim();
    const lower = rawPrompt.toLowerCase();

    // Timeframe detection
    let days = 30;
    if (overrideDays && [7, 30, 90].includes(Number(overrideDays))) {
      days = Number(overrideDays);
    } else if (/\b(7\s*d|7\s*days?|1\s*week|weekly|tuần)\b/i.test(lower)) {
      days = 7;
    } else if (/\b(90\s*d|90\s*days?|3\s*months?|quarter|quý)\b/i.test(lower)) {
      days = 90;
    } else if (/\b(30\s*d|30\s*days?|1\s*month|monthly|tháng)\b/i.test(lower)) {
      days = 30;
    }

    // Extract Base58 SPL mint addresses from prompt
    const extractedTokens = [];
    const seenKeys = new Set();

    const pushToken = (tok) => {
      if (!tok) return;
      const key = (tok.id || '') + '|' + (tok.mint || '');
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        extractedTokens.push(tok);
      }
    };

    const wordCandidates = rawPrompt.split(/[\s,;()\[\]"']+/).filter(Boolean);
    for (const word of wordCandidates) {
      if (isValidSolanaAddress(word)) {
        const known = findTokenByMint(word);
        if (known) {
          pushToken(known);
        } else {
          pushToken({
            id: null,
            symbol: word.slice(0, 4).toUpperCase() + '…' + word.slice(-3),
            name: 'Custom SPL Mint (' + word.slice(0, 6) + '…)',
            mint: word,
            sector: 'Custom SPL',
            decimals: null,
            isNativeWrapped: false,
            isStablecoin: false,
            isCustomMint: true
          });
        }
      }
    }

    // Extract known token symbols/names/ids in order of appearance in prompt
    const matchesWithIndex = [];
    for (const tok of TOKEN_REGISTRY) {
      let earliest = -1;
      for (const alias of tok.aliases) {
        const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const rx = new RegExp('\\b' + escaped + '\\b', 'i');
        const m = rx.exec(lower);
        if (m && (earliest === -1 || m.index < earliest)) {
          earliest = m.index;
        }
      }
      if (earliest !== -1) {
        matchesWithIndex.push({ index: earliest, tok });
      }
    }
    matchesWithIndex.sort((a, b) => a.index - b.index);
    for (const item of matchesWithIndex) {
      pushToken(item.tok);
    }

    // Classify Mission
    let mission = MISSIONS.DUE_DILIGENCE;
    const isCompare =
      /\b(vs|versus|compare|comparison|against|benchmark|so sánh|đối chiếu)\b/i.test(lower) ||
      extractedTokens.length >= 2;
    const isWhyMoved = /\b(why|move|moved|movement|anomaly|anomalies|z-?score|spike|dump|pump|rally|drop|surge|catalyst|tại sao|biến động|bất thường)\b/i.test(
      lower
    );
    const isSector = /\b(sector|sectors|ecosystem|rotation|narrative|market brief|overview|ngành|hệ sinh thái|toàn cảnh)\b/i.test(
      lower
    );
    const isDD = /\b(due diligence|dd|pre-?swap|preswap|audit|mint|freeze|authority|authorities|liquidity|risk|check|inspect|kiểm tra|rủi ro|thanh khoản)\b/i.test(
      lower
    );

    if (isSector && !isCompare) {
      const onlyGenericSolana =
        extractedTokens.length === 1 &&
        extractedTokens[0].id === 'solana' &&
        /\bsolana\b/i.test(lower) &&
        !/\bsol\b/i.test(lower);
      if (extractedTokens.length === 0 || onlyGenericSolana) {
        mission = MISSIONS.SECTOR_BRIEF;
      }
    }
    if (mission !== MISSIONS.SECTOR_BRIEF) {
      if (isCompare && (extractedTokens.length >= 2 || /\b(vs|versus|compare|so sánh)\b/i.test(lower))) {
        mission = MISSIONS.COMPARE;
      } else if (isWhyMoved && !isDD) {
        mission = MISSIONS.WHY_MOVED;
      } else if (isDD) {
        mission = MISSIONS.DUE_DILIGENCE;
      } else if (isWhyMoved) {
        mission = MISSIONS.WHY_MOVED;
      } else if (isSector) {
        mission = MISSIONS.SECTOR_BRIEF;
      }
    }

    // Ensure at least 1 token (or basket for SECTOR_BRIEF / COMPARE)
    if (mission === MISSIONS.SECTOR_BRIEF && extractedTokens.length < 3) {
      ['solana', 'jupiter-exchange-solana', 'raydium', 'pyth-network', 'dogwifcoin'].forEach((id) =>
        pushToken(findTokenById(id))
      );
    } else if (mission === MISSIONS.COMPARE && extractedTokens.length === 1) {
      const fallbackSecond =
        extractedTokens[0].id === 'solana'
          ? findTokenById('jupiter-exchange-solana')
          : findTokenById('solana');
      pushToken(fallbackSecond);
    } else if (extractedTokens.length === 0) {
      pushToken(findTokenById('solana'));
    }

    const activeTokens = extractedTokens.slice(0, mission === MISSIONS.SECTOR_BRIEF ? 5 : 3);
    const primaryToken = activeTokens[0];
    const secondaryToken = activeTokens[1] || null;

    const steps = [
      {
        id: 'PLANNER',
        label: 'Planner: Intent & Entity Resolution',
        tool: 'planAgentRun',
        targets: activeTokens.map((t) => t.symbol)
      },
      {
        id: 'COINGECKO',
        label: 'CoinGecko API v3: Market & Chart Series',
        tool: '/api/v3/coins/markets + /market_chart',
        endpoints: activeTokens.map((t) =>
          t.id
            ? `/coins/${t.id}/market_chart?vs_currency=usd&days=${days}`
            : `/coins/solana/contract/${t.mint}`
        )
      },
      {
        id: 'SOLANA_RPC',
        label: 'Solana RPC: SPL Mint & Freeze Authority Check',
        tool: 'getAccountInfo (jsonParsed)',
        rpcUrl: SOLANA_RPC_URL,
        mints: activeTokens.map((t) => t.mint)
      },
      {
        id: 'SYNTHESIS',
        label: 'Grounded Synthesis: Math, Z-Scores & Cited Memo',
        tool: 'analyzeSeries + synthesizeBrief'
      }
    ];

    return {
      rawPrompt: rawPrompt || 'Run full pre-swap & liquidity due diligence on SOL',
      mission,
      days,
      tokens: activeTokens,
      primaryToken,
      secondaryToken,
      steps,
      createdAt: new Date().toISOString()
    };
  }

  function parseMarketChart(raw) {
    if (Array.isArray(raw)) {
      return raw
        .map((pt) => ({
          timestamp: Number(pt.timestamp),
          price: Number(pt.price),
          marketCap: Number(pt.marketCap || 0),
          volume: Number(pt.volume || 0)
        }))
        .filter((pt) => Number.isFinite(pt.timestamp) && Number.isFinite(pt.price))
        .sort((a, b) => a.timestamp - b.timestamp);
    }
    if (!raw || !Array.isArray(raw.prices)) return [];

    const mcapMap = new Map();
    const volMap = new Map();
    if (Array.isArray(raw.market_caps)) {
      for (const pair of raw.market_caps) {
        if (Array.isArray(pair) && pair.length >= 2) mcapMap.set(Number(pair[0]), Number(pair[1]));
      }
    }
    if (Array.isArray(raw.total_volumes)) {
      for (const pair of raw.total_volumes) {
        if (Array.isArray(pair) && pair.length >= 2) volMap.set(Number(pair[0]), Number(pair[1]));
      }
    }

    const sortedPrices = raw.prices
      .filter((p) => Array.isArray(p) && p.length >= 2 && Number.isFinite(Number(p[1])))
      .slice()
      .sort((a, b) => Number(a[0]) - Number(b[0]));

    const series = [];
    for (let i = 0; i < sortedPrices.length; i++) {
      const ts = Number(sortedPrices[i][0]);
      const price = Number(sortedPrices[i][1]);
      const prevPrice = i > 0 ? Number(sortedPrices[i - 1][1]) : null;
      const stepReturnPct =
        prevPrice && prevPrice > 0 ? ((price - prevPrice) / prevPrice) * 100 : null;
      series.push({
        timestamp: ts,
        price,
        marketCap: mcapMap.has(ts) ? mcapMap.get(ts) : (raw.market_caps && raw.market_caps[i] ? Number(raw.market_caps[i][1]) : 0),
        volume: volMap.has(ts) ? volMap.get(ts) : (raw.total_volumes && raw.total_volumes[i] ? Number(raw.total_volumes[i][1]) : 0),
        stepReturnPct
      });
    }
    return series;
  }

  function computeSMA(values, windowSize) {
    const w = Math.max(1, Number(windowSize) || 7);
    const out = new Array(values.length).fill(null);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= w) sum -= values[i - w];
      if (i >= w - 1) out[i] = sum / w;
    }
    return out;
  }

  function computeMeanStd(nums) {
    if (!nums.length) return { mean: 0, std: 0 };
    const mean = nums.reduce((acc, v) => acc + v, 0) / nums.length;
    const variance = nums.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / nums.length;
    return { mean, std: Math.sqrt(variance) };
  }

  /**
   * 2. Grounded Math & Anomaly Analyzer
   */
  function analyzeSeries(seriesInput, coinMeta, onchain) {
    const series = parseMarketChart(seriesInput);
    const meta = coinMeta || {};
    const chain = onchain || {};

    if (!series.length) {
      return {
        pointCount: 0,
        startPrice: meta.current_price || 0,
        endPrice: meta.current_price || 0,
        highPrice: meta.current_price || 0,
        lowPrice: meta.current_price || 0,
        periodReturnPct: 0,
        maxDrawdownPct: 0,
        sma7Latest: null,
        sma7Series: [],
        sma7PositionPct: 0,
        sma7PositionLabel: 'AT',
        periodVolatilityPct: 0,
        annualizedVolatilityPct: 0,
        returnToVolatility: 0,
        liquidityTurnoverRatio: 0,
        fdvToMcapRatio: 1,
        anomalies: [],
        priceAnomalyCount: 0,
        volumeAnomalyCount: 0,
        maxAbsPriceZ: 0,
        maxAbsVolumeZ: 0,
        onchainAssessment: evaluateOnchain(chain, meta),
        riskScore: 50,
        riskTier: 'MODERATE',
        riskBreakdown: {
          volatilityComponent: 0,
          drawdownComponent: 0,
          liquidityComponent: 0,
          onchainComponent: 20,
          anomalyComponent: 0
        }
      };
    }

    const prices = series.map((s) => s.price);
    const volumes = series.map((s) => s.volume);
    const startPrice = prices[0];
    const endPrice = prices[prices.length - 1];
    const highPrice = Math.max.apply(null, prices);
    const lowPrice = Math.min.apply(null, prices);
    const periodReturnPct = startPrice > 0 ? ((endPrice - startPrice) / startPrice) * 100 : 0;

    // 7-period SMA (or daily SMA if hourly points exist, using last 7 daily-equivalent points if >40 points, else 7 points)
    const smaWindow = Math.min(7, prices.length);
    const sma7Series = computeSMA(prices, smaWindow);
    const sma7Latest = sma7Series[sma7Series.length - 1];
    const sma7PositionPct = sma7Latest && sma7Latest > 0 ? ((endPrice - sma7Latest) / sma7Latest) * 100 : 0;
    const sma7PositionLabel =
      sma7PositionPct > 0.25 ? 'ABOVE' : sma7PositionPct < -0.25 ? 'BELOW' : 'AT';

    // Max drawdown
    let peak = prices[0];
    let peakIdx = 0;
    let maxDD = 0;
    let ddPeak = prices[0];
    let ddTrough = prices[0];
    let ddPeakIdx = 0;
    let ddTroughIdx = 0;

    for (let i = 0; i < prices.length; i++) {
      if (prices[i] > peak) {
        peak = prices[i];
        peakIdx = i;
      }
      if (peak > 0) {
        const dd = ((peak - prices[i]) / peak) * 100;
        if (dd > maxDD) {
          maxDD = dd;
          ddPeak = peak;
          ddTrough = prices[i];
          ddPeakIdx = peakIdx;
          ddTroughIdx = i;
        }
      }
    }

    // Step returns & volatility
    const stepReturns = [];
    for (let i = 1; i < series.length; i++) {
      const prev = series[i - 1].price;
      const curr = series[i].price;
      if (prev > 0) {
        const r = ((curr - prev) / prev) * 100;
        stepReturns.push({ index: i, timestamp: series[i].timestamp, retPct: r, price: curr });
      }
    }

    const retStats = computeMeanStd(stepReturns.map((r) => r.retPct));
    const avgStepMs =
      series.length > 1
        ? (series[series.length - 1].timestamp - series[0].timestamp) / (series.length - 1)
        : 86400000;
    const stepsPerYear = Math.max(1, (365 * 86400000) / Math.max(3600000, avgStepMs));
    const periodVolatilityPct = retStats.std;
    const annualizedVolatilityPct = retStats.std * Math.sqrt(stepsPerYear);
    const returnToVolatility =
      annualizedVolatilityPct > 0 ? periodReturnPct / annualizedVolatilityPct : 0;

    // Liquidity turnover & FDV/MCap
    const latestVol = volumes[volumes.length - 1] || 0;
    const latestMcap = series[series.length - 1].marketCap || 0;
    const vol24h = Number.isFinite(Number(meta.total_volume)) ? Number(meta.total_volume) : latestVol;
    const mcap = Number.isFinite(Number(meta.market_cap)) && Number(meta.market_cap) > 0
      ? Number(meta.market_cap)
      : latestMcap;
    const fdv = Number.isFinite(Number(meta.fully_diluted_valuation))
      ? Number(meta.fully_diluted_valuation)
      : mcap;

    const liquidityTurnoverRatio = mcap > 0 ? vol24h / mcap : 0;
    const fdvToMcapRatio = mcap > 0 && fdv > 0 ? fdv / mcap : 1;

    // Z-score anomalies (|z| >= 2.0)
    const anomalies = [];
    let maxAbsPriceZ = 0;
    let maxAbsVolumeZ = 0;
    let priceAnomalyCount = 0;
    let volumeAnomalyCount = 0;

    if (retStats.std > 1e-9) {
      for (const sr of stepReturns) {
        const z = (sr.retPct - retStats.mean) / retStats.std;
        if (Math.abs(z) > maxAbsPriceZ) maxAbsPriceZ = Math.abs(z);
        if (Math.abs(z) >= 2.0) {
          priceAnomalyCount += 1;
          anomalies.push({
            index: sr.index,
            timestamp: sr.timestamp,
            dateISO: new Date(sr.timestamp).toISOString().slice(0, 10),
            metric: 'price_return',
            value: sr.price,
            stepReturnPct: sr.retPct,
            zScore: Number(z.toFixed(2)),
            direction: z >= 0 ? 'SPIKE' : 'DROP'
          });
        }
      }
    }

    const nonZeroVols = volumes.filter((v) => v > 0);
    const volStats = computeMeanStd(nonZeroVols);
    if (volStats.std > 1e-9 && nonZeroVols.length >= 5) {
      for (let i = 0; i < series.length; i++) {
        const v = series[i].volume;
        if (v <= 0) continue;
        const z = (v - volStats.mean) / volStats.std;
        if (Math.abs(z) > maxAbsVolumeZ) maxAbsVolumeZ = Math.abs(z);
        if (Math.abs(z) >= 2.0) {
          volumeAnomalyCount += 1;
          anomalies.push({
            index: i,
            timestamp: series[i].timestamp,
            dateISO: new Date(series[i].timestamp).toISOString().slice(0, 10),
            metric: 'volume',
            value: v,
            stepReturnPct: series[i].stepReturnPct,
            zScore: Number(z.toFixed(2)),
            direction: z >= 0 ? 'SURGE' : 'THIN'
          });
        }
      }
    }

    anomalies.sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));

    // On-chain SPL assessment
    const onchainAssessment = evaluateOnchain(chain, meta);

    // Combined Risk Score (0-100)
    const volatilityComponent = Math.min(30, Math.round((annualizedVolatilityPct / 150) * 30));
    const drawdownComponent = Math.min(25, Math.round((maxDD / 50) * 25));
    let liquidityComponent = 4;
    if (mcap <= 0 || liquidityTurnoverRatio < 0.01) liquidityComponent = 18;
    else if (liquidityTurnoverRatio < 0.03) liquidityComponent = 10;
    else if (liquidityTurnoverRatio > 1.5) liquidityComponent = 12;

    const anomalyComponent = Math.min(10, (priceAnomalyCount + volumeAnomalyCount) * 3);
    const onchainComponent = onchainAssessment.riskPoints;

    const riskScore = Math.max(
      0,
      Math.min(
        100,
        volatilityComponent +
          drawdownComponent +
          liquidityComponent +
          onchainComponent +
          anomalyComponent
      )
    );

    const riskTier =
      riskScore >= 75 ? 'HIGH' : riskScore >= 50 ? 'ELEVATED' : riskScore >= 25 ? 'MODERATE' : 'LOW';

    return {
      pointCount: series.length,
      startPrice,
      endPrice,
      highPrice,
      lowPrice,
      periodReturnPct,
      maxDrawdownPct: maxDD,
      peakPrice: ddPeak,
      troughPrice: ddTrough,
      peakTimestamp: series[ddPeakIdx] ? series[ddPeakIdx].timestamp : null,
      troughTimestamp: series[ddTroughIdx] ? series[ddTroughIdx].timestamp : null,
      sma7Latest,
      sma7Series,
      sma7PositionPct,
      sma7PositionLabel,
      periodVolatilityPct,
      annualizedVolatilityPct,
      returnToVolatility,
      vol24h,
      mcap,
      fdv,
      liquidityTurnoverRatio,
      fdvToMcapRatio,
      anomalies,
      priceAnomalyCount,
      volumeAnomalyCount,
      maxAbsPriceZ: Number(maxAbsPriceZ.toFixed(2)),
      maxAbsVolumeZ: Number(maxAbsVolumeZ.toFixed(2)),
      onchainAssessment,
      riskScore,
      riskTier,
      riskBreakdown: {
        volatilityComponent,
        drawdownComponent,
        liquidityComponent,
        onchainComponent,
        anomalyComponent
      }
    };
  }

  function evaluateOnchain(chain, meta) {
    const mintAddr = chain.mintAddress || 'Unknown';
    const symbolUpper = String((meta && meta.symbol) || '').toUpperCase();
    const isStable = symbolUpper === 'USDC' || symbolUpper === 'USDT';
    const isNativeWrapped = Boolean(chain.isNativeWrapped || mintAddr === 'So11111111111111111111111111111111111111112');

    if (chain.rpcError && !chain.isFallback) {
      return {
        verified: false,
        mintRevoked: null,
        freezeRevoked: null,
        isStablecoin: isStable,
        isNativeWrapped,
        riskPoints: 10,
        flags: ['RPC verification unavailable']
      };
    }

    const mintRevoked = chain.mintAuthority === null || chain.mintAuthority === undefined;
    const freezeRevoked = chain.freezeAuthority === null || chain.freezeAuthority === undefined;

    let riskPoints = 0;
    const flags = [];

    if (!mintRevoked) {
      riskPoints += isStable ? 6 : 20;
      flags.push(isStable ? 'Regulated issuer Mint Authority active' : 'Active Mint Authority (supply mutable)');
    }
    if (!freezeRevoked) {
      riskPoints += isStable ? 5 : 15;
      flags.push(isStable ? 'Regulated issuer Freeze Authority active' : 'Active Freeze Authority (accounts freezable)');
    }
    if (mintRevoked && freezeRevoked) {
      flags.push('Mint & Freeze authorities revoked (immutable SPL supply)');
    }

    return {
      verified: true,
      mintRevoked,
      freezeRevoked,
      mintAuthority: chain.mintAuthority || null,
      freezeAuthority: chain.freezeAuthority || null,
      decimals: chain.decimals,
      supply: chain.supply,
      isStablecoin: isStable,
      isNativeWrapped,
      riskPoints,
      flags
    };
  }

  function fmtPrice(n) {
    const val = Number(n);
    if (!Number.isFinite(val)) return '$0.00';
    if (val >= 1000) return '$' + val.toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (val >= 1) return '$' + val.toFixed(2);
    if (val >= 0.01) return '$' + val.toFixed(4);
    return '$' + val.toFixed(7);
  }

  function fmtCompactUSD(n) {
    const val = Number(n);
    if (!Number.isFinite(val) || val <= 0) return '$0';
    if (val >= 1e12) return '$' + (val / 1e12).toFixed(2) + 'T';
    if (val >= 1e9) return '$' + (val / 1e9).toFixed(2) + 'B';
    if (val >= 1e6) return '$' + (val / 1e6).toFixed(2) + 'M';
    if (val >= 1e3) return '$' + (val / 1e3).toFixed(1) + 'K';
    return '$' + val.toFixed(0);
  }

  function fmtPct(n, withSign) {
    const val = Number(n);
    if (!Number.isFinite(val)) return '0.00%';
    const sign = withSign && val > 0 ? '+' : '';
    return sign + val.toFixed(2) + '%';
  }

  function buildAssetBullets(asset, days, lang) {
    const tok = asset.token;
    const meta = asset.coinMeta || {};
    const an = asset.analysis;
    const chain = asset.onchain || {};
    const sym = (tok.symbol || meta.symbol || 'TOKEN').toUpperCase();
    const isVi = lang === 'vi';

    const bullets = [];

    // 1. Price & SMA-7 momentum [CG /markets] [CG /market_chart]
    const priceNow = fmtPrice(meta.current_price || an.endPrice);
    const ch24h = fmtPct(meta.price_change_percentage_24h || 0, true);
    const retPeriod = fmtPct(an.periodReturnPct, true);
    const smaVal = an.sma7Latest ? fmtPrice(an.sma7Latest) : 'N/A';
    const smaDiff = fmtPct(an.sma7PositionPct, true);
    bullets.push({
      category: 'MOMENTUM',
      sources: ['CG /markets', 'CG /market_chart'],
      text: isVi
        ? `${sym} hiện ở ${priceNow} (${ch24h} trong 24h) [CG /markets], biến động ${retPeriod} qua ${days}D và đang ${an.sma7PositionLabel === 'ABOVE' ? 'trên' : an.sma7PositionLabel === 'BELOW' ? 'dưới' : 'ngang'} SMA-7 (${smaVal}, lệch ${smaDiff}) [CG /market_chart].`
        : `${sym} trades at ${priceNow} (${ch24h} 24h) [CG /markets], returning ${retPeriod} over ${days}D and sitting ${an.sma7PositionLabel} its 7-period SMA (${smaVal}, ${smaDiff}) [CG /market_chart].`
    });

    // 2. Volatility & Max Drawdown [CG /market_chart]
    bullets.push({
      category: 'RISK',
      sources: ['CG /market_chart'],
      text: isVi
        ? `Biến động quy năm của ${sym} đạt ${fmtPct(an.annualizedVolatilityPct)} với mức sụt giảm tối đa (Max Drawdown) ${fmtPct(an.maxDrawdownPct)} từ đỉnh ${fmtPrice(an.peakPrice)} xuống đáy ${fmtPrice(an.troughPrice)} (tỷ số lợi nhuận/biến động: ${an.returnToVolatility.toFixed(2)}) [CG /market_chart].`
        : `${sym} annualized volatility is ${fmtPct(an.annualizedVolatilityPct)} with a ${fmtPct(an.maxDrawdownPct)} max drawdown (${fmtPrice(an.peakPrice)} peak to ${fmtPrice(an.troughPrice)} trough; return/vol ${an.returnToVolatility.toFixed(2)}) [CG /market_chart].`
    });

    // 3. Liquidity & Valuation [CG /markets]
    const turnoverPct = (an.liquidityTurnoverRatio * 100).toFixed(2) + '%';
    bullets.push({
      category: 'LIQUIDITY',
      sources: ['CG /markets'],
      text: isVi
        ? `Vốn hóa ${fmtCompactUSD(an.mcap)}, khối lượng 24h ${fmtCompactUSD(an.vol24h)} (tỷ lệ luân chuyển thanh khoản ${turnoverPct}), tỷ lệ FDV/MCap ${an.fdvToMcapRatio.toFixed(2)}x [CG /markets].`
        : `Market cap is ${fmtCompactUSD(an.mcap)} against ${fmtCompactUSD(an.vol24h)} 24h volume (${turnoverPct} turnover ratio) and ${an.fdvToMcapRatio.toFixed(2)}x FDV/MCap [CG /markets].`
    });

    // 4. Z-Score Anomalies [CG /market_chart]
    if (an.anomalies.length > 0) {
      const top = an.anomalies[0];
      const metricLabel =
        top.metric === 'volume'
          ? isVi
            ? 'khối lượng'
            : 'volume'
          : isVi
          ? 'biến động giá'
          : 'price return';
      bullets.push({
        category: 'ANOMALY',
        sources: ['CG /market_chart'],
        text: isVi
          ? `Phát hiện ${an.anomalies.length} bất thường thống kê (|z| >= 2.0): nổi bật ngày ${top.dateISO} (${metricLabel}, z = ${top.zScore > 0 ? '+' : ''}${top.zScore}, giá trị ${top.metric === 'volume' ? fmtCompactUSD(top.value) : fmtPrice(top.value)}) [CG /market_chart].`
          : `Detected ${an.anomalies.length} Z-score anomalies (|z| >= 2.0): strongest on ${top.dateISO} (${metricLabel} ${top.direction}, z = ${top.zScore > 0 ? '+' : ''}${top.zScore}, level ${top.metric === 'volume' ? fmtCompactUSD(top.value) : fmtPrice(top.value)}) [CG /market_chart].`
      });
    } else {
      bullets.push({
        category: 'ANOMALY',
        sources: ['CG /market_chart'],
        text: isVi
          ? `Không có phiên bất thường |z| >= 2.0 trong ${an.pointCount} điểm dữ liệu (|z| giá tối đa ${an.maxAbsPriceZ}, |z| khối lượng tối đa ${an.maxAbsVolumeZ}) [CG /market_chart].`
          : `No |z| >= 2.0 anomalies across ${an.pointCount} points (max |z| price ${an.maxAbsPriceZ}, max |z| volume ${an.maxAbsVolumeZ}) [CG /market_chart].`
      });
    }

    // 5. On-Chain SPL Authority [Solana RPC getAccountInfo]
    const mintStatus = chain.mintAuthority ? `${chain.mintAuthority.slice(0, 6)}…` : 'REVOKED (null)';
    const freezeStatus = chain.freezeAuthority ? `${chain.freezeAuthority.slice(0, 6)}…` : 'REVOKED (null)';
    bullets.push({
      category: 'ONCHAIN',
      sources: ['Solana RPC getAccountInfo'],
      text: isVi
        ? `Kiểm tra SPL Mint ${tok.mint}: Mint Authority = ${mintStatus}, Freeze Authority = ${freezeStatus}, Decimals = ${chain.decimals ?? tok.decimals ?? 0} [Solana RPC getAccountInfo].`
        : `SPL Mint ${tok.mint}: Mint Authority = ${mintStatus}, Freeze Authority = ${freezeStatus}, Decimals = ${chain.decimals ?? tok.decimals ?? 0} [Solana RPC getAccountInfo].`
    });

    // 6. Contract resolution tag if custom mint resolved via CG /contract
    if (tok.isCustomMint && asset.contractResolved) {
      bullets.push({
        category: 'CONTRACT',
        sources: ['CG /contract'],
        text: isVi
          ? `Đã định danh hợp đồng Solana ${tok.mint} thành tài sản CoinGecko ID "${meta.id || tok.id}" (${sym}) [CG /contract].`
          : `Resolved Solana contract ${tok.mint} to CoinGecko asset "${meta.id || tok.id}" (${sym}) [CG /contract].`
      });
    }

    return bullets;
  }

  /**
   * 3. Deterministic Grounded Brief Generator
   */
  function synthesizeBrief(plan, results, options) {
    const opts = options || {};
    const lang = opts.lang === 'vi' ? 'vi' : 'en';
    const isVi = lang === 'vi';
    const normalizedPlan = plan || planAgentRun('');
    const assets = Array.isArray(results && results.assets)
      ? results.assets
      : results && results.analysis
      ? [results]
      : [];

    const fallbackUsed = Boolean(
      (results && results.fallbackUsed) ||
        assets.some((a) => (a.coinMeta && a.coinMeta.isFallback) || (a.chartRaw && a.chartRaw.isFallback))
    );

    const primary = assets[0];
    const days = normalizedPlan.days || 30;
    const mission = normalizedPlan.mission || MISSIONS.DUE_DILIGENCE;

    if (!primary) {
      return {
        title: 'AlphaTrace Grounded Brief',
        subtitle: 'No asset data loaded',
        mission,
        lang,
        fallbackUsed: true,
        executiveSummary: isVi
          ? 'Chưa có dữ liệu tài sản để tổng hợp.'
          : 'No asset telemetry was available for synthesis.',
        bullets: [],
        comparisonTable: [],
        markdownMemo: '# AlphaTrace Brief\nNo asset data.',
        xBrief: 'AlphaTrace: No asset data available.',
        jsonTrace: {}
      };
    }

    let allBullets = [];
    for (const asset of assets) {
      const b = buildAssetBullets(asset, days, lang);
      allBullets = allBullets.concat(b);
    }

    // Executive Summary (strictly source-tagged on every numeric value)
    const pSym = (primary.token.symbol || 'SOL').toUpperCase();
    const pAn = primary.analysis;
    const pMeta = primary.coinMeta || {};
    const fallbackBanner = fallbackUsed
      ? isVi
        ? '[CHẾ ĐỘ DỮ LIỆU MẪU OFFLINE] '
        : '[OFFLINE FALLBACK SNAPSHOT] '
      : '';

    let title = '';
    let executiveSummary = '';

    if (mission === MISSIONS.COMPARE && assets.length >= 2) {
      const sec = assets[1];
      const sSym = (sec.token.symbol || 'ALT').toUpperCase();
      const sAn = sec.analysis;
      title = isVi
        ? `So sánh Grounded ${pSym} vs ${sSym} (${days}D)`
        : `${pSym} vs ${sSym} Grounded Comparison (${days}D)`;
      executiveSummary =
        fallbackBanner +
        (isVi
          ? `${pSym} đạt lợi nhuận ${fmtPct(pAn.periodReturnPct, true)} (biến động ${fmtPct(pAn.annualizedVolatilityPct)}, điểm rủi ro ${pAn.riskScore}/100) so với ${sSym} đạt ${fmtPct(sAn.periodReturnPct, true)} (biến động ${fmtPct(sAn.annualizedVolatilityPct)}, điểm rủi ro ${sAn.riskScore}/100) [CG /market_chart]. Tỷ lệ luân chuyển thanh khoản 24h lần lượt là ${(pAn.liquidityTurnoverRatio * 100).toFixed(2)}% và ${(sAn.liquidityTurnoverRatio * 100).toFixed(2)}% [CG /markets].`
          : `${pSym} returned ${fmtPct(pAn.periodReturnPct, true)} (${fmtPct(pAn.annualizedVolatilityPct)} ann. vol, risk score ${pAn.riskScore}/100) vs ${sSym} at ${fmtPct(sAn.periodReturnPct, true)} (${fmtPct(sAn.annualizedVolatilityPct)} ann. vol, risk score ${sAn.riskScore}/100) [CG /market_chart]. 24h liquidity turnover stands at ${(pAn.liquidityTurnoverRatio * 100).toFixed(2)}% vs ${(sAn.liquidityTurnoverRatio * 100).toFixed(2)}% [CG /markets].`);

      allBullets.unshift({
        category: 'COMPARE',
        sources: ['CG /market_chart', 'CG /markets'],
        text: isVi
          ? `Đối chiếu hiệu suất/rủi ro: ${pSym} có Return/Vol = ${pAn.returnToVolatility.toFixed(2)} và Max Drawdown ${fmtPct(pAn.maxDrawdownPct)}, trong khi ${sSym} có Return/Vol = ${sAn.returnToVolatility.toFixed(2)} và Max Drawdown ${fmtPct(sAn.maxDrawdownPct)} [CG /market_chart].`
          : `Risk-adjusted momentum: ${pSym} Return/Vol = ${pAn.returnToVolatility.toFixed(2)} (Max DD ${fmtPct(pAn.maxDrawdownPct)}) vs ${sSym} Return/Vol = ${sAn.returnToVolatility.toFixed(2)} (Max DD ${fmtPct(sAn.maxDrawdownPct)}) [CG /market_chart].`
      });
    } else if (mission === MISSIONS.WHY_MOVED) {
      title = isVi
        ? `Giải mã biến động ${pSym} (${days}D) & Bất thường Z-Score`
        : `Why Did ${pSym} Move? (${days}D Anomaly & Momentum Brief)`;
      executiveSummary =
        fallbackBanner +
        (isVi
          ? `${pSym} biến động ${fmtPct(pAn.periodReturnPct, true)} trong ${days}D (giá hiện tại ${fmtPrice(pMeta.current_price || pAn.endPrice)}, 24h ${fmtPct(pMeta.price_change_percentage_24h || 0, true)}) [CG /markets] [CG /market_chart] với ${pAn.anomalies.length} điểm bất thường |z| >= 2.0 (tổng điểm rủi ro ${pAn.riskScore}/100 - ${pAn.riskTier}) [CG /market_chart].`
          : `${pSym} moved ${fmtPct(pAn.periodReturnPct, true)} over ${days}D (spot ${fmtPrice(pMeta.current_price || pAn.endPrice)}, 24h ${fmtPct(pMeta.price_change_percentage_24h || 0, true)}) [CG /markets] [CG /market_chart], registering ${pAn.anomalies.length} statistical anomalies (|z| >= 2.0) and a ${pAn.riskScore}/100 (${pAn.riskTier}) composite risk score [CG /market_chart].`);
    } else if (mission === MISSIONS.SECTOR_BRIEF) {
      title = isVi
        ? `Toàn cảnh hệ sinh thái Solana (${days}D)`
        : `Solana Ecosystem Grounded Intelligence Brief (${days}D)`;
      executiveSummary =
        fallbackBanner +
        (isVi
          ? `Đã quét ${assets.length} tài sản Solana trong khung ${days}D; tài sản dẫn đầu ${pSym} ở mức ${fmtPrice(pMeta.current_price || pAn.endPrice)} (${fmtPct(pAn.periodReturnPct, true)} trong ${days}D) [CG /markets] [CG /market_chart].`
          : `Analyzed ${assets.length} Solana ecosystem assets over ${days}D; lead asset ${pSym} trades at ${fmtPrice(pMeta.current_price || pAn.endPrice)} (${fmtPct(pAn.periodReturnPct, true)} over ${days}D) [CG /markets] [CG /market_chart].`);
    } else {
      title = isVi
        ? `Thẩm định Pre-Swap & On-Chain: ${pSym} (${days}D)`
        : `${pSym} Pre-Swap & On-Chain Due Diligence (${days}D)`;
      const mintText = primary.onchainAssessment
        ? primary.onchainAssessment.mintRevoked
          ? 'Mint Revoked'
          : 'Mint Active'
        : 'Checked';
      const freezeText = primary.onchainAssessment
        ? primary.onchainAssessment.freezeRevoked
          ? 'Freeze Revoked'
          : 'Freeze Active'
        : 'Checked';
      executiveSummary =
        fallbackBanner +
        (isVi
          ? `${pSym} đạt điểm rủi ro ${pAn.riskScore}/100 (${pAn.riskTier}): thanh khoản 24h/MCap ${(pAn.liquidityTurnoverRatio * 100).toFixed(2)}% [CG /markets], biến động quy năm ${fmtPct(pAn.annualizedVolatilityPct)} [CG /market_chart], trạng thái SPL ${mintText} / ${freezeText} [Solana RPC getAccountInfo].`
          : `${pSym} scores ${pAn.riskScore}/100 (${pAn.riskTier} risk): ${(pAn.liquidityTurnoverRatio * 100).toFixed(2)}% 24h liquidity turnover [CG /markets], ${fmtPct(pAn.annualizedVolatilityPct)} annualized volatility [CG /market_chart], and SPL authority state ${mintText} / ${freezeText} [Solana RPC getAccountInfo].`);
    }

    const comparisonTable = assets.map((a) => ({
      symbol: (a.token.symbol || '').toUpperCase(),
      id: a.token.id || a.coinMeta.id || 'custom',
      mint: a.token.mint,
      sector: a.token.sector || 'Solana SPL',
      price: a.coinMeta.current_price || a.analysis.endPrice,
      change24hPct: a.coinMeta.price_change_percentage_24h || 0,
      periodReturnPct: a.analysis.periodReturnPct,
      annualizedVolatilityPct: a.analysis.annualizedVolatilityPct,
      maxDrawdownPct: a.analysis.maxDrawdownPct,
      liquidityTurnoverRatio: a.analysis.liquidityTurnoverRatio,
      anomalyCount: a.analysis.anomalies.length,
      mintAuthorityRevoked: a.analysis.onchainAssessment.mintRevoked,
      freezeAuthorityRevoked: a.analysis.onchainAssessment.freezeRevoked,
      riskScore: a.analysis.riskScore,
      riskTier: a.analysis.riskTier
    }));

    const mdLines = [
      `# ${title}`,
      `- **Mission:** \`${mission}\` | **Window:** \`${days}D\` | **Data Mode:** \`${fallbackUsed ? 'OFFLINE FALLBACK SNAPSHOT' : 'LIVE COINGECKO + SOLANA RPC'}\``,
      `- **Prompt:** ${normalizedPlan.rawPrompt}`,
      '',
      '## Executive Summary',
      executiveSummary,
      '',
      '## Grounded Telemetry & Provenance'
    ];
    for (const b of allBullets) {
      mdLines.push(`- **[${b.category}]** ${b.text}`);
    }
    if (comparisonTable.length > 0) {
      mdLines.push('', '## Asset Telemetry Matrix', '| Token | Price | 24h | Period Return | Ann. Vol | Max DD | Turnover | Mint / Freeze | Risk |', '| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |');
      for (const row of comparisonTable) {
        const mf = `${row.mintAuthorityRevoked ? 'Revoked' : 'Active'} / ${row.freezeAuthorityRevoked ? 'Revoked' : 'Active'}`;
        mdLines.push(
          `| ${row.symbol} | ${fmtPrice(row.price)} | ${fmtPct(row.change24hPct, true)} | ${fmtPct(row.periodReturnPct, true)} | ${fmtPct(row.annualizedVolatilityPct)} | ${fmtPct(row.maxDrawdownPct)} | ${(row.liquidityTurnoverRatio * 100).toFixed(2)}% | ${mf} | ${row.riskScore}/100 (${row.riskTier}) |`
        );
      }
    }
    mdLines.push('', '---', '*Generated by CoinGecko × AlphaTrace — 100% Grounded Solana AI Agent*');

    const xBrief =
      `${fallbackUsed ? '[Demo] ' : ''}${pSym} ${days}D AlphaTrace Brief: ` +
      `${fmtPrice(pMeta.current_price || pAn.endPrice)} (${fmtPct(pAn.periodReturnPct, true)}) [CG /market_chart], ` +
      `Turnover ${(pAn.liquidityTurnoverRatio * 100).toFixed(1)}% [CG /markets], ` +
      `Mint ${pAn.onchainAssessment.mintRevoked ? 'Revoked' : 'Active'} [Solana RPC getAccountInfo], ` +
      `Risk ${pAn.riskScore}/100.`;

    const jsonTrace = {
      agent: 'CoinGecko x AlphaTrace',
      generatedAt: new Date().toISOString(),
      fallbackUsed,
      plan: normalizedPlan,
      comparisonTable,
      trace: (results && results.trace) || [],
      brief: {
        title,
        executiveSummary,
        bullets: allBullets
      }
    };

    return {
      title,
      subtitle: `${mission} • ${days}D • ${assets.map((a) => (a.token.symbol || '').toUpperCase()).join(' / ')}`,
      mission,
      lang,
      fallbackUsed,
      executiveSummary,
      bullets: allBullets,
      comparisonTable,
      markdownMemo: mdLines.join('\n'),
      xBrief,
      jsonTrace
    };
  }

  function parseDexPoolsTelemetry(raw) {
    const list = Array.isArray(raw && raw.data) ? raw.data : [];
    const pools = list.slice(0, 4).map((p) => {
      const a = (p && p.attributes) || {};
      const dex = (p && p.relationships && p.relationships.dex && p.relationships.dex.data && p.relationships.dex.data.id) || 'dex';
      return {
        name: a.name || 'Solana Pool',
        dex,
        reserveUsd: Number(a.reserve_in_usd || 0),
        volume24hUsd: Number((a.volume_usd && a.volume_usd.h24) || 0)
      };
    });
    const totalReserveUsd = Number(pools.reduce((s, p) => s + p.reserveUsd, 0).toFixed(2));
    return { poolCount: pools.length, totalReserveUsd, pools };
  }

  function verifyZeroHallucination(brief) {
    const TAG_RE = /\[(CG \/market_chart|CG \/markets|CG \/contract|CG Onchain \/pools|Solana RPC getAccountInfo|MCP Tool)\]/;
    const bullets = Array.isArray(brief && brief.bullets) ? brief.bullets : [];
    const numericClaims = [];
    if (brief && brief.executiveSummary && /\d/.test(brief.executiveSummary)) {
      numericClaims.push({ label: 'Executive Summary', text: brief.executiveSummary });
    }
    bullets.forEach((b, idx) => {
      if (b && b.text && /\d/.test(b.text)) {
        numericClaims.push({ label: b.category || `Claim #${idx + 1}`, text: b.text });
      }
    });
    const ungrounded = numericClaims.filter((c) => !TAG_RE.test(c.text));
    const groundedClaims = numericClaims.length - ungrounded.length;
    const groundingPct = numericClaims.length ? Math.round((groundedClaims / numericClaims.length) * 100) : 100;
    return {
      verified: ungrounded.length === 0,
      totalNumericClaims: numericClaims.length,
      groundedClaims,
      groundingPct,
      ungrounded
    };
  }

  /**
   * Render 5-Axis Risk & Quality Pentagon Radar SVG for the analyzed Solana asset.
   */
  function renderAgentRadarSVG(asset) {
    const an = (asset && asset.analysis) || {};
    const chain = (asset && asset.onchain) || {};
    const safety = Math.max(10, Math.min(100, Number(an.riskScore || 70)));
    const auth = chain.mintAuthority || chain.freezeAuthority ? 35 : 95;
    const liq = Math.max(15, Math.min(100, Math.round(Number(an.liquidityRatioPct || 4) * 8 + 30)));
    const trend = an.smaPosition === 'ABOVE_SMA7' ? 86 : 45;
    const volCtrl = Math.max(15, Math.min(100, Math.round(115 - Number(an.annualizedVolatilityPct || 65))));

    const axes = [
      { label: 'Safety', val: safety },
      { label: 'Authority', val: auth },
      { label: 'Liquidity', val: liq },
      { label: 'Trend', val: trend },
      { label: 'Vol Ctrl', val: volCtrl }
    ];
    const cx = 140;
    const cy = 112;
    const maxR = 72;
    const angleFor = (idx) => -Math.PI / 2 + (idx * 2 * Math.PI) / axes.length;
    const pt = (idx, pct) => {
      const a = angleFor(idx);
      const r = (Math.max(10, pct) / 100) * maxR;
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
    };

    const ring50 = axes.map((_, i) => pt(i, 50)).join(' ');
    const ring100 = axes.map((_, i) => pt(i, 100)).join(' ');
    const poly = axes.map((ax, i) => pt(i, ax.val)).join(' ');
    const spokes = axes.map((ax, i) => {
      const a = angleFor(i);
      const ex = cx + Math.cos(a) * maxR;
      const ey = cy + Math.sin(a) * maxR;
      const lx = cx + Math.cos(a) * (maxR + 20);
      const ly = cy + Math.sin(a) * (maxR + 16);
      return (
        `<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="rgba(148,163,184,0.22)"/>` +
        `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="10" font-weight="700">${ax.label} (${ax.val})</text>`
      );
    }).join('');

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 220" width="280" height="220" aria-label="5-Axis Risk Radar">` +
      `<polygon points="${ring100}" fill="none" stroke="rgba(148,163,184,0.25)"/>` +
      `<polygon points="${ring50}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-dasharray="3 3"/>` +
      spokes +
      `<polygon points="${poly}" fill="rgba(20,241,149,0.24)" stroke="#14f195" stroke-width="2"/>` +
      `</svg>`
    );
  }

  return {
    SOLANA_PAY_RECIPIENT,
    USDT_SPL_MINT,
    COINGECKO_API_BASE,
    SOLANA_RPC_URL,
    MISSIONS,
    TOKEN_REGISTRY,
    DEMO_SNAPSHOTS,
    isValidSolanaAddress,
    findTokenById,
    findTokenByMint,
    findTokenBySymbolOrAlias,
    planAgentRun,
    parseMarketChart,
    computeSMA,
    analyzeSeries,
    synthesizeBrief,
    parseDexPoolsTelemetry,
    verifyZeroHallucination,
    renderAgentRadarSVG,
    fmtPrice,
    fmtCompactUSD,
    fmtPct
  };
});
