#!/usr/bin/env python3
"""
Antigravity Quota & Token Monitor - Lightweight Token Collector
Extracts exact token metrics directly from Antigravity's internal SQLite databases.
"""

import os
import sys
import glob
import hashlib
import json
import sqlite3
import struct
import urllib.parse
import re
from pathlib import Path
from datetime import datetime
from collections import defaultdict
from contextlib import closing

GEMINI_HOME = os.path.join(os.path.expanduser("~"), ".gemini")

DATA_SOURCES = [
    os.path.join(GEMINI_HOME, "antigravity-ide", "conversations"),
    os.path.join(GEMINI_HOME, "antigravity", "conversations"),
    os.path.join(GEMINI_HOME, "antigravity-cli", "conversations"),
]

def parse_proto(data):
    """Fast protobuf wire format parser"""
    pos = 0
    fields = {}
    length_data = len(data)
    while pos < length_data:
        try:
            key = 0
            shift = 0
            while True:
                if pos >= length_data or shift > 64:
                    return fields
                b = data[pos]
                pos += 1
                key |= (b & 0x7F) << shift
                shift += 7
                if not (b & 0x80):
                    break
            field_num = key >> 3
            wire_type = key & 0x7
            if wire_type == 0:  # Varint
                val = 0
                shift = 0
                while True:
                    if pos >= length_data or shift > 64:
                        return fields
                    b = data[pos]
                    pos += 1
                    val |= (b & 0x7F) << shift
                    shift += 7
                    if not (b & 0x80):
                        break
                fields.setdefault(field_num, []).append(('varint', val))
            elif wire_type == 1:  # fixed64
                if pos + 8 > length_data:
                    break
                val = struct.unpack('<Q', data[pos:pos+8])[0]
                pos += 8
                fields.setdefault(field_num, []).append(('fixed64', val))
            elif wire_type == 2:  # bytes / sub-message
                length = 0
                shift = 0
                while True:
                    if pos >= length_data or shift > 64:
                        return fields
                    b = data[pos]
                    pos += 1
                    length |= (b & 0x7F) << shift
                    shift += 7
                    if not (b & 0x80):
                        break
                if length < 0 or pos + length > length_data:
                    break
                payload = data[pos:pos+length]
                pos += length
                fields.setdefault(field_num, []).append(('bytes', payload))
            elif wire_type == 5:  # fixed32
                if pos + 4 > length_data:
                    break
                val = struct.unpack('<I', data[pos:pos+4])[0]
                pos += 4
                fields.setdefault(field_num, []).append(('fixed32', val))
            else:
                break
        except Exception:
            break
    return fields

def open_readonly_db(db_path):
    """Opens an SQLite database in safe read-only WAL mode"""
    db_uri = Path(os.path.abspath(db_path)).as_uri()
    uri = f"{db_uri}?mode=ro"
    try:
        con = sqlite3.connect(uri, uri=True, timeout=3.0)
        con.execute("PRAGMA busy_timeout = 2000;")
        con.execute("PRAGMA query_only = ON;")
        return con
    except sqlite3.OperationalError:
        imm_uri = f"{db_uri}?mode=ro&immutable=1"
        return sqlite3.connect(imm_uri, uri=True, timeout=2.0)

def _unescape_pbtxt_string(raw_inner):
    """Decodes protobuf text-format string escapes (including UTF-8 octal bytes)."""
    if not raw_inner:
        return ''
    out = bytearray()
    i = 0
    n = len(raw_inner)
    while i < n:
        ch = raw_inner[i]
        if ch != '\\' or i + 1 >= n:
            out.extend(ch.encode('utf-8'))
            i += 1
            continue
        nxt = raw_inner[i + 1]
        if '0' <= nxt <= '7':
            oct_digits = nxt
            j = i + 2
            while j < n and len(oct_digits) < 3 and '0' <= raw_inner[j] <= '7':
                oct_digits += raw_inner[j]
                j += 1
            out.append(int(oct_digits, 8))
            i = j
        elif nxt == 'x' and i + 3 < n:
            hex_pair = raw_inner[i + 2:i + 4]
            try:
                out.append(int(hex_pair, 16))
                i += 4
            except ValueError:
                out.extend(nxt.encode('utf-8'))
                i += 2
        elif nxt == 'n':
            out.extend(b' ')
            i += 2
        elif nxt == 'r':
            i += 2
        elif nxt == 't':
            out.extend(b' ')
            i += 2
        elif nxt in ('"', "'", '\\'):
            out.extend(nxt.encode('utf-8'))
            i += 2
        else:
            out.extend(nxt.encode('utf-8'))
            i += 2
    return out.decode('utf-8', errors='ignore').strip()


