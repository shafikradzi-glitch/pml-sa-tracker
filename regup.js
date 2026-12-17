/* Register Upload: reads the weekly PML document register export (PML-DOCREG .xlsx) in the browser
   and links its System Assurance documents to deliverables (DL IDs) and CMC1 gate cells.
   Same rules as the desktop scripts (_scripts/docreg_map.py, gate_cmp.py, build.py). No external library. */
(function (root) {
'use strict';

/* ---------- minimal .xlsx reader (zip + XML) ---------- */
async function inflateRaw(bytes) {
  const ds = new DecompressionStream('deflate-raw');
  const out = new Response(new Blob([bytes]).stream().pipeThrough(ds));
  return new Uint8Array(await out.arrayBuffer());
}
async function unzip(buf, want) {
  const b = new Uint8Array(buf), dv = new DataView(buf);
  let e = b.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This file is not an Excel .xlsx file.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = {}, td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const fl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(b.subarray(p + 46, p + 46 + fl));
    p += 46 + fl + xl + cl;
    if (!want(name)) continue;
    const ds = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const raw = b.subarray(ds, ds + csize);
    files[name] = method === 0 ? raw : await inflateRaw(raw);
  }
  return files;
}
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unx = s => s.indexOf('&') < 0 ? s : s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, c) => c[0] === '#' ? String.fromCodePoint(c[1] === 'x' || c[1] === 'X' ? parseInt(c.slice(2), 16) : +c.slice(1)) : (ENT[c] ?? m));
const tText = x => { let s = '', m; const re = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g; while ((m = re.exec(x))) s += m[1]; return unx(s); };
const colNo = r => { let n = 0; for (const ch of r) { const c = ch.charCodeAt(0); if (c < 65 || c > 90) break; n = n * 26 + c - 64; } return n - 1; };

/* Returns the first worksheet as an array of row arrays (strings or numbers). */
async function readXlsx(buf) {
  const td = new TextDecoder();
  const f = await unzip(buf, n => n === 'xl/sharedStrings.xml' || n === 'xl/workbook.xml' || n === 'xl/_rels/workbook.xml.rels' || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  let sheet = 'xl/worksheets/sheet1.xml';
  try { // first sheet in workbook order
    const wb = td.decode(f['xl/workbook.xml']), rels = td.decode(f['xl/_rels/workbook.xml.rels']);
    const rid = /<(?:\w+:)?sheet\b[^>]*\br:id="([^"]+)"/.exec(wb)[1];
    const tgt = new RegExp('<Relationship\\b[^>]*Id="' + rid + '"[^>]*Target="([^"]+)"').exec(rels) || new RegExp('<Relationship\\b[^>]*Target="([^"]+)"[^>]*Id="' + rid + '"').exec(rels);
    if (tgt) sheet = 'xl/' + tgt[1].replace(/^\/?xl\//, '').replace(/^\//, '');
  } catch (e) {}
  if (!f[sheet]) sheet = Object.keys(f).find(k => k.startsWith('xl/worksheets/'));
  if (!f[sheet]) throw new Error('No worksheet found in this file.');
  const ss = [];
  if (f['xl/sharedStrings.xml']) { const x = td.decode(f['xl/sharedStrings.xml']); const re = /<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>|<(?:\w+:)?si\s*\/>/g; let m; while ((m = re.exec(x))) ss.push(m[1] ? tText(m[1]) : ''); }
  const x = td.decode(f[sheet]); const rows = [];
  const rre = /<(?:\w+:)?row\b[^>]*>([\s\S]*?)<\/(?:\w+:)?row>/g, cre = /<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g; let rm;
  while ((rm = rre.exec(x))) {
    const row = []; let cm, ci = 0; cre.lastIndex = 0;
    while ((cm = cre.exec(rm[1]))) {
      const at = cm[1], body = cm[2] || '';
      const r = /\br="([A-Z]+)\d+"/.exec(at); if (r) ci = colNo(r[1]);
      const t = (/\bt="(\w+)"/.exec(at) || [])[1];
      const v = /<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(body);
      let val = null;
      if (t === 's') val = v ? ss[+v[1]] : null;
      else if (t === 'inlineStr') val = tText(body);
      else if (t === 'str' || t === 'e') val = v ? unx(v[1]) : null;
      else if (t === 'b') val = v ? v[1] === '1' : null;
      else val = v ? +v[1] : null;
      row[ci++] = val;
    }
    rows.push(row);
  }
  return rows;
}

