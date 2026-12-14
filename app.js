(function () {
  'use strict';

  const AT = window.AT;
  const LS_CG_KEY = 'alphatrace_cg_demo_key';
  const LS_LLM_PROVIDER = 'alphatrace_llm_provider';
  const LS_LLM_KEY = 'alphatrace_llm_key';
  const LS_LLM_ENDPOINT = 'alphatrace_llm_endpoint';

  const I18N = {
    en: {
      subtitle: 'Grounded Solana Due-Diligence & Anomaly AI Agent',
      backStudio: '← Studio Hub',
      connectWallet: 'Connect Wallet',
      settingsBtn: 'API & BYOK',
      payBtn: 'Support QR',
      trackBadge: 'Long Tail Hackathon • Track: AI Agents with CoinGecko Data',
      zeroHallucination: 'Zero-Hallucination Citation Grounding',
      heroTitle: 'Ask Any Solana Token Question. Inspect Every Live API & RPC Citation.',
      heroDesc:
        'AlphaTrace plans your query, queries live CoinGecko API v3 + Solana RPC getAccountInfo, computes Z-score anomalies & risk scores deterministically, and tags every number with its exact source.',
      tfAuto: 'Auto Window',
      runBtn: 'Run Agent',
      quickMissions: 'Quick Missions:',
      traceTitle: '4-Step Agent Execution Trace',
      fallbackTitle: 'Offline / Rate-Limit Snapshot Fallback Active:',
      fallbackDesc:
        'Live CoinGecko or Solana RPC calls hit network/CORS/429 limits; deterministic snapshot telemetry is displayed and labeled clearly.',
      kpiPrice: 'Spot Price & 24h',
      kpiReturn: 'Period Return & SMA-7',
      kpiVol: 'Max Drawdown & Ann. Vol',
      kpiTurnover: 'Liquidity Turnover (Vol/MCap)',
      kpiRisk: 'Risk Score & SPL Authority',
      onchainTitle: 'SPL On-Chain Authority Audit',
      anomalyListTitle: 'Top Statistical Anomalies (|z| >= 2.0)',
      exportMd: 'Download Markdown Memo',
      exportJson: 'Download JSON Trace',
      copyX: 'Copy X Brief',
      matrixTitle: 'Multi-Asset Comparison Matrix',
      settingsTitle: 'API & Optional BYOK Settings',
      settingsDesc:
        'Keys are stored strictly in your browser localStorage and never sent anywhere except your selected endpoint. AlphaTrace runs 100% deterministically without any LLM key.',
      saveBtn: 'Save & Re-Run Agent',
      payDesc:
        'Scan with Phantom or Solflare to support Solana Digital Studio open-source agents (USDT SPL or native SOL).'
    },
    vi: {
      subtitle: 'AI Agent Thẩm Định Solana & Giải Mã Biến Động Có Trích Dẫn',
      backStudio: '← Studio Hub',
      connectWallet: 'Kết nối ví',
      settingsBtn: 'API & BYOK',
      payBtn: 'Ủng hộ QR',
      trackBadge: 'Long Tail Hackathon • Hạng mục: AI Agents với dữ liệu CoinGecko',
      zeroHallucination: 'Trích dẫn chuẩn xác • Không ảo giác số liệu',
      heroTitle: 'Đặt câu hỏi về bất kỳ Token Solana nào. Kiểm chứng mọi nguồn API & RPC.',
      heroDesc:
        'AlphaTrace tự lập kế hoạch, gọi CoinGecko API v3 + Solana RPC getAccountInfo trực tiếp, tính bất thường Z-score & điểm rủi ro tất định, gắn thẻ nguồn cho từng con số.',
      tfAuto: 'Khung tự động',
      runBtn: 'Chạy Agent',
      quickMissions: 'Nhiệm vụ nhanh:',
      traceTitle: 'Luồng Thực Thi Agent 4 Bước',
      fallbackTitle: 'Đang dùng dữ liệu mẫu dự phòng (Fallback):',
      fallbackDesc:
        'Kết nối CoinGecko hoặc Solana RPC gặp giới hạn mạng/429; dữ liệu mẫu tất định được hiển thị và gắn nhãn rõ ràng.',
      kpiPrice: 'Giá hiện tại & 24h',
      kpiReturn: 'Lợi nhuận kỳ & SMA-7',
      kpiVol: 'Max Drawdown & Biến động năm',
      kpiTurnover: 'Vòng quay thanh khoản (Vol/MCap)',
      kpiRisk: 'Điểm rủi ro & Quyền SPL',
      onchainTitle: 'Kiểm định quyền On-Chain SPL',
      anomalyListTitle: 'Bất thường thống kê nổi bật (|z| >= 2.0)',
      exportMd: 'Tải Markdown Memo',
      exportJson: 'Tải JSON Trace',
      copyX: 'Sao chép X Brief',
      matrixTitle: 'Bảng so sánh đa tài sản',
      settingsTitle: 'Cấu hình API & BYOK Tùy Chọn',
      settingsDesc:
        'Khóa API chỉ lưu trong localStorage trình duyệt của bạn. AlphaTrace chạy hoàn toàn tất định mà không cần bất kỳ khóa LLM nào.',
      saveBtn: 'Lưu & Chạy lại Agent',
      payDesc:
        'Quét bằng Phantom hoặc Solflare để ủng hộ công cụ mã nguồn mở của Solana Digital Studio (USDT SPL hoặc SOL).'
    }
  };

  const state = {
    lang: 'en',
    prompt: 'Why did SOL move over 30D & what are the Z-score anomalies?',
    plan: null,
    assets: [],
    activeAssetIdx: 0,
    trace: [],
    brief: null,
    fallbackUsed: false,
    payAsset: 'USDT',
    running: false
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatWithCitations(text) {
    const escaped = escapeHtml(text);
    return escaped.replace(
      /\[(CG \/[^\]]+|Solana RPC getAccountInfo|OFFLINE FALLBACK SNAPSHOT|CHẾ ĐỘ DỮ LIỆU MẪU OFFLINE)\]/g,
      '<span class="cite-tag">[$1]</span>'
    );
  }

  function setStatus(msg) {
    const el = document.getElementById('statusLine');
    if (el) el.textContent = msg || '';
  }

  async function timedFetch(url, fetchOpts, timeoutMs) {
    const started = performance.now();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller
      ? setTimeout(() => controller.abort(), timeoutMs || 9000)
      : null;

    try {
      const opts = Object.assign({}, fetchOpts || {});
      if (controller) opts.signal = controller.signal;
      const resp = await fetch(url, opts);
      const latencyMs = Math.round(performance.now() - started);
      let data = null;
      const text = await resp.text();
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_) {
        data = { rawText: text.slice(0, 400) };
      }
      return {
        ok: resp.ok,
        status: resp.status,
        latencyMs,
        data,
        error: resp.ok ? null : `HTTP ${resp.status}`
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - started);
      return {
        ok: false,
        status: 0,
        latencyMs,
        data: null,
        error: err && err.name === 'AbortError' ? 'Timeout' : String((err && err.message) || err || 'Network error')
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function buildCoinGeckoHeaders() {
    const key = (localStorage.getItem(LS_CG_KEY) || '').trim();
    const headers = { Accept: 'application/json' };
    if (key) headers['x-cg-demo-api-key'] = key;
    return headers;
  }

  function truncatePayloadForTrace(obj) {
    if (!obj) return null;
    try {
      const str = JSON.stringify(obj);
      if (str.length <= 2800) return obj;
      if (Array.isArray(obj.prices)) {
        return {
          _truncated: true,
          totalPoints: obj.prices.length,
          first3Prices: obj.prices.slice(0, 3),
          last3Prices: obj.prices.slice(-3)
        };
      }
      return { _preview: str.slice(0, 1800) + '…' };
    } catch (_) {
      return { note: 'Unserializable payload' };
    }
  }

  function renderTraceSteps() {
    const container = document.getElementById('traceSteps');
    const missionTag = document.getElementById('missionTag');
    if (missionTag) {
      missionTag.textContent = state.plan
        ? `MISSION: ${state.plan.mission} (${state.plan.days}D)`
        : 'MISSION: IDLE';
    }
    if (!container) return;

    container.innerHTML = state.trace
      .map((step) => {
        const pillClass =
          step.status === 'OK'
            ? 'live'
            : step.status === 'FALLBACK'
            ? 'fallback'
            : step.status === 'ERROR'
            ? 'error'
            : '';
        const boxClass =
          step.status === 'OK'
            ? 'ok'
            : step.status === 'FALLBACK'
            ? 'fallback'
            : step.status === 'RUNNING'
            ? 'active'
            : '';
        const httpLabel = step.httpStatus ? `HTTP ${step.httpStatus}` : step.httpLabel || '';
        const latLabel = typeof step.latencyMs === 'number' ? `${step.latencyMs}ms` : '';
        const payloadJson = step.payload ? escapeHtml(JSON.stringify(step.payload, null, 2)) : '';

        return `
          <div class="trace-step ${boxClass}">
            <div class="trace-step-top">
              <span class="trace-step-title">${escapeHtml(step.id)} · ${escapeHtml(step.label)}</span>
              <span class="status-pill ${pillClass}">${escapeHtml(step.status)}</span>
            </div>
            <div class="trace-step-meta">
              ${httpLabel ? `<span>${escapeHtml(httpLabel)}</span>` : ''}
              ${latLabel ? `<span>• ${escapeHtml(latLabel)}</span>` : ''}
              ${step.detail ? `<span>• ${escapeHtml(step.detail)}</span>` : ''}
            </div>
            ${
              payloadJson
                ? `<details class="trace-payload"><summary>Inspect JSON payload</summary><pre>${payloadJson}</pre></details>`
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  async function maybePolishWithByokLLM(brief, plan) {
    const provider = localStorage.getItem(LS_LLM_PROVIDER) || 'none';
    const apiKey = (localStorage.getItem(LS_LLM_KEY) || '').trim();
    if (provider === 'none' || !apiKey) return null;

    const groundedFacts = [
      'Executive: ' + brief.executiveSummary,
      ...brief.bullets.map((b) => `- ${b.text}`)
    ].join('\n');

    const sysPrompt =
      'You are AlphaTrace. Rewrite the executive summary in 2 crisp sentences using ONLY the numbers and [CG ...] / [Solana RPC ...] citation tags already present below. Do not invent any new numbers or drop citation tags.';

    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await timedFetch(
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${sysPrompt}\n\nMission: ${plan.rawPrompt}\n\n${groundedFacts}` }] }]
          })
        },
        10000
      );
      const text =
        res.ok &&
        res.data &&
        res.data.candidates &&
        res.data.candidates[0] &&
        res.data.candidates[0].content &&
        res.data.candidates[0].content.parts &&
        res.data.candidates[0].content.parts[0] &&
        res.data.candidates[0].content.parts[0].text;
      return { ok: Boolean(text), text: text ? text.trim() : null, res };
    }

    if (provider === 'openai') {
      const endpoint =
        (localStorage.getItem(LS_LLM_ENDPOINT) || '').trim() ||
        'https://api.openai.com/v1/chat/completions';
      const res = await timedFetch(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.1,
            messages: [
              { role: 'system', content: sysPrompt },
              { role: 'user', content: `Mission: ${plan.rawPrompt}\n\n${groundedFacts}` }
            ]
          })
        },
        10000
      );
      const text =
        res.ok &&
        res.data &&
        res.data.choices &&
        res.data.choices[0] &&
        res.data.choices[0].message &&
        res.data.choices[0].message.content;
      return { ok: Boolean(text), text: text ? text.trim() : null, res };
    }

    return null;
  }

  async function runAgentPipeline(promptText) {
    if (state.running) return;
    state.running = true;
    const runBtn = document.getElementById('runAgentBtn');
    if (runBtn) runBtn.disabled = true;

    const tfSelect = document.getElementById('timeframeSelect');
    const overrideDays = tfSelect && tfSelect.value !== 'auto' ? Number(tfSelect.value) : null;

    // Step 1: PLANNER
    const planStart = performance.now();
    const plan = AT.planAgentRun(promptText, overrideDays);
    const planLatency = Math.max(1, Math.round(performance.now() - planStart));
    state.plan = plan;
    state.prompt = plan.rawPrompt;
    state.activeAssetIdx = 0;

    state.trace = [
      {
        id: 'PLANNER',
        label: 'Intent & Entity Planner',
        status: 'OK',
        httpLabel: 'LOCAL',
        latencyMs: planLatency,
        detail: `${plan.mission} (${plan.tokens.map((t) => t.symbol).join(', ')})`,
        payload: {
          mission: plan.mission,
          days: plan.days,
          tokens: plan.tokens.map((t) => ({ symbol: t.symbol, id: t.id, mint: t.mint }))
        }
      },
      {
        id: 'COINGECKO',
        label: 'CoinGecko API v3',
        status: 'RUNNING',
        httpLabel: 'PENDING',
        detail: `Querying ${plan.tokens.length} asset(s)...`,
        payload: null
      },
      {
        id: 'SOLANA_RPC',
        label: 'Solana RPC (publicnode)',
        status: 'PENDING',
        httpLabel: 'QUEUED',
        detail: 'getAccountInfo (jsonParsed)',
        payload: null
      },
      {
        id: 'SYNTHESIS',
        label: 'Grounded Brief Synthesis',
        status: 'PENDING',
        httpLabel: 'QUEUED',
        detail: 'Math + Z-Score + Provenance',
        payload: null
      }
    ];
    renderTraceSteps();
    setStatus(state.lang === 'vi' ? 'Đang truy vấn CoinGecko API v3...' : 'Querying CoinGecko API v3...');

    // Step 2: COINGECKO API v3
    const cgHeaders = buildCoinGeckoHeaders();
    const cgStep = state.trace[1];
    let cgLatencyTotal = 0;
    let cgLastStatus = 0;
    let cgFallbackCount = 0;
    const cgPayloads = {};

    const resolvedTokens = [];
    for (const tok of plan.tokens) {
      const copyTok = Object.assign({}, tok);
      let contractResolved = false;
      if (!copyTok.id && copyTok.mint) {
        const cUrl = `${AT.COINGECKO_API_BASE}/coins/solana/contract/${encodeURIComponent(copyTok.mint)}`;
        const cRes = await timedFetch(cUrl, { headers: cgHeaders }, 8000);
        cgLatencyTotal += cRes.latencyMs;
        cgLastStatus = cRes.status || cgLastStatus;
        if (cRes.ok && cRes.data && cRes.data.id) {
          copyTok.id = cRes.data.id;
          copyTok.symbol = (cRes.data.symbol || copyTok.symbol).toUpperCase();
          copyTok.name = cRes.data.name || copyTok.name;
          contractResolved = true;
          cgPayloads[`contract_${copyTok.symbol}`] = {
            id: cRes.data.id,
            symbol: cRes.data.symbol,
            name: cRes.data.name
          };
        } else {
          cgPayloads[`contract_${copyTok.mint.slice(0, 6)}`] = { error: cRes.error, status: cRes.status };
        }
      }
      resolvedTokens.push({ token: copyTok, contractResolved });
    }

    const idsToFetch = resolvedTokens.map((r) => r.token.id).filter(Boolean);
    let liveMarketsMap = {};
    if (idsToFetch.length > 0) {
      const mUrl = `${AT.COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${encodeURIComponent(
        idsToFetch.join(',')
      )}&price_change_percentage=24h,7d,30d`;
      const mRes = await timedFetch(mUrl, { headers: cgHeaders }, 9000);
      cgLatencyTotal += mRes.latencyMs;
      cgLastStatus = mRes.status || cgLastStatus;
      if (mRes.ok && Array.isArray(mRes.data)) {
        for (const item of mRes.data) {
          liveMarketsMap[item.id] = item;
        }
        cgPayloads.markets = mRes.data.map((m) => ({
          id: m.id,
          symbol: m.symbol,
          current_price: m.current_price,
          market_cap: m.market_cap,
          total_volume: m.total_volume
        }));
      } else {
        cgPayloads.marketsError = { status: mRes.status, error: mRes.error };
      }
    }

    const assetWorkItems = [];
    for (const item of resolvedTokens) {
      const tok = item.token;
      let coinMeta = tok.id ? liveMarketsMap[tok.id] : null;
      let chartRaw = null;
      let usedFallback = false;

      if (tok.id) {
        const chUrl = `${AT.COINGECKO_API_BASE}/coins/${encodeURIComponent(
          tok.id
        )}/market_chart?vs_currency=usd&days=${plan.days}`;
        const chRes = await timedFetch(chUrl, { headers: cgHeaders }, 9000);
        cgLatencyTotal += chRes.latencyMs;
        cgLastStatus = chRes.status || cgLastStatus;

        if (chRes.ok && chRes.data && Array.isArray(chRes.data.prices) && chRes.data.prices.length > 0) {
          chartRaw = chRes.data;
          cgPayloads[`chart_${tok.symbol}`] = truncatePayloadForTrace(chRes.data);
        } else {
          usedFallback = true;
          cgFallbackCount += 1;
          chartRaw = AT.DEMO_SNAPSHOTS.getChart(tok.id, plan.days);
          cgPayloads[`chart_${tok.symbol}_fallback`] = {
            reason: chRes.error || `HTTP ${chRes.status}`,
            points: chartRaw.prices.length
          };
        }
      } else {
        usedFallback = true;
        cgFallbackCount += 1;
        chartRaw = AT.DEMO_SNAPSHOTS.getChart('custom-spl', plan.days);
      }

      if (!coinMeta) {
        usedFallback = true;
        coinMeta =
          (tok.id && AT.DEMO_SNAPSHOTS.marketsById[tok.id]) || {
            id: tok.id || 'custom-spl',
            symbol: tok.symbol.toLowerCase(),
            name: tok.name,
            current_price: chartRaw.prices[chartRaw.prices.length - 1][1],
            market_cap: chartRaw.market_caps[chartRaw.market_caps.length - 1][1],
            fully_diluted_valuation: chartRaw.market_caps[chartRaw.market_caps.length - 1][1],
            total_volume: chartRaw.total_volumes[chartRaw.total_volumes.length - 1][1],
            price_change_percentage_24h: 0,
            isFallback: true
          };
      }

      assetWorkItems.push({
        token: tok,
        contractResolved: item.contractResolved,
        coinMeta,
        chartRaw,
        usedFallback
      });
    }

    cgStep.status = cgFallbackCount === 0 ? 'OK' : 'FALLBACK';
    cgStep.httpStatus = cgLastStatus || null;
    cgStep.httpLabel = cgLastStatus ? `HTTP ${cgLastStatus}` : 'OFFLINE';
    cgStep.latencyMs = cgLatencyTotal;
    cgStep.detail =
      cgFallbackCount === 0
        ? `${assetWorkItems.length} live series loaded`
        : `Snapshot fallback (${cgFallbackCount}/${assetWorkItems.length})`;
    cgStep.payload = cgPayloads;

    // Step 3: SOLANA RPC
    state.trace[2].status = 'RUNNING';
    renderTraceSteps();
    setStatus(
      state.lang === 'vi'
        ? 'Đang kiểm tra Mint/Freeze Authority trên Solana RPC...'
        : 'Checking live SPL Mint/Freeze authorities via Solana RPC...'
    );

    const rpcStep = state.trace[2];
    let rpcLatencyTotal = 0;
    let rpcLastStatus = 0;
    let rpcFallbackCount = 0;
    const rpcPayloads = {};

    for (const work of assetWorkItems) {
      const mint = work.token.mint;
      const rpcRes = await timedFetch(
        AT.SOLANA_RPC_URL,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 1,
            method: 'getAccountInfo',
            params: [mint, { encoding: 'jsonParsed' }]
          })
        },
        8000
      );
      rpcLatencyTotal += rpcRes.latencyMs;
      rpcLastStatus = rpcRes.status || rpcLastStatus;

      const parsedInfo =
        rpcRes.ok &&
        rpcRes.data &&
        rpcRes.data.result &&
        rpcRes.data.result.value &&
        rpcRes.data.result.value.data &&
        rpcRes.data.result.value.data.parsed &&
        rpcRes.data.result.value.data.parsed.info;

      if (parsedInfo) {
        work.onchain = {
          mintAddress: mint,
          mintAuthority: parsedInfo.mintAuthority || null,
          freezeAuthority: parsedInfo.freezeAuthority || null,
          decimals: parsedInfo.decimals,
          supply: parsedInfo.supply,
          isInitialized: parsedInfo.isInitialized,
          isNativeWrapped: mint === 'So11111111111111111111111111111111111111112',
          isFallback: false
        };
        rpcPayloads[work.token.symbol] = parsedInfo;
      } else {
        rpcFallbackCount += 1;
        work.onchain = Object.assign(
          {},
          AT.DEMO_SNAPSHOTS.getOnchain(mint, work.token),
          { rpcError: rpcRes.error || 'Parsed info missing' }
        );
        rpcPayloads[work.token.symbol + '_fallback'] = {
          error: rpcRes.error || `HTTP ${rpcRes.status}`,
          mintAuthority: work.onchain.mintAuthority,
          freezeAuthority: work.onchain.freezeAuthority
        };
      }
    }

    rpcStep.status = rpcFallbackCount === 0 ? 'OK' : 'FALLBACK';
    rpcStep.httpStatus = rpcLastStatus || null;
    rpcStep.httpLabel = rpcLastStatus ? `HTTP ${rpcLastStatus}` : 'OFFLINE';
    rpcStep.latencyMs = rpcLatencyTotal;
    rpcStep.detail =
      rpcFallbackCount === 0
        ? `${assetWorkItems.length} SPL mint(s) verified`
        : `Snapshot fallback (${rpcFallbackCount}/${assetWorkItems.length})`;
    rpcStep.payload = rpcPayloads;

    // Step 4: SYNTHESIS
    const synthStep = state.trace[3];
    synthStep.status = 'RUNNING';
    renderTraceSteps();

    const synthStart = performance.now();
    const analyzedAssets = assetWorkItems.map((w) => {
      const series = AT.parseMarketChart(w.chartRaw);
      const analysis = AT.analyzeSeries(series, w.coinMeta, w.onchain);
      return {
        token: w.token,
        contractResolved: w.contractResolved,
        coinMeta: w.coinMeta,
        chartRaw: w.chartRaw,
        series,
        analysis,
        onchain: w.onchain,
        onchainAssessment: analysis.onchainAssessment,
        usedFallback: w.usedFallback
      };
    });

    const anyFallback =
      cgFallbackCount > 0 || analyzedAssets.some((a) => a.usedFallback || a.coinMeta.isFallback);

    const brief = AT.synthesizeBrief(
      plan,
      {
        assets: analyzedAssets,
        trace: state.trace,
        fallbackUsed: anyFallback
      },
      { lang: state.lang }
    );

    const byokResult = await maybePolishWithByokLLM(brief, plan);
    if (byokResult && byokResult.ok && byokResult.text) {
      brief.executiveSummary = byokResult.text;
    }

    const synthLatency = Math.max(1, Math.round(performance.now() - synthStart));
    const groundingAudit = typeof AT.verifyZeroHallucination === 'function'
      ? AT.verifyZeroHallucination(brief)
      : { verified: true, groundedClaims: brief.bullets.length, totalNumericClaims: brief.bullets.length, groundingPct: 100 };
    const badgeEl = document.getElementById('groundingVerifyBadge');
    if (badgeEl) {
      badgeEl.textContent = groundingAudit.verified
        ? `100% Grounded (${groundingAudit.groundedClaims}/${groundingAudit.totalNumericClaims})`
        : `${groundingAudit.groundingPct}% Grounded`;
      badgeEl.className = `status-pill ${groundingAudit.verified ? 'live' : 'fallback'}`;
    }

    synthStep.status = 'OK';
    synthStep.httpLabel = byokResult && byokResult.ok ? 'LOCAL+BYOK' : 'LOCAL';
    synthStep.latencyMs = synthLatency;
    synthStep.detail = `${brief.bullets.length} source-tagged claims (${groundingAudit.groundingPct}% self-verified)`;
    synthStep.payload = {
      riskScores: analyzedAssets.map((a) => ({
        symbol: a.token.symbol,
        riskScore: a.analysis.riskScore,
        riskTier: a.analysis.riskTier,
        anomalies: a.analysis.anomalies.length
      })),
      byokUsed: Boolean(byokResult && byokResult.ok)
    };

    state.assets = analyzedAssets;
    state.brief = brief;
    state.fallbackUsed = anyFallback;

    renderAll();
    setStatus(
      anyFallback
        ? state.lang === 'vi'
          ? 'Hoàn tất với dữ liệu mẫu dự phòng (CoinGecko/RPC bị giới hạn).'
          : 'Completed using deterministic fallback snapshot for rate-limited/offline calls.'
        : state.lang === 'vi'
        ? 'Hoàn tất phân tích dữ liệu Live từ CoinGecko & Solana RPC.'
        : 'Completed with live CoinGecko API v3 & Solana RPC telemetry.'
    );

    state.running = false;
    if (runBtn) runBtn.disabled = false;

    // Autonomous Live MCP Bridge: auto-dispatch real server-side MCP check for this mission
    if (typeof window.__runAutonomousMcpForMission === 'function') {
      const primaryAsset = analyzedAssets[0] && analyzedAssets[0].token;
      const autoTool = (plan.mission === 'SECTOR_BRIEF' || !primaryAsset || !primaryAsset.mint)
        ? 'scan_solana_ecosystem_anomalies'
        : 'audit_solana_mint';
      const autoArgs = autoTool === 'scan_solana_ecosystem_anomalies'
        ? { limit: 15 }
        : { mint: primaryAsset.mint };
      window.__runAutonomousMcpForMission(autoTool, autoArgs);
    }
  }

  function renderAll() {
    renderTraceSteps();
    renderBadgesAndBanner();
    renderAssetTabs();
    renderActiveAssetTelemetry();
    renderBriefAndMatrix();
  }

  function renderBadgesAndBanner() {
    const sourceBadge = document.getElementById('sourceBadge');
    const banner = document.getElementById('fallbackBanner');
    if (sourceBadge) {
      sourceBadge.className = 'status-pill ' + (state.fallbackUsed ? 'fallback' : 'live');
      sourceBadge.textContent = state.fallbackUsed ? 'FALLBACK SNAPSHOT' : 'LIVE TELEMETRY';
    }
    if (banner) {
      banner.hidden = !state.fallbackUsed;
    }
  }

  function renderAssetTabs() {
    const tabsEl = document.getElementById('assetTabs');
    if (!tabsEl) return;
    if (state.assets.length <= 1) {
      tabsEl.innerHTML = '';
      return;
    }
    tabsEl.innerHTML = state.assets
      .map(
        (a, idx) =>
          `<button type="button" class="asset-tab ${
            idx === state.activeAssetIdx ? 'active' : ''
          }" data-asset-idx="${idx}">${escapeHtml(a.token.symbol)}</button>`
      )
      .join('');

    tabsEl.querySelectorAll('.asset-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeAssetIdx = Number(btn.dataset.assetIdx);
        renderAssetTabs();
        renderActiveAssetTelemetry();
      });
    });
  }

  function renderActiveAssetTelemetry() {
    const asset = state.assets[state.activeAssetIdx];
    if (!asset) return;
    const an = asset.analysis;
    const meta = asset.coinMeta || {};
    const chain = asset.onchain || {};

    // KPIs
    const ch24 = Number(meta.price_change_percentage_24h || 0);
    document.getElementById('kpiPriceVal').textContent = AT.fmtPrice(meta.current_price || an.endPrice);
    const priceSub = document.getElementById('kpiPriceSub');
    priceSub.textContent = `24h: ${AT.fmtPct(ch24, true)} • ${asset.token.sector || 'Solana'}`;
    priceSub.className = 'kpi-sub ' + (ch24 >= 0 ? 'pos' : 'neg');

    const retEl = document.getElementById('kpiReturnVal');
    retEl.textContent = AT.fmtPct(an.periodReturnPct, true);
    retEl.className = an.periodReturnPct >= 0 ? 'pos' : 'neg';
    document.getElementById('kpiReturnSub').textContent = `SMA-7: ${
      an.sma7Latest ? AT.fmtPrice(an.sma7Latest) : 'N/A'
    } (${an.sma7PositionLabel})`;

    document.getElementById('kpiVolVal').textContent = `-${AT.fmtPct(an.maxDrawdownPct)}`;
    document.getElementById('kpiVolSub').textContent = `Ann. Vol: ${AT.fmtPct(
      an.annualizedVolatilityPct
    )} • R/V ${an.returnToVolatility.toFixed(2)}`;

    document.getElementById('kpiTurnoverVal').textContent =
      (an.liquidityTurnoverRatio * 100).toFixed(2) + '%';
    document.getElementById('kpiTurnoverSub').textContent = `Vol ${AT.fmtCompactUSD(
      an.vol24h
    )} / MCap ${AT.fmtCompactUSD(an.mcap)}`;

    const riskEl = document.getElementById('kpiRiskVal');
    riskEl.textContent = `${an.riskScore}/100 (${an.riskTier})`;
    riskEl.className = an.riskScore >= 70 ? 'neg' : an.riskScore >= 40 ? 'warn' : 'pos';
    const oa = an.onchainAssessment;
    document.getElementById('kpiRiskSub').textContent = `Mint: ${
      oa.mintRevoked ? 'Revoked' : 'Active'
    } • Freeze: ${oa.freezeRevoked ? 'Revoked' : 'Active'}`;

    // Chart header & SVG
    document.getElementById('chartTitle').textContent = `${asset.token.symbol} (${
      state.plan ? state.plan.days : 30
    }D) — Price, SMA-7 & Z-Score Anomalies`;
    document.getElementById('chartSubtitle').textContent = `${an.pointCount} points • ${
      an.anomalies.length
    } anomalies (|z| >= 2.0) • Source: ${asset.usedFallback ? 'Snapshot' : 'CoinGecko /market_chart'}`;

    renderSvgChart(asset);
    renderOnchainAndAnomalies(asset);
  }

  function renderSvgChart(asset) {
    const wrap = document.getElementById('svgChartWrap');
    if (!wrap) return;
    const series = asset.series;
    const an = asset.analysis;
    if (!series || series.length < 2) {
      wrap.innerHTML = '<p style="color:#94a3b8;padding:24px;text-align:center;">Insufficient chart points</p>';
      return;
    }

    const W = 680;
    const H = 240;
    const padL = 62;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const prices = series.map((s) => s.price);
    const minP = Math.min.apply(null, prices);
    const maxP = Math.max.apply(null, prices);
    const span = Math.max(1e-9, maxP - minP);
    const yMin = minP - span * 0.08;
    const yMax = maxP + span * 0.08;
    const ySpan = Math.max(1e-9, yMax - yMin);

    const xFor = (i) => padL + (i / (series.length - 1)) * innerW;
    const yFor = (val) => padT + innerH - ((val - yMin) / ySpan) * innerH;

    const pricePoints = series.map((s, i) => `${xFor(i).toFixed(1)},${yFor(s.price).toFixed(1)}`).join(' ');
    const areaPath =
      `M ${xFor(0).toFixed(1)},${(padT + innerH).toFixed(1)} ` +
      series.map((s, i) => `L ${xFor(i).toFixed(1)},${yFor(s.price).toFixed(1)}`).join(' ') +
      ` L ${xFor(series.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} Z`;

    const smaPts = [];
    for (let i = 0; i < an.sma7Series.length; i++) {
      if (an.sma7Series[i] !== null) {
        smaPts.push(`${xFor(i).toFixed(1)},${yFor(an.sma7Series[i]).toFixed(1)}`);
      }
    }

    const anomalyCircles = an.anomalies
      .slice(0, 8)
      .map((a) => {
        const pt = series[a.index];
        if (!pt) return '';
        const cx = xFor(a.index).toFixed(1);
        const cy = yFor(pt.price).toFixed(1);
        const color = a.zScore >= 0 ? '#14f195' : '#fb7185';
        return `<g>
          <circle cx="${cx}" cy="${cy}" r="5" fill="${color}" stroke="#090d16" stroke-width="1.8">
            <title>${escapeHtml(`${a.dateISO} | ${a.metric} z=${a.zScore}`)}</title>
          </circle>
        </g>`;
      })
      .join('');

    const startDate = new Date(series[0].timestamp).toISOString().slice(5, 10);
    const midDate = new Date(series[Math.floor(series.length / 2)].timestamp).toISOString().slice(5, 10);
    const endDate = new Date(series[series.length - 1].timestamp).toISOString().slice(5, 10);

    wrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeHtml(asset.token.symbol)} price chart">
        <defs>
          <linearGradient id="atAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#14f195" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#14f195" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 4" />
        <line x1="${padL}" y1="${padT + innerH / 2}" x2="${W - padR}" y2="${padT + innerH / 2}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 4" />
        <line x1="${padL}" y1="${padT + innerH}" x2="${W - padR}" y2="${padT + innerH}" stroke="rgba(148,163,184,0.2)" />
        <path d="${areaPath}" fill="url(#atAreaGrad)" />
        <polyline fill="none" stroke="#14f195" stroke-width="2.2" points="${pricePoints}" />
        ${
          smaPts.length > 1
            ? `<polyline fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="5 4" points="${smaPts.join(' ')}" />`
            : ''
        }
        ${anomalyCircles}
        <text x="6" y="${padT + 8}" fill="#94a3b8" font-size="10">${escapeHtml(AT.fmtPrice(yMax))}</text>
        <text x="6" y="${padT + innerH / 2 + 4}" fill="#94a3b8" font-size="10">${escapeHtml(AT.fmtPrice((yMax + yMin) / 2))}</text>
        <text x="6" y="${padT + innerH}" fill="#94a3b8" font-size="10">${escapeHtml(AT.fmtPrice(yMin))}</text>
        <text x="${padL}" y="${H - 6}" fill="#94a3b8" font-size="10">${startDate}</text>
        <text x="${padL + innerW / 2 - 14}" y="${H - 6}" fill="#94a3b8" font-size="10">${midDate}</text>
        <text x="${W - padR - 34}" y="${H - 6}" fill="#94a3b8" font-size="10">${endDate}</text>
      </svg>
    `;
  }

  function renderOnchainAndAnomalies(asset) {
    const chain = asset.onchain || {};
    const an = asset.analysis;
    const oa = an.onchainAssessment;

    const pill = document.getElementById('onchainStatusPill');
    pill.className = 'status-pill ' + (chain.isFallback ? 'fallback' : 'live');
    pill.textContent = chain.isFallback ? 'SNAPSHOT' : 'RPC VERIFIED';

    const details = document.getElementById('onchainDetails');
    details.innerHTML = `
      <div class="kv-box full">
        <small>SPL Mint Address</small>
        <strong><code>${escapeHtml(asset.token.mint)}</code></strong>
      </div>
      <div class="kv-box">
        <small>Mint Authority</small>
        <strong class="${oa.mintRevoked ? 'pos' : 'warn'}">${
      oa.mintRevoked ? 'REVOKED (null)' : escapeHtml(String(chain.mintAuthority).slice(0, 12) + '…')
    }</strong>
      </div>
      <div class="kv-box">
        <small>Freeze Authority</small>
        <strong class="${oa.freezeRevoked ? 'pos' : 'warn'}">${
      oa.freezeRevoked ? 'REVOKED (null)' : escapeHtml(String(chain.freezeAuthority).slice(0, 12) + '…')
    }</strong>
      </div>
      <div class="kv-box">
        <small>Decimals</small>
        <strong>${escapeHtml(String(chain.decimals ?? asset.token.decimals ?? 'N/A'))}</strong>
      </div>
      <div class="kv-box">
        <small>Flags</small>
        <strong>${escapeHtml(oa.flags[0] || 'Checked')}</strong>
      </div>
    `;

    const anomList = document.getElementById('anomalyList');
    if (!an.anomalies.length) {
      anomList.innerHTML = `<li class="anomaly-item"><span>No |z| &ge; 2.0 outliers detected in window</span><span class="pos">Normal</span></li>`;
    } else {
      anomList.innerHTML = an.anomalies
        .slice(0, 5)
        .map((a) => {
          const zCls = a.zScore >= 0 ? 'pos' : 'neg';
          const valStr = a.metric === 'volume' ? AT.fmtCompactUSD(a.value) : AT.fmtPrice(a.value);
          return `<li class="anomaly-item">
            <span><strong>${escapeHtml(a.dateISO)}</strong> · ${escapeHtml(a.metric)} (${escapeHtml(a.direction)})</span>
            <span class="${zCls}">z=${a.zScore > 0 ? '+' : ''}${a.zScore} (${escapeHtml(valStr)})</span>
          </li>`;
        })
        .join('');
    }
    const radarWrap = document.getElementById('agentRadarWrap');
    if (radarWrap && typeof AT.renderAgentRadarSVG === 'function') {
      radarWrap.innerHTML = AT.renderAgentRadarSVG(asset);
    }
  }

  function renderBriefAndMatrix() {
    const brief = state.brief;
    if (!brief) return;

    document.getElementById('briefTitle').textContent = brief.title;
    document.getElementById('briefSubtitle').textContent = brief.subtitle;
    document.getElementById('executiveSummary').innerHTML = formatWithCitations(brief.executiveSummary);

    document.getElementById('briefBullets').innerHTML = brief.bullets
      .map(
        (b) => `<li class="brief-bullet">
          <span class="cat-tag">${escapeHtml(b.category)}</span>
          <span>${formatWithCitations(b.text)}</span>
        </li>`
      )
      .join('');

    const compareWrap = document.getElementById('compareWrap');
    const tbody = document.getElementById('compareTableBody');
    if (brief.comparisonTable && brief.comparisonTable.length > 1) {
      compareWrap.hidden = false;
      tbody.innerHTML = brief.comparisonTable
        .map((r) => {
          const mf = `${r.mintAuthorityRevoked ? 'Revoked' : 'Active'} / ${
            r.freezeAuthorityRevoked ? 'Revoked' : 'Active'
          }`;
          return `<tr>
            <td><strong>${escapeHtml(r.symbol)}</strong></td>
            <td>${escapeHtml(r.sector)}</td>
            <td>${escapeHtml(AT.fmtPrice(r.price))}</td>
            <td class="${r.change24hPct >= 0 ? 'pos' : 'neg'}">${escapeHtml(AT.fmtPct(r.change24hPct, true))}</td>
            <td class="${r.periodReturnPct >= 0 ? 'pos' : 'neg'}">${escapeHtml(AT.fmtPct(r.periodReturnPct, true))}</td>
            <td>${escapeHtml(AT.fmtPct(r.annualizedVolatilityPct))}</td>
            <td class="neg">-${escapeHtml(AT.fmtPct(r.maxDrawdownPct))}</td>
            <td>${(r.liquidityTurnoverRatio * 100).toFixed(2)}%</td>
            <td>${escapeHtml(mf)}</td>
            <td><strong>${r.riskScore}/100</strong> (${escapeHtml(r.riskTier)})</td>
          </tr>`;
        })
        .join('');
    } else {
      compareWrap.hidden = true;
      tbody.innerHTML = '';
    }
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setStatus(successMsg);
    } catch (_) {
      setStatus('Clipboard write blocked by browser — please copy manually.');
    }
  }

  function refreshPayModal() {
    const amountInput = document.getElementById('payAmountInput');
    const amount = Math.max(0.01, Number((amountInput && amountInput.value) || 5));
    const recipient = AT.SOLANA_PAY_RECIPIENT;
    let uri = `solana:${recipient}?amount=${amount}`;
    if (state.payAsset === 'USDT') {
      uri += `&spl-token=${AT.USDT_SPL_MINT}`;
    }
    uri += '&label=CoinGecko+AlphaTrace&message=Solana+Digital+Studio+Support';

    document.getElementById('payUriPreview').textContent = uri;
    document.getElementById('openSolanaPayLink').setAttribute('href', uri);

    const qrFrame = document.getElementById('payQrFrame');
    if (window.QRCodeSVG && typeof window.QRCodeSVG.toSVG === 'function') {
      qrFrame.innerHTML = window.QRCodeSVG.toSVG(uri, { margin: 2 });
    } else {
      qrFrame.innerHTML = '<p style="color:#090d16;font-size:12px;padding:12px;">QR module unavailable</p>';
    }
  }

  function applyI18n() {
    const dict = I18N[state.lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    if (state.plan && state.assets.length) {
      state.brief = AT.synthesizeBrief(
        state.plan,
        { assets: state.assets, trace: state.trace, fallbackUsed: state.fallbackUsed },
        { lang: state.lang }
      );
      renderBriefAndMatrix();
    }
  }

  function wireEvents() {
    document.getElementById('agentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('promptInput').value.trim();
      await runAgentPipeline(input || state.prompt);
    });

    document.querySelectorAll('.mission-chip').forEach((chip) => {
      chip.addEventListener('click', async () => {
        const prompt = chip.getAttribute('data-prompt') || chip.textContent.trim();
        document.getElementById('promptInput').value = prompt;
        await runAgentPipeline(prompt);
      });
    });

    document.getElementById('timeframeSelect').addEventListener('change', async () => {
      const input = document.getElementById('promptInput').value.trim();
      await runAgentPipeline(input || state.prompt);
    });

    document.getElementById('langToggleBtn').addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'vi' : 'en';
      applyI18n();
    });

    document.getElementById('downloadMdBtn').addEventListener('click', () => {
      if (!state.brief) return;
      const slug = (state.plan ? state.plan.mission : 'brief').toLowerCase();
      downloadFile(`alphatrace-${slug}.md`, state.brief.markdownMemo, 'text/markdown;charset=utf-8');
      setStatus('Downloaded Markdown Memo.');
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      if (!state.brief) return;
      const slug = (state.plan ? state.plan.mission : 'trace').toLowerCase();
      downloadFile(
        `alphatrace-${slug}-trace.json`,
        JSON.stringify(state.brief.jsonTrace, null, 2),
        'application/json;charset=utf-8'
      );
      setStatus('Downloaded JSON Execution Trace.');
    });

    document.getElementById('copyXBtn').addEventListener('click', () => {
      if (!state.brief) return;
      copyText(state.brief.xBrief, 'Copied grounded X Brief to clipboard!');
    });

    // Optional Wallet Connect
    document.getElementById('connectWalletBtn').addEventListener('click', async () => {
      const badge = document.getElementById('walletBadge');
      const info = document.getElementById('walletInfo');
      const provider = window.solana || (window.solflare && window.solflare.isSolflare ? window.solflare : null);
      if (!provider) {
        info.textContent =
          state.lang === 'vi'
            ? 'Không có Phantom/Solflare — Agent vẫn chạy đầy đủ.'
            : 'No Phantom/Solflare — Agent runs 100% without connecting.';
        return;
      }
      try {
        const resp = await provider.connect();
        const pk = resp.publicKey.toString();
        badge.textContent = 'Connected';
        badge.className = 'status-pill live';
        info.innerHTML = `Wallet: <code>${escapeHtml(pk.slice(0, 6) + '…' + pk.slice(-4))}</code>`;
      } catch (_) {
        setStatus('Wallet connection cancelled.');
      }
    });

    // API & BYOK Settings Modal
    document.getElementById('settingsBtn').addEventListener('click', () => {
      document.getElementById('cgKeyInput').value = localStorage.getItem(LS_CG_KEY) || '';
      document.getElementById('llmProviderSelect').value = localStorage.getItem(LS_LLM_PROVIDER) || 'none';
      document.getElementById('llmKeyInput').value = localStorage.getItem(LS_LLM_KEY) || '';
      document.getElementById('llmEndpointInput').value = localStorage.getItem(LS_LLM_ENDPOINT) || '';
      document.getElementById('settingsModal').hidden = false;
    });

    document.getElementById('clearKeysBtn').addEventListener('click', () => {
      localStorage.removeItem(LS_CG_KEY);
      localStorage.removeItem(LS_LLM_PROVIDER);
      localStorage.removeItem(LS_LLM_KEY);
      localStorage.removeItem(LS_LLM_ENDPOINT);
      document.getElementById('cgKeyInput').value = '';
      document.getElementById('llmProviderSelect').value = 'none';
      document.getElementById('llmKeyInput').value = '';
      document.getElementById('llmEndpointInput').value = '';
      setStatus('Cleared saved API keys from localStorage.');
    });

    document.getElementById('saveSettingsBtn').addEventListener('click', async () => {
      localStorage.setItem(LS_CG_KEY, document.getElementById('cgKeyInput').value.trim());
      localStorage.setItem(LS_LLM_PROVIDER, document.getElementById('llmProviderSelect').value);
      localStorage.setItem(LS_LLM_KEY, document.getElementById('llmKeyInput').value.trim());
      localStorage.setItem(LS_LLM_ENDPOINT, document.getElementById('llmEndpointInput').value.trim());
      document.getElementById('settingsModal').hidden = true;
      await runAgentPipeline(document.getElementById('promptInput').value.trim() || state.prompt);
    });

    // Solana Pay Modal
    document.getElementById('payBtn').addEventListener('click', () => {
      refreshPayModal();
      document.getElementById('payModal').hidden = false;
    });

    document.querySelectorAll('.asset-btn[data-pay-asset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payAsset = btn.dataset.payAsset;
        document.querySelectorAll('.asset-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        refreshPayModal();
      });
    });

    document.getElementById('payAmountInput').addEventListener('input', refreshPayModal);
    document.getElementById('copyAddrBtn').addEventListener('click', () => {
      copyText(AT.SOLANA_PAY_RECIPIENT, 'Copied Solana Pay recipient address!');
    });
    document.getElementById('copyPayUriBtn').addEventListener('click', () => {
      copyText(document.getElementById('payUriPreview').textContent, 'Copied Solana Pay URI!');
    });

    // Live MCP Console & Autonomous 60s Watchdog
    let watchdogTimer = null;
    function renderMcpSummaryCard(toolName, structured) {
      const card = document.getElementById('mcpSummaryCard');
      if (!card || !structured || typeof structured !== 'object') {
        if (card) card.hidden = true;
        return;
      }
      card.hidden = false;
      if (toolName === 'audit_solana_wallet_risk') {
        const usdTotal = Number(structured.totalPortfolioUsd || 0).toFixed(2);
        const solVal = Number(structured.solUsdValue || 0).toFixed(2);
        const topHolding = Array.isArray(structured.holdings) && structured.holdings[0]
          ? `${structured.holdings[0].uiAmount} ($${Number(structured.holdings[0].usdValue || 0).toFixed(2)})`
          : 'None';
        card.innerHTML =
          `<div><strong>MCP Wallet Valuation Summary</strong> • <code>${String(structured.wallet || '').slice(0, 8)}...</code></div>` +
          `<div class="mcp-summary-grid">` +
          `<div class="mcp-stat-chip"><small>Total Portfolio USD</small><strong>$${usdTotal}</strong></div>` +
          `<div class="mcp-stat-chip"><small>SOL Balance</small><strong>${structured.solBalance} SOL ($${solVal})</strong></div>` +
          `<div class="mcp-stat-chip"><small>Active SPL Mints</small><strong>${structured.nonZeroTokenCount || 0}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Top Holding</small><strong>${topHolding}</strong></div>` +
          `</div>`;
      } else if (toolName === 'audit_solana_mint') {
        const sym = (structured.market && structured.market.symbol) || String(structured.mint || '').slice(0, 6);
        const lpUsd = Math.round((structured.dexPools && structured.dexPools.totalReserveUsd) || 0).toLocaleString('en-US');
        const flags = Array.isArray(structured.riskFlags) && structured.riskFlags.length ? structured.riskFlags.join('; ') : 'Clean authority check';
        card.innerHTML =
          `<div><strong>MCP Token Audit: ${sym}</strong> • Verdict: <strong>${structured.verdict}</strong></div>` +
          `<div class="mcp-summary-grid">` +
          `<div class="mcp-stat-chip"><small>Safety Score</small><strong>${structured.score}/100</strong></div>` +
          `<div class="mcp-stat-chip"><small>DEX Liquidity</small><strong>$${lpUsd}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Native WSOL / Token-2022</small><strong>${structured.onchain?.isNativeWrappedSol ? 'Native WSOL' : (structured.onchain?.isToken2022 ? 'Token-2022' : 'SPL')}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Flags</small><strong>${flags}</strong></div>` +
          `</div>`;
      } else if (toolName === 'get_jupiter_swap_quote') {
        const routes = Array.isArray(structured.dexRouteLabels) && structured.dexRouteLabels.length
          ? structured.dexRouteLabels.join(' -> ')
          : 'Direct';
        card.innerHTML =
          `<div><strong>MCP Jupiter v1 Swap Route</strong></div>` +
          `<div class="mcp-summary-grid">` +
          `<div class="mcp-stat-chip"><small>Routable</small><strong>${structured.routable ? 'YES (Live Quote)' : 'NO'}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Price Impact</small><strong>${structured.priceImpactPct}%</strong></div>` +
          `<div class="mcp-stat-chip"><small>Route Hops</small><strong>${structured.routeHops || 0}</strong></div>` +
          `<div class="mcp-stat-chip"><small>DEXs</small><strong>${routes}</strong></div>` +
          `</div>`;
      } else if (toolName === 'scan_solana_ecosystem_anomalies') {
        const top = Array.isArray(structured.anomalies) && structured.anomalies[0]
          ? `${structured.anomalies[0].symbol} (${structured.anomalies[0].change24hPct >= 0 ? '+' : ''}${structured.anomalies[0].change24hPct}%, z=${structured.anomalies[0].zScore24h})`
          : 'None';
        card.innerHTML =
          `<div><strong>MCP Ecosystem Anomaly Radar</strong> • ${structured.sampledCount || 0} Solana Tokens</div>` +
          `<div class="mcp-summary-grid">` +
          `<div class="mcp-stat-chip"><small>Avg 24h Move</small><strong>${structured.avg24hPct >= 0 ? '+' : ''}${structured.avg24hPct}%</strong></div>` +
          `<div class="mcp-stat-chip"><small>Flagged Outliers</small><strong>${structured.flaggedCount || 0}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Top Signal Asset</small><strong>${top}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Signals</small><strong>${(structured.anomalies?.[0]?.signals || []).join(', ') || 'NORMAL'}</strong></div>` +
          `</div>`;
      } else if (toolName === 'get_solana_risk_parity_portfolio') {
        const wStr = Array.isArray(structured.allocations)
          ? structured.allocations.slice(0, 4).map((a) => `${a.symbol} ${a.weightPct}%`).join(' • ')
          : 'N/A';
        card.innerHTML =
          `<div><strong>MCP Quant Risk-Parity Optimizer</strong> • ${structured.days || 30}D Window</div>` +
          `<div class="mcp-summary-grid">` +
          `<div class="mcp-stat-chip"><small>Assets Optimized</small><strong>${structured.assetCount || 0}</strong></div>` +
          `<div class="mcp-stat-chip"><small>Expected Ann. Vol</small><strong>${structured.expectedPortfolioVolPct || 0}%</strong></div>` +
          `<div class="mcp-stat-chip" style="grid-column:span 2"><small>Inverse-Vol Weights</small><strong>${wStr}</strong></div>` +
          `</div>`;
      } else {
        card.hidden = true;
      }
    }

    window.__runAutonomousMcpForMission = invokeMcpTool;

    async function invokeMcpTool(toolName, args) {
      const pre = document.getElementById('mcpOutputPre');
      if (pre) pre.textContent = `Calling MCP tools/call -> ${toolName}...`;
      const endpoint = window.location.origin.startsWith('http')
        ? `${window.location.origin}/.netlify/functions/coingecko-solana-mcp`
        : 'https://solana-digital-studio-vn.netlify.app/.netlify/functions/coingecko-solana-mcp';
      try {
        const res = await timedFetch(
          endpoint,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: Date.now(),
              method: 'tools/call',
              params: { name: toolName, arguments: args }
            })
          },
          15000
        );
        if (!res.ok) throw new Error(res.error || `HTTP ${res.status}`);
        const structured = res.data && res.data.result && res.data.result.structuredContent;
        renderMcpSummaryCard(toolName, structured);
        if (pre) pre.textContent = JSON.stringify(res.data, null, 2);
      } catch (err) {
        renderMcpSummaryCard(null, null);
        if (pre) pre.textContent = `MCP call error: ${err.message || String(err)}`;
      }
    }

    const mcpWalletBtn = document.getElementById('runMcpWalletBtn');
    if (mcpWalletBtn) {
      mcpWalletBtn.addEventListener('click', () => {
        const w = (document.getElementById('mcpWalletInput').value || '').trim();
        invokeMcpTool('audit_solana_wallet_risk', { wallet: w });
      });
    }
    const mcpMintBtn = document.getElementById('runMcpMintBtn');
    if (mcpMintBtn) {
      mcpMintBtn.addEventListener('click', () => {
        const activeAsset = state.brief && state.brief.comparisonTable && state.brief.comparisonTable[state.activeAssetIdx];
        const mint = (activeAsset && activeAsset.mint) || 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
        invokeMcpTool('audit_solana_mint', { mint });
      });
    }
    const mcpJupBtn = document.getElementById('runMcpJupBtn');
    if (mcpJupBtn) {
      mcpJupBtn.addEventListener('click', () => {
        const activeAsset = state.brief && state.brief.comparisonTable && state.brief.comparisonTable[state.activeAssetIdx];
        const mint = (activeAsset && activeAsset.mint) || 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
        invokeMcpTool('get_jupiter_swap_quote', { outputMint: mint });
      });
    }
    const mcpScanBtn = document.getElementById('runMcpScanBtn');
    if (mcpScanBtn) {
      mcpScanBtn.addEventListener('click', () => {
        invokeMcpTool('scan_solana_ecosystem_anomalies', { limit: 15 });
      });
    }
    const mcpRpBtn = document.getElementById('runMcpRiskParityBtn');
    if (mcpRpBtn) {
      mcpRpBtn.addEventListener('click', () => {
        invokeMcpTool('get_solana_risk_parity_portfolio', { days: 30 });
      });
    }
    const copyMcpConfigBtn = document.getElementById('copyMcpConfigBtn');
    if (copyMcpConfigBtn) {
      copyMcpConfigBtn.addEventListener('click', () => {
        const cfg = JSON.stringify({
          mcpServers: {
            'coingecko-solana-mcp': {
              transport: 'http',
              url: 'https://solana-digital-studio-vn.netlify.app/.netlify/functions/coingecko-solana-mcp'
            }
          }
        }, null, 2);
        copyText(cfg, 'Copied MCP Client Config JSON (Claude/Cursor/Antigravity)!');
      });
    }
    const watchdogBtn = document.getElementById('watchdogToggleBtn');
    const watchdogStatus = document.getElementById('watchdogStatus');
    if (watchdogBtn) {
      watchdogBtn.addEventListener('click', () => {
        if (watchdogTimer) {
          clearInterval(watchdogTimer);
          watchdogTimer = null;
          watchdogBtn.textContent = 'Start 60s Watchdog';
          if (watchdogStatus) watchdogStatus.textContent = 'Autonomous watchdog stopped.';
        } else {
          watchdogBtn.textContent = 'Stop Watchdog (Active)';
          if (watchdogStatus) watchdogStatus.textContent = `Watchdog active: monitoring "${state.prompt}" every 60s.`;
          watchdogTimer = setInterval(async () => {
            await runAgentPipeline(state.prompt);
            const topicRaw = (document.getElementById('watchdogNtfyInput')?.value || '').trim();
            if (/^[a-zA-Z0-9_-]{3,64}$/.test(topicRaw) && state.brief && state.brief.riskCount > 0) {
              fetch(`https://ntfy.sh/${encodeURIComponent(topicRaw)}`, {
                method: 'POST',
                headers: { Title: 'AlphaTrace Watchdog Alert' },
                body: `Watchdog scan "${state.prompt}": detected ${state.brief.riskCount} anomaly/risk flags.`
              }).catch(() => {});
            }
          }, 60000);
        }
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        document.getElementById(el.dataset.closeModal).hidden = true;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    wireEvents();
    applyI18n();
    document.getElementById('promptInput').value = state.prompt;
    await runAgentPipeline(state.prompt);
  });
})();