def load_summaries_index(root_dirs):
    """Loads {convo_id: (title, preview)} from each root's conversation_summaries.db safely in read-only mode."""
    by_root = {}
    global_map = {}
    for root_dir in root_dirs:
        root_map = {}
        cdb = os.path.join(root_dir, 'conversation_summaries.db')
        if os.path.isfile(cdb):
            try:
                with closing(open_readonly_db(cdb)) as con:
                    rows = con.execute(
                        'SELECT conversation_id, title, preview FROM conversation_summaries'
                    ).fetchall()
                    for cid, title, preview in rows:
                        if not cid:
                            continue
                        t = (title or '').strip()
                        p = (preview or '').strip()
                        root_map[cid] = (t, p)
                        prev_t, prev_p = global_map.get(cid, ('', ''))
                        if (t and not prev_t) or (p and not prev_p):
                            global_map[cid] = (t or prev_t, p or prev_p)
            except Exception:
                pass
        by_root[root_dir] = root_map
    return by_root, global_map


def read_annotation_meta(convo_id, primary_root, all_roots):
    """Reads (title, is_archived) from sibling annotations/<convo_id>.pbtxt."""
    roots_ordered = [primary_root] + [r for r in all_roots if r != primary_root]
    found_title = ''
    is_archived = False
    for r_dir in roots_ordered:
        ann_path = os.path.join(r_dir, 'annotations', f'{convo_id}.pbtxt')
        if not os.path.isfile(ann_path):
            continue
        try:
            with open(ann_path, 'r', encoding='utf-8', errors='ignore') as f:
                raw = f.read()
            if not found_title:
                m = re.search(r'title\s*:\s*"((?:\\.|[^"\\])*)"', raw)
                if m:
                    found_title = _unescape_pbtxt_string(m.group(1))
            unquoted = re.sub(r'"(?:\\.|[^"\\])*"', '""', raw)
            if re.search(r'\barchived\s*:\s*true\b', unquoted):
                is_archived = True
            return found_title, is_archived
        except Exception:
            pass
    return found_title, is_archived


def read_annotation_title(convo_id, primary_root, all_roots):
    """Reads official live title from sibling annotations/<convo_id>.pbtxt (also reflects Desktop renames)."""
    title, _ = read_annotation_meta(convo_id, primary_root, all_roots)
    return title


def _clean_preview_title(text):
    if not text:
        return ''
    line = ' '.join(text.strip().splitlines()[:1]).strip()
    if len(line) > 36:
        return line[:36].rstrip() + '…'
    return line


def extract_session_title(cur, convo_id='', primary_root='', all_roots=(), summaries_by_root=None, summaries_global=None, ann_title=None):
    """Extracts session title aligned with Antigravity Desktop:
    1. annotations/<id>.pbtxt (authoritative & live-updated on Desktop rename)
    2. conversation_summaries.db title
    3. Legacy in-DB step_type=23 (preserves older IDE sessions without annotations)
    4. Summary preview or in-DB step_type=14 <USER_REQUEST>
    """
    if ann_title:
        return ann_title
    if ann_title is None and convo_id and all_roots:
        ann_title = read_annotation_title(convo_id, primary_root, all_roots)
        if ann_title:
            return ann_title

    summary_title = ''
    summary_preview = ''
    if convo_id:
        if summaries_by_root and primary_root in summaries_by_root:
            summary_title, summary_preview = summaries_by_root[primary_root].get(convo_id, ('', ''))
        if not summary_title and summaries_global and convo_id in summaries_global:
            gt, gp = summaries_global[convo_id]
            summary_title = gt or summary_title
            summary_preview = summary_preview or gp
        if summary_title:
            return summary_title

    try:
        # 3. Legacy Step type 23 (Trajectory Description / Title inside SQLite)
        for r in cur.execute('SELECT step_payload FROM steps WHERE step_type = 23 ORDER BY idx DESC').fetchall():
            if r[0]:
                b = r[0]
                p = b.find(b'\xf2\x01')
                if p != -1:
                    pos = p + 2
                    while pos < len(b) and (b[pos] & 0x80):
                        pos += 1
                    pos += 1
                    if pos < len(b) and b[pos] == 0x22 and pos + 1 < len(b):
                        length = b[pos+1]
                        title = b[pos+2:pos+2+length].decode('utf-8', errors='ignore')
                        if title and len(title.strip()) >= 2:
                            return title.strip()
        # 4a. Fallback to summary preview text before raw protobuf scanning
        if summary_preview:
            cleaned = _clean_preview_title(summary_preview)
            if len(cleaned) >= 2:
                return cleaned
        # 4b. Legacy fallback: check first user request in step_type 14
        for r in cur.execute('SELECT step_payload FROM steps WHERE step_type = 14 ORDER BY idx ASC LIMIT 2').fetchall():
            if r[0]:
                txt = r[0].decode('utf-8', errors='ignore')
                m = re.search(r'<USER_REQUEST>\s*([\s\S]*?)\s*</USER_REQUEST>', txt)
                if m:
                    line = m.group(1).strip().splitlines()[0][:32]
                    return line
    except Exception:
        pass
    return ''