/* ---------- mapping rules (same as docreg_map.py) ---------- */
const SA = /system assurance|hazard|\bRAMS?\b|reliability|maintainab|FMECA|failure mode|\bSIL\b|safety integrity|system safety|design safety|deterministic safety|safety critical|independent safety|cyber|information security|software|\bEMC\b|\bEMI\b|electromagnetic|requirements? (management|verification)|verification and validation|configuration management|FRACAS|failure reporting|quantitative risk|design assurance|assurance review|master deliverables|SA, RM|SA & RM|SA RM|stray current|earthing.*(report|plan|calculation)|soil resistivity|step and touch|system assurance records|risk management plan|system integration management/i;
const EX = /safety, health|health and environment|fire safety|HIRARC|SAFE WORK|occupational|traffic management safety|material submission|safety and health|incident investigation|STRUCTURAL ELEMENTS|MONTHLY PROGRESS REPORT FOR/i;
const gcode = st => { const s = st || ''; if (s.startsWith('Code 1')) return 'Code 1'; if (s.startsWith('Code 2')) return 'Code 2'; if (s.startsWith('Code 3') || s.startsWith('Rejected') || s.startsWith('Objection')) return 'Code 3'; if (s.startsWith('Awaiting')) return 'Under review'; if (s.startsWith('No Objection')) return 'Code 1'; return 'For information'; };
const APPST = { 'Code 1': 'Accepted', 'Code 2': 'Accepted with comments', 'Code 3': 'Comments to address', 'Under review': 'Under review' };
const RANK = { 'Code 3': 0, 'Under review': 1, 'Code 2': 2, 'Code 1': 3 };
function wp(t) {
  const T = t.toUpperCase(); let m;
  if (/SRS-G01|ALIGNMENT, PILING/.test(T)) return 'SRS-G01';
  if (/NOISE AND VIBRATION|NOISE & VIBRATION|NOISE BARRIER/.test(T)) return 'Noise & Vibration';
  if ((m = /V00([1-6])/.exec(T))) return 'Station V00' + m[1];
  if (/JALAN UNIVERSITI|BATU UBAN/.test(T)) return 'Station V003';
  if (/SUNGAI NIBONG|BUKIT JAMBUL/.test(T)) return 'Station V004';
  if (/JALAN TENGAH|FIZ NORTH/.test(T)) return 'Station V005';
  if (/DEPOT|D02D/.test(T)) return 'Depot';
  if (T.includes('VIADUCT')) return 'Viaduct';
  if (/\(STATIONS\)/.test(T)) return 'Stations (all)';
  return '';
}
const SUB = [[/UNINTERRUPTED POWER/, '16a', null], [/ENVIRONMENT/, '14', '23'], [/FIRE DETECTION/, '15', '24'], [/ELECTRICAL/, '16', '25'], [/COLD WATER|DEWATERING/, '17', '26'], [/ELECTRONIC ACCESS/, '18', '27'], [/BUILDING MANAGEMENT/, '19', '28'], [/LIFT/, '20', '29']];
const TYPES = [
  [/SYSTEM ASSURANCE AUDITING PLAN/, null, [], ['DL-187']],
  [/SYSTEM ASSURANCE PLAN/, null, ['DL-021'], ['DL-152']],
  [/RAM MANAGEMENT PLAN/, null, ['DL-021'], ['DL-152']],
  [/SYSTEM SAFETY PLAN/, null, ['DL-113'], ['DL-152', 'DL-261']],
  [/REQUIREMENTS? MANAGEMENT PLAN/, null, ['DL-024'], ['DL-154']],
  [/^VERIFICATION AND VALIDATION PLAN/, null, [], ['DL-239']],
  [/^CONFIGURATION MANAGEMENT PLAN/, null, [], ['DL-242']],
  [/INFORMATION SECURITY PLAN/, null, ['DL-063'], ['DL-193']],
  [/SOFTWARE QUALITY ASSURANCE, SOFTWARE CONFIGURATION/, null, ['DL-001', 'DL-002', 'DL-003'], ['DL-132', 'DL-133', 'DL-134']],
  [/DEMONSTRATION PLAN/, null, ['DL-052'], ['DL-182']],
  [/DESIGN ASSURANCE PLAN/, null, ['DL-124'], []],
  [/FRACAS|FAILURE REPORTING/, null, ['DL-055'], ['DL-185']],
  [/ISA\) PLAN|INDEPENDENT SAFETY ASSESSMENT PLAN|INDEPENDENT SAFETY ASSESSMENT \(ISA\) PLAN/, '32', ['DL-267'], []],
  [/ISA\) REPORT|INDEPENDENT SAFETY ASSESSMENT REPORT/, '33', ['DL-060', 'DL-129'], ['DL-190']],
  [/DESIGN SAFETY REPORT AND HAZARD LOG|DESIGN SAFETY REPORT/, null, ['DL-126', 'DL-127'], []],
  [/OPERATIONAL HAZARD LOG/, '1', ['DL-031'], ['DL-161']],
  [/PRELIMINARY HAZARD ANALYSIS/, '3', ['DL-032'], ['DL-162']],
  [/INTERFACE HAZARD ANALYSIS/, '4', ['DL-033'], ['DL-163']],
  [/OPERATION(AL)? (&|AND) SUPPORT HAZARD/, '6', ['DL-035'], ['DL-165']],
  [/SYSTEM HAZARD ANALYSIS/, '5', ['DL-034'], ['DL-164']],
  [/DETERMINISTIC SAFETY/, '7', ['DL-036'], ['DL-166']],
  [/QUANTITATIVE RISK/, '8', ['DL-037'], ['DL-167']],
  [/SYSTEM SAFETY REPORT/, '9', ['DL-058'], ['DL-188']],
  [/SIL ASSESSMENT|SAFETY INTEGRITY LEVEL/, '10', ['DL-039'], ['DL-169']],
  [/SAFETY CRITICAL ITEM/, '11', ['DL-040'], ['DL-170']],
  [/MAINTA[I]?NABILITY DEMONSTRATION REPORT/, '31', ['DL-049'], ['DL-179']],
  [/DEMONSTRATION REPORT/, '30', ['DL-054'], ['DL-184']],
  [/FAILURE MODE|FMECA/, '21', ['DL-043'], ['DL-173']],
  [/RAMS? ANALYSIS|RELIABILITY, AVAILABILITY,? AND MAINTAINABILITY (\(RAM\) )?ANALYSIS|RELIABILITY, AVAILABILITY AND MAINTAINABILITY ANALYSIS/, '12', ['DL-042'], ['DL-172']],
  [/SOFTWARE VERIFICATION AND VALIDATION REPORT/, '34', ['DL-005'], ['DL-136']],
  [/SOFTWARE RELEASE NOTES/, '35', ['DL-006'], ['DL-137']],
  [/SOFTWARE AUDIT/, '36', ['DL-007'], ['DL-138']],
  [/(REQUIREMENT|DESIGN) VERIFICATION AND VALIDATION REPORT/, '2', ['DL-027', 'DL-130'], ['DL-240']],
  [/SYSTEM ASSURANCE REVIEW|SYSTEM ASSURANCE RECORDS/, '37', ['DL-029'], ['DL-159']],
  [/EARTHING AND LIGHTNING PROTECTION SYSTEM DESIGN REPORT/, null, ['DL-098'], []],
  [/HAZOP WORKSHOP/, null, ['DL-030'], ['DL-160']],
  [/SA,? (&|AND)? ?RM|SA RM|SYSTEM ASSURANCE (&|AND) REQUIREMENT MANAGEMENT|SYSTEM ASSURANCE AND REQUIREMENT|RM SOFTWARE TOOL|HAZARD REVIEW AND V&V/, null, ['DL-028'], ['DL-158']],
  [/MASTER DELIVERABLES LIST/, null, [], []],
];
function classify(t) {
  const T = t.toUpperCase().replace(/\s+/g, ' ').trim();
  for (const [rx, g, c, s] of TYPES) {
    if (!rx.test(T)) continue;
    let gi = g;
    if (gi === '12' || gi === '21') for (const [srx, a, b] of SUB) if (srx.test(T)) { const sub = gi === '12' ? a : b; if (sub) gi = sub; break; }
    return { ok: true, gi, c, s };
  }
  return { ok: false, gi: null, c: [], s: [] };
}
const NEED = { date: 'Date recorded', no: 'Document No.', title: 'Document title', status: 'Review status', rev: 'Rev', type: 'Type', by: 'From company', pkg: 'Work Package', dd: 'Document/ Drawing' };
const xlDate = v => { if (v == null || v === '') return ''; if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); } const s = String(v); const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s) || /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(s); if (!m) return ''; return m[1].length === 4 ? `${m[1]}-${m[2]}-${m[3]}` : `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; };
const revS = v => v == null ? '' : typeof v === 'number' ? String(v).padStart(2, '0') : String(v).trim();

/* rows (array of arrays, header row first somewhere near the top) -> mapping result */
function mapRegister(rows, gateWps) {
  const hi = rows.slice(0, 15).findIndex(r => r && r.some(c => c === 'Document No.') && r.some(c => c === 'Document title'));
  if (hi < 0) throw new Error('Could not find the "Document No." and "Document title" columns. Please upload the PML-DOCREG export from the document register.');
  const H = rows[hi].map(c => String(c ?? '').trim()), ix = {};
  const miss = [];
  for (const [k, h] of Object.entries(NEED)) { ix[k] = H.indexOf(h); if (ix[k] < 0) miss.push(h); }
  if (miss.length) throw new Error('These columns are missing from the file: ' + miss.join(', ') + '.');
  const by = new Map(); let total = 0, latest = '';
  for (let i = hi + 1; i < rows.length; i++) {
    const r = rows[i]; if (!r) continue;
    const no = r[ix.no]; if (!no) continue; total++;
    const dv = r[ix.date]; const dnum = typeof dv === 'number' ? dv : 0; const d = xlDate(dv); if (d > latest) latest = d;
    const t = String(r[ix.title] || '');
    if (r[ix.dd] !== 'DOC' || !SA.test(t) || EX.test(t)) continue;
    const o = { no: String(no).trim(), t, st: r[ix.status] || '', rev: revS(r[ix.rev]), d, dn: dnum || d, type: r[ix.type] || '', by: r[ix.by] || '', pkg: r[ix.pkg] || '' };
    (by.get(o.no) || by.set(o.no, []).get(o.no)).push(o);
  }
  const docs = [];
  for (const [no, v] of by) {
    v.sort((a, b) => a.rev < b.rev ? -1 : a.rev > b.rev ? 1 : a.dn < b.dn ? -1 : a.dn > b.dn ? 1 : 0);
    const L = v[v.length - 1], F = v[0];
    const t = L.t.replace(/\s+/g, ' ').trim();
    const pk = L.pkg;
    const k = classify(t);
    const info = L.type === 'MOM' || L.type === 'LST' || String(L.st).startsWith('Un-Restrained');
    docs.push({ no, t, pkg: pk, wp: pk === 'CMC1' ? wp(t) : '', gate: pk === 'CMC1' && !info ? k.gi : null,
      dls: pk === 'STC' ? k.s : pk === 'CMC1' ? k.c : [], rev: L.rev, st: L.st, c: gcode(L.st), d: L.d, first: F.d,
      h: v.map(x => `R${x.rev} ${gcode(x.st)}`).join(' > '), hs: v.map(x => [x.rev, x.d, gcode(x.st)]), info, by: L.by, ok: k.ok });
  }
  docs.sort((a, b) => a.no.localeCompare(b.no));
  // per deliverable
  const byDL = {};
  for (const o of docs) for (const id of o.dls) (byDL[id] = byDL[id] || []).push(o);
  const dl = {};
  for (const [id, arr] of Object.entries(byDL)) {
    arr.sort((a, b) => (a.info - b.info) || a.wp.localeCompare(b.wp) || a.no.localeCompare(b.no));
    const sub = arr.filter(o => !o.info);
    let regst = '';
    if (sub.length) { const w = sub.reduce((m, o) => (RANK[o.c] ?? 1) < (RANK[m.c] ?? 1) ? o : m); regst = APPST[w.c] || 'Submitted'; }
    dl[id] = { regst, docs: arr.map(o => ({ no: o.no, t: o.t, wp: o.wp, rev: o.rev, st: o.st, c: o.info ? 'For information' : o.c, d: o.d, h: o.h, hs: o.hs, info: o.info })) };
  }
  // per CMC1 gate cell (same as gate_cmp.py)
  const cells = {};
  const W = gateWps || [];
  for (const o of docs) if (o.pkg === 'CMC1' && o.gate && W.includes(o.wp)) (cells[o.gate + '|' + o.wp] = cells[o.gate + '|' + o.wp] || []).push(o);
  const lw = docs.filter(o => o.no.endsWith('REP-000518'));
  if (lw.length) for (const w of W) if ((w.startsWith('Station') || w === 'Depot') && !cells['4|' + w]) cells['4|' + w] = lw.slice();
  const gate = {};
  for (const [key, v] of Object.entries(cells)) {
    v.sort((a, b) => (RANK[a.c] ?? 1) - (RANK[b.c] ?? 1));
    gate[key] = { c: v[0].c, docs: v.map(o => `${o.no} R${o.rev} (${o.h})`).join('; ') };
  }
  const unlinked = docs.filter(o => (o.pkg === 'CMC1' || o.pkg === 'STC') && !o.info && !o.dls.length).map(o => ({ no: o.no, t: o.t, rev: o.rev, c: o.c, d: o.d }));
  const snap = {}; for (const o of docs) snap[o.no] = [o.rev, o.c, o.t.slice(0, 120), o.dls.join(' ')];
  return { total, latest, sa: docs.length, dl, gate, unlinked, snap };
}

/* what changed between two uploads (snap maps: no -> [rev, code, title, dls]) */
function diffSnaps(a, b) {
  const out = [];
  for (const [no, [rev, c, t, dls]] of Object.entries(b)) {
    const p = a[no];
    if (!p) out.push({ k: 'new', no, t, rev, c, dls });
    else if (p[0] !== rev) out.push({ k: 'rev', no, t, rev, c, prev: `R${p[0]} ${p[1]}`, dls });
    else if (p[1] !== c) out.push({ k: 'code', no, t, rev, c, prev: p[1], dls });
  }
  for (const [no, p] of Object.entries(a)) if (!b[no]) out.push({ k: 'gone', no, t: p[2], rev: p[0], c: p[1], dls: p[3] });
  return out;
}

root.RegUp = { readXlsx, mapRegister, diffSnaps, gcode };
})(typeof window !== 'undefined' ? window : globalThis);
