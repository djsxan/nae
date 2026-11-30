/* (trazido da pasta antiga nae-ferramentas em 30/11; só roda quando há um arquivo exportado do editor) */
/* importa o arquivo do Editor de Interiores (nae-interiores.json) para js/interiores.js
   uso: node tools/editor/importint.js <arquivo.json>   (sem argumento: C:/Users/disss/Downloads/nae-interiores.json)
   - confere nome e tamanho de cada prédio no jogo atual; recusa o que não bate
   - junta por prédio e andar com o que já estava em js/interiores.js (o andar novo substitui o antigo) */
const fs = require('fs'), vm = require('vm');
const src = process.argv[2] || 'C:/Users/disss/Downloads/nae-interiores.json';
const IN = JSON.parse(fs.readFileSync(src, 'utf8')), edits = IN.edits || IN;
const IF = require('path').resolve(__dirname, '..', '..', 'js', 'interiores.js'), head = fs.readFileSync(IF, 'utf8').split('var INT_EDITS')[0];
const cur = (() => { const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(IF, 'utf8'), c); return c.INT_EDITS || {}; })();
/* prédios do jogo atual (sem as edições, para conferir nome e tamanho) */
process.chdir(require('path').resolve(__dirname, '..', '..'));
const ctx = { window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => 1e12 }, setTimeout() {}, Net: { toOne() {}, toAll() {}, toOthers() { } }, dayInfo: () => ({ night: false }), Date: { now: () => 1e12 } };
vm.createContext(ctx); vm.runInContext(['config', 'world'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join('\n') + '\n;__B = BUILDINGS.map(b => ({ name: b.name, d: bDims(b), fl0: minFl(b), nF: floorsOf(b) }));', ctx);
const out = JSON.parse(JSON.stringify(cur)), rep = [];
for (const [bi, E] of Object.entries(edits)) { if (E.notes) for (const [fl, N] of Object.entries(E.notes)) { console.log('NOTAS ' + E.name + ' andar ' + fl + (N.memo ? ': ' + N.memo : '')); for (const q of N.pins || []) console.log('  ' + q.n + ') casa ' + (q.i + 1) + ',' + (q.j + 1) + ': ' + q.t); } const g = ctx.__B[bi];
  if (!g || g.name !== E.name) { rep.push('RECUSADO ' + bi + ' ' + E.name + ': no jogo o prédio ' + bi + ' é ' + (g && g.name)); continue; }
  if (g.d[0] !== E.A || g.d[1] !== E.D) { rep.push('RECUSADO ' + E.name + ': tamanho ' + E.A + 'x' + E.D + ' no arquivo, ' + g.d.join('x') + ' no jogo'); continue; }
  const o = out[bi] || (out[bi] = { name: E.name, A: E.A, D: E.D, fls: {} });
  for (const [fl, F] of Object.entries(E.fls || {})) { if (+fl < g.fl0 || +fl >= g.nF) { rep.push('RECUSADO ' + E.name + ' andar ' + fl + ': não existe'); continue; } o.fls[fl] = { F: F.F.map(q => { const c = Object.assign({}, q); delete c.lock; return c; }), npc: F.npc || null, thin: F.thin || [], mat: F.mat || {} }; rep.push('ok ' + E.name + ' andar ' + fl + ': ' + F.F.length + ' móveis'); }
  if (E.st) { o.st = Object.assign(o.st || {}, E.st); rep.push('ok ' + E.name + ': escada(s) ' + Object.keys(E.st).join(',')); } }
const body = '{\n' + Object.entries(out).map(([bi, E]) => '  ' + bi + ': ' + JSON.stringify(E)).join(',\n') + '\n}';
fs.writeFileSync(IF, head + 'var INT_EDITS = ' + body + ';\n');
console.log(rep.join('\n')); console.log('js/interiores.js: ' + Object.keys(out).length + ' prédio(s) editado(s)');