PLACEHOLDER_MODEL_MAP = {
    'MODEL_PLACEHOLDER_M532': ('gemini-4-neon-high', 'Gemini 4 Neon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M533': ('gemini-4-neon-medium', 'Gemini 4 Neon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M534': ('gemini-4-neon-low', 'Gemini 4 Neon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M535': ('gemini-4-neon-xhigh', 'Gemini 4 Neon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M537': ('gemini-pro-orchestrator-neon', 'Orchestrator (Neon)', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M525': ('gemini-4-hydrogen-high', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M526': ('gemini-4-hydrogen-medium', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M527': ('gemini-4-hydrogen-low', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M528': ('gemini-4-hydrogen-xhigh', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M530': ('gemini-4-hydrogen-tiered-high', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M531': ('gemini-4-hydrogen-tiered-xhigh', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M578': ('gemini-4-hydrogen-sonar', 'Gemini 4 Hydrogen', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M556': ('gemini-helium-high', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M557': ('gemini-helium-medium', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M558': ('gemini-helium-low', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M559': ('gemini-helium-xhigh', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M561': ('gemini-helium-tiered-high', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M562': ('gemini-helium-tiered-xhigh', 'Gemini 4 Helium', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M667': ('gemini-pro-orchestrator', 'Orchestrator (Carbon)', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M668': ('gemini-pro-orchestrator-g1-pro', 'Orchestrator (Argon)', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M669': ('gemini-flash-worker-agy', 'Gemini Helium (Orchestrator)', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M681': ('gemini-pro-orchestrator-argon', 'Orchestrator (Argon)', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M417': ('gemini-4-argon-high', 'Gemini 4 Argon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M418': ('gemini-4-argon-medium', 'Gemini 4 Argon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M419': ('gemini-4-argon-low', 'Gemini 4 Argon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M427': ('gemini-4-carbon-high', 'Gemini 4 Carbon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M437': ('gemini-4-carbon-medium', 'Gemini 4 Carbon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M438': ('gemini-4-carbon-low', 'Gemini 4 Carbon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M670': ('gemini-4-carbon', 'Gemini 4 Carbon', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M400': ('claude-opus-5-5', 'Claude Opus 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M401': ('claude-opus-5-5', 'Claude Opus 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M402': ('claude-opus-5-5', 'Claude Opus 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M403': ('claude-sonnet-5-5', 'Claude Sonnet 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M404': ('claude-sonnet-5-5', 'Claude Sonnet 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M405': ('claude-sonnet-5-5', 'Claude Sonnet 5.5', 1000000, '1M'),
    'MODEL_PLACEHOLDER_M318': ('gemini-3.8-flash-high', 'Gemini 3.8 Flash', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M319': ('gemini-3.8-flash-medium', 'Gemini 3.8 Flash', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M320': ('gemini-3.8-flash-low', 'Gemini 3.8 Flash', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M322': ('gemini-3.8-flash-tiered', 'Gemini 3.8 Flash', 1048576, '1M'),
    'MODEL_PLACEHOLDER_M26': ('claude-opus-4-6', 'Claude Opus 4.6', 200000, '200k'),
    'MODEL_PLACEHOLDER_M35': ('claude-sonnet-4-6', 'Claude Sonnet 4.6', 200000, '200k'),
}

def normalize_model_specs(raw):
    raw_lower = (raw or '').lower().strip()
    if 'claude' in raw_lower:
        is_opus = 'opus' in raw_lower
        model_type = 'Opus' if is_opus else 'Sonnet'
        model_id_prefix = 'claude-opus' if is_opus else 'claude-sonnet'

        # Version detection: default to 5.5 for modern Antigravity
        ver = '5.5'
        if '4.6' in raw_lower or '4-6' in raw_lower:
            ver = '4.6'
        elif '3.7' in raw_lower or '3-7' in raw_lower:
            ver = '3.7'
        elif '3.5' in raw_lower or '3-5' in raw_lower:
            ver = '3.5'
        elif '5.5' in raw_lower or '5-5' in raw_lower or '5' in raw_lower:
            ver = '5.5'

        # Antigravity Claude 5.5 officially features 1,000,000 (1M) context window
        if ver == '5.5':
            ctx_win = 1000000
            ctx_lbl = '1M'
        else:
            ctx_win = 200000
            ctx_lbl = '200k'

        return {
            'id': f"{model_id_prefix}-{ver.replace('.', '-')}",
            'name': f"Claude {model_type} {ver}",
            'context_window': ctx_win,
            'context_label': ctx_lbl
        }

    if 'gpt' in raw_lower:
        return {
            'id': 'gpt-oss-120b',
            'name': 'GPT-OSS 120B',
            'context_window': 131072,
            'context_label': '128k'
        }

    raw_clean = (raw or '').strip()
    raw_upper = raw_clean.upper()
    if raw_upper in PLACEHOLDER_MODEL_MAP:
        mid, mname, ctx_win, ctx_lbl = PLACEHOLDER_MODEL_MAP[raw_upper]
        return {
            'id': mid,
            'name': mname,
            'context_window': ctx_win,
            'context_label': ctx_lbl
        }

    # Orchestrator (Carbon / Neon / Helium / Argon) - check before 'pro' and element names
    if 'orchestrator' in raw_lower:
        if 'helium' in raw_lower:
            return {
                'id': raw_clean or 'gemini-flash-worker-agy',
                'name': 'Gemini Helium (Orchestrator)',
                'context_window': 1048576,
                'context_label': '1M'
            }
        if 'neon' in raw_lower:
            return {
                'id': raw_clean or 'gemini-pro-orchestrator-neon',
                'name': 'Orchestrator (Neon)',
                'context_window': 1048576,
                'context_label': '1M'
            }
        if 'carbon' in raw_lower or raw_lower == 'gemini-pro-orchestrator':
            return {
                'id': raw_clean or 'gemini-pro-orchestrator',
                'name': 'Orchestrator (Carbon)',
                'context_window': 1048576,
                'context_label': '1M'
            }
        return {
            'id': raw_clean or 'gemini-pro-orchestrator-g1-pro',
            'name': 'Orchestrator (Argon)',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini 4 Neon - check before generic 'gemini-4'
    if 'neon' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-neon',
            'name': 'Gemini 4 Neon',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini 4 Hydrogen - check before generic 'gemini-4'
    if 'hydrogen' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-hydrogen',
            'name': 'Gemini 4 Hydrogen',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini 4 Carbon
    if 'carbon' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-carbon',
            'name': 'Gemini 4 Carbon',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini 4 Helium - check before generic 'gemini-4' and Flash fallback
    if 'helium' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-helium',
            'name': 'Gemini 4 Helium',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini 4 Argon
    if 'argon' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-argon',
            'name': 'Gemini 4 Argon',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Future Gemini element models (e.g. gemini-4-krypton / Gemini Krypton (High))
    m_elem = re.match(r'^gemini[\s\-]+(?:4[\s\-]+)?([a-z]{3,16})(?:[\s\-\(]|$)', raw_lower)
    if m_elem:
        elem = m_elem.group(1)
        if elem not in ('flash', 'pro', 'lite', 'image', 'worker', 'nano', 'tab', 'trial', 'tiered', 'sonar', 'models'):
            return {
                'id': raw_clean or f'gemini-4-{elem}',
                'name': f'Gemini 4 {elem.capitalize()}',
                'context_window': 1048576,
                'context_label': '1M'
            }

    if 'gemini-4' in raw_lower or 'gemini 4' in raw_lower:
        return {
            'id': raw_clean or 'gemini-4-argon',
            'name': 'Gemini 4 Argon',
            'context_window': 1048576,
            'context_label': '1M'
        }

    # Gemini general (1M context)
    name = 'Gemini 3.8 Flash'
    if '3.7' in raw_lower:
        name = 'Gemini 3.7 Flash'
    elif '3.6' in raw_lower:
        name = 'Gemini 3.6 Flash'
    elif '3.5' in raw_lower:
        name = 'Gemini 3.5 Flash'
    elif '3.1' in raw_lower or 'pro' in raw_lower:
        name = 'Gemini 3.1 Pro'
    return {
        'id': raw_clean or 'gemini-3.8-flash-high',
        'name': name,
        'context_window': 1048576,
        'context_label': '1M'
    }

def extract_turn_model(sub1):
    """Extracts exact normalized model specs from a single turn's gen_metadata sub-message."""
    try:
        enum_m = ''
        if 20 in sub1:
            for _, b20 in sub1[20]:
                if b'model_enum' in b20:
                    m_enum = re.search(rb'model_enum\x12[\x01-\x40]([A-Za-z0-9_\-\.]+)', b20)
                    if m_enum:
                        enum_m = m_enum.group(1).decode('ascii', errors='ignore')
                        break
        if enum_m and enum_m.upper() in PLACEHOLDER_MODEL_MAP:
            return normalize_model_specs(enum_m)

        lbl = sub1[21][0][1].decode('utf-8', errors='ignore').strip() if 21 in sub1 and sub1[21] else ''
        slug = sub1[19][0][1].decode('utf-8', errors='ignore').strip() if 19 in sub1 and sub1[19] else ''
        raw = lbl or slug or enum_m
        if raw:
            return normalize_model_specs(raw)
    except Exception:
        pass
    return None

def serialize_model_buckets(buckets):
    """Serializes sorted (timestamp_sec, model_name) token buckets for JSON output."""
    return [
        {
            "t": ts_sec,
            "m": m_name,
            "tot": b["total"],
            "in": b["input"],
            "ca": b["cached"],
            "out": b["output"],
            "th": b["thinking"],
            "n": b["turns"],
        }
        for (ts_sec, m_name), b in sorted(buckets.items())
    ]

def extract_session_model(cur):
    """Detects active model used in the session from per-turn gen_metadata or executor_metadata"""
    try:
        import re
        slug_pattern = r'(?:gemini-[a-zA-Z0-9\.\-]+|claude-[a-zA-Z0-9\.\-]+|gpt-[a-zA-Z0-9\.\-]+)'
        placeholder_pattern = r'MODEL_PLACEHOLDER_M\d+'
        # Large metadata blobs (executor_metadata / userStatus dumps) start with internal helper models
        utility_helpers = {
            'gemini-3.8-flash-low',
            'gemini-3.5-flash-lite',
            'gemini-3.8-flash-tiered',
            'gemini-3.1-flash-lite',
        }

        # 1. Prefer small per-turn gen_metadata rows (<50KB) which store only the active turn model & enum
        rows = cur.execute('SELECT data FROM gen_metadata WHERE length(data) < 50000 ORDER BY idx DESC LIMIT 10').fetchall()
        for r in rows:
            if r[0]:
                txt = r[0].decode('latin-1', errors='ignore')
                for ph in re.findall(placeholder_pattern, txt):
                    if ph in PLACEHOLDER_MODEL_MAP:
                        return normalize_model_specs(ph)
                found = [m for m in re.findall(slug_pattern, txt) if m.lower() not in {'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash-tiered'}]
                if found:
                    return normalize_model_specs(found[0])

        # 2. Fallback: larger gen_metadata / executor_metadata, skipping internal utility helper IDs first
        fallback_helper = None
        for table in ('gen_metadata', 'executor_metadata'):
            rows = cur.execute(f'SELECT data FROM {table} ORDER BY idx DESC LIMIT 10').fetchall()
            for r in rows:
                if r[0]:
                    txt = r[0].decode('latin-1', errors='ignore')
                    found = re.findall(slug_pattern, txt)
                    for m in found:
                        if m.lower() not in utility_helpers:
                            return normalize_model_specs(m)
                        if fallback_helper is None:
                            fallback_helper = m
        if fallback_helper:
            return normalize_model_specs(fallback_helper)
    except Exception:
        pass
    return normalize_model_specs('gemini-3.8-flash-high')

def _db_sort_key(db_path):
    """Order conversation DBs deterministically so original parent DBs run before forked children."""
    norm = os.path.normpath(db_path).lower()
    if f'{os.sep}antigravity-ide{os.sep}' in norm:
        root_rank = 0
    elif f'{os.sep}antigravity{os.sep}' in norm:
        root_rank = 1
    else:
        root_rank = 2
    try:
        st = os.stat(db_path)
        birth_ts = getattr(st, 'st_birthtime', None) or st.st_ctime
    except OSError:
        birth_ts = 0
    return (root_rank, birth_ts, norm)


def collect_tokens(target_date=None, target_workspace="", data_sources=None):
    if not target_date:
        target_date = datetime.now().strftime('%Y-%m-%d')
    
    target_workspace_norm = os.path.normpath(target_workspace).lower() if target_workspace else ""
    cutoff_ts = int(datetime.now().timestamp()) - 15 * 86400

    summary = {
        "today": {
            "date": target_date,
            "total_tokens": 0,
            "input_tokens": 0,
            "cached_tokens": 0,
            "output_tokens": 0,
            "thinking_tokens": 0,
            "cache_hit_rate": 0.0,
            "sessions": 0,
            "turns": 0
        },
        "current_project": {
            "name": os.path.basename(target_workspace.rstrip('/\\')) if target_workspace else "",
            "path": target_workspace,
            "total_tokens": 0,
            "input_tokens": 0,
            "cached_tokens": 0,
            "output_tokens": 0,
            "thinking_tokens": 0,
            "sessions": 0,
            "session_list": [],
            "active_session": None
        },
        "current_session": None,
        "all_time": {
            "total_tokens": 0,
            "sessions": 0
        },
        "projects": defaultdict(lambda: {"total": 0, "input": 0, "cached": 0, "output": 0, "thinking": 0, "sessions": 0}),
        "project_sessions": defaultdict(list),
        "daily_map": defaultdict(lambda: {"total": 0, "input": 0, "cached": 0, "output": 0, "thinking": 0, "turns": 0}),
        "recent_model_buckets": defaultdict(lambda: {"total": 0, "input": 0, "cached": 0, "output": 0, "thinking": 0, "turns": 0}),
        "fork_deduped_ids": [],
    }

    sources = data_sources if data_sources is not None else DATA_SOURCES
    db_paths = []
    all_roots = []
    for s_dir in sources:
        root_dir = os.path.dirname(s_dir)
        if os.path.isdir(root_dir):
            all_roots.append(root_dir)
        if os.path.isdir(s_dir):
            db_paths.extend(glob.glob(os.path.join(s_dir, "*.db")))

    db_paths.sort(key=_db_sort_key)
    summaries_by_root, summaries_global = load_summaries_index(all_roots)

    seen_gen_hashes = set()
    active_session = None
    for db_path in db_paths:
        if os.path.getsize(db_path) == 0:
            continue
        try:
            convo_id = os.path.splitext(os.path.basename(db_path))[0]
            primary_root = os.path.dirname(os.path.dirname(db_path))
            with closing(open_readonly_db(db_path)) as con:
                cur = con.cursor()

                # 1. Project path from trajectory_metadata_blob
                workspace_path = ""
                project_name = "General"
                try:
                    row = cur.execute('SELECT data FROM trajectory_metadata_blob').fetchone()
                    if row and row[0]:
                        text = row[0].decode('latin-1', errors='ignore')
                        import re
                        m = re.search(r'file:///([^\x00-\x20\x7f-\xff]+)', text)
                        if m:
                            raw_path = urllib.parse.unquote(m.group(1))
                            workspace_path = os.path.normpath(raw_path)
                            folder = os.path.basename(workspace_path.rstrip('/\\'))
                            if folder:
                                project_name = folder
                except Exception:
                    pass

                is_current_workspace = False
                if target_workspace_norm and workspace_path:
                    if target_workspace_norm in workspace_path.lower() or workspace_path.lower() in target_workspace_norm:
                        is_current_workspace = True

                # 2. Step timestamps
                step_times = {}
                try:
                    for r in cur.execute('SELECT idx, metadata FROM steps WHERE metadata IS NOT NULL').fetchall():
                        try:
                            s_proto = parse_proto(r[1])
                            if 1 in s_proto:
                                for _, p in s_proto[1]:
                                    sub_time = parse_proto(p)
                                    if 1 in sub_time and sub_time[1]:
                                        step_times[r[0]] = sub_time[1][0][1]
                        except Exception:
                            pass
                except Exception:
                    pass

                # 3. Token usage from gen_metadata
                session_has_today = False
                session_total_tokens = 0
                session_input = 0
                session_cached = 0
                session_output = 0
                session_thinking = 0
                session_turns = 0
                session_dates = []
                session_daily = defaultdict(lambda: {"total": 0, "input": 0, "cached": 0, "output": 0, "thinking": 0, "turns": 0})
                session_recent_raw = []
                last_turn_context = 0
                last_turn_input = 0
                last_turn_cached = 0

                try:
                    db_mtime_fallback = int(os.path.getmtime(db_path))
                    rows = cur.execute('SELECT idx, data FROM gen_metadata ORDER BY idx ASC').fetchall()
                    session_gen_hashes = set()
                    skipped_fork_dup = False
                    for idx, data in rows:
                        try:
                            top = parse_proto(data)
                            if 1 not in top:
                                continue
                            for _, p1 in top[1]:
                                sub1 = parse_proto(p1)
                                if 4 not in sub1:
                                    continue

                                turn_fp = hashlib.sha256(p1).digest()
                                if turn_fp in seen_gen_hashes:
                                    skipped_fork_dup = True
                                    continue
                                session_gen_hashes.add(turn_fp)

                                turn_spec = extract_turn_model(sub1)

                                # Accurately resolve step timestamp from last_step_index
                                step_idx = None
                                if 20 in sub1:
                                    for _, b20 in sub1[20]:
                                        if b'last_step_index' in b20:
                                            m_step = re.search(rb'last_step_index\x12[\x01-\x10](\d+)', b20)
                                            if m_step:
                                                try:
                                                    step_idx = int(m_step.group(1))
                                                    break
                                                except Exception:
                                                    pass

                                ts = None
                                if step_idx is not None and step_idx in step_times:
                                    ts = step_times[step_idx]
                                if not ts:
                                    ts = step_times.get(idx)
                                if not ts:
                                    ts = db_mtime_fallback
                                step_date = datetime.fromtimestamp(ts).strftime('%Y-%m-%d')

                                for _, p4 in sub1[4]:
                                    usage = parse_proto(p4)
                                    inp = usage.get(2, [(0, 0)])[0][1]
                                    out = usage.get(3, [(0, 0)])[0][1]
                                    cached = usage.get(5, [(0, 0)])[0][1]
                                    thinking = usage.get(10, [(0, 0)])[0][1]
                                    tot = inp + cached + out

                                    last_turn_context = inp + cached
                                    last_turn_input = inp
                                    last_turn_cached = cached

                                    session_total_tokens += tot
                                    session_input += inp
                                    session_cached += cached
                                    session_output += out
                                    session_thinking += thinking
                                    session_turns += 1

                                    summary["all_time"]["total_tokens"] += tot

                                    # Project stats
                                    p_entry = summary["projects"][project_name]
                                    p_entry["total"] += tot
                                    p_entry["input"] += inp
                                    p_entry["cached"] += cached
                                    p_entry["output"] += out
                                    p_entry["thinking"] += thinking

                                    if is_current_workspace:
                                        cp = summary["current_project"]
                                        cp["total_tokens"] += tot
                                        cp["input_tokens"] += inp
                                        cp["cached_tokens"] += cached
                                        cp["output_tokens"] += out
                                        cp["thinking_tokens"] += thinking

                                    session_dates.append(step_date)

                                    # Session-level daily map for persistence archive
                                    sd = session_daily[step_date]
                                    sd["total"] += tot
                                    sd["input"] += inp
                                    sd["cached"] += cached
                                    sd["output"] += out
                                    sd["thinking"] += thinking
                                    sd["turns"] += 1

                                    # Daily map for heatmap
                                    dm = summary["daily_map"][step_date]
                                    dm["total"] += tot
                                    dm["input"] += inp
                                    dm["cached"] += cached
                                    dm["output"] += out
                                    dm["thinking"] += thinking
                                    dm["turns"] += 1

                                    if step_date == target_date:
                                        session_has_today = True
                                        td = summary["today"]
                                        td["total_tokens"] += tot
                                        td["input_tokens"] += inp
                                        td["cached_tokens"] += cached
                                        td["output_tokens"] += out
                                        td["thinking_tokens"] += thinking
                                        td["turns"] += 1

                                    if ts >= cutoff_ts:
                                        ts_sec = int(ts)
                                        session_recent_raw.append((ts_sec, turn_spec, tot, inp, cached, out, thinking))
                        except Exception:
                            pass
                    seen_gen_hashes.update(session_gen_hashes)
                    if skipped_fork_dup:
                        summary["fork_deduped_ids"].append(convo_id)
                except Exception:
                    pass

                if session_total_tokens > 0:
                    summary["all_time"]["sessions"] += 1
                    summary["projects"][project_name]["sessions"] += 1
                    if is_current_workspace:
                        summary["current_project"]["sessions"] += 1

                    db_mtime = int(os.path.getmtime(db_path))
                    s_date = session_dates[-1] if session_dates else datetime.fromtimestamp(db_mtime).strftime('%Y-%m-%d')
                    ann_title, is_archived = read_annotation_meta(convo_id, primary_root, all_roots)
                    sess_title = extract_session_title(
                        cur,
                        convo_id=convo_id,
                        primary_root=primary_root,
                        all_roots=all_roots,
                        summaries_by_root=summaries_by_root,
                        summaries_global=summaries_global,
                        ann_title=ann_title,
                    )
                    sess_model = extract_session_model(cur)
                    ctx_pct = round((last_turn_context / sess_model["context_window"]) * 100, 1) if sess_model["context_window"] > 0 else 0.0

                    # Aggregate per-second per-model timeline for recent weekly quota attribution
                    sess_recent_buckets = defaultdict(lambda: {"total": 0, "input": 0, "cached": 0, "output": 0, "thinking": 0, "turns": 0})
                    for ts_sec, t_spec, tot, inp, cached, out, thinking in session_recent_raw:
                        m_name = (t_spec or sess_model)["name"]
                        for bucket in (sess_recent_buckets[(ts_sec, m_name)], summary["recent_model_buckets"][(ts_sec, m_name)]):
                            bucket["total"] += tot
                            bucket["input"] += inp
                            bucket["cached"] += cached
                            bucket["output"] += out
                            bucket["thinking"] += thinking
                            bucket["turns"] += 1

                    sess_recent_usage = serialize_model_buckets(sess_recent_buckets)

                    sess_item = {
                        "id": convo_id[:8],
                        "full_id": convo_id,
                        "title": sess_title,
                        "date": s_date,
                        "project": project_name,
                        "model": sess_model["name"],
                        "model_id": sess_model["id"],
                        "context_window": sess_model["context_window"],
                        "context_label": sess_model["context_label"],
                        "context_pct": ctx_pct,
                        "total_tokens": session_total_tokens,
                        "context_tokens": last_turn_context,
                        "input_tokens": session_input,
                        "cached_tokens": session_cached,
                        "output_tokens": session_output,
                        "thinking_tokens": session_thinking,
                        "turns": session_turns,
                        "daily": dict(session_daily),
                        "recent_model_usage": sess_recent_usage,
                        "mtime": db_mtime,
                        "is_archived": is_archived
                    }
                    summary["project_sessions"][project_name].append(sess_item)
                    if is_current_workspace:
                        # Slim copy for current_project / current_session avoids re-serializing large per-turn timelines
                        slim_sess_item = {
                            k: v for k, v in sess_item.items()
                            if k not in ("recent_model_usage", "daily")
                        }
                        summary["current_project"]["session_list"].append(slim_sess_item)
                        if not is_archived and (active_session is None or active_session.get("is_archived") or db_mtime > active_session["mtime"]):
                            active_session = slim_sess_item
                        elif active_session is None:
                            active_session = slim_sess_item

                if session_has_today:
                    summary["today"]["sessions"] += 1

        except Exception:
            continue

    if active_session:
        summary["current_session"] = active_session
        summary["current_project"]["active_session"] = active_session

    # Calculate cache hit rate
    td = summary["today"]
    prompt_total = td["input_tokens"] + td["cached_tokens"]
    if prompt_total > 0:
        td["cache_hit_rate"] = round((td["cached_tokens"] / prompt_total) * 100, 1)

    # Convert projects dict to list with nested sessions
    proj_list = []
    for k, v in summary["projects"].items():
        if v["total"] > 0:
            sess_list = summary["project_sessions"].get(k, [])
            sess_list.sort(key=lambda s: s["total_tokens"], reverse=True)
            proj_list.append({
                "name": k,
                "total_tokens": v["total"],
                "input_tokens": v["input"],
                "cached_tokens": v["cached"],
                "output_tokens": v["output"],
                "thinking_tokens": v["thinking"],
                "sessions": v["sessions"],
                "session_items": sess_list
            })
    proj_list.sort(key=lambda x: x["total_tokens"], reverse=True)
    summary["projects"] = proj_list

    # Convert daily map to sorted list for Heatmap
    all_daily = []
    for d, val in sorted(summary["daily_map"].items()):
        all_daily.append({
            "date": d,
            "total": val["total"],
            "input": val["input"],
            "cached": val["cached"],
            "output": val["output"],
            "thinking": val["thinking"],
            "turns": val["turns"]
        })
    summary["all_daily"] = all_daily

    summary["recent_model_usage"] = serialize_model_buckets(summary["recent_model_buckets"])

    # Clean up internal maps
    del summary["project_sessions"]
    del summary["daily_map"]
    del summary["recent_model_buckets"]

    return summary

def main():
    import argparse
    if sys.platform == 'win32' and hasattr(sys.stdout, 'reconfigure'):
        try:
            sys.stdout.reconfigure(encoding='utf-8')
        except Exception:
            pass

    parser = argparse.ArgumentParser(description="Antigravity Token Collector")
    parser.add_argument("--date", type=str, default="", help="Date in YYYY-MM-DD format (default: today)")
    parser.add_argument("--workspace", type=str, default="", help="Current workspace directory path")
    args = parser.parse_args()

    result = collect_tokens(target_date=args.date, target_workspace=args.workspace)
    print(json.dumps(result, ensure_ascii=False, separators=(",", ":")))

if __name__ == "__main__":
    main()
