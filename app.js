{
'use strict';
const KEY = 'saTracker.v1';
const STAGES = ['Concept', 'PD', 'PFD', 'FD', 'IFC', 'C/T&C', 'DLP'];
const STAGE_FULL = ['Conceptual / Updated Concept Design', 'Preliminary Design', 'Pre-Final Design', 'Final Design', 'Issued for Construction', 'Construction, Testing and Commissioning', 'Defects Liability Period'];
const STATUS = [
  ['Not started', '#9aa8b8'],
  ['In preparation', '#4fb3e8'],
  ['Submitted', '#2a6fdb'],
  ['Under review', '#8a63d2'],
  ['Comments to address', '#ff7a1a'],
  ['Accepted with comments', '#8fd19e'],
  ['Accepted', '#2e9e5b'],
  ['Not applicable', '#cfd6de']
];
const DEC = [['Approval', 'Formal approval needed (spec says "for Approval")'], ['Acceptance', 'Formal acceptance needed (spec says "for Acceptance")'], ['Review', 'Submitted for review or comment only'], ['Information', 'For information or record; no formal acceptance'], ['Monitor / witness', 'Employer monitors or witnesses; no submission decision'], ['Not stated', 'The spec gives no decision type; confirm with the ER (assume Acceptance)']];
const DECCOL = { 'Approval': '#2a6fdb', 'Acceptance': '#2e9e5b', 'Review': '#8a63d2', 'Information': '#9aa8b8', 'Monitor / witness': '#9aa8b8', 'Not stated': '#ff7a1a' };
const ro = d => d.ro || {};
const indOf = d => { const t = ro(d).ind || ''; const a = []; if (/^ISA|; ISA/.test(t)) a.push('ISA'); if (/ICSA/.test(t)) a.push('ICSA'); if (/Software Assessor/.test(t)) a.push('Independent Software Assessor'); if (/third party/i.test(t)) a.push('Third party'); if (/IAAC/.test(t)) a.push('IAAC'); return a.length ? a : ['None']; };
const DONE = new Set(['Submitted', 'Under review', 'Accepted with comments', 'Accepted', 'Not applicable']);
const OK = new Set(['Accepted with comments', 'Accepted']);
const SLBL = { 'Comments to address': 'Comments to address (Code 3)', 'Accepted with comments': 'Accepted with comments (Code 2)', 'Accepted': 'Accepted (Code 1)' };
const sl = s => SLBL[s] || s;
const REVIEW = [['Code 1', 'Approved / accepted. Shown as "Accepted" in the deliverables list. Needed for the Final gate.'], ['Code 2', 'Accepted with comments. Shown as "Accepted with comments". Minimum to pass a design gate (STC GS G17.1.6.12).'], ['Code 3', 'Rejected or not accepted: revise and resubmit. Shown as "Comments to address".']];
const COL = Object.fromEntries(STATUS);
const CODES = [['O', 'Original (first) submission'], ['U', 'Updated submission (revision of an earlier one)'], ['OD', 'On demand: submit when the Employer / ER asks'], ['O/U', 'Original or update, depending on what has been submitted before'], ['–', 'Not required at this stage']];
const GLOSS = {
  'PML': 'Project name prefix used for the MRT line packages', 'CMC1': 'Contract package CMC1', 'STC': 'Contract package STC',
  'GS': 'General Specification', 'PS': 'Particular Specification', 'App.': 'Appendix',
  'SA': 'Systems Assurance', 'RM': 'RAM Management', 'RAM': 'Reliability, Availability and Maintainability', 'RAMS': 'Reliability, Availability, Maintainability and Safety',
  'ER': "Employer's Representative", 'ISA': 'Independent Safety Assessor', 'ICSA': 'Independent Cybersecurity Assessor', 'SAM': 'Systems Assurance Manager', 'SAMs': 'Systems Assurance Managers', 'SAE': 'Systems Assurance Engineer', 'RMM': 'RAM Manager', 'RME': 'RAM Engineer', 'CM': 'Cybersecurity Manager', 'CV': 'Curriculum vitae', 'CVs': 'Curricula vitae', 'LoA': 'Letter of Acceptance (contract award)', 'PDP': 'Project Delivery Partner',
  'IFC': 'Issued for Construction', 'T&C': 'Testing and Commissioning', 'DLP': 'Defects Liability Period', 'FAT': 'Factory Acceptance Test', 'PAT': 'Partial Acceptance Test (expansion to confirm in spec)', 'SAT': 'Site Acceptance Test', 'SIT': 'System Integration Test', 'V&V': 'Verification and Validation',
  'SW': 'Software', 'SQA': 'Software Quality Assurance', 'SQAP': 'Software Quality Assurance Plan', 'SRS': 'Software Requirements Specification', 'SIL': 'Safety Integrity Level', 'SSIL': 'Software Safety Integrity Level',
  'IT': 'Information Technology', 'InfoSec': 'Information Security', 'ISP': 'Information Security Plan', 'ISMS': 'Information Security Management System', 'CRS': 'Cybersecurity Requirements Specification', 'SL': 'Security Level (SL-T = target security level, IEC 62443)', 'IP': 'Internet Protocol',
  'EMC': 'Electromagnetic Compatibility', 'EMI': 'Electromagnetic Interference', 'EMF': 'Electromagnetic Field', 'EM': 'Electromagnetic', 'MCMC': 'Malaysian Communications and Multimedia Commission', 'LP': 'Lightning Protection', 'LPS': 'Lightning Protection System', 'LV': 'Low Voltage',
  'PHA': 'Preliminary Hazard Analysis', 'SHA': 'System Hazard Analysis', 'IHA': 'Interface Hazard Analysis', 'O&SHA': 'Operating and Support Hazard Analysis', 'HAZOP': 'Hazard and Operability Study', 'FMECA': 'Failure Modes, Effects and Criticality Analysis', 'QRA': 'Quantitative Risk Assessment', 'DSA': 'Deterministic Safety Assessment', 'SSR': 'System Safety Report', 'SAR': 'System Assurance Review', 'SAP': 'System Assurance Plan',
  'SCIL': 'Safety Critical Items List', 'RCIL': 'Reliability Critical Items List', 'FRACAS': 'Failure Reporting, Analysis and Corrective Action System', 'FRB': 'Failure Review Board', 'RDT': 'Reliability Demonstration Test', 'MDT': 'Maintainability Demonstration Test', 'RMDTP': 'Reliability & Maintainability Demonstration Test Plan and Procedure', 'MTBF': 'Mean Time Between Failures', 'KPI': 'Key Performance Indicator', 'CMMS': 'Computerised Maintenance Management System',
  'STVP': 'Safety Test and Validation Plan', 'STVR': 'Safety Test and Validation Report', 'STVL': 'Safety Test and Validation List', 'IAAC': 'Independent assessment certificate body (expansion not given in the register)',
  'NCR': 'Non-Conformance Report', 'OBS': 'Observation', 'ISO': 'International Organization for Standardization', 'IEC': 'International Electrotechnical Commission', 'EN': 'European Norm (standard)',
  'S&TCS': 'Signalling and Train Control System', 'APG': 'Automatic Platform Gates', 'ET': 'Electric Trains', 'DE': 'Depot Equipment', 'TWK': 'Trackwork', 'MV': 'Maintenance Vehicles', 'RSS': 'Scope code from GS Table G17-1 (expansion not given in the register)', 'OWC': 'Term used in the spec (expansion not given in the register)'
};
const GKEYS = Object.keys(GLOSS).sort((a, b) => b.length - a.length);
const STAGE_KEY = STAGES.map((s, i) => [s, STAGE_FULL[i]]);
function shortsIn(d) {
  const txt = [d.pkg, d.doc, d.clause, d.name, d.due, d.freq, d.resp, d.rev, d.notes].join(' ');
  const found = new Set();
  for (const k of GKEYS) { const re = new RegExp('(^|[^A-Za-z0-9&])' + k.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&') + '(?=$|[^A-Za-z0-9&])'); if (re.test(txt)) found.add(k); }
  return [...found].sort();
}
const keyRows = arr => arr.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
function openLegend() {
  $('#menu').innerHTML = `<div class="sh"><h2>Key and abbreviations</h2><button class="x" data-close aria-label="Close">×</button></div><div class="sb">
    <h3 class="kh">Submission codes in the stage boxes</h3><dl class="kv">${keyRows(CODES)}</dl>
    <h3 class="kh">Line diagram on each card</h3><dl class="kv"><dt>Filled stop</dt><dd>An original (O) or on-demand (OD) submission is due at that stage</dd><dt>Ring</dt><dd>An updated (U) submission is due at that stage</dd><dt>Grey stop</dt><dd>Nothing due at that stage</dd></dl>
    <h3 class="kh">Design stages</h3><dl class="kv">${keyRows(STAGE_KEY)}</dl>
    <h3 class="kh">Decision needed (who accepts or approves)</h3><dl class="kv">${keyRows(DEC)}</dl>
    <h3 class="kh">ER review codes</h3><dl class="kv">${keyRows(REVIEW)}</dl>
    <h3 class="kh">Statuses</h3><dl class="kv">${STATUS.map(([s, c]) => `<dt><span class="dot" style="background:${c}"></span></dt><dd>${esc(sl(s))}</dd>`).join('')}<dt>Overdue</dt><dd>Planned submission date has passed and it is not yet submitted, accepted or N/A</dd></dl>
    <h3 class="kh">Abbreviations</h3><dl class="kv">${keyRows(Object.entries(GLOSS).sort((a, b) => a[0].localeCompare(b[0])))}</dl>
  </div>`;
  $('#menu').showModal();
}

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtD = s => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };

let DATA = [];
let ED = {};
try { ED = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ED = {}; }
const F = { q: '', pkg: 'All', status: '', doc: '', stage: '', type: '', resp: '', disc: '', dec: '', acc: '', ind: '', chk: false, late: false, behind: false, mine: false };
let sortBy = 'id', view = 'list', undo = null;

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ED)); } catch (e) { toast('Could not save on this device'); } };
const ed = id => ED[id] || {};
const stOf = d => ed(d.id).status || d.regst || 'Not started';
const isLate = d => { const e = ed(d.id); return !!e.plan && e.plan < today() && !DONE.has(stOf(d)); };

function match(d) {
  const e = ed(d.id);
  if (F.pkg !== 'All' && d.pkg !== F.pkg) return false;
  if (F.status && stOf(d) !== F.status) return false;
  if (F.doc && d.doc !== F.doc) return false;
  if (F.type && d.type !== F.type) return false;
  if (F.resp && d.resp !== F.resp) return false;
  if (F.stage !== '' && !d.st[+F.stage]) return false;
  if (F.disc && ro(d).disc !== F.disc) return false;
  if (F.dec && ro(d).dec !== F.dec) return false;
  if (F.acc && d.rev !== F.acc) return false;
  if (F.ind && !indOf(d).includes(F.ind)) return false;
  if (F.chk && !ro(d).chk && ro(d).dec !== 'Not stated') return false;
  if (F.late && !isLate(d)) return false;
  if (F.behind && !isBehind(d)) return false;
  if (F.mine && !ED[d.id]) return false;
  if (F.q) {
    const r = ro(d); const hay = [d.id, d.name, d.clause, d.doc, d.type, d.due, d.notes, d.resp, d.rev, r.disc, r.inp, r.int, r.ind, r.rvw, r.dec, e.ref, e.notes, e.owner].join(' ').toLowerCase();
    return F.q.toLowerCase().split(/\s+/).every(w => hay.includes(w));
  }
  return true;
}

function sorted(arr) {
  const a = arr.slice();
  if (sortBy === 'plan') a.sort((x, y) => (ed(x.id).plan || '9999').localeCompare(ed(y.id).plan || '9999') || x.id.localeCompare(y.id));
  else if (sortBy === 'upd') a.sort((x, y) => (ed(y.id).ts || 0) - (ed(x.id).ts || 0) || x.id.localeCompare(y.id));
  else if (sortBy === 'status') { const o = STATUS.map(s => s[0]); a.sort((x, y) => o.indexOf(stOf(x)) - o.indexOf(stOf(y)) || x.id.localeCompare(y.id)); }
  return a;
}

function counts(arr) {
  const c = Object.fromEntries(STATUS.map(s => [s[0], 0]));
  arr.forEach(d => c[stOf(d)]++);
  return c;
}

function trackHTML(c, total) {
  return STATUS.map(([s, col]) => c[s] ? `<i style="width:${(c[s] / total * 100).toFixed(2)}%;background:${col}" title="${esc(sl(s))}: ${c[s]}"></i>` : '').join('');
}

function renderBand() {
  const pool = DATA.filter(d => F.pkg === 'All' || d.pkg === F.pkg);
  const c = counts(pool), n = pool.length || 1;
  const late = pool.filter(isLate).length;
  const acc = c['Accepted'] + c['Accepted with comments'];
  const open = pool.length - acc - c['Not applicable'];
  $('#figs').innerHTML = `
    <div class="fig"><b>${pool.length}</b><span>Deliverables</span></div>
    <div class="fig"><b>${open}</b><span>Still open</span></div>
    <div class="fig"><b>${Math.round(acc / n * 100)}%</b><span>Accepted (Code 1 or 2)</span></div>
    <div class="fig c3"><b>${Math.round(c['Comments to address'] / n * 100)}%</b><span>Code 3: ${c['Comments to address']} to resubmit</span></div>
    <div class="fig ${late ? 'late blink' : ''}"><b>${late}</b><span>Overdue</span></div>`;
  $('#track').innerHTML = trackHTML(c, n);
  $('#legend').innerHTML = STATUS.map(([s, col]) => `<button data-s="${esc(s)}"><span class="dot" style="background:${col}"></span>${esc(sl(s))} ${c[s]}</button>`).join('');
  const pk = ['All', ...new Set(DATA.map(d => d.pkg))];
  $('#pkgs').innerHTML = pk.map(p => `<button class="chip" aria-pressed="${F.pkg === p}" data-p="${esc(p)}">${p === 'All' ? 'All packages' : esc(p)}</button>`).join('');
}

function cardHTML(d) {
  const e = ed(d.id), s = stOf(d), late = isLate(d), behind = !late && isBehind(d), soon = !late && isSoon(d);
  const line = d.st.map((v, i) => `<div class="stn ${v ? 'on ' + esc(v.split('/')[0]) : ''}" title="${esc(STAGE_FULL[i])}${v ? ': ' + esc(v) : ''}"><i></i>${STAGES[i]}</div>`).join('');
  const dt = e.plan ? `<span class="date ${late ? 'late' : ''}">${late ? 'Overdue · ' : 'Due '}${fmtD(e.plan)}</span>` : (e.sub ? `<span class="date">Sent ${fmtD(e.sub)}</span>` : '');
  const flag = late ? '<b class="flag late">Overdue</b>' : behind ? `<b class="flag behind">Behind stage · due at ${esc(STAGES[firstDue(d)])}</b>` : soon ? '<b class="flag soon">Due soon</b>' : '';
  return `<button class="card ${late ? 'al-late' : behind ? 'al-behind' : soon ? 'al-soon' : ''}" data-id="${esc(d.id)}">${flag}
    <div class="meta"><span class="id">${esc(d.id)}</span><span class="pk ${esc(d.pkg)}">${esc(d.pkg)}</span><span>${esc(d.type)}</span>${e.ref ? `<span>· ${esc(e.ref)}${e.revn ? ' ' + esc(e.revn) : ''}</span>` : ''}</div>
    <h3>${esc(d.name)}</h3>
    <div class="src">${esc(d.doc)} · ${esc(d.clause)}</div>
    ${ro(d).dec ? `<div class="who"><span class="dec" style="--c:${DECCOL[ro(d).dec] || '#9aa8b8'}">${ro(d).dec === 'Not stated' ? 'Decision not stated' : esc(ro(d).dec)}</span><span>${esc(d.resp)} → ${esc(d.rev)}</span></div>` : ''}
    <div class="line">${line}</div>
    <div class="foot"><span class="pill"><span class="dot" style="background:${COL[s]}"></span>${esc(sl(s))}</span>${dt}</div>
  </button>`;
}

