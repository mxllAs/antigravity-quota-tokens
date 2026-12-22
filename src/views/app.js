const vscode =
  typeof acquireVsCodeApi === 'function'
    ? acquireVsCodeApi()
    : {
        postMessage: function (msg) {
          console.log('Mock postMessage:', msg);
        },
        getState: function () {
          return {};
        },
        setState: function (s) {},
      };

const UI_ICONS = {
  user: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
  warn: '<svg class="ui-icon ui-icon-xs icon-warn" style="margin-right:3px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
  chevronRight: '<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>',
  star: '<svg class="ui-icon ui-icon-xs icon-star" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
  archive: '<svg class="ui-icon ui-icon-xs icon-archive" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>',
  folder: '<svg class="ui-icon ui-icon-xs icon-folder" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>',
  lock: '<svg class="ui-icon ui-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
};

const I18N = {
  zh: {
    topTitle: '实时配额与用量',
    refresh: '刷新',
    refreshTitle: '重新检测进程与账号配额 (换账号后点此)',
    copy: '复制',
    copyTitle: '复制今日 Markdown 报告',
    sync: '同步',
    syncTitle: '同步数据到远程服务器 (点此立即同步 / 配置)',
    langBtn: 'EN',
    langBtnTitle: 'Switch to English / 切换为英文',
    accountTitle: '当前登录的 Antigravity 账号（更换账号后点击刷新即可热更新）',
    detecting: '检测中...',
    connecting: '正在连接语言服务',
    secQuotas: '官方实时模型配额',
    geminiPool: 'Gemini 额度池',
    geminiHint: '原生支持 1M 超长上下文 (104.8 万 tokens)',
    gemini4Pool: 'Gemini 4 Argon 额度池',
    gemini4Hint: 'Gemini 4 独立周额度 · 1M 超长上下文',
    claudePool: 'Claude & GPT 额度池',
    claudeHint: 'Claude 5.5 (1M 上下文) · GPT-OSS 128k 上下文',
    claudeNoAccess: '未开通 3P 权限 (活动版 Pro 专享 Gemini)',
    claudeNoAccessHint: '活动领取的 Pro 账号官方未分配 Claude 额度',
    noAccessTag: '未开通',
    cooldownTag: '5h 冷却中',
    exhaustedTag: '本周已耗尽',
    recoverSuffix: ' 恢复',
    unlockSuffix: ' 解锁',
    fiveHUsed: '5h消耗: ',
    resetPrefix: '重置: ',
    weeklyHealth: '周额度健康度',
    remaining: '剩余 ',
    lblContextWindow: '上下文窗口',
    turns: '轮',
    turnsInteraction: '轮交互',
    sessions: '个会话',
    accumulated: '累计',
    secToday: '今日 Token 消耗大盘',
    cacheRate: '缓存率',
    freshInput: '新鲜输入 (Input)',
    promptCache: '提示词缓存 (Cache)',
    modelOutput: '生成输出 (Output)',
    thinking: '思考推理 (Thinking)',
    accelerated: '大幅提速减负',
    cotDesc: '思维链推演',
    tokensUnit: '词',
    secHeatmap: 'GitHub 活跃贡献热力图',
    heatHover: '鼠标悬停方块查看详情',
    heatActive: '活跃:',
    heatPeak: '峰值:',
    heatStreak: '连续:',
    heatTotalPrefix: '近 ',
    heatTotalSuffix: ' 周累计 ',
    days: ' 天',
    less: 'Less',
    more: 'More',
    noActivity: '无活跃交互',
    secHistory: '历史项目与会话明细',
    subHistory: '点击展开会话',
    projectsCountSub: '共 {n} 个 · 点击展开',
    projectsShowMore: '展开其余 {n} 个项目',
    projectsCollapse: '收起项目列表',
    currentTag: ' (当前)',
    sessionWord: '会话',
    refreshingToast: '正在刷新配额与用量...',
    copiedToast: '报告已复制到剪贴板！',
    delProjectTip: '清理该项目的全部历史会话',
    delSessionTip: '删除此会话记录',
    contextPrefix: '上下文: ',
    archivedTag: '(已归档)',
    cleanTip: '本地会话文件已清理，Token历史与热力图已永久归档',
    secWeeklyModels: '本周期各模型消耗',
    weeklyModeTotal: '总 Token',
    weeklyModeEffective: '非缓存 I/O',
    weeklyModeTip: '切换统计口径：总 Token / 仅非缓存有效输入+输出',
    weeklyEmpty: '当前周额度周期内暂无本地模型消耗',
    weeklyPoolGemini: 'Gemini 池',
    weeklyPoolGemini4: 'Argon 周池',
    weeklyPoolClaude: 'Claude 池',
    weeklyEstimatedTag: '近7天',
    secCliContext: 'agy-cli 上下文压缩阈值',
    cliOnlyBadge: '仅 agy-cli 生效',
    cliCurrentPrefix: '当前阈值: ',
    cliMultiplier256: '官方默认 · 1x 额度/轮',
    cliMultiplier512: '约 1.3x 额度消耗/轮',
    cliMultiplier900: '约 1.8x 额度消耗/轮',
    cliStopDefault: '默认 · 1x',
    cliStop512: '约 1.3x 额度',
    cliStop900: '约 1.8x 额度',
    cliNoteHtml:
      UI_ICONS.warn +
      '说明：目前仅对 <strong>agy-cli</strong> 生效（读写 <code>~/.gemini/antigravity-cli/settings.json</code>），Antigravity IDE 暂不受此项控制。作用是调节触发上下文自动压缩的阈值：官方默认 <strong>256K</strong>，调节到 <strong>512K</strong> 以及 <strong>900K</strong> 后会增加每轮额度消耗。',
    cliStatusDefault: '已使用官方默认 (256K，未写入覆写字段)',
    cliStatusWritten: '已写入配置: ',
    cliStatusMissing: '首次切换将创建: ',
    cliStatusError: '读取失败: ',
    cliSavedToast: '已将 agy-cli 上下文压缩阈值设为 ',
  },
  en: {
    topTitle: 'Real-time Quota & Usage',
    refresh: 'Refresh',
    refreshTitle:
      'Detect process & account quota (Click after switching accounts)',
    copy: 'Copy',
    copyTitle: "Copy today's Markdown summary report",
    sync: 'Sync',
    syncTitle: 'Sync token stats to remote server (click to sync/configure)',
    langBtn: '中文',
    langBtnTitle: 'Switch to Chinese / 切换为中文',
    accountTitle:
      'Active Antigravity account (Click refresh after switching accounts)',
    detecting: 'Detecting...',
    connecting: 'Connecting to Language Server',
    secQuotas: 'Official Real-time Quotas',
    geminiPool: 'Gemini Pool',
    geminiHint: 'Native 1M long context (1,048,576 tokens)',
    gemini4Pool: 'Gemini 4 Argon Pool',
    gemini4Hint: 'Gemini 4 Weekly Limit · 1M Context',
    claudePool: 'Claude & GPT Pool',
    claudeHint: 'Claude 5.5 (1M context) · GPT-OSS 128k context',
    claudeNoAccess: 'No 3P Access (Promo Pro: Gemini Only)',
    claudeNoAccessHint: 'Promotional Pro account without Claude quota allocation',
    noAccessTag: 'No Access',
    cooldownTag: '5h Cooldown',
    exhaustedTag: 'Weekly Exhausted',
    recoverSuffix: '',
    unlockSuffix: '',
    fiveHUsed: '5h Used: ',
    resetPrefix: 'Resets: ',
    weeklyHealth: 'Weekly Quota Health',
    remaining: 'Left ',
    lblContextWindow: 'Context Window',
    turns: 'turns',
    turnsInteraction: 'turns',
    sessions: 'sessions',
    accumulated: 'Total',
    secToday: "Today's Token Analytics",
    cacheRate: 'Cache Hit',
    freshInput: 'Fresh Input',
    promptCache: 'Prompt Cache',
    modelOutput: 'Output',
    thinking: 'Thinking (CoT)',
    accelerated: 'Accelerated',
    cotDesc: 'Chain of Thought',
    tokensUnit: 'tokens',
    secHeatmap: 'GitHub Activity Heatmap',
    heatHover: 'Hover cell for details',
    heatActive: 'Active:',
    heatPeak: 'Peak:',
    heatStreak: 'Streak:',
    heatTotalPrefix: 'Last ',
    heatTotalSuffix: ' Wks Total ',
    days: ' days',
    less: 'Less',
    more: 'More',
    noActivity: 'No activity',
    secHistory: 'Historical Projects & Sessions',
    subHistory: 'Click to expand',
    projectsCountSub: '{n} total · Click to expand',
    projectsShowMore: 'Show {n} more projects',
    projectsShowMoreOne: 'Show 1 more project',
    projectsCollapse: 'Collapse projects',
    currentTag: ' (Current)',
    sessionWord: 'Session',
    refreshingToast: 'Refreshing quotas & usage...',
    copiedToast: 'Report copied to clipboard!',
    delProjectTip: 'Clean all sessions of this project',
    delSessionTip: 'Delete this session',
    contextPrefix: 'Context: ',
    archivedTag: '(Archived)',
    cleanTip: 'Local files freed, Token history permanently archived',
    secWeeklyModels: 'Weekly Usage by Model',
    weeklyModeTotal: 'Total',
    weeklyModeEffective: 'Non-Cache I/O',
    weeklyModeTip: 'Toggle metric: All Tokens vs Fresh Input + Output',
    weeklyEmpty: 'No local model usage in current weekly cycle',
    weeklyPoolGemini: 'Gemini',
    weeklyPoolGemini4: 'Argon',
    weeklyPoolClaude: 'Claude',
    weeklyEstimatedTag: '7d',
    secCliContext: 'agy-cli Compaction Threshold',
    cliOnlyBadge: 'agy-cli only',
    cliCurrentPrefix: 'Current: ',
    cliMultiplier256: 'Official Default · 1x quota/turn',
    cliMultiplier512: '~1.3x quota/turn',
    cliMultiplier900: '~1.8x quota/turn',
    cliStopDefault: 'Default · 1x',
    cliStop512: '~1.3x quota',
    cliStop900: '~1.8x quota',
    cliNoteHtml:
      UI_ICONS.warn +
      'Note: Applies to <strong>agy-cli</strong> only (writes <code>~/.gemini/antigravity-cli/settings.json</code>; Antigravity IDE is not affected). Controls the context compaction trigger threshold: official default is <strong>256K</strong>; raising to <strong>512K</strong> or <strong>900K</strong> increases quota usage per turn.',
    cliStatusDefault: 'Using official default (256K, key omitted)',
    cliStatusWritten: 'Saved in config: ',
    cliStatusMissing: 'Will create on change: ',
    cliStatusError: 'Read error: ',
    cliSavedToast: 'agy-cli compaction threshold set to ',
  },
};

