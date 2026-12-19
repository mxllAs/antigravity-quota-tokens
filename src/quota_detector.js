const { exec } = require('child_process');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

function detectUserAvatar(userEmail = '') {
  try {
    const userHome = os.homedir();
    const appData =
      process.env.APPDATA || path.join(userHome, 'AppData', 'Roaming');
    const candidates = [
      path.join(appData, 'Antigravity IDE', 'User', 'globalStorage', 'state.vscdb'),
      path.join(appData, 'Antigravity', 'User', 'globalStorage', 'state.vscdb'),
      path.join(
        userHome,
        '.config',
        'Antigravity IDE',
        'User',
        'globalStorage',
        'state.vscdb'
      ),
      path.join(
        userHome,
        '.config',
        'Antigravity',
        'User',
        'globalStorage',
        'state.vscdb'
      ),
      path.join(
        userHome,
        'Library',
        'Application Support',
        'Antigravity IDE',
        'User',
        'globalStorage',
        'state.vscdb'
      ),
      path.join(
        userHome,
        'Library',
        'Application Support',
        'Antigravity',
        'User',
        'globalStorage',
        'state.vscdb'
      ),
    ];
    const urlRegex = /https:\/\/lh\d*\.googleusercontent\.com\/[A-Za-z0-9_\-=/]+/;
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        const buf = fs.readFileSync(p);
        const text = buf.toString('latin1');
        if (userEmail) {
          const emailIdx = text.lastIndexOf(userEmail);
          if (emailIdx !== -1) {
            const slice = text.slice(
              Math.max(0, emailIdx - 1500),
              Math.min(text.length, emailIdx + 1500)
            );
            const nearMatch = slice.match(urlRegex);
            if (nearMatch) return nearMatch[0];
          }
        }
        const match = text.match(urlRegex);
        if (match) {
          return match[0];
        }
      }
    }
  } catch (e) {}
  return '';
}

let cachedConn = null;
let cachedQuota = null;
let lastQueryTime = 0;

function execCommand(cmd) {
  return new Promise((resolve) => {
    exec(cmd, { timeout: 4000 }, (err, stdout, stderr) => {
      resolve({ err, stdout: stdout ? stdout.trim() : '', stderr });
    });
  });
}

