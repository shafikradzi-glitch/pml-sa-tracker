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
const F = { q: '', pkg: 'All', status: '', doc: '', stage: '', type: '', resp: '', disc: '', dec: '', acc: '', ind: '', chk: false, late: false, mine: false };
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
    <div class="fig ${late ? 'late' : ''}"><b>${late}</b><span>Overdue</span></div>`;
  $('#track').innerHTML = trackHTML(c, n);
  $('#legend').innerHTML = STATUS.map(([s, col]) => `<button data-s="${esc(s)}"><span class="dot" style="background:${col}"></span>${esc(sl(s))} ${c[s]}</button>`).join('');
  const pk = ['All', ...new Set(DATA.map(d => d.pkg))];
  $('#pkgs').innerHTML = pk.map(p => `<button class="chip" aria-pressed="${F.pkg === p}" data-p="${esc(p)}">${p === 'All' ? 'All packages' : esc(p)}</button>`).join('');
}

function cardHTML(d) {
  const e = ed(d.id), s = stOf(d), late = isLate(d);
  const line = d.st.map((v, i) => `<div class="stn ${v ? 'on ' + esc(v.split('/')[0]) : ''}" title="${esc(STAGE_FULL[i])}${v ? ': ' + esc(v) : ''}"><i></i>${STAGES[i]}</div>`).join('');
  const dt = e.plan ? `<span class="date ${late ? 'late' : ''}">${late ? 'Overdue · ' : 'Due '}${fmtD(e.plan)}</span>` : (e.sub ? `<span class="date">Sent ${fmtD(e.sub)}</span>` : '');
  return `<button class="card" data-id="${esc(d.id)}">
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
  const n = ['status', 'doc', 'stage', 'type', 'resp', 'disc', 'dec', 'acc', 'ind'].filter(k => F[k] !== '').length + (F.late ? 1 : 0) + (F.mine ? 1 : 0) + (F.chk ? 1 : 0);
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
  if (view === 'list') renderList(); else if (view === 'gate') renderGate(); else renderSum();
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
  if (!ds.length) return `<h3 class="kh">In the document register</h3><p class="count">No matching document found in the PML document register (11 Dec 2026).</p>`;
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
      <label class="w" style="flex-direction:row;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="mine" ${F.mine ? 'checked' : ''} style="width:22px;height:22px">Only ones I have updated</label>
    </form>
    <div class="acts"><button class="btn p" id="fApply">Show results</button><button class="btn" id="fReset">Reset</button></div></div>`;
  $('#flt').showModal();
}
function applyFilters() {
  const fd = new FormData($('#ff'));
  ['status', 'doc', 'stage', 'type', 'resp', 'disc', 'dec', 'acc', 'ind'].forEach(k => F[k] = fd.get(k) || '');
  F.late = !!fd.get('late'); F.mine = !!fd.get('mine'); F.chk = !!fd.get('chk');
  $('#flt').close(); setView('list');
}
function resetFilters() { Object.assign(F, { status: '', doc: '', stage: '', type: '', resp: '', disc: '', dec: '', acc: '', ind: '', chk: false, late: false, mine: false, q: '' }); $('#q').value = ''; }

/* ---------- export / backup ---------- */
function rowsOut() {
  return DATA.map(d => {
    const e = ed(d.id);
    const r = { ID: d.id, Package: d.pkg, 'Source document': d.doc, 'Clause ref': d.clause, Deliverable: d.name, Type: d.type };
    STAGE_FULL.forEach((s, i) => r[s] = d.st[i]);
    Object.assign(r, { 'Due / trigger': d.due, 'Frequency / updates': d.freq, 'Discipline': ro(d).disc || '', 'Prepares (responsible)': d.resp, 'Inputs from': ro(d).inp || '', 'Internal review and sign-off': ro(d).int || '', 'Independent assessment': ro(d).ind || '', 'Reviews (Employer side)': ro(d).rvw || '', 'Accepts / approves': d.rev, 'Decision type': ro(d).dec || '', 'Check with ER': ro(d).chk || '', 'Spec notes and gaps': d.notes,
      Status: sl(stOf(d)), 'Planned submission': e.plan || '', 'Actual submission': e.sub || '', 'Accepted on': e.acc || '', Revision: e.revn || '', 'Submission ref': e.ref || d.ref || '', 'Register status': d.regst ? sl(d.regst) : '', 'Register documents': (d.docs || []).filter(x => !x.info).map(x => `${x.no} R${x.rev} (${x.c})`).join('; '), 'Action owner': e.owner || '', 'My notes': e.notes || '', Overdue: isLate(d) ? 'Yes' : '', 'Last updated': e.ts ? new Date(e.ts).toLocaleString() : '' });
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
    <p class="count" style="margin-top:14px">App version 10 (11 Dec 2026). Updates are saved on this device only. Register source: PML SA Deliverables Register v1.5 (CMC1 + STC), with statuses and document links from the PML document register (11 Dec 2026), ${DATA.length} deliverables. Gate status: ${esc(GATE ? GATE.source : '')}.</p>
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
  $('#tList').setAttribute('aria-selected', v === 'list'); $('#tSum').setAttribute('aria-selected', v === 'sum'); $('#tGate').setAttribute('aria-selected', v === 'gate');
  $('#vList').hidden = v !== 'list'; $('#vSum').hidden = v !== 'sum'; $('#vGate').hidden = v !== 'gate';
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
$('#sort').onchange = e => { sortBy = e.target.value; renderList(); };
let qt; $('#q').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim(); view === 'list' ? renderList() : view === 'gate' ? renderGate() : renderSum(); }, 120); };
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

fetch('gate.json').then(r => r.json()).then(j => { GATE = j; if (view === 'gate') render(); }).catch(() => {});
fetch('data.json').then(r => r.json()).then(j => { DATA = j; render(); }).catch(() => { $('#list').innerHTML = '<div class="empty">Could not load the register. Open the app once while online.</div>'; });
}