let currentLang = 'zh';
let lastQuota = null;
let lastTokens = null;
let lastCliContextWindow = { contextWindow: '256K', fileExists: true, settingsPath: '~/.gemini/antigravity-cli/settings.json', error: null };
let weeklyMetricMode = 'total';

function formatUnit(num) {
  if (num == null || isNaN(num)) return '0';
  num = Number(num);
  if (currentLang === 'en') {
    if (num >= 1e9) {
      const b = num / 1e9;
      return parseFloat(b.toFixed(b >= 100 ? 1 : 2)) + 'B';
    }
    if (num >= 1e6) {
      const m = num / 1e6;
      return parseFloat(m.toFixed(m >= 100 ? 1 : 2)) + 'M';
    }
    if (num >= 1e3) {
      const k = num / 1e3;
      return parseFloat(k.toFixed(k >= 100 ? 1 : 1)) + 'K';
    }
    return num.toLocaleString();
  } else {
    if (num >= 100000000) {
      const yi = num / 100000000;
      return parseFloat(yi.toFixed(yi >= 100 ? 1 : 2)) + ' 亿';
    }
    if (num >= 10000) {
      const wan = num / 10000;
      return parseFloat(wan.toFixed(wan >= 100 ? 1 : 2)) + ' 万';
    }
    return num.toLocaleString();
  }
}

const formatChinese = formatUnit;

function formatNumber(num) {
  if (num == null || isNaN(num)) return '0';
  return Number(num).toLocaleString();
}

function formatCountdown(isoString) {
  if (!isoString) return '';
  const diffMs = new Date(isoString).getTime() - Date.now();
  if (diffMs <= 0) return currentLang === 'en' ? 'Reset' : '已重置';
  const totalMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours > 0) return hours + 'h ' + mins + 'm';
  return mins + 'm';
}

function showToast(msg) {
  if (!msg) return;
  const t = document.getElementById('toast');
  t.innerText = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

function applyI18n() {
  const t = I18N[currentLang] || I18N.zh;
  document.getElementById('topTitle').innerText = t.topTitle;
  document.getElementById('langBtnText').innerText = t.langBtn;
  document.getElementById('btnLang').title = t.langBtnTitle;
  document.getElementById('lblRefresh').innerText = t.refresh;
  document.getElementById('btnRefresh').title = t.refreshTitle;
  document.getElementById('lblCopy').innerText = t.copy;
  document.getElementById('btnCopy').title = t.copyTitle;
  document.getElementById('lblSync').innerText = t.sync;
  document.getElementById('btnSync').title = t.syncTitle;
  document.getElementById('cardAccount').title = t.accountTitle;

  document.getElementById('secQuotas').innerText = t.secQuotas;
  document.getElementById('lblGeminiPool').innerText = t.geminiPool;
  document.getElementById('geminiModelsHint').innerText = t.geminiHint;
  document.getElementById('lblGeminiWeekly').innerText = t.weeklyHealth;

  const lblG4 = document.getElementById('lblGemini4Pool');
  if (lblG4) {
    lblG4.innerText = t.gemini4Pool;
    const g4Hint = document.getElementById('gemini4ModelsHint');
    if (g4Hint) g4Hint.innerText = t.gemini4Hint;
  }

  document.getElementById('lblClaudePool').innerText = t.claudePool;
  document.getElementById('claudeModelsHint').innerText = t.claudeHint;
  document.getElementById('lblClaudeWeekly').innerText = t.weeklyHealth;

  document.getElementById('lblContextWindow').innerText = t.lblContextWindow;

  document.getElementById('secToday').innerText = t.secToday;
  document.getElementById('lblCacheHit').innerText = t.cacheRate;
  document.getElementById('lblInput').innerText = t.freshInput;
  document.getElementById('lblCache').innerText = t.promptCache;
  document.getElementById('subCache').innerText = t.accelerated;
  document.getElementById('lblOutput').innerText = t.modelOutput;
  document.getElementById('lblThink').innerText = t.thinking;
  document.getElementById('subThink').innerText = t.cotDesc;

  document.getElementById('lblHeatmap').innerText = t.secHeatmap;
  document.getElementById('heatHoverDate').innerText = t.heatHover;
  document.getElementById('lblHeatActive').innerText = t.heatActive;
  document.getElementById('lblHeatPeak').innerText = t.heatPeak;
  document.getElementById('lblHeatStreak').innerText = t.heatStreak;
  document.getElementById('lblHeatLess').innerText = t.less;
  document.getElementById('lblHeatMore').innerText = t.more;

  document.getElementById('lblHistory').innerText = t.secHistory;
  document.getElementById('lblHistorySub').innerText = t.subHistory;

  const lblWeekly = document.getElementById('lblWeeklyModels');
  if (lblWeekly) lblWeekly.innerText = t.secWeeklyModels;
  const btnMode = document.getElementById('btnWeeklyMetricMode');
  const lblMode = document.getElementById('lblWeeklyMetricMode');
  if (btnMode && lblMode) {
    btnMode.title = t.weeklyModeTip;
    btnMode.classList.toggle('active', weeklyMetricMode === 'effective');
    lblMode.innerText =
      weeklyMetricMode === 'effective' ? t.weeklyModeEffective : t.weeklyModeTotal;
  }

  const lblCliCtx = document.getElementById('lblCliContext');
  if (lblCliCtx) lblCliCtx.innerText = t.secCliContext;
  const cliOnlyBadge = document.getElementById('cliOnlyBadge');
  if (cliOnlyBadge) cliOnlyBadge.innerText = t.cliOnlyBadge;
  const lblStopDefault = document.getElementById('lblStopDefault');
  if (lblStopDefault) lblStopDefault.innerText = t.cliStopDefault;
  const lblStop512 = document.getElementById('lblStop512');
  if (lblStop512) lblStop512.innerText = t.cliStop512;
  const lblStop900 = document.getElementById('lblStop900');
  if (lblStop900) lblStop900.innerText = t.cliStop900;
  const cliNote = document.getElementById('cliContextNote');
  if (cliNote) cliNote.innerHTML = t.cliNoteHtml;
  renderCliContextWindow(lastCliContextWindow);
}

// Refresh action
function triggerRefresh() {
  const t = I18N[currentLang] || I18N.zh;
  const icon = document.getElementById('refreshIcon');
  icon.classList.add('spinning');
  vscode.postMessage({ command: 'refresh' });
  showToast(t.refreshingToast);
  setTimeout(() => icon.classList.remove('spinning'), 1500);
}

document.getElementById('btnRefresh').addEventListener('click', triggerRefresh);
document
  .getElementById('cardAccount')
  .addEventListener('click', triggerRefresh);

// Copy action
document.getElementById('btnCopy').addEventListener('click', () => {
  const t = I18N[currentLang] || I18N.zh;
  vscode.postMessage({ command: 'copy' });
  showToast(t.copiedToast);
});

// Sync action
document.getElementById('btnSync').addEventListener('click', () => {
  vscode.postMessage({ command: 'sync' });
});

// Language toggle action
document.getElementById('btnLang').addEventListener('click', () => {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  vscode.postMessage({ command: 'setLanguage', lang: currentLang });
  applyI18n();
  if (lastQuota || lastTokens) {
    renderData(lastQuota, lastTokens);
  }
  showToast(currentLang === 'zh' ? '已切换为中文' : 'Switched to English');
});

const btnWeeklyModeEl = document.getElementById('btnWeeklyMetricMode');
if (btnWeeklyModeEl) {
  btnWeeklyModeEl.addEventListener('click', () => {
    weeklyMetricMode = weeklyMetricMode === 'total' ? 'effective' : 'total';
    applyI18n();
    if (lastTokens) {
      renderWeeklyModels(lastTokens.weekly_models);
    }
  });
}

// Message listener from extension
window.addEventListener('message', (event) => {
  const msg = event.data;
  if (msg.type === 'update') {
    if (msg.lang && (msg.lang === 'zh' || msg.lang === 'en')) {
      currentLang = msg.lang;
    }
    lastQuota = msg.quota;
    lastTokens = msg.tokens;
    if (msg.cliContextWindow) {
      lastCliContextWindow = msg.cliContextWindow;
    }
    applyI18n();
    renderData(msg.quota, msg.tokens);
  } else if (msg.type === 'cliContextWindow') {
    if (msg.cliContextWindow) {
      lastCliContextWindow = msg.cliContextWindow;
      renderCliContextWindow(lastCliContextWindow);
    }
    if (msg.saved && msg.cliContextWindow) {
      const t = I18N[currentLang] || I18N.zh;
      showToast(t.cliSavedToast + msg.cliContextWindow.contextWindow);
    }
  }
});

function formatRecoveryTime(isoString) {
  if (!isoString) return '';
  const target = new Date(isoString);
  const diffMs = target.getTime() - Date.now();
  if (isNaN(target.getTime()) || diffMs <= 0) return '';
  const hh = String(target.getHours()).padStart(2, '0');
  const mm = String(target.getMinutes()).padStart(2, '0');
  const hm = hh + ':' + mm;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const dayDiff = Math.round((startTarget - startToday) / 86400000);
  const isEn = currentLang === 'en';
  if (dayDiff === 0) return hm;
  if (dayDiff === 1) return (isEn ? 'Tmrw ' : '明天 ') + hm;
  if (dayDiff > 1 && dayDiff < 7) {
    const days = isEn
      ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      : ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[target.getDay()] + ' ' + hm;
  }
  const mo = String(target.getMonth() + 1).padStart(2, '0');
  const da = String(target.getDate()).padStart(2, '0');
  return mo + '/' + da + ' ' + hm;
}

function applyQuotaCardState(cardEl, mode, t) {
  if (!cardEl) return;
  cardEl.classList.remove('card-cooldown', 'card-exhausted');
  const nameEl = cardEl.querySelector('.quota-name');
  let pill = nameEl ? nameEl.querySelector('.quota-state-pill') : null;
  if (mode === 'cooldown' || mode === 'exhausted') {
    cardEl.classList.add(mode === 'cooldown' ? 'card-cooldown' : 'card-exhausted');
    if (nameEl) {
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'quota-state-pill';
        nameEl.appendChild(pill);
      }
      pill.className =
        'quota-state-pill ' +
        (mode === 'cooldown' ? 'pill-cooldown' : 'pill-exhausted');
      pill.innerText = mode === 'cooldown' ? t.cooldownTag : t.exhaustedTag;
    }
  } else if (pill) {
    pill.remove();
  }
}

