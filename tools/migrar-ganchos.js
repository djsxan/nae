/* Migra os embrulhos antigos de uma lista de funções para Nae.gancho, em todos os arquivos do index.html, com a ordem
   de carga (posição no index.html × 100, +10/+20… quando o mesmo arquivo embrulha a mesma função mais de uma vez).
   Formas aceitas, no nível de cima do arquivo (ou dentro de um if/bloco):
   - padrão: const x = alvo; alvo = function (…) {…} (ou arrow). Vira Nae.gancho(alvo, nome, function (next, …) {…}):
     corpo reescrito (x → next) quando não usa this/arguments; senão a função original fica intacta e recebe o next pela
     própria variável x (const W = function…; gancho: x = next; return W.apply(this, args)).
   - substituição: alvo = function (…) {…} sem guardar a antiga → gancho que não chama next.
   - fábrica: alvo = fab(alvo) → gancho que chama fab(next).
   Embrulhos dentro de funções (instalados mais tarde) e trocas temporárias não são tocados e são listados.
   Uso: node --expose-internals tools/migrar-ganchos.js "alvo1,alvo2" [--gravar]   (sem --gravar só relata) */
const fs = require('fs'), path = require('path'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const ROOT = path.resolve(__dirname, '..'), order = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const ALVOS = new Set(process.argv[2].split(',').filter(Boolean)), GRAVAR = process.argv.includes('--gravar');
const sistema = f => { const b = f.replace(/\.js$/, ''); return /^veludo\d*$/.test(b) ? 'veludo' : /^afeto\d*$/.test(b) ? 'afeto' : /^lista\d+$/.test(b) ? 'lista' : /^danca\d*$/.test(b) ? 'danca' : /^skins\d*$/.test(b) ? 'skins' : /^segredos\d*$/.test(b) ? 'segredos' : /^casamento\d*$/.test(b) ? 'casamento' : b; };
const walk = (node, fn, anc = []) => { if (!node || typeof node.type !== 'string') return; fn(node, anc); const a2 = anc.concat([node]); for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && walk(c, fn, a2)); else if (v && typeof v.type === 'string') walk(v, fn, a2); } };
const rel = { conv: 0, legivel: 0, intacta: 0, subst: 0, fab: 0, pulados: [] }, contaNome = {};
for (const [i, f] of order.entries()) {
  const P = ROOT + '/js/' + f; let src = fs.readFileSync(P, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  const edits = [], porAlvo = {};
  walk(ast, (n, anc) => {
    if (!(n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'Identifier' && ALVOS.has(n.left.name))) return;
    const alvo = n.left.name, r = n.right;
    if (anc.some(a => /Function/.test(a.type))) { rel.pulados.push(f + ':' + n.loc.start.line + ' ' + alvo + ' (dentro de função)'); return; }
    const st = anc[anc.length - 1], bloco = anc[anc.length - 2];
    const soIf = st && st.type === 'ExpressionStatement' && st.expression === n && bloco && bloco.type === 'IfStatement' && bloco.consequent === st;
    if (!soIf && (!st || st.type !== 'ExpressionStatement' || st.expression !== n || !bloco || !Array.isArray(bloco.body))) { rel.pulados.push(f + ':' + n.loc.start.line + ' ' + alvo + ' (não é um comando sozinho)'); return; }
    const k = soIf ? -1 : bloco.body.indexOf(st), prev = soIf ? null : bloco.body[k - 1];
    const temConst = prev && prev.type === 'VariableDeclaration' && prev.declarations.length === 1 && prev.declarations[0].init && prev.declarations[0].init.type === 'Identifier' && prev.declarations[0].init.name === alvo;
    const kk = porAlvo[alvo] = (porAlvo[alvo] || 0) + 1, ordem = i * 100 + (kk - 1) * 10;
    const base = sistema(f) + '.' + alvo + (sistema(f) !== f.replace(/\.js$/, '') ? '-' + f.replace(/\.js$/, '') : '');
    contaNome[base] = (contaNome[base] || 0) + 1; const nome = base + (contaNome[base] > 1 ? '-' + contaNome[base] : '');
    const G = (fnTxt) => "Nae.gancho('" + alvo + "', '" + nome + "', " + fnTxt + ', ' + ordem + ');';
    let ini = st.start, fim = st.end, txt;
    if (r.type === 'CallExpression' && r.arguments.length === 1 && r.arguments[0].type === 'Identifier' && r.arguments[0].name === alvo) {   /* fábrica */
      const fab = src.slice(r.callee.start, r.callee.end); txt = G('function (next, ...a) { return ' + fab + '(next).apply(this, a); }'); rel.fab++;
    } else if (r.type === 'FunctionExpression' || r.type === 'ArrowFunctionExpression') {
      const fnTxt = src.slice(r.start, r.end), corpo = src.slice(r.body.start, r.body.end), params = r.params.map(p => src.slice(p.start, p.end));
      if (temConst) {
        const x = prev.declarations[0].id.name; ini = prev.start;
        /* x usado fora do embrulho? então não dá para trocar */
        let fora = 0; walk(ast, (q, aq) => { if (q.type === 'Identifier' && q.name === x && !(q.start >= r.start && q.end <= r.end) && q !== prev.declarations[0].id) fora++; });
        if (fora) { rel.pulados.push(f + ':' + n.loc.start.line + ' ' + alvo + ' (variável ' + x + ' usada fora do embrulho)'); porAlvo[alvo]--; contaNome[base]--; return; }
        let semX = corpo.split(x + '.apply(this, arguments)').join('').split(x + '.call(this, ').join('(');
        const usaNext = /next/.test(corpo), usaThisArgs = usaNext || r.type === 'ArrowFunctionExpression' ? /\b(this|arguments)\b/.test(corpo) : /\b(this|arguments)\b/.test(semX);
        const reX = new RegExp('(^|[^\\w$.])' + x.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
        if (!usaThisArgs) {
          let c2 = corpo.split(x + '.apply(this, arguments)').join('next.apply(this, Array.prototype.slice.call(arguments, 1))').replace(reX, (m0, a) => a + 'next');
          if (r.type === 'ArrowFunctionExpression' && r.body.type !== 'BlockStatement') c2 = '{ return ' + c2 + '; }';
          txt = G('function (' + ['next'].concat(params).join(', ') + ') ' + c2); rel.legivel++;
        } else { txt = '{ let ' + x + '; const W = ' + fnTxt + '; ' + G('function (next, ...a) { ' + x + ' = next; return W.apply(this, a); }') + ' }'; rel.intacta++; }
      } else {   /* substituição: não chama a de dentro */
        txt = '{ const W = ' + fnTxt + '; ' + G('function (next, ...a) { return W.apply(this, a); }') + ' }'; rel.subst++;
      }
    } else { rel.pulados.push(f + ':' + n.loc.start.line + ' ' + alvo + ' (forma ' + r.type + ')'); porAlvo[alvo]--; contaNome[base]--; return; }
    edits.push([ini, fim, txt]); rel.conv++;
  });
  if (!edits.length) continue;
  edits.sort((a, b) => b[0] - a[0]); for (const [s0, s1, t] of edits) src = src.slice(0, s0) + t + src.slice(s1);
  try { acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' }); } catch (e) { console.log('QUEBRARIA ' + f + ': ' + e.message); process.exitCode = 1; continue; }
  if (GRAVAR) fs.writeFileSync(P, src);
  console.log(f + ': ' + edits.length);
}
console.log('convertidos ' + rel.conv + ' (legíveis ' + rel.legivel + ', função intacta ' + rel.intacta + ', substituições ' + rel.subst + ', fábricas ' + rel.fab + ')' + (GRAVAR ? '' : ' — ensaio, nada gravado'));
if (rel.pulados.length) console.log('não tocados:\n  ' + rel.pulados.join('\n  '));
