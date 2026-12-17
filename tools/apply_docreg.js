/* Refresh data.json (docs, regst) and gate.json (register codes) from a PML-DOCREG .xlsx export,
   using the same rules as the app's Register Upload tab (regup.js).
   Usage: node tools/apply_docreg.js "PML-DOCREG.xlsx"   then bump the cache name in sw.js. */
const fs = require('fs'), path = require('path');
require(path.join(__dirname, '..', 'regup.js'));
(async () => {
  const root = path.join(__dirname, '..');
  const buf = fs.readFileSync(process.argv[2]);
  const rows = await RegUp.readXlsx(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
  const D = JSON.parse(fs.readFileSync(path.join(root, 'data.json'))), G = JSON.parse(fs.readFileSync(path.join(root, 'gate.json')));
  const m = RegUp.mapRegister(rows, G.wps.map(w => w.id));
  D.forEach(d => { const r = m.dl[d.id]; if (r) { d.docs = r.docs; d.regst = r.regst; } else { delete d.docs; d.regst = ''; } });
  G.items.forEach(it => G.wps.forEach((w, i) => { const c = it.codes[i]; if (!c) return; if (c.s === undefined) c.s = c.c; const r = m.gate[it.no + '|' + w.id];
    delete c.docs; delete c.diff; if (c.n === 'Not found in the document register') delete c.n;
    if (r) { c.c = r.c; c.docs = r.docs; if (r.c !== c.s) c.diff = 1; } else { c.c = c.s; if (/^Code [123]$/.test(c.s)) { c.n = 'Not found in the document register'; c.diff = 1; } } }));
  G.source = G.source.replace(/, updated from the PML document register.*$/, '') + `, updated from the PML document register (${new Date(m.latest).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })})`;
  fs.writeFileSync(path.join(root, 'data.json'), JSON.stringify(D));
  fs.writeFileSync(path.join(root, 'gate.json'), JSON.stringify(G));
  console.log(`Register ${m.latest}: ${m.sa} SA documents, ${Object.keys(m.dl).length} deliverables, ${Object.keys(m.gate).length} gate cells`);
})();