function applyQuotaDot(dotEl, mode, remainingPct) {
  if (!dotEl) return;
  if (mode === 'exhausted') {
    dotEl.className = 'dot dot-lock';
    dotEl.innerHTML = UI_ICONS.lock;
    return;
  }
  dotEl.innerHTML = '';
  dotEl.className =
    'dot ' +
    (mode === 'cooldown'
      ? 'dot-yellow'
      : remainingPct > 50
        ? 'dot-green'
        : remainingPct > 20
          ? 'dot-yellow'
          : 'dot-red');
}

function applyWeeklyBadgeTone(badgeEl, remainingPct) {
  if (!badgeEl) return;
  badgeEl.classList.remove(
    'weekly-val-low',
    'weekly-val-critical',
    'weekly-val-exhausted'
  );
  if (remainingPct <= 0) {
    badgeEl.classList.add('weekly-val-exhausted');
  } else if (remainingPct <= 10) {
    badgeEl.classList.add('weekly-val-critical');
  } else if (remainingPct <= 30) {
    badgeEl.classList.add('weekly-val-low');
  }
}

function formatResetDisplay(isoString, mode, t) {
  const cd = formatCountdown(isoString);
  if (!cd) return '';
  if (mode === 'normal') return cd;
  const at = formatRecoveryTime(isoString);
  const suffix = mode === 'exhausted' ? t.unlockSuffix : t.recoverSuffix;
  return at ? cd + ' · ' + at + suffix : cd;
}

function resolveQuotaCardMode(group) {
  if (!group) return 'normal';
  const weeklyZero = group.weekly && group.weekly.remaining_pct <= 0;
  const primary = group.five_hour || group;
  if (weeklyZero || (!group.five_hour && primary.remaining_pct <= 0)) {
    return 'exhausted';
  }
  if (group.five_hour && group.five_hour.remaining_pct <= 0) {
    return 'cooldown';
  }
  return 'normal';
}

function setResetLabel(textId, wrapId, prefix, cd) {
  const textEl = document.getElementById(textId);
  const wrapEl = document.getElementById(wrapId);
  if (cd) {
    if (textEl) textEl.innerText = prefix + cd;
    if (wrapEl) wrapEl.style.display = 'inline-flex';
  } else {
    if (textEl) textEl.innerText = '';
    if (wrapEl) wrapEl.style.display = 'none';
  }
}

