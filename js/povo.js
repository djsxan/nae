// ============================================================
//  POVOS (v1.362.0): a parte comum das entregas do equipamento histórico depois de Roma (js/roma.js). Cada povo chama:
//    povoPecas(D)   registra peças, preço, peso, proteção, ficha histórica, receitas e as versões temperadas
//    povoArmas(D)   registra armas, itens, pesos, perícias e receitas da bigorna
//    povoEscudos(D) registra escudos (item, número na ficha, tamanho)
//    povoFocos(D)   registra focos do Mago (varinha de que repete os números e o elemento)
//    povoLojas(D)   põe à venda
//  E o que é igual para todos: golpe de cima forte (overK), estocada firme (firme: o escudo defende por inteiro enquanto
//  a lança estoca), e peças que mudam o passo (PV.passo) ou gastam mais rápido (PV.gasta).
// ============================================================
const PV = { rec: {}, passo: {}, gasta: {} };   /* gasta[k]: chance de desgastar em dobro (0.2 = 20% mais rápido) */
function povoPecas(D) { if (typeof PCA === 'undefined') return;
  const add = (k, v, temp) => { const [e, m0, n0, ic, dg, cj, pr] = v, m = temp ? 'aco' : m0, n = temp ? n0 + ' ' + ((D.genero || {})[k.replace(/_t$/, '')] || 'temperado') : n0, deg = temp ? 'temperada' : dg, d = pcaDobro(e), [pp, kg] = RM.deg[deg];
    PCA.p[k] = [e, m, n, ic]; if (!PCA.porEsp[e].includes(k)) PCA.porEsp[e].push(k);
    const prot = temp ? ((D.protT || {})[k] || 0.55) : pr != null ? pr : deg === 'ritual' ? 0.1 : DEGRAUS[deg].prot; if (prot !== PCA.mat[m].prot) PCA.prot[k] = prot;
    const preco = Math.round(pp * d), peso = +(kg * d * (m0 === 'bronze' ? 1.1 : 1) * ((D.pesoK || {})[k] || 1)).toFixed(2), tr = (D.traco || {})[k];
    LOOT[k] = { name: n, price: preco, icon: ic, color: temp ? PCA.cor.aco : (PCA.cor[m] || '#8a7a5a'), kg: peso, peca: e, desc: 'Peça de ' + PCA.nomeEsp[e].toLowerCase() + ', de ' + PCA.mat[m].n + ': ' + Math.round(prot * 100) + '% menos dano na parte que cobre; gasta com os golpes e se conserta.' + (temp ? ' Versão temperada, só fabricada.' : '') + ' Vista pela aba Inventário (TAB).' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG[k] = peso;
    const H = D.hist[temp ? k.slice(0, -2) : k]; if (H) histPoe(k, { povo: (D.comum || []).includes(k.replace(/_t$/, '')) ? null : D.povo, degrau: deg === 'ritual' ? null : deg, epoca: H[0], regiao: H[1], frase: H[2], marca: H[3] || 'Real', conjunto: cj.map(c => D.conj[c] + (temp ? ' temperado' : '')) });
    const l = histLinha(k); if (l) LOOT[k].desc += ' ' + l + '.'; if (tr) LOOT[k].desc += ' ' + tr; };
  for (const [k, v] of Object.entries(D.p)) add(k, v);
  for (const k of D.temperada || []) add(k + '_t', D.p[k], 1);
  /* peças comuns a vários povos (braçadeiras): só ganham mais um conjunto */
  for (const [k, L] of Object.entries(D.tambem || {})) if (HIST[k]) { HIST[k].conjunto = [].concat(HIST[k].conjunto || [], L); const l = histLinha(k); void l; }
  for (const [k, r] of Object.entries(D.rec || {})) PV.rec[k] = r; for (const k of D.temperada || []) PV.rec[k + '_t'] = RM_REC.temperada; }
function povoReceita(k) { const r = PV.rec[k], v = PCA.p[k]; if (!r || !v) return null; const x = pcaDobro(v[0]), need = {}; for (const q in r[0]) need[q] = r[0][q] * x; return { need, prof: r[1], nv: r[2], onde: r[3] }; }
function povoArmas(D) { for (const [k, A] of Object.entries(D)) { const it = 'wp_' + k; WEAPONS[k] = Object.assign({ k: it, model: k }, A.w); LOOT[it] = { name: A.w.n, price: A.w.price, icon: A.w.icon, color: A.cor || '#b0b4bc', wpn: k, desc: A.desc + ' Use para empunhar (ou O troca de arma).' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG[it] = A.kg; if (typeof WPN_KG !== 'undefined') WPN_KG[k] = A.kg; if (typeof USE !== 'undefined') USE[k] = { name: A.w.n, cat: 'Armas', K: 450, desc: 'Golpes com ' + A.w.n.toLowerCase() + ': mais dano com essa arma.' };
    if (typeof FORJA !== 'undefined') FORJA[k] = A.forja; histPoe(it, A.hist); } histBases(); }
function povoEscudos(D) { for (const [k, E] of Object.entries(D)) { ESC_IT[k] = { n: E.n, kg: E.kg }; ESC_DE[k] = E.tam; LOOT[k] = { name: E.nome, price: E.preco, icon: '🛡️', color: E.cor, desc: E.desc + ' Vai na Mão secundária.' }; if (typeof ITEM_KG !== 'undefined') ITEM_KG[k] = E.kg; histPoe(k, E.hist); } }
const FOCO_DES = {};   /* desenho de cada foco na mão: (grupo, escala) */
function povoFocos(D) { const B = ['wand_arcane', 'wand_fine', 'wand'];
  for (const [k, F] of Object.entries(D)) { RM_FOCO[k] = { d: F.como, el: F.el }; WANDS[k] = Object.assign({}, WANDS[F.como]); if (!FOCO_VIS.includes(k)) FOCO_VIS.push(k); LOOT[k] = { name: F.nome, price: F.preco, icon: F.ic, color: F.cor, desc: F.desc }; if (F.entalhe && typeof CARVE !== 'undefined') CARVE[k] = { need: { hardwood: 1, gem: 1 }, lv: 5, desc: F.entalhe }; histPoe(k, F.hist); }
  /* o Mago usa o mais forte que carrega: varinha e focos em ordem de força */
  const forca = k => B.indexOf(RM_FOCO[k] ? RM_FOCO[k].d : k), V = Object.assign({}, WANDS), L = Object.keys(V).map((k, i) => [k, forca(k) < 0 ? 9 : forca(k), RM_FOCO[k] ? 1 : 0, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]); for (const k in V) delete WANDS[k]; for (const [k] of L) WANDS[k] = V[k]; }
function povoLojas(D) { if (typeof TRADE === 'undefined') return; for (const [t, o] of Object.entries(D)) { TRADE[t] = TRADE[t] || { sell: {}, buys: [] }; TRADE[t].sell = TRADE[t].sell || {}; Object.assign(TRADE[t].sell, o); if (Array.isArray(TRADE[t].buys)) for (const k in o) if (!TRADE[t].buys.includes(k)) TRADE[t].buys.push(k); } }

if (typeof Nae !== 'undefined') {
  if (typeof pc4Receita === 'function') Nae.gancho('pc4Receita', 'povo.receitas', function (next, k) { return (PV.rec[k] && povoReceita(k)) || next(k); }, 43670);
  if (typeof roll === 'function' && typeof S !== 'undefined') Nae.gancho('roll', 'povo.armas', function (next, p, mult, ...r) { try { const A = p && p.atk, W = A && WEAPONS[A.wpn || wpnKey(p)]; if (W && W.overK && A.k === 'over') mult *= W.overK; } catch (e) { } return next(p, mult, ...r); }, 43671);
  /* estocada firme: quem estoca com a dory por trás do escudo defende como se estivesse parado */
  if (typeof dfRola === 'function' && typeof S !== 'undefined') Nae.gancho('dfRola', 'povo.firme', function (next, q, ...r) { const A = q && q.atk; if (!A || A.done || A.k !== 'stab' || !(WEAPONS[A.wpn] || {}).firme || !hasShield(q)) return next(q, ...r); q.atk = null; try { return next(q, ...r); } finally { if (!q.atk) q.atk = A; } }, 43672);
  if (typeof speedMul === 'function' && typeof G !== 'undefined') Nae.gancho('speedMul', 'povo.passo', function (next) { let v = next(); try { const E = (typeof ivEu === 'function' && ivEu()) || G.eq || {}, inv = (G.me && G.me.inv) || {}; for (const k in PV.passo) if (PCA.esp.some(e => E[e] === k) && inv[k] > 0) v *= PV.passo[k]; } catch (e) { } return v; }, 43673);
  if (typeof pc4Gasta === 'function' && typeof pc4Peca === 'function') Nae.gancho('pc4Gasta', 'povo.gasta', function (next, p, part) { const r = next(p, part); try { const k = pc4Peca(p, part); if (k && PV.gasta[k] && Math.random() < PV.gasta[k]) next(p, part); } catch (e) { } return r; }, 43674);
}
