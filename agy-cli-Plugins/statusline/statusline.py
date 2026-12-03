#!/usr/bin/env python3
"""Antigravity CLI (`agy`) custom statusLine script.

Reads live session JSON piped to stdin by `agy` and prints a responsive,
ANSI-colored status bar to stdout with zero third-party dependencies.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

# ─── ANSI Palette (Standard 16 colors, safe across terminals & themes) ────────
RESET = "\033[0m"
BOLD = "\033[1m"
ITALIC = "\033[3m"

FG_RED = "\033[31m"
FG_WHITE = "\033[37m"
FG_GRAY = "\033[90m"
FG_BRIGHT_RED = "\033[91m"
FG_BRIGHT_GREEN = "\033[92m"
FG_BRIGHT_YELLOW = "\033[93m"
FG_BRIGHT_BLUE = "\033[94m"
FG_BRIGHT_MAGENTA = "\033[95m"
FG_BRIGHT_CYAN = "\033[96m"
FG_BRIGHT_WHITE = "\033[97m"

NUM_COLOR = f"{FG_BRIGHT_WHITE}{BOLD}"
ANSI_RE = re.compile(r"\033\[[0-9;]*m")

# Map `agent_state` values to (ansi_color, icon, label) cleanly instead of long if/elif chains.
STATE_STYLES: dict[str, tuple[str, str, str]] = {
    "idle": (FG_BRIGHT_GREEN, "●", "READY"),
    "thinking": (FG_BRIGHT_YELLOW, "◆", "THINKING"),
    "working": (FG_BRIGHT_CYAN, "⚙", "WORKING"),
    "tool_use": (FG_BRIGHT_MAGENTA, "▶", "TOOL"),
    "reviewing": (FG_BRIGHT_YELLOW, "◈", "REVIEW"),
    "authenticating": (FG_BRIGHT_YELLOW, "◌", "AUTH"),
    "initializing": (FG_GRAY, "◌", "INIT"),
    "error": (FG_BRIGHT_RED, "✖", "ERROR"),
}


def ensure_utf8_stdio() -> None:
    """Force UTF-8 on Windows pipes so Unicode symbols never raise encoding errors."""
    for stream in (sys.stdin, sys.stdout):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


def read_payload() -> dict:
    """Read and parse the JSON object piped on stdin, returning {} on invalid input."""
    raw = sys.stdin.read().strip()
    if not raw:
        return {}
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, dict) else {}
    except json.JSONDecodeError:
        return {}


def visible_len(text: str) -> int:
    """Return display length excluding ANSI escape codes."""
    return len(ANSI_RE.sub("", text))


def format_tokens(count: int | float | None) -> str:
    """Format token counts concisely (e.g. 88244 -> '88.2k', 1048576 -> '1.0M')."""
    value = float(count or 0)
    if value >= 1_000_000:
        return f"{value / 1_000_000:.1f}M"
    if value >= 1_000:
        return f"{value / 1_000:.1f}k"
    return str(int(value))


def format_duration(seconds: int | float | None) -> str:
    """Format reset countdown seconds into compact units like '6d11h' or '45m'."""
    total = int(seconds or 0)
    if total <= 0:
        return ""
    days, rem = divmod(total, 86400)
    hours, rem = divmod(rem, 3600)
    mins = rem // 60
    if days > 0:
        return f"{days}d{hours}h"
    if hours > 0:
        return f"{hours}h{mins}m"
    return f"{max(1, mins)}m"


def read_git_branch(start_dir: str) -> str:
    """Read current Git branch directly from .git/HEAD without spawning a git subprocess."""
    if not start_dir:
        return ""
    try:
        current = Path(start_dir).resolve()
        for parent in (current, *current.parents):
            head_file = parent / ".git" / "HEAD"
            if head_file.is_file():
                content = head_file.read_text(encoding="utf-8", errors="ignore").strip()
                if content.startswith("ref: refs/heads/"):
                    return content.removeprefix("ref: refs/heads/")
                return content[:7] if content else ""
            if len(parent.parts) <= 1:
                break
    except OSError:
        return ""
    return ""


def build_context_bar(used_pct: float, length: int = 12) -> str:
    """Build a compact Unicode progress bar with smooth partial fill on the active cell."""
    pct = max(0.0, min(100.0, float(used_pct or 0.0)))
    scaled = pct * length / 100.0
    filled = int(scaled)
    remainder = (scaled - filled) * 100.0

    if pct >= 90:
        bar_color = FG_BRIGHT_RED
    elif pct >= 60:
        bar_color = FG_BRIGHT_YELLOW
    else:
        bar_color = FG_BRIGHT_WHITE

    cells: list[str] = []
    for idx in range(length):
        if idx < filled:
            cells.append("█")
        elif idx == filled:
            if remainder >= 75:
                cells.append("▓")
            elif remainder >= 50:
                cells.append("▒")
            elif remainder >= 25:
                cells.append("░")
            else:
                cells.append("·")
        else:
            cells.append("·")

    return f"{bar_color}{''.join(cells)}{RESET}"


def format_state(state_raw: str) -> str:
    """Format agent lifecycle state badge."""
    key = (state_raw or "idle").lower()
    color, icon, fallback_label = STATE_STYLES.get(key, (FG_WHITE, "⏳", key.upper()))
    return f"{color}{BOLD}{icon} {fallback_label}{RESET}"


def format_model(data: dict) -> str:
    """Format active model display name and reasoning effort if present."""
    model = data.get("model") or {}
    name = model.get("display_name") or model.get("id") or ""
    if not name:
        return ""
    effort = model.get("effort")
    if effort and f"({effort})" not in name.lower():
        return f"{FG_BRIGHT_MAGENTA}{ITALIC}{name}{RESET} {FG_GRAY}[{effort}]{RESET}"
    return f"{FG_BRIGHT_MAGENTA}{ITALIC}{name}{RESET}"


def format_vcs(data: dict) -> str:
    """Format Git/VCS branch name and dirty flag."""
    vcs = data.get("vcs") or {}
    branch = vcs.get("branch") or ""
    if not branch and vcs.get("type") == "git":
        workspace = data.get("workspace") or {}
        branch = read_git_branch(workspace.get("current_dir") or data.get("cwd") or "")
    if not branch:
        return ""
    if vcs.get("dirty"):
        return f"{FG_BRIGHT_RED}{branch}{FG_BRIGHT_YELLOW}*{RESET}"
    return f"{FG_BRIGHT_BLUE}{branch}{RESET}"


def pct_color(pct: float) -> str:
    """Choose green/yellow/red ANSI color based on remaining quota percentage."""
    if pct <= 15:
        return FG_BRIGHT_RED
    if pct <= 40:
        return FG_BRIGHT_YELLOW
    return FG_BRIGHT_GREEN


def detect_quota_target(data: dict) -> tuple[tuple[str, ...], str]:
    """Infer quota bucket prefixes and short display label from the active model."""
    model = data.get("model") or {}
    model_text = f"{model.get('id') or ''} {model.get('display_name') or ''}".lower()
    if any(k in model_text for k in ("claude", "sonnet", "opus", "haiku")):
        return ("3p-", "claude"), "Claude"
    if any(k in model_text for k in ("gpt", "openai", "o1", "o3", "o4")):
        return ("3p-", "gpt", "openai"), "GPT"
    if any(k in model_text for k in ("gemini", "orchestrator")):
        return ("gemini-",), "Gemini"
    return (), "quota"


def format_quota(data: dict) -> str:
    """Format active quota buckets matching the current model (e.g. Gemini vs Claude 3P)."""
    quota = data.get("quota")
    if not isinstance(quota, dict) or not quota:
        return ""

    prefixes, label = detect_quota_target(data)
    active: list[tuple[str, float, str]] = []
    for bucket_id, info in quota.items():
        if not isinstance(info, dict) or info.get("disabled"):
            continue
        frac = info.get("remaining_fraction")
        if not isinstance(frac, (int, float)):
            continue
        pct = max(0.0, min(100.0, float(frac) * 100.0))
        reset_str = format_duration(info.get("reset_in_seconds"))
        active.append((str(bucket_id).lower(), pct, reset_str))

    if not active:
        return ""

    matched = [item for item in active if prefixes and item[0].startswith(prefixes)]
    if not matched:
        # Fallback if payload uses unexpected bucket names or no model is selected yet.
        matched = sorted(active, key=lambda item: item[1])[:1]
        if prefixes:
            label = "quota"

    # Show 5h limit before weekly limit for intuitive reading.
    matched.sort(key=lambda item: (0 if "5h" in item[0] else 1, item[0]))
    min_pct = min(item[1] for item in matched)
    countdown_shown = False
    segments: list[str] = []

    for bucket_id, pct, reset_str in matched:
        win = "5h" if "5h" in bucket_id else ("wk" if "week" in bucket_id else bucket_id.split("-")[-1])
        color = pct_color(pct)
        timer = ""
        if reset_str and pct < 99.9 and not countdown_shown and (len(matched) == 1 or pct == min_pct):
            timer = f"{FG_GRAY}({reset_str}){RESET}"
            countdown_shown = True
        segments.append(f"{FG_GRAY}{win}:{color}{BOLD}{pct:.0f}%{RESET}{timer}")

    return f"{FG_GRAY}{label} {' '.join(segments)}"


def format_subagents(data: dict) -> str:
    """Format running / total subagent count when subagents exist or stay concise."""
    subs = data.get("subagents")
    if not isinstance(subs, list):
        return f"{FG_GRAY}subagents {NUM_COLOR}0{RESET}"
    running = sum(1 for item in subs if isinstance(item, dict) and item.get("status") == "running")
    total = len(subs)
    if running > 0:
        return f"{FG_GRAY}subagents {FG_BRIGHT_CYAN}{BOLD}{running}{FG_GRAY}/{total}{RESET}"
    return f"{FG_GRAY}subagents {NUM_COLOR}{total}{RESET}"


def render_statusline(data: dict) -> str:
    """Assemble adaptive ANSI status line output fitted to terminal width."""
    cols = int(data.get("terminal_width") or 80)
    sep = f"{FG_GRAY} ╱ {RESET}"
    dot = f"{FG_GRAY} · {RESET}"

    # Top / primary segments
    header_parts = [format_state(data.get("agent_state", "idle"))]
    model_str = format_model(data)
    if model_str:
        header_parts.append(model_str)
    vcs_str = format_vcs(data)
    if vcs_str:
        header_parts.append(vcs_str)
    cycle_mode = data.get("cycle_mode") or ""
    if cycle_mode:
        header_parts.append(f"{FG_BRIGHT_CYAN}{cycle_mode}{RESET}")
    line1 = sep.join(header_parts)

    # Bottom / metrics segments
    ctx = data.get("context_window") or {}
    used_pct = float(ctx.get("used_percentage") or 0.0)
    bar = build_context_bar(used_pct, length=12 if cols >= 80 else 8)
    ctx_str = f"{FG_GRAY}ctx {bar} {NUM_COLOR}{used_pct:.1f}%{RESET}"

    in_tok = ctx.get("total_input_tokens") or 0
    out_tok = ctx.get("total_output_tokens") or 0
    tok_str = (
        f"{FG_GRAY}tok {NUM_COLOR}{format_tokens(in_tok)}{FG_GRAY}/{NUM_COLOR}{format_tokens(out_tok)}{RESET}"
        if (in_tok or out_tok)
        else ""
    )

    quota_str = format_quota(data)
    cost = data.get("cost") or {}
    total_usd = float(cost.get("total_usd") or 0.0)
    cost_str = ""
    if total_usd > 0:
        prefix = "~$" if cost.get("estimated") else "$"
        cost_str = f"{FG_GRAY}{prefix}{NUM_COLOR}{total_usd:.2f}{RESET}"

    artifacts = int(data.get("artifact_count") or 0)
    tasks = int(data.get("task_count") or 0)
    sandbox_on = bool((data.get("sandbox") or {}).get("enabled"))
    sb_str = f"{FG_GRAY}sandbox {FG_BRIGHT_GREEN}{BOLD}ON{RESET}" if sandbox_on else f"{FG_GRAY}sandbox off{RESET}"

    metric_parts = [ctx_str]
    for optional in (tok_str, quota_str, cost_str):
        if optional:
            metric_parts.append(optional)
    if cols >= 90:
        metric_parts.extend([
            f"{FG_GRAY}art {NUM_COLOR}{artifacts}{RESET}",
            format_subagents(data),
            f"{FG_GRAY}tasks {NUM_COLOR}{tasks}{RESET}",
            sb_str,
        ])
    elif cols >= 65:
        metric_parts.append(f"{FG_GRAY}tasks {NUM_COLOR}{tasks}{RESET}")

    line2 = dot.join(metric_parts)

    # Use a single line only when it comfortably fits without terminal wrapping.
    single_line = f"{line1}{FG_GRAY}  │  {RESET}{line2}"
    if cols >= 120 and visible_len(single_line) <= cols - 2:
        return single_line
    if cols >= 75:
        return f"{FG_GRAY}╭─{RESET} {line1}\n{FG_GRAY}╰─{RESET} {line2}"
    return f"{line1}\n{line2}"


def main() -> None:
    """Entry point: parse stdin JSON and print formatted status line."""
    ensure_utf8_stdio()
    payload = read_payload()
    print(render_statusline(payload))


if __name__ == "__main__":
    main()