function renderData(quota, tokens) {
  const t = I18N[currentLang] || I18N.zh;

  // 1. Account Info
  if (quota) {
    if (quota.user_name || quota.user_email) {
      const name =
        quota.user_name || (currentLang === 'en' ? 'Connected' : '已连接');
      document.getElementById('accountName').innerText = name;
      document.getElementById('accountEmail').innerText =
        quota.user_email ||
        (currentLang === 'en' ? 'Official Account' : '官方账号');
      const tierEl = document.getElementById('accountTier');
      tierEl.innerText = quota.tier_name || 'Google AI';
      tierEl.classList.toggle(
        'tier-ultra',
        quota.tier_type === 'ultra' || /ultra/i.test(quota.tier_name || '')
      );

      const avatarEl = document.getElementById('accountAvatar');
      const setFallbackAvatar = () => {
        const ch = name.charAt(0);
        if (ch) {
          avatarEl.innerText = ch;
        } else {
          avatarEl.innerHTML = UI_ICONS.user;
        }
      };
      if (quota.user_avatar) {
        avatarEl.innerHTML = '';
        const img = document.createElement('img');
        img.src = quota.user_avatar;
        img.className = 'account-avatar-img';
        img.alt = name;
        img.referrerPolicy = 'no-referrer';
        img.onerror = setFallbackAvatar;
        avatarEl.appendChild(img);
      } else {
        setFallbackAvatar();
      }
    }

    const formatUsedText = (group, usedPct) =>
      (group.five_hour
        ? t.fiveHUsed
        : currentLang === 'en'
          ? 'Weekly Used: '
          : '周消耗: ') +
      usedPct +
      '%';

    // 2. Quotas (Gemini Pool & Claude/GPT Pool)
    if (quota.gemini) {
      const g = quota.gemini;
      const gHint = document.getElementById('geminiModelsHint');
      if (gHint && g.models_hint) {
        gHint.innerText =
          currentLang === 'en'
            ? g.models_hint
                .replace('原生 1M 超长上下文 (104.8 万 tokens)', t.geminiHint)
                .replace('1M 上下文', '1M Context')
            : g.models_hint;
      }
      const fiveH = g.five_hour || g;
      const gMode = resolveQuotaCardMode(g);
      applyQuotaCardState(document.getElementById('cardGemini'), gMode, t);
      document.getElementById('geminiPct').innerText =
        fiveH.remaining_pct + '%';
      document.getElementById('geminiBar').style.width =
        fiveH.remaining_pct + '%';
      document.getElementById('geminiUsed').innerText =
        formatUsedText(g, fiveH.used_pct);
      const gResetIso =
        gMode === 'exhausted' && g.weekly && g.weekly.reset_time
          ? g.weekly.reset_time
          : fiveH.reset_time;
      const cd = formatResetDisplay(gResetIso, gMode, t);
      setResetLabel(
        'geminiReset',
        'geminiResetWrap',
        gMode !== 'normal' ? '' : t.resetPrefix,
        cd
      );

      applyQuotaDot(
        document.getElementById('geminiDot'),
        gMode,
        fiveH.remaining_pct
      );

      const wRow = document.getElementById('geminiWeeklyRow');
      if (g.weekly) {
        wRow.style.display = 'flex';
        const gWeeklyBadge = document.getElementById('geminiWeeklyVal');
        gWeeklyBadge.innerText = t.remaining + g.weekly.remaining_pct + '%';
        applyWeeklyBadgeTone(gWeeklyBadge, g.weekly.remaining_pct);
        const wCd = formatCountdown(g.weekly.reset_time);
        setResetLabel('geminiWeeklyReset', 'geminiWeeklyResetWrap', '', wCd);
      } else {
        wRow.style.display = 'none';
      }
    }
    // Gemini 4 Argon / Carbon Pool (Desktop/New version)
    const cardG4 = document.getElementById('cardGemini4');
    if (cardG4) {
      if (quota.gemini4 && quota.gemini4.weekly) {
        cardG4.style.display = 'block';
        const g4 = quota.gemini4;
        const weekly = g4.weekly;
        if (g4.label) {
          const lblG4 = document.getElementById('lblGemini4Pool');
          if (lblG4) {
            lblG4.innerText =
              currentLang === 'en' ? g4.label.replace(' 额度池', ' Pool') : g4.label;
          }
        }
        if (g4.models_hint) {
          const g4Hint = document.getElementById('gemini4ModelsHint');
          if (g4Hint) {
            g4Hint.innerText =
              currentLang === 'en'
                ? g4.models_hint.replace(' 独立周额度 · 1M 超长上下文', ' Weekly Limit · 1M Context')
                : g4.models_hint;
          }
        }
        const g4Mode = weekly.remaining_pct <= 0 ? 'exhausted' : 'normal';
        applyQuotaCardState(cardG4, g4Mode, t);
        document.getElementById('gemini4Pct').innerText = weekly.remaining_pct + '%';
        document.getElementById('gemini4Bar').style.width = weekly.remaining_pct + '%';
        document.getElementById('gemini4Used').innerText = (currentLang === 'en' ? 'Weekly Used: ' : '周额度消耗: ') + weekly.used_pct + '%';
        const cd = formatResetDisplay(weekly.reset_time, g4Mode, t);
        setResetLabel(
          'gemini4Reset',
          'gemini4ResetWrap',
          g4Mode !== 'normal' ? '' : t.resetPrefix,
          cd
        );
        applyQuotaDot(
          document.getElementById('gemini4Dot'),
          g4Mode,
          weekly.remaining_pct
        );
      } else {
        cardG4.style.display = 'none';
      }
    }

    // Claude Pool
    const cardClaude = document.getElementById('cardClaude');
    if (quota.has_claude === false) {
      applyQuotaCardState(cardClaude, 'normal', t);
      if (cardClaude) cardClaude.classList.add('card-disabled');
      document.getElementById('claudePct').innerText = t.noAccessTag;
      document.getElementById('claudePct').style.color = '#9ca3af';
      document.getElementById('claudeBar').style.width = '0%';
      document.getElementById('claudeUsed').innerText = t.claudeNoAccess;
      setResetLabel('claudeReset', 'claudeResetWrap', '', '');
      const dot = document.getElementById('claudeDot');
      if (dot) {
        dot.innerHTML = '';
        dot.className = 'dot dot-gray';
      }
      const hint = document.getElementById('claudeModelsHint');
      if (hint) hint.innerText = t.claudeNoAccessHint;
      const wRow = document.getElementById('claudeWeeklyRow');
      if (wRow) wRow.style.display = 'none';
    } else if (quota.claude) {
      if (cardClaude) cardClaude.classList.remove('card-disabled');
      const hint = document.getElementById('claudeModelsHint');
      if (hint) hint.innerText = t.claudeHint;
      const c = quota.claude;
      const fiveH = c.five_hour || c;
      const cMode = resolveQuotaCardMode(c);
      applyQuotaCardState(cardClaude, cMode, t);
      document.getElementById('claudePct').innerText =
        fiveH.remaining_pct + '%';
      document.getElementById('claudePct').style.color = '';
      document.getElementById('claudeBar').style.width =
        fiveH.remaining_pct + '%';
      document.getElementById('claudeUsed').innerText =
        formatUsedText(c, fiveH.used_pct);
      const cResetIso =
        cMode === 'exhausted' && c.weekly && c.weekly.reset_time
          ? c.weekly.reset_time
          : fiveH.reset_time;
      const cd = formatResetDisplay(cResetIso, cMode, t);
      setResetLabel(
        'claudeReset',
        'claudeResetWrap',
        cMode !== 'normal' ? '' : t.resetPrefix,
        cd
      );

      applyQuotaDot(
        document.getElementById('claudeDot'),
        cMode,
        fiveH.remaining_pct
      );

      const wRow = document.getElementById('claudeWeeklyRow');
      if (c.weekly) {
        wRow.style.display = 'flex';
        const cWeeklyBadge = document.getElementById('claudeWeeklyVal');
        cWeeklyBadge.innerText = t.remaining + c.weekly.remaining_pct + '%';
        applyWeeklyBadgeTone(cWeeklyBadge, c.weekly.remaining_pct);
        const wCd = formatCountdown(c.weekly.reset_time);
        setResetLabel('claudeWeeklyReset', 'claudeWeeklyResetWrap', '', wCd);
      } else {
        wRow.style.display = 'none';
      }
    }
  }

  // Active Session Card
  const activeCard = document.getElementById('cardActiveSession');
  if (tokens && tokens.current_session) {
    const cs = tokens.current_session;
    activeCard.style.display = 'block';
    const title = cs.title || cs.id;
    const ctxLimit = cs.context_label || '1M';
    const pct = cs.context_pct != null ? cs.context_pct : 0;
    const pctStr = pct + '%';
    const modelName = cs.model || 'Gemini 3.8 Flash';

    // 1. Title & ID
    document.getElementById('activeSessionName').innerText = title;
    document.getElementById('activeSessionName').title =
      title + ' (ID: ' + (cs.full_id || cs.id) + ')';
    document.getElementById('activeSessionId').innerText = '#' + cs.id;

    // 2. Dedicated Context Box & Progress Bar
    const usedStr = formatUnit(cs.context_tokens || 0);
    document.getElementById('activeContextUsed').innerText = usedStr;
    document.getElementById('activeContextLimit').innerText = ctxLimit;
    document.getElementById('activeContextPct').innerText = pctStr;
    document.getElementById('activeCtxBox').title =
      (currentLang === 'en'
        ? 'Active context usage: '
        : '当前会话上下文占用: ') +
      formatNumber(cs.context_tokens || 0) +
      ' tokens / ' +
      ctxLimit +
      ' (' +
      pctStr +
      ')';

    const barFill = document.getElementById('activeContextBarFill');
    const boundedPct = Math.min(100, Math.max(0, pct));
    barFill.style.width = boundedPct + '%';
    if (pct >= 90) {
      barFill.style.background = 'linear-gradient(90deg, #f59e0b, #ef4444)';
      document.getElementById('activeContextPct').style.color = '#ef4444';
      document.getElementById('activeContextPct').style.background =
        'rgba(239, 68, 68, 0.12)';
    } else if (pct >= 75) {
      barFill.style.background = 'linear-gradient(90deg, #3b82f6, #f59e0b)';
      document.getElementById('activeContextPct').style.color = '#f59e0b';
      document.getElementById('activeContextPct').style.background =
        'rgba(245, 158, 11, 0.12)';
    } else {
      barFill.style.background = 'linear-gradient(90deg, #3b82f6, #60a5fa)';
      document.getElementById('activeContextPct').style.color = '#3b82f6';
      document.getElementById('activeContextPct').style.background =
        'rgba(59, 130, 246, 0.12)';
    }

    // 3. Model & Stats
    document.getElementById('activeSessionModel').innerText = modelName;
    const modelWrap = document.getElementById('activeSessionModelWrap') || document.getElementById('activeSessionModel');
    modelWrap.title =
      modelName +
      ' (' +
      (currentLang === 'en' ? 'Context Limit: ' : '上下文上限: ') +
      ctxLimit +
      ')';
    document.getElementById('activeSessionStats').innerText =
      (cs.turns || 0) +
      ' ' +
      t.turns +
      ' · ' +
      t.accumulated +
      ' ' +
      formatUnit(cs.total_tokens || 0);
  } else {
    activeCard.style.display = 'none';
  }

  // 3. Tokens Today
  if (tokens && tokens.today) {
    const td = tokens.today;
    document.getElementById('todayTotal').innerText = formatUnit(
      td.total_tokens
    );
    document.getElementById('todayTurns').innerText =
      td.turns +
      ' ' +
      t.turnsInteraction +
      ' · ' +
      td.sessions +
      ' ' +
      t.sessions;
    document.getElementById('cacheHitRate').innerText = td.cache_hit_rate + '%';

    document.getElementById('valInput').innerText = formatUnit(td.input_tokens);
    document.getElementById('subInput').innerText =
      formatNumber(td.input_tokens) + ' ' + t.tokensUnit;

    document.getElementById('valCache').innerText = formatUnit(
      td.cached_tokens
    );

    document.getElementById('valOutput').innerText = formatUnit(
      td.output_tokens
    );
    document.getElementById('subOutput').innerText =
      formatNumber(td.output_tokens) + ' ' + t.tokensUnit;

    document.getElementById('valThink').innerText = formatUnit(
      td.thinking_tokens
    );
    document.getElementById('subThink').innerText =
      formatNumber(td.thinking_tokens) + ' ' + t.tokensUnit;

    // Segmented proportions
    const sum = Math.max(1, td.total_tokens);
    document.getElementById('segInput').style.width =
      (td.input_tokens / sum) * 100 + '%';
    document.getElementById('segCache').style.width =
      (td.cached_tokens / sum) * 100 + '%';
    document.getElementById('segOutput').style.width =
      (td.output_tokens / sum) * 100 + '%';
    document.getElementById('segThink').style.width =
      (td.thinking_tokens / sum) * 100 + '%';
  }

  // 3.5 Weekly Quota Cycle Consumption by Model
  if (tokens) {
    renderWeeklyModels(tokens.weekly_models);
  }

  // 4. GitHub Heatmap Render
  if (tokens && tokens.all_daily) {
    renderHeatmap(tokens.all_daily);
  }

  // 5. Projects with Drill-down Sessions
  if (tokens && tokens.projects) {
    renderProjectsWithSessions(tokens.projects, tokens.current_project);
  }
}

