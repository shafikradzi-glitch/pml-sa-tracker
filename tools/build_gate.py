"""Build gate.json (CMC1 Gate 1/2 review status per work package) from the
"CMC1 Gate" sheet of PML SA and RM Deliverables.xlsx.

Usage: python tools/build_gate.py "PML SA and RM Deliverables.xlsx"
gate.json is the starting point; changes made in the app are kept on the device.
After running, bump the cache name in sw.js.
"""
import json, re, sys, pathlib
import openpyxl

ws = openpyxl.load_workbook(sys.argv[1], data_only=True)["CMC1 Gate"]
rows = [list(r) for r in ws.iter_rows(values_only=True)]
clean = lambda v: re.sub(r"\s+", " ", str(v)).strip() if v not in (None, "") else ""

hi = next(i for i, r in enumerate(rows) if any(clean(c) == "SRS-G01" for c in r))
cols = [j for j, c in enumerate(rows[hi]) if clean(c)][:10]
wps = [{"id": clean(rows[hi][j]), "gate": clean(rows[hi - 1][j]), "by": clean(rows[hi + 1][j])} for j in cols]
rem_col = cols[-1] + 1

def cell(v):
    t = clean(v)
    m = re.search(r"CODE\s*([123])", t, re.I)
    if m:
        extra = clean(re.sub(r"CODE\s*[123]", "", t, flags=re.I))
        return {"c": "Code " + m.group(1), **({"n": extra} if extra else {})}
    tl = t.lower()
    if tl.startswith("sub-item"): return {"c": "Sub-items"}
    if tl.startswith("refer item"): return {"c": "See item " + t.split()[-1]}
    if tl.startswith("duplicate"): return {"c": "Duplicate"}
    if tl.startswith("n.a"): return {"c": "N/A", **({"n": "Not required for Gate 1"} if "gate" in tl else {})}
    return {"c": t or "N/A"}

items, parent = [], None
for r in rows[hi + 2:]:
    no = clean(r[0])
    if not re.match(r"^\d+(\.0)?[a-z]?$", no): continue
    no = no.replace(".0", "")
    name = clean(r[1]).rstrip(":").strip()
    codes = [cell(r[j]) for j in cols]
    rem = " ".join(clean(c) for c in r[rem_col:] if clean(c))
    star = name.endswith("*")
    it = {"no": no, "name": name.rstrip("*").strip(), "codes": codes}
    if rem: it["rem"] = rem
    if star: parent = no
    # 14-20 are sub-items of 12 (RAM Analysis); 23-29 of 21 (FMECA)
    n = int(re.match(r"\d+", no).group())
    if 13 <= n <= 20: it["of"] = "12"
    elif 22 <= n <= 29: it["of"] = "21"
    items.append(it)

out = {"title": "CMC1 Summary Status for Gate 1 & Gate 2 (Viaduct, SRS-G01, N&V, Stations, Depot)",
       "source": pathlib.Path(sys.argv[1]).name, "wps": wps, "items": items}
dest = pathlib.Path(__file__).resolve().parent.parent / "gate.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding="utf-8")
print(f"Wrote {len(items)} items x {len(wps)} work packages to {dest}")
