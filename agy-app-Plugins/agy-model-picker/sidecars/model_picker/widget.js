// Self-contained Periodic Table model picker & reasoning effort slider injected via CDP.
export function buildPickerWidgetScript(bindingName = '__agyModelPickerCall') {
  return `(() => {
  const BINDING = ${JSON.stringify(bindingName)};
  const HOST_ATTR = 'data-agy-model-picker-overlay';
  const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';
  const VIEW_STORAGE_KEY = 'agyModelPicker:viewMode:v2';
  const TIER_ORDER = ['Low', 'Medium', 'High', 'XHigh'];
  const TIER_META = {
    Low: { zh: '快速', hint: '低推理开销，响应最快' },
    Medium: { zh: '均衡', hint: '日常开发推荐强度' },
    High: { zh: '深度', hint: '复杂问题与深层推理' },
    XHigh: { zh: '极限', hint: '最大思考深度' },
  };

  // Periods 1-3 main-group (s + p block, 8 columns) + extensible Period 4+ support.
  const PERIODIC_SLOTS = [
    // Period 1
    { z: 1, symbol: 'H', name: 'Hydrogen', zh: '氢', period: 1, col: 1, family: 'nonmetal' },
    { z: 2, symbol: 'He', name: 'Helium', zh: '氦', period: 1, col: 8, family: 'noble' },
    // Period 2
    { z: 3, symbol: 'Li', name: 'Lithium', zh: '锂', period: 2, col: 1, family: 'alkali' },
    { z: 4, symbol: 'Be', name: 'Beryllium', zh: '铍', period: 2, col: 2, family: 'alkaline' },
    { z: 5, symbol: 'B', name: 'Boron', zh: '硼', period: 2, col: 3, family: 'metalloid' },
    { z: 6, symbol: 'C', name: 'Carbon', zh: '碳', period: 2, col: 4, family: 'carbon' },
    { z: 7, symbol: 'N', name: 'Nitrogen', zh: '氮', period: 2, col: 5, family: 'nonmetal' },
    { z: 8, symbol: 'O', name: 'Oxygen', zh: '氧', period: 2, col: 6, family: 'nonmetal' },
    { z: 9, symbol: 'F', name: 'Fluorine', zh: '氟', period: 2, col: 7, family: 'halogen' },
    { z: 10, symbol: 'Ne', name: 'Neon', zh: '氖', period: 2, col: 8, family: 'noble' },
    // Period 3
    { z: 11, symbol: 'Na', name: 'Sodium', zh: '钠', period: 3, col: 1, family: 'alkali' },
    { z: 12, symbol: 'Mg', name: 'Magnesium', zh: '镁', period: 3, col: 2, family: 'alkaline' },
    { z: 13, symbol: 'Al', name: 'Aluminum', zh: '铝', period: 3, col: 3, family: 'metal' },
    { z: 14, symbol: 'Si', name: 'Silicon', zh: '硅', period: 3, col: 4, family: 'metalloid' },
    { z: 15, symbol: 'P', name: 'Phosphorus', zh: '磷', period: 3, col: 5, family: 'nonmetal' },
    { z: 16, symbol: 'S', name: 'Sulfur', zh: '硫', period: 3, col: 6, family: 'nonmetal' },
    { z: 17, symbol: 'Cl', name: 'Chlorine', zh: '氯', period: 3, col: 7, family: 'halogen' },
    { z: 18, symbol: 'Ar', name: 'Argon', zh: '氩', period: 3, col: 8, family: 'argon' },
  ];

  const EXTRA_ELEMENTS = {
    aluminium: { z: 13, symbol: 'Al', name: 'Aluminium', zh: '铝', period: 3, col: 3, family: 'metal' },
    krypton: { z: 36, symbol: 'Kr', name: 'Krypton', zh: '氪', period: 4, col: 8, family: 'noble' },
    xenon: { z: 54, symbol: 'Xe', name: 'Xenon', zh: '氙', period: 5, col: 8, family: 'noble' },
    radon: { z: 86, symbol: 'Rn', name: 'Radon', zh: '氡', period: 6, col: 8, family: 'noble' },
    titanium: { z: 22, symbol: 'Ti', name: 'Titanium', zh: '钛', period: 4, col: 4, family: 'metal' },
  };

  const DESC_ZH_BY_EN = {
    'For most deep reasoning and complex problems': '主打深度推理与复杂工程问题',
    'The original Gemini 4 model for advanced workflows': '原版 Gemini 4，适合高阶复杂工作流',
    'For speed and efficiency in execution tasks': '主打高速响应与高效执行日常任务',
    'Neon that may offload routine steps to Hydrogen. Same Neon-level quality, fewer tokens used.': 'Neon 编排：常规步自动交由 Hydrogen，省额度不降质',
    'Argon that may offload routine steps to Hydrogen. Same Argon-level quality, fewer tokens used.': 'Argon 编排：常规步自动交由 Hydrogen，省额度不降质',
    'Gemini 4 Carbon is currently available to Ultra plan subscribers.': '当前仅面向 Ultra 订阅用户开放',
    'GPT-OSS will be removed from Antigravity on November 30, 2026.': '开源 120B 模型（2026/11/30 下线）',
  };

  const DESC_ZH_BY_BASE = {
    'Gemini 4 Hydrogen': '主打高速响应与高效执行日常任务',
    'Gemini 4 Carbon': '当前仅面向 Ultra 订阅用户开放',
    'Gemini 4 Neon': '主打深度推理与复杂工程问题',
    'Gemini 4 Argon': '原版 Gemini 4，适合高阶复杂工作流',
    'Orchestrator': '智能编排：自选主规划模型及推理强度，常规步骤自动分流提速',
    'Orchestrator (Neon)': 'Neon 编排：常规步自动交由 Hydrogen，省额度不降质',
    'Orchestrator (Argon)': 'Argon 编排：常规步自动交由 Hydrogen，省额度不降质',
    'Gemini 3.8 Flash': '轻量高速模型，适合快速低开销任务',
    'Claude Opus 5.5': 'Anthropic 旗舰，擅长复杂架构与深度分析',
    'Claude Sonnet 5.5': 'Anthropic 均衡主力，兼顾编码质量与速度',
    'GPT-OSS 120B': '开源 120B 模型（2026/11/30 下线）',
  };

  function localizeDescription(entry) {
    if (!entry) return '';
    if (entry.isUnifiedOrchestrator) {
      return DESC_ZH_BY_BASE['Orchestrator'];
    }
    const raw = String(entry.tagDescription || '').trim();
    if (raw && DESC_ZH_BY_EN[raw]) return DESC_ZH_BY_EN[raw];
    if (raw) {
      if (/available to Ultra plan/i.test(raw)) return '当前仅面向 Ultra 订阅用户开放';
      if (/offload routine steps to Hydrogen/i.test(raw)) return '智能编排：常规步交由 Hydrogen，兼顾质量与省额度';
      if (/will be removed from Antigravity/i.test(raw)) return '该模型即将从 Antigravity 下线';
    }
    if (DESC_ZH_BY_BASE[entry.baseName]) return DESC_ZH_BY_BASE[entry.baseName];
    return raw || '点击切换到该模型';
  }

  function formatBannerTitle(entry) {
    if (!entry) return 'Gemini 4 元素周期表';
    if (entry.isUnifiedOrchestrator) {
      const pName = entry.activePlannerEntry?.baseName;
      return pName ? ('Orchestrator · ' + pName) : 'Orchestrator';
    }
    if (entry.element) {
      return '#' + entry.element.z + ' ' + entry.baseName + (entry.element.zh ? (' · ' + entry.element.zh) : '');
    }
    return entry.baseName;
  }

  function isOrchestratorOpt(opt) {
    if (!opt) return false;
    return /^orchestrator/i.test(opt.label || '') || /orchestrator/i.test(opt.modelId || '');
  }

  function formatPlannerShortName(baseName) {
    return String(baseName || '')
      .replace(/^Gemini\\s+4\\s+/i, '')
      .replace(/^Claude\\s+/i, '')
      .trim() || baseName;
  }

  const ELEMENT_BY_NAME = new Map();
  for (const el of PERIODIC_SLOTS) ELEMENT_BY_NAME.set(el.name.toLowerCase(), el);
  for (const [k, el] of Object.entries(EXTRA_ELEMENTS)) ELEMENT_BY_NAME.set(k, el);

  const FAMILY_COLORS = {
    nonmetal: { accent: '#0ea5e9', soft: 'rgba(14, 165, 233, 0.14)' },
    carbon: { accent: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.14)' },
    noble: { accent: '#10b981', soft: 'rgba(16, 185, 129, 0.14)' },
    argon: { accent: '#6366f1', soft: 'rgba(99, 102, 241, 0.14)' },
    halogen: { accent: '#f59e0b', soft: 'rgba(245, 158, 11, 0.14)' },
    metalloid: { accent: '#14b8a6', soft: 'rgba(20, 184, 166, 0.14)' },
    alkali: { accent: '#ef4444', soft: 'rgba(239, 68, 68, 0.14)' },
    alkaline: { accent: '#f97316', soft: 'rgba(249, 115, 22, 0.14)' },
    metal: { accent: '#6366f1', soft: 'rgba(99, 102, 241, 0.14)' },
  };

  if (window.__agyModelPickerDispose) {
    try { window.__agyModelPickerDispose(); } catch {}
  }

  const quotaPending = new Map();
  let quotaSeq = 0;
  let liveQuotaSnapshot = null;

  function callHostQuota() {
    return new Promise((resolve) => {
      if (typeof window[BINDING] !== 'function' || quotaPending.size >= 6) {
        return resolve(null);
      }
      const id = ++quotaSeq;
      const timer = setTimeout(() => {
        const cur = quotaPending.get(id);
        if (cur?.fallbackTimer) clearTimeout(cur.fallbackTimer);
        quotaPending.delete(id);
        resolve(cur?.fallbackData ?? null);
      }, 3000);
      quotaPending.set(id, { resolve, timer, fallbackTimer: null, fallbackData: null });
      try {
        window[BINDING](JSON.stringify({ id, type: 'quota' }));
      } catch {
        clearTimeout(timer);
        quotaPending.delete(id);
        resolve(null);
      }
    });
  }

  window.__agyModelPickerResolve = (id, data) => {
    const item = quotaPending.get(id);
    if (!item) return;
    if (!data || !data.ok) {
      if (!item.fallbackData) item.fallbackData = data;
      if (!item.fallbackTimer) {
        item.fallbackTimer = setTimeout(() => {
          const cur = quotaPending.get(id);
          if (!cur) return;
          clearTimeout(cur.timer);
          quotaPending.delete(id);
          cur.resolve(cur.fallbackData ?? null);
        }, 500);
      }
      return;
    }
    clearTimeout(item.timer);
    if (item.fallbackTimer) clearTimeout(item.fallbackTimer);
    quotaPending.delete(id);
    item.resolve(data);
  };

  function lookupLiveSummaryQuota(baseName) {
    if (!liveQuotaSnapshot?.ok || !baseName) return null;
    if (liveQuotaSnapshot.byModelBase && liveQuotaSnapshot.byModelBase[baseName]) {
      return liveQuotaSnapshot.byModelBase[baseName];
    }
    const groups = Array.isArray(liveQuotaSnapshot.groups) ? liveQuotaSnapshot.groups : [];
    const low = baseName.toLowerCase();
    if (low.includes('argon')) {
      return groups.find((g) => /argon/i.test(g.name)) || null;
    }
    if (low.includes('claude') || low.includes('gpt')) {
      return groups.find((g) => /claude|gpt/i.test(g.name)) || null;
    }
    if (low.includes('gemini') || low.includes('orchestrator')) {
      return groups.find((g) => /gemini\\s*models/i.test(g.name)) || null;
    }
    return null;
  }

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function parseRgb(str) {
    const raw = String(str || '').trim();
    if (!raw) return null;
    if (raw.startsWith('#')) {
      const hex = raw.slice(1);
      if (hex.length === 3 || hex.length === 4) {
        const r = parseInt(hex[0] + hex[0], 16) / 255;
        const g = parseInt(hex[1] + hex[1], 16) / 255;
        const b = parseInt(hex[2] + hex[2], 16) / 255;
        const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
        return [r, g, b, a];
      }
      if (hex.length === 6 || hex.length === 8) {
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return [r, g, b, a];
      }
      return null;
    }
    const nums = (raw.match(/[\\d.]+/g) || []).map(Number);
    if (nums.length < 3) return null;
    const scale = raw.startsWith('color(') ? 1 : 255;
    return [nums[0] / scale, nums[1] / scale, nums[2] / scale, nums[3] ?? 1];
  }

  function readHostTheme() {
    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const pickVar = (...names) => {
      for (const n of names) {
        const v = (rootStyle.getPropertyValue(n) || bodyStyle.getPropertyValue(n) || '').trim();
        if (v) return v;
      }
      return '';
    };
    const bgProbe = pickVar('--background') || bodyStyle.backgroundColor || rootStyle.backgroundColor;
    const rgb = parseRgb(bgProbe);
    let isLight = true;
    if (rgb && rgb[3] > 0.1) {
      const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      isLight = lum >= 0.5;
    } else if (matchMedia('(prefers-color-scheme: dark)').matches) {
      isLight = false;
    }

    const fg = pickVar('--foreground') || bodyStyle.color || (isLight ? '#1f2328' : '#e6edf3');
    const muted = pickVar('--muted-foreground') || (isLight ? 'rgba(31, 35, 40, 0.62)' : 'rgba(230, 237, 243, 0.62)');
    const cardBg = pickVar('--card', '--popover', '--background') || (isLight ? '#ffffff' : '#181b20');
    const border = pickVar('--border', '--card-border') || (isLight ? 'rgba(0, 0, 0, 0.11)' : 'rgba(255, 255, 255, 0.12)');
    const surface = isLight ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.05)';
    const surfaceHover = isLight ? 'rgba(0, 0, 0, 0.075)' : 'rgba(255, 255, 255, 0.095)';
    const font = pickVar('--font-family', '--font-sans', '--ui-font-family') || bodyStyle.fontFamily || 'system-ui, sans-serif';
    return { isLight, fg, muted, cardBg, border, surface, surfaceHover, font };
  }

  function findModelContext(triggerBtn) {
    if (!triggerBtn) return null;
    const fk = Object.keys(triggerBtn).find((k) => k.startsWith('__reactFiber$'));
    if (!fk) return null;
    let cur = triggerBtn[fk];
    while (cur) {
      const p = cur.memoizedProps;
      const v = p && p.value;
      const candidate =
        v && typeof v === 'object' && Array.isArray(v.modelOptions) && typeof v.setSelectedModel === 'function'
          ? v
          : p && Array.isArray(p.modelOptions) && typeof p.setSelectedModel === 'function'
            ? p
            : null;
      if (candidate) return candidate;
      cur = cur.return;
    }
    return null;
  }

  function splitLabelTier(label) {
    const m = String(label || '').trim().match(/^(.+?)\\s*\\((Low|Medium|High|XHigh)\\)$/i);
    if (m) {
      const tierNorm = TIER_ORDER.find((t) => t.toLowerCase() === m[2].toLowerCase()) || m[2];
      return { baseName: m[1].trim(), tier: tierNorm };
    }
    return { baseName: String(label || '').trim(), tier: null };
  }

  function matchPeriodicElement(baseName) {
    // Do not classify Orchestrator (Neon/Argon) as pure Gemini 4 Periodic Element tiles.
    if (/^orchestrator/i.test(baseName)) return null;
    const m = baseName.match(/\\b([A-Za-z]+)\\b$/);
    if (m) {
      const hit = ELEMENT_BY_NAME.get(m[1].toLowerCase());
      if (hit) return hit;
    }
    for (const [k, el] of ELEMENT_BY_NAME.entries()) {
      if (new RegExp('\\\\b' + k + '\\\\b', 'i').test(baseName)) return el;
    }
    return null;
  }

  function collectGroupedModels(ctx) {
    const rawOptions = [];
    const seenKeys = new Set();

    const pushOpt = (opt) => {
      if (!opt || !opt.label) return;
      const key = String(opt.modelId || opt.value || opt.label);
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      rawOptions.push(opt);
    };

    if (Array.isArray(ctx.modelSorts)) {
      for (const sort of ctx.modelSorts) {
        if (!Array.isArray(sort?.groups)) continue;
        for (const grp of sort.groups) {
          if (!Array.isArray(grp?.options)) continue;
          for (const opt of grp.options) pushOpt(opt);
        }
      }
    }
    if (Array.isArray(ctx.modelOptions)) {
      for (const opt of ctx.modelOptions) pushOpt(opt);
    }

    function parseResetSec(rt) {
      if (!rt) return null;
      if (typeof rt === 'number') return rt > 1e11 ? Math.floor(rt / 1000) : Math.floor(rt);
      if (rt.seconds != null) return Number(rt.seconds);
      if (typeof rt === 'string') {
        const num = Number(rt);
        if (!isNaN(num) && num > 0) return num > 1e11 ? Math.floor(num / 1000) : Math.floor(num);
        const parsed = Date.parse(rt);
        if (!isNaN(parsed)) return Math.floor(parsed / 1000);
      }
      return null;
    }

    const byBase = new Map();
    for (const opt of rawOptions) {
      const { baseName, tier } = splitLabelTier(opt.label);
      let entry = byBase.get(baseName);
      const optQuota = typeof opt.quotaInfo?.remainingFraction === 'number' ? opt.quotaInfo.remainingFraction : null;
      const optReset = parseResetSec(opt.quotaInfo?.resetTime);

      if (!entry) {
        entry = {
          baseName,
          element: matchPeriodicElement(baseName),
          options: [],
          tiersByName: new Map(),
          allDisabled: true,
          tagTitle: opt.tagTitle || '',
          tagDescription: opt.tagDescription || '',
          quotaFraction: optQuota,
          resetTimeSeconds: optReset,
        };
        byBase.set(baseName, entry);
      }
      entry.options.push({ opt, tier });
      if (tier && !entry.tiersByName.has(tier)) {
        entry.tiersByName.set(tier, opt);
      }
      if (!opt.disabled) entry.allDisabled = false;
      if (!entry.tagTitle && opt.tagTitle) entry.tagTitle = opt.tagTitle;
      if (!entry.tagDescription && opt.tagDescription) entry.tagDescription = opt.tagDescription;
      if (entry.quotaFraction == null && optQuota != null) {
        entry.quotaFraction = optQuota;
      }
      if (entry.resetTimeSeconds == null && optReset != null) {
        entry.resetTimeSeconds = optReset;
      }
    }

    // Give priority to selectedModel's live quotaInfo if available
    if (ctx.selectedModel?.label && ctx.selectedModel?.quotaInfo) {
      const { baseName } = splitLabelTier(ctx.selectedModel.label);
      const entry = byBase.get(baseName);
      if (entry && typeof ctx.selectedModel.quotaInfo.remainingFraction === 'number') {
        entry.quotaFraction = ctx.selectedModel.quotaInfo.remainingFraction;
        const selReset = parseResetSec(ctx.selectedModel.quotaInfo.resetTime);
        if (selReset != null) entry.resetTimeSeconds = selReset;
      }
    }

    // Inspect userStatus clientModelConfigs for any missing quotaInfo
    const clientConfigs = ctx.userStatus?.cascadeModelConfigData?.clientModelConfigs;
    if (Array.isArray(clientConfigs)) {
      for (const cfg of clientConfigs) {
        if (!cfg?.label || !cfg?.quotaInfo) continue;
        const { baseName } = splitLabelTier(cfg.label);
        const entry = byBase.get(baseName);
        if (entry) {
          if (entry.quotaFraction == null && typeof cfg.quotaInfo.remainingFraction === 'number') {
            entry.quotaFraction = cfg.quotaInfo.remainingFraction;
          }
          if (entry.resetTimeSeconds == null) {
            const cfgReset = parseResetSec(cfg.quotaInfo.resetTime);
            if (cfgReset != null) entry.resetTimeSeconds = cfgReset;
          }
        }
      }
    }

    for (const entry of byBase.values()) {
      if (!entry.allDisabled && liveQuotaSnapshot?.ok) {
        const live = lookupLiveSummaryQuota(entry.baseName);
        if (live) {
          if (typeof live.remainingFraction === 'number') {
            entry.quotaFraction = live.remainingFraction;
          }
          if (live.resetTimeSeconds != null) {
            entry.resetTimeSeconds = live.resetTimeSeconds;
          }
          entry.fiveFraction = typeof live.fiveFraction === 'number' ? live.fiveFraction : null;
          entry.fiveResetSeconds = live.fiveResetSeconds ?? null;
          entry.weeklyFraction = typeof live.weeklyFraction === 'number' ? live.weeklyFraction : null;
          entry.weeklyResetSeconds = live.weeklyResetSeconds ?? null;
        }
      }
      entry.tiers = TIER_ORDER
        .filter((t) => entry.tiersByName.has(t))
        .map((t) => ({ tier: t, opt: entry.tiersByName.get(t) }));
      entry.defaultOpt =
        entry.tiersByName.get('Medium') ||
        entry.tiersByName.get('High') ||
        entry.tiers[0]?.opt ||
        entry.options[0]?.opt;
    }

    const hasUnifiedOrch =
      Array.isArray(ctx.orchestratorPlanners) &&
      ctx.orchestratorPlanners.length > 0 &&
      typeof ctx.orchestratorPick?.select === 'function';

    if (hasUnifiedOrch) {
      // Find the primary Orchestrator model option from ctx.groups (or modelOptions).
      let primaryOrchOpt = null;
      if (Array.isArray(ctx.groups)) {
        for (const g of ctx.groups) {
          const hit = (g?.options || []).find((o) => isOrchestratorOpt(o) && !o.disabled);
          if (hit) { primaryOrchOpt = hit; break; }
        }
      }
      if (!primaryOrchOpt) {
        primaryOrchOpt = rawOptions.find((o) => isOrchestratorOpt(o) && !o.disabled) ||
          rawOptions.find((o) => isOrchestratorOpt(o)) || null;
      }

      if (primaryOrchOpt) {
        // Group ctx.orchestratorPlanners by base model name (e.g. Gemini 4 Neon, Gemini 4 Argon, Claude Opus 5.5).
        const plannerByBase = new Map();
        for (const pOpt of ctx.orchestratorPlanners) {
          if (!pOpt || !pOpt.label) continue;
          const { baseName: pBase, tier: pTier } = splitLabelTier(pOpt.label);
          let pEntry = plannerByBase.get(pBase);
          if (!pEntry) {
            const refEntry = byBase.get(pBase);
            const live = !pOpt.disabled && liveQuotaSnapshot?.ok ? lookupLiveSummaryQuota(pBase) : null;
            const qFrac = (live && typeof live.remainingFraction === 'number')
              ? live.remainingFraction
              : (refEntry?.quotaFraction ?? (typeof pOpt.quotaInfo?.remainingFraction === 'number' ? pOpt.quotaInfo.remainingFraction : null));
            const rSec = (live && live.resetTimeSeconds != null)
              ? live.resetTimeSeconds
              : (refEntry?.resetTimeSeconds ?? parseResetSec(pOpt.quotaInfo?.resetTime));
            pEntry = {
              baseName: pBase,
              shortName: formatPlannerShortName(pBase),
              element: matchPeriodicElement(pBase),
              options: [],
              tiersByName: new Map(),
              allDisabled: true,
              quotaFraction: qFrac,
              resetTimeSeconds: rSec,
              fiveFraction: refEntry?.fiveFraction ?? (typeof live?.fiveFraction === 'number' ? live.fiveFraction : null),
              fiveResetSeconds: refEntry?.fiveResetSeconds ?? live?.fiveResetSeconds ?? null,
              weeklyFraction: refEntry?.weeklyFraction ?? (typeof live?.weeklyFraction === 'number' ? live.weeklyFraction : null),
              weeklyResetSeconds: refEntry?.weeklyResetSeconds ?? live?.weeklyResetSeconds ?? null,
            };
            plannerByBase.set(pBase, pEntry);
          }
          pEntry.options.push({ opt: pOpt, tier: pTier });
          if (pTier && !pEntry.tiersByName.has(pTier)) {
            pEntry.tiersByName.set(pTier, pOpt);
          }
          if (!pOpt.disabled) pEntry.allDisabled = false;
        }
        const planners = [];
        for (const pEntry of plannerByBase.values()) {
          pEntry.tiers = TIER_ORDER
            .filter((t) => pEntry.tiersByName.has(t))
            .map((t) => ({ tier: t, opt: pEntry.tiersByName.get(t) }));
          pEntry.defaultOpt =
            pEntry.tiersByName.get('Medium') ||
            pEntry.tiersByName.get('High') ||
            pEntry.tiers[0]?.opt ||
            pEntry.options[0]?.opt;
          planners.push(pEntry);
        }

        const pickedVal = Number(ctx.orchestratorPick?.model || 0);
        const livePlannerOpt =
          (pickedVal > 0 ? ctx.orchestratorPlanners.find((p) => p.value === pickedVal) : null) ||
          ctx.orchestratorDefaultPlanner ||
          ctx.orchestratorPlanners[0] ||
          null;
        const activePlannerOpt = optimisticState?.plannerOpt || livePlannerOpt;
        const { baseName: activePlannerBase, tier: activePlannerTier } = splitLabelTier(activePlannerOpt?.label || '');
        const activePlannerEntry = plannerByBase.get(activePlannerBase) || planners[0] || null;

        // Remove individual flat Orchestrator (...) entries and replace with unified 'Orchestrator'.
        for (const k of Array.from(byBase.keys())) {
          if (/^orchestrator/i.test(k)) byBase.delete(k);
        }

        const orchEntry = {
          baseName: 'Orchestrator',
          element: null,
          isUnifiedOrchestrator: true,
          primaryOrchOpt,
          planners,
          plannerByBase,
          activePlannerOpt,
          activePlannerEntry,
          activePlannerTier: activePlannerTier || null,
          options: [{ opt: primaryOrchOpt, tier: null }],
          tiersByName: activePlannerEntry?.tiersByName || new Map(),
          tiers: activePlannerEntry?.tiers || [],
          defaultOpt: primaryOrchOpt,
          allDisabled: Boolean(primaryOrchOpt.disabled),
          tagTitle: primaryOrchOpt.tagTitle || 'New',
          tagDescription: DESC_ZH_BY_BASE['Orchestrator'],
          quotaFraction: activePlannerEntry?.quotaFraction ?? (typeof primaryOrchOpt.quotaInfo?.remainingFraction === 'number' ? primaryOrchOpt.quotaInfo.remainingFraction : null),
          resetTimeSeconds: activePlannerEntry?.resetTimeSeconds ?? parseResetSec(primaryOrchOpt.quotaInfo?.resetTime),
          fiveFraction: activePlannerEntry?.fiveFraction ?? null,
          fiveResetSeconds: activePlannerEntry?.fiveResetSeconds ?? null,
          weeklyFraction: activePlannerEntry?.weeklyFraction ?? null,
          weeklyResetSeconds: activePlannerEntry?.weeklyResetSeconds ?? null,
        };
        byBase.set('Orchestrator', orchEntry);
      }
    }

    const elements = [];
    const companions = [];
    for (const entry of byBase.values()) {
      if (entry.element) elements.push(entry);
      else if (entry.isUnifiedOrchestrator) companions.unshift(entry);
      else companions.push(entry);
    }
    elements.sort((a, b) => a.element.z - b.element.z);

    return { elements, companions, byBase, hasUnifiedOrch };
  }

  function formatResetTime(sec) {
    if (!sec || !Number.isFinite(sec)) return '';
    const diffMs = sec * 1000 - Date.now();
    if (diffMs <= 0) return '即将重置';
    const totalMin = Math.round(diffMs / 60000);
    if (totalMin < 60) return totalMin + 'm 后重置';
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    if (hrs >= 24) {
      const days = Math.floor(hrs / 24);
      return days + 'd ' + (hrs % 24) + 'h 后重置';
    }
    return hrs + 'h ' + mins + 'm 后重置';
  }

  function formatCompactReset(sec) {
    if (!sec || !Number.isFinite(sec)) return '';
    const diffMs = sec * 1000 - Date.now();
    if (diffMs <= 0) return '即将重置';
    const totalMin = Math.round(diffMs / 60000);
    if (totalMin < 60) return totalMin + 'm';
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    if (hrs >= 24) {
      const days = Math.floor(hrs / 24);
      const remHrs = hrs % 24;
      return remHrs > 0 ? (days + 'd ' + remHrs + 'h') : (days + 'd');
    }
    return mins > 0 ? (hrs + 'h' + mins + 'm') : (hrs + 'h');
  }

  function formatPoolQuotaTitle(entry) {
    if (!entry) return '';
    const parts = [];
    if (typeof entry.fiveFraction === 'number') {
      const pct = Math.round(entry.fiveFraction * 100) + '%';
      const rt = formatCompactReset(entry.fiveResetSeconds);
      parts.push('5h ' + pct + (rt ? ' (' + rt + ' 后重置)' : ''));
    }
    if (typeof entry.weeklyFraction === 'number') {
      const pct = Math.round(entry.weeklyFraction * 100) + '%';
      const rt = formatCompactReset(entry.weeklyResetSeconds);
      parts.push('周 ' + pct + (rt ? ' (' + rt + ' 后重置)' : ''));
    }
    if (!parts.length && entry.quotaFraction != null) {
      parts.push('配额 ' + Math.round(entry.quotaFraction * 100) + '%');
    }
    return parts.join(' · ');
  }

  function getWorstQuotaNum(entry) {
    if (!entry) return null;
    const nums = [];
    if (typeof entry.fiveFraction === 'number') nums.push(Math.round(entry.fiveFraction * 100));
    if (typeof entry.weeklyFraction === 'number') nums.push(Math.round(entry.weeklyFraction * 100));
    if (!nums.length && entry.quotaFraction != null) nums.push(Math.round(entry.quotaFraction * 100));
    return nums.length ? Math.min(...nums) : null;
  }

  function buildPoolBadgeHtml(entry, labelPrefix) {
    if (!entry) return '';
    const has5h = typeof entry.fiveFraction === 'number';
    const hasWk = typeof entry.weeklyFraction === 'number';
    if (!has5h && !hasWk) return '';
    const segs = [];
    if (has5h) {
      const p5 = Math.round(entry.fiveFraction * 100);
      const t5 = quotaTone(p5);
      segs.push('<span class="pool-seg ' + t5.cls + '">5h ' + p5 + '%</span>');
    }
    if (hasWk) {
      const pw = Math.round(entry.weeklyFraction * 100);
      const tw = quotaTone(pw);
      segs.push('<span class="pool-seg ' + tw.cls + '">周 ' + pw + '%</span>');
    }
    const prefix = labelPrefix ? ('<span class="pool-pfx">' + esc(labelPrefix) + '</span>') : '';
    return '<span class="pool-chip" title="' + esc(formatPoolQuotaTitle(entry)) + '">' + prefix + segs.join('<span class="pool-sep">·</span>') + '</span>';
  }

  // Create persistent portal host (attached lazily when opened).
  const overlayHost = document.createElement('div');
  overlayHost.setAttribute(HOST_ATTR, '1');
  overlayHost.style.cssText = 'position:fixed;inset:0;z-index:99998;pointer-events:none;display:none;';
  const shadow = overlayHost.attachShadow({ mode: 'open' });

  shadow.innerHTML = \`
    <style>
      :host {
        --ag-fg: #1f2328;
        --ag-muted: rgba(31, 35, 40, 0.56);
        --ag-card: #ffffff;
        --ag-border: rgba(15, 23, 42, 0.085);
        --ag-surface: rgba(15, 23, 42, 0.028);
        --ag-surface-hover: rgba(15, 23, 42, 0.055);
        --ag-tile-bg: #ffffff;
        --ag-tile-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
        --ag-accent: #f07a38;
        --ag-accent-text: #d95f1e;
        --ag-accent-soft: rgba(240, 122, 56, 0.10);
        --ag-accent-border: rgba(240, 122, 56, 0.58);
        --ag-tray-bg: rgba(15, 23, 42, 0.025);
        --ag-track-bg: rgba(15, 23, 42, 0.085);
        --ag-track-inset: inset 0 1px 2px rgba(15, 23, 42, 0.09);
        --ag-ghost-border: rgba(15, 23, 42, 0.06);
        --ag-font: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-family: var(--ag-font);
        color: var(--ag-fg);
      }
      * { box-sizing: border-box; }
      .panel {
        position: fixed;
        pointer-events: auto;
        width: min(416px, calc(100vw - 16px));
        background: var(--ag-card);
        color: var(--ag-fg);
        border: 1px solid var(--ag-border);
        border-radius: 18px;
        box-shadow: 0 22px 52px rgba(15, 23, 42, 0.16), 0 4px 14px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.55);
        padding: 14px 15px 12px;
        font-size: 12px;
        line-height: 1.35;
        user-select: none;
        animation: agPopIn 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .panel.is-dark {
        box-shadow: 0 24px 56px rgba(0, 0, 0, 0.52), 0 4px 14px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.06);
      }
      @keyframes agPopIn {
        from { opacity: 0; transform: translateY(6px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 11px;
        margin-bottom: 10px;
        border-bottom: 1px solid var(--ag-border);
      }
      .hdr-left {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }
      .hdr-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 34px;
        height: 34px;
        padding: 0 7px;
        border-radius: 10px;
        font-weight: 800;
        font-size: 13px;
        letter-spacing: -0.02em;
        background: var(--ag-accent-soft);
        color: var(--ag-accent-text);
        border: 1px solid var(--ag-accent-border);
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
        flex-shrink: 0;
      }
      .hdr-badge.is-max-tier {
        background: linear-gradient(135deg, rgba(234, 88, 12, 0.14), rgba(225, 29, 72, 0.16), rgba(147, 51, 234, 0.18));
        border-color: rgba(219, 39, 119, 0.42);
        color: #be185d;
      }
      .panel.is-dark .hdr-badge.is-max-tier {
        color: #f472b6;
      }
      .hdr-title-wrap {
        min-width: 0;
      }
      .hdr-title {
        font-weight: 700;
        font-size: 13.5px;
        letter-spacing: -0.01em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hdr-sub {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-top: 2px;
        font-size: 10.5px;
        color: var(--ag-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
      }
      .q-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #10b981;
        flex-shrink: 0;
      }
      .q-dot.low { background: #f59e0b; }
      .q-dot.crit { background: #ef4444; }
      .q-dot.zero { background: #94a3b8; }
      .hdr-q-val.ok { color: inherit; }
      .hdr-q-val.low { color: #d97706; font-weight: 700; }
      .hdr-q-val.crit { color: #dc2626; font-weight: 700; }
      .hdr-q-val.zero { color: #64748b; font-weight: 700; }
      .panel.is-dark .hdr-q-val.low { color: #fbbf24; }
      .panel.is-dark .hdr-q-val.crit { color: #f87171; }
      .panel.is-dark .hdr-q-val.zero { color: #94a3b8; }
      .hdr-q-rt { opacity: 0.78; }
      .hdr-q-sep { opacity: 0.45; margin: 0 4px; }
      .pool-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--ag-surface);
        border: 1px solid var(--ag-border);
        font-size: 9.5px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0;
      }
      .pool-pfx { color: var(--ag-muted); margin-right: 1px; }
      .pool-sep { opacity: 0.4; }
      .pool-seg.ok { color: #059669; }
      .pool-seg.low { color: #d97706; font-weight: 700; }
      .pool-seg.crit { color: #dc2626; font-weight: 700; }
      .pool-seg.zero { color: #64748b; font-weight: 700; }
      .panel.is-dark .pool-seg.ok { color: #34d399; }
      .panel.is-dark .pool-seg.low { color: #fbbf24; }
      .panel.is-dark .pool-seg.crit { color: #f87171; }
      .panel.is-dark .pool-seg.zero { color: #94a3b8; }
      .hdr-actions {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border-radius: 9px;
        background: var(--ag-tray-bg);
        border: 1px solid var(--ag-border);
        flex-shrink: 0;
      }
      .icon-btn {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        height: 23px;
        padding: 0 7px;
        border-radius: 6px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--ag-muted);
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
      }
      .icon-btn svg {
        width: 11.5px;
        height: 11.5px;
        flex-shrink: 0;
      }
      .icon-btn:hover {
        background: var(--ag-tile-bg);
        color: var(--ag-fg);
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
      }
      .icon-btn.loading {
        opacity: 0.7;
        cursor: wait;
        pointer-events: none;
      }
      .icon-btn.loading svg {
        animation: agySpin 0.8s linear infinite;
      }
      @keyframes agySpin {
        to { transform: rotate(360deg); }
      }
      .icon-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        pointer-events: none;
      }
      .readonly-banner {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 9px;
        margin-bottom: 8px;
        border-radius: 8px;
        border: 1px solid rgba(245, 158, 11, 0.32);
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
        font-size: 10.5px;
        font-weight: 600;
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .readonly-banner.pulse {
        transform: scale(1.015);
        background: rgba(245, 158, 11, 0.2);
      }
      .ro-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #f59e0b;
        flex-shrink: 0;
        animation: agyRoPulse 1.4s ease-in-out infinite;
      }
      @keyframes agyRoPulse {
        0%, 100% { opacity: 0.45; transform: scale(0.85); }
        50% { opacity: 1; transform: scale(1.15); }
      }
      .panel.readonly .el-card,
      .panel.readonly .pt-cell.live,
      .panel.readonly .comp-btn,
      .panel.readonly .orch-chip {
        cursor: not-allowed;
      }
      .panel.readonly .el-card:hover,
      .panel.readonly .pt-cell.live:hover,
      .panel.readonly .orch-chip:hover {
        transform: none;
      }
      .panel.readonly .slider-box {
        opacity: 0.58;
      }
      .panel.readonly .slider-track-wrap,
      .panel.readonly .stop-btn {
        cursor: not-allowed;
      }
      .sec-label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.025em;
        color: var(--ag-muted);
        margin: 2px 1px 6px;
      }
      .sec-label-sub {
        font-weight: 500;
        opacity: 0.8;
      }
      .el-cards-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 7px;
        margin-bottom: 12px;
      }
      .el-card {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 8px 9px 10px;
        border-radius: 12px;
        border: 1px solid var(--ag-border);
        background: var(--ag-tile-bg);
        box-shadow: var(--ag-tile-shadow);
        cursor: pointer;
        transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
        min-height: 76px;
        overflow: hidden;
      }
      .el-card:hover:not(.disabled) {
        transform: translateY(-2px);
        border-color: var(--fam-accent, var(--ag-muted));
        box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08);
      }
      .el-card.active {
        background: var(--fam-soft, var(--ag-accent-soft));
        border-color: var(--fam-accent, var(--ag-accent-border));
        box-shadow: 0 0 0 1px var(--fam-accent, var(--ag-accent-border)), 0 4px 12px rgba(15, 23, 42, 0.07);
      }
      .el-card.disabled {
        opacity: 0.42;
        border-style: dashed;
        box-shadow: none;
        cursor: not-allowed;
      }
      .el-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 9.5px;
        font-weight: 600;
        color: var(--ag-muted);
        font-variant-numeric: tabular-nums;
      }
      .el-tag {
        font-size: 9px;
        color: var(--ag-muted);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .el-card.active .el-tag {
        color: var(--fam-accent, var(--ag-accent-text));
        font-weight: 700;
      }
      .el-sym {
        font-size: 21px;
        font-weight: 800;
        line-height: 1.1;
        letter-spacing: -0.025em;
        color: var(--ag-fg);
        margin: 3px 0 1px;
      }
      .el-card.active .el-sym {
        color: var(--fam-accent, var(--ag-accent-text));
      }
      .el-name {
        font-size: 10px;
        font-weight: 500;
        color: var(--ag-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .el-card.active .el-name {
        color: var(--ag-fg);
        font-weight: 600;
      }
      .el-quota-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 2.5px;
        background: rgba(128, 128, 128, 0.10);
      }
      .el-quota-fill {
        height: 100%;
        background: var(--q-color, var(--ag-muted));
        opacity: 0.65;
        transition: width 0.25s ease, background 0.15s ease;
      }
      .el-card.active .el-quota-fill,
      .pt-cell.live.active .el-quota-fill {
        background: var(--fam-accent, var(--q-color, var(--ag-accent)));
        opacity: 1;
      }

      /* 8-Column Periods 1-3 Scientific Periodic Table View */
      .pt-grid {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 5px;
        padding: 7px;
        border-radius: 13px;
        background: var(--ag-tray-bg);
        border: 1px solid var(--ag-border);
        margin-bottom: 12px;
      }
      .pt-banner {
        grid-row: 1;
        grid-column: 2 / 8;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 4px 10px;
        margin: 0 2px;
        border-radius: 9px;
        background: var(--ag-tile-bg);
        border: 1px solid var(--ag-border);
        border-left: 3px solid var(--fam-accent, var(--ag-accent));
        box-shadow: var(--ag-tile-shadow);
        min-width: 0;
      }
      .pt-banner-title {
        font-size: 11px;
        font-weight: 700;
        color: var(--ag-fg);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .pt-banner-desc {
        font-size: 9.5px;
        color: var(--ag-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }
      .pt-cell {
        position: relative;
        height: 44px;
        border-radius: 9px;
        border: 1px solid transparent;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2px;
        overflow: hidden;
      }
      .pt-cell.ghost {
        border: 1px dashed var(--ag-ghost-border);
        background: transparent;
        opacity: 0.42;
        cursor: default;
      }
      .pt-cell.ghost .pt-z {
        opacity: 0.42;
      }
      .pt-cell.ghost .pt-sym {
        font-size: 10.5px;
        font-weight: 600;
        color: var(--ag-muted);
        opacity: 0.42;
      }
      .pt-cell.live {
        border-color: var(--ag-border);
        background: var(--ag-tile-bg);
        box-shadow: var(--ag-tile-shadow);
        cursor: pointer;
        transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
      }
      .pt-cell.live:hover:not(.disabled) {
        transform: translateY(-2px);
        border-color: var(--fam-accent, var(--ag-muted));
        box-shadow: 0 5px 12px rgba(15, 23, 42, 0.09);
      }
      .pt-cell.live.active {
        background: var(--fam-soft, var(--ag-accent-soft));
        border-color: var(--fam-accent, var(--ag-accent-border));
        box-shadow: 0 0 0 1px var(--fam-accent, var(--ag-accent-border)), 0 4px 10px rgba(15, 23, 42, 0.08);
      }
      .pt-cell.live.disabled {
        opacity: 0.38;
        border-style: dashed;
        box-shadow: none;
        cursor: not-allowed;
      }
      .pt-z {
        position: absolute;
        top: 2px;
        left: 4px;
        font-size: 7.5px;
        font-weight: 600;
        color: var(--ag-muted);
        font-variant-numeric: tabular-nums;
      }
      .pt-fam-dot {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 4.5px;
        height: 4.5px;
        border-radius: 50%;
        background: var(--fam-accent, var(--ag-accent));
        opacity: 0.72;
      }
      .pt-cell.live.active .pt-fam-dot {
        opacity: 1;
      }
      .pt-sym {
        font-size: 14px;
        font-weight: 800;
        line-height: 1;
        margin-top: 4px;
        letter-spacing: -0.02em;
        color: var(--ag-fg);
      }
      .pt-cell.live.active .pt-sym {
        color: var(--fam-accent, var(--ag-accent-text));
      }
      .pt-sub {
        font-size: 8px;
        font-weight: 600;
        color: var(--ag-muted);
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        margin-top: 1px;
      }
      .pt-cell.live.active .pt-sub {
        color: var(--fam-accent, var(--ag-accent-text));
        font-weight: 700;
      }

      /* Companion non-element models inside unified soft tray */
      .comp-tray {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 5px;
        padding: 5px;
        border-radius: 12px;
        border: 1px solid var(--ag-border);
        background: var(--ag-tray-bg);
        margin-bottom: 10px;
      }
      .comp-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 7px 9px;
        border-radius: 8px;
        border: 1px solid var(--ag-border);
        background: var(--ag-tile-bg);
        box-shadow: var(--ag-tile-shadow);
        color: var(--ag-fg);
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease, transform 0.12s ease;
        min-width: 0;
      }
      .comp-btn:hover:not(.disabled) {
        border-color: var(--ag-muted);
        transform: translateY(-1px);
      }
      .comp-btn.active {
        background: var(--ag-accent-soft);
        border-color: var(--ag-accent-border);
        box-shadow: 0 0 0 1px var(--ag-accent-border);
        color: var(--ag-accent-text);
      }
      .comp-btn.is-zero:not(.active) {
        opacity: 0.62;
        border-style: dashed;
        box-shadow: none;
      }
      .comp-btn.disabled {
        opacity: 0.42;
        cursor: not-allowed;
        box-shadow: none;
      }
      .comp-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .comp-meta {
        font-size: 10px;
        font-weight: 700;
        color: var(--ag-muted);
        background: var(--ag-surface);
        padding: 1px 6px;
        border-radius: 999px;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      .comp-meta.ok { color: #059669; background: rgba(16, 185, 129, 0.11); }
      .comp-meta.low { color: #d97706; background: rgba(245, 158, 11, 0.13); }
      .comp-meta.crit { color: #dc2626; background: rgba(239, 68, 68, 0.12); }
      .comp-meta.zero { color: #64748b; background: rgba(100, 116, 139, 0.12); }
      .panel.is-dark .comp-meta.ok { color: #34d399; }
      .panel.is-dark .comp-meta.low { color: #fbbf24; }
      .panel.is-dark .comp-meta.crit { color: #f87171; }
      .panel.is-dark .comp-meta.zero { color: #94a3b8; }
      .comp-btn.active .comp-meta {
        color: var(--ag-accent-text);
        background: rgba(240, 122, 56, 0.15);
      }
      .comp-meta-group {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .comp-meta-wk {
        font-size: 9.5px;
        font-weight: 700;
        padding: 1px 5px;
        border-radius: 999px;
        font-variant-numeric: tabular-nums;
        background: var(--ag-surface);
        color: var(--ag-muted);
      }
      .comp-meta-wk.ok { color: #059669; background: rgba(16, 185, 129, 0.09); }
      .comp-meta-wk.low { color: #d97706; background: rgba(245, 158, 11, 0.12); }
      .comp-meta-wk.crit { color: #dc2626; background: rgba(239, 68, 68, 0.12); }
      .comp-meta-wk.zero { color: #64748b; background: rgba(100, 116, 139, 0.12); }
      .panel.is-dark .comp-meta-wk.ok { color: #34d399; }
      .panel.is-dark .comp-meta-wk.low { color: #fbbf24; }
      .panel.is-dark .comp-meta-wk.crit { color: #f87171; }
      .panel.is-dark .comp-meta-wk.zero { color: #94a3b8; }
      .comp-btn.active .comp-meta-wk.ok {
        color: var(--ag-accent-text);
        background: rgba(240, 122, 56, 0.13);
      }
      .comp-btn.comp-btn-full {
        grid-column: 1 / -1;
      }
      .comp-left {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .comp-orch-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 18px;
        height: 18px;
        border-radius: 5px;
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(14, 165, 233, 0.16));
        color: #6366f1;
        font-size: 9px;
        font-weight: 800;
        flex-shrink: 0;
      }
      .panel.is-dark .comp-orch-icon {
        color: #818cf8;
      }
      .comp-subpill {
        font-size: 9.5px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--ag-surface-hover);
        color: var(--ag-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 175px;
      }
      .comp-btn.active .comp-subpill {
        background: rgba(240, 122, 56, 0.16);
        color: var(--ag-accent-text);
      }

      /* Unified Orchestrator planner selector */
      .orch-box {
        border-top: 1px solid var(--ag-border);
        padding-top: 8px;
        margin-bottom: 8px;
      }
      .orch-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10.5px;
        margin-bottom: 6px;
      }
      .orch-hdr-title {
        font-weight: 700;
        color: var(--ag-fg);
      }
      .orch-hdr-hint {
        font-size: 10px;
        color: var(--ag-muted);
      }
      .orch-planners {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
      }
      .orch-chip {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1px;
        padding: 6px 8px;
        border-radius: 9px;
        border: 1px solid var(--ag-border);
        background: var(--ag-surface);
        color: var(--ag-fg);
        font-family: inherit;
        cursor: pointer;
        text-align: left;
        transition: background 0.12s ease, border-color 0.12s ease, transform 0.1s ease;
        min-width: 0;
      }
      .orch-chip:hover:not(.disabled) {
        background: var(--ag-surface-hover);
        border-color: var(--ag-muted);
        transform: translateY(-1px);
      }
      .orch-chip.active {
        background: var(--ag-accent-soft);
        border-color: var(--ag-accent-border);
        box-shadow: 0 0 0 1px var(--ag-accent-border);
        color: var(--ag-accent-text);
      }
      .orch-chip.disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }
      .orch-chip-name {
        font-size: 11px;
        font-weight: 700;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .orch-chip-meta {
        font-size: 9.5px;
        color: var(--ag-muted);
        font-variant-numeric: tabular-nums;
      }
      .orch-chip.active .orch-chip-meta {
        color: var(--ag-accent-text);
        font-weight: 600;
      }

      /* Info banner & Effort Slider */
      .info-strip {
        font-size: 10px;
        color: var(--ag-muted);
        opacity: 0.85;
        margin: 0 2px 8px;
        min-height: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .slider-box {
        border-top: 1px solid var(--ag-border);
        padding-top: 10px;
      }
      .slider-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }
      .slider-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--ag-fg);
      }
      .slider-val {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        border: 1px solid transparent;
        color: var(--ag-accent-text);
        background: var(--ag-accent-soft);
        transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;
      }
      .slider-val.is-calm {
        color: #059669;
        background: rgba(16, 185, 129, 0.11);
        border-color: rgba(16, 185, 129, 0.25);
      }
      .panel.is-dark .slider-val.is-calm { color: #34d399; }
      .slider-val.is-warn {
        color: #d97706;
        background: rgba(245, 158, 11, 0.12);
        border-color: rgba(245, 158, 11, 0.28);
      }
      .panel.is-dark .slider-val.is-warn { color: #fbbf24; }
      .slider-val.is-max {
        color: #be185d;
        background: linear-gradient(90deg, rgba(234, 88, 12, 0.12), rgba(225, 29, 72, 0.14), rgba(147, 51, 234, 0.16));
        border-color: rgba(219, 39, 119, 0.36);
      }
      .panel.is-dark .slider-val.is-max { color: #f472b6; }
      .slider-track-wrap {
        position: relative;
        height: 32px;
        display: flex;
        align-items: center;
        cursor: grab;
        touch-action: none;
        user-select: none;
        outline: none;
        will-change: transform;
      }
      .slider-track-wrap.dragging {
        cursor: grabbing;
      }
      .slider-track-wrap:focus-visible .slider-track {
        box-shadow: var(--ag-track-inset), 0 0 0 2px rgba(99, 102, 241, 0.45);
      }
      .slider-track {
        position: relative;
        width: 100%;
        height: 32px;
        border-radius: 999px;
        background: var(--ag-track-bg);
        box-shadow: var(--ag-track-inset);
        overflow: hidden;
      }
      .slider-fill {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 32px;
        border-radius: 999px;
        overflow: hidden;
        will-change: width;
      }
      .slider-fill-layer {
        position: absolute;
        inset: 0;
        border-radius: 999px;
        pointer-events: none;
      }
      .slider-fill-calm {
        background: linear-gradient(90deg, #10b981 0%, #06b6d4 100%);
        opacity: 1;
      }
      .slider-fill-warn {
        background: linear-gradient(90deg, #f59e0b 0%, #f97316 100%);
        opacity: 0;
      }
      .slider-fill-max {
        background: linear-gradient(90deg, #ea580c 0%, #e11d48 44%, #9333ea 82%, #6d28d9 100%);
        opacity: 0;
      }
      .slider-stardust {
        position: absolute;
        inset: 0;
        overflow: hidden;
        border-radius: 999px;
        opacity: 0;
        pointer-events: none;
      }
      .slider-star-canvas {
        display: block;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }
      .slider-thumb {
        position: absolute;
        top: 3px;
        left: 0;
        width: 26px;
        height: 26px;
        pointer-events: none;
        z-index: 3;
        will-change: transform;
      }
      .slider-thumb-core {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #ffffff 0%, #f8fafc 70%, #e2e8f0 100%);
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(15, 23, 42, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.95);
        transition: transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
      }
      .slider-track-wrap:hover .slider-thumb-core {
        transform: scale(1.04);
      }
      .slider-track-wrap.dragging .slider-thumb-core {
        transform: scale(1.08);
        box-shadow: 0 3px 10px rgba(15, 23, 42, 0.34), 0 0 0 1px rgba(15, 23, 42, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.95);
      }
      .slider-track-wrap.is-max .slider-thumb-core {
        box-shadow: 0 2px 8px rgba(225, 29, 72, 0.35), 0 0 11px rgba(147, 51, 234, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.92), inset 0 1px 1px rgba(255, 255, 255, 0.95);
      }
      .slider-stops {
        position: relative;
        height: 22px;
        margin-top: 6px;
      }
      .stop-btn {
        position: absolute;
        top: 0;
        border: 1px solid transparent;
        background: transparent;
        color: var(--ag-muted);
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        padding: 2px 8px;
        border-radius: 999px;
        white-space: nowrap;
        transition: color 0.14s ease, background 0.14s ease, border-color 0.14s ease;
      }
      .stop-btn:hover:not(:disabled) {
        color: var(--ag-fg);
        background: var(--ag-surface-hover);
      }
      .stop-btn.active {
        color: #d97706;
        background: rgba(245, 158, 11, 0.11);
        border-color: rgba(245, 158, 11, 0.28);
        font-weight: 700;
      }
      .panel.is-dark .stop-btn.active { color: #fbbf24; }
      .stop-btn.active.is-calm {
        color: #059669;
        background: rgba(16, 185, 129, 0.11);
        border-color: rgba(16, 185, 129, 0.28);
      }
      .panel.is-dark .stop-btn.active.is-calm { color: #34d399; }
      .stop-btn.active.is-max {
        color: #be185d;
        background: linear-gradient(90deg, rgba(234, 88, 12, 0.12), rgba(225, 29, 72, 0.14), rgba(147, 51, 234, 0.16));
        border-color: rgba(219, 39, 119, 0.36);
      }
      .panel.is-dark .stop-btn.active.is-max { color: #f472b6; }
      .stop-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .slider-fixed {
        font-size: 11px;
        color: var(--ag-muted);
        background: var(--ag-surface);
        border: 1px solid var(--ag-border);
        border-radius: 9px;
        padding: 8px 10px;
        text-align: center;
      }
      .ftr-tip {
        margin-top: 9px;
        padding-top: 7px;
        border-top: 1px dashed var(--ag-border);
        font-size: 9.5px;
        color: var(--ag-muted);
        text-align: center;
        opacity: 0.78;
      }
    </style>
    <div class="panel" role="dialog" aria-label="Periodic Model Picker"></div>
  \`;

  const panel = shadow.querySelector('.panel');
  let activeBtn = null;
  let hoveredNote = '';
  let optimisticState = null;
  let btnObserver = null;
  let viewMode = 'cards';
  try {
    const saved = localStorage.getItem(VIEW_STORAGE_KEY);
    if (saved === 'cards' || saved === 'pt') viewMode = saved;
  } catch {}

  function applyTheme() {
    const t = readHostTheme();
    panel.classList.toggle('is-dark', !t.isLight);
    overlayHost.style.setProperty('--ag-fg', t.fg);
    overlayHost.style.setProperty('--ag-muted', t.muted);
    overlayHost.style.setProperty('--ag-card', t.cardBg);
    overlayHost.style.setProperty('--ag-border', t.isLight ? 'rgba(15, 23, 42, 0.09)' : 'rgba(255, 255, 255, 0.10)');
    overlayHost.style.setProperty('--ag-surface', t.isLight ? 'rgba(15, 23, 42, 0.03)' : 'rgba(255, 255, 255, 0.045)');
    overlayHost.style.setProperty('--ag-surface-hover', t.isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.09)');
    overlayHost.style.setProperty('--ag-tile-bg', t.isLight ? '#ffffff' : 'rgba(255, 255, 255, 0.045)');
    overlayHost.style.setProperty('--ag-tile-shadow', t.isLight ? '0 1px 2px rgba(15, 23, 42, 0.05)' : '0 1px 2px rgba(0, 0, 0, 0.25)');
    overlayHost.style.setProperty('--ag-tray-bg', t.isLight ? 'rgba(15, 23, 42, 0.028)' : 'rgba(0, 0, 0, 0.24)');
    overlayHost.style.setProperty('--ag-track-bg', t.isLight ? '#e5e7eb' : 'rgba(255, 255, 255, 0.09)');
    overlayHost.style.setProperty('--ag-track-inset', t.isLight ? 'inset 0 1px 2px rgba(15, 23, 42, 0.09)' : 'inset 0 1px 3px rgba(0, 0, 0, 0.38)');
    overlayHost.style.setProperty('--ag-ghost-border', t.isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.07)');
    overlayHost.style.setProperty('--ag-font', t.font);
    overlayHost.style.setProperty('--ag-accent-text', t.isLight ? '#d95f1e' : '#fb923c');
    overlayHost.style.setProperty('--ag-accent-soft', t.isLight ? 'rgba(240, 122, 56, 0.10)' : 'rgba(240, 122, 56, 0.16)');
  }

  // Elliptical clockwise galaxy starfield for peak reasoning tier (e.g. High on Argon, XHigh on Neon/Helium)
  const MP_STAR_COUNT = 28;
  const mpStarState = {
    rafId: 0,
    active: false,
    lastTs: 0,
    time: 0,
    canvas: null,
    fill: null,
    stars: Array.from({ length: MP_STAR_COUNT }, (_, i) => {
      const s1 = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 39.3468 + 11.135) * 24634.6345;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 93.9898 + 41.732) * 19283.4712;
      const r3 = s3 - Math.floor(s3);
      const isOuter = i % 3 !== 0;
      return {
        theta: (i / MP_STAR_COUNT) * Math.PI * 2 + (r1 - 0.5) * 0.28,
        speed: (isOuter ? 0.34 : 0.24) + r2 * 0.14,
        rxScale: 0.90 + r3 * 0.10,
        ryScale: isOuter ? (0.72 + r2 * 0.26) : (0.36 + r1 * 0.32),
        yJitter: (r2 - 0.5) * 2.2,
        radius: 0.55 + r1 * r3 * 1.15,
        baseAlpha: isOuter ? (0.60 + r3 * 0.34) : (0.44 + r2 * 0.34),
        twinkleSpeed: 1.4 + r2 * 2.4,
        twinklePhase: r1 * Math.PI * 2,
      };
    }),
  };

  function drawMpStarfield(tSec) {
    const canvas = mpStarState.canvas;
    const fill = mpStarState.fill;
    if (!canvas || !fill || !canvas.isConnected) return;
    const w = fill.clientWidth || 0;
    const h = fill.clientHeight || 32;
    if (w <= 4 || h <= 4) return;
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.46;
    const cy = h * 0.5;
    const baseRx = Math.max(8, (w - 28) * 0.48);
    const baseRy = h * 0.34;
    for (let i = 0; i < mpStarState.stars.length; i++) {
      const s = mpStarState.stars[i];
      const ang = s.theta + tSec * s.speed;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const x = cx + cosA * baseRx * s.rxScale;
      const y = cy + sinA * baseRy * s.ryScale + s.yJitter;
      if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue;
      const depth = 0.78 + 0.22 * ((sinA + 1) * 0.5);
      const twinkle = 0.76 + 0.24 * Math.sin(tSec * s.twinkleSpeed + s.twinklePhase);
      const alpha = Math.min(1, s.baseAlpha * depth * twinkle);
      const r = s.radius * (0.9 + 0.14 * depth);
      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (s.radius > 1.05 && alpha > 0.7) {
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (alpha * 0.26).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, r + 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function stepMpStarfield(ts) {
    if (!mpStarState.active || !mpStarState.canvas || !mpStarState.canvas.isConnected) {
      mpStarState.rafId = 0;
      mpStarState.lastTs = 0;
      return;
    }
    const dt = mpStarState.lastTs
      ? Math.min(0.05, Math.max(0.001, (ts - mpStarState.lastTs) / 1000))
      : 0.016;
    mpStarState.lastTs = ts;
    mpStarState.time += dt;
    drawMpStarfield(mpStarState.time);
    mpStarState.rafId = requestAnimationFrame(stepMpStarfield);
  }

  function setMpStarfieldActive(shouldRun, canvas, fill) {
    if (canvas) mpStarState.canvas = canvas;
    if (fill) mpStarState.fill = fill;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldRun && mpStarState.canvas && mpStarState.fill) {
      drawMpStarfield(mpStarState.time);
      if (prefersReduced) return;
      if (!mpStarState.active) {
        mpStarState.active = true;
        mpStarState.lastTs = 0;
        if (!mpStarState.rafId) {
          mpStarState.rafId = requestAnimationFrame(stepMpStarfield);
        }
      }
    } else {
      mpStarState.active = false;
      if (mpStarState.rafId) {
        cancelAnimationFrame(mpStarState.rafId);
        mpStarState.rafId = 0;
      }
      mpStarState.lastTs = 0;
    }
  }

  let mpSpringRaf = 0;
  function stopMpEffects() {
    setMpStarfieldActive(false);
    mpStarState.canvas = null;
    mpStarState.fill = null;
    if (mpSpringRaf) {
      cancelAnimationFrame(mpSpringRaf);
      mpSpringRaf = 0;
    }
  }

  function quotaTone(pct) {
    if (pct == null) return { cls: '', color: 'var(--ag-muted)' };
    if (pct <= 0) return { cls: 'zero', color: '#94a3b8' };
    if (pct <= 10) return { cls: 'crit', color: '#ef4444' };
    if (pct <= 30) return { cls: 'low', color: '#f59e0b' };
    return { cls: 'ok', color: '#10b981' };
  }

  function familyStyleAttr(family) {
    const fam = FAMILY_COLORS[family];
    if (!fam) return '';
    return '--fam-accent:' + fam.accent + ';--fam-soft:' + fam.soft + ';';
  }

  function positionPanel() {
    if (!activeBtn || !activeBtn.isConnected) {
      closePicker();
      return;
    }
    const r = activeBtn.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    const pw = panel.offsetWidth || 408;
    const ph = panel.offsetHeight || 340;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8));
    panel.style.left = left + 'px';

    if (r.top >= ph + 14) {
      panel.style.top = 'auto';
      panel.style.bottom = (window.innerHeight - r.top + 8) + 'px';
    } else {
      panel.style.bottom = 'auto';
      panel.style.top = Math.min(window.innerHeight - ph - 8, r.bottom + 8) + 'px';
    }
  }

  function detachBtnObserver() {
    if (btnObserver) {
      try { btnObserver.disconnect(); } catch {}
      btnObserver = null;
    }
  }

  let autoRefreshTimer = null;

  function stopAutoRefresh() {
    if (autoRefreshTimer) {
      clearInterval(autoRefreshTimer);
      autoRefreshTimer = null;
    }
  }

  function triggerQuotaRefresh(ctx) {
    const liveCtx = findModelContext(activeBtn) || ctx;
    const tasks = [];
    if (liveCtx && typeof liveCtx.refreshModels === 'function') {
      tasks.push(
        Promise.resolve(liveCtx.refreshModels()).catch(() => {})
      );
    }
    tasks.push(
      callHostQuota().then((snap) => {
        if (snap && snap.ok) {
          liveQuotaSnapshot = snap;
          if (overlayHost.style.display === 'block') {
            render();
          }
        }
      }).catch(() => {})
    );
    return Promise.all(tasks).then(() => {
      if (overlayHost.style.display === 'block') {
        render();
      }
    });
  }

  function startAutoRefresh(ctx) {
    stopAutoRefresh();
    autoRefreshTimer = setInterval(() => {
      if (overlayHost.style.display !== 'block' || !activeBtn) {
        stopAutoRefresh();
        return;
      }
      triggerQuotaRefresh(ctx);
    }, 10000);
  }

  function closePicker() {
    stopAutoRefresh();
    stopMpEffects();
    detachBtnObserver();
    if (overlayHost.style.display === 'none') return;
    overlayHost.style.display = 'none';
    activeBtn = null;
    hoveredNote = '';
    optimisticState = null;
  }

  function openNativeMenu(btn) {
    const ctx = findModelContext(btn);
    closePicker();
    if (ctx && typeof ctx.setIsOpen === 'function') {
      ctx.setIsOpen(true);
    }
  }

  function isPickerReadOnly(btn, ctx) {
    if (!btn) return false;
    if (btn.disabled || btn.getAttribute('aria-disabled') === 'true' || btn.hasAttribute('data-disabled')) {
      return true;
    }
    if (typeof ctx?.disabledReason === 'string' && ctx.disabledReason.trim()) {
      return true;
    }
    return false;
  }

  function pulseReadOnlyBanner() {
    const b = panel.querySelector('.readonly-banner');
    if (!b) return;
    b.classList.remove('pulse');
    void b.offsetWidth;
    b.classList.add('pulse');
    setTimeout(() => b.classList.remove('pulse'), 240);
  }

  function applySelectedOption(ctx, targetOpt) {
    if (!targetOpt || targetOpt.disabled) return;
    const liveCtx = findModelContext(activeBtn) || ctx;
    if (isPickerReadOnly(activeBtn, liveCtx)) {
      pulseReadOnlyBanner();
      return;
    }
    if (!liveCtx || typeof liveCtx.setSelectedModel !== 'function') return;
    optimisticState = { opt: targetOpt, plannerOpt: null, until: Date.now() + 450 };
    panel._settleUntil = 0;
    liveCtx.setSelectedModel(targetOpt);
    render();
    setTimeout(() => render(), 60);
    setTimeout(() => render(), 180);
  }

  function applyOrchestratorPick(ctx, orchEntry, targetPlannerOpt, keepSettle) {
    const liveCtx = findModelContext(activeBtn) || ctx;
    if (isPickerReadOnly(activeBtn, liveCtx)) {
      pulseReadOnlyBanner();
      return;
    }
    if (!liveCtx || typeof liveCtx.setSelectedModel !== 'function') return;
    const orchOpt = (isOrchestratorOpt(liveCtx.selectedModel) && !liveCtx.selectedModel.disabled)
      ? liveCtx.selectedModel
      : orchEntry?.primaryOrchOpt;
    if (!orchOpt || orchOpt.disabled) return;

    const plannerOpt = targetPlannerOpt || orchEntry?.activePlannerOpt || null;
    if (plannerOpt && typeof liveCtx.orchestratorPick?.select === 'function') {
      const defVal = liveCtx.orchestratorDefaultPlanner?.value;
      liveCtx.orchestratorPick.select(plannerOpt.value === defVal ? 0 : plannerOpt.value);
    }
    optimisticState = { opt: orchOpt, plannerOpt, until: Date.now() + 500 };
    if (!keepSettle) panel._settleUntil = 0;
    liveCtx.setSelectedModel(orchOpt);
    if (!keepSettle) {
      render();
      setTimeout(() => render(), 60);
      setTimeout(() => render(), 180);
    }
  }

  function selectOrchestratorPlanner(ctx, orchEntry, plannerEntry) {
    if (!orchEntry || !plannerEntry || plannerEntry.allDisabled) return;
    const curTier = orchEntry.activePlannerTier;
    let targetOpt = null;
    if (curTier && plannerEntry.tiersByName.has(curTier) && !plannerEntry.tiersByName.get(curTier).disabled) {
      targetOpt = plannerEntry.tiersByName.get(curTier);
    } else if (curTier && plannerEntry.tiers.length) {
      const wantIdx = TIER_ORDER.indexOf(curTier);
      const enabledTiers = plannerEntry.tiers.filter((x) => !x.opt.disabled);
      enabledTiers.sort((a, b) => Math.abs(TIER_ORDER.indexOf(a.tier) - wantIdx) - Math.abs(TIER_ORDER.indexOf(b.tier) - wantIdx));
      targetOpt = enabledTiers[0]?.opt || plannerEntry.defaultOpt;
    } else {
      targetOpt = plannerEntry.defaultOpt;
    }
    applyOrchestratorPick(ctx, orchEntry, targetOpt, false);
    triggerQuotaRefresh(ctx);
  }

  function selectBaseEntry(ctx, entry, currentTier) {
    if (!entry || entry.allDisabled) {
      hoveredNote = localizeDescription(entry) || (entry?.baseName + ' 当前不可用');
      render();
      triggerQuotaRefresh(ctx);
      return;
    }
    if (entry.isUnifiedOrchestrator) {
      applyOrchestratorPick(ctx, entry, entry.activePlannerOpt, false);
      triggerQuotaRefresh(ctx);
      return;
    }
    let targetOpt = null;
    if (currentTier && entry.tiersByName.has(currentTier) && !entry.tiersByName.get(currentTier).disabled) {
      targetOpt = entry.tiersByName.get(currentTier);
    } else if (currentTier && entry.tiers.length) {
      // Preserve effort closeness when switching from e.g. XHigh (Neon) -> Argon (max High).
      const wantIdx = TIER_ORDER.indexOf(currentTier);
      const enabledTiers = entry.tiers.filter((x) => !x.opt.disabled);
      enabledTiers.sort((a, b) => Math.abs(TIER_ORDER.indexOf(a.tier) - wantIdx) - Math.abs(TIER_ORDER.indexOf(b.tier) - wantIdx));
      targetOpt = enabledTiers[0]?.opt || entry.defaultOpt;
    } else {
      targetOpt = entry.defaultOpt;
    }

    applySelectedOption(ctx, targetOpt);
    triggerQuotaRefresh(ctx);
  }

  function render() {
    if (!activeBtn || !activeBtn.isConnected || overlayHost.style.display === 'none') return;
    // Let the slider's spring animation finish before rebuilding the panel DOM.
    const settleLeft = (panel._settleUntil || 0) - Date.now();
    if (settleLeft > 0) {
      clearTimeout(panel._settleTimer);
      panel._settleTimer = setTimeout(() => render(), settleLeft + 20);
      return;
    }
    const ctx = findModelContext(activeBtn);
    if (!ctx) {
      closePicker();
      return;
    }

    if (optimisticState) {
      const modelMatched = ctx.selectedModel?.value === optimisticState.opt.value;
      const plannerMatched = !optimisticState.plannerOpt || (() => {
        const picked = Number(ctx.orchestratorPick?.model || 0);
        const effVal = picked > 0 ? picked : ctx.orchestratorDefaultPlanner?.value;
        return effVal === optimisticState.plannerOpt.value;
      })();
      if ((modelMatched && plannerMatched) || Date.now() > optimisticState.until) {
        optimisticState = null;
      }
    }
    const effectiveSelected = optimisticState ? optimisticState.opt : ctx.selectedModel;

    const { elements, companions, byBase, hasUnifiedOrch } = collectGroupedModels(ctx);
    const selLabel = effectiveSelected?.label || '';
    const splitSel = splitLabelTier(selLabel);
    const isOrchSelected = hasUnifiedOrch && isOrchestratorOpt(effectiveSelected) && byBase.has('Orchestrator');
    const activeBaseName = isOrchSelected ? 'Orchestrator' : splitSel.baseName;
    const activeEntry = byBase.get(activeBaseName) || elements[0] || companions[0] || null;
    const activeTier = activeEntry?.isUnifiedOrchestrator ? activeEntry.activePlannerTier : splitSel.tier;
    const sliderSelectedVal = activeEntry?.isUnifiedOrchestrator ? activeEntry.activePlannerOpt?.value : effectiveSelected?.value;
    const activeElMeta = activeEntry?.element;

    const activeQuotaNum = activeEntry?.quotaFraction != null ? Math.round(activeEntry.quotaFraction * 100) : null;
    const worstQuotaNum = getWorstQuotaNum(activeEntry);
    const qTone = quotaTone(worstQuotaNum ?? activeQuotaNum);
    const hasActive5h = typeof activeEntry?.fiveFraction === 'number';
    const hasActiveWk = typeof activeEntry?.weeklyFraction === 'number';
    let subLineHtml = '';
    if (hasActive5h || hasActiveWk) {
      const parts = [];
      if (hasActive5h) {
        const p5 = Math.round(activeEntry.fiveFraction * 100);
        const t5 = quotaTone(p5);
        const r5 = p5 < 100 ? formatCompactReset(activeEntry.fiveResetSeconds) : '';
        parts.push('<span class="hdr-q-val ' + t5.cls + '">5h ' + p5 + '%</span>' + (r5 ? '<span class="hdr-q-rt"> ' + esc(r5) + '</span>' : ''));
      }
      if (hasActiveWk) {
        const pw = Math.round(activeEntry.weeklyFraction * 100);
        const tw = quotaTone(pw);
        const rw = formatCompactReset(activeEntry.weeklyResetSeconds);
        parts.push('<span class="hdr-q-val ' + tw.cls + '">周 ' + pw + '%</span>' + (rw ? '<span class="hdr-q-rt"> ' + esc(rw) + '</span>' : ''));
      }
      subLineHtml = parts.join('<span class="hdr-q-sep">·</span>');
    } else {
      const quotaPct = activeQuotaNum != null ? activeQuotaNum + '%' : '—';
      const resetText = formatResetTime(activeEntry?.resetTimeSeconds);
      const subText = [
        quotaPct !== '—' ? ('配额 ' + quotaPct) : '',
        resetText,
      ].filter(Boolean).join(' · ') || (activeTier ? ('强度 ' + activeTier) : '标准模式');
      subLineHtml = esc(subText);
    }
    const subTitle = formatPoolQuotaTitle(activeEntry);

    const isMaxTierSelected = Boolean(
      activeEntry &&
      activeEntry.tiers.length > 1 &&
      activeEntry.tiers[activeEntry.tiers.length - 1]?.tier === activeTier
    );

    const hdrTitle = activeEntry?.isUnifiedOrchestrator && activeEntry.activePlannerEntry
      ? ('Orchestrator · ' + activeEntry.activePlannerEntry.shortName)
      : (activeEntry?.baseName || selLabel || '选择模型');

    const elementGridHtml = viewMode === 'pt'
      ? renderPeriodicGrid(elements, activeBaseName, activeEntry)
      : renderElementCards(elements, activeBaseName);

    const geminiPoolRef = elements.find((e) => typeof e.weeklyFraction === 'number' || typeof e.fiveFraction === 'number') || elements[0] || null;
    const geminiPoolChip = buildPoolBadgeHtml(geminiPoolRef, '');
    const compPoolRef = companions.find((e) => !e.isUnifiedOrchestrator && (typeof e.weeklyFraction === 'number' || typeof e.fiveFraction === 'number')) || null;
    const compPoolChip = compPoolRef ? buildPoolBadgeHtml(compPoolRef, /claude|gpt/i.test(compPoolRef.baseName) ? '3P' : '') : '';

    const compHtml = companions.map((entry) => {
      const isActive = entry.baseName === activeBaseName;
      const pctNum = entry.quotaFraction != null ? Math.round(entry.quotaFraction * 100) : null;
      const pct = pctNum != null ? pctNum + '%' : '';
      const hasWk = typeof entry.weeklyFraction === 'number';
      const wkNum = hasWk ? Math.round(entry.weeklyFraction * 100) : null;
      const wkTone = quotaTone(wkNum);
      const tone = quotaTone(pctNum);
      const titleAttr = formatPoolQuotaTitle(entry) ? (' title="' + esc(entry.baseName + ' · ' + formatPoolQuotaTitle(entry)) + '"') : '';
      const isZero = pctNum === 0 || wkNum === 0;
      if (entry.isUnifiedOrchestrator) {
        const pShort = entry.activePlannerEntry?.shortName || '';
        const pTier = entry.activePlannerTier || '';
        const pillText = [pShort, pTier].filter(Boolean).join(' · ');
        const orchMetaHtml = hasWk
          ? \`<span class="comp-meta-group"><span class="comp-meta \${tone.cls}">5h \${esc(pct || '—')}</span><span class="comp-meta-wk \${wkTone.cls}">周 \${wkNum}%</span></span>\`
          : \`<span class="comp-meta \${tone.cls}">\${esc(pct || 'Agent')}</span>\`;
        return \`
          <button type="button" class="comp-btn comp-btn-full \${isActive ? 'active' : ''} \${isZero ? 'is-zero' : ''} \${entry.allDisabled ? 'disabled' : ''}" data-base="Orchestrator"\${titleAttr}>
            <span class="comp-left">
              <span class="comp-orch-icon">OR</span>
              <span class="comp-name">Orchestrator</span>
              \${pillText ? \`<span class="comp-subpill">\${esc(pillText)}</span>\` : ''}
            </span>
            \${orchMetaHtml}
          </button>
        \`;
      }
      const shortName = entry.baseName;
      const fallbackBadge = entry.baseName.startsWith('Orchestrator') ? 'Agent' : (entry.tiers.length > 1 ? entry.tiers.length + '档' : '固定');
      // Keep half-width model names untruncated: the 3P pool chip right above shows both 5h & Weekly.
      // Only swap the per-card pill to 周0% if the weekly pool is exhausted.
      const compMetaHtml = (hasWk && wkNum === 0)
        ? \`<span class="comp-meta zero">周0%</span>\`
        : \`<span class="comp-meta \${tone.cls}">\${esc(pct || fallbackBadge)}</span>\`;
      return \`
        <button type="button" class="comp-btn \${isActive ? 'active' : ''} \${isZero ? 'is-zero' : ''} \${entry.allDisabled ? 'disabled' : ''}" data-base="\${esc(entry.baseName)}"\${titleAttr}>
          <span class="comp-name">\${esc(shortName)}</span>
          \${compMetaHtml}
        </button>
      \`;
    }).join('');

    const activeDesc = hoveredNote || localizeDescription(activeEntry);
    const orchPlannersHtml = activeEntry?.isUnifiedOrchestrator ? renderOrchestratorPlanners(activeEntry) : '';
    const sliderHtml = renderSliderSection(activeEntry, activeTier, sliderSelectedVal);
    const readOnly = isPickerReadOnly(activeBtn, ctx);
    panel.classList.toggle('readonly', readOnly);
    const hdrFamStyle = activeElMeta ? familyStyleAttr(activeElMeta.family) : '';

    const icGrid = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    const icRefresh = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
    const icMenu = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

    stopMpEffects();
    panel.innerHTML = \`
      <div class="hdr">
        <div class="hdr-left">
          <div class="hdr-badge \${isMaxTierSelected ? 'is-max-tier' : ''}" style="\${hdrFamStyle}">
            \${esc(activeElMeta ? activeElMeta.symbol : (activeBaseName.startsWith('Orchestrator') ? 'OR' : 'AI'))}
          </div>
          <div class="hdr-title-wrap">
            <div class="hdr-title">\${esc(hdrTitle)}</div>
            <div class="hdr-sub" title="\${esc(subTitle)}"><span class="q-dot \${qTone.cls}"></span><span>\${subLineHtml}</span></div>
          </div>
        </div>
        <div class="hdr-actions">
          <button type="button" class="icon-btn" data-act="toggle-view" title="切换 元素卡片 / 周期表视图">
            \${icGrid}<span>\${viewMode === 'pt' ? '卡片' : '周期表'}</span>
          </button>
          <button type="button" class="icon-btn" data-act="refresh" title="刷新配额与模型列表">
            \${icRefresh}<span>刷新</span>
          </button>
          <button type="button" class="icon-btn" data-act="native" \${readOnly ? 'disabled title="Agent 运行中暂不可打开原生菜单"' : 'title="打开 Antigravity 原生菜单 (含 View Usage)"'}>
            \${icMenu}<span>原生</span>
          </button>
        </div>
      </div>

      \${readOnly ? \`<div class="readonly-banner"><span class="ro-dot"></span><span>Agent 运行中 · 仅查看配额（结束后自动解锁）</span></div>\` : ''}

      <div class="sec-label">
        <span>Gemini 4 元素</span>
        \${geminiPoolChip || \`<span class="sec-label-sub">\${viewMode === 'pt' ? 'Periods 1–3' : '按原子序数'}</span>\`}
      </div>
      \${elementGridHtml}

      \${companions.length ? \`
        <div class="sec-label">
          <span>其他模型</span>
          \${compPoolChip || '<span class="sec-label-sub">剩余配额</span>'}
        </div>
        <div class="comp-tray">\${compHtml}</div>
      \` : ''}

      \${activeDesc && viewMode !== 'pt' ? \`<div class="info-strip">\${esc(activeDesc)}</div>\` : ''}
      \${orchPlannersHtml}
      \${sliderHtml}
      <div class="ftr-tip">\${readOnly ? '运行中仅支持查看与刷新配额 · 完成后自动恢复切换' : '双击模型直接关闭 · 右键或 Shift+点击打开原生菜单'}</div>
    \`;

    wirePanelEvents(ctx, byBase, activeEntry, activeTier, effectiveSelected, sliderSelectedVal, readOnly);
    positionPanel();
    requestAnimationFrame(() => positionPanel());
  }

  function renderOrchestratorPlanners(orchEntry) {
    const planners = Array.isArray(orchEntry?.planners) ? orchEntry.planners : [];
    if (!planners.length) return '';
    const activeBase = orchEntry.activePlannerEntry?.baseName || '';
    const chips = planners.map((p) => {
      const isAct = p.baseName === activeBase;
      const pct = p.quotaFraction != null ? Math.round(p.quotaFraction * 100) + '%' : '';
      const prefix = p.element ? (p.element.symbol + ' · ') : '';
      return \`
        <button type="button" class="orch-chip \${isAct ? 'active' : ''} \${p.allDisabled ? 'disabled' : ''}" data-orch-planner="\${esc(p.baseName)}">
          <span class="orch-chip-name">\${esc(prefix + p.shortName)}</span>
          <span class="orch-chip-meta">\${esc(pct || (p.tiers.length + '档'))}</span>
        </button>
      \`;
    }).join('');
    return \`
      <div class="orch-box">
        <div class="orch-hdr">
          <span class="orch-hdr-title">规划模型 (Planner)</span>
          <span class="orch-hdr-hint">点击切换编排主力</span>
        </div>
        <div class="orch-planners">\${chips}</div>
      </div>
    \`;
  }

  function renderElementCards(elements, activeBaseName) {
    return '<div class="el-cards-grid">' + elements.map((entry) => {
      const el = entry.element;
      const isActive = entry.baseName === activeBaseName;
      const pct = entry.quotaFraction != null ? Math.round(entry.quotaFraction * 100) : null;
      const tone = quotaTone(pct);
      const tag = entry.allDisabled ? 'Ultra' : (pct !== null ? (pct + '%') : ('P' + el.period));
      const famStyle = familyStyleAttr(el.family) + '--q-color:' + tone.color + ';';
      const elTip = formatPoolQuotaTitle(entry) ? (' title="' + esc(entry.baseName + ' · ' + formatPoolQuotaTitle(entry)) + '"') : '';
      return \`
        <div class="el-card \${isActive ? 'active' : ''} \${entry.allDisabled ? 'disabled' : ''}"
             data-base="\${esc(entry.baseName)}" style="\${famStyle}"\${elTip}>
          <div class="el-top">
            <span>\${String(el.z).padStart(2, '0')}</span>
            <span class="el-tag">\${esc(tag)}</span>
          </div>
          <div class="el-sym">\${esc(el.symbol)}</div>
          <div class="el-name">\${esc(el.name)}</div>
          <div class="el-quota-bar">
            <div class="el-quota-fill" style="width:\${entry.allDisabled ? 0 : (pct ?? 100)}%"></div>
          </div>
        </div>
      \`;
    }).join('') + '</div>';
  }

  function renderPeriodicGrid(elements, activeBaseName, activeEntry) {
    const liveByZ = new Map();
    const extras = [];
    for (const entry of elements) {
      if (entry.element.period <= 3) liveByZ.set(entry.element.z, entry);
      else extras.push(entry);
    }

    const bannerTitle = formatBannerTitle(activeEntry);
    const bannerDesc = hoveredNote || localizeDescription(activeEntry) || '点击高亮元素切换模型';
    const bannerFamStyle = activeEntry?.element ? familyStyleAttr(activeEntry.element.family) : '';
    const bannerHtml = \`
      <div class="pt-banner" style="\${bannerFamStyle}">
        <div class="pt-banner-title">\${esc(bannerTitle)}</div>
        <div class="pt-banner-desc">\${esc(bannerDesc)}</div>
      </div>
    \`;

    const cells = PERIODIC_SLOTS.map((slot) => {
      const entry = liveByZ.get(slot.z);
      const posStyle = \`grid-row:\${slot.period};grid-column:\${slot.col};\`;
      if (!entry) {
        return \`
          <div class="pt-cell ghost" style="\${posStyle}" title="\${esc(slot.z + ' ' + slot.name)}">
            <span class="pt-z">\${slot.z}</span>
            <span class="pt-sym">\${esc(slot.symbol)}</span>
          </div>
        \`;
      }
      const isActive = entry.baseName === activeBaseName;
      const pct = entry.quotaFraction != null ? Math.round(entry.quotaFraction * 100) : null;
      const tone = quotaTone(pct);
      const subText = entry.allDisabled ? 'Ultra' : (pct !== null ? pct + '%' : slot.name);
      const famStyle = familyStyleAttr(slot.family) + '--q-color:' + tone.color + ';';
      const cellTip = formatPoolQuotaTitle(entry) ? (' title="' + esc(entry.baseName + ' · ' + formatPoolQuotaTitle(entry)) + '"') : '';
      return \`
        <div class="pt-cell live \${isActive ? 'active' : ''} \${entry.allDisabled ? 'disabled' : ''}"
             data-base="\${esc(entry.baseName)}"
             style="\${posStyle + famStyle}"\${cellTip}>
          <span class="pt-z">\${slot.z}</span>
          <span class="pt-fam-dot"></span>
          <span class="pt-sym">\${esc(slot.symbol)}</span>
          <span class="pt-sub">\${esc(subText)}</span>
          <div class="el-quota-bar">
            <div class="el-quota-fill" style="width:\${entry.allDisabled ? 0 : (pct ?? 100)}%"></div>
          </div>
        </div>
      \`;
    }).join('');

    const extraRow = extras.length ? renderElementCards(extras, activeBaseName) : '';
    return '<div class="pt-grid">' + bannerHtml + cells + '</div>' + extraRow;
  }

  function sliderPosCss(ratio) {
    return 'calc(16px + (100% - 32px) * ' + ratio + ')';
  }

  function tierBadgeMeta(tiers, idx) {
    const tName = tiers[idx]?.tier || '';
    const isMax = tiers.length > 1 && idx === tiers.length - 1;
    const zh = TIER_META[tName]?.zh || '';
    const text = zh ? (tName + ' · ' + zh) : tName;
    if (isMax) return { text, cls: 'is-max' };
    if (idx === 0) return { text, cls: 'is-calm' };
    return { text, cls: 'is-warn' };
  }

  function renderSliderSection(activeEntry, activeTier, selectedValue) {
    if (!activeEntry || activeEntry.tiers.length <= 1) {
      const note = activeEntry?.options[0]?.opt?.label || '固定推理强度';
      return \`
        <div class="slider-box">
          <div class="slider-hdr">
            <span class="slider-label">推理强度</span>
            <span class="slider-val" style="color:var(--ag-muted);background:var(--ag-surface);border-color:var(--ag-border);">固定配置</span>
          </div>
          <div class="slider-fixed">\${esc(note)}（该模型无多档可调强度）</div>
        </div>
      \`;
    }

    const tiers = activeEntry.tiers;
    let activeIdx = tiers.findIndex((t) => t.tier === activeTier || t.opt.value === selectedValue);
    if (activeIdx < 0) activeIdx = 0;
    const ratio = tiers.length > 1 ? activeIdx / (tiers.length - 1) : 0;
    const bMeta = tierBadgeMeta(tiers, activeIdx);
    const isMax = activeIdx === tiers.length - 1;

    const stops = tiers.map((t, i) => {
      const r = i / (tiers.length - 1);
      const posStyle = i === 0
        ? 'left:0;'
        : i === tiers.length - 1
          ? 'right:0;'
          : \`left:\${sliderPosCss(r)};transform:translateX(-50%);\`;
      const stopTone = i === tiers.length - 1 ? 'is-max' : (i === 0 ? 'is-calm' : '');
      return \`
        <button type="button" class="stop-btn \${i === activeIdx ? 'active' : ''} \${stopTone}" data-tier-idx="\${i}" style="\${posStyle}" \${t.opt.disabled ? 'disabled' : ''}>
          \${esc(t.tier)}
        </button>
      \`;
    }).join('');

    return \`
      <div class="slider-box">
        <div class="slider-hdr">
          <span class="slider-label">推理强度</span>
          <span class="slider-val \${bMeta.cls}" id="mpSliderBadge">\${esc(bMeta.text)}</span>
        </div>
        <div class="slider-track-wrap \${isMax ? 'is-max' : ''}" data-slider-track="1" data-ratio="\${ratio}" data-key="\${esc(activeEntry.baseName)}" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="\${tiers.length - 1}" aria-valuenow="\${activeIdx}">
          <div class="slider-track">
            <div class="slider-fill">
              <div class="slider-fill-layer slider-fill-calm"></div>
              <div class="slider-fill-layer slider-fill-warn"></div>
              <div class="slider-fill-layer slider-fill-max"></div>
              <div class="slider-stardust" aria-hidden="true">
                <canvas class="slider-star-canvas"></canvas>
              </div>
            </div>
          </div>
          <div class="slider-thumb" aria-hidden="true">
            <div class="slider-thumb-core"></div>
          </div>
        </div>
        <div class="slider-stops">\${stops}</div>
      </div>
    \`;
  }

  function wirePanelEvents(ctx, byBase, activeEntry, activeTier, effectiveSelected, sliderSelectedVal, readOnly) {
    panel.querySelector('[data-act="toggle-view"]')?.addEventListener('click', () => {
      viewMode = viewMode === 'pt' ? 'cards' : 'pt';
      try { localStorage.setItem(VIEW_STORAGE_KEY, viewMode); } catch {}
      panel._settleUntil = 0;
      render();
    });
    panel.querySelector('[data-act="refresh"]')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      if (btn.classList.contains('loading')) return;
      btn.classList.add('loading');
      const lbl = btn.querySelector('span');
      if (lbl) lbl.textContent = '刷新中…';
      else btn.textContent = '刷新中…';
      try {
        await triggerQuotaRefresh(ctx);
      } finally {
        if (overlayHost.style.display === 'block') {
          render();
        }
      }
    });
    panel.querySelector('[data-act="native"]')?.addEventListener('click', () => {
      if (readOnly) {
        pulseReadOnlyBanner();
        return;
      }
      if (activeBtn) openNativeMenu(activeBtn);
    });

    for (const node of panel.querySelectorAll('[data-base]')) {
      const base = node.getAttribute('data-base');
      const entry = byBase.get(base);
      if (!entry) continue;
      node.addEventListener('mouseenter', () => {
        const desc = localizeDescription(entry);
        hoveredNote = desc;
        const strip = panel.querySelector('.info-strip');
        if (strip && desc) strip.textContent = desc;
        const bt = panel.querySelector('.pt-banner-title');
        const bd = panel.querySelector('.pt-banner-desc');
        if (bt) bt.textContent = formatBannerTitle(entry);
        if (bd) bd.textContent = desc;
      });
      node.addEventListener('mouseleave', () => {
        hoveredNote = '';
        const activeDesc = localizeDescription(activeEntry);
        const strip = panel.querySelector('.info-strip');
        if (strip) strip.textContent = activeDesc;
        const bt = panel.querySelector('.pt-banner-title');
        const bd = panel.querySelector('.pt-banner-desc');
        if (bt) bt.textContent = formatBannerTitle(activeEntry);
        if (bd) bd.textContent = activeDesc || '点击高亮元素切换模型';
      });
      node.addEventListener('click', () => {
        if (readOnly) {
          pulseReadOnlyBanner();
          return;
        }
        selectBaseEntry(ctx, entry, activeTier);
      });
      node.addEventListener('dblclick', () => {
        if (!readOnly && !entry.allDisabled) closePicker();
      });
    }

    if (activeEntry?.isUnifiedOrchestrator && activeEntry.plannerByBase) {
      for (const chip of panel.querySelectorAll('[data-orch-planner]')) {
        const pBase = chip.getAttribute('data-orch-planner');
        const pEntry = activeEntry.plannerByBase.get(pBase);
        if (!pEntry) continue;
        chip.addEventListener('click', () => {
          if (readOnly) {
            pulseReadOnlyBanner();
            return;
          }
          selectOrchestratorPlanner(ctx, activeEntry, pEntry);
        });
        chip.addEventListener('dblclick', () => {
          if (!readOnly && !pEntry.allDisabled) closePicker();
        });
      }
    }

    if (activeEntry && activeEntry.tiers.length > 1) {
      const tiers = activeEntry.tiers;
      const trackWrap = panel.querySelector('[data-slider-track]');
      const fill = panel.querySelector('.slider-fill');
      const thumb = panel.querySelector('.slider-thumb');
      const calmEl = panel.querySelector('.slider-fill-calm');
      const warnEl = panel.querySelector('.slider-fill-warn');
      const maxEl = panel.querySelector('.slider-fill-max');
      const stardustEl = panel.querySelector('.slider-stardust');
      const starCanvas = panel.querySelector('.slider-star-canvas');
      const badgeEl = panel.querySelector('#mpSliderBadge');
      const hdrBadge = panel.querySelector('.hdr-badge');

      const getMetrics = () => {
        const w = trackWrap ? trackWrap.clientWidth : 0;
        const h = 32;
        const ts = 26;
        const pad = (h - ts) / 2;
        return { w, h, ts, pad, travel: Math.max(0, w - ts - pad * 2) };
      };

      const initIdx = Math.max(0, tiers.findIndex((t) => t.tier === activeTier || t.opt.value === sliderSelectedVal));
      let currentVal = sliderSelectedVal ?? effectiveSelected?.value;
      let isDraggingSlider = false;
      let pos = tiers.length > 1 ? initIdx / (tiers.length - 1) : 0;
      let target = pos;
      let vel = 0;
      let lastTs = 0;

      const applyVisual = (rawPos, velocity) => {
        if (!trackWrap || !fill || !thumb) return;
        const { w, h, ts, pad, travel } = getMetrics();
        const clamped = Math.max(0, Math.min(1, rawPos));
        const overLeft = rawPos < 0 ? Math.min(0.08, -rawPos) : 0;
        const overRight = rawPos > 1 ? Math.min(0.08, rawPos - 1) : 0;
        const over = Math.max(overLeft, overRight);

        if (w > 0) {
          const thumbLeft = pad + clamped * travel;
          const thumbCenter = thumbLeft + ts / 2;
          const fillW = Math.min(w, Math.max(h, thumbCenter + h / 2));
          fill.style.width = fillW.toFixed(2) + 'px';

          const stretch = Math.min(0.14, Math.abs(velocity || 0) * 0.032);
          const sx = 1 + stretch;
          const sy = 1 / sx;
          thumb.style.transform =
            'translate3d(' + thumbLeft.toFixed(2) + 'px, 0, 0) scale(' + sx.toFixed(3) + ', ' + sy.toFixed(3) + ')';
        }

        if (over > 0.001) {
          trackWrap.style.transformOrigin = overLeft > 0 ? 'left center' : 'right center';
          const bSx = 1 + Math.min(0.04, over * 0.55);
          const bSy = 1 - Math.min(0.03, over * 0.38);
          trackWrap.style.transform = 'scale(' + bSx.toFixed(4) + ', ' + bSy.toFixed(4) + ')';
        } else {
          trackWrap.style.transform = '';
        }

        if (calmEl) calmEl.style.opacity = '1';
        if (warnEl) warnEl.style.opacity = (clamped <= 0.5 ? clamped / 0.5 : 1).toFixed(3);
        if (maxEl) maxEl.style.opacity = (clamped <= 0.5 ? 0 : (clamped - 0.5) / 0.5).toFixed(3);

        // Starfield galaxy only lights up at the model's highest reasoning tier (e.g. High on Argon, XHigh on Neon/Helium)
        const maxGate = tiers.length <= 2 ? 0.68 : 0.78;
        const starOp = Math.max(0, Math.min(1, (clamped - maxGate) / (1 - maxGate)));
        if (stardustEl) {
          stardustEl.style.opacity = starOp.toFixed(3);
        }
        const isMaxNow = clamped > 0.84;
        trackWrap.classList.toggle('is-max', isMaxNow);
        if (hdrBadge) hdrBadge.classList.toggle('is-max-tier', isMaxNow);
        setMpStarfieldActive(starOp > 0.02, starCanvas, fill);
      };

      const syncLabels = (idx) => {
        panel.querySelectorAll('.stop-btn').forEach((b, bi) => b.classList.toggle('active', bi === idx));
        const bm = tierBadgeMeta(tiers, idx);
        if (badgeEl) {
          badgeEl.textContent = bm.text;
          badgeEl.className = 'slider-val ' + bm.cls;
        }
        if (trackWrap) trackWrap.setAttribute('aria-valuenow', String(idx));
      };

      const stepSpring = (ts) => {
        if (isDraggingSlider || !trackWrap || !trackWrap.isConnected) {
          mpSpringRaf = 0;
          return;
        }
        const dt = lastTs ? Math.min(0.032, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
        lastTs = ts;
        const force = (target - pos) * 380;
        const accel = force - vel * 21;
        vel += accel * dt;
        pos += vel * dt;
        if (Math.abs(target - pos) < 0.0012 && Math.abs(vel) < 0.008) {
          pos = target;
          vel = 0;
          mpSpringRaf = 0;
          lastTs = 0;
          applyVisual(pos, 0);
          return;
        }
        applyVisual(pos, vel);
        mpSpringRaf = requestAnimationFrame(stepSpring);
      };

      const animateTo = (nextPos) => {
        target = Math.max(0, Math.min(1, nextPos));
        if (!mpSpringRaf) {
          lastTs = 0;
          mpSpringRaf = requestAnimationFrame(stepSpring);
        }
      };

      // Initial crisp layout (after panel attaches/measures)
      applyVisual(pos, 0);
      requestAnimationFrame(() => applyVisual(pos, 0));

      if (readOnly) {
        for (const btn of panel.querySelectorAll('[data-tier-idx], [data-slider-track]')) {
          btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            pulseReadOnlyBanner();
          });
        }
        panel._isDraggingSlider = () => false;
      } else {
        const selectTierIdx = (idx, animate) => {
          const clamped = Math.max(0, Math.min(tiers.length - 1, idx));
          const item = tiers[clamped];
          if (!item || item.opt.disabled) return false;
          panel._settleUntil = Date.now() + 520;
          if (currentVal !== item.opt.value) {
            currentVal = item.opt.value;
            const liveCtx = findModelContext(activeBtn) || ctx;
            if (activeEntry.isUnifiedOrchestrator) {
              applyOrchestratorPick(liveCtx, activeEntry, item.opt, true);
            } else {
              optimisticState = { opt: item.opt, plannerOpt: null, until: Date.now() + 450 };
              liveCtx.setSelectedModel?.(item.opt);
            }
          }
          syncLabels(clamped);
          if (animate) {
            animateTo(tiers.length > 1 ? clamped / (tiers.length - 1) : 0);
          }
          return true;
        };

        for (const btn of panel.querySelectorAll('[data-tier-idx]')) {
          btn.addEventListener('click', () => selectTierIdx(Number(btn.getAttribute('data-tier-idx')), true));
        }

        if (trackWrap) {
          const rawPosFromClientX = (clientX) => {
            const rect = trackWrap.getBoundingClientRect();
            const { ts, pad, travel } = getMetrics();
            if (travel <= 0) return 0;
            const raw = (clientX - rect.left - pad - ts / 2) / travel;
            if (raw < 0) return Math.max(-0.075, raw * 0.24);
            if (raw > 1) return Math.min(1.075, 1 + (raw - 1) * 0.24);
            return raw;
          };

          trackWrap.addEventListener('pointerdown', (ev) => {
            if (ev.button !== 0) return;
            ev.preventDefault();
            isDraggingSlider = true;
            if (mpSpringRaf) {
              cancelAnimationFrame(mpSpringRaf);
              mpSpringRaf = 0;
            }
            vel = 0;
            trackWrap.classList.add('dragging');
            try { trackWrap.setPointerCapture(ev.pointerId); } catch {}
            const nextPos = rawPosFromClientX(ev.clientX);
            pos = nextPos;
            applyVisual(pos, 0);
            syncLabels(Math.round(Math.max(0, Math.min(1, pos)) * (tiers.length - 1)));

            const onMove = (me) => {
              const np = rawPosFromClientX(me.clientX);
              vel = (np - pos) * 30;
              pos = np;
              applyVisual(pos, vel);
              syncLabels(Math.round(Math.max(0, Math.min(1, pos)) * (tiers.length - 1)));
            };
            const onUp = (ue) => {
              isDraggingSlider = false;
              trackWrap.removeEventListener('pointermove', onMove);
              trackWrap.removeEventListener('pointerup', onUp);
              trackWrap.removeEventListener('pointercancel', onUp);
              try { trackWrap.releasePointerCapture(ue.pointerId); } catch {}
              trackWrap.classList.remove('dragging');
              const snapIdx = Math.round(Math.max(0, Math.min(1, pos)) * (tiers.length - 1));
              selectTierIdx(snapIdx, true);
            };
            trackWrap.addEventListener('pointermove', onMove);
            trackWrap.addEventListener('pointerup', onUp);
            trackWrap.addEventListener('pointercancel', onUp);
          });

          trackWrap.addEventListener('keydown', (ev) => {
            const curIdx = Math.max(0, tiers.findIndex((t) => t.opt.value === currentVal));
            if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
              ev.preventDefault();
              selectTierIdx(curIdx + 1, true);
            } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
              ev.preventDefault();
              selectTierIdx(curIdx - 1, true);
            } else if (ev.key === 'Home') {
              ev.preventDefault();
              selectTierIdx(0, true);
            } else if (ev.key === 'End') {
              ev.preventDefault();
              selectTierIdx(tiers.length - 1, true);
            }
          });
        }
        panel._isDraggingSlider = () => isDraggingSlider;
      }
    } else {
      panel._isDraggingSlider = () => false;
    }
  }

  function togglePicker(btn) {
    if (!overlayHost.isConnected) document.body.appendChild(overlayHost);
    if (overlayHost.style.display === 'block' && activeBtn === btn) {
      closePicker();
      return;
    }
    const ctx = findModelContext(btn);
    if (!ctx) return;
    detachBtnObserver();
    activeBtn = btn;
    hoveredNote = '';
    optimisticState = null;
    panel._settleUntil = 0;
    applyTheme();
    overlayHost.style.display = 'block';
    if (isPickerReadOnly(btn, ctx)) {
      // Dismiss native "Model cannot be changed..." tooltip peeking behind our panel.
      try {
        btn.dispatchEvent(new MouseEvent('pointerleave', { bubbles: true }));
        btn.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
        btn.blur?.();
      } catch {}
    }
    startAutoRefresh(ctx);
    btnObserver = new MutationObserver(() => {
      if (!panel._isDraggingSlider?.() && overlayHost.style.display === 'block') {
        render();
      }
    });
    btnObserver.observe(btn, {
      attributes: true,
      attributeFilter: ['aria-disabled', 'disabled', 'data-disabled'],
      childList: true,
      subtree: true,
      characterData: true,
    });
    render();
    triggerQuotaRefresh(ctx);
  }

  function matchTrigger(target) {
    if (!target || typeof target.closest !== 'function') return null;
    return target.closest(TRIGGER_SEL);
  }

  const onPointerOrMouseDown = (ev) => {
    const btn = matchTrigger(ev.target);
    if (btn && ev.button === 0 && !ev.shiftKey && findModelContext(btn)) {
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      return;
    }
    if (overlayHost.style.display === 'block') {
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (!path.includes(overlayHost) && !path.includes(activeBtn)) {
        closePicker();
      }
    }
  };

  const onClickCapture = (ev) => {
    const btn = matchTrigger(ev.target);
    if (btn && ev.button === 0 && !ev.shiftKey && findModelContext(btn)) {
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      togglePicker(btn);
    }
  };

  const onContextMenuCapture = (ev) => {
    const btn = matchTrigger(ev.target);
    const ctx = btn ? findModelContext(btn) : null;
    if (btn && ctx) {
      ev.preventDefault();
      ev.stopPropagation();
      if (isPickerReadOnly(btn, ctx)) togglePicker(btn);
      else openNativeMenu(btn);
    }
  };

  const onKeyDownCapture = (ev) => {
    if (ev.key === 'Escape' && overlayHost.style.display === 'block') {
      ev.preventDefault();
      ev.stopPropagation();
      closePicker();
    }
  };

  const onResize = () => {
    if (overlayHost.style.display === 'block') positionPanel();
  };

  document.addEventListener('pointerdown', onPointerOrMouseDown, true);
  document.addEventListener('mousedown', onPointerOrMouseDown, true);
  document.addEventListener('click', onClickCapture, true);
  document.addEventListener('contextmenu', onContextMenuCapture, true);
  document.addEventListener('keydown', onKeyDownCapture, true);
  window.addEventListener('resize', onResize);

  window.__agyModelPickerInstalled = true;
  window.__agyModelPickerToggle = togglePicker;
  window.__agyModelPickerDispose = () => {
    stopAutoRefresh();
    stopMpEffects();
    detachBtnObserver();
    document.removeEventListener('pointerdown', onPointerOrMouseDown, true);
    document.removeEventListener('mousedown', onPointerOrMouseDown, true);
    document.removeEventListener('click', onClickCapture, true);
    document.removeEventListener('contextmenu', onContextMenuCapture, true);
    document.removeEventListener('keydown', onKeyDownCapture, true);
    window.removeEventListener('resize', onResize);
    overlayHost.remove();
    delete window.__agyModelPickerInstalled;
    delete window.__agyModelPickerToggle;
    delete window.__agyModelPickerResolve;
    delete window.__agyModelPickerDispose;
  };
})();`;
}
