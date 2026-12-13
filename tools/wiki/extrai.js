/* ENCICLOPÉDIA — extrator (13/12). Lê o jogo de verdade (tools/carregar-jogo.js) e monta as fichas em JSON, com o que liga
   uma à outra: de onde vem cada item e para que serve. Nada aqui é escrito à mão: se uma ficha está errada, o erro é do jogo.
   Uso: node tools/wiki/extrai.js            -> tools/.saida/wiki/fichas.json e um resumo
        ITEM=firewood node tools/wiki/extrai.js   -> mostra uma ficha
   Etapa 1a: itens. Faltam monstros, lugares, moradores, ofícios, magias e máquinas (memória wiki-plan). */
const fs = require('fs'), path = require('path'), { carregarJogo } = require('../carregar-jogo');
const OUT = path.join(__dirname, '..', '.saida', 'wiki'); fs.mkdirSync(OUT, { recursive: true });
const J = carregarJogo(), D = JSON.parse(J.run(`(function () { initNpcs(); const F = {}, erros = [], tenta = (n, f) => { try { f(); } catch (e) { erros.push(n + ': ' + e.message); } };
  for (const k in LOOT) F[k] = { id: k, n: LOOT[k].name, ic: LOOT[k].icon, cor: LOOT[k].color, d: LOOT[k].desc || '', preco: LOOT[k].price | 0, kg: itemKg(k), vem: [], vai: [] };
  const vem = (k, t, x) => { if (F[k]) F[k].vem.push(Object.assign({ t }, x)); }, vai = (k, t, x) => { if (F[k]) F[k].vai.push(Object.assign({ t }, x)); };
  const MAQ = t => HD4.pecas[t].n, quem = kind => { const n = NPCS.find(q => q.kind === kind); return n ? n.name.split(',')[0] : kind; };
  tenta('lojas', () => { for (const kind in TRADE) { const T0 = TRADE[kind]; for (const k in T0.sell || {}) vem(k, 'loja', { de: quem(kind), kind }); if (Array.isArray(T0.buys)) for (const k of T0.buys) vai(k, 'venda', { para: quem(kind), kind }); } });
  tenta('porto', () => { if (typeof PO_NPCS !== 'undefined') for (const n of PO_NPCS) for (const k of n.stock || []) vem(k, 'loja', { de: n.n || n.name || n.id, kind: n.id }); });
  tenta('baía', () => { for (const n of typeof CV_NPCS !== 'undefined' ? CV_NPCS : []) for (const k of n.stock || []) vem(k, 'loja', { de: n.n || n.name || n.id, kind: n.id }); });
  tenta('falas', () => { for (const kind in NPC_DIALOG) { const o = NPC_DIALOG[kind].opts; if (!Array.isArray(o)) continue; for (const q of o) { const a = q[1]; if (a && typeof a.item === 'string' && /buy/.test(a.a || '') && F[a.item] && !F[a.item].vem.some(v => v.kind === kind)) vem(a.item, 'loja', { de: quem(kind), kind }); } } });
  tenta('coleta', () => { const vis = new Set(); for (const o in O) { const g = gatherOf(O[o]); if (!g) continue; for (const [k, raro] of [[g.item, 0], [g.rare, 1]]) { const c = k + g.tool + raro; if (!k || vis.has(c)) continue; vis.add(c); vem(k, 'coleta', { como: g.verb, tool: g.tool, oficio: g.prof, raro: raro ? g.rp : 0 }); if (!raro) vai(g.tool, 'ferramenta', { para: g.verb }); } } });
  tenta('mato', () => { vem('berries', 'coleta', { como: 'colher nas moitas com frutas' }); vem('herb', 'coleta', { como: 'colher ervas no mato' }); });
  tenta('monstros', () => { for (const m in MON_LOOT) { const L = MON_LOOT[m]; for (const q of Array.isArray(L) ? L : Object.entries(L)) { const k = Array.isArray(q) ? q[0] : q.k, ch = Array.isArray(q) ? q[1] : q.p; vem(k, 'monstro', { de: MON[m] ? MON[m].name : m, mon: m, ch: typeof ch === 'number' ? ch : undefined }); } } });
  tenta('cozinha', () => { for (const r in RECIPES) { const R = RECIPES[r]; vem(R.out, 'cozinha', { com: R.need }); for (const k in R.need) vai(k, 'cozinha', { faz: R.out }); } });
  tenta('forja', () => { for (const w in FORJA) { const k = WEAPONS[w].k; vem(k, 'forja', { com: FORJA[w] }); for (const q in FORJA[w]) vai(q, 'forja', { faz: k }); } });
  tenta('máquinas', () => { for (const t in HD4.pecas) { const P = HD4.pecas[t]; for (const k in P.need || {}) vai(k, 'obra', { faz: MAQ(t), n: P.need[k] }); if (P.lenha) for (const k of ['firewood'].concat(typeof LENHA !== 'undefined' ? ['log'] : [])) vai(k, 'queima', { em: MAQ(t) }); if (P.liv && F['pl_' + t]) vem('pl_' + t, 'loja', { de: P.liv }); for (const r of hd4Recs(P)) { for (const k in r.out) vem(k, 'maquina', { de: MAQ(t), com: r.need, n: r.out[k] }); for (const k in r.need) vai(k, 'maquina', { em: MAQ(t), faz: Object.keys(r.out) }); } } vem('sal', 'maquina', { de: 'Salina', com: {} }); });
  tenta('lenha', () => { if (typeof LENHA !== 'undefined') { vem('firewood', 'rachar', { com: { log: 1 }, n: LENHA.porTora }); vai('log', 'rachar', { faz: 'firewood', n: LENHA.porTora }); } });
  tenta('lavoura', () => { for (const c in HD2.cult) { const C = HD2.cult[c]; for (const k in C.colhe) vem(k, 'lavoura', { de: C.n, est: C.est, dias: C.dias, n: C.colhe[k] }); for (const k in C.sem) vai(k, 'semente', { de: C.n }); } });
  tenta('animais', () => { for (const a in HD3A.esp) for (const k in HD3A.esp[a].prod || {}) vem(k, 'animal', { de: HD3A.esp[a].n }); for (const k of HD3A.comida) vai(k, 'racao', {}); });
  tenta('comida', () => { for (const k in FOOD) vai(k, 'comer', { fome: FOOD[k] }); });
  tenta('peças', () => { for (const k in PCA.p) vai(k, 'vestir', { esp: PCA.nomeEsp[PCA.p[k][0]], mat: PCA.mat[PCA.p[k][1]].n }); });
  tenta('armas', () => { for (const w in WEAPONS) for (const q of [0, 1, 2, 3]) vai(wpnItem(w, q), 'empunhar', { dano: WEAPONS[w].dmg, alc: WEAPONS[w].reach, duas: WEAPONS[w].two ? 1 : 0 }); });
  return JSON.stringify({ ver: VERSION, itens: F, erros }); })()`));
