/* Lista os embrulhos no estilo antigo: toda reatribuição de uma função global (alvo = …) em qualquer arquivo do
   index.html, na ordem de carga, agrupada por função. Mostra também os ganchos (Nae.gancho) já registrados.
   Uso: node --expose-internals tools/embrulhos.js [regex de arquivo]   (ex.: "veludo|afeto" marca com * os desses arquivos
   e lista só as funções tocadas por eles) */
const fs = require('fs'), path = require('path'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const ROOT = path.resolve(__dirname, '..'), order = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const foco = process.argv[2] ? new RegExp(process.argv[2]) : null;
const walk = (node, fn, pai) => { if (!node || typeof node.type !== 'string') return; fn(node, pai); for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && walk(c, fn, node)); else if (v && typeof v.type === 'string') walk(v, fn, node); } };
const asts = {}, defs = {}, ev = {};
order.forEach((f, i) => { const src = fs.readFileSync(ROOT + '/js/' + f, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true }); asts[f] = { ast, src, i };
  for (const n of ast.body) if (n.type === 'FunctionDeclaration') (defs[n.id.name] = defs[n.id.name] || []).push(i + ':' + f); });
order.forEach((f, i) => { const { ast, src } = asts[f];
  walk(ast, (n) => { if (n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'Identifier' && defs[n.left.name]) (ev[n.left.name] = ev[n.left.name] || []).push({ i, f, k: 'emb', l: n.loc.start.line });
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Nae' && n.callee.property.name === 'gancho' && n.arguments[0] && n.arguments[0].type === 'Literal') (ev['@' + n.arguments[0].value] = ev['@' + n.arguments[0].value] || []).push({ i, f, k: 'gancho', l: n.loc.start.line }); }); });
const nomes = Object.keys(ev).filter(k => k[0] !== '@').sort();
let tot = 0, focoN = 0;
for (const k of nomes) { const L = ev[k]; if (foco && !L.some(e => foco.test(e.f))) continue; tot++; if (foco) focoN += L.filter(e => foco.test(e.f)).length;
  console.log(k.padEnd(22) + ' def ' + defs[k].join(',') + ' | ' + L.map(e => (foco && foco.test(e.f) ? '*' : '') + e.i + ':' + e.f.replace('.js', '') + ':' + e.l).join('  ') + (ev['@' + k] ? '  (+' + ev['@' + k].length + ' ganchos)' : '')); }
console.log(tot + ' funções com embrulho antigo' + (foco ? ' tocadas por ' + foco + ' (' + focoN + ' embrulhos nesses arquivos)' : ''));