// ==================== Weekly Models Breakdown ====================
function renderWeeklyModels(wm) {
  const t = I18N[currentLang] || I18N.zh;
  const summaryEl = document.getElementById('weeklyModelsSummary');
  const listEl = document.getElementById('weeklyModelsList');
  if (!summaryEl || !listEl) return;

  listEl.innerHTML = '';

  const models = wm && Array.isArray(wm.models) ? wm.models : [];
  if (models.length === 0) {
    summaryEl.innerHTML =
      currentLang === 'en'
        ? '<span>0 models · 0 turns</span>'
        : '<span>0 个模型 · 0 轮</span>';
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'weekly-models-empty';
    emptyDiv.innerText = t.weeklyEmpty;
    listEl.appendChild(emptyDiv);
    return;
  }

  const getMetric = (m) =>
    weeklyMetricMode === 'effective'
      ? m.effective_tokens || 0
      : m.total_tokens || 0;

  const sorted = [...models].sort((a, b) => getMetric(b) - getMetric(a));
  const maxVal = Math.max(1, getMetric(sorted[0]));
  const sumVal = sorted.reduce((acc, m) => acc + getMetric(m), 0);

  summaryEl.innerHTML = '';
  const sumLeft = document.createElement('span');
  sumLeft.innerText =
    currentLang === 'en'
      ? `${sorted.length} models · Total ${formatUnit(sumVal)}`
      : `共 ${sorted.length} 个模型 · 合计 ${formatUnit(sumVal)}`;
  const sumRight = document.createElement('span');
  sumRight.innerText = `${wm.total_turns || 0} ${t.turns}`;
  summaryEl.appendChild(sumLeft);
  summaryEl.appendChild(sumRight);

  const poolNames = {
    gemini: t.weeklyPoolGemini,
    gemini4: t.weeklyPoolGemini4,
    claude: t.weeklyPoolClaude,
  };

  sorted.forEach((m) => {
    const val = getMetric(m);
    const pctOfMax = Math.max(4, Math.round((val / maxVal) * 100));
    const sharePct =
      sumVal > 0 ? ((val / sumVal) * 100).toFixed(1) + '%' : '0%';
    const poolClass =
      m.pool === 'claude' || m.pool === 'gemini4' ? m.pool : 'gemini';
    const poolLabel = poolNames[poolClass] || t.weeklyPoolGemini;
    const cycleLabel = m.is_estimated
      ? t.weeklyEstimatedTag
      : m.window_label || t.weeklyEstimatedTag;

    const row = document.createElement('div');
    row.className = 'weekly-model-row';
    row.title =
      `${m.name} (${poolLabel})\n` +
      (currentLang === 'en' ? 'Cycle: ' : '周期: ') +
      (m.range_detail || cycleLabel) +
      (m.is_estimated
        ? currentLang === 'en'
          ? ' (rolling 7d fallback)'
          : ' (离线估算近7天)'
        : '') +
      `\n` +
      (currentLang === 'en' ? 'Total: ' : '总计: ') +
      `${formatNumber(m.total_tokens)} (${sharePct})\n` +
      (currentLang === 'en' ? 'Input: ' : '输入: ') +
      `${formatUnit(m.input_tokens)} · ` +
      (currentLang === 'en' ? 'Cache: ' : '缓存: ') +
      `${formatUnit(m.cached_tokens)}\n` +
      (currentLang === 'en' ? 'Output: ' : '输出: ') +
      `${formatUnit(m.output_tokens)} · ` +
      (currentLang === 'en' ? 'Thinking: ' : '思考: ') +
      `${formatUnit(m.thinking_tokens)}`;

    const top = document.createElement('div');
    top.className = 'weekly-model-top';

    const left = document.createElement('div');
    left.className = 'weekly-model-left';

    const dot = document.createElement('span');
    dot.className = `weekly-model-dot pool-dot-${poolClass}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'weekly-model-name';
    nameSpan.innerText = m.name;

    const badge = document.createElement('span');
    badge.className = `weekly-pool-badge pool-badge-${poolClass}`;
    badge.innerText = `${poolLabel} · ${cycleLabel}`;

    left.appendChild(dot);
    left.appendChild(nameSpan);
    left.appendChild(badge);

    const valSpan = document.createElement('div');
    valSpan.className = 'weekly-model-val';
    valSpan.innerText = formatUnit(val);

    top.appendChild(left);
    top.appendChild(valSpan);

    const barBg = document.createElement('div');
    barBg.className = 'weekly-model-bar-bg';
    const barFill = document.createElement('div');
    barFill.className = `weekly-model-bar-fill pool-fill-${poolClass}`;
    barFill.style.width = pctOfMax + '%';
    barBg.appendChild(barFill);

    const sub = document.createElement('div');
    sub.className = 'weekly-model-sub';

    const subLeft = document.createElement('span');
    if (weeklyMetricMode === 'effective') {
      subLeft.innerText =
        currentLang === 'en'
          ? `In ${formatUnit(m.input_tokens)} · Out ${formatUnit(m.output_tokens)} (Cache ${formatUnit(m.cached_tokens)})`
          : `输入 ${formatUnit(m.input_tokens)} · 输出 ${formatUnit(m.output_tokens)} (已排除缓存 ${formatUnit(m.cached_tokens)})`;
    } else {
      subLeft.innerText =
        currentLang === 'en'
          ? `In ${formatUnit(m.input_tokens)} · Cache ${formatUnit(m.cached_tokens)} · Out ${formatUnit(m.output_tokens)}`
          : `输入 ${formatUnit(m.input_tokens)} · 缓存 ${formatUnit(m.cached_tokens)} · 输出 ${formatUnit(m.output_tokens)}`;
    }

    const subRight = document.createElement('span');
    subRight.innerText = `${m.turns || 0} ${t.turns}`;

    sub.appendChild(subLeft);
    sub.appendChild(subRight);

    row.appendChild(top);
    row.appendChild(barBg);
    row.appendChild(sub);
    listEl.appendChild(row);
  });
}

// ==================== Heatmap Logic ====================
function renderHeatmap(allDaily) {
  const t = I18N[currentLang] || I18N.zh;
  const monthsRow = document.getElementById('githubMonthsRow');
  const weeksGrid = document.getElementById('githubWeeksGrid');
  const graphSection = document.getElementById('githubHeatmapSection');
  if (!monthsRow || !weeksGrid) return;

  monthsRow.innerHTML = '';
  weeksGrid.innerHTML = '';

  const dayMap = {};
  (allDaily || []).forEach(function (d) {
    dayMap[d.date] = d;
  });

  const today = new Date();
  const todayStr = toYMD(today);

  const numWeeks = 24;
  const totalDaysToDisplay = numWeeks * 7;

  const dayOfWeek = (today.getDay() + 6) % 7;
  const endOfGrid = new Date(today);
  endOfGrid.setDate(today.getDate() + (6 - dayOfWeek));

  const startOfGrid = new Date(endOfGrid);
  startOfGrid.setDate(endOfGrid.getDate() - totalDaysToDisplay + 1);

  const weeks = [];
  let curr = new Date(startOfGrid);

  for (let w = 0; w < numWeeks; w++) {
    const weekDays = [];
    for (let d = 0; d < 7; d++) {
      weekDays.push(new Date(curr));
      curr.setDate(curr.getDate() + 1);
    }
    weeks.push(weekDays);
  }

  let daysActive = 0;
  let totalTokens = 0;
  let peakDay = null;
  let totalDaysPast = 0;

  let dCursor = new Date(startOfGrid);
  while (dCursor <= today) {
    totalDaysPast++;
    const ds = toYMD(dCursor);
    const rec = dayMap[ds];
    if (rec && rec.total > 0) {
      daysActive++;
      totalTokens += rec.total;
      if (!peakDay || rec.total > peakDay.total) {
        peakDay = { date: ds, total: rec.total, turns: rec.turns || 0 };
      }
    }
    dCursor.setDate(dCursor.getDate() + 1);
  }

  const consistencyPct =
    totalDaysPast > 0 ? Math.round((daysActive / totalDaysPast) * 100) : 0;

  let currentStreak = 0;
  let streakCursor = new Date(today);
  const todayRec = dayMap[todayStr];
  if (!todayRec || todayRec.total <= 0) {
    streakCursor.setDate(streakCursor.getDate() - 1);
  }
  while (true) {
    const ds = toYMD(streakCursor);
    const rec = dayMap[ds];
    if (rec && rec.total > 0) {
      currentStreak++;
      streakCursor.setDate(streakCursor.getDate() - 1);
    } else {
      break;
    }
  }

  const elActive = document.getElementById('heatStatActive');
  if (elActive)
    elActive.innerText = daysActive + t.days + ' (' + consistencyPct + '%)';

  const elPeak = document.getElementById('heatStatPeak');
  if (elPeak) {
    elPeak.innerText = peakDay
      ? peakDay.date.slice(5) + ' · ' + formatUnit(peakDay.total)
      : currentLang === 'en'
        ? 'None'
        : '无';
  }

  const elStreak = document.getElementById('heatStatStreak');
  if (elStreak) elStreak.innerText = currentStreak + t.days;

  const elTotal = document.getElementById('heatTotalTokens');
  if (elTotal)
    elTotal.innerText =
      t.heatTotalPrefix +
      numWeeks +
      t.heatTotalSuffix +
      formatUnit(totalTokens);

  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  let lastMonth = -1;
  let lastLabelCol = -10;
  weeks.forEach(function (w, colIdx) {
    const firstDay = w[0];
    const m = firstDay.getMonth();
    if (m !== lastMonth) {
      const canShowFirst = colIdx === 0 && firstDay.getDate() <= 10;
      const isMonthStart = colIdx > 0 && firstDay.getDate() <= 7;
      if ((canShowFirst || isMonthStart) && colIdx - lastLabelCol >= 3) {
        lastLabelCol = colIdx;
        const mLbl = document.createElement('div');
        mLbl.className = 'github-month-lbl';
        mLbl.textContent = monthNames[m];
        mLbl.style.left = colIdx * 14 + 'px';
        monthsRow.appendChild(mLbl);
      }
      lastMonth = m;
    }
  });

  weeks.forEach(function (w) {
    const weekCol = document.createElement('div');
    weekCol.className = 'github-week-col';

    w.forEach(function (cellDate) {
      const dateStr = toYMD(cellDate);
      const isFuture = dateStr > todayStr;
      const isToday = dateStr === todayStr;

      const cell = document.createElement('div');

      if (isFuture) {
        cell.className = 'github-cell empty';
        cell.style.visibility = 'hidden';
        weekCol.appendChild(cell);
        return;
      }

      const rec = dayMap[dateStr];
      const tokens = rec && rec.total ? rec.total : 0;
      const turns = rec && rec.turns ? rec.turns : 0;

      let lvl = 0;
      if (tokens > 0) {
        if (tokens < 2000000) lvl = 1;
        else if (tokens < 10000000) lvl = 2;
        else if (tokens < 50000000) lvl = 3;
        else lvl = 4;
      }

      cell.className =
        'github-cell heat-lvl-' +
        lvl +
        ' heat-' +
        lvl +
        (isToday ? ' is-today' : '');

      const formattedVal =
        tokens > 0
          ? formatUnit(tokens) +
            ' (' +
            formatNumber(tokens) +
            ' ' +
            t.tokensUnit +
            ' · ' +
            turns +
            ' ' +
            t.turns +
            ')'
          : t.noActivity;
      const compactHoverText =
        tokens > 0
          ? dateStr + ' · ' + formatUnit(tokens) + ' · ' + turns + ' ' + t.turns
          : dateStr + ' · ' + t.noActivity;
      const tipText = dateStr + ': ' + formattedVal;
      cell.title = tipText;

      cell.addEventListener('mouseenter', function () {
        const hDate = document.getElementById('heatHoverDate');
        if (hDate) {
          hDate.innerText = compactHoverText;
          hDate.title = tipText;
        }
      });

      weekCol.appendChild(cell);
    });

    weeksGrid.appendChild(weekCol);
  });

  weeksGrid.onmouseleave = function () {
    const hDate = document.getElementById('heatHoverDate');
    if (hDate) {
      hDate.innerText = t.heatHover;
      hDate.title = '';
    }
  };

  if (graphSection) {
    setTimeout(function () {
      graphSection.scrollLeft = graphSection.scrollWidth;
    }, 50);
  }
}

function toYMD(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

// ==================== Projects with Drill-down Sessions ====================
const DEFAULT_VISIBLE_PROJECTS = 5;
const expandedProjectNames = new Set();
let showAllProjects = Boolean(
  vscode.getState && (vscode.getState() || {}).showAllProjects
);

function renderProjectsWithSessions(projects, currentProj) {
  const t = I18N[currentLang] || I18N.zh;
  const container = document.getElementById('projectsContainer');
  if (!container) return;
  container.innerHTML = '';

  const list = Array.isArray(projects) ? projects : [];
  const subEl = document.getElementById('lblHistorySub');
  if (subEl) {
    subEl.innerText =
      list.length > 0
        ? t.projectsCountSub.replace('{n}', String(list.length))
        : t.subHistory;
  }
  if (list.length === 0) return;

  const currentProjName = currentProj ? currentProj.name : '';
  const visibleProjects =
    showAllProjects || list.length <= DEFAULT_VISIBLE_PROJECTS
      ? list
      : list.filter((p, idx) => idx < DEFAULT_VISIBLE_PROJECTS || p.name === currentProjName);
  const hiddenCount = list.length - visibleProjects.length;

  visibleProjects.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'project-card-item';

    const isCurrent = p.name === currentProjName;
    const hasSessions = p.session_items && p.session_items.length > 0;
    const isArchived = p.is_archived || (hasSessions && p.session_items.every((s) => s.is_deleted_locally));

    // Header Row
    const header = document.createElement('div');
    header.className = 'project-header-row';

    const left = document.createElement('div');
    left.className = 'project-info-left';

    const arrow = document.createElement('span');
    arrow.className = 'project-arrow';
    arrow.innerHTML = UI_ICONS.chevronRight;

    const title = document.createElement('span');
    title.className = 'project-title';
    title.innerHTML = isCurrent
      ? UI_ICONS.star
      : isArchived
        ? UI_ICONS.archive
        : UI_ICONS.folder;
    const titleText = document.createElement('span');
    titleText.className = 'project-title-text';
    titleText.innerText = p.name + (isCurrent ? t.currentTag : '');
    title.appendChild(titleText);
    if (isArchived) {
      const archSpan = document.createElement('span');
      archSpan.className = 'project-archived-tag';
      archSpan.innerText = t.archivedTag;
      archSpan.title = t.cleanTip;
      title.appendChild(archSpan);
    }
    title.title = p.name + (isArchived ? ' ' + t.cleanTip : '');

    left.appendChild(arrow);
    left.appendChild(title);

    const right = document.createElement('div');
    right.className = 'project-header-right';

    const totalSpan = document.createElement('span');
    totalSpan.className = 'project-total';
    totalSpan.innerText = formatUnit(p.total_tokens);
    right.appendChild(totalSpan);

    if (!isCurrent && !isArchived) {
      const delProjBtn = document.createElement('button');
      delProjBtn.className = 'btn-icon-action btn-delete-project';
      delProjBtn.title = t.delProjectTip;
      delProjBtn.innerHTML =
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>';
      delProjBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        vscode.postMessage({
          command: 'deleteProject',
          projectName: p.name,
          sessionItems: p.session_items || [],
        });
      });
      right.appendChild(delProjBtn);
    }

    header.appendChild(left);
    header.appendChild(right);
    card.appendChild(header);

    // Sessions Container
    if (hasSessions) {
      const sessBox = document.createElement('div');
      sessBox.className = 'sessions-container';
      if (expandedProjectNames.has(p.name)) {
        sessBox.classList.add('open');
        arrow.classList.add('expanded');
      }

      p.session_items.forEach((s) => {
        const row = document.createElement('div');
        row.className = 'session-item';
        row.title =
          (currentLang === 'en' ? 'Session ID: ' : '会话完整ID: ') +
          s.full_id +
          '\n' +
          (currentLang === 'en' ? 'Input: ' : '输入: ') +
          formatUnit(s.input_tokens) +
          '\n' +
          (currentLang === 'en' ? 'Cache: ' : '缓存: ') +
          formatUnit(s.cached_tokens) +
          '\n' +
          (currentLang === 'en' ? 'Output: ' : '输出: ') +
          formatUnit(s.output_tokens) +
          '\n' +
          (currentLang === 'en' ? 'Thinking: ' : '思考: ') +
          formatUnit(s.thinking_tokens);

        const meta = document.createElement('div');
        meta.className = 'session-meta-col';

        const titleLine = document.createElement('div');
        titleLine.className = 'session-title-line';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'session-name-text';
        nameSpan.innerText = s.title || t.sessionWord + ' ' + s.id;
        nameSpan.title = s.title || s.full_id;

        const idSpan = document.createElement('span');
        idSpan.className = 'session-id';
        idSpan.innerText = '#' + s.id;

        titleLine.appendChild(nameSpan);
        titleLine.appendChild(idSpan);

        const subLine = document.createElement('div');
        subLine.className = 'session-sub-line';
        subLine.innerHTML =
          '<span>' + s.date + ' · ' + s.turns + ' ' + t.turns + '</span>';
        if (s.is_deleted_locally) {
          const archTag = document.createElement('span');
          archTag.className = 'session-archived-tag';
          archTag.innerText = t.archivedTag;
          archTag.title = t.cleanTip;
          subLine.appendChild(archTag);
        }
        if (s.context_tokens > 0) {
          const ctxTag = document.createElement('span');
          ctxTag.className = 'session-ctx-tag';
          const limitStr = s.context_label ? '/' + s.context_label : '';
          ctxTag.innerText =
            t.contextPrefix + formatUnit(s.context_tokens) + limitStr;
          ctxTag.title =
            (s.model ? s.model + ' · ' : '') +
            t.contextPrefix +
            formatNumber(s.context_tokens) +
            (s.context_window ? ' / ' + formatNumber(s.context_window) : '');
          subLine.appendChild(ctxTag);
        }

        meta.appendChild(titleLine);
        meta.appendChild(subLine);

        const rightCol = document.createElement('div');
        rightCol.className = 'session-right-col';

        const tokenSpan = document.createElement('span');
        tokenSpan.className = 'session-tokens';
        tokenSpan.innerText = formatUnit(s.total_tokens);
        rightCol.appendChild(tokenSpan);

        const activeSessId =
          currentProj && currentProj.active_session
            ? currentProj.active_session.full_id ||
              currentProj.active_session.id
            : '';
        const isThisSessionActive =
          activeSessId && (s.full_id === activeSessId || s.id === activeSessId);

        if (!isThisSessionActive && !s.is_deleted_locally) {
          const delSessBtn = document.createElement('button');
          delSessBtn.className = 'btn-icon-action btn-delete-session';
          delSessBtn.title = t.delSessionTip;
          delSessBtn.innerHTML =
            '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
          delSessBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            vscode.postMessage({
              command: 'deleteSession',
              sessionId: s.full_id || s.id,
              sessionTitle: s.title || s.id,
            });
          });
          rightCol.appendChild(delSessBtn);
        }

        row.appendChild(meta);
        row.appendChild(rightCol);
        sessBox.appendChild(row);
      });

      card.appendChild(sessBox);

      // Click header to toggle
      header.addEventListener('click', () => {
        if (sessBox.classList.contains('open')) {
          sessBox.classList.remove('open');
          arrow.classList.remove('expanded');
          expandedProjectNames.delete(p.name);
        } else {
          sessBox.classList.add('open');
          arrow.classList.add('expanded');
          expandedProjectNames.add(p.name);
        }
      });
    }

    container.appendChild(card);
  });

  if (hiddenCount > 0 || (showAllProjects && list.length > DEFAULT_VISIBLE_PROJECTS)) {
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'projects-toggle-btn' + (showAllProjects ? ' expanded' : '');
    toggleBtn.setAttribute('aria-expanded', String(showAllProjects));

    const labelSpan = document.createElement('span');
    if (showAllProjects) {
      labelSpan.innerText = t.projectsCollapse;
    } else if (hiddenCount === 1 && t.projectsShowMoreOne) {
      labelSpan.innerText = t.projectsShowMoreOne;
    } else {
      labelSpan.innerText = t.projectsShowMore.replace('{n}', String(hiddenCount));
    }

    const arrowSpan = document.createElement('span');
    arrowSpan.className = 'projects-toggle-arrow';
    arrowSpan.innerHTML = UI_ICONS.chevronRight;

    toggleBtn.appendChild(labelSpan);
    toggleBtn.appendChild(arrowSpan);
    toggleBtn.addEventListener('click', () => {
      showAllProjects = !showAllProjects;
      if (vscode.setState) {
        const prevState = (vscode.getState && vscode.getState()) || {};
        vscode.setState({ ...prevState, showAllProjects });
      }
      renderProjectsWithSessions(list, currentProj);
      if (!showAllProjects) {
        const historyHeader = document.getElementById('lblHistory');
        if (historyHeader && historyHeader.getBoundingClientRect().top < 0) {
          historyHeader.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      }
    });

    container.appendChild(toggleBtn);
  }
}

// ==================== agy-cli Context Compaction Slider ====================
const CLI_CONTEXT_PRESETS = ['256K', '512K', '900K'];
const cliSliderState = {
  pos: 0,
  vel: 0,
  target: 0,
  dragging: false,
  rafId: 0,
  lastTs: 0,
  initialized: false,
  committedIdx: 0,
};

// Elliptical capsule galaxy starfield (clockwise orbit: top → right → bottom → left)
const CLI_STAR_COUNT = 28;
const cliStarState = {
  rafId: 0,
  active: false,
  lastTs: 0,
  time: 0,
  stars: Array.from({ length: CLI_STAR_COUNT }, (_, i) => {
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 39.3468 + 11.135) * 24634.6345;
    const r2 = seed2 - Math.floor(seed2);
    const seed3 = Math.sin(i * 93.9898 + 41.732) * 19283.4712;
    const r3 = seed3 - Math.floor(seed3);
    const isOuter = i % 3 !== 0;
    return {
      // Base angle spread around the full ellipse with subtle natural clustering
      theta: (i / CLI_STAR_COUNT) * Math.PI * 2 + (r1 - 0.5) * 0.28,
      // Slight speed variance so groups drift gracefully past each other
      speed: (isOuter ? 0.34 : 0.24) + r2 * 0.14,
      // Minor radial thickness (band width) + ring depth
      rxScale: 0.90 + r3 * 0.10,
      ryScale: isOuter ? (0.72 + r2 * 0.26) : (0.36 + r1 * 0.32),
      yJitter: (r2 - 0.5) * 2.2,
      // Crisp micro-star radii (px)
      radius: 0.55 + r1 * r3 * 1.15,
      baseAlpha: isOuter ? (0.58 + r3 * 0.36) : (0.42 + r2 * 0.36),
      twinkleSpeed: 1.4 + r2 * 2.4,
      twinklePhase: r1 * Math.PI * 2,
    };
  }),
};

function drawCliStarfield(tSec) {
  const canvas = document.getElementById('cliStarCanvas');
  const fill = document.getElementById('cliSliderFill');
  if (!canvas || !fill) return;
  const w = fill.clientWidth || 0;
  const h = fill.clientHeight || 30;
  if (w <= 4 || h <= 4) return;

  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // Orbit spans the visible filled capsule (slightly inset from rounded ends & thumb)
  const cx = w * 0.46;
  const cy = h * 0.5;
  const baseRx = Math.max(8, (w - 26) * 0.48);
  const baseRy = h * 0.33;

  for (let i = 0; i < cliStarState.stars.length; i++) {
    const s = cliStarState.stars[i];
    // Incrementing theta moves top arc (sin<0) LEFT→RIGHT, curves down right end, bottom arc (sin>0) RIGHT→LEFT
    const ang = s.theta + tSec * s.speed;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const x = cx + cosA * baseRx * s.rxScale;
    const y = cy + sinA * baseRy * s.ryScale + s.yJitter;
    if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue;

    // Gentle 3D depth: lower/front arc slightly crisper than upper return arc + soft twinkle
    const depth = 0.78 + 0.22 * ((sinA + 1) * 0.5);
    const twinkle = 0.76 + 0.24 * Math.sin(tSec * s.twinkleSpeed + s.twinklePhase);
    const alpha = Math.min(1, s.baseAlpha * depth * twinkle);
    const r = s.radius * (0.9 + 0.14 * depth);

    ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp core glint on the brightest stars only (no blurry blob)
    if (s.radius > 1.05 && alpha > 0.7) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (alpha * 0.26).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r + 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function stepCliStarfield(ts) {
  if (!cliStarState.active) {
    cliStarState.rafId = 0;
    cliStarState.lastTs = 0;
    return;
  }
  const dt = cliStarState.lastTs
    ? Math.min(0.05, Math.max(0.001, (ts - cliStarState.lastTs) / 1000))
    : 0.016;
  cliStarState.lastTs = ts;
  cliStarState.time += dt;
  drawCliStarfield(cliStarState.time);
  cliStarState.rafId = requestAnimationFrame(stepCliStarfield);
}

function setCliStarfieldActive(shouldRun) {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (shouldRun) {
    drawCliStarfield(cliStarState.time);
    if (prefersReduced) return;
    if (!cliStarState.active) {
      cliStarState.active = true;
      cliStarState.lastTs = 0;
      if (!cliStarState.rafId) {
        cliStarState.rafId = requestAnimationFrame(stepCliStarfield);
      }
    }
  } else {
    cliStarState.active = false;
    if (cliStarState.rafId) {
      cancelAnimationFrame(cliStarState.rafId);
      cliStarState.rafId = 0;
    }
    cliStarState.lastTs = 0;
  }
}

function getCliTrackMetrics() {
  const slider = document.getElementById('cliContextSlider');
  if (!slider) return { width: 0, height: 30, thumbSize: 24, pad: 3, travel: 0 };
  const width = slider.clientWidth || 0;
  const height = 30;
  const thumbSize = 24;
  const pad = (height - thumbSize) / 2;
  const travel = Math.max(0, width - thumbSize - pad * 2);
  return { width, height, thumbSize, pad, travel };
}

function applyCliSliderVisual(rawPos, velocity) {
  const slider = document.getElementById('cliContextSlider');
  const fill = document.getElementById('cliSliderFill');
  const thumb = document.getElementById('cliSliderThumb');
  const calmEl = document.getElementById('cliFillCalm');
  const warnEl = document.getElementById('cliFillWarn');
  const heavyEl = document.getElementById('cliFillHeavy');
  const stardustEl = document.getElementById('cliSliderStardust');
  if (!slider || !fill || !thumb) return;

  const { width, height, thumbSize, pad, travel } = getCliTrackMetrics();
  const clamped = Math.max(0, Math.min(1, rawPos));
  const overLeft = rawPos < 0 ? Math.min(0.08, -rawPos) : 0;
  const overRight = rawPos > 1 ? Math.min(0.08, rawPos - 1) : 0;
  const over = Math.max(overLeft, overRight);

  if (width > 0) {
    const thumbLeft = pad + clamped * travel;
    const thumbCenter = thumbLeft + thumbSize / 2;
    const fillWidth = Math.min(width, Math.max(height, thumbCenter + height / 2));
    fill.style.width = fillWidth.toFixed(2) + 'px';

    const speedStretch = Math.min(0.14, Math.abs(velocity || 0) * 0.032);
    const sx = 1 + speedStretch;
    const sy = 1 / sx;
    thumb.style.transform =
      'translate3d(' + thumbLeft.toFixed(2) + 'px, 0, 0) scale(' + sx.toFixed(3) + ', ' + sy.toFixed(3) + ')';
  }

  if (over > 0.001) {
    slider.style.transformOrigin = overLeft > 0 ? 'left center' : 'right center';
    const bSx = 1 + Math.min(0.04, over * 0.55);
    const bSy = 1 - Math.min(0.03, over * 0.38);
    slider.style.transform = 'scale(' + bSx.toFixed(4) + ', ' + bSy.toFixed(4) + ')';
  } else {
    slider.style.transform = '';
  }

  if (calmEl) calmEl.style.opacity = '1';
  if (warnEl) {
    warnEl.style.opacity = (clamped <= 0.5 ? clamped / 0.5 : 1).toFixed(3);
  }
  if (heavyEl) {
    heavyEl.style.opacity = (clamped <= 0.5 ? 0 : (clamped - 0.5) / 0.5).toFixed(3);
  }

  const starOpacity = Math.max(0, Math.min(1, (clamped - 0.56) / 0.36));
  if (stardustEl) {
    stardustEl.style.opacity = starOpacity.toFixed(3);
    const showStars = starOpacity > 0.02;
    stardustEl.classList.toggle('is-active', showStars);
    setCliStarfieldActive(showStars);
  }

  slider.classList.toggle('is-heavy', clamped > 0.72);
}

function stepCliSliderSpring(ts) {
  if (cliSliderState.dragging) {
    cliSliderState.rafId = 0;
    return;
  }
  const dt = cliSliderState.lastTs
    ? Math.min(0.032, Math.max(0.001, (ts - cliSliderState.lastTs) / 1000))
    : 0.016;
  cliSliderState.lastTs = ts;

  const stiffness = 380;
  const damping = 21;
  const force = (cliSliderState.target - cliSliderState.pos) * stiffness;
  const accel = force - cliSliderState.vel * damping;
  cliSliderState.vel += accel * dt;
  cliSliderState.pos += cliSliderState.vel * dt;

  if (
    Math.abs(cliSliderState.target - cliSliderState.pos) < 0.0012 &&
    Math.abs(cliSliderState.vel) < 0.008
  ) {
    cliSliderState.pos = cliSliderState.target;
    cliSliderState.vel = 0;
    cliSliderState.rafId = 0;
    cliSliderState.lastTs = 0;
    applyCliSliderVisual(cliSliderState.pos, 0);
    return;
  }

  applyCliSliderVisual(cliSliderState.pos, cliSliderState.vel);
  cliSliderState.rafId = requestAnimationFrame(stepCliSliderSpring);
}

function animateCliSliderTo(targetPos) {
  cliSliderState.target = Math.max(0, Math.min(1, targetPos));
  if (!cliSliderState.rafId) {
    cliSliderState.lastTs = 0;
    cliSliderState.rafId = requestAnimationFrame(stepCliSliderSpring);
  }
}

function updateCliContextMetaUI(preset, info) {
  const t = I18N[currentLang] || I18N.zh;
  const idx = Math.max(0, CLI_CONTEXT_PRESETS.indexOf(preset));
  const slider = document.getElementById('cliContextSlider');
  const curLabel = document.getElementById('cliContextCurrentLabel');
  const badge = document.getElementById('cliContextMultiplierBadge');
  const statusEl = document.getElementById('cliContextStatusText');

  if (slider) {
    slider.setAttribute('aria-valuenow', String(idx));
    slider.setAttribute('aria-valuetext', preset);
  }

  document.querySelectorAll('.cli-stop-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-preset') === preset);
  });

  if (curLabel) {
    curLabel.innerText = t.cliCurrentPrefix + preset;
  }

  if (badge) {
    badge.classList.remove('is-default', 'is-warn', 'is-heavy');
    if (preset === '512K') {
      badge.classList.add('is-warn');
      badge.innerText = t.cliMultiplier512;
    } else if (preset === '900K') {
      badge.classList.add('is-heavy');
      badge.innerText = t.cliMultiplier900;
    } else {
      badge.classList.add('is-default');
      badge.innerText = t.cliMultiplier256;
    }
  }

  if (statusEl) {
    const shortPath =
      (info && info.settingsPath) || '~/.gemini/antigravity-cli/settings.json';
    if (info && info.error) {
      statusEl.innerText = t.cliStatusError + info.error;
    } else if (info && info.fileExists === false) {
      statusEl.innerText = t.cliStatusMissing + shortPath;
    } else if (preset === '256K' && (!info || !info.rawValue)) {
      statusEl.innerText = t.cliStatusDefault;
    } else {
      statusEl.innerText = t.cliStatusWritten + shortPath + ' ("contextWindow": "' + preset + '")';
    }
  }
}

function renderCliContextWindow(info, opts) {
  const preset =
    info && CLI_CONTEXT_PRESETS.includes(info.contextWindow)
      ? info.contextWindow
      : '256K';
  const idx = CLI_CONTEXT_PRESETS.indexOf(preset);
  const targetPos = idx * 0.5;
  cliSliderState.committedIdx = idx;

  updateCliContextMetaUI(preset, info);

  if (cliSliderState.dragging) return;
  if (!cliSliderState.initialized || (opts && opts.immediate)) {
    cliSliderState.initialized = true;
    if (cliSliderState.rafId) {
      cancelAnimationFrame(cliSliderState.rafId);
      cliSliderState.rafId = 0;
    }
    cliSliderState.pos = targetPos;
    cliSliderState.target = targetPos;
    cliSliderState.vel = 0;
    applyCliSliderVisual(targetPos, 0);
  } else {
    animateCliSliderTo(targetPos);
  }
}

function commitCliContextWindow(preset) {
  if (!CLI_CONTEXT_PRESETS.includes(preset)) return;
  const idx = CLI_CONTEXT_PRESETS.indexOf(preset);
  cliSliderState.committedIdx = idx;
  lastCliContextWindow = {
    ...(lastCliContextWindow || {}),
    contextWindow: preset,
    rawValue: preset === '256K' ? null : preset,
    fileExists: true,
    error: null,
  };
  updateCliContextMetaUI(preset, lastCliContextWindow);
  animateCliSliderTo(idx * 0.5);
  vscode.postMessage({
    command: 'setCliContextWindow',
    contextWindow: preset,
  });
}

(function bindCliContextSlider() {
  const slider = document.getElementById('cliContextSlider');
  if (slider) {
    const pointerToRawPos = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const { thumbSize, pad, travel } = getCliTrackMetrics();
      if (travel <= 0) return 0;
      const raw = (clientX - rect.left - pad - thumbSize / 2) / travel;
      if (raw < 0) return Math.max(-0.075, raw * 0.24);
      if (raw > 1) return Math.min(1.075, 1 + (raw - 1) * 0.24);
      return raw;
    };

    const previewNearest = (pos) => {
      const clamped = Math.max(0, Math.min(1, pos));
      const nearestIdx = Math.max(0, Math.min(2, Math.round(clamped * 2)));
      const preset = CLI_CONTEXT_PRESETS[nearestIdx] || '256K';
      updateCliContextMetaUI(preset, lastCliContextWindow);
      return nearestIdx;
    };

    slider.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      cliSliderState.dragging = true;
      cliSliderState.initialized = true;
      if (cliSliderState.rafId) {
        cancelAnimationFrame(cliSliderState.rafId);
        cliSliderState.rafId = 0;
      }
      cliSliderState.vel = 0;
      slider.classList.add('is-dragging');
      if (slider.setPointerCapture) {
        try {
          slider.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      const nextPos = pointerToRawPos(e.clientX);
      cliSliderState.pos = nextPos;
      applyCliSliderVisual(nextPos, 0);
      previewNearest(nextPos);
    });

    slider.addEventListener('pointermove', (e) => {
      if (!cliSliderState.dragging) return;
      const nextPos = pointerToRawPos(e.clientX);
      const delta = nextPos - cliSliderState.pos;
      cliSliderState.pos = nextPos;
      cliSliderState.vel = delta * 30;
      applyCliSliderVisual(nextPos, cliSliderState.vel);
      previewNearest(nextPos);
    });

    const endDrag = (e) => {
      if (!cliSliderState.dragging) return;
      cliSliderState.dragging = false;
      slider.classList.remove('is-dragging');
      if (slider.releasePointerCapture && e && e.pointerId !== undefined) {
        try {
          slider.releasePointerCapture(e.pointerId);
        } catch (err) {}
      }
      const nearestIdx = previewNearest(cliSliderState.pos);
      const preset = CLI_CONTEXT_PRESETS[nearestIdx] || '256K';
      if (nearestIdx !== cliSliderState.committedIdx) {
        commitCliContextWindow(preset);
      } else {
        animateCliSliderTo(nearestIdx * 0.5);
      }
    };

    slider.addEventListener('pointerup', endDrag);
    slider.addEventListener('pointercancel', endDrag);

    slider.addEventListener('keydown', (e) => {
      let nextIdx = cliSliderState.committedIdx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        nextIdx = Math.min(2, nextIdx + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        nextIdx = Math.max(0, nextIdx - 1);
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = 2;
      } else {
        return;
      }
      e.preventDefault();
      if (nextIdx !== cliSliderState.committedIdx) {
        commitCliContextWindow(CLI_CONTEXT_PRESETS[nextIdx]);
      } else {
        animateCliSliderTo(nextIdx * 0.5);
      }
    });

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => {
        applyCliSliderVisual(cliSliderState.pos, 0);
      });
      ro.observe(slider);
    } else {
      window.addEventListener('resize', () => {
        applyCliSliderVisual(cliSliderState.pos, 0);
      }, { passive: true });
    }
  }

  document.querySelectorAll('.cli-stop-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      if (preset) commitCliContextWindow(preset);
    });
  });

  applyCliSliderVisual(cliSliderState.pos, 0);
})();

(function bindTopDepthScroll() {
  const root = document.documentElement;
  let rafId = 0;
  const applyDepth = () => {
    rafId = 0;
    const scrollTop =
      window.scrollY ||
      document.documentElement.scrollTop ||
      document.body.scrollTop ||
      0;
    const opacity = Math.max(0, Math.min(1, scrollTop / 28));
    root.style.setProperty('--top-depth-opacity', opacity.toFixed(3));
  };
  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(applyDepth);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  applyDepth();
})();

// Ready handshake
vscode.postMessage({ command: 'ready' });
