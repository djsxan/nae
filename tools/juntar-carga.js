/* Antes de juntar arquivos num só (na posição do primeiro): o que roda NA CARGA e mudaria de resultado?
   1. código de carga dos arquivos que vão subir usando nomes que só os arquivos do meio definem (ainda não existirão);
   2. código de carga dos arquivos do meio usando nomes que os arquivos que sobem definem (passam a existir antes).
   "Código de carga" = fora de corpos de função, mais o corpo de funções chamadas na hora (IIFE).
   Uso: node --expose-internals tools/juntar-carga.js veludo.js veludo2.js veludo4.js ... */
const fs = require('fs'), path = require('path'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const ROOT = path.resolve(__dirname, '..'), order = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="js\/([^"?]+)/g)].map(m => m[1]);
const grupo = process.argv.slice(2), pos = grupo.map(f => order.indexOf(f)); if (pos.some(p => p < 0)) throw new Error('arquivo fora do index');
const p0 = pos[0], pN = Math.max(...pos), meio = order.slice(p0 + 1, pN).filter(f => !grupo.includes(f));
const A = {}; for (const f of order) { const src = fs.readFileSync(ROOT + '/js/' + f, 'utf8'); A[f] = { src, ast: acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true }) }; }
const defsDe = f => { const s = new Set(); for (const n of A[f].ast.body) { if (n.type === 'FunctionDeclaration') s.add(n.id.name); if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.id.type === 'Identifier') s.add(d.id.name); if (n.type === 'ClassDeclaration') s.add(n.id.name); } return s; };
/* nomes usados no código de carga (sem entrar em funções que não são chamadas na hora) */
const usosCarga = f => { const out = [];
  const visit = (node, anc) => { if (!node || typeof node.type !== 'string') return;
    const isFn = /Function/.test(node.type), pai = anc[anc.length - 1];
    if (isFn && !(pai && pai.type === 'CallExpression' && pai.callee === node)) return;   /* função guardada: não roda na carga */
    if (node.type === 'Identifier') { const ok = !(pai && pai.type === 'MemberExpression' && pai.property === node && !pai.computed) && !(pai && pai.type === 'Property' && pai.key === node && !pai.computed); if (ok) out.push({ n: node.name, l: node.loc.start.line, typeof: pai && pai.type === 'UnaryExpression' && pai.operator === 'typeof' }); }
    const a2 = anc.concat([node]); for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && visit(c, a2)); else if (v && typeof v.type === 'string') visit(v, a2); } };
  for (const n of A[f].ast.body) visit(n, []); return out; };
const defsMeio = {}; for (const f of meio) for (const d of defsDe(f)) defsMeio[d] = defsMeio[d] || f;
const sobem = grupo.slice(1), defsSobem = {}; for (const f of sobem) for (const d of defsDe(f)) defsSobem[d] = f;
let n1 = 0, n2 = 0;
console.log('1. código de carga dos que sobem usando nomes definidos só no meio:');
for (const f of sobem) { const pf = order.indexOf(f), vistos = new Set(); for (const u of usosCarga(f)) { const df = defsMeio[u.n]; if (!df || order.indexOf(df) > pf || vistos.has(u.n)) continue; if (defsDe(f).has(u.n) || grupo.slice(0, grupo.indexOf(f)).some(g => defsDe(g).has(u.n))) continue; vistos.add(u.n); n1++; console.log('  ' + f + ':' + u.l + ' ' + u.n + (u.typeof ? ' (typeof)' : '') + ' ← definido em ' + df); } }
console.log('2. código de carga do meio usando nomes que os que sobem definem (antes não existiam ainda):');
for (const f of meio) { const pf = order.indexOf(f), vistos = new Set(); for (const u of usosCarga(f)) { const df = defsSobem[u.n]; if (!df || order.indexOf(df) < pf || vistos.has(u.n)) continue; vistos.add(u.n); n2++; console.log('  ' + f + ':' + u.l + ' ' + u.n + (u.typeof ? ' (typeof)' : '') + ' ← definido em ' + df); } }
/* 3. estruturas mexidas na carga pelos dois lados (push, unshift, splice, Object.assign, X.k = …, X[k] = …) */
const mexe = f => { const out = {};
  const visit = (node, anc) => { if (!node || typeof node.type !== 'string') return; const pai = anc[anc.length - 1];
    if (/Function/.test(node.type) && !(pai && pai.type === 'CallExpression' && pai.callee === node)) return;
    const raiz = e => { while (e && e.type === 'MemberExpression') e = e.object; return e && e.type === 'Identifier' ? e.name : null; };
    if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && /^(push|unshift|splice|set|add)$/.test(node.callee.property.name || '')) { const r = raiz(node.callee.object); if (r) out[r] = node.loc.start.line; }
    if (node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && node.callee.object.name === 'Object' && node.callee.property.name === 'assign' && node.arguments[0]) { const r = raiz(node.arguments[0]); if (r) out[r] = node.loc.start.line; }
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression') { const r = raiz(node.left); if (r) out[r] = node.loc.start.line; }
    const a2 = anc.concat([node]); for (const k in node) { const v = node[k]; if (Array.isArray(v)) v.forEach(c => c && typeof c.type === 'string' && visit(c, a2)); else if (v && typeof v.type === 'string') visit(v, a2); } };
  for (const n of A[f].ast.body) visit(n, []); return out; };
let n3 = 0; console.log('3. a mesma estrutura mexida na carga por um que sobe e por um do meio que vinha antes dele:');
const locais = new Set(['window', 'document', 'globalThis', 'G', 'S']);
for (const f of sobem) { const pf = order.indexOf(f), M = mexe(f); for (const g of meio) { if (order.indexOf(g) > pf) continue; const Mg = mexe(g); for (const x in M) if (Mg[x] && !locais.has(x)) { n3++; console.log('  ' + x + ': ' + f + ':' + M[x] + ' e ' + g + ':' + Mg[x]); } } }
console.log('total: ' + n1 + ' + ' + n2 + ' + ' + n3 + ' (arquivos do meio: ' + meio.length + ')');
