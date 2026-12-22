# 更新日志 (Changelog)

本文档记录 **Antigravity Quota & Token Monitor** 扩展的所有重要版本更新。  
本格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，并遵循 [语义化版本规范 (SemVer)](https://semver.org/lang/zh-CN/)。

## [1.5.7] - 2026-12-22

### ✨ 视觉与交互全面升级：配额状态重构、项目列表折叠、Q 弹椭圆星河滑块 & 桌面端选模器焕新
* **配额耗尽 / 5h 冷却 / 周额度预警三态视觉（方案 B）**（[style.css](src/views/style.css) / [app.js](src/views/app.js)）：
  * 新增「5h 冷却中」（琥珀边框 + 斜纹轨道 + `恢复时间`）与「本周已耗尽」（沉静虚线石板灰边框 + 锁形图标 + 清晰 `解锁时间`）两种状态，周额度剩余徽章按 `11–30%` / `≤10%` / `≤0%` 自动切换预警色阶，并兼容浅色与深色主题。
* **修复热力图悬停文字换行导致的页面抽搐 Bug**（[index.html](src/views/index.html) / [style.css](src/views/style.css) / [app.js](src/views/app.js)）：
  * 固定 `.heatmap-section-title` 与 `#heatHoverDate` 行高（`16px`）并改为单行省略（完整数值保留在 `title` tooltip），鼠标移出热力图网格时再重置文案，彻底告别悬停抖动。
* **历史项目列表支持智能折叠**（[style.css](src/views/style.css) / [app.js](src/views/app.js)）：
  * 默认展示前 `5` 个项目，若当前活动项目排在 5 名外会自动保留显示；副标题展示项目总数，底部提供中英文切换按钮并记住展开状态（`vscode.setState`），切换时保留已展开的会话明细并在收起时平滑滚回顶部。
* **`agy-cli` 压缩阈值滑块升级为 Q 弹无刻度点椭圆星河胶囊**（[index.html](src/views/index.html) / [style.css](src/views/style.css) / [app.js](src/views/app.js)）：
  * 移除原生离散 `range` 与抢戏的刻度圆点，改为阻尼弹簧物理拖曳胶囊（拖到中间松手弹性吸附最近档位、越界带橡皮筋拉伸）；`900K` 档位采用炽橙→绯红→紫罗兰渐变并启用高 DPI `<canvas>` 顺时针椭圆环绕星河（切回低档自动停帧，兼容 `prefers-reduced-motion`）。
* **桌面端 `agy-model-picker` UI 焕新与动态最高档星河滑块**（[widget.js](agy-app-Plugins/agy-model-picker/sidecars/model_picker/widget.js)）：
  * 重做分段式图标顶栏、元素族色键帽与轻量虚线空白周期格、`Orchestrator` 专属 `OR` 徽章与语义色配额胶囊；
  * 推理强度滑块同步升级为同款 Q 弹无刻度点椭圆星河胶囊，并按模型实际最高档动态点亮星河（3 档模型 `High` 点亮，4 档模型 `XHigh` 点亮）；
  * 修复 `parseRgb()` 无法正确解析十六进制 `--background`（如 `#f1f5f9` / `#0f1115`）导致明暗主题误判的问题。
* **修复 `agy-app-Plugins/install.ps1` 非管理员权限报错**（[install.ps1](agy-app-Plugins/install.ps1)）：
  * 不再在 `C:\Users\Public\Desktop\Antigravity.lnk` 不存在时强行创建公共桌面快捷方式，并为所有快捷方式 `$sc.Save()` 补充 `try/catch` 兜底，避免中断后续开始菜单/任务栏快捷方式配置。

---

## [1.5.6] - 2026-12-19

### 🐛 问题修复：彻底解决配额缓存滞后、多实例 PID 复用与手动刷新被吞问题
* **强制穿透语言服务 ~5 分钟内存缓存**（[quota_detector.js](src/quota_detector.js)）：
  * 实测发现新版 `agy.exe` 与桌面端 `language_server.exe` 对不带参数的 `GetUserStatus` / `RetrieveUserQuotaSummary` 会返回长达约 5 分钟的内存缓存；改为在实时查询时显式传入 `{ forceRefresh: true }`（非 200 自动回退兼容旧版），每次手动或定时刷新都能直连上游拿到最新实时配额；
  * 修复后端评分只识别 CLI `--hub` / `agy` 而忽略桌面端 `--subclient_type hub` / `language_server` 的问题，并在读取存活进程列表时过滤掉 Windows 回收复用 PID 产生的失效 `daemon/*.json` 记录。
* **手动刷新防丢机制**（[extension.js](extension.js)）：
  * 新增 `pendingForceRefresh` 排队标记，确保在后台定时刷新刚好执行期间点击“刷新”时，会在本轮结束后立即补跑一次完整强制刷新再提示完成，不再被 `isRefreshing` 直接跳过。
* **修正 5h 配额禁用时的标签误导**（[app.js](src/views/app.js)）：
  * 当周配额耗尽导致 5h 池被官方禁用（`five_hour` 为 `null`）时，主卡片消耗文案正确显示为「周消耗」，不再误显示为「5h消耗」。

---

## [1.5.5] - 2026-12-19

### ✨ 新模型适配 & 侧边栏体验优化
* **完整支持 Google 新模型 `Gemini Helium` 及 `Gemini Helium (Orchestrator)`**（[token_collector.py](src/token_collector.py) / [quota_detector.js](src/quota_detector.js) / [collector.mjs](agy-app-Plugins/agy-chat-metrics/sidecars/metrics_bar/collector.mjs)）：
  * 新增 `MODEL_PLACEHOLDER_M556`～`M559`、`M561`、`M562` 映射至 **`Gemini 4 Helium`**（`1M` 上下文），避免新模型轮次被兜底误归类为 `Gemini 3.8 Flash` 或 `Gemini 4 Argon`；同步将 `MODEL_PLACEHOLDER_M669`（`gemini-flash-worker-agy`）更新为 **`Gemini Helium (Orchestrator)`**；
  * 新增通用的 `Gemini <新元素>` 识别兜底规则，降低后续新元素模型出现误判的概率；
  * 配额检测与桌面端插件 `agy-chat-metrics` 同步补全 `helium` 识别与 `1M` 上下文匹配。
* **侧边栏顶部滚动渐进式景深模糊**（[style.css](src/views/style.css) / [app.js](src/views/app.js)）：
  * 新增滚动感知的 `body::before` 景深遮罩（`backdrop-filter: blur(8px)` + 渐隐 `mask-image` + 主题色 `--vscode-sideBar-background`），顶部静止时保持清晰，下滑时内容柔和虚化淡入标题栏下方。
* **顶栏窄屏排版防折行优化**（[style.css](src/views/style.css)）：
  * 禁止标题与按钮文字硬拆成两行（`white-space: nowrap`）；窄屏侧边栏（`≤ 390px`）自动切为“标题一行 + 4 枚等比铺开操作按钮一行”，超窄屏（`≤ 260px`）自动切换纯图标模式。

---

## [1.5.4] - 2026-12-03

### 🐛 问题修复：去除跨端 Fork 导入会话的历史 Token 重复统计
* **自动剔除 CLI / 跨端 Fork 会话继承的前缀重复轮次**（[token_collector.py](src/token_collector.py) / [token_archive.js](src/token_archive.js)）：
  * 按来源端优先级（`antigravity-ide` < `antigravity` < `antigravity-cli`）与文件创建时间确定父子顺序，确保原始父会话优先计数；
  * 对每条 `gen_metadata` 子消息生成 SHA-256 指纹并在跨会话间去重，精准剥离 Fork 时完整复制来的历史轮次，只累计分叉之后各自新产生的新增 Token（同会话内部及非 Fork 删除会话不受任何影响）；
  * 在 `token_archive.js` 中对被去重的 Fork 会话自动覆盖刷新或清理假性冗余归档记录，自动修复本地历史统计、今日大盘与线上同步数值。

---

## [1.5.3] - 2026-12-03

### ✨ 功能优化：默认隐藏桌面端已归档会话（完整保留统计数据）
* **默认隐藏桌面端已归档会话（数量与桌面端对齐，零数据丢失）**（[token_collector.py](src/token_collector.py) / [token_archive.js](src/token_archive.js)）：
  * 从 `annotations/<uuid>.pbtxt` 解析 `archived:true` 状态（精准剔除标题字符串字面量），在活跃项目列表中自动隐藏桌面端已归档会话；若后续在桌面端取消归档，插件下次刷新自动恢复显示。
  * 已归档会话的 Token 仍全量计入项目总消耗、今日大盘、24 周热力图及线上同步汇总数据；选举当前活动会话时亦优先避开已归档项。

---

## [1.5.2] - 2026-12-03

### ✨ 功能优化：同步 Antigravity 桌面端 / CLI 真实会话名称
* **重构会话标题采集优先级以完全对齐桌面端**（[token_collector.py](src/token_collector.py)）：
  * 按 `annotations/<uuid>.pbtxt`（含八进制 UTF-8 Prototext 解码）> 同源 `conversation_summaries.db` `title` > `.db` 内历史 `step_type=23` > `preview` / `<USER_REQUEST>` 顺序提取标题。
  * 在桌面端通过 **Rename Conversation** 修改会话名称后，插件会在下次刷新自动覆盖存档并同步显示最新名称；同时修复 `agy-cli` 会话与新版桌面端会话大量显示为默认 `会话 #xxxxxx` 的问题（保留早期 `antigravity-ide` 的 `step_type=23` 兜底兼容）。

---

## [1.5.1] - 2026-11-25

### 🐛 问题修复：适配 Antigravity `2.35.x+` 语言服务发现机制
* **修复更新至 Antigravity `2.35.x` 后配额面板一直卡在「检测中... 正在连接语言服务」的问题**（[quota_detector.js](src/quota_detector.js)）：
  * 新版 `agy.exe --hub` 与 `language_server.exe` 不再通过进程命令行明文传入 `--csrf_token`，而是将运行中实例的 `pid`、`httpsPort`、`httpPort` 与 `csrfToken` 写入 `~/.gemini/antigravity/daemon/*.json`；
  * 新增 `isPidAlive`、`listRunningServerProcesses` 与 `readDaemonCandidates`，按存活 PID 读取 daemon 元数据并与当前工作区/宿主进程路径联合打分，直连 `httpsPort` / `httpPort` 获取实时配额，同时完整保留 `<= 2.34` 的命令行 `--csrf_token` + 端口扫描兼容路径。

---

## [1.5.0] - 2026-11-21

### ✨ 桌面端插件套件大版本扩展 (`agy-app-Plugins/`)
* **新增 `agy-zh-cn` 桌面端非入侵式中文汉化插件**（[agy-zh-cn/README.md](agy-app-Plugins/agy-zh-cn/README.md)）：
  * 通过 CDP Sidecar 实时汉化 Antigravity Desktop 设置面板（含 `General`、`Application`、`Appearance`、`Shortcuts`、`Notifications`、`Models`、`Browser` 等全部核心配置与配额/编排器文案）、左侧栏导航与顶部菜单栏，不修改官方 `app.asar`；
  * 自动隔离代码块、聊天消息与用户项目名称，设置页右上角内置 `中 / EN` 即时切换开关，关闭插件时基于 `WeakMap` 无损还原英文界面。
* **新增 `agy-model-picker` 周期表模型与推理强度选择器**（[agy-model-picker/README.md](agy-app-Plugins/agy-model-picker/README.md)）：
  * 在桌面端左键呼出 Gemini 4 元素周期表 + 自适应推理强度滑块，支持打开即自动刷新权威实时配额。
* **优化桌面端 Sidecar 稳定性与冷启动缓存**：
  * 避免僵尸 Sidecar 抢占 CDP 端口，新增 `localStorage` 与跨端口指标缓存，消除冷启动空白等待。

### 🎨 IDE 扩展界面与状态栏精简升级 (`1.4.10` ~ `1.5.0`)
* **全量图标矢量化**：将侧边栏 Webview（[index.html](src/views/index.html) / [app.js](src/views/app.js) / [style.css](src/views/style.css)）以及状态栏/QuickPick 弹窗（[extension.js](extension.js)）中的 Emoji 统一替换为内联 SVG 图标（`UI_ICONS`）与 VS Code 原生 `$(codicon)` 图标。
* **新增底部状态栏紧凑模式**（[package.json](package.json) / [extension.js](extension.js)）：
  * 新增配置项 `antigravityQuota.statusBarStyle`（默认 `compact` 精简展示，可选 `detailed`），大幅缩短底部状态栏占用宽度。
* **云端同步设备标识增强**（[token_archive.js](src/token_archive.js)）：
  * 导出同步载荷新增 `device_id: os.hostname()`，便于多设备汇总识别。

---

## [1.4.9] - 2026-11-19

### ✨ 新增功能与模型适配 (Features & Model Support)
* **全面支持 `Gemini 4 Neon` 与 `Orchestrator (Neon)` 新模型**（[quota_detector.js](src/quota_detector.js) / [token_collector.py](src/token_collector.py)）：
  * 将 `Gemini 4 Neon` 与 `Orchestrator (Neon)` 精准归入常规 **Gemini 额度池**（共享 5h + 周额度）并在「Gemini 额度池」模型列表中实时展示。
  * 在 `token_collector.py` 中新增 Protobuf 枚举映射（`MODEL_PLACEHOLDER_M532`~`M535`、`M537`）与 `neon` 归一化逻辑，确保会话与周期统计准确识别 `1M` 上下文规格。
* **新增 Antigravity 桌面端插件套件 (`agy-app-Plugins/`)**（[agy-app-Plugins/README.md](agy-app-Plugins/README.md)）：
  * 新增桌面端聊天框底栏内嵌插件 `agy-chat-metrics`：实时显示基于 `1M` 物理上限的上下文占用百分比（含 `512K`/`256K` 自动压缩阈值竖线标记与剩余提醒）及真实 Token 生成速度（`tok/s` / TTFT / 缓存命中率），自适应桌面端深浅主题，支持一键安装/卸载脚本（打包 `.vsix` 时已自动排除）。

---

## [1.4.8] - 2026-11-18

### ✨ 新增功能：Google AI Ultra 满血合并池与专属样式适配
* **完整支持 `Google AI Ultra` 账号配额池与模型展示**（[quota_detector.js](src/quota_detector.js) / [token_archive.js](src/token_archive.js) / [token_collector.py](src/token_collector.py) / [app.js](src/views/app.js) / [style.css](src/views/style.css)）：
  * 自动识别 Ultra 账号合并配额池模式（`Gemini 4 Carbon`、`Gemini 4 Argon`、`Gemini 4 Hydrogen`、`Orchestrator (Carbon)`、`Orchestrator (Argon)`、`Gemini 3.8 Flash` 共享主池 5h + 周额度），在「Gemini 额度池」卡片中完整列出全部可用模型，并在「本周期各模型消耗」中统一归入 `Gemini 池`。
  * 顶部账号栏新增 `Google AI Ultra` 专属紫金渐变徽标样式（`.tier-ultra`）。
  * 补全 `Gemini 4 Carbon`（`MODEL_PLACEHOLDER_M427` / `M437` / `M438`）及 `Orchestrator (Carbon)`（`MODEL_PLACEHOLDER_M667`）等最新 Protobuf 模型枚举映射。

### 🐛 问题修复：切换账号后头像不刷新的老问题
* **修复切换 Antigravity 账号后头像始终停留在旧账号缓存的问题**（[quota_detector.js](src/quota_detector.js) / [app.js](src/views/app.js)）：
  * 优先读取实时 `GetUserStatus` 接口返回的 `status.profilePictureUrl`（内置 base64 实时头像），替代原先排在首位且固定命中 `state.vscdb` 首条历史残留链接的扫描逻辑；同时为离线回退补充按当前邮箱邻近匹配与加载失败首字母兜底。

---

## [1.4.7] - 2026-11-16

### ✨ 新增功能：agy-cli 上下文压缩阈值调节卡片 (agy-cli Context Compaction Threshold)
* **在热力图下方新增 `agy-cli` 上下文压缩阈值三档滑块**（[cli_settings.js](src/cli_settings.js) / [index.html](src/views/index.html) / [app.js](src/views/app.js) / [style.css](src/views/style.css) / [extension.js](extension.js)）：
  * 支持一键拖动或点击切换 **`256K`（官方默认 · 1x） / `512K`（约 1.3x 额度消耗） / `900K`（约 1.8x 额度消耗）** 三档预设。
  * 直接读写 `~/.gemini/antigravity-cli/settings.json` 中的 `"contextWindow"` 字段并完整保留已有配置项；恢复默认 `256K` 时自动移除覆写字段。
  * 卡片内明确标注**仅对 `agy-cli` 生效**（IDE 端暂不受此项控制）以及调高阈值后对每轮额度消耗的影响，支持完整中英文切换与深浅主题适配。

### 🐛 问题修复：大项目 Token 采集 `maxBuffer` 溢出与本地时区对齐
* **修复高轮次工作区下 `今日 Token 消耗` 与 `本周期各模型消耗` 静默归零 / 丢失的问题**（[extension.js](extension.js) / [token_collector.py](src/token_collector.py)）：
  * 当会话轮次较多（例如单会话突破千轮）时，`token_collector.py` 原始 stdout 体积超过 Node.js `execFile` 默认 `1 MiB` `maxBuffer` 限制导致采集失败并静默回退旧存档。现已将 `maxBuffer` 提升至 `64 MiB`（`timeout` 提升至 `15s`），并增加错误警告日志。
  * 优化 [token_collector.py](src/token_collector.py)：在 `current_project` 与 `current_session` 副本中剔除重复的 `recent_model_usage` 与 `daily` 冗余数据并启用紧凑 JSON 输出，使大工作区采集输出体积大幅缩减约 42%。
* **修复跨午夜 UTC/本地日期偏差**（[token_archive.js](src/token_archive.js)）：
  * 将 `mergeScanWithArchive` 的默认 `targetDate` 从 UTC 日期（`toISOString().slice(0, 10)`）改为本地时区日期 `getLocalDateStr()`，与采集器保持一致，避免凌晨 0:00–8:00（UTC+8）统计错位。

---

## [1.4.5] - 2026-11-13

### ✨ 新增功能：本周期各模型消耗分析 (Weekly Cycle Consumption by Model)
* **新增「本周期各模型消耗」可视化大盘卡片**（[index.html](src/views/index.html) / [app.js](src/views/app.js) / [style.css](src/views/style.css)）：
  * 自动将同一模型的不同思考档位（`Low` / `Medium` / `High` / `XHigh`）去重合并为单一模型条目（如 `Gemini 4 Argon`、`Gemini 4 Hydrogen`、`Gemini 3.8 Flash`、`Claude Sonnet 5.5` 等），清晰展示本周期累计消耗、占条比例、新鲜输入 / 缓存 / 输出明细与轮次。
  * 支持**「总 Token / 非缓存 I/O」**一键切换口径，方便对照不同模型实际消耗的官方周额度占比。
  * 同步在**复制 Markdown 报告**（[extension.js](extension.js)）中附加当前周期各模型消耗明细，支持完整中英文界面与深浅主题。
* **逐轮（Turn-level）精准模型归因与三池独立重置窗口对齐**（[token_collector.py](src/token_collector.py) / [token_archive.js](src/token_archive.js)）：
  * 从会话数据库 `gen_metadata` 单轮记录提取当轮真实模型及精确秒级时间戳，即使同一会话内中途切换模型也能精准拆分统计，并将近 15 天按模型时间线同步持久化至 `token_history_archive.json`。
  * 严格按 Gemini 常规池、Gemini 4 Argon 独立池、Claude & GPT 池各自官方 `weekly.reset_time` 往前推 7 天计算活跃周周期（离线时自动回退近 7 天估算）。

---

## [1.4.4] - 2026-11-13

### 🚀 新增模型适配与精准归因修复 (New Models & Attribution Fixes)
* **全面支持 `Gemini 4 Hydrogen` 与 `Orchestrator (Argon)` 新模型**：
  * 精准区分模型配额归属：`Gemini 4 Hydrogen`（Low/Medium/High/XHigh）归入常规 **Gemini 额度池**（消耗 5h + 周额度）并在卡片提示中动态展示；`Orchestrator (Argon)` 归入 **Gemini 4 Argon 独立周额度池**，彻底避免将 `Gemini 4 Hydrogen` 误判为独立周额度池。
  * 在 `token_collector.py` 中新增 Protobuf 枚举占位符映射表（`MODEL_PLACEHOLDER_M525`~`M528`、`M668`~`M669`、`M417`~`M419`、`M670`、`M400`~`M405`、`M318`~`M320` 等）及最新模型名称归一化逻辑。
* **修复会话活跃模型被辅助模型覆盖的问题 (`extract_session_model`)**：
  * 优先读取会话数据库 `gen_metadata` 中的单轮轻量记录（`<50KB`），避免直接命中 `executor_metadata` 或全量状态包开头的内部辅助模型（如 `gemini-3.8-flash-low`、`gemini-3.5-flash-lite`），确保历史会话列表准确显示 `Gemini 4 Hydrogen`、`Orchestrator (Argon)`、`Gemini 4 Argon` 等实际使用的模型与 `1M` 上下文规格。

---

## [1.4.3] - 2026-11-12

### 🚀 架构优化与前瞻支持 (Improvements & Upcoming Support)
* **前瞻适配 Gemini 4 Carbon 超大模型与 Token 统计归类 (Gemini 4 Carbon Support)**：
  * 在底层 Token 统计分析器（`token_collector.py`）中新增对 `Gemini 4 Carbon` 的识别匹配与 1M 全模态超长上下文（256k 超大输出）规格解析，确保后续 Ultra 会话的 Token 统计精准入账。
  * 优化配额检测器对 Gemini 4 系列（Argon / Carbon）的活跃模型提取权重，过滤置灰模型（`tagTitle: Unavailable`），确保 Pro 用户稳定锁定当前可用 `Gemini 4 Argon` 独立周额度。
  * 界面与状态栏动态适配：支持大盘卡片、悬浮提示及详情项自适应显示当前活跃的 Gemini 4 具体模型（Argon / Carbon）及对应额度。

---

## [1.4.2] - 2026-10-28

### 🚀 架构适配与重大优化 (Architecture & Fixed)
* **全面适配 Antigravity 最新编辑器架构与统一 Hub 语言服务 (Support New `agy.exe --hub` Backend)**：
  * 深度适配 Google Antigravity IDE 官方最新更新（内置扩展由 `antigravity` 升级为 `agy`，底层语言服务由旧版 `language_server_windows_x64.exe` 升级为统一的 `agy.exe --hub` 进程架构）。
  * 彻底解决在不开启桌面端应用时插件常驻显示“检测中... 正在连接语言服务”的识别盲区。
  * 新增 `--hub-port` 极速探测通道，直接建立 RPC 通信，无需等待端口全面扫描即可毫秒级连接语言服务。
  * 引入工作区目录（`workspaceDir` / `--add-dir`）亲和度匹配，确保多窗口多工程下精准对接当前工程的专属 Hub 实例。

---

## [1.4.1] - 2026-10-23

### 🐛 缺陷修复 (Fixed)
* **编辑器多账号切换绑定修复 (Host IDE Process Affinity)**：
  * 修复了当系统后台同时运行 Antigravity 独立桌面端与 IDE 时，插件优先劫持桌面端进程导致 IDE 内切换账号（如切换为免费活动 Pro 或其他账号）后插件账号始终无法同步刷新的严重缺陷。
  * 引入 `vscode.env.appRoot` 宿主路径亲和度算法：插件启动与刷新时严格优先精准绑定当前运行的编辑器实例自身语言服务，杜绝跨应用账号串位与死锁。

---

## [1.4.0] - 2026-10-23

### ✨ 重大新增 (Features)
* **Gemini 4 Argon 独立周配额池支持 (Gemini 4 Argon Support)**：
  * 完美适配 Antigravity 最新桌面端及服务端的 `Gemini 4 Argon` 架构。
  * 独立周配额健康度监测：提取 `gemini-argon-wtu-weekly` 配额桶，在大盘中动态渲染专属靛青渐变卡片、周额度进度条与独立重置倒计时。
  * 修复了以往任意包含 `gemini` 名称的分组会意外互相覆盖配额的逻辑缺陷。
* **Google AI Pro 会员权限智能判定 (Pro Tier Identification)**：
  * 精准区分活动领取版 Pro（无 3P/Claude 权限）与付费版 Pro（拥有完整 Claude 权限）。
  * 针对活动版 Pro 用户，卡片友好展示 `未开通 3P 权限 (活动版 Pro 专享 Gemini)` 提示与弱化虚线面板，状态栏与悬浮窗同步显示专享标识，避免误报为 0% 或故障。
* **Claude 5.5 全面升级与动态模型规格 (Claude 5.5 & 1M Context)**：
  * 彻底移除旧版写死的 `Claude Opus 4.6` 与 `Claude Sonnet 4.6` 硬编码。
  * 全面升级支持 `Claude Opus 5.5` 与 `Claude Sonnet 5.5`，原生上下文上限直接匹配官方最新规格 **`1,000,000 (1M)`**。
  * 实时从 Antigravity 官方 LanguageServer 动态检索可用模型配置列表与各模型推荐用量。

---

## [1.3.1] - 2026-10-15

### ✨ 优化与多平台协同 (Enhancements & Multi-Platform)
* **固化数据来源平台标识 (`source: "gemini"`)**：
  * 同步 Payload 中固定声明 `source: "gemini"`，不可篡改，明确标识反重力 IDE / Gemini 渠道。
  * 完美适配服务端的多平台 Token 聚合大盘，支持与 Cursor、Claude 等平台独立区分与一键全局汇总。
* **配置向导与验证机制强化**：
  * 引入保存前服务端握手鉴权校验，输入错误密钥时当场拦截报错，避免假保存。
  * 移除密码框歧义遮罩并新增单项管理菜单（支持单独测通、修改密钥、修改地址）。

---

## [1.3.0] - 2026-10-15

### ✨ 重大新增 (Features)
* **远程云端/服务器自动同步 (Remote Token Stats Synchronization)**：
  * 新增 `src/sync_client.js` 同步引擎，支持将本地持久化热力图与统计快照实时推送到自建 NestJS/HTTP 后端服务器。
  * 完美适配后端鉴权保护，自动发送 `x-sync-secret` 与 `Authorization: Bearer` 双鉴权请求头。
  * 支持 3 种数据隐私模式：完整模式 (`full`，含项目明细)、脱敏模式 (`anonymized`，项目名自动匿名化)、纯热力图模式 (`public`，仅保留天级图表数据)。
  * 支持后台定时自动同步（可配置周期，默认 10 分钟）与静默后台容错。
* **交互式配置向导与快捷入口 (Interactive Config Wizard & UI Actions)**：
  * 新增快捷命令 `antigravity-quota.configSync`，分步引导输入服务端接口地址、密钥并选择模式，保存后可一键测试连接。
  * 侧边栏大盘顶部新增 **`☁️ 同步`** 快捷按钮（未配置时自动引导向导，已配置后一键立即推送）。
  * 底部状态栏菜单新增「立即同步 Token 数据」与「配置云端同步 (接口地址与密钥)」。
  * 完善 VS Code 全局设置项 `antigravityQuota.sync.*`，密钥与接口严格保存在本地全局用户配置，避免意外提交到代码仓库。

---

## [1.2.0] - 2026-10-14

### ✨ 重大新增 (Features)
* **本地永久持久化归档引擎 (Persistent Token Archive Engine)**：
  * 新增 `src/token_archive.js`，基于增量快照合并算法，在 VS Code 全局持久化存储区自动归档每日时间序列与全量会话数据。
  * **热力图与总消耗永久防丢**：即使本地对话 SQLite 数据库被删除或项目被清理，历史 GitHub 24 周贡献热力图、连续打卡天数与历史累计 Token 总数绝对不丢失，实现只增不减。
  * **快捷归档查看**：状态栏与 QuickPick 菜单新增「查看本地持久化归档 (token_history_archive.json)」选项，随时在编辑器内一键查验归档数据。
  * **本地项目列表清爽模式**：本地会话已完全清理的项目自动从侧边栏列表中隐藏，界面专注活跃工程，底层数据完整归档备用。
  * **预留云端同步导出接口**：内置 `exportDataForSync`，支持对外脱敏与数据导出，为后续网页大盘展示奠定基础。

---

## [1.1.1] - 2026-09-17

### 🐛 修复 (Fixed)
* **刷新提示未定义缺陷**：修复点击刷新按钮及账号卡片触发手动刷新时，底部 Toast 提示条显示为 `undefined` 的多语言字段缺失缺陷。

### ✨ 文档与社区 (Docs & Community)
* **支持与赞助模块**：在中英文说明手册（`README.md` 与 `README_EN.md`）中引入微信专属赞赏码，方便用户请作者喝杯咖啡 ☕。

---

## [1.1.0] - 2026-09-14

### ✨ 新增与优化 (Enhancements)
* **跨平台原生头像检测 (Cross-platform Native Google Avatar Detection)**：
  * 增强用户头像路径探测算法，全面适配 Windows、macOS 与 Linux 系统下 Antigravity IDE 本地配置提取。
* **CI/CD 自动化多端同步发布 (Automated Multi-Platform Release Pipeline)**：
  * 新增 GitHub Actions 工作流，通过打 Tag 一键自动构建、生成 GitHub Release、同步上架至微软 VS Code Marketplace 及 Eclipse Open VSX Registry。

---

## [1.0.18] - 2026-09-11

### ✨ 新增特性 (Added)
* **用户头像原生显示 (Native Google Avatar Display)**：
  * 自动从 Antigravity IDE 本地配置中无缝识别当前登录用户的 Google 原生高清头像。
  * 顶部个人信息卡片告别原本的首字母圆圈，直接展示个性化头像，无网络授权请求，零隐私泄露。

---

## [1.0.17] - 2026-09-11

### ✨ 新增特性 (Added)
* **历史项目与会话本地清理 (Session & Project Cleaner)**：
  * **单会话精准删除**：展开历史项目后，点击会话条目右侧 🗑️ 图标，弹出模态确认框后彻底清理该会话的本地 SQLite 数据库及 `brain` 缓存，IDE 历史下拉菜单与插件面板同步移除。
  * **整项目批量清空**：历史项目卡片右侧提供 🗑️ 图标，一键清空该项目下的所有历史会话并从统计中移除。
  * **多重安全防护**：源码绝对隔离（绝不触碰真实代码文件）；当前正在对话的活跃会话自动拦截防护。
  * **磁盘空间释放通知**：删除成功后实时反馈释放的磁盘空间大小。

### 🐛 修复 (Fixed)
* **今日 Token 统计大盘与热力图归属错误**：修复了在长会话中因 `gen_metadata` 序列号与 `steps` 序列号不一致导致今日产生的所有 Token 被误映射回历史日期的缺陷，精准通过 `last_step_index` 绑定真实时间戳。

---

## [1.0.16] - 2026-09-08

### 🏗️ 重大架构重构 (Architectural Refactoring)
* **Webview 纯前端代码全面解耦**：
  * 将原本混杂在 `src/webview_ui.js` 巨型模板字面量中的 2000 多行代码，彻底解耦为标准的现代 Web 工程三层架构：
    * `src/views/index.html`：纯语义化 HTML5 页面骨架；
    * `src/views/style.css`：独立 CSS 样式表，包含完整的自适应明暗双主题；
    * `src/views/app.js`：纯前端数据渲染、交互逻辑与 I18N 国际化。
  * `src/webview_ui.js` 精简至 60 行，转变为规范化的资源加载器，使用 `webview.asWebviewUri` 注入静态资源并动态生成 32 位 Nonce 与 CSP 安全头部。
* **独立浏览器调试支持**：`src/views/index.html` 现在支持直接双击在 Chrome / Edge 打开预览并按 F12 调试样式。

---

## [1.0.15] - 2026-09-08

### 🐛 修复 (Fixed)
* **热力图格子隐形问题**：统一并修复了 `.heat-lvl-0` 至 `.heat-lvl-4` 的明暗主题样式声明，消除了浅色主题下仅今天方块可见、其余方块透明隐形的缺陷。
* **月份重叠冲突**：优化 24 周跨度动态月份计算算法，修复第 0 列月末残留导致的“MarApr”文字重叠，增加 $\ge 3$ 列防碰撞安全间隔保护。
* **星期坐标轴滚动丢失**：重构热力图为 `Flex Wrapper` 架构，左侧 `Mon / Wed / Fri` 标签固定常驻（Pinned），右侧网格横向滚动时左侧标签不再被移出视图。

---

## [1.0.14] - 2026-09-08

### 🐛 修复 (Hotfix)
* **模板字面量英文引号转义**：修复了英文词典中含所有格单引号在嵌入时引发的 `SyntaxError`，确保 Webview 初始化和数据更新 100% 顺畅。

---

## [1.0.13] - 2026-09-08

### 🌐 新增特性 (Added)
* **全链路中英文双语无缝切换**：
  * 顶部导航栏新增 `🌐 EN` / `🌐 中文` 一键切换按钮；
  * 智能单位本地化：中文环境采用 **万 / 亿** 计量，英文环境无缝切换为国际通用的 **K / M / B** 计量；
  * 全局状态联动：状态栏文本、鼠标悬停 Markdown 浮窗表格与侧边栏大盘 100% 保持语言同步。
* **双语官方使用文档**：新增完整的英文版使用手册 `README_EN.md`。

---

## [1.0.12] - 2026-09-08

### ⚡ 新增特性 (Added)
* **上下文窗口使用率监控 (Context Window Gauge)**：
  * 新增当前会话上下文占用与上限的实时容量指示条（如 `3.09万 / 1M · 2.9%`）；
  * 精准感知模型上下文超限风险，避免上下文截断与压缩失真。

---

## [1.0.10] - [1.0.11] - 2026-09-07

### 📊 新增特性 (Added)
* **24 周 GitHub 活跃贡献热力图**：
  * 实现 24 周（168天）高密度翡翠绿强度渐变贡献图；
  * 鼠标悬停即时查看单日消耗明细与交互轮次；
  * 统计连续编码活跃天数（Streaks）、历史单日消耗峰值（Peak Day）与编码一致性百分比。

---

## [1.0.6] - [1.0.9] - 2026-09-06

### ✨ 新增特性 (Added)
* **双模型额度池深度整合**：合并细碎模型展示为官方标准的 **Gemini 额度池 (1M 上下文)** 与 **Claude & GPT 额度池**。
* **5 小时滚动限流监控**：实时展示 5 小时重置倒计时与剩余百分比，三色健康指示灯（🟢 🟡 🔴）。
* **历史项目与会话折叠下钻**：支持查看不同项目工作区的消耗排行，并可展开查看会话粒度的 Token 明细。

---

## [1.0.0] - [1.0.5] - 2026-09-05

### 🚀 初始版本发布 (Initial Release)
* 实现 Antigravity 官方 Language Server 自动进程探测与 Connect-RPC 认证查询；
* 实现本地 SQLite 数据库只读模式分析，提取输入、缓存、输出与思考 Token；
* 底部状态栏极简集成与快捷操作菜单。