function queryRpc(
  port,
  csrfToken,
  protocol,
  endpoint = 'GetUserStatus',
  payload = { wrapper_data: {} }
) {
  const lib = protocol === 'https' ? https : http;
  const body = JSON.stringify(payload);

  return new Promise((resolve) => {
    const req = lib.request(
      {
        hostname: '127.0.0.1',
        port: port,
        path: `/exa.language_server_pb.LanguageServerService/${endpoint}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          'X-Codeium-Csrf-Token': csrfToken,
          'Connect-Protocol-Version': '1',
        },
        rejectUnauthorized: false,
        timeout: 3000,
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          if (res.statusCode === 200 && data) {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              resolve(null);
            }
          } else {
            resolve(null);
          }
        });
      }
    );

    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.write(body);
    req.end();
  });
}

async function queryQuotaRpc(port, csrfToken, protocol, endpoint) {
  // Newer Antigravity hubs cache GetUserStatus / RetrieveUserQuotaSummary for ~5 minutes
  // unless { forceRefresh: true } is explicitly passed. Fall back cleanly for older builds.
  const fresh = await queryRpc(port, csrfToken, protocol, endpoint, {
    forceRefresh: true,
  });
  if (fresh) return fresh;
  return queryRpc(port, csrfToken, protocol, endpoint, { wrapper_data: {} });
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return Boolean(err && err.code === 'EPERM');
  }
}

async function listRunningServerProcesses() {
  if (process.platform === 'win32') {
    const psCmd =
      "powershell -NoProfile -Command \"Get-CimInstance Win32_Process | Where-Object { ($_.Name -like '*language_server*' -or $_.Name -like '*agy*' -or $_.CommandLine -like '*--hub*') -and $_.Name -notlike '*powershell*' -and $_.Name -notlike '*cmd*' } | Select-Object ProcessId, CommandLine, ExecutablePath | ConvertTo-Json -Compress\"";
    const { stdout } = await execCommand(psCmd);
    if (!stdout) return [];
    try {
      const parsed = JSON.parse(stdout);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      return arr
        .filter((c) => c && c.ProcessId)
        .map((c) => ({
          pid: c.ProcessId,
          cmd: c.CommandLine || '',
          exe: c.ExecutablePath || '',
        }));
    } catch (e) {
      return [];
    }
  }

  const { stdout } = await execCommand('pgrep -fa "language_server|agy"');
  if (!stdout) return [];
  const out = [];
  for (const line of stdout.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+(.*)$/);
    if (m && !m[2].includes('pgrep')) {
      out.push({ pid: parseInt(m[1], 10), cmd: m[2], exe: '' });
    }
  }
  return out;
}

function readDaemonCandidates(procByPid) {
  const daemonDir = path.join(os.homedir(), '.gemini', 'antigravity', 'daemon');
  const results = [];
  try {
    if (!fs.existsSync(daemonDir)) return results;
    const entries = fs.readdirSync(daemonDir);
    for (const name of entries) {
      if (!name.endsWith('.json')) continue;
      const fullPath = path.join(daemonDir, name);
      try {
        const stat = fs.statSync(fullPath);
        const info = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        const pid = Number(info?.pid);
        const csrfToken = info?.csrfToken;
        const httpsPort = Number(info?.httpsPort) || 0;
        const httpPort = Number(info?.httpPort) || 0;
        if (!csrfToken || (!httpsPort && !httpPort) || !isPidAlive(pid)) {
          continue;
        }
        const proc = procByPid.get(pid);
        // On Windows, dead daemon PIDs are frequently recycled by unrelated processes;
        // when we have the live process table, require an actual agy/language_server match.
        if (procByPid.size > 0 && !proc) {
          continue;
        }
        results.push({
          pid,
          cmd: proc?.cmd || '',
          exe: proc?.exe || '',
          subclientType: info?.subclientType || '',
          csrfToken,
          httpsPort,
          httpPort,
          mtimeMs: stat.mtimeMs || 0,
        });
      } catch (e) {}
    }
  } catch (e) {}
  return results;
}

async function listServerCandidates(options = {}) {
  const hostAppRoot = (options.appRoot || '').replace(/\\/g, '/').toLowerCase();
  const execDir = (process.execPath ? path.dirname(process.execPath) : '')
    .replace(/\\/g, '/')
    .toLowerCase();
  const workspaceDir = (options.workspaceDir || '')
    .replace(/\\/g, '/')
    .toLowerCase();

  function getScore(cand) {
    const rawCmd = (cand.cmd || '').replace(/\\/g, '/').toLowerCase();
    const rawExe = (cand.exe || '').replace(/\\/g, '/').toLowerCase();
    const full = `${rawExe} ${rawCmd}`;

    let score = 0;
    // 1. Exact match with workspace directory (if passed, e.g. --add-dir=...)
    if (workspaceDir && full.includes(workspaceDir)) {
      score += 20000;
    }
    // 2. Exact match with the running editor host's appRoot (e.g. d:/Antigravity IDE/resources/app)
    if (hostAppRoot && full.includes(hostAppRoot)) {
      score += 10000;
    }
    // 3. Hub backend process (both GUI language_server --subclient_type hub and CLI agy --hub)
    if (
      full.includes('--subclient_type hub') ||
      cand.subclientType === 'hub' ||
      full.includes('language_server')
    ) {
      score += 8500;
    } else if (full.includes('--hub') || full.includes('agy')) {
      score += 8000;
    }
    // 4. Exact match with the running editor host's executable folder
    if (execDir && full.includes(execDir)) {
      score += 5000;
    }
    // 5. Match editor installation signatures
    if (full.includes('antigravity ide') || full.includes('antigravity-ide')) {
      score += 1000;
    }
    return score;
  }

  const runningProcs = await listRunningServerProcesses();
  const procByPid = new Map();
  for (const p of runningProcs) {
    procByPid.set(p.pid, p);
  }

  // Antigravity >= 2.35 writes port + csrfToken to ~/.gemini/antigravity/daemon/*.json
  // instead of passing --csrf_token on the command line.
  const candidates = readDaemonCandidates(procByPid);
  const seenPids = new Set(candidates.map((c) => c.pid));

  // Legacy <= 2.34 fallback: --csrf_token passed directly in command line
  for (const p of runningProcs) {
    if (!seenPids.has(p.pid) && p.cmd.includes('--csrf_token')) {
      candidates.push({ ...p, mtimeMs: 0 });
    }
  }

  return candidates.sort((a, b) => {
    const scoreDiff = getScore(b) - getScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    return (b.mtimeMs || 0) - (a.mtimeMs || 0);
  });
}

async function listListeningPorts(pid) {
  const ports = new Set();
  try {
    if (process.platform === 'win32') {
      const netCmd = `netstat -ano | findstr "LISTENING" | findstr " ${pid}"`;
      const { stdout: netOut } = await execCommand(netCmd);
      if (netOut) {
        for (const line of netOut.split('\n')) {
          const m = line.trim().match(/:(\d+)\s+.*LISTENING/);
          if (m) ports.add(parseInt(m[1], 10));
        }
      }
    } else if (process.platform === 'linux') {
      const { stdout } = await execCommand(
        `ss -ltnp 2>/dev/null | grep "pid=${pid},"`
      );
      if (stdout) {
        for (const line of stdout.split('\n')) {
          const m = line.match(/:(\d+)\s/);
          if (m) ports.add(parseInt(m[1], 10));
        }
      }
    } else {
      const { stdout } = await execCommand(
        `lsof -aPn -iTCP -sTCP:LISTEN -p ${pid} 2>/dev/null`
      );
      if (stdout) {
        for (const line of stdout.split('\n')) {
          const m = line.match(/:(\d+)\s+\(LISTEN\)/);
          if (m) ports.add(parseInt(m[1], 10));
        }
      }
    }
  } catch (e) {
    // Ignore port listing errors
  }
  return ports;
}

async function scanForLanguageServer(options = {}) {
  const candidates = await listServerCandidates(options);

  for (const cand of candidates) {
    const cmd = cand.cmd || '';
    const pid = cand.pid;
    if (!pid) continue;

    // Fast path: daemon/*.json provides exact csrfToken & httpsPort/httpPort directly
    if (cand.csrfToken && (cand.httpsPort || cand.httpPort)) {
      const directEndpoints = [];
      if (cand.httpsPort > 0) {
        directEndpoints.push({ port: cand.httpsPort, protocol: 'https' });
      }
      if (cand.httpPort > 0) {
        directEndpoints.push({ port: cand.httpPort, protocol: 'http' });
      }
      const directResults = await Promise.all(
        directEndpoints.map(({ port, protocol }) =>
          queryRpc(port, cand.csrfToken, protocol, 'GetUserStatus')
            .then((status) => ({ port, protocol, status }))
            .catch(() => ({ port, protocol, status: null }))
        )
      );
      for (const res of directResults) {
        if (res.status && res.status.userStatus) {
          return {
            port: res.port,
            protocol: res.protocol,
            csrfToken: cand.csrfToken,
            pid,
            rawStatus: res.status.userStatus,
          };
        }
      }
    }

    if (!cmd) continue;
    const tokenMatch = cmd.match(/--csrf_token[=\s]+([A-Za-z0-9\-_.=+/]+)/);
    const extPortMatch = cmd.match(/--extension_server_port[=\s]+(\d+)/);
    const hubPortMatch = cmd.match(/--hub-port[=\s]+(\d+)/);
    const csrfToken = cand.csrfToken || (tokenMatch ? tokenMatch[1] : '');
    if (!csrfToken) continue;

    const extPort = extPortMatch ? parseInt(extPortMatch[1], 10) : 0;
    const hubPort = hubPortMatch ? parseInt(hubPortMatch[1], 10) : 0;

    const ports = new Set();
    if (extPort > 0) {
      ports.add(extPort);
      ports.add(extPort + 1);
      ports.add(extPort + 2);
    }
    if (hubPort > 0) {
      ports.add(hubPort);
      ports.add(hubPort + 4);
    }
    for (const p of await listListeningPorts(pid)) ports.add(p);

    const portList = [...ports].filter((p) => p > 0 && p < 65536).slice(0, 25);
    const probes = [];
    for (const port of portList) {
      for (const proto of ['https', 'http']) {
        probes.push(
          queryRpc(port, csrfToken, proto, 'GetUserStatus')
            .then((status) => ({ port, protocol: proto, status }))
            .catch(() => ({ port, protocol: proto, status: null }))
        );
      }
    }
    const settled = await Promise.allSettled(probes);
    for (const r of settled) {
      if (r.status !== 'fulfilled') continue;
      const { port, protocol, status } = r.value;
      if (status && status.userStatus) {
        return {
          port,
          protocol,
          csrfToken,
          pid,
          rawStatus: status.userStatus,
        };
      }
    }
  }

  return null;
}

function buildBucketItem(frac, resetTime, desc = '') {
  const safeFrac = Math.max(0, Math.min(1, Number(frac ?? 1)));
  const rem = Math.round(safeFrac * 100);
  return {
    remaining_pct: rem,
    used_pct: Math.max(0, 100 - rem),
    reset_time: resetTime,
    desc,
  };
}

function parseQuota(status, quotaSummary) {
  if (!status && !quotaSummary) return null;

  const user_name = status?.name || 'User';
  const user_email = status?.email || '';
  const user_avatar =
    status?.profilePictureUrl ||
    status?.profileUrl ||
    status?.picture ||
    detectUserAvatar(user_email) ||
    '';
  const tier_name = status?.userTier?.name || 'Google AI Pro';

  function parseBucketGroup(group) {
    if (!group || !group.buckets) return null;
    let fiveHour = null;
    let weekly = null;

    for (const b of group.buckets) {
      if (b.disabled) continue;
      const win = (b.window || '').toLowerCase();
      const name = b.displayName || '';
      const item = buildBucketItem(
        b.remainingFraction ?? 1,
        b.resetTime,
        b.description || ''
      );

      if (
        win === '5h' ||
        /5.*hour/i.test(name) ||
        /5h/i.test(b.bucketId || '')
      ) {
        fiveHour = item;
      } else if (
        win === 'weekly' ||
        /week/i.test(name) ||
        /weekly/i.test(b.bucketId || '')
      ) {
        weekly = item;
      }
    }

    const primary = fiveHour || weekly;
    return {
      five_hour: fiveHour,
      weekly: weekly,
      remaining_pct: primary ? primary.remaining_pct : 100,
      used_pct: primary ? primary.used_pct : 0,
      reset_time: primary ? primary.reset_time : null,
    };
  }

  let geminiSummary = null;
  let claudeSummary = null;
  let gemini4Summary = null;

  const groups = quotaSummary?.response?.groups || [];
  for (const g of groups) {
    const dName = g.displayName || '';
    if (/carbon/i.test(dName)) {
      gemini4Summary = parseBucketGroup(g);
    } else if (/argon/i.test(dName)) {
      gemini4Summary = parseBucketGroup(g);
    } else if (/gemini/i.test(dName)) {
      geminiSummary = parseBucketGroup(g);
    } else if (/claude|gpt|3p/i.test(dName)) {
      claudeSummary = parseBucketGroup(g);
    }
  }

  const configs = status?.cascadeModelConfigData?.clientModelConfigs || [];
  const clientModels = configs.map((c) => ({
    id: c.modelId || '',
    label: c.label || '',
    tagTitle: c.tagTitle || '',
    quota_rem:
      c.quotaInfo?.remainingFraction != null
        ? Math.round(c.quotaInfo.remainingFraction * 100)
        : null,
    reset_time: c.quotaInfo?.resetTime || null,
  }));

  const hasClaudeModel = configs.some((m) =>
    /claude/i.test(m.label || m.modelId || '')
  );
  const hasClaudeGroup = !!claudeSummary;
  const has_claude = hasClaudeGroup || hasClaudeModel;

  const hasGemini4Model = configs.some(
    (m) =>
      /(?:argon|carbon)/i.test(m.label || m.modelId || '') &&
      m.tagTitle !== 'Unavailable'
  );
  const has_gemini4 = !!gemini4Summary || hasGemini4Model;

  // Fallback if RetrieveUserQuotaSummary was empty
  if (!geminiSummary || (!claudeSummary && has_claude)) {
    let geminiModel = null;
    let claudeModel = null;

    for (const m of configs) {
      if (!m.quotaInfo) continue;
      const label = m.label || '';
      if (/gemini/i.test(label) && !geminiModel) {
        geminiModel = m;
      } else if (/claude/i.test(label) && !claudeModel) {
        claudeModel = m;
      }
    }

    if (!geminiSummary && geminiModel) {
      const item = buildBucketItem(
        geminiModel.quotaInfo.remainingFraction ?? 1,
        geminiModel.quotaInfo.resetTime
      );
      geminiSummary = {
        five_hour: item,
        weekly: null,
        remaining_pct: item.remaining_pct,
        used_pct: item.used_pct,
        reset_time: geminiModel.quotaInfo.resetTime,
      };
    }

    if (!claudeSummary && claudeModel && has_claude) {
      const item = buildBucketItem(
        claudeModel.quotaInfo.remainingFraction ?? 1,
        claudeModel.quotaInfo.resetTime
      );
      claudeSummary = {
        five_hour: item,
        weekly: null,
        remaining_pct: item.remaining_pct,
        used_pct: item.used_pct,
        reset_time: claudeModel.quotaInfo.resetTime,
      };
    }
  }

  // Dynamic active models identification
  const stripTier = (lbl) =>
    (lbl || '').replace(/\s*\((?:XHigh|High|Medium|Low)\)\s*/i, '').trim();

  const collectUniqueNames = (models) => {
    const out = [];
    const seen = new Set();
    for (const m of models) {
      const clean = stripTier(m.label);
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
    return out;
  };

  let activeClaudeModel = 'Claude Sonnet 5.5';
  const foundClaude = clientModels.find((m) => /claude/i.test(m.label));
  if (foundClaude) {
    activeClaudeModel = stripTier(foundClaude.label);
  }

  const hasSeparateGemini4Pool = !!gemini4Summary;
  const availRegularGemini = clientModels.filter((m) => {
    if (m.tagTitle === 'Unavailable') return false;
    if (!hasSeparateGemini4Pool) {
      return /(?:carbon|argon|neon|hydrogen|helium|gemini\s*3\.\d)/i.test(m.label);
    }
    return /(?:neon|hydrogen|helium|gemini\s*3\.\d)/i.test(m.label);
  });
  const regularGeminiNames = collectUniqueNames(availRegularGemini);
  const activeGeminiModel = regularGeminiNames[0] || 'Gemini 3.8 Flash';
  const geminiModelsHint =
    regularGeminiNames.length > 0
      ? `${regularGeminiNames.join(' · ')} · 1M 上下文`
      : '原生 1M 超长上下文 (104.8 万 tokens)';

  const availG4 = clientModels.filter(
    (m) => /(?:argon|carbon)/i.test(m.label) && m.tagTitle !== 'Unavailable'
  );
  const foundGemini4 =
    availG4.find((m) => /gemini\s*4\s*(?:argon|carbon)/i.test(m.label)) ||
    availG4[0] ||
    clientModels.find((m) => /gemini\s*4\s*(?:argon|carbon)/i.test(m.label));
  const gemini4Names = collectUniqueNames([foundGemini4, ...availG4].filter(Boolean));
  const activeGemini4Model = gemini4Names[0] || 'Gemini 4 Argon';
  const gemini4ModelsHint = `${(gemini4Names.length ? gemini4Names : [activeGemini4Model]).join(' · ')} 独立周额度 · 1M 超长上下文`;

  const rawTierName = status?.userTier?.name || 'Google AI Pro';
  const isUltra = /ultra/i.test(rawTierName);
  const tier_type = isUltra ? 'ultra' : !has_claude ? 'pro_promo' : 'pro_paid';
  const tier_display = !has_claude
    ? `${rawTierName} (活动专享)`
    : rawTierName;

  return {
    is_live: true,
    fetched_at: Date.now(),
    user_name,
    user_email,
    user_avatar,
    tier_name: tier_display,
    raw_tier_name: rawTierName,
    tier_type,
    has_claude,
    has_gemini4,
    prompt_credits: status?.planStatus?.availablePromptCredits ?? null,
    flow_credits: status?.planStatus?.availableFlowCredits ?? null,
    gemini: geminiSummary
      ? {
          label: 'Gemini 额度池',
          models_hint: geminiModelsHint,
          context_window: 1048576,
          context_label: '1M',
          active_model: activeGeminiModel,
          ...geminiSummary,
        }
      : null,
    claude:
      has_claude && claudeSummary
        ? {
            label: 'Claude & GPT 额度池',
            models_hint: 'Claude 5.5 (1M 上下文) · GPT-OSS 128k 上下文',
            context_window: 1000000,
            context_label: '1M',
            active_model: activeClaudeModel,
            ...claudeSummary,
          }
        : null,
    gemini4:
      has_gemini4 && gemini4Summary
        ? {
            label: `${activeGemini4Model} 额度池`,
            models_hint: gemini4ModelsHint,
            context_window: 1048576,
            context_label: '1M',
            active_model: activeGemini4Model,
            ...gemini4Summary,
          }
        : null,
    client_models: clientModels,
  };
}

async function fetchLiveQuotaFromConn(conn) {
  try {
    const [rawStatus, rawSummary] = await Promise.all([
      queryQuotaRpc(conn.port, conn.csrfToken, conn.protocol, 'GetUserStatus'),
      queryQuotaRpc(
        conn.port,
        conn.csrfToken,
        conn.protocol,
        'RetrieveUserQuotaSummary'
      ),
    ]);
    if (rawStatus && rawStatus.userStatus) {
      return parseQuota(rawStatus.userStatus, rawSummary);
    }
  } catch (e) {}
  return null;
}

async function getLiveQuota(forceRefresh = false, options = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedQuota && now - lastQueryTime < 15000) {
    return cachedQuota;
  }

  if (forceRefresh) {
    cachedConn = null;
    cachedQuota = null;
  } else if (cachedConn) {
    const q = await fetchLiveQuotaFromConn(cachedConn);
    if (q) {
      cachedQuota = q;
      lastQueryTime = Date.now();
      return cachedQuota;
    }
    cachedConn = null;
  }

  try {
    const conn = await scanForLanguageServer(options);
    if (conn) {
      cachedConn = {
        port: conn.port,
        protocol: conn.protocol,
        csrfToken: conn.csrfToken,
        pid: conn.pid,
      };
      const q = await fetchLiveQuotaFromConn(cachedConn);
      if (q) {
        cachedQuota = q;
        lastQueryTime = Date.now();
        return cachedQuota;
      }
    }
  } catch (e) {
    // Scanning failure
  }

  return null;
}

module.exports = {
  getLiveQuota,
};
