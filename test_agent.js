'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const AT = require('./agent_engine.js');
const QR = require('./qr.js');

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test('Required deliverable files exist and contain zero external CDN URLs', () => {
  const requiredFiles = [
    'index.html',
    'style.css',
    'app.js',
    'agent_engine.js',
    'qr.js',
    'README.md',
    '.env.example',
    'test_agent.js'
  ];
  for (const file of requiredFiles) {
    const fullPath = path.join(__dirname, file);
    assert.ok(fs.existsSync(fullPath), `Missing required file: ${file}`);
  }

  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
  assert.ok(!/https?:\/\/[^\s"']*(cdn|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)/i.test(html), 'index.html must have zero external CDN scripts/fonts');
  assert.ok(!/https?:\/\/[^\s"']*(cdn|fonts\.googleapis|fonts\.gstatic|unpkg|jsdelivr)/i.test(css), 'style.css must have zero external CDN imports/fonts');

  // Ensure Solana Pay recipient matches and no private key patterns exist
  assert.strictEqual(AT.SOLANA_PAY_RECIPIENT, 'B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy');
  const envEx = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
  assert.ok(envEx.includes('your_coingecko_demo_api_key_here'));
  assert.ok(!/BEGIN PRIVATE KEY|mnemonic|seed phrase/i.test(envEx));
});

test('planAgentRun classifies WHY_MOVED, DUE_DILIGENCE, COMPARE, and SECTOR_BRIEF accurately', () => {
  const pWhy = AT.planAgentRun('Why did SOL move over 30D & what are the Z-score anomalies?');
  assert.strictEqual(pWhy.mission, 'WHY_MOVED');
  assert.strictEqual(pWhy.days, 30);
  assert.strictEqual(pWhy.primaryToken.symbol, 'SOL');
  assert.strictEqual(pWhy.steps.length, 4);

  const pDD = AT.planAgentRun('Run full pre-swap & liquidity due diligence on JUP over 7D');
  assert.strictEqual(pDD.mission, 'DUE_DILIGENCE');
  assert.strictEqual(pDD.days, 7);
  assert.strictEqual(pDD.primaryToken.symbol, 'JUP');
  assert.strictEqual(pDD.primaryToken.id, 'jupiter-exchange-solana');

  const pCmp = AT.planAgentRun('Compare SOL vs JUP risk-adjusted momentum & turnover over 90d');
  assert.strictEqual(pCmp.mission, 'COMPARE');
  assert.strictEqual(pCmp.days, 90);
  assert.strictEqual(pCmp.tokens.length, 2);
  assert.strictEqual(pCmp.tokens[0].symbol, 'SOL');
  assert.strictEqual(pCmp.tokens[1].symbol, 'JUP');

  const pSec = AT.planAgentRun('Give me a Solana ecosystem sector rotation brief');
  assert.strictEqual(pSec.mission, 'SECTOR_BRIEF');
  assert.ok(pSec.tokens.length >= 3);
});

test('planAgentRun extracts known and custom Solana Base58 SPL mint addresses', () => {
  const pUsdc = AT.planAgentRun('Check EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v authorities');
  assert.strictEqual(pUsdc.primaryToken.symbol, 'USDC');
  assert.strictEqual(pUsdc.primaryToken.id, 'usd-coin');

  const customMint = '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs';
  const pCustom = AT.planAgentRun(`Inspect ${customMint} pre-swap risk`);
  assert.strictEqual(pCustom.mission, 'DUE_DILIGENCE');
  assert.strictEqual(pCustom.primaryToken.mint, customMint);
  assert.strictEqual(pCustom.primaryToken.isCustomMint, true);
  assert.strictEqual(pCustom.primaryToken.id, null);
});

test('analyzeSeries computes return, SMA-7, drawdown, volatility, turnover, Z-score anomalies & risk score', () => {
  const baseTs = Date.UTC(2026, 11, 1);
  const raw = { prices: [], market_caps: [], total_volumes: [] };
  for (let i = 0; i < 20; i++) {
    const ts = baseTs + i * 86400000;
    const price = i === 12 ? 148 : 100 + i * 0.5;
    const vol = i === 12 ? 8500000 : 1200000 + (i % 3) * 40000;
    raw.prices.push([ts, price]);
    raw.market_caps.push([ts, price * 1000000]);
    raw.total_volumes.push([ts, vol]);
  }

  const meta = {
    id: 'solana',
    symbol: 'sol',
    current_price: 109.5,
    market_cap: 109500000,
    fully_diluted_valuation: 130000000,
    total_volume: 12000000,
    price_change_percentage_24h: 3.1
  };
  const onchainRevoked = {
    mintAddress: 'So11111111111111111111111111111111111111112',
    mintAuthority: null,
    freezeAuthority: null,
    decimals: 9,
    supply: '589900000000000000'
  };

  const an = AT.analyzeSeries(raw, meta, onchainRevoked);
  assert.strictEqual(an.pointCount, 20);
  assert.ok(Math.abs(an.periodReturnPct - 9.5) < 1e-6);
  assert.ok(an.sma7Latest > 100);
  assert.ok(an.maxDrawdownPct > 20, `Expected maxDD > 20 due to spike/retrace, got ${an.maxDrawdownPct}`);
  assert.ok(an.annualizedVolatilityPct > 0);
  assert.ok(Math.abs(an.liquidityTurnoverRatio - 12000000 / 109500000) < 1e-6);
  assert.ok(an.anomalies.length >= 2, 'Should catch both price and volume |z| >= 2.0 anomalies');
  assert.ok(an.maxAbsPriceZ >= 2.0);
  assert.ok(an.maxAbsVolumeZ >= 2.0);
  assert.strictEqual(an.onchainAssessment.mintRevoked, true);
  assert.strictEqual(an.onchainAssessment.freezeRevoked, true);
  assert.ok(an.riskScore >= 0 && an.riskScore <= 100);

  // Active mint/freeze authority on non-stablecoin increases risk score
  const onchainMutable = {
    mintAddress: 'SomeCustomMint11111111111111111111111111111',
    mintAuthority: 'Admin11111111111111111111111111111111111111',
    freezeAuthority: 'Admin11111111111111111111111111111111111111',
    decimals: 6,
    supply: '1000000'
  };
  const anMutable = AT.analyzeSeries(raw, { symbol: 'custom', current_price: 109.5, market_cap: 109500000, total_volume: 12000000 }, onchainMutable);
  assert.ok(anMutable.riskScore > an.riskScore, 'Mutable mint/freeze authority must increase risk score');
  assert.strictEqual(anMutable.onchainAssessment.mintRevoked, false);
  assert.strictEqual(anMutable.onchainAssessment.freezeRevoked, false);
});

test('synthesizeBrief enforces explicit source citations on every numerical claim (EN & VI)', () => {
  const SOURCE_TAG_RE = /\[(CG \/market_chart|CG \/markets|CG \/contract|Solana RPC getAccountInfo)\]/;

  const plan = AT.planAgentRun('Compare SOL vs JUP risk-adjusted momentum & turnover');
  const assets = plan.tokens.map((tok) => {
    const coinMeta = AT.DEMO_SNAPSHOTS.marketsById[tok.id];
    const chartRaw = AT.DEMO_SNAPSHOTS.getChart(tok.id, plan.days);
    const onchain = AT.DEMO_SNAPSHOTS.getOnchain(tok.mint, tok);
    const series = AT.parseMarketChart(chartRaw);
    const analysis = AT.analyzeSeries(series, coinMeta, onchain);
    return {
      token: tok,
      coinMeta,
      chartRaw,
      series,
      analysis,
      onchain,
      onchainAssessment: analysis.onchainAssessment,
      usedFallback: true
    };
  });

  for (const lang of ['en', 'vi']) {
    const brief = AT.synthesizeBrief(plan, { assets, trace: [], fallbackUsed: true }, { lang });
    assert.strictEqual(brief.lang, lang);
    assert.strictEqual(brief.fallbackUsed, true);
    assert.ok(brief.comparisonTable.length === 2);
    assert.ok(brief.markdownMemo.includes('# '));
    assert.ok(brief.xBrief.length > 20);
    assert.ok(SOURCE_TAG_RE.test(brief.executiveSummary), `Executive summary missing source tag (${lang})`);

    for (const bullet of brief.bullets) {
      if (/\d/.test(bullet.text)) {
        assert.ok(
          SOURCE_TAG_RE.test(bullet.text),
          `Numerical bullet missing explicit source tag (${lang}): ${bullet.text}`
        );
      }
    }
  }
});

test('DEMO_SNAPSHOTS covers core tokens and QRCodeSVG generates valid Solana Pay SVG', () => {
  const coreIds = ['solana', 'jupiter-exchange-solana', 'usd-coin', 'raydium', 'bonk'];
  for (const id of coreIds) {
    assert.ok(AT.DEMO_SNAPSHOTS.marketsById[id], `Missing snapshot metadata for ${id}`);
    const chart = AT.DEMO_SNAPSHOTS.getChart(id, 30);
    assert.strictEqual(chart.prices.length, 31);
  }

  const uri = `solana:${AT.SOLANA_PAY_RECIPIENT}?amount=5&spl-token=${AT.USDT_SPL_MINT}`;
  const svg = QR.toSVG(uri, { margin: 2 });
  assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'));
  assert.ok(svg.includes('<rect'));
});

test('verifyZeroHallucination & parseDexPoolsTelemetry self-audit every claim cleanly', () => {
  const plan = AT.planAgentRun('Why did SOL move over 30D?');
  const tok = plan.primaryToken;
  const coinMeta = AT.DEMO_SNAPSHOTS.marketsById[tok.id];
  const chartRaw = AT.DEMO_SNAPSHOTS.getChart(tok.id, 30);
  const onchain = AT.DEMO_SNAPSHOTS.getOnchain(tok.mint, tok);
  const analysis = AT.analyzeSeries(AT.parseMarketChart(chartRaw), coinMeta, onchain);
  const brief = AT.synthesizeBrief(plan, {
    assets: [{ token: tok, coinMeta, chartRaw, series: AT.parseMarketChart(chartRaw), analysis, onchain, onchainAssessment: analysis.onchainAssessment, usedFallback: true }],
    trace: [],
    fallbackUsed: true
  }, { lang: 'en' });

  const auditOk = AT.verifyZeroHallucination(brief);
  assert.strictEqual(auditOk.verified, true);
  assert.strictEqual(auditOk.groundingPct, 100);

  const tampered = { executiveSummary: 'Price went to $99999 without citation.', bullets: [] };
  const auditFail = AT.verifyZeroHallucination(tampered);
  assert.strictEqual(auditFail.verified, false);
  assert.strictEqual(auditFail.ungrounded.length, 1);

  const pools = AT.parseDexPoolsTelemetry({
    data: [{ attributes: { name: 'SOL / USDC', reserve_in_usd: '25000000', volume_usd: { h24: '90000000' } }, relationships: { dex: { data: { id: 'orca' } } } }]
  });
  assert.strictEqual(pools.poolCount, 1);
  assert.strictEqual(pools.totalReserveUsd, 25000000);

  const radarSvg = AT.renderAgentRadarSVG({ analysis, onchain });
  assert.ok(radarSvg.includes('<svg') && radarSvg.includes('Safety') && radarSvg.includes('Liquidity'));
});

let passed = 0;
let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    passed += 1;
    console.log(`PASS: ${t.name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${t.name}\n  ${err && err.stack ? err.stack : err}`);
  }
}

console.log(`\nSummary: ${passed}/${tests.length} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
