#!/usr/bin/env python3
"""
check_web_app.py — Extreme Static Auditor for Smart FG — Studio Suite V2
Validates GitHub Pages readiness across 10 verification layers:
  1. JS classic / ESM / Code.gs.txt syntax (node --check)
  2. HTML inline <script> syntax & duplicate DOM id="" audit
  3. Case-sensitive local asset paths in HTML (href/src) & CSS (url())
  4. ESM relative import resolution (/sortir/js/*.js)
  5. manifest.json schema, icons & shortcut targets
  6. Service Worker (sw.js) CORE_ASSETS existence & exact-case check
  7. Version synchronization across app shell, modules, SW & docs
  8. Core SPA data-a action coverage (emitted vs handled)
  9. ID/EN localization attribute pair symmetry
 10. Security & backend hygiene scan (secrets, eval, Code.gs guards)

Usage:
  python3 check_web_app.py
  python3 check_web_app.py --json
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
HTML_FILES = ["index.html", "sortir/index.html", "studio/index.html", "offline.html", "404.html"]
CSS_FILES = ["css/app.css", "studio/css/studio.css"]
IGNORE_SCHEMES = ("http://", "https://", "data:", "blob:", "mailto:", "tel:", "javascript:", "#")


def build_case_index(root: Path) -> set[str]:
    out: set[str] = set()
    for p in root.rglob("*"):
        if p.name in ("smart-fg-repository.zip", "smart-fg-repository.zip.tmp"):
            continue
        out.add(p.relative_to(root).as_posix())
    return out


def strip_query_hash(val: str) -> str:
    return val.split("#", 1)[0].split("?", 1)[0].strip()


def resolve_local(base_file: Path, raw_ref: str) -> str | None:
    ref = strip_query_hash(raw_ref)
    if not ref or ref.startswith(IGNORE_SCHEMES):
        return None
    if "${" in ref or "{{" in ref:
        return None
    if ref.startswith("/"):
        return None
    candidate = os.path.normpath(os.path.join(base_file.parent.as_posix(), ref)).replace("\\", "/")
    if candidate.startswith(".."):
        return None
    return candidate.lstrip("./")


def check_js_syntax(root: Path) -> dict[str, Any]:
    files = sorted(root.rglob("*.js"))
    idx_p = root / "index.html"
    if idx_p.exists():
        it_s = idx_p.read_text(encoding="utf-8", errors="replace")
        if "data:application/manifest+json" in it_s:
            errors.append("index.html overwrites manifest with data:application/manifest+json (breaks Chrome PWA install!)")
        if "updateViaCache: 'none'" not in it_s:
            warnings.append("index.html SW registration missing updateViaCache: 'none'")
    code_gs = root / "Code.gs.txt"
    if code_gs.exists():
        files.append(code_gs)
    errors: list[str] = []
    classic = esm = 0
    for f in files:
        rel = f.relative_to(root).as_posix()
        is_esm = rel.startswith("sortir/js/") or rel == "vendor/fflate.browser.js"
        if is_esm:
            esm += 1
            with f.open("rb") as fh:
                r = subprocess.run(["node", "--input-type=module", "--check"], stdin=fh, capture_output=True, text=True)
        elif rel.endswith(".txt"):
            classic += 1
            with f.open("rb") as fh:
                r = subprocess.run(["node", "--check"], stdin=fh, capture_output=True, text=True)
        else:
            classic += 1
            r = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        if r.returncode != 0:
            errors.append(f"{rel}: {r.stderr.strip().splitlines()[:3]}")
    return {"name": "JS & Code.gs.txt Syntax", "checked": len(files), "classic": classic, "esm": esm, "errors": errors, "warnings": []}


def check_html_inline_and_ids(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    inline_count = 0
    dup_count = 0
    checked_files = 0
    for hf in HTML_FILES:
        fp = root / hf
        if not fp.exists():
            warnings.append(f"Missing HTML file: {hf}")
            continue
        checked_files += 1
        txt = fp.read_text(encoding="utf-8", errors="replace")
        # Duplicate id="..." (negative lookbehind avoids data-i18n-id="...")
        ids = re.findall(r'(?<![\w-])id="([^"]+)"', txt)
        for k, v in Counter(ids).items():
            if v > 1:
                dup_count += 1
                errors.append(f"Duplicate id='{k}' ({v}x) in {hf}")
        for idx, m in enumerate(re.finditer(r"<script\b([^>]*)>([\s\S]*?)</script>", txt, re.I)):
            attrs, body = m.group(1), m.group(2)
            if re.search(r"\bsrc\s*=", attrs, re.I):
                continue
            if re.search(r'type\s*=\s*["\']application/(ld\+)?json["\']', attrs, re.I):
                continue
            if not body.strip():
                continue
            inline_count += 1
            is_mod = bool(re.search(r'type\s*=\s*["\']module["\']', attrs, re.I))
            cmd = ["node", "--input-type=module", "--check"] if is_mod else ["node", "--check"]
            r = subprocess.run(cmd, input=body, capture_output=True, text=True)
            if r.returncode != 0:
                errors.append(f"Inline script {hf}#{idx}: {r.stderr.strip().splitlines()[:3]}")
    return {"name": "HTML Inline Scripts & Duplicate IDs", "checked": checked_files, "inline_scripts": inline_count, "dup_ids": dup_count, "errors": errors, "warnings": warnings}


def check_asset_paths(root: Path, case_index: set[str]) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    checked = 0
    for hf in HTML_FILES:
        fp = root / hf
        if not fp.exists():
            continue
        txt = fp.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r'\b(?:src|href)=["\']([^"\']+)["\']', txt, re.I):
            raw = m.group(1)
            rel = resolve_local(Path(hf), raw)
            if not rel:
                continue
            checked += 1
            if rel in case_index:
                continue
            if (root / rel).is_dir():
                continue
            errors.append(f"Broken/case-mismatch asset in {hf}: '{raw}' -> '{rel}'")
    for cf in CSS_FILES:
        fp = root / cf
        if not fp.exists():
            continue
        txt = fp.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r'url\(\s*["\']?([^"\')]+)["\']?\s*\)', txt, re.I):
            raw = m.group(1).strip()
            rel = resolve_local(Path(cf), raw)
            if not rel:
                continue
            checked += 1
            if rel not in case_index:
                errors.append(f"Broken/case-mismatch CSS url() in {cf}: '{raw}' -> '{rel}'")
    return {"name": "Asset Paths & Case Sensitivity", "checked": checked, "errors": errors, "warnings": warnings}


def check_esm_imports(root: Path, case_index: set[str]) -> dict[str, Any]:
    errors: list[str] = []
    checked = 0
    for f in sorted((root / "sortir" / "js").glob("*.js")):
        rel_f = f.relative_to(root)
        txt = f.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"""(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"](\.[^'"]+)['"]""", txt):
            raw = m.group(1)
            target = resolve_local(rel_f, raw)
            if not target:
                continue
            checked += 1
            if target not in case_index:
                errors.append(f"Missing ESM import in {rel_f.as_posix()}: '{raw}' -> '{target}'")
    return {"name": "ESM Relative Imports (/sortir/js)", "checked": checked, "errors": errors, "warnings": []}


def check_manifest(root: Path, case_index: set[str]) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    mp = root / "manifest.json"
    if not mp.exists():
        return {"name": "manifest.json", "checked": 0, "errors": ["manifest.json missing"], "warnings": []}
    try:
        data = json.loads(mp.read_text(encoding="utf-8"))
    except Exception as exc:
        return {"name": "manifest.json", "checked": 1, "errors": [f"Invalid JSON: {exc}"], "warnings": []}
    for key in ("name", "short_name", "start_url", "display", "icons"):
        if key not in data:
            warnings.append(f"Missing recommended key: {key}")
    for ic in data.get("icons", []):
        rel = resolve_local(Path("manifest.json"), ic.get("src", ""))
        if rel and rel not in case_index:
            errors.append(f"Missing manifest icon: {ic.get('src')}")
    for sc in data.get("shortcuts", []):
        rel = resolve_local(Path("manifest.json"), sc.get("url", ""))
        if rel and rel not in case_index and not (root / rel).is_dir():
            errors.append(f"Missing manifest shortcut url: {sc.get('url')}")
    return {"name": "manifest.json Schema & Assets", "checked": 1, "errors": errors, "warnings": warnings}


def check_sw_precache(root: Path, case_index: set[str]) -> dict[str, Any]:
    errors: list[str] = []
    swp = root / "sw.js"
    if not swp.exists():
        return {"name": "sw.js CORE_ASSETS", "checked": 0, "errors": ["sw.js missing"], "warnings": []}
    txt = swp.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];", txt)
    if not m:
        return {"name": "sw.js CORE_ASSETS", "checked": 0, "errors": ["CORE_ASSETS array not found"], "warnings": []}
    assets = re.findall(r"""['"]([^'"]+)['"]""", m.group(1))
    for a in assets:
        clean = strip_query_hash(a).lstrip("./")
        if not clean:
            continue
        if clean not in case_index and not (root / clean).is_dir():
            errors.append(f"Missing CORE_ASSETS entry: '{a}'")
    return {"name": "sw.js CORE_ASSETS", "checked": len(assets), "errors": errors, "warnings": []}