function renderList() {
  const rows = sorted(DATA.filter(match));
  $('#cnt').textContent = `${rows.length} of ${DATA.length} shown`;
  $('#list').innerHTML = rows.length ? rows.map(cardHTML).join('') : `<div class="empty">No deliverables match. <button class="btn" id="clr">Clear filters</button></div>`;
  const n = ['status', 'doc', 'stage', 'type', 'resp', 'disc', 'dec', 'acc', 'ind'].filter(k => F[k] !== '').length + (F.late ? 1 : 0) + (F.behind ? 1 : 0) + (F.mine ? 1 : 0) + (F.chk ? 1 : 0);
  $('#fn').hidden = !n; $('#fn').textContent = n;
}

function group(by, label) {
  const pool = DATA.filter(match);
  const m = new Map();
  pool.forEach(d => { const k = by(d); if (k == null) return; [].concat(k).forEach(kk => { if (!m.has(kk)) m.set(kk, []); m.get(kk).push(d); }); });
  return `<div class="sec"><h2>${label}</h2>${[...m].map(([k, arr]) => {
    const c = counts(arr);
    return `<div class="row"><div class="t"><span>${esc(k)}</span><span class="num">${c['Accepted'] + c['Accepted with comments']}/${arr.length}</span></div><div class="minitrack" style="grid-column:1/-1">${trackHTML(c, arr.length)}</div></div>`;
  }).join('') || '<div class="empty">Nothing to show</div>'}</div>`;
}

function renderSum() {
  const stageKeys = d => d.st.map((v, i) => v ? STAGE_FULL[i] : null).filter(Boolean);
  $('#vSum').innerHTML =
    `<p class="count"><button class="lnk" id="keyLink2">Key and abbreviations</button></p><p class="count">Counts follow the search and filters above. Figures on the right are accepted (Code 1 or 2) out of total.</p>` +
    group(d => d.doc, 'By source document') +
    group(stageKeys, 'By design stage (submission due)') +
    group(d => d.type, 'By type') +
    group(d => ro(d).disc || null, 'By discipline') +
    group(d => d.resp, 'By who prepares') +
    group(indOf, 'By independent assessor') +
    group(d => d.rev, 'By who accepts / approves') +
    group(d => ro(d).dec || null, 'By decision needed');
}

function render() {
  renderBand();
  if (view === 'list') renderList(); else if (view === 'gate') renderGate(); else if (view === 'rep') renderReport(); else if (view === 'up') renderUpload(); else renderSum();
}

