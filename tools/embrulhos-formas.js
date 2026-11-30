/* Classifica cada embrulho antigo das funções tocadas por FOCO (regex de arquivo): forma padrão
   (const x = alvo; alvo = function/arrow ...), troca temporária (alvo trocado e devolvido dentro de outra função) ou outra.
   Uso: node --expose-internals tools/embrulhos-formas.js "^(veludo|afeto)" */
const fs = require('fs'), path = require('path'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const ROOT = path.resolve(__dirname, '..'), order = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const foco = new RegExp(process.argv[2] || '^(veludo|afeto)');
const walk = (node, fn, anc = []) => { if (!node || typeof node.type !== 'string') return; fn(node, anc); const a2 = anc.concat([node]); for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && walk(c, fn, a2)); else if (v && typeof v.type === 'string') walk(v, fn, a2); } };
const A = {}, defs = {};
order.forEach((f, i) => { const src = fs.readFileSync(ROOT + '/js/' + f, 'utf8'), ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true }); A[f] = { src, ast, i }; for (const n of ast.body) if (n.type === 'FunctionDeclaration') defs[n.id.name] = 1; });
const ev = [];
order.forEach(f => { const { src, ast, i } = A[f];
  walk(ast, (n, anc) => { if (!(n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'Identifier' && defs[n.left.name])) return;
    const alvo = n.left.name, emFuncao = anc.some(a => /Function/.test(a.type)), r = n.right;
    let forma = 'outra';
    if (emFuncao) forma = 'dentro-de-funcao';
    else if ((r.type === 'FunctionExpression' || r.type === 'ArrowFunctionExpression')) {
      const st = anc[anc.length - 1], bloco = anc[anc.length - 2]; let prev = null;
      if (st && st.type === 'ExpressionStatement' && bloco && Array.isArray(bloco.body)) { const k = bloco.body.indexOf(st); prev = bloco.body[k - 1]; }
      const ok = prev && prev.type === 'VariableDeclaration' && prev.declarations.length === 1 && prev.declarations[0].init && prev.declarations[0].init.type === 'Identifier' && prev.declarations[0].init.name === alvo;
      const usaArgs = /\barguments\b/.test(src.slice(r.body.start, r.body.end)), usaThis = /\bthis\b/.test(src.slice(r.body.start, r.body.end));
      forma = ok ? 'padrao' + (r.type === 'ArrowFunctionExpression' ? '-arrow' : '') + (usaArgs ? '+arguments' : '') + (usaThis ? '+this' : '') : 'sem-const';
    } else if (r.type === 'CallExpression') forma = 'iife';
    ev.push({ alvo, f, i, l: n.loc.start.line, forma, txt: src.slice(n.start, n.start + 110).replace(/\s+/g, ' ') }); }); });
const alvos = [...new Set(ev.filter(e => foco.test(e.f)).map(e => e.alvo))].sort();
const cont = {};
for (const a of alvos) { const L = ev.filter(e => e.alvo === a); for (const e of L) { cont[e.forma] = (cont[e.forma] || 0) + 1; if (!/^padrao/.test(e.forma) || process.env.TUDO) console.log(e.forma.padEnd(18) + a.padEnd(18) + e.f + ':' + e.l + '  ' + e.txt); } }
console.log(alvos.length + ' funções · formas: ' + JSON.stringify(cont));
