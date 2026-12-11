"""Regenerate data.json from the SA deliverables register workbook.

Usage: python tools/build_data.py "PML SA Deliverables Register v1.3 (CMC1 + STC).xlsx"
Reads the "Deliverables Register" and "Roles & Approvals" sheets and writes data.json at the repo root.
After running, bump the cache name in sw.js so installed apps pick up the change.
"""
import json, sys, pathlib
import openpyxl

src = sys.argv[1]
wb = openpyxl.load_workbook(src, read_only=True)
rows = list(wb["Deliverables Register"].iter_rows(values_only=True))
h = rows[0]
out = []
for r in rows[1:]:
    if not r[0]:
        continue
    d = dict(zip(h, r))
    s = lambda k: str(d[k]).strip() if d.get(k) is not None else ""
    out.append({
        "id": s("ID"), "pkg": s("Package"), "doc": s("Source document"), "clause": s("Clause ref"),
        "name": s("Deliverable"), "type": s("Type"), "st": [s(k) for k in h[6:13]],
        "due": s("Due / trigger"), "freq": s("Frequency / updates"), "resp": s("Responsible (prepares)"),
        "rev": s("Reviewer / acceptance"), "notes": s("Notes and gaps"), "ref": s("Linked submission ref"), "regst": s("Status") if s("Status") not in ("", "Not started") else "",
    })
# Roles & Approvals sheet (register v1.3+): who prepares, reviews and accepts/approves
if "Roles & Approvals" in wb.sheetnames:
    rr = list(wb["Roles & Approvals"].iter_rows(values_only=True))
    rh = rr[0]
    R = {r[0]: dict(zip(rh, r)) for r in rr[1:] if r[0]}
    for o in out:
        x = R.get(o["id"])
        if not x:
            continue
        g = lambda k: str(x[k]).strip() if x.get(k) not in (None, "-") else ""
        o["resp"] = g("Prepares (responsible)") or o["resp"]
        o["rev"] = g("Accepts / approves") or o["rev"]
        o["ro"] = {"disc": g("Discipline"), "inp": g("Inputs from"), "int": g("Internal review and sign-off before submission"),
                   "ind": g("Independent assessment"), "rvw": g("Reviews (Employer side)"), "dec": g("Decision type"),
                   "basis": g("Basis for decision type"), "chk": g("Check with ER"), "gate": g("Stage gate")}
dest = pathlib.Path(__file__).resolve().parent.parent / "data.json"
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Wrote {len(out)} deliverables to {dest}")

# Document Register Links sheet (register v1.5+): SA documents found in the PML document register
if "Document Register Links" in wb.sheetnames:
    lr = list(wb["Document Register Links"].iter_rows(values_only=True)); lh = lr[0]
    by = {}
    for r in lr[1:]:
        x = dict(zip(lh, r))
        by.setdefault(x["ID"], []).append({"no": x["Document No."], "t": x["Document title"], "wp": x["Work package"] or "", "rev": x["Latest rev"],
            "st": x["Latest review status"], "c": x["Code"], "d": x["Latest date"], "h": x["Revision history"], "info": x["Kind"] != "Submission"})
    for o in out:
        if o["id"] in by: o["docs"] = by[o["id"]]
    pathlib.Path(dest).write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Linked register documents for", sum(1 for o in out if o.get("docs")), "deliverables")