/* ---------- Reports tab (HOD / management) ---------- */
const SKEY = 'saTracker.stage.v1';
let CUR = { CMC1: 2, STC: 0 };   // assumed current design stage per package (index into STAGES); user can change
try { Object.assign(CUR, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (e) {}
const curSet = () => { try { return !!localStorage.getItem(SKEY); } catch (e) { return false; } };
const firstDue = d => d.st.findIndex(v => v === 'O' || v === 'O/U');
const NOTSENT = new Set(['Not started', 'In preparation']);
const isBehind = d => { const i = firstDue(d); return i >= 0 && CUR[d.pkg] != null && i <= CUR[d.pkg] && NOTSENT.has(stOf(d)); };
const daysTo = s => { const [y, m, dd] = s.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(y, m - 1, dd) - t) / 864e5); };
const isSoon = d => { const p = ed(d.id).plan; if (!p || DONE.has(stOf(d))) return false; const n = daysTo(p); return n >= 0 && n <= 14; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const realDocs = d => (d.docs || []).filter(x => !x.info);

function bars(rows, opt = {}) {
  // rows: [label, value, colour?, note?]; horizontal bars scaled to the max
  const max = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="hb">${rows.map(([l, v, c, n]) => `<div class="hbr"><span class="hl">${esc(l)}</span><span class="hbt"><i style="width:${(v / max * 100).toFixed(1)}%;background:${c || 'var(--sky)'}"></i></span><span class="hv">${opt.pct ? v + '%' : v}${n ? `<small>${esc(n)}</small>` : ''}</span></div>`).join('')}</div>`;
}
function donut(p, col, label) {
  return `<div class="donut" style="--p:${p};--c:${col}" role="img" aria-label="${esc(label)}: ${p}%"><b>${p}%</b></div>`;
}
const block = (id, title, what, chart, means) => `<article class="rp" id="${id}"><h3>${title}</h3><p class="what"><b>What this shows.</b> ${what}</p>${chart}<p class="means"><b>What it means.</b> ${means}</p></article>`;
/* ---------- Week-by-week history, rebuilt from the register's revision dates ---------- */
const REVIEW_D = 28;   // assumed days from submission to an ER code when the code date is not in the register
const PREP_D = 28;     // assumed days to prepare a first submission that has no planned date
const TKEY = 'saTracker.target.v1';
let TGT = {}; try { TGT = JSON.parse(localStorage.getItem(TKEY) || '{}') || {}; } catch (e) { TGT = {}; }
const addD = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const dBetween = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
const fmtS = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
const revs = x => x.hs && x.hs.length ? x.hs : [[x.rev, x.d, x.c]];
const codeDate = (a, j) => { const cands = [addD(a[j][1], REVIEW_D), regDate()]; if (a[j + 1]) cands.push(a[j + 1][1]); return cands.sort()[0]; };
function docAt(x, W) {
  const a = revs(x); let j = -1;
  for (let k = 0; k < a.length; k++) if (a[k][1] && a[k][1] <= W) j = k;
  if (j < 0) return null;
  const c = a[j][2];
  if (!/^Code [123]$/.test(c) || codeDate(a, j) > W) return 'er';
  return c === 'Code 3' ? 'c3' : 'acc';
}
const SRANK = { c3: 0, er: 1, acc: 2 };
function dlAt(d, W) { let w = null; for (const x of realDocs(d)) { const s = docAt(x, W); if (s && (w === null || SRANK[s] < SRANK[w])) w = s; } return w || 'ns'; }
const HL = { acc: 'Accepted (Code 1/2)', c3: 'Code 3', er: 'With the ER', ns: 'Not submitted' };
function weekly(pool) {
  const end = lastFri(), docs = uniqDocs(pool);
  const first = docs.flatMap(x => revs(x).map(e => e[1])).filter(Boolean).sort()[0];
  if (!first) return [];
  const n = Math.min(26, Math.max(4, Math.floor(dBetween(first, end) / 7) + 2));
  const W = []; for (let k = n - 1; k >= 0; k--) W.push(addD(end, -7 * k));
  const st = W.map(w => Object.fromEntries(pool.map(d => [d.id, dlAt(d, w)])));
  return W.map((w, i) => {
    const s = st[i], c = { acc: 0, c3: 0, er: 0, ns: 0 }; Object.values(s).forEach(v => c[v]++);
    const from = addD(w, -6); let sub = 0, ok = 0, rej = 0;
    docs.forEach(x => { const a = revs(x); a.forEach((e, j) => { if (e[1] >= from && e[1] <= w) sub++; if (/^Code [123]$/.test(e[2])) { const cd = codeDate(a, j); if (cd >= from && cd <= w) e[2] === 'Code 3' ? rej++ : ok++; } }); });
    const moved = i ? pool.filter(d => st[i - 1][d.id] !== s[d.id]).map(d => ({ d, a: st[i - 1][d.id], b: s[d.id] })) : [];
    return { w, ...c, sub, ok, rej, moved };
  });
}
function lineChart(rows, series) {
  const Wd = 480, Ht = 230, L = 30, R = 104, T = 12, B = 24, n = rows.length;
  const max = Math.max(1, ...rows.flatMap(r => series.map(s => r[s[0]])));
  const x = i => L + (n < 2 ? 0 : i * (Wd - L - R) / (n - 1)), y = v => T + (Ht - T - B) * (1 - v / max);
  const ticks = [0, Math.round(max / 2), max];
  const lab = [0, Math.floor((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i);
  const ly = series.map(([k], i) => ({ i, v: y(rows[n - 1][k]) })).sort((a, b) => a.v - b.v);
  for (let i = 1; i < ly.length; i++) if (ly[i].v - ly[i - 1].v < 15) ly[i].v = ly[i - 1].v + 15;
  const over = ly.length ? ly[ly.length - 1].v - (Ht - B + 4) : 0; if (over > 0) ly.forEach(o => o.v -= over);
  const LY = []; ly.forEach(o => LY[o.i] = o.v);
  return `<svg class="lc" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Weekly trend chart">
    ${ticks.map(t => `<line x1="${L}" x2="${Wd - R}" y1="${y(t)}" y2="${y(t)}" class="gl"/><text x="${L - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
    ${lab.map(i => `<text x="${x(i)}" y="${Ht - 6}" text-anchor="middle">${fmtS(rows[i].w)}</text>`).join('')}
    ${series.map(([k, l, c], si) => `<polyline fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" points="${rows.map((r, i) => `${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`).join(' ')}"/>
      <circle cx="${x(n - 1)}" cy="${y(rows[n - 1][k])}" r="4" fill="${c}"/><text x="${x(n - 1) + 8}" y="${LY[si] + 4}" class="el" fill="${c}">${rows[n - 1][k]} ${esc(l)}</text>`).join('')}
  </svg>`;
}
function weekBars(rows) {
  const Wd = 480, Ht = 170, L = 30, R = 8, T = 10, B = 24, n = rows.length, bw = (Wd - L - R) / n;
  const max = Math.max(1, ...rows.map(r => Math.max(r.sub, r.ok + r.rej)));
  const h = v => (Ht - T - B) * v / max, base = Ht - B;
  return `<svg class="lc" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Weekly submissions and ER returns">
    <line x1="${L}" x2="${Wd - R}" y1="${base}" y2="${base}" class="gl"/><text x="${L - 6}" y="${T + 8}" text-anchor="end">${max}</text>
    ${rows.map((r, i) => { const x0 = L + i * bw + bw * .12, w2 = bw * .36; return `<rect x="${x0}" y="${base - h(r.sub)}" width="${w2}" height="${h(r.sub)}" fill="#2a6fdb"><title>${fmtS(r.w)}: ${r.sub} issued</title></rect>
      <rect x="${x0 + w2 + 1}" y="${base - h(r.ok)}" width="${w2}" height="${h(r.ok)}" fill="#2e9e5b"><title>${fmtS(r.w)}: ${r.ok} Code 1/2</title></rect>
      <rect x="${x0 + w2 + 1}" y="${base - h(r.ok) - h(r.rej)}" width="${w2}" height="${h(r.rej)}" fill="#ff7a1a"><title>${fmtS(r.w)}: ${r.rej} Code 3</title></rect>`; }).join('')}
    ${[0, Math.floor((n - 1) / 2), n - 1].map(i => `<text x="${L + i * bw + bw / 2}" y="${Ht - 6}" text-anchor="middle">${fmtS(rows[i].w)}</text>`).join('')}
  </svg><div class="legend rl"><span><span class="dot" style="background:#2a6fdb"></span>Documents issued to the ER</span><span><span class="dot" style="background:#2e9e5b"></span>Returned Code 1 or 2</span><span><span class="dot" style="background:#ff7a1a"></span>Returned Code 3</span></div>`;
}
const dlt = (v, good) => { if (!v) return '<small class="dz">±0</small>'; const ok = good === 'up' ? v > 0 : v < 0; return `<small class="${ok ? 'dg' : 'db'}">${v > 0 ? '▲' : '▼'}${Math.abs(v)}</small>`; };
function trendText(H) {
  const n = H.length, a = H[n - 1], b = H[n - 2], k4 = H.slice(-4), p4 = H.slice(-8, -4);
  const sum = (r, f) => r.reduce((s, x) => s + x[f], 0);
  const acc4 = sum(k4, 'ok'), accP = sum(p4, 'ok'), sub4 = sum(k4, 'sub'), rej4 = sum(k4, 'rej');
  const quiet = H.slice(-8).filter(r => !r.sub).length;
  const best = H.slice(-8).reduce((m, r) => r.ok > m.ok ? r : m, H[Math.max(0, n - 8)]);
  const dir = !p4.length ? '' : acc4 > accP * 1.3 ? `faster than the 4 weeks before (${accP})` : acc4 < accP * 0.7 ? `slower than the 4 weeks before (${accP})` : `about the same as the 4 weeks before (${accP})`;
  return { acc4, accP, sub4, rej4, quiet, best, dir, a, b,
    lines: [
      `Week ending ${fmtD(a.w)} compared with the week before: accepted ${a.acc - b.acc >= 0 ? '+' : ''}${a.acc - b.acc}, Code 3 ${a.c3 - b.c3 >= 0 ? '+' : ''}${a.c3 - b.c3}, with the ER ${a.er - b.er >= 0 ? '+' : ''}${a.er - b.er}, not submitted ${a.ns - b.ns >= 0 ? '+' : ''}${a.ns - b.ns}. ${a.moved.length} deliverable${a.moved.length === 1 ? '' : 's'} changed status.`,
      `In the last 4 weeks, ${sub4} document issues went to the ER and ${acc4 + rej4} came back: ${acc4} at Code 1 or 2 and ${rej4} at Code 3${acc4 + rej4 ? ` (${pct(rej4, acc4 + rej4)}% rejected)` : ''}.`,
      dir ? `Acceptances in the last 4 weeks (${acc4}) are ${dir}.` : '',
      `Best recent week: ${fmtD(best.w)}, with ${best.ok} document${best.ok === 1 ? '' : 's'} accepted.`,
      quiet ? `${quiet} of the last ${Math.min(8, n)} weeks had no new document issued to the ER at all.` : `A document went to the ER in every one of the last ${Math.min(8, n)} weeks.`,
      `Accepted deliverables went from ${H[0].acc} (week ending ${fmtD(H[0].w)}) to ${a.acc} now; deliverables with nothing submitted went from ${H[0].ns} to ${a.ns}.`
    ].filter(Boolean) };
}

/* ---------- Forecast: when the current stage can be closed, and what delays cost ---------- */
const uniqDocs = pool => { const m = new Map(); pool.forEach(d => realDocs(d).forEach(x => m.set(x.no, x))); return [...m.values()]; };
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
function fcStats(docs) {
  const accD = docs.filter(x => /^Code [12]$/.test(x.c));
  const rounds = accD.length ? accD.reduce((s, x) => s + revs(x).length, 0) / accD.length : null;
  const gaps = docs.flatMap(x => revs(x).slice(1).map((e, j) => dBetween(revs(x)[j][1], e[1]))).filter(v => v > 0);
  const coded = docs.flatMap(x => revs(x).filter(e => /^Code [123]$/.test(e[2])));
  return { rounds, cycle: median(gaps), p3: coded.length ? coded.filter(e => e[2] === 'Code 3').length / coded.length : null, nAcc: accD.length, nGap: gaps.length };
}
const stK = d => { const s = stOf(d); return NOTSENT.has(s) ? 'ns' : s === 'Comments to address' ? 'c3' : 'er'; };
function forecast(pool, H) {
  const all = fcStats(uniqDocs(DATA));
  return [...new Set(pool.map(d => d.pkg))].map(p => {
    const s = CUR[p], nx = s + 1 < STAGES.length ? s + 1 : null, g = pool.filter(d => d.pkg === p);
    const need = g.filter(d => stOf(d) !== 'Not applicable' && d.st.some((v, i) => (i <= s && (v === 'O' || v === 'O/U')) || (i === s && v === 'U')));
    const back = need.filter(d => !OK.has(stOf(d)));
    const own = fcStats(uniqDocs(g));
    const rounds = own.nAcc >= 5 ? own.rounds : all.rounds || 2, cycle = own.nGap >= 5 ? own.cycle : all.cycle || 60, p3 = own.p3 ?? all.p3 ?? 0.5;
    const E = { ns: PREP_D + Math.round(rounds * cycle), er: Math.round(cycle / 2 + p3 * cycle * Math.max(1, rounds - 1)), c3: Math.round(Math.max(1, rounds - 1) * cycle) };
    const last8 = H.slice(-8), wk = Math.max(1, last8.length - (H.length > 8 ? 0 : 1));
    const gained = last8.reduce((n, r) => n + r.moved.filter(m => m.d.pkg === p && m.b === 'acc').length, 0);
    const pace = gained / wk;
    const t0 = today();
    const items = back.map(d => { const k = stK(d); const plan = ed(d.id).plan; const start = k === 'ns' && plan && plan > t0 ? plan : t0; const extra = k === 'ns' && plan && plan > t0 ? E.ns - PREP_D : E[k]; return { d, k, eta: addD(start, extra) }; }).sort((a, b) => b.eta.localeCompare(a.eta));
    const itemMax = items.length ? items[0].eta : null;
    const paceDate = pace > 0 ? addD(t0, Math.ceil(back.length / pace) * 7) : null;
    const fc = !back.length ? t0 : pace > 0 ? [itemMax, paceDate].sort()[1] : null;
    const tgt = TGT[p] || '', slip = fc && tgt ? dBetween(tgt, fc) : null;
    const scen = [0, 2, 4, 8].map(w => { const im = items.map(x => x.k === 'ns' ? addD(x.eta, 7 * w) : x.eta).sort().pop(); const f = !back.length ? t0 : pace > 0 ? [im, paceDate].sort()[1] : null; return { w, f, slip: f && tgt ? dBetween(tgt, f) : null }; });
    const wksToT = tgt ? Math.max(0, dBetween(t0, tgt) / 7) : null, needPace = tgt && back.length ? (wksToT > 0 ? back.length / wksToT : Infinity) : null;
    const nextFirst = nx == null ? [] : g.filter(d => (d.st[nx] === 'O' || d.st[nx] === 'O/U') && !OK.has(stOf(d)));
    const nextUpd = nx == null ? [] : g.filter(d => d.st[nx] === 'U');
    const indep = back.filter(d => indOf(d)[0] !== 'None');
    const cnt = { ns: back.filter(d => stK(d) === 'ns').length, er: back.filter(d => stK(d) === 'er').length, c3: back.filter(d => stK(d) === 'c3').length };
    return { p, s, nx, need, back, cnt, rounds, cycle, p3, E, pace, gained, wk, items, itemMax, paceDate, fc, tgt, slip, scen, needPace, nextFirst, nextUpd, indep };
  });
}
function burnChart(f) {
  const Wd = 480, Ht = 210, L = 30, R = 12, T = 12, B = 24, b0 = f.back.length;
  const wks = Math.min(78, Math.max(8, f.pace > 0 ? Math.ceil(b0 / f.pace) + 2 : 26, f.tgt ? Math.ceil(dBetween(today(), f.tgt) / 7) + 2 : 0, f.fc ? Math.ceil(dBetween(today(), f.fc) / 7) + 2 : 0));
  const fw = f.fc ? dBetween(today(), f.fc) / 7 : null;
  const x = w => L + w * (Wd - L - R) / wks, y = v => T + (Ht - T - B) * (1 - v / Math.max(1, b0));
  const t0 = today(), open = w => { const t = addD(t0, Math.round(w * 7)); const byItem = f.items.filter(o => o.eta > t).length; return f.pace > 0 ? Math.max(byItem, Math.ceil(b0 - f.pace * w)) : b0; };
  const pts = Array.from({ length: wks + 1 }, (_, w) => `${x(w).toFixed(1)},${y(Math.max(0, open(w))).toFixed(1)}`).join(' ');
  const tw = f.tgt ? dBetween(today(), f.tgt) / 7 : null;
  return `<svg class="lc" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Projected backlog">
    <line x1="${L}" x2="${Wd - R}" y1="${y(0)}" y2="${y(0)}" class="gl"/><text x="${L - 6}" y="${y(b0) + 4}" text-anchor="end">${b0}</text><text x="${L - 6}" y="${y(0) + 4}" text-anchor="end">0</text>
    <polyline fill="none" stroke="#e5383b" stroke-width="3" stroke-linejoin="round" points="${pts}"/>
    ${tw != null && tw > 0 ? `<polyline fill="none" stroke="#2e9e5b" stroke-width="2.5" stroke-dasharray="6 5" points="${x(0)},${y(b0)} ${x(Math.min(tw, wks))},${y(Math.max(0, b0 - b0 * Math.min(tw, wks) / tw))}"/>` : ''}
    ${tw != null && tw >= 0 && tw <= wks ? `<line x1="${x(tw)}" x2="${x(tw)}" y1="${T}" y2="${y(0)}" stroke="var(--ink)" stroke-dasharray="3 4"/><text x="${x(tw) + 4}" y="${T + 10}">Target ${fmtS(f.tgt)}</text>` : ''}
    ${fw != null && fw <= wks ? `<line x1="${x(fw)}" x2="${x(fw)}" y1="${T}" y2="${y(0)}" stroke="#e5383b" stroke-width="2"/><text x="${x(fw) - 4}" y="${T + 24}" text-anchor="end" fill="#e5383b" font-weight="700">Forecast ${fmtS(f.fc)}</text>` : ''}
    <text x="${x(0)}" y="${Ht - 6}">Today</text><text x="${x(wks)}" y="${Ht - 6}" text-anchor="end">+${wks} weeks</text>
  </svg><div class="legend rl"><span><span class="dot" style="background:#e5383b"></span>Open items expected (recent pace and review time)</span>${f.tgt ? '<span><span class="dot" style="background:#2e9e5b"></span>Path needed to meet the target</span>' : ''}</div>`;
}
function weekSec(H) {
  if (H.length < 2) return `<section class="rp"><h3>Week-by-week comparison</h3><p class="count">Not enough register history for this scope yet.</p></section>`;
  const T = trendText(H), n = H.length, rows = H.map((r, i) => ({ r, p: H[i - 1] })).slice(-8).reverse();
  const tb = `<div class="scroll"><table class="at wk"><thead><tr><th>Week ending</th><th>Accepted</th><th>Code 3</th><th>With ER</th><th>Not submitted</th><th>Issued</th><th>Back Code 1/2</th><th>Back Code 3</th></tr></thead><tbody>${rows.map(({ r, p }, i) => `<tr class="${i ? '' : 'cur'}"><td>${fmtD(r.w)}${i ? '' : ' <small>latest</small>'}</td><td>${r.acc} ${p ? dlt(r.acc - p.acc, 'up') : ''}</td><td>${r.c3} ${p ? dlt(r.c3 - p.c3, 'down') : ''}</td><td>${r.er} ${p ? dlt(r.er - p.er) : ''}</td><td>${r.ns} ${p ? dlt(r.ns - p.ns, 'down') : ''}</td><td>${r.sub}</td><td>${r.ok}</td><td>${r.rej}</td></tr>`).join('')}</tbody></table></div>`;
  const mv = T.a.moved;
  const mvl = mv.length ? `<ul class="chl">${mv.slice(0, 12).map(m => `<li class="code ${m.b === 'c3' || m.b === 'ns' ? 'bad' : ''}"><button class="lnk" data-open="${esc(m.d.id)}">${esc(m.d.id)}</button> ${esc(m.d.name)}<small>${esc(m.d.pkg)} · ${HL[m.a]} → <b>${HL[m.b]}</b></small></li>`).join('')}</ul>${mv.length > 12 ? `<p class="count">…and ${mv.length - 12} more.</p>` : ''}` : '<p class="count">No deliverable changed status in the latest week.</p>';
  return `<section class="rp"><h3>Week-by-week comparison</h3>
    <p class="what"><b>What this shows.</b> The state of every deliverable at the end of each week (Friday), rebuilt from the revision dates in the document register. Arrows compare each week with the week before: green is better, red is worse. "Issued" counts document issues sent to the ER that week; "Back" counts ER returns.</p>
    ${tb}
    <h4>Trend over the last ${n} weeks</h4>${lineChart(H, [['acc', 'accepted', '#2e9e5b'], ['er', 'with ER', '#8a63d2'], ['c3', 'Code 3', '#ff7a1a'], ['ns', 'not sent', '#9aa8b8']])}
    <h4>Weekly flow of documents</h4>${weekBars(H)}
    <h4>Detailed analysis</h4><ul class="rl2">${T.lines.map(l => `<li>${l}</li>`).join('')}</ul>
    <h4>What moved in the latest week (${fmtD(T.a.w)})</h4>${mvl}
    <p class="means"><b>What it means.</b> ${T.acc4 === 0 ? 'Nothing was accepted in the last 4 weeks, so the backlog is not shrinking. ' : `About ${(T.acc4 / 4).toFixed(1)} documents a week are being accepted. `}${T.a.ns > 0 ? `${T.a.ns} deliverables still have nothing in the register; they set the pace of the forecast below. ` : ''}The ER's code date is not in the register, so a return is assumed about ${REVIEW_D} days after submission, or earlier if the next revision came sooner. Statuses you set yourself are not included here.</p></section>`;
}
function fcBlock(f) {
  const S = STAGE_FULL[f.s], N = f.nx != null ? STAGE_FULL[f.nx] : null;
  const wk = d => (d / 7).toFixed(d < 70 ? 1 : 0);
  const status = !f.back.length ? `<p class="okl"><b>All ${f.need.length} deliverables needed for ${esc(S)} are at Code 1 or 2.</b></p>`
    : f.fc == null ? `<p class="due"><b>Cannot forecast a finish date.</b> No ${esc(f.p)} deliverable reached Code 1 or 2 in the last ${f.wk} weeks, so at the current pace the ${f.back.length} open items would never close.</p>`
    : `<p class="${f.slip > 0 ? 'due' : 'okl'}"><b>Forecast: ${esc(S)} items cleared by about ${fmtD(f.fc)}</b>${f.tgt ? (f.slip > 0 ? `, <b>${Math.ceil(f.slip / 7)} weeks after the target</b> of ${fmtD(f.tgt)}.` : `, ${Math.floor(-f.slip / 7)} weeks before the target of ${fmtD(f.tgt)}.`) : '. Set a target gate date above to measure slippage.'}</p>`;
  const cons = [];
  if (f.back.length) cons.push(`<b>Stage gate${N ? ` into ${esc(N)}` : ''}.</b> ${f.back.length} of ${f.need.length} deliverables needed for ${esc(S)} are not yet at Code 1 or 2 (${f.cnt.ns} not submitted, ${f.cnt.er} with the ER, ${f.cnt.c3} at Code 3). A gate needs at least Code 2 on each required item, so ${N ? `moving into ${esc(N)}` : 'closing the stage'} is held up until these close.`);
  if (N && (f.nextFirst.length || f.nextUpd.length)) cons.push(`<b>Work piles up in the next stage.</b> ${esc(N)} adds ${f.nextFirst.length} new first issues and ${f.nextUpd.length} updates. Anything still open from ${esc(S)} is carried on top, so the team would face about ${f.back.length + f.nextFirst.length + f.nextUpd.length} submissions${f.pace > 0 ? `, roughly ${Math.ceil((f.back.length + f.nextFirst.length + f.nextUpd.length) / f.pace)} weeks of work at the recent pace` : ''}.`);
  cons.push(`<b>Each delay costs more than the delay itself.</b> On recent history a document needs on average ${f.rounds.toFixed(1)} issues to be accepted, about ${f.cycle} days apart. So a first submission made today is expected at Code 1 or 2 around ${fmtD(addD(today(), f.E.ns - PREP_D))}; every week it slips moves that date by a week, and every extra Code 3 round adds about ${wk(f.cycle)} weeks.`);
  if (f.indep.length) cons.push(`<b>Independent assessment is held up.</b> ${f.indep.length} open item${f.indep.length > 1 ? 's need' : ' needs'} an independent assessor (ISA, ICSA or software assessor). Their reports and certificates for the next stage cannot be issued until these are accepted.`);
  if (f.needPace) { const by = addD(f.tgt, -(f.E.ns - PREP_D)), late = f.cnt.ns && by < today();
    cons.push(isFinite(f.needPace) ? `<b>What it takes to meet the target.</b> About ${f.needPace.toFixed(1)} deliverables must reach Code 1 or 2 every week, against ${f.pace.toFixed(1)} a week recently${f.pace > 0 && f.needPace > f.pace ? ` (${(f.needPace / f.pace).toFixed(1)} times the current pace)` : ''}.${f.cnt.ns ? ` The bigger limit is review time: with ${f.rounds.toFixed(1)} rounds of about ${f.cycle} days, the ${f.cnt.ns} items not yet submitted had to go to the ER by ${fmtD(by)}${late ? ', which has already passed, so they can only meet the target if the ER reviews faster or accepts them first time' : ''}.` : ''}` : `<b>The target date has passed</b> with ${f.back.length} items still open.`); }
  const scen = `<div class="scroll"><table class="at"><thead><tr><th>If first submissions slip by</th><th>Stage items cleared by</th>${f.tgt ? '<th>Against target</th>' : ''}</tr></thead><tbody>${f.scen.map(x => `<tr class="${x.slip > 0 ? 'late' : ''}"><td>${x.w ? x.w + ' weeks' : 'No further slip'}</td><td>${x.f ? fmtD(x.f) : 'Cannot forecast'}</td>${f.tgt ? `<td>${x.slip == null ? '–' : x.slip > 0 ? `<b class="flag late">${Math.ceil(x.slip / 7)} weeks late</b>` : 'On time'}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  const KL = { ns: 'Not submitted', er: 'With the ER', c3: 'Code 3' };
  const tbl = f.items.length ? `<h4>The ${Math.min(10, f.items.length)} items expected to close last</h4><div class="scroll"><table class="at"><thead><tr><th>ID</th><th>Deliverable</th><th>Now</th><th>Expected Code 1/2</th></tr></thead><tbody>${f.items.slice(0, 10).map(x => { const late = f.tgt && x.eta > f.tgt; return `<tr class="${late ? 'late' : ''}"><td><button class="lnk" data-open="${esc(x.d.id)}">${esc(x.d.id)}</button></td><td>${esc(x.d.name)}<small>${esc(ro(x.d).disc || x.d.type)}<span class="mst"> · ${KL[x.k]}</span></small></td><td>${KL[x.k]}</td><td>${late ? `<b class="flag late">${fmtD(x.eta)}</b>` : fmtD(x.eta)}</td></tr>`; }).join('')}</tbody></table></div>` : '';
  return `<article class="rp fcp"><h3>${esc(f.p)}: from ${esc(S)}${N ? ` to ${esc(N)}` : ''}</h3>${status}
    ${f.back.length ? `<h4>Open items if nothing changes</h4>${burnChart(f)}` : ''}
    <h4>Consequences of the current delays</h4><ul class="rl2">${cons.map(c => `<li>${c}</li>`).join('')}</ul>
    ${f.back.length ? `<h4>What further slippage would do</h4>${scen}` : ''}${tbl}
    <p class="means"><b>How the forecast works.</b> Recent pace is the number of ${esc(f.p)} deliverables that reached Code 1 or 2 in the last ${f.wk} weeks (${f.gained}), per week. Each open item is also given an expected date from its state: not submitted ${f.E.ns} days (${PREP_D} days to prepare, or its planned date, plus ${f.rounds.toFixed(1)} review rounds of ${f.cycle} days), with the ER ${f.E.er} days, at Code 3 ${f.E.c3} days. The forecast is the later of the two. These are estimates from the register history, not commitments.</p></article>`;
}

function analyse(pool) {
  const c = counts(pool), n = pool.length || 1;
  const acc = c['Accepted'] + c['Accepted with comments'];
  const late = pool.filter(isLate), behind = pool.filter(isBehind), soon = pool.filter(isSoon);
  const c3 = pool.filter(d => stOf(d) === 'Comments to address');
  const docs = pool.flatMap(d => realDocs(d).map(x => ({ d, x })));
  const ftr = docs.filter(o => /^R00 Code 1/.test(o.x.h || '')).length;
  const accDocs = docs.filter(o => o.x.c === 'Code 1');
  const repeat = docs.filter(o => ((o.x.h || '').match(/Code 3/g) || []).length >= 2).length;
  const c3docs = docs.filter(o => o.x.c === 'Code 3' && o.x.d).map(o => ({ ...o, age: -daysTo(o.x.d) }));
  const noDoc = pool.filter(d => !realDocs(d).length && !ED[d.id]);
  const planned = pool.filter(d => ed(d.id).plan).length, owned = pool.filter(d => ed(d.id).owner).length;
  const touched = pool.filter(d => ED[d.id]).length;
  const notStated = pool.filter(d => ro(d).dec === 'Not stated').length;
  const indep = pool.filter(d => indOf(d)[0] !== 'None');
  return { c, n, acc, late, behind, soon, c3, docs, ftr, accDocs, repeat, c3docs, noDoc, planned, owned, touched, notStated, indep };
}

function concerns(A, pool) {
  const L = [];
  const add = (sev, title, ev, why, act, who, when) => L.push({ sev, title, ev, why, act, who, when });
  const discs = [...new Set(pool.map(d => ro(d).disc).filter(Boolean))];
  if (A.late.length) add('High', `${A.late.length} deliverable${A.late.length > 1 ? 's are' : ' is'} past the planned submission date`, A.late.slice(0, 5).map(d => d.id).join(', ') + (A.late.length > 5 ? '…' : ''), 'A missed date usually pushes the design stage gate and the next submissions that depend on it.', 'Agree a recovery date for each item with the preparer this week and report it at the next SA progress meeting.', 'SAM, with each preparer', 'This week');
  if (A.behind.length) add('High', `${A.behind.length} first submissions are behind the current design stage`, `Their first issue (O) was due at or before the stage each package is now in, and nothing has been submitted.`, 'The specification expects these documents to exist already. The ER can hold the stage gate until they are submitted.', 'Check each one against the document register; if truly missing, issue a submission plan with dates and owners.', 'HOD SA & RM, SAM', 'Within 2 weeks');
  if (A.c3docs.some(o => o.age > 60)) { const k = A.c3docs.filter(o => o.age > 60).length; add('High', `${k} rejected (Code 3) documents have waited more than 60 days for resubmission`, `Oldest: ${Math.max(...A.c3docs.map(o => o.age))} days since the Code 3 return.`, 'Long-open Code 3 returns block acceptance and usually mean the comments need a decision, not just editing.', 'Hold a comment-resolution meeting with the ER for the oldest items; set a resubmission date for each.', 'SAM, design consultants', 'Within 2 weeks'); }
  if (A.docs.length >= 10 && pct(A.repeat, A.docs.length) >= 30) add('High', `${pct(A.repeat, A.docs.length)}% of submitted documents were rejected (Code 3) two or more times`, `${A.repeat} of ${A.docs.length} documents in the register have at least two Code 3 returns.`, 'Repeated rejection costs review cycles and time, and points to submissions going out before they are ready.', 'Introduce an internal pre-submission check against the ER comment log and the spec content list (SAM sign-off before issue).', 'HOD SA & RM', 'Next submission');
  else if (A.docs.length >= 10 && pct(A.ftr, A.docs.length) < 50) add('Medium', `Only ${pct(A.ftr, A.docs.length)}% of documents are accepted first time`, `${A.ftr} of ${A.docs.length} were accepted at revision R00.`, 'Low first-time acceptance means more review rounds for every document.', 'Share common ER comments with the authors before drafting; use the spec content list as a checklist.', 'SAM', 'Ongoing');
  discs.forEach(ds => { const g = pool.filter(d => ro(d).disc === ds); const a = analyse(g); if (g.length >= 8 && pct(a.acc, g.length) < 5 && pct(a.noDoc.length, g.length) >= 80) add('High', `${ds}: ${a.acc ? `only ${a.acc}` : 'none'} of ${g.length} deliverables accepted, and ${a.noDoc.length} have no document in the register`, `No matching submission found in the document register export.`, 'A whole discipline with nothing submitted is a gap the ER will raise at the next gate.', `Confirm whether ${ds} documents exist under other numbers; if not, name a lead and a submission plan.`, 'HOD SA & RM', 'Within 2 weeks'); });
  if (A.c3.length) add('Medium', `${A.c3.length} deliverables are at Code 3 (comments to address)`, `${pct(A.c3.length, A.n)}% of the list must be revised and resubmitted.`, 'These are already in the review loop; quick turnaround here is the fastest way to raise the accepted figure.', 'Track each Code 3 item weekly with a named owner and target resubmission date.', 'SAM', 'Weekly');
  if (pct(A.notStated, A.n) >= 20) add('Medium', `${A.notStated} deliverables have no decision type stated in the spec`, `${pct(A.notStated, A.n)}% do not say whether they need Approval, Acceptance or only Review.`, 'Unclear decision type causes disputes at acceptance and at the stage gate.', 'Send one consolidated clarification to the ER listing these deliverables.', 'HOD SA & RM', 'This month');
  if (pct(A.planned, A.n) < 50) add('Medium', A.planned ? `Only ${pct(A.planned, A.n)}% of deliverables have a planned submission date` : 'No deliverable has a planned submission date yet', `${A.planned} of ${A.n} have a date and ${A.owned} have an action owner.`, 'Without planned dates the app cannot warn about late items, so the overdue figure understates the real position.', 'Enter planned dates and owners for at least the items due in the current and next stage.', 'SAM, planners', 'Within 2 weeks');
  const ind = A.indep.filter(d => !DONE.has(stOf(d))).length;
  if (ind) add('Medium', `${ind} deliverables need an independent assessor and are not yet submitted`, `ISA, ICSA, independent software assessor or third-party involvement.`, 'Independent assessment has long lead times and can hold up acceptance at the end.', 'Confirm the assessors are appointed and their programme matches these items.', 'HOD SA & RM', 'This month');
  if (GATE && (F.pkg === 'All' || F.pkg === 'CMC1')) { const wl = GATE.wps.map((w, i) => { const r = gcount(i); return { w, r, p: pct(r.c['Code 1'] + r.c['Code 2'], r.req) }; }).sort((a, b) => a.p - b.p); const red = wl.filter(x => x.p < 50); if (red.length) add('High', `CMC1 gate: ${red.length} of ${wl.length} work packages have less than half their gate items at Code 1 or 2`, `Worst: ${red.slice(0, 3).map(x => `${x.w.id} ${x.p}% (${x.r.c['Code 3']} at Code 3)`).join('; ')}.`, 'A stage gate needs at least Code 2 on every required item (STC GS G17.1.6.12 sets the same rule), so these work packages cannot pass yet.', `Run a focused resubmission plan for ${red.slice(0, 3).map(x => x.w.id).join(', ')} with their consultants (${[...new Set(red.slice(0, 3).flatMap(x => x.w.by.split(', ')))].join(', ')}).`, 'SAM, work package consultants', 'Before the gate'); }
  (A.FC || []).forEach(f => { const N = f.nx != null ? STAGE_FULL[f.nx] : 'the next stage';
    if (f.back.length && f.fc == null) add('High', `${f.p}: no deliverable reached Code 1 or 2 in the last ${f.wk} weeks, so the current stage cannot be forecast to close`, `${f.back.length} items needed for ${STAGE_FULL[f.s]} are still open.`, `At zero pace the move into ${N} has no finish date, and the next stage's ${f.nextFirst.length + f.nextUpd.length} submissions will stack on top.`, 'Agree a recovery plan with the ER: prioritise the gate-critical items, set planned dates and owners, and hold weekly review meetings until acceptances restart.', 'HOD SA & RM, SAM', 'This week');
    else if (f.slip > 0) add('High', `Forecast: ${f.p} will be ready for ${N} about ${Math.ceil(f.slip / 7)} weeks after the target date`, `Forecast ${fmtD(f.fc)} against a target of ${fmtD(f.tgt)}; ${f.back.length} items still open; ${f.needPace && isFinite(f.needPace) ? `${f.needPace.toFixed(1)} acceptances a week needed against ${f.pace.toFixed(1)} now` : 'target already passed'}.`, 'Missing the gate delays the next design stage, piles its submissions on top of the carried-over ones and can delay independent assessment.', 'Focus first on items expected to close last (see the forecast section); fast-track ER reviews for gate-critical documents and add authoring resource where submissions have not started.', 'HOD SA & RM', 'Before the gate');
    if (f.back.length && !f.tgt) add('Low', `No target gate date is set for ${f.p}`, 'The forecast can give a finish date but cannot say whether it is late.', 'Without a target the report cannot warn about slippage against the programme.', `Enter the planned date for the ${f.p} gate into ${N} in the box at the top of this report.`, 'SAM', 'This week'); });
  if (A.H && A.H.length >= 8) { const k = A.H.slice(-4).reduce((n, r) => n + r.ok, 0), q = A.H.slice(-8, -4).reduce((n, r) => n + r.ok, 0); if (q >= 3 && k < q * 0.7) add('Medium', `Acceptances are slowing: ${k} in the last 4 weeks against ${q} in the 4 weeks before`, 'Counted from ER returns at Code 1 or 2 in the document register.', 'A falling acceptance rate pushes every forecast date later.', 'Check whether ER reviews or contractor resubmissions are the bottleneck and raise it at the next progress meeting.', 'SAM', 'Next progress meeting'); }
  if (regAge() > 7) add(regAge() > 14 ? 'High' : 'Medium', `The document register data is ${regAge()} days old`, `The newest entry in the register loaded in the app is from ${fmtD(regDate())}. The weekly upload is due every Friday.`, 'Statuses, review codes and the CMC1 gate figures in this report may be out of date, so some concerns could already be resolved or new ones missed.', 'Export the PML document register and upload it in the Register Upload tab, then reread this report.', 'SA document controller', 'This Friday');
  if (pct(A.touched, A.n) < 10) add('Low', 'Very few statuses have been updated in the app', `${A.touched} of ${A.n} deliverables have updates on this device; the rest use the document register status or "Not started".`, 'The report is only as good as the data. Some "not started" items may already be under way.', 'Ask each SAM to update their items, or restore the latest team backup before reading this report.', 'SAM', 'Before each report');
  const order = { High: 0, Medium: 1, Low: 2 };
  return L.sort((a, b) => order[a.sev] - order[b.sev]);
}

function renderReport() {
  const el = $('#vRep');
  const pool = DATA.filter(d => F.pkg === 'All' || d.pkg === F.pkg);
  if (!pool.length) { el.innerHTML = '<div class="empty">Loading…</div>'; return; }
  const A = analyse(pool); A.H = weekly(pool); A.FC = forecast(pool, A.H); const C = concerns(A, pool);
  const hi = C.filter(x => x.sev === 'High').length;
  const rag = hi >= 3 ? ['Red', '#e5383b', 'Serious concerns need management action now.'] : hi ? ['Amber', '#f4a300', 'Some concerns need action to stay on track.'] : ['Green', '#2e9e5b', 'On track; keep monitoring.'];
  const scope = F.pkg === 'All' ? 'All packages (CMC1 and STC)' : `Package ${F.pkg}`;
  const pkgs = [...new Set(pool.map(d => d.pkg))];

  // 1 status by package
  const byPkg = pkgs.map(p => { const g = pool.filter(d => d.pkg === p); const c = counts(g); return `<div class="row"><div class="t"><span><b>${esc(p)}</b> · ${g.length} deliverables</span><span class="num">${pct(c['Accepted'] + c['Accepted with comments'], g.length)}% accepted</span></div><div class="minitrack" style="grid-column:1/-1;height:14px">${trackHTML(c, g.length)}</div></div>`; }).join('');
  const legend = `<div class="legend rl">${STATUS.map(([s, col]) => A.c[s] ? `<span><span class="dot" style="background:${col}"></span>${esc(sl(s))} ${A.c[s]}</span>` : '').join('')}</div>`;

  // 2 stage load
  const stage = STAGES.map((s, i) => {
    const o = pool.filter(d => d.st[i] === 'O' || d.st[i] === 'O/U'), u = pool.filter(d => d.st[i] === 'U'), b = o.filter(isBehind).length;
    return { s, o: o.length, u: u.length, b };
  });
  const smax = Math.max(1, ...stage.map(x => x.o + x.u));
  const curMark = i => pkgs.filter(p => CUR[p] === i).map(p => `<em>${esc(p)} now</em>`).join('');
  const stageChart = `<div class="cols">${stage.map((x, i) => `<div class="col"><div class="cb"><i class="u" style="height:${(x.u / smax * 100).toFixed(1)}%" title="Updates ${x.u}"></i><i class="o" style="height:${((x.o - x.b) / smax * 100).toFixed(1)}%" title="First issues ${x.o}"></i><i class="b" style="height:${(x.b / smax * 100).toFixed(1)}%" title="Behind ${x.b}"></i></div><b>${x.o + x.u}</b><span>${esc(x.s)}</span>${curMark(i)}</div>`).join('')}</div>
    <div class="legend rl"><span><span class="dot" style="background:#10223a"></span>First issue (O)</span><span><span class="dot" style="background:#4fb3e8"></span>Update (U)</span><span><span class="dot" style="background:#e5383b"></span>First issue behind stage</span></div>`;
  const busiest = stage.reduce((a, b) => (b.o + b.u > a.o + a.u ? b : a));

  // 3 discipline
  const discs = [...new Set(pool.map(d => ro(d).disc).filter(Boolean))].map(ds => { const g = pool.filter(d => ro(d).disc === ds); const a = analyse(g); return { ds, g, a }; }).sort((x, y) => pct(x.a.acc, x.a.n) - pct(y.a.acc, y.a.n) || y.g.length - x.g.length);
  const discRows = discs.map(({ ds, g, a }) => `<div class="row"><div class="t"><span>${esc(ds)} <small>${g.length} items · ${a.noDoc.length} with no document found${a.behind.length ? ` · <b class="bh">${a.behind.length} behind</b>` : ''}</small></span><span class="num">${a.acc}/${g.length}</span></div><div class="minitrack" style="grid-column:1/-1">${trackHTML(a.c, g.length)}</div></div>`).join('');
  const weakest = discs.filter(x => x.g.length >= 8)[0];

  // 4 review quality
  const revs = [1, 2, 3, 4].map(k => [k === 1 ? 'First time (R00)' : k === 4 ? '4 or more issues' : `${k} issues`, A.accDocs.filter(o => Math.min(4, (o.x.h || '').split('>').length) === k).length, k === 1 ? '#2e9e5b' : k === 2 ? '#8fd19e' : k === 3 ? '#f4a300' : '#e5383b']);
  const quality = A.docs.length ? `<div class="duo">${donut(pct(A.ftr, A.docs.length), '#2e9e5b', 'Accepted first time')}<div><b>${A.ftr} of ${A.docs.length}</b> documents accepted at their first issue.<br><b>${A.repeat}</b> (${pct(A.repeat, A.docs.length)}%) rejected two or more times.</div></div><h4>How many issues it took to get Code 1</h4>${bars(revs)}` : '<p class="count">No documents from the register are linked for this scope.</p>';

  // 5 Code 3 ageing
  const ageB = [['Under 30 days', 0, 30, '#8fd19e'], ['30 to 60 days', 30, 60, '#f4a300'], ['60 to 90 days', 60, 90, '#ff7a1a'], ['Over 90 days', 90, 1e9, '#e5383b']].map(([l, a, b, c]) => [l, A.c3docs.filter(o => o.age >= a && o.age < b).length, c]);
  const oldest = A.c3docs.slice().sort((a, b) => b.age - a.age).slice(0, 5);
  const ageing = A.c3docs.length ? bars(ageB) + `<h4>Oldest Code 3 returns</h4><ul class="rl2">${oldest.map(o => `<li><button class="lnk" data-open="${esc(o.d.id)}">${esc(o.d.id)}</button> ${esc(o.x.no)} R${esc(o.x.rev)} · <b>${o.age} days</b></li>`).join('')}</ul>` : '<p class="count">No Code 3 documents in this scope.</p>';

  // 6 gate
  let gate = '';
  if (GATE && (F.pkg === 'All' || F.pkg === 'CMC1')) {
    const wr = GATE.wps.map((w, i) => { const r = gcount(i); return [w.id, pct(r.c['Code 1'] + r.c['Code 2'], r.req), null, `${r.c['Code 1'] + r.c['Code 2']}/${r.req} · Code 3: ${r.c['Code 3']}`]; }).sort((a, b) => a[1] - b[1]).map(r => [r[0], r[1], r[1] >= 80 ? '#2e9e5b' : r[1] >= 50 ? '#f4a300' : '#e5383b', r[3]]);
    gate = block('r-gate', 'CMC1 stage gate readiness by work package', 'For each CMC1 work package, the share of required gate items that are at Code 1 or Code 2 (the minimum to pass a gate). Worst first.', bars(wr, { pct: true }), `Green is 80% or more, amber 50 to 79%, red below 50%. ${wr[0] ? `${esc(wr[0][0])} is the furthest from passing (${wr[0][1]}%).` : ''} Work packages in red cannot pass the gate until their Code 3 items are resubmitted and accepted.`);
  }

  // 7 governance / data
  const decRows = DEC.map(([k]) => [k, pool.filter(d => ro(d).dec === k).length, DECCOL[k]]).filter(r => r[1]);
  const dq = [['Planned date set', pct(A.planned, A.n), A.planned >= A.n / 2 ? '#2e9e5b' : '#e5383b'], ['Action owner set', pct(A.owned, A.n), A.owned >= A.n / 2 ? '#2e9e5b' : '#e5383b'], ['Linked to a register document', pct(A.n - A.noDoc.length, A.n), '#4fb3e8'], ['Updated in this app', pct(A.touched, A.n), '#4fb3e8']];

  // 8 upcoming
  const up = pool.filter(d => ed(d.id).plan && !DONE.has(stOf(d)) && daysTo(ed(d.id).plan) >= 0 && daysTo(ed(d.id).plan) <= 90).sort((a, b) => ed(a.id).plan.localeCompare(ed(b.id).plan));
  const upB = [['Next 14 days', 0, 14, '#f4a300'], ['15 to 30 days', 15, 30, '#4fb3e8'], ['31 to 90 days', 31, 90, '#9aa8b8']].map(([l, a, b, c]) => [l, up.filter(d => { const k = daysTo(ed(d.id).plan); return k >= a && k <= b; }).length, c]);

  const alertRow = (d, kind) => `<tr class="al ${kind}"><td><button class="lnk" data-open="${esc(d.id)}">${esc(d.id)}</button></td><td>${esc(d.name)}<small>${esc(d.pkg)} · ${esc(ro(d).disc || d.type)}<span class="mst"> · ${esc(sl(stOf(d)))}</span></small></td><td>${kind === 'late' ? `<b class="flag late">Overdue ${-daysTo(ed(d.id).plan)} d</b>` : `<b class="flag behind">Due at ${esc(STAGES[firstDue(d)])}</b>`}</td><td>${esc(sl(stOf(d)))}</td></tr>`;
  const alerts = A.late.length + A.behind.length ? `<div class="scroll"><table class="at"><thead><tr><th>ID</th><th>Deliverable</th><th>Problem</th><th>Status</th></tr></thead><tbody>${A.late.map(d => alertRow(d, 'late')).join('')}${A.behind.filter(d => !isLate(d)).map(d => alertRow(d, 'behind')).join('')}</tbody></table></div>` : '<p class="count">Nothing overdue or behind stage. Well done.</p>';

  el.innerHTML = `
  <div class="rhead">
    <div><h2>Systems Assurance deliverables: management report</h2><p class="count">${esc(scope)} · generated ${new Date().toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} from the data on this device. Use the package buttons above to change the scope.</p></div>
    <button class="btn p noprint" id="printRep">Print or save as PDF</button>
  </div>
  <div class="stagebox noprint"><b>Where is each package now?</b> <span class="count">Used to find first submissions that are behind. ${curSet() ? '' : '<b class="bh">Assumed values: please check.</b>'}</span>
    ${['CMC1', 'STC'].map(p => `<label>${p}<select data-cur="${p}">${STAGE_FULL.map((s, i) => `<option value="${i}" ${CUR[p] === i ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>`).join('')}
    <span class="count" style="flex-basis:100%;margin:0">Target date to pass the gate into the next stage (from the programme). Used by the forecast.</span>
    ${['CMC1', 'STC'].map(p => `<label>${p} target<input type="date" data-tgt="${p}" value="${esc(TGT[p] || '')}"></label>`).join('')}</div>
  <p class="printonly count">Current design stage used: ${pkgs.map(p => `${esc(p)} ${esc(STAGE_FULL[CUR[p]])}${TGT[p] ? ` (target gate date ${esc(fmtD(TGT[p]))})` : ''}`).join('; ')}.</p>

  <section class="rp exec" style="--rag:${rag[1]}">
    <div class="ragc"><span>Overall</span><b>${rag[0]}</b><small>${rag[2]}</small></div>
    <div class="kpis">
      <div><b>${A.n}</b><span>Deliverables</span></div>
      <div><b>${pct(A.acc, A.n)}%</b><span>Accepted (Code 1 or 2) · ${A.acc}</span></div>
      <div class="w"><b>${A.c3.length}</b><span>At Code 3, to resubmit</span></div>
      <div class="${A.late.length ? 'blink' : ''}"><b>${A.late.length}</b><span>Overdue</span></div>
      <div class="${A.behind.length ? 'amber' : ''}"><b>${A.behind.length}</b><span>Behind current stage</span></div>
      <div><b>${A.soon.length}</b><span>Due in next 14 days</span></div>
    </div>
    <div class="summ"><h3>Summary for management</h3><ul>
      <li>${A.acc} of ${A.n} deliverables (${pct(A.acc, A.n)}%) are accepted. ${A.c3.length} are at Code 3 and ${A.c['Under review'] + A.c['Submitted']} are with the ER.</li>
      ${A.docs.length ? `<li>Of ${A.docs.length} documents found in the register, ${pct(A.ftr, A.docs.length)}% were accepted first time and ${pct(A.repeat, A.docs.length)}% were rejected two or more times.</li>` : ''}
      <li>${A.behind.length} first submissions are behind the current stage and ${A.late.length} are past their planned date.</li>
      ${weakest ? `<li>The weakest discipline is <b>${esc(weakest.ds)}</b>: ${weakest.a.acc} of ${weakest.g.length} accepted, ${weakest.a.noDoc.length} with no document found.</li>` : ''}
      ${A.H.length >= 2 ? (() => { const T = trendText(A.H); return `<li>This week: ${T.a.acc - T.b.acc >= 0 ? '+' : ''}${T.a.acc - T.b.acc} accepted and ${T.a.c3 - T.b.c3 >= 0 ? '+' : ''}${T.a.c3 - T.b.c3} at Code 3 compared with last week. ${T.acc4} documents accepted in the last 4 weeks${T.dir ? `, ${T.dir}` : ''}.</li>`; })() : ''}
      ${A.FC.map(f => `<li>${esc(f.p)} forecast: ${!f.back.length ? `all items for ${esc(STAGE_FULL[f.s])} are accepted` : f.fc == null ? `<b class="bh">cannot close ${esc(STAGE_FULL[f.s])}</b> at the current pace (no acceptances in ${f.wk} weeks)` : `${esc(STAGE_FULL[f.s])} items cleared by about <b>${fmtD(f.fc)}</b>${f.slip > 0 ? `, <b class="bh">${Math.ceil(f.slip / 7)} weeks late</b> against the target` : ''}`}.</li>`).join('')}
      <li>${C.length} concerns found, ${hi} of them high. The top actions are listed below.</li>
    </ul></div>
  </section>

  <section class="rp"><h3>Concerns and recommended actions</h3>
    <p class="what"><b>How to read this.</b> Each concern is found automatically from the data. <b class="sev High">High</b> needs action now, <b class="sev Medium">Medium</b> within the month, <b class="sev Low">Low</b> is for awareness. The evidence line shows the numbers behind it.</p>
    ${C.length ? `<ol class="cl">${C.map(x => `<li class="c ${x.sev}"><div class="ch"><b class="sev ${x.sev}">${x.sev}</b><h4>${esc(x.title)}</h4></div><p><b>Evidence:</b> ${esc(x.ev)}</p><p><b>Why it matters:</b> ${esc(x.why)}</p><p class="act"><b>Action:</b> ${esc(x.act)} <span class="who">${esc(x.who)} · ${esc(x.when)}</span></p></li>`).join('')}</ol>` : '<p>No concerns found.</p>'}
  </section>

  <section class="rp"><h3 class="ah">Needs attention now <span class="flag late">Flashing = overdue</span> <span class="flag behind">Amber = behind stage</span></h3>
    <p class="what"><b>What this shows.</b> Every deliverable that is past its planned date (flashing red) or whose first issue was due at or before the current stage with nothing submitted (bright amber). Tap an ID to open it.</p>${alerts}</section>

  ${weekSec(A.H)}

  <section class="rp"><h3>Forecast: what the delays mean for the next stage</h3>
    <p class="what"><b>What this shows.</b> For each package, the deliverables needed to finish the current design stage, when they are likely to reach Code 1 or 2 at the recent pace, and what the delay does to the next stage. Rows in red are expected after the target date.</p>
    <div class="fcg">${A.FC.map(fcBlock).join('')}</div></section>

  <div class="rgrid">
  ${block('r-pkg', 'Progress by package', 'Each bar is one package, split by status colour. The percentage is the share accepted (Code 1 or 2).', byPkg + legend, `Grey is work not yet visible in the register; orange is work returned for revision. The more green, the closer the package is to completing its SA deliverables.`)}
  ${block('r-stage', 'Submission load by design stage', 'How many first issues (dark) and updates (blue) the specifications require at each stage. Red shows first issues that are already behind. "now" marks the stage each package is in.', stageChart, `The busiest stage is <b>${esc(busiest.s)}</b> with ${busiest.o + busiest.u} submissions. Plan resources ahead of it. Red at or before the current stage is work that should already exist.`)}
  ${block('r-disc', 'Progress by discipline', 'Each discipline (Safety, RAM, Software, EMC and so on), weakest first. The figure on the right is accepted out of total; the small text shows how many have no document in the register.', discRows, weakest ? `<b>${esc(weakest.ds)}</b> needs the most attention. A discipline with many "no document found" items either has not started or files under numbers the register does not link yet; confirm which.` : 'No discipline data for this scope.')}
  ${block('r-qual', 'Submission quality: first-time acceptance', 'Based on the revision history of each document in the register (for example "R00 Code 3 > R01 Code 1"). The ring is the share accepted at the first issue; the bars show how many issues accepted documents needed.', quality, A.docs.length ? `Each extra issue is roughly one more review cycle with the ER. ${pct(A.ftr, A.docs.length) < 50 ? 'Fewer than half are right first time, so a stronger internal check before issue would save the most time.' : 'Most are right first time; keep the current internal review.'}` : 'Link documents in the register to see this.')}
  ${block('r-age', 'How long Code 3 returns have been waiting', 'Documents whose latest ER code is Code 3, grouped by days since that return.', ageing, 'Anything over 60 days is a red flag: the comments may need a technical decision or a meeting with the ER rather than more editing.')}
  ${gate}
  ${block('r-dec', 'What decision the ER must give', 'How many deliverables need formal Approval, Acceptance, only Review, or are for Information. "Not stated" means the spec does not say.', bars(decRows), `${A.notStated} deliverables (${pct(A.notStated, A.n)}%) have no stated decision type. Agreeing these with the ER early avoids arguments at acceptance and at the stage gate.`)}
  ${block('r-dq', 'How complete the tracking data is', 'The share of deliverables that have a planned date, an owner, a linked register document, or any update in this app.', bars(dq, { pct: true }), 'Overdue warnings only work where a planned date is set. Low figures here mean the risk picture above is incomplete, not that things are fine.')}
  ${block('r-up', 'Coming up in the next 90 days', 'Open deliverables with a planned date in the next 90 days.', bars(upB) + (up.length ? `<ul class="rl2">${up.slice(0, 8).map(d => `<li><button class="lnk" data-open="${esc(d.id)}">${esc(d.id)}</button> ${esc(d.name)} · <b class="${daysTo(ed(d.id).plan) <= 14 ? 'bh' : ''}">${fmtD(ed(d.id).plan)}</b></li>`).join('')}</ul>` : ''), up.length ? 'Items due in the next 14 days are highlighted. Check that their preparers have what they need.' : 'No planned dates in the next 90 days. Enter planned dates so this view can warn you ahead of time.')}
  </div>
  <p class="count">Sources: PML SA Deliverables Register (specification requirements, roles and decision types), PML document register export of ${esc(fmtD(regDate()))} (submissions and ER review codes), CMC1 gate tracker, and the status, dates and owners entered on this device.</p>`;
}

/* ---------- Register Upload (weekly PML document register export) ---------- */
const RKEY = 'saTracker.reg.v1', RPKEY = 'saTracker.reg.prev', RHKEY = 'saTracker.reg.hist';
const BASE_REG = '2026-12-11';   // export date of the document register built into data.json / gate.json
let REG = null, RHIST = [], PEND = null, UPBUSY = false;
try { REG = JSON.parse(localStorage.getItem(RKEY) || 'null'); } catch (e) { REG = null; }
try { RHIST = JSON.parse(localStorage.getItem(RHKEY) || '[]') || []; } catch (e) { RHIST = []; }
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const regDate = () => REG ? REG.latest : BASE_REG;                       // date of the newest entry in the register in use
const lastFri = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 2) % 7)); return ymd(d); };
const nextFri = () => { const [y, m, d] = lastFri().split('-').map(Number); return ymd(new Date(y, m - 1, d + 7)); };
const upDue = () => (REG ? REG.at.slice(0, 10) : BASE_REG) < lastFri();
const regAge = () => -daysTo(regDate());
const upDot = () => { const b = $('#upDot'); if (b) b.hidden = !upDue(); };

/* put the register's documents, statuses and gate codes into the loaded data */
function applyReg() {
  if (REG && DATA.length) {
    const base = new Map(); DATA.forEach(d => (d.docs || []).forEach(x => x.hs && base.set(x.no, x.hs)));   // uploads made before v13 have no revision dates
    DATA.forEach(d => { const r = REG.dl[d.id]; if (r) { d.docs = r.docs.map(x => x.hs || !base.has(x.no) ? x : { ...x, hs: base.get(x.no).filter(e => e[0] <= x.rev) }); d.regst = r.regst; } else { delete d.docs; d.regst = ''; } });
  }
  if (REG && GATE) {
    GATE.items.forEach(it => GATE.wps.forEach((w, i) => {
      const c = it.codes[i]; if (!c) return;
      if (c.s === undefined) c.s = c.c;
      const r = REG.gate[it.no + '|' + w.id];
      delete c.docs; delete c.diff; if (c.n === 'Not found in the document register') delete c.n;
      if (r) { c.c = r.c; c.docs = r.docs; if (r.c !== c.s) c.diff = 1; }
      else { c.c = c.s; if (/^Code [123]$/.test(c.s)) { c.n = 'Not found in the document register'; c.diff = 1; } }
    }));
    GATE.source = GATE.source.replace(/, updated from the PML document register.*$/, '') + `, updated from the PML document register (${fmtD(REG.latest)})`;
  }
}

async function readReg(file) {
  if (UPBUSY) return; UPBUSY = true; PEND = { busy: true, name: file.name }; renderUpload();
  try {
    if (!/\.xlsx$/i.test(file.name)) throw new Error('Please choose the Excel (.xlsx) export of the document register.');
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser is too old to read Excel files. Please update it, or use Chrome, Edge or Safari 16.4 or later.');
    if (!GATE) await fetch('gate.json').then(r => r.json()).then(j => { GATE = j; });
    const rows = await RegUp.readXlsx(await file.arrayBuffer());
    const m = RegUp.mapRegister(rows, GATE.wps.map(w => w.id));
    if (!m.sa) throw new Error('No System Assurance documents were found in this file. Check that it is the full PML-DOCREG export.');
    // compare with what the app shows now
    const prevSnap = REG ? REG.snap : null;
    const was = Object.fromEntries(DATA.map(d => [d.id, d.regst || '']));
    const now = Object.fromEntries(DATA.map(d => [d.id, (m.dl[d.id] || {}).regst || '']));
    const stch = DATA.filter(d => was[d.id] !== now[d.id]).map(d => ({ id: d.id, name: d.name, pkg: d.pkg, a: was[d.id], b: now[d.id] }));
    let docch = null;
    if (prevSnap) docch = RegUp.diffSnaps(prevSnap, m.snap);
    else { // first upload on this device: compare with the documents built into the app
      const base = {}; DATA.forEach(d => (d.docs || []).forEach(x => { base[x.no] = [x.rev, x.info ? 'For information' : x.c, x.t.slice(0, 120), d.id]; }));
      const cur = {}; Object.entries(m.snap).forEach(([no, v]) => { if (v[3]) cur[no] = v; });
      docch = RegUp.diffSnaps(base, cur);
    }
    PEND = { name: file.name, size: file.size, m, stch, docch, older: REG && m.latest < REG.latest, same: REG && m.latest === REG.latest };
  } catch (e) { PEND = { err: e.message || String(e), name: file.name }; }
  UPBUSY = false; renderUpload();
}
function applyPending() {
  const P = PEND; if (!P || !P.m) return;
  const prev = REG;
  const accepted = Object.values(P.m.dl).filter(x => OK.has(x.regst)).length, c3 = Object.values(P.m.dl).filter(x => x.regst === 'Comments to address').length;
  REG = { at: new Date().toISOString(), file: P.name, total: P.m.total, latest: P.m.latest, sa: P.m.sa, dl: P.m.dl, gate: P.m.gate, unlinked: P.m.unlinked, snap: P.m.snap,
    chg: { docs: P.docch.slice(0, 200), st: P.stch, from: prev ? prev.latest : BASE_REG } };
  RHIST.unshift({ at: REG.at, file: P.name, latest: P.m.latest, sa: P.m.sa, linked: Object.keys(P.m.dl).length, acc: accepted, c3, st: P.stch.length, docs: P.docch.length });
  RHIST = RHIST.slice(0, 26);
  try {
    if (prev) localStorage.setItem(RPKEY, JSON.stringify(prev)); else localStorage.removeItem(RPKEY);
    localStorage.setItem(RKEY, JSON.stringify(REG)); localStorage.setItem(RHKEY, JSON.stringify(RHIST));
  } catch (e) { toast('Could not save the upload on this device (storage full)'); }
  PEND = null; reloadBase(() => { render(); toast(`Register updated: ${P.stch.length} status changes, ${P.docch.length} document changes`); });
}
/* fresh copies of the built-in data, then apply the register on top */
function reloadBase(done) {
  Promise.all([fetch('data.json').then(r => r.json()), fetch('gate.json').then(r => r.json())]).then(([d, g]) => { DATA = d; GATE = g; applyReg(); upDot(); done && done(); })
    .catch(() => { applyReg(); upDot(); done && done(); });
}
function undoUpload() {
  let prev = null; try { prev = JSON.parse(localStorage.getItem(RPKEY) || 'null'); } catch (e) {}
  REG = prev; RHIST.shift();
  try { if (prev) localStorage.setItem(RKEY, JSON.stringify(prev)); else localStorage.removeItem(RKEY); localStorage.removeItem(RPKEY); localStorage.setItem(RHKEY, JSON.stringify(RHIST)); } catch (e) {}
  reloadBase(() => { render(); toast(prev ? `Back to the register of ${fmtD(prev.latest)}` : 'Back to the built-in register data'); });
}
const overrides = () => DATA.filter(d => { const e = ed(d.id); return e.status && d.regst && e.status !== d.regst; });

const CHK = { new: 'New document', rev: 'New revision', code: 'Review code changed', gone: 'No longer in register' };
const chgItem = x => { const bad = x.c === 'Code 3'; return `<li class="${x.k} ${bad ? 'bad' : ''}"><span class="tag">${esc(CHK[x.k])}</span><b>${esc(x.no)}</b> R${esc(x.rev)} · ${esc(x.c)}${x.prev ? ` <small>was ${esc(x.prev)}</small>` : ''}<small>${esc(x.t)}${x.dls ? ` · ${x.dls.split(' ').map(i => `<button class="lnk" data-open="${esc(i)}">${esc(i)}</button>`).join(' ')}` : ''}</small></li>`; };
const stItem = x => `<li class="code ${x.b === 'Comments to address' ? 'bad' : ''}"><button class="lnk" data-open="${esc(x.id)}">${esc(x.id)}</button> ${esc(x.name)}<small>${esc(x.pkg)} · ${esc(sl(x.a || 'Not started'))} → <b>${esc(sl(x.b || 'Not started'))}</b></small></li>`;
const listOrMore = (arr, fn, n) => arr.length ? `<ul class="chl">${arr.slice(0, n).map(fn).join('')}</ul>${arr.length > n ? `<p class="count">…and ${arr.length - n} more.</p>` : ''}` : '<p class="count">None.</p>';

function renderUpload() {
  const el = $('#vUp'); if (!el || view !== 'up') return;
  const due = upDue(), lf = lastFri(), nf = nextFri(), age = regAge();
  const status = due
    ? `<div class="due" role="alert"><b>This week's register upload is due.</b> The data in the app is from the register of ${fmtD(regDate())} (${age} days old). Please upload the latest export${lf === today() ? ' today' : ` from Friday ${fmtD(lf)}`}.</div>`
    : `<div class="ok"><b>Up to date for this week.</b> Data is from the register of ${fmtD(regDate())}${REG ? `, uploaded ${fmtD(REG.at.slice(0, 10))} (${esc(REG.file)})` : ' (built into the app)'}. Next upload: Friday ${fmtD(nf)}.</div>`;
  let pend = '';
  if (PEND && PEND.busy) pend = `<div class="rp"><span class="spin"></span>Reading <b>${esc(PEND.name)}</b>… this takes a few seconds for a large register.</div>`;
  else if (PEND && PEND.err) pend = `<div class="rp due" style="animation:none"><b>Could not use ${esc(PEND.name)}.</b><br>${esc(PEND.err)}</div>`;
  else if (PEND && PEND.m) {
    const P = PEND, m = P.m;
    pend = `<div class="rp" id="upPrev"><h3>Check before applying</h3>
      ${P.older ? `<div class="due" style="animation:none"><b>This file is older</b> than the register already loaded (${fmtD(m.latest)} vs ${fmtD(REG.latest)}). Only apply it if you mean to go back.</div>` : ''}
      ${P.same ? `<p class="count">This file has the same latest date as the register already loaded (${fmtD(m.latest)}).</p>` : ''}
      <dl class="kv"><dt>File</dt><dd>${esc(P.name)} (${(P.size / 1048576).toFixed(1)} MB)</dd><dt>Rows read</dt><dd>${m.total.toLocaleString()} documents and drawings</dd><dt>Newest entry</dt><dd>${fmtD(m.latest)}</dd>
      <dt>SA documents found</dt><dd>${m.sa}, linked to ${Object.keys(m.dl).length} deliverables and ${Object.keys(m.gate).length} CMC1 gate cells</dd></dl>
      <h4>Deliverable status changes (${P.stch.length})</h4>${listOrMore(P.stch, stItem, 15)}
      <h4>Document changes ${REG ? 'since the last upload' : 'compared with the data built into the app'} (${P.docch.length})</h4>${listOrMore(P.docch, chgItem, 15)}
      <div class="up-acts"><button class="btn p" id="upApply">Apply this update</button><button class="btn" id="upCancel">Cancel</button></div></div>`;
  }
  const C = REG && REG.chg;
  const last = C ? `<details class="rp" ${PEND ? '' : 'open'}><summary>What changed in the last upload (${fmtD(REG.at.slice(0, 10))})</summary>
      <p class="count">Compared with the register of ${fmtD(C.from)}.</p>
      <h4>Deliverable status changes (${C.st.length})</h4>${listOrMore(C.st, stItem, 40)}
      <h4>Document changes (${C.docs.length})</h4>${listOrMore(C.docs, chgItem, 40)}</details>` : '';
  const ov = overrides();
  const ovBox = ov.length ? `<div class="rp"><h3>Your own status is overriding the register for ${ov.length} deliverable${ov.length > 1 ? 's' : ''}</h3><p class="count">A status you saved yourself always wins over the register. If the register is now correct, switch these back.</p>
      ${listOrMore(ov.map(d => ({ id: d.id, name: d.name, pkg: d.pkg, a: ed(d.id).status, b: d.regst })), x => `<li class="code"><button class="lnk" data-open="${esc(x.id)}">${esc(x.id)}</button> ${esc(x.name)}<small>Yours: ${esc(sl(x.a))} · Register: <b>${esc(sl(x.b))}</b></small></li>`, 10)}
      <div class="up-acts"><button class="btn" id="upUseReg">Use the register status for all ${ov.length}</button></div></div>` : '';
  const hist = RHIST.length ? `<div class="rp"><h3>Upload history on this device</h3><div class="gtw"><table class="at"><thead><tr><th>Uploaded</th><th>Register date</th><th>SA docs</th><th>Accepted</th><th>Code 3</th><th>Changes</th></tr></thead><tbody>
      ${RHIST.map(h => `<tr><td>${fmtD(h.at.slice(0, 10))}</td><td>${fmtD(h.latest)}</td><td>${h.sa}</td><td>${h.acc}</td><td>${h.c3}</td><td>${h.st} status, ${h.docs} docs</td></tr>`).join('')}</tbody></table></div>
      <p class="count">Accepted and Code 3 count deliverables (worst code across work packages).</p></div>` : '';
  const unl = REG && REG.unlinked.length ? `<details class="rp"><summary>SA documents not linked to any deliverable (${REG.unlinked.length})</summary><p class="count">These look like System Assurance documents but did not match a deliverable type. Tell the app owner if one should be linked.</p>${listOrMore(REG.unlinked.map(x => ({ ...x, k: 'new' })), x => `<li><b>${esc(x.no)}</b> R${esc(x.rev)} · ${esc(x.c)}<small>${esc(x.t)}</small></li>`, 50)}</details>` : '';
  el.innerHTML = `<div class="rhead"><div><h2 style="font-size:24px">Register Upload</h2><p class="count">Upload the PML document register every Friday to refresh statuses, document links, review codes and the CMC1 gate across the whole app.</p></div></div>
    ${status}
    <div class="rp"><h3>How to upload</h3><ol class="steps">
      <li><span>Every <b>Friday</b>, export the document register from the PML document system as Excel (the <b>PML-DOCREG</b> export, all rows).</span></li>
      <li><span>Tap <b>Choose register file</b> below and pick the .xlsx file (on a phone, look in Downloads or Files).</span></li>
      <li><span>Check the summary of what will change, then tap <b>Apply this update</b>. Every tab updates straight away.</span></li></ol>
      <div class="drop" id="upDrop" role="button" tabindex="0"><b>Choose register file</b><span class="count">or drag the .xlsx file here · read on this device, nothing is sent anywhere</span></div></div>
    ${pend}${last}${ovBox}${hist}${unl}
    <div class="rp"><h3>Good to know</h3><ul class="rl2">
      <li>The upload is saved on this phone or computer only, like your other updates. Each person who uses the app uploads on their own device.</li>
      <li>The app picks out System Assurance documents (plans, hazard analyses, RAM, safety, software, cyber, EMC and similar) and links them to deliverables and CMC1 gate items by their titles.</li>
      <li>A deliverable's register status is the <b>worst</b> review code across its documents and work packages. A status you set yourself still wins.</li>
      <li>Your planned dates, owners and notes are never changed by an upload.</li></ul>
      <div class="up-acts">${REG ? `<button class="btn" id="upUndo">Undo last upload</button>` : ''}${REG ? `<button class="btn d" id="upBase">Go back to the built-in data</button>` : ''}</div></div>`;
}

/* ---------- CMC1 gate status per work package ---------- */
const GKEY = 'saTracker.gate.v1';
let GATE = null, GE = {}, GW = 'All', G3 = false;
try { GE = JSON.parse(localStorage.getItem(GKEY) || '{}') || {}; } catch (e) { GE = {}; }
const saveG = () => { try { localStorage.setItem(GKEY, JSON.stringify(GE)); } catch (e) { toast('Could not save on this device'); } };
const GCODES = [['Code 1', '#2e9e5b'], ['Code 2', '#8fd19e'], ['Code 3', '#ff7a1a'], ['Under review', '#8a63d2'], ['Not submitted', '#9aa8b8']];
const GCOL = Object.fromEntries(GCODES);
const GREQ = new Set(GCODES.map(c => c[0]));
const gk = (no, w) => `${no}|${w}`;
const gval = (it, i) => { const base = it.codes[i] || { c: 'N/A' }; const e = GE[gk(it.no, GATE.wps[i].id)]; return e ? { ...base, ...e, base: base.c } : { ...base, base: base.c }; };
const gshort = c => c.startsWith('Code ') ? c.replace('Code ', 'C') : c === 'Under review' ? 'Rev' : c === 'Not submitted' ? 'Not sub.' : c === 'Sub-items' ? 'Sub' : c.startsWith('See item') ? '→ ' + c.split(' ').pop() : c === 'Duplicate' ? 'Dup' : '–';
function gcount(i) {
  const c = Object.fromEntries(GCODES.map(x => [x[0], 0])); let req = 0;
  GATE.items.forEach(it => { const v = gval(it, i).c; if (GREQ.has(v)) { c[v]++; req++; } });
  return { c, req };
}
function gbar(c, req) { return GCODES.map(([s, col]) => c[s] ? `<i style="width:${(c[s] / req * 100).toFixed(2)}%;background:${col}" title="${esc(s)}: ${c[s]}"></i>` : '').join(''); }
function gItems() {
  const q = F.q.toLowerCase().split(/\s+/).filter(Boolean);
  return GATE.items.filter(it => {
    if (q.length && !q.every(w => (it.no + ' ' + it.name + ' ' + (it.rem || '')).toLowerCase().includes(w))) return false;
    if (G3) { const idx = GW === 'All' ? GATE.wps.map((_, i) => i) : [GATE.wps.findIndex(w => w.id === GW)]; return idx.some(i => gval(it, i).c === 'Code 3'); }
    return true;
  });
}
function renderGate() {
  const el = $('#vGate');
  if (!GATE) { el.innerHTML = '<div class="empty">Gate status is loading. Open the app once while online.</div>'; return; }
  const tot = Object.fromEntries(GCODES.map(x => [x[0], 0])); let treq = 0;
  const per = GATE.wps.map((w, i) => { const r = gcount(i); GCODES.forEach(([s]) => tot[s] += r.c[s]); treq += r.req; return r; });
  const pct = v => treq ? Math.round(v / treq * 100) : 0;
  const wcards = GATE.wps.map((w, i) => { const { c, req } = per[i]; return `<button class="wpc" data-gw="${esc(w.id)}" aria-pressed="${GW === w.id}">
      <span class="t"><b>${esc(w.id)}</b><span class="num">${c['Code 1'] + c['Code 2']}/${req}</span></span>
      <span class="minitrack">${gbar(c, req)}</span><small>${esc(w.gate)} · ${esc(w.by)}</small></button>`; }).join('');
  const items = gItems();
  let body;
  if (GW === 'All') {
    body = `<div class="gtw"><table class="gt"><thead><tr><th>Item</th>${GATE.wps.map(w => `<th><button class="lnk" data-gw="${esc(w.id)}">${esc(w.id.replace('Station ', ''))}</button></th>`).join('')}</tr></thead><tbody>
      ${items.map(it => `<tr class="${it.of ? 'sub' : ''}"><th>${esc(it.no)} ${esc(it.name)}${it.rem ? `<small>${esc(it.rem)}</small>` : ''}</th>${GATE.wps.map((w, i) => { const v = gval(it, i); const ed = GE[gk(it.no, w.id)]; return `<td><button class="gcell ${GREQ.has(v.c) ? 'req' : ''} ${ed ? 'ed' : ''} ${it.codes[i]?.diff ? 'df' : ''}" data-gc="${esc(gk(it.no, w.id))}" style="${GCOL[v.c] ? `--c:${GCOL[v.c]}` : ''}" title="${esc(w.id)}: ${esc(v.c)}${v.n ? ' · ' + esc(v.n) : ''}">${esc(gshort(v.c))}</button></td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div>`;
  } else {
    const i = GATE.wps.findIndex(w => w.id === GW), w = GATE.wps[i];
    body = `<div class="sec"><h2>${esc(w.id)}</h2><p class="count">${esc(w.gate)} · ${esc(w.by)} · <button class="lnk" data-gw="All">Back to all work packages</button></p>
      ${items.map(it => { const v = gval(it, i); const ed = GE[gk(it.no, w.id)]; return `<button class="gitem ${it.of ? 'sub' : ''}" data-gc="${esc(gk(it.no, w.id))}"><span><b>${esc(it.no)}</b> ${esc(it.name)}${v.n || ed?.date ? `<small>${esc([ed?.date ? fmtD(ed.date) : '', v.n || ''].filter(Boolean).join(' · '))}</small>` : ''}</span><span class="pill">${GCOL[v.c] ? `<span class="dot" style="background:${GCOL[v.c]}"></span>` : ''}${esc(v.c)}${ed ? ' ✎' : ''}</span></button>`; }).join('') || '<div class="empty">Nothing matches</div>'}</div>`;
  }
  el.innerHTML = `<p class="count"><span>${esc(GATE.title)}. Starting values from ${esc(GATE.source)}. Cells marked with a dot changed from the tracker sheet; tap any cell for details or to update it. <button class="lnk" id="keyLink3">Review codes</button></span></p>
    <div class="sec"><h2>All CMC1 work packages</h2>
      <div class="gfig"><div><b>${treq}</b><span>Required</span></div><div><b>${tot['Code 1']}</b><span>Code 1 (${pct(tot['Code 1'])}%)</span></div><div><b>${tot['Code 2']}</b><span>Code 2</span></div><div><b class="o">${tot['Code 3']}</b><span>Code 3 (${pct(tot['Code 3'])}%)</span></div><div><b>${tot['Under review'] + tot['Not submitted']}</b><span>Under review or not submitted</span></div></div>
      <div class="minitrack" style="height:12px">${gbar(tot, treq || 1)}</div>
      <div class="legend gl">${GCODES.map(([s, c]) => `<span><span class="dot" style="background:${c}"></span>${esc(s)}</span>`).join('')}</div></div>
    <div class="wps">${wcards}</div>
    <p class="count"><span>Figures on each work package are Code 1 or 2 out of required. ${items.length} of ${GATE.items.length} items shown.</span><button class="fb" id="g3" aria-pressed="${G3}">${G3 ? 'Showing Code 3 only' : 'Code 3 only'}</button></p>
    ${body}`;
}
function openCell(key) {
  const [no, wid] = key.split('|'); const it = GATE.items.find(x => x.no === no); const i = GATE.wps.findIndex(w => w.id === wid); const w = GATE.wps[i];
  const v = gval(it, i), e = GE[key] || {};
  const opts = [...new Set([...GCODES.map(c => c[0]), 'N/A', v.base])];
  const hist = (e.hist || []).slice(-6).reverse().map(h => `<li>${new Date(h.t).toLocaleString()} · ${esc(h.m)}</li>`).join('');
  $('#dlg').innerHTML = `<div class="sh"><div style="flex:1"><div class="meta"><span class="id">Item ${esc(no)}</span><span class="pk">CMC1</span><span>${esc(w.id)} · ${esc(w.gate)}</span></div><h2 style="margin-top:4px">${esc(it.name)}</h2></div><button class="x" data-close aria-label="Close">×</button></div>
    <div class="sb"><dl class="kv"><dt>Work package</dt><dd>${esc(w.id)} (${esc(w.by)})</dd><dt>Document register</dt><dd>${it.codes[i]?.docs ? esc(it.codes[i].c) + '<small>' + esc(it.codes[i].docs) + '</small>' : esc(it.codes[i]?.n || 'No matching document')}</dd><dt>Tracker sheet</dt><dd>${esc(it.codes[i]?.s || v.base)}${it.codes[i]?.diff ? ' <span class="chg">differs from register</span>' : ''}</dd>${it.of ? `<dt>Part of</dt><dd>Item ${esc(it.of)}</dd>` : ''}${it.rem ? `<dt>Remarks</dt><dd>${esc(it.rem)}</dd>` : ''}</dl>
    <form class="frm" id="gf">
      <label class="w">Review code<select name="c">${opts.map(o => `<option ${o === v.c ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
      <label>Date of code / submission<input type="date" name="date" value="${esc(e.date || '')}"></label>
      <label>Revision<input name="revn" value="${esc(e.revn || '')}" placeholder="e.g. R01"></label>
      <label class="w">Submission / document ref<input name="ref" value="${esc(e.ref || '')}"></label>
      <label class="w">Notes<textarea name="note" placeholder="Comments to close, resubmission plan">${esc(e.note || '')}</textarea></label>
    </form>
    <div class="acts"><button class="btn p" id="gSave">Save</button><button class="btn" data-close>Cancel</button>${GE[key] ? '<button class="btn d" id="gReset">Back to starting value</button>' : ''}</div>
    ${hist ? `<ul class="hist">${hist}</ul>` : ''}</div>`;
  $('#dlg').dataset.gk = key; $('#dlg').dataset.id = '';
  $('#dlg').showModal();
}
function saveCell() {
  const key = $('#dlg').dataset.gk; const [no, wid] = key.split('|');
  const it = GATE.items.find(x => x.no === no); const i = GATE.wps.findIndex(w => w.id === wid);
  const fd = new FormData($('#gf')); const prev = GE[key] ? JSON.parse(JSON.stringify(GE[key])) : null;
  const n = { ...(GE[key] || {}) }; const ch = [];
  for (const [k, v] of fd) { const val = String(v).trim(); const cur = k === 'c' ? gval(it, i).c : (n[k] || ''); if (cur !== val) { ch.push(k === 'c' ? `Code → ${val}` : k === 'revn' ? 'revision' : k); n[k] = val; } }
  if (!ch.length) { $('#dlg').close(); return; }
  if (!n.c) n.c = gval(it, i).c;
  n.ts = Date.now(); n.hist = [...(n.hist || []), { t: n.ts, m: ch.join(', ') }].slice(-20);
  GE[key] = n; saveG();
  undo = () => { if (prev) GE[key] = prev; else delete GE[key]; saveG(); render(); };
  $('#dlg').close(); render(); toast(`Item ${no} · ${wid} saved`, true);
}
async function exportGate() {
  if (!GATE) return toast('Gate status not loaded yet');
  toast('Preparing Excel file…');
  const rows = GATE.items.map(it => { const r = { Item: it.no, Deliverable: it.name, 'Part of item': it.of || '' }; GATE.wps.forEach((w, i) => { const v = gval(it, i); const e = GE[gk(it.no, w.id)]; r[w.id] = v.c + (e && e.date ? ` (${e.date})` : ''); }); r.Remarks = it.rem || ''; return r; });
  const sum = GATE.wps.map((w, i) => { const { c, req } = gcount(i); return { 'Work package': w.id, Gate: w.gate, Consultant: w.by, Required: req, ...c, 'Code 1 or 2 %': req ? Math.round((c['Code 1'] + c['Code 2']) / req * 100) : 0 }; });
  const notes = Object.entries(GE).map(([k, e]) => { const [no, w] = k.split('|'); return { Item: no, 'Work package': w, Code: e.c || '', Date: e.date || '', Revision: e.revn || '', Ref: e.ref || '', Notes: e.note || '', 'Last updated': e.ts ? new Date(e.ts).toLocaleString() : '' }; });
  try {
    await loadXLSX();
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Gate status');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sum), 'Summary');
    if (notes.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(notes), 'My changes');
    XLSX.writeFile(wb, `CMC1-gate-status-${stamp()}.xlsx`); toast('Excel file saved');
  } catch (e) { toast('Excel needs a connection the first time.'); }
}

/* ---------- detail sheet ---------- */
const CCOL = { 'Code 1': '#2e9e5b', 'Code 2': '#8fd19e', 'Code 3': '#ff7a1a', 'Under review': '#8a63d2', 'For information': '#9aa8b8' };
function docsHTML(d) {
  const ds = d.docs || [];
  if (!ds.length) return `<h3 class="kh">In the document register</h3><p class="count">No matching document found in the PML document register (${esc(fmtD(regDate()))}).</p>`;
  const sub = ds.filter(x => !x.info), inf = ds.filter(x => x.info);
  const row = x => `<li><span class="pill"><span class="dot" style="background:${CCOL[x.c] || '#9aa8b8'}"></span>${esc(x.c)}</span><span><b>${esc(x.no)}</b> R${esc(x.rev)}${x.wp ? ' · ' + esc(x.wp) : ''} · ${esc(fmtD(x.d))}<small>${esc(x.t)}</small>${x.h && x.h.includes('>') ? `<small>History: ${esc(x.h)}</small>` : ''}</span></li>`;
  return `<h3 class="kh">In the document register (${sub.length})</h3>
    ${d.regst && !ed(d.id).status ? `<p class="count">Status shown is from the register: ${esc(sl(d.regst))} (worst code across work packages). Save your own status to override it.</p>` : ''}
    <ul class="docs">${sub.slice(0, 6).map(row).join('')}</ul>
    ${sub.length > 6 ? `<details class="abbr"><summary>${sub.length - 6} more documents</summary><ul class="docs">${sub.slice(6).map(row).join('')}</ul></details>` : ''}
    ${inf.length ? `<details class="abbr"><summary>Meeting minutes and records (${inf.length})</summary><ul class="docs">${inf.map(row).join('')}</ul></details>` : ''}`;
}
function rolesHTML(d) {
  const r = ro(d);
  if (!r.dec) return `<dl class="kv"><dt>Prepared by</dt><dd>${esc(d.resp)}</dd><dt>Acceptance</dt><dd>${esc(d.rev)}</dd></dl>`;
  const step = (n, t, v, cls = '') => v ? `<li class="${cls}"><b>${n}</b><span><small>${t}</small>${esc(v)}</span></li>` : '';
  return `<h3 class="kh">Who does what</h3><ol class="flow">
    ${step(1, 'Prepares', d.resp)}
    ${step('+', 'Input from', r.inp, 'aux')}
    ${step(2, 'Internal review and sign-off', r.int)}
    ${step('+', 'Independent assessment', r.ind, 'aux')}
    ${step(3, 'Reviews (Employer side)', r.rvw)}
    <li><b>4</b><span><small>Accepts / approves</small>${esc(d.rev)} <span class="dec" style="--c:${DECCOL[r.dec] || '#9aa8b8'}">${esc(r.dec)}</span><em>${esc(r.basis)}</em></span></li>
    ${step('G', 'Stage gate', r.gate, 'aux')}
  </ol>${r.chk ? `<p class="chk">${esc(r.chk)}</p>` : r.dec === 'Not stated' ? '<p class="chk">The spec gives no decision type for this deliverable. Confirm with the ER whether it needs Approval or Acceptance.</p>' : ''}`;
}
function openDetail(id) {
  const d = DATA.find(x => x.id === id); if (!d) return;
  const e = ed(id);
  const opt = (v, sel) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(sl(v))}</option>`;
  const hist = (e.hist || []).slice(-8).reverse().map(h => `<li>${new Date(h.t).toLocaleString()} · ${esc(h.m)}</li>`).join('');
  $('#dlg').innerHTML = `
    <div class="sh"><div style="flex:1"><div class="meta"><span class="id">${esc(d.id)}</span><span class="pk ${esc(d.pkg)}">${esc(d.pkg)}</span><span>${esc(d.type)}</span></div><h2 style="margin-top:4px">${esc(d.name)}</h2></div><button class="x" data-close aria-label="Close">×</button></div>
    <div class="sb">
      <div class="st7">${d.st.map((v, i) => `<div title="${esc(STAGE_FULL[i])}"><b>${esc(v) || '–'}</b>${STAGES[i]}</div>`).join('')}</div>
      <p class="lg">${[...new Set(d.st.filter(Boolean).concat('–'))].map(c => `<b>${esc(c)}</b> ${esc((CODES.find(x => x[0] === c) || [, ''])[1])}`).join(' · ')}<br>${STAGE_KEY.map(([a, b]) => a === b ? `<b>${esc(a)}</b>` : `<b>${esc(a)}</b> ${esc(b)}`).join(' · ')}</p>
      <dl class="kv">
        <dt>Source</dt><dd>${esc(d.doc)}</dd>
        <dt>Clause</dt><dd>${esc(d.clause)}</dd>
        ${d.due ? `<dt>Due / trigger</dt><dd>${esc(d.due)}</dd>` : ''}
        ${d.freq ? `<dt>Updates</dt><dd>${esc(d.freq)}</dd>` : ''}
        ${d.notes ? `<dt>Spec notes</dt><dd>${esc(d.notes)}</dd>` : ''}
      </dl>
      ${rolesHTML(d)}
      ${docsHTML(d)}
      ${(() => { const sh = shortsIn(d); return sh.length ? `<details class="abbr"><summary>Short forms on this item (${sh.length})</summary><dl class="kv">${keyRows(sh.map(k => [k, GLOSS[k]]))}</dl></details>` : ''; })()}
      <form class="frm" id="ef">
        <label class="w">Status<select name="status">${STATUS.map(s => opt(s[0], e.status || d.regst || 'Not started')).join('')}</select></label>
        <label>Planned submission<input type="date" name="plan" value="${esc(e.plan || '')}"></label>
        <label>Actual submission<input type="date" name="sub" value="${esc(e.sub || '')}"></label>
        <label>Accepted on<input type="date" name="acc" value="${esc(e.acc || '')}"></label>
        <label>Revision<input name="revn" value="${esc(e.revn || '')}" placeholder="e.g. Rev 02"></label>
        <label class="w">Submission / document ref<input name="ref" value="${esc(e.ref || d.ref || '')}" placeholder="e.g. PML-SRSC-CMC1-…"></label>
        <label class="w">Action owner<input name="owner" value="${esc(e.owner || '')}"></label>
        <label class="w">My notes<textarea name="notes" placeholder="Comments, next steps, review outcome">${esc(e.notes || '')}</textarea></label>
      </form>
      <div class="acts"><button class="btn p" id="saveBtn">Save</button><button class="btn" data-close>Cancel</button>${ED[id] ? '<button class="btn d" id="clrBtn">Clear my updates</button>' : ''}</div>
      ${hist ? `<ul class="hist">${hist}</ul>` : ''}
    </div>`;
  $('#dlg').dataset.id = id;
  $('#dlg').showModal();
}

function saveDetail() {
  const id = $('#dlg').dataset.id;
  const fd = new FormData($('#ef'));
  const prev = ED[id] ? JSON.parse(JSON.stringify(ED[id])) : null;
  const n = { ...(ED[id] || {}) };
  const changes = [];
  for (const [k, v] of fd) { const val = String(v).trim(); if ((n[k] || '') !== val) { changes.push(k === 'status' ? `Status → ${val}` : k); n[k] = val; } }
  if (!changes.length) { $('#dlg').close(); return; }
  if (n.status === 'Submitted' && !n.sub) n.sub = today();
  if (OK.has(n.status) && !n.acc) n.acc = today();
  n.ts = Date.now();
  n.hist = [...(n.hist || []), { t: n.ts, m: changes.map(c => c === 'plan' ? 'planned date' : c === 'sub' ? 'submission date' : c === 'acc' ? 'acceptance date' : c === 'revn' ? 'revision' : c).join(', ') }].slice(-30);
  ED[id] = n; save();
  undo = () => { if (prev) ED[id] = prev; else delete ED[id]; save(); render(); };
  $('#dlg').close(); render(); toast(`${id} saved`, true);
}

/* ---------- filters ---------- */
function openFilters() {
  const uniq = k => [...new Set(DATA.map(d => d[k]).filter(Boolean))].sort();
  const sel = (name, label, opts, cur) => `<label class="w">${label}<select name="${name}"><option value="">Any</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  $('#flt').innerHTML = `
    <div class="sh"><h2>Filters</h2><button class="x" data-close aria-label="Close">×</button></div>
    <div class="sb"><form class="frm" id="ff">
      ${sel('status', 'Status', STATUS.map(s => [s[0], sl(s[0])]), F.status)}
      ${sel('doc', 'Source document', uniq('doc').map(v => [v, v]), F.doc)}
      ${sel('stage', 'Due at stage', STAGE_FULL.map((s, i) => [i, s]), F.stage)}
      ${sel('type', 'Type', uniq('type').map(v => [v, v]), F.type)}
      ${sel('resp', 'Prepared by', uniq('resp').map(v => [v, v]), F.resp)}
      ${sel('disc', 'Discipline', [...new Set(DATA.map(d => ro(d).disc).filter(Boolean))].sort().map(v => [v, v]), F.disc)}
      ${sel('dec', 'Decision needed', DEC.map(x => [x[0], x[0]]), F.dec)}
      ${sel('acc', 'Accepted / approved by', uniq('rev').map(v => [v, v]), F.acc)}
      ${sel('ind', 'Independent assessor', ['ISA', 'ICSA', 'Independent Software Assessor', 'Third party', 'IAAC', 'None'].map(v => [v, v]), F.ind)}
      <label class="w" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="chk" ${F.chk ? 'checked' : ''} style="width:22px;height:22px">Decision type to confirm with ER</label>
      <label class="w" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="late" ${F.late ? 'checked' : ''} style="width:22px;height:22px">Overdue only</label>
      <label class="w" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="behind" ${F.behind ? 'checked' : ''} style="width:22px;height:22px">Behind current stage only</label>
      <label class="w" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="mine" ${F.mine ? 'checked' : ''} style="width:22px;height:22px">Only ones I have updated</label>
    </form>
    <div class="acts"><button class="btn p" id="fApply">Show results</button><button class="btn" id="fReset">Reset</button></div></div>`;
  $('#flt').showModal();
}
function applyFilters() {
  const fd = new FormData($('#ff'));
  ['status', 'doc', 'stage', 'type', 'resp', 'disc', 'dec', 'acc', 'ind'].forEach(k => F[k] = fd.get(k) || '');
  F.late = !!fd.get('late'); F.behind = !!fd.get('behind'); F.mine = !!fd.get('mine'); F.chk = !!fd.get('chk');
  $('#flt').close(); setView('list');
}
function resetFilters() { Object.assign(F, { status: '', doc: '', stage: '', type: '', resp: '', disc: '', dec: '', acc: '', ind: '', chk: false, late: false, behind: false, mine: false, q: '' }); $('#q').value = ''; }

/* ---------- export / backup ---------- */
function rowsOut() {
  return DATA.map(d => {
    const e = ed(d.id);
    const r = { ID: d.id, Package: d.pkg, 'Source document': d.doc, 'Clause ref': d.clause, Deliverable: d.name, Type: d.type };
    STAGE_FULL.forEach((s, i) => r[s] = d.st[i]);
    Object.assign(r, { 'Due / trigger': d.due, 'Frequency / updates': d.freq, 'Discipline': ro(d).disc || '', 'Prepares (responsible)': d.resp, 'Inputs from': ro(d).inp || '', 'Internal review and sign-off': ro(d).int || '', 'Independent assessment': ro(d).ind || '', 'Reviews (Employer side)': ro(d).rvw || '', 'Accepts / approves': d.rev, 'Decision type': ro(d).dec || '', 'Check with ER': ro(d).chk || '', 'Spec notes and gaps': d.notes,
      Status: sl(stOf(d)), 'Planned submission': e.plan || '', 'Actual submission': e.sub || '', 'Accepted on': e.acc || '', Revision: e.revn || '', 'Submission ref': e.ref || d.ref || '', 'Register status': d.regst ? sl(d.regst) : '', 'Register documents': (d.docs || []).filter(x => !x.info).map(x => `${x.no} R${x.rev} (${x.c})`).join('; '), 'Action owner': e.owner || '', 'My notes': e.notes || '', Overdue: isLate(d) ? 'Yes' : '', 'Behind current stage': isBehind(d) ? 'Yes' : '', 'Last updated': e.ts ? new Date(e.ts).toLocaleString() : '' });
    return r;
  });
}
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const stamp = () => today();
function exportCSV() {
  const rows = rowsOut(), h = Object.keys(rows[0]);
  const q = v => /[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const csv = '﻿' + [h.map(q).join(','), ...rows.map(r => h.map(k => q(r[k] ?? '')).join(','))].join('\r\n');
  download(new Blob([csv], { type: 'text/csv' }), `SA-deliverables-${stamp()}.csv`);
}
function loadXLSX() {
  return window.XLSX ? Promise.resolve() : new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}
async function exportXLSX() {
  toast('Preparing Excel file…');
  try {
    await loadXLSX();
    const ws = XLSX.utils.json_to_sheet(rowsOut());
    ws['!cols'] = Object.keys(rowsOut()[0]).map(k => ({ wch: ['Deliverable', 'Due / trigger', 'Spec notes and gaps', 'My notes', 'Source document'].includes(k) ? 40 : 14 }));
    ws['!autofilter'] = { ref: ws['!ref'] };
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Tracker');
    XLSX.writeFile(wb, `SA-deliverables-${stamp()}.xlsx`);
    toast('Excel file saved');
  } catch (e) { toast('Excel needs a connection the first time. CSV works offline.'); }
}
function backup() { download(new Blob([JSON.stringify({ app: 'sa-tracker', v: 2, at: new Date().toISOString(), edits: ED, gate: GE }, null, 1)], { type: 'application/json' }), `SA-tracker-backup-${stamp()}.json`); }
function restore(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result); const e = j.edits || j;
      if (typeof e !== 'object' || Array.isArray(e)) throw 0;
      const ids = new Set(DATA.map(d => d.id)); let n = 0;
      for (const [k, v] of Object.entries(e)) if (ids.has(k) && v && typeof v === 'object') { ED[k] = v; n++; }
      let g = 0;
      if (j.gate && typeof j.gate === 'object' && !Array.isArray(j.gate)) { for (const [k, v] of Object.entries(j.gate)) if (v && typeof v === 'object') { GE[k] = v; g++; } saveG(); }
      save(); render(); toast(`Restored ${n} deliverables${g ? ` and ${g} gate entries` : ''}`);
    } catch (x) { toast('That file is not a tracker backup'); }
  };
  r.readAsText(file);
}

function openMenu() {
  $('#menu').innerHTML = `<div class="sh"><h2>Data</h2><button class="x" data-close aria-label="Close">×</button></div><div class="sb">
    <button data-a="man"><span>User manual<small>Step-by-step guide with pictures</small></span></button>
    <button data-a="key"><span>Key and abbreviations<small>What O, U, OD, the stage names and short forms mean</small></span></button>
    <button data-a="xlsx"><span>Export to Excel<small>Full register plus your status, dates and notes</small></span></button>
    <button data-a="csv"><span>Export to CSV<small>Same columns, works offline</small></span></button>
    <button data-a="gx"><span>Export Gate status to Excel<small>CMC1 Gate 1/2 review codes per work package, with your changes</small></span></button>
    <button data-a="bak"><span>Back up my updates<small>Save a file to move updates to another phone or laptop</small></span></button>
    <button data-a="res"><span>Restore from backup<small>Load a backup file; matching deliverables are overwritten</small></span></button>
    <button data-a="wipe" style="color:#c4361b"><span>Clear all my updates<small>Returns every deliverable to Not started</small></span></button>
    <p class="count" style="margin-top:14px">App version 13 (17 Dec 2026). Updates are saved on this device only. Register source: PML SA Deliverables Register v1.5 (CMC1 + STC), with statuses and document links from the PML document register (${esc(fmtD(regDate()))}), ${DATA.length} deliverables. Gate status: ${esc(GATE ? GATE.source : '')}.</p>
  </div>`;
  $('#menu').showModal();
}
function confirmBox(msg, yes, fn) {
  $('#cfm').innerHTML = `<div class="sb"><h2 style="font-size:20px;margin-bottom:8px">${esc(msg)}</h2><p class="count">This cannot be undone unless you have a backup.</p><div class="acts"><button class="btn d" id="cy">${esc(yes)}</button><button class="btn" data-close>Cancel</button></div></div>`;
  $('#cfm').showModal();
  $('#cy').onclick = () => { $('#cfm').close(); fn(); };
}

let tt;
function toast(m, canUndo) {
  $('#tmsg').textContent = m; $('#tact').hidden = !canUndo; $('#toast').classList.add('on');
  clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), canUndo ? 6000 : 3000);
}

function setView(v) {
  view = v;
  $('#tList').setAttribute('aria-selected', v === 'list'); $('#tSum').setAttribute('aria-selected', v === 'sum'); $('#tGate').setAttribute('aria-selected', v === 'gate'); $('#tRep').setAttribute('aria-selected', v === 'rep'); $('#tUp').setAttribute('aria-selected', v === 'up');
  $('#vList').hidden = v !== 'list'; $('#vSum').hidden = v !== 'sum'; $('#vGate').hidden = v !== 'gate'; $('#vRep').hidden = v !== 'rep'; $('#vUp').hidden = v !== 'up';
  render();
}

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const t = ev.target;
  if (t.closest('[data-close]')) { t.closest('dialog').close(); return; }
  if (t.tagName === 'DIALOG') { t.close(); return; } // backdrop tap
  const c = t.closest('.card'); if (c) return openDetail(c.dataset.id);
  const p = t.closest('[data-p]'); if (p) { F.pkg = p.dataset.p; return render(); }
  const s = t.closest('#legend [data-s]'); if (s) { F.status = F.status === s.dataset.s ? '' : s.dataset.s; return setView('list'); }
  if (t.closest('#keyLink2') || t.closest('#keyLink3')) return openLegend();
  const gw = t.closest('[data-gw]'); if (gw) { GW = gw.dataset.gw; return renderGate(); }
  const gc = t.closest('[data-gc]'); if (gc) return openCell(gc.dataset.gc);
  if (t.closest('#gSave')) return saveCell();
  if (t.closest('#gReset')) { const k = $('#dlg').dataset.gk; const prev = GE[k]; delete GE[k]; saveG(); undo = () => { GE[k] = prev; saveG(); render(); }; $('#dlg').close(); render(); return toast('Back to the sheet value', true); }
  const op = t.closest('[data-open]'); if (op) return openDetail(op.dataset.open);
  if (t.closest('#upDrop')) return $('#regFile').click();
  if (t.closest('#upApply')) return applyPending();
  if (t.closest('#upCancel')) { PEND = null; return renderUpload(); }
  if (t.closest('#upUndo')) return confirmBox('Undo the last register upload?', 'Undo upload', undoUpload);
  if (t.closest('#upBase')) return confirmBox('Go back to the register data built into the app?', 'Use built-in data', () => { REG = null; try { localStorage.removeItem(RKEY); localStorage.removeItem(RPKEY); } catch (e) {} reloadBase(() => { render(); toast('Back to the built-in register data'); }); });
  if (t.closest('#upUseReg')) { const ov = overrides(); const prev = ov.map(d => [d.id, ED[d.id].status]); ov.forEach(d => { delete ED[d.id].status; }); save(); undo = () => { prev.forEach(([id, st]) => { ED[id] = { ...(ED[id] || {}), status: st }; }); save(); render(); }; render(); return toast(`${ov.length} deliverables now use the register status`, true); }
  if (t.closest('#printRep')) { try { window.print(); } catch (e) { toast('Printing is not available here'); } return; }
  if (t.closest('#g3')) { G3 = !G3; return renderGate(); }
  if (t.closest('#saveBtn')) return saveDetail();
  if (t.closest('#clrBtn')) { const id = $('#dlg').dataset.id; const prev = ED[id]; delete ED[id]; save(); undo = () => { ED[id] = prev; save(); render(); }; $('#dlg').close(); render(); return toast('Updates cleared', true); }
  if (t.closest('#fApply')) return applyFilters();
  if (t.closest('#fReset')) { resetFilters(); $('#flt').close(); return setView('list'); }
  if (t.closest('#clr')) { resetFilters(); return render(); }
  const a = t.closest('#menu [data-a]');
  if (a) {
    const k = a.dataset.a; $('#menu').close();
    if (k === 'man') location.href = 'manual.html'; else if (k === 'key') openLegend(); else if (k === 'xlsx') exportXLSX(); else if (k === 'csv') exportCSV(); else if (k === 'gx') exportGate(); else if (k === 'bak') backup(); else if (k === 'res') $('#file').click();
    else if (k === 'wipe') confirmBox('Clear all your updates?', 'Clear all', () => { ED = {}; GE = {}; save(); saveG(); render(); toast('All updates cleared'); });
  }
});
$('#menuBtn').onclick = openMenu;
$('#fltBtn').onclick = openFilters;
$('#keyBtn').onclick = openLegend;
$('#keyLink').onclick = openLegend;
$('#tList').onclick = () => setView('list');
$('#tSum').onclick = () => setView('sum');
$('#tGate').onclick = () => setView('gate');
$('#tRep').onclick = () => setView('rep');
$('#tUp').onclick = () => setView('up');
$('#regFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) readReg(f); };
document.addEventListener('dragover', ev => { const d = ev.target.closest && ev.target.closest('#upDrop'); if (d) { ev.preventDefault(); d.classList.add('on'); } });
document.addEventListener('dragleave', ev => { const d = ev.target.closest && ev.target.closest('#upDrop'); if (d) d.classList.remove('on'); });
document.addEventListener('drop', ev => { const d = ev.target.closest && ev.target.closest('#upDrop'); if (!d) return; ev.preventDefault(); d.classList.remove('on'); const f = ev.dataTransfer.files[0]; if (f) readReg(f); });
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.id === 'upDrop') { ev.preventDefault(); $('#regFile').click(); } });
document.addEventListener('change', ev => { const tg = ev.target.closest('[data-tgt]'); if (tg) { if (tg.value) TGT[tg.dataset.tgt] = tg.value; else delete TGT[tg.dataset.tgt]; try { localStorage.setItem(TKEY, JSON.stringify(TGT)); } catch (e) {} return render(); } const t = ev.target.closest('[data-cur]'); if (!t) return; CUR[t.dataset.cur] = +t.value; try { localStorage.setItem(SKEY, JSON.stringify(CUR)); } catch (e) {} render(); });
$('#sort').onchange = e => { sortBy = e.target.value; renderList(); };
let qt; $('#q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim(); view === 'list' ? renderList() : view === 'gate' ? renderGate() : view === 'rep' ? renderReport() : view === 'up' ? renderUpload() : renderSum(); }, 120); };
$('#file').onchange = e => { if (e.target.files[0]) restore(e.target.files[0]); e.target.value = ''; };
$('#tact').onclick = () => { if (undo) { undo(); undo = null; } $('#toast').classList.remove('on'); };
const net = () => document.body.classList.toggle('off', !navigator.onLine);
addEventListener('online', net); addEventListener('offline', net); net();
addEventListener('storage', ev => { if (ev.key === GKEY) { try { GE = JSON.parse(ev.newValue || '{}'); } catch (x) {} render(); } if (ev.key === KEY) { try { ED = JSON.parse(ev.newValue || '{}'); } catch (x) {} render(); } });

/* install prompt (Android / desktop Chrome) */
let deferred;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#instBtn').classList.add('on'); });
$('#instBtn').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#instBtn').classList.remove('on'); };
addEventListener('appinstalled', () => $('#instBtn').classList.remove('on'));

if ('serviceWorker' in navigator) {
  const hadSW = !!navigator.serviceWorker.controller;
  let reloaded = false;
  // when a newer version takes over, reload once so the page shows it straight away
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW && !reloaded) { reloaded = true; location.reload(); } });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {}));
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

upDot();
fetch('gate.json').then(r => r.json()).then(j => { GATE = j; applyReg(); if (view === 'gate' || view === 'rep') render(); }).catch(() => {});
fetch('data.json').then(r => r.json()).then(j => { DATA = j; applyReg(); render(); }).catch(() => { $('#list').innerHTML = '<div class="empty">Could not load the register. Open the app once while online.</div>'; });
}