/* quem mais cita o item no código: pista para fontes que não estão em tabela (missão, baú, presente) */
const src = {}; for (const f of fs.readdirSync(path.join(__dirname, '..', '..', 'js'))) if (f.endsWith('.js')) src[f] = fs.readFileSync(path.join(__dirname, '..', '..', 'js', f), 'utf8');
const L = Object.values(D.itens); for (const i of L) if (!i.vem.length) { const re = new RegExp("inv\\." + i.id + " = \\(|t: 'loot', k: '" + i.id + "'|\\b" + i.id + ": \\d"); i.pista = Object.keys(src).filter(f => re.test(src[f])); }
fs.writeFileSync(path.join(OUT, 'fichas.json'), JSON.stringify(D));
if (process.env.ITEM) console.log(JSON.stringify(D.itens[process.env.ITEM], null, 1));
const semV = L.filter(i => !i.vem.length), semU = L.filter(i => !i.vai.length);
console.log('versão ' + D.ver + ': ' + L.length + ' itens · sem origem conhecida: ' + semV.length + ' · sem uso conhecido: ' + semU.length); if (D.erros.length) console.log('tabelas que falharam: ' + D.erros.join(' | '));
if (process.env.LISTA) console.log(semV.map(i => i.id + ' (' + i.n + ')' + (i.pista.length ? ' <- ' + i.pista.join(',') : ' <- NADA')).join('\n'));
