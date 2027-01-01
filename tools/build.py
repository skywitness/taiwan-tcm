#!/usr/bin/env python3
"""檢查 data/countries/*.json 與 data/general.json，合併成網站讀取的 data/site.json。
用法：python3 tools/build.py"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORDER = "tw cn hk mo sg my th vn kr jp au nz us ca uk de ch pt za".split()
SECTIONS = ("legal", "qualification", "insurance", "history", "clinics")
STATUS = {"statutory", "subnational", "partial", "voluntary", "physician"}
COVER = {"broad", "partial", "narrow", "none", "unknown"}
AVAIL = {"open_data", "partial_list", "lookup_only", "none"}
errors = []


def check(ok, msg):
    if not ok:
        errors.append(msg)


def check_src(where, src, ids):
    check(src, f"{where}：沒有來源")
    for s in src:
        check(s in ids, f"{where}：找不到來源 {s}")


countries = []
for cid in ORDER:
    c = json.loads((ROOT / "data/countries" / f"{cid}.json").read_text("utf-8"))
    ids = {s["id"] for s in c["sources"]}
    check(len(ids) == len(c["sources"]), f"{cid}：來源編號重複")
    check(c["id"] == cid and c["status"] in STATUS, f"{cid}：管理方式不明")
    check(c["cover"]["level"] in COVER and c["clinic_data"]["availability"] in AVAIL, f"{cid}：分類不明")
    for name in SECTIONS:
        for item in c["sections"][name]:
            check_src(f"{cid}/{name}/{item['text'][:12]}", item["src"], ids)
    for n in c["numbers"]:
        check(isinstance(n["value"], (int, float)) and n["as_of"], f"{cid}/{n['label_zh']}：數字或日期不完整")
        check_src(f"{cid}/{n['label_zh']}", n["src"], ids)
    labels = [n["label_zh"] for n in c["numbers"]]
    check(all(p in labels for p in c["primary"]), f"{cid}：主要數字不存在")
    for s in c["sources"]:
        check(s["url"] == "" or s["url"].startswith("https://") or s["url"].startswith("http://"), f"{cid}/{s['id']}：網址格式")
    check(not re.search(r"evidence|phone", json.dumps(c, ensure_ascii=False)), f"{cid}：含不該公開的欄位")
    countries.append(c)

g = json.loads((ROOT / "data/general.json").read_text("utf-8"))
gids = {s["id"] for s in g["sources"]}
for item in [i for e in g["evidence"] for i in e["items"]] + g["safety"] + g["who"]:
    check_src(item["text"][:12], item["src"], gids)

if errors:
    sys.exit("\n".join(errors))
out = {"countries": countries, **g}
(ROOT / "data/site.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), "utf-8")
print(f"{len(countries)} 個國家和地區，{sum(len(c['sources']) for c in countries) + len(gids)} 筆來源")
