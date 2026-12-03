# Antigravity CLI 插件与状态栏 (`agy-cli-Plugins`)

本目录存放适配 **Antigravity CLI (`agy`)** 的自定义扩展与状态栏脚本（打包桌面 IDE 扩展 `.vsix` 时会通过 `.vscodeignore` 自动忽略）。

---

## ✨ 当前内容：`statusline`（Python 零依赖版状态栏）

针对 Windows 上官方示例脚本 `statusline.sh` 缺少 `jq` 导致全部显示 `0.0%` / `READY` 的问题，改用纯 Python 标准库重写：

- **零外部依赖**：只用系统 Python 3，无需安装 `jq`，也不必每次起 `Git Bash`。
- **常驻内存 `0 MB`**：`statusLine` 是短生命周期脚本，刷新时跑完即退（实测约 `67ms` / `13MB` 瞬时峰值）。
- **字段完整**：展示 Agent 状态、模型名 + 推理强度（`effort`）、Git 分支、运行模式（`cycle_mode`）、上下文进度条 + 百分比、累计 Token（`in/out`）、**跟随当前模型切换的配额池（`Gemini` 显示 `5h/wk`，`Claude` / `GPT` 自动切换显示 `3p` 配额与重置倒计时）**、估算费用（`cost`）、产物/子 Agent/任务数及沙箱状态。
- **防换行溢出**：根据 `terminal_width` 自动切换宽屏单行 / 中屏双行框 / 窄屏紧凑模式，避免终端自动换行破坏布局。

---

## 🚀 安装与卸载

在 PowerShell 中进入本目录执行：

```powershell
cd agy-cli-Plugins

# 安装 statusline.py 到 ~/.gemini/antigravity-cli/ 并自动在 settings.json 启用
.\install.ps1

# 卸载并切回 CLI 内置默认状态栏
.\uninstall.ps1
```

---

## 📘 Python 学习速查（对比 JS / TS）

如果你平时写 JS / TS，可以对照 [`statusline/statusline.py`](statusline/statusline.py) 快速上手 Python：

| 你熟悉的 JS / TS | Python 写法（`statusline.py` 里都能找到） | 说明 |
| :--- | :--- | :--- |
| `{ ... }` 代码块 + `;` | **缩进（4 空格）** + 冒号 `:` | 没有花括号和分号 |
| `` `ctx ${pct.toFixed(1)}%` `` | `f"ctx {used_pct:.1f}%"` | `f-string` 格式化模板字符串 |
| `JSON.parse(raw)` | `json.loads(raw)` | 内置 `import json`，零依赖 |
| `data?.model?.effort ?? ""` | `(data.get("model") or {}).get("effort", "")` | 字典 `.get(key, 默认值)` 不会报属性不存在 |
| `switch (state) { case ... }` | `STATE_STYLES.get(key, 默认元组)` | 用字典 `dict` 做映射表更简洁 |
| `arr.filter(...).length` | `sum(1 for item in subs if ...)` | 列表/生成器推导式 |
| `fs.existsSync` / `path.join` | `Path(start_dir) / ".git" / "HEAD"` | `pathlib.Path` 用 `/` 拼路径，跨平台通用 |
| `export function` / 模块入口 | `if __name__ == "__main__": main()` | 直接运行脚本时才执行 `main()` |