def check_versions(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    found: dict[str, set[str]] = {}
    specs = [
        ("sw.js", r"smartlog-offline-v([\d.]+)"),
        ("sortir/js/studio-ui.js", r"AI_OFFLINE_CACHE_NAME\s*=\s*'smartlog-offline-v([\d.]+)'"),
        ("index.html", r"const APP_VERSION\s*=\s*'([\d.]+)'"),
        ("index.html", r"\?v=([\d.]+)"),
        ("sortir/index.html", r"\?v=([\d.]+)"),
        ("studio/index.html", r"\?v=([\d.]+)"),
    ]
    all_vers: set[str] = set()
    for rel, pat in specs:
        fp = root / rel
        if not fp.exists():
            errors.append(f"Missing version target file: {rel}")
            continue
        vs = set(re.findall(pat, fp.read_text(encoding="utf-8", errors="replace")))
        found.setdefault(rel, set()).update(vs)
        all_vers.update(vs)
    if len(all_vers) != 1:
        errors.append(f"Version mismatch across files: { {k: sorted(v) for k, v in found.items()} }")
    expected = sorted(all_vers)[0] if len(all_vers) == 1 else ""
    if expected:
        for doc in ("ARCHITECTURE.md", "CHANGELOG.md"):
            dp = root / doc
            if dp.exists() and expected not in dp.read_text(encoding="utf-8", errors="replace")[:4000]:
                warnings.append(f"{doc} does not mention version {expected} near header")
    return {"name": "Version Synchronization", "checked": len(specs), "version": expected or sorted(all_vers), "errors": errors, "warnings": warnings}


def check_data_actions(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    emitted: set[str] = set()
    for rel in ("index.html", "js/app-views-core.js", "js/app-views-tools.js", "js/app-events.js"):
        fp = root / rel
        if not fp.exists():
            continue
        txt = fp.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r'data-a="([a-zA-Z0-9_]+)"', txt):
            emitted.add(m.group(1))
    ev_txt = (root / "js/app-events.js").read_text(encoding="utf-8", errors="replace") if (root / "js/app-events.js").exists() else ""
    handled: set[str] = set(re.findall(r"\ba\s*===\s*'([a-zA-Z0-9_]+)'", ev_txt))
    handled.update(re.findall(r"case\s*'([a-zA-Z0-9_]+)'\s*:", ev_txt))
    missing = sorted(emitted - handled)
    for act in missing:
        errors.append(f"Unhandled data-a action: '{act}'")
    return {"name": "Core SPA data-a Action Coverage", "checked": len(emitted), "handled": len(handled), "errors": errors, "warnings": []}


def check_i18n_pairs(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    pairs = [
        ("data-i18n-id", "data-i18n-en"),
        ("data-i18n-ph-id", "data-i18n-ph-en"),
        ("data-i18n-title-id", "data-i18n-title-en"),
        ("data-i18n-aria-id", "data-i18n-aria-en"),
    ]
    total_pairs = 0
    for hf in ("studio/index.html", "sortir/index.html", "index.html"):
        fp = root / hf
        if not fp.exists():
            continue
        txt = fp.read_text(encoding="utf-8", errors="replace")
        for a, b in pairs:
            ca = len(re.findall(rf"\b{a}=", txt))
            cb = len(re.findall(rf"\b{b}=", txt))
            total_pairs += max(ca, cb)
            if ca != cb:
                errors.append(f"i18n mismatch in {hf}: {a}={ca} vs {b}={cb}")
    return {"name": "ID/EN Localization Pair Symmetry", "checked": total_pairs, "errors": errors, "warnings": warnings}


def check_security_hygiene(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    scanned = 0
    secret_re = re.compile(r"AIza[0-9A-Za-z\-_]{30,}")
    for f in sorted(root.rglob("*.js")):
        rel = f.relative_to(root).as_posix()
        if rel.startswith("vendor/") or rel.startswith("studio/vendor/"):
            continue
        scanned += 1
        txt = f.read_text(encoding="utf-8", errors="replace")
        if secret_re.search(txt):
            errors.append(f"Potential hardcoded Google API key in {rel}")
        if re.search(r"\bdocument\.write\s*\(", txt):
            warnings.append(f"document.write() detected in {rel}")
    code_gs = root / "Code.gs.txt"
    if code_gs.exists():
        scanned += 1
        gt = code_gs.read_text(encoding="utf-8", errors="replace")
        for guard in ("verifyAppToken", "verifyOwner", "LockService", "filterStateByRole", "sanitizeCellText_"):
            if guard not in gt:
                errors.append(f"Code.gs.txt missing security guard: {guard}")
    return {"name": "Security & Backend Hygiene", "checked": scanned, "errors": errors, "warnings": warnings}




def check_css_undefined_vars(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    scopes = {
        "CORE": (
            ["css/app.css", "index.html", "js/app-views-core.js", "js/app-views-tools.js", "js/app-events.js", "js/ai-assistant.js", "js/app-diag.js"],
            ["css/app.css", "index.html"],
        ),
        "STUDIO": (
            ["studio/css/studio.css", "studio/index.html", "studio/js/studio-app.js", "studio/js/studio-ui.js", "studio/js/studio-io.js", "studio/js/studio-canvas.js"],
            ["studio/css/studio.css", "studio/index.html"],
        ),
        "SORTIR": (
            ["sortir/index.html", "sortir/js/studio-ui.js"],
            ["sortir/index.html"],
        ),
    }
    checked = 0
    for name, (use_files, def_files) in scopes.items():
        defs: set[str] = set()
        for df in def_files:
            p = root / df
            if p.exists():
                defs.update(re.findall(r"(--[a-zA-Z0-9_-]+)\s*:", p.read_text(encoding="utf-8", errors="replace")))
        for uf in use_files:
            p = root / uf
            if p.exists():
                defs.update(re.findall(r"setProperty\(\s*['\"](--[a-zA-Z0-9_-]+)['\"]", p.read_text(encoding="utf-8", errors="replace")))
        for uf in use_files:
            p = root / uf
            if not p.exists():
                continue
            checked += 1
            txt = p.read_text(encoding="utf-8", errors="replace")
            for v in sorted(set(re.findall(r"var\(\s*(--[a-zA-Z0-9_-]+)", txt))):
                if v not in defs:
                    errors.append(f"[{name}] Undefined CSS variable {v} used in {uf}")
    return {"name": "CSS Custom Property Integrity (Core/Studio/Sortir)", "checked": checked, "errors": errors, "warnings": warnings}


def check_css_syntax_and_overflow(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    targets = ["css/app.css", "studio/css/studio.css", "sortir/index.html", "index.html", "studio/index.html"]
    checked = 0
    for rel in targets:
        p = root / rel
        if not p.exists():
            continue
        checked += 1
        txt = p.read_text(encoding="utf-8", errors="replace")
        css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", txt, re.S | re.I)) if rel.endswith(".html") else txt
        # Strip CSS comments before brace balance check
        clean = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
        if clean.count("{") != clean.count("}"):
            errors.append(f"Unbalanced CSS braces in {rel}: {{={clean.count('{')} vs }}={clean.count('}')}")
        for idx, ln in enumerate(clean.splitlines(), 1):
            if "@media" in ln:
                continue
            for m in re.finditer(r"min-width\s*:\s*(\d+)px", ln):
                if int(m.group(1)) >= 380:
                    warnings.append(f"Large fixed min-width:{m.group(1)}px in {rel}:{idx}")
        if rel.endswith(".html"):
            for m in re.finditer(r'target=["\']_blank["\'][^>]{0,140}', txt):
                if "noopener" not in m.group(0):
                    warnings.append(f'target="_blank" missing rel="noopener" in {rel}')
    return {"name": "CSS Braces, Mobile Overflow & Link Safety", "checked": checked, "errors": errors, "warnings": warnings}


def check_dom_id_integrity(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    dynamic_allowlist = {"slCacheOverlay", "hpToast", "layerDropLine"}
    groups = {
        "CORE": (["index.html"], sorted(str(p.relative_to(root).as_posix()) for p in (root / "js").glob("*.js"))),
        "STUDIO": (["studio/index.html"], sorted(str(p.relative_to(root).as_posix()) for p in (root / "studio/js").glob("*.js"))),
        "SORTIR": (["sortir/index.html"], sorted(str(p.relative_to(root).as_posix()) for p in (root / "sortir/js").glob("*.js"))),
    }
    checked = 0
    for name, (htmls, jss) in groups.items():
        all_txt = "\n".join((root / f).read_text(encoding="utf-8", errors="replace") for f in htmls + jss if (root / f).exists())
        js_txt = "\n".join((root / f).read_text(encoding="utf-8", errors="replace") for f in jss if (root / f).exists())
        defined = set(re.findall(r'\bid=["\']([a-zA-Z0-9_-]+)["\']', all_txt))
        dyn_prefixes = set(re.findall(r'\bid=["\']([a-zA-Z0-9_-]+)\$\{', all_txt))
        refs = set(re.findall(r"getElementById\(\s*['\"]([a-zA-Z0-9_-]+)['\"]\s*\)", js_txt))
        refs.update(re.findall(r"\$\(\s*['\"]#([a-zA-Z0-9_-]+)['\"]\s*\)", js_txt))
        checked += len(refs)
        for rid in sorted(refs):
            if rid in defined or rid in dynamic_allowlist or any(rid.startswith(pf) for pf in dyn_prefixes):
                continue
            warnings.append(f"[{name}] DOM ID referenced but not statically defined: #{rid}")
    return {"name": "DOM ID Selector Integrity (Core/Studio/Sortir)", "checked": checked, "errors": errors, "warnings": warnings}


def check_fetch_timeout_and_polling(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    js_files = [
        p for p in sorted(root.rglob("*.js"))
        if not p.relative_to(root).as_posix().startswith(("vendor/", "studio/vendor/"))
    ]
    checked = 0
    for f in js_files:
        rel = f.relative_to(root).as_posix()
        txt = f.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"\bfetch\s*\(", txt):
            # Ignore copyGasCode string literal containing Apps Script docs/code
            ln_no = txt[:m.start()].count("\n") + 1
            ln_txt = txt.splitlines()[ln_no - 1]
            if rel == "sw.js" or "copyGasCode" in ln_txt or "UrlFetchApp" in ln_txt:
                continue
            checked += 1
            ctx = txt[max(0, m.start() - 500):min(len(txt), m.end() + 550)]
            if not any(k in ctx for k in ("signal", "AbortController", "fetchWithTimeout", "no-cors")):
                warnings.append(f"fetch() without AbortController/timeout near {rel}:{ln_no}")
        for m in re.finditer(r"setInterval\([^,]+,\s*(\d+)\s*\)", txt):
            ms = int(m.group(1))
            if ms < 5000 and ("poll" in m.group(0).lower() or "fetch" in m.group(0).lower() or "cloud" in m.group(0).lower()):
                warnings.append(f"Aggressive network polling setInterval({ms}ms) in {rel}")
    return {"name": "Fetch Timeout & Polling Quota Hygiene", "checked": checked, "errors": errors, "warnings": warnings}


def check_storage_and_blob_hygiene(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    checked = 0
    for rel in ["index.html", "sortir/js/lru-cache.js", "studio/js/studio-app.js", "js/app-events.js", "js/app-sync.js"]:
        p = root / rel
        if not p.exists():
            continue
        checked += 1
        txt = p.read_text(encoding="utf-8", errors="replace")
        if rel == "index.html":
            for m in re.finditer(r"localStorage\.getItem\(['\"]sl_side_collapsed['\"]\)", txt):
                ctx = txt[max(0, m.start() - 120):m.start()]
                if "try" not in ctx:
                    errors.append("index.html resize localStorage.getItem('sl_side_collapsed') missing try/catch")
        if rel == "sortir/js/lru-cache.js" and "revokeObjectURL" not in txt:
            errors.append("sortir/js/lru-cache.js missing URL.revokeObjectURL cleanup")
        if rel == "studio/js/studio-app.js" and "revokeStickerUrls" not in txt:
            errors.append("studio/js/studio-app.js missing revokeStickerUrls() cleanup")
        if rel == "js/app-events.js":
            if re.search(r"\bconsole\.log\s*\(", txt):
                warnings.append(f"console.log() left in {rel}")
    return {"name": "Storage Guards & Blob URL Lifecycle", "checked": checked, "errors": errors, "warnings": warnings}


def check_boot_closures_and_dead_code(root: Path) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    checked = 0
    # 1. Regression guard: _slIdlePrivacyInit must NOT be nested inside saveAiConfig
    ev = root / "js/app-events.js"
    if ev.exists():
        checked += 1
        txt = ev.read_text(encoding="utf-8", errors="replace")
        m_save = txt.find("else if (a === 'saveAiConfig')")
        m_next = txt.find("else if (a === 'loadPromptSheet')")
        if m_save != -1 and m_next != -1 and "_slIdlePrivacyInit" in txt[m_save:m_next]:
            errors.append("js/app-events.js: _slIdlePrivacyInit trapped inside saveAiConfig handler!")
    # 2. Check no debugger statements and no orphaned single-occurrence top-level JS functions
    groups = {
        "CORE": [str(p.relative_to(root).as_posix()) for p in (root / "js").glob("*.js")] + ["index.html"],
        "STUDIO": [str(p.relative_to(root).as_posix()) for p in (root / "studio/js").glob("*.js")] + ["studio/index.html"],
        "SORTIR": [str(p.relative_to(root).as_posix()) for p in (root / "sortir/js").glob("*.js")] + ["sortir/index.html"],
    }
    for gname, gfiles in groups.items():
        all_txt = "\n".join((root / f).read_text(encoding="utf-8", errors="replace") for f in gfiles if (root / f).exists())
        for f in gfiles:
            if not f.endswith(".js"):
                continue
            checked += 1
            ftxt = (root / f).read_text(encoding="utf-8", errors="replace")
            if re.search(r"\bdebugger\b", ftxt):
                errors.append(f"debugger statement left in {f}")
            for m in re.finditer(r"^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(", ftxt, re.M):
                fn = m.group(1)
                if len(re.findall(r"\b" + re.escape(fn) + r"\b", all_txt)) <= 1:
                    warnings.append(f"[{gname}] Single-occurrence top-level function {fn}() in {f}")
    return {"name": "Boot Closure Guards & Dead-Code Audit", "checked": checked, "errors": errors, "warnings": warnings}


def main() -> int:
    as_json = "--json" in sys.argv[1:]
    case_index = build_case_index(ROOT)
    results = [
        check_js_syntax(ROOT),
        check_html_inline_and_ids(ROOT),
        check_asset_paths(ROOT, case_index),
        check_esm_imports(ROOT, case_index),
        check_manifest(ROOT, case_index),
        check_sw_precache(ROOT, case_index),
        check_versions(ROOT),
        check_data_actions(ROOT),
        check_i18n_pairs(ROOT),
        check_security_hygiene(ROOT),
        check_css_undefined_vars(ROOT),
        check_css_syntax_and_overflow(ROOT),
        check_dom_id_integrity(ROOT),
        check_fetch_timeout_and_polling(ROOT),
        check_storage_and_blob_hygiene(ROOT),
        check_boot_closures_and_dead_code(ROOT),
    ]
    total_err = sum(len(r["errors"]) for r in results)
    total_warn = sum(len(r["warnings"]) for r in results)
    summary = {
        "ok": total_err == 0,
        "total_errors": total_err,
        "total_warnings": total_warn,
        "checks": results,
    }
    if as_json:
        print(json.dumps(summary, indent=2, ensure_ascii=False))
    else:
        print("============================================================")
        print("  Smart FG — Extreme Web App Auditor (check_web_app.py)")
        print("============================================================")
        for r in results:
            status = "PASS" if not r["errors"] else "FAIL"
            extra = ""
            if "version" in r and r["version"]:
                extra = f" [v{r['version']}]"
            elif "inline_scripts" in r:
                extra = f" [inline={r['inline_scripts']}, dup_ids={r['dup_ids']}]"
            elif "handled" in r:
                extra = f" [emitted={r['checked']}, handled={r['handled']}]"
            elif "esm" in r:
                extra = f" [classic={r['classic']}, esm={r['esm']}]"
            print(f"[{status}] {r['name']} (checked={r['checked']}){extra}")
            for w in r["warnings"]:
                print(f"   WARN : {w}")
            for e in r["errors"]:
                print(f"   ERROR: {e}")
        print("------------------------------------------------------------")
        print(f"RESULT: {'PASS' if total_err == 0 else 'FAIL'} | errors={total_err} | warnings={total_warn}")
    return 0 if total_err == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())