# CoinGecko × AlphaTrace — Grounded Solana Due-Diligence & Anomaly AI Agent

Built for the **Long Tail Hackathon — Track: `AI Agents with CoinGecko Data`**.

AlphaTrace is a **100% client-side, zero-external-CDN** Solana AI intelligence agent that turns natural-language questions into deterministic, citation-grounded due-diligence briefs backed by live **CoinGecko API v3** and **Solana RPC (`solana-rpc.publicnode.com`)**.

## Core Capabilities

1. **Intent & Entity Planner (`agent_engine.js` → `planAgentRun`)**
   - Classifies prompts into `WHY_MOVED`, `DUE_DILIGENCE`, `COMPARE`, or `SECTOR_BRIEF`.
   - Extracts Solana token symbols (`SOL`, `JUP`, `RAY`, `JTO`, `PYTH`, `WIF`, `BONK`, `USDC`, `USDT`, `RENDER`, `HNT`, `ORCA`, `MSOL`), CoinGecko IDs, and raw Base58 SPL Mint addresses, plus `7D` / `30D` / `90D` windows.

2. **Live 4-Step Agent Execution Trace (`app.js`)**
   - **Step 1 — `PLANNER`:** Resolves mission, window, and target SPL mints.
   - **Step 2 — `COINGECKO`:** Queries `/api/v3/coins/markets`, `/api/v3/coins/{id}/market_chart`, and `/api/v3/coins/solana/contract/{mint}` (for custom SPL mints). Automatically falls back to clearly labeled `DEMO_SNAPSHOTS` if offline or rate-limited (`HTTP 429`).
   - **Step 3 — `SOLANA_RPC`:** Queries `https://solana-rpc.publicnode.com` (`getAccountInfo`, `jsonParsed`) to inspect live `mintAuthority`, `freezeAuthority`, `decimals`, and `supply`.
   - **Step 4 — `SYNTHESIS`:** Computes deterministic metrics and generates citation-tagged memos (with optional BYOK Gemini/OpenAI narrative polish stored strictly in browser `localStorage`).
   - Every step displays exact HTTP status, latency in `ms`, and an expandable JSON payload inspector.

3. **Grounded Math & Z-Score Anomaly Engine (`analyzeSeries`)**
   - Period return, 7-period SMA & relative position, Max Drawdown, annualized volatility, return-to-volatility ratio, liquidity turnover (`vol24h / mcap`), FDV/MCap ratio.
   - Price-return & volume Z-score outlier detection (`|z| >= 2.0`) rendered on an inline SVG sparkline chart.
   - Composite risk score (`0–100`) combining volatility, drawdown, turnover, anomalies, and on-chain SPL Mint/Freeze authority status.

4. **Zero-Hallucination Self-Verification & Live MCP Server (`verifyZeroHallucination`, `/.netlify/functions/coingecko-solana-mcp`)**
   - Automatically verifies 100% of numerical claims against `[CG /market_chart]`, `[CG /markets]`, `[CG /contract]`, `[Solana RPC getAccountInfo]` provenance tags.
   - Connects directly to a live **JSON-RPC 2.0 Streamable HTTP MCP Server** (`audit_solana_mint`, `get_solana_dex_pools`, `get_coingecko_market_chart`, `audit_solana_wallet_risk`) and includes a **60s Autonomous Watchdog** loop.
   - Exports: **Markdown Memo (`.md`)**, **JSON Execution Trace (`.json`)**, and **Copy X Brief**.
   - Includes offline **Solana Pay Support QR** modal (`../../qr.js` with local `./qr.js` standalone fallback) paying `B3mwfJubaDurM3TPLo2kdg2NVjLNzgwZNtoxjhtAPkcy`.

## Quick Start & Deployment

- **Local Browser:** Open `index.html` directly or serve the folder with any static server (`npx serve .` or `python -m http.server`).
- **Standalone Netlify / GitHub Pages:** Deploy the `opportunities/coingecko-ai-agent/` folder as the publish directory — zero build step, zero external CDN dependencies.

## Verification & Unit Tests

```bash
node --check agent_engine.js
node --check app.js
node --check qr.js
node test_agent.js
```

## Security Notice

- No private keys or wallet secrets are ever stored or requested.
- Optional CoinGecko Demo keys and BYOK LLM keys live strictly in browser `localStorage`.

- **Live MCP Console v5 (`/.netlify/functions/coingecko-solana-mcp`):** Exposes **7 JSON-RPC 2.0 MCP tools** (`audit_solana_mint` with native Wrapped SOL support, `get_solana_dex_pools`, `get_coingecko_market_chart`, `audit_solana_wallet_risk` with CoinGecko USD portfolio valuation, `get_jupiter_swap_quote`, `scan_solana_ecosystem_anomalies`, and `get_solana_risk_parity_portfolio`), plus a **5-Axis Risk & Quality Pentagon Radar SVG**, autonomous MCP bridge dispatch during every agent run, Visual MCP Summary Cards, self-documenting `GET` manifest, 1-click **Copy MCP Client Config** JSON, and optional `ntfy.sh` push alerts on the 60s Watchdog.
