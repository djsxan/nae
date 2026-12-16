// ============================================================
//  ENSINAR O INVENTÁRIO (v1.261, 06/12)
//  Na Travessia, junto do passo da carenagem (logo depois da adaga), o Oren dá um gorro de couro e pão e o painel ganha a
//  linha "O equipamento": vestir o gorro (TAB → Inventário → Cabeça) e pôr o pão no cinto de uso rápido. É uma lição, não
//  uma tranca: a carenagem pode ser feita antes; ao passar dela, a lição se dá por vista.
// ============================================================
const TV_EQ = { n: 'O equipamento', premio: 6, d: 'O Oren deu um gorro de couro e pão. Abra o menu (TAB), aba Inventário: clique no espaço <b>Cabeça</b> e escolha o gorro; depois clique num <b>+</b> do <b>Cinto de uso rápido</b> e escolha o pão. O que você veste aparece no corpo e não ocupa a mochila; Alt + 1 come o pão do cinto na hora (ou toque no botão dele, no canto da tela).' };
function tvEqFeito(p) { const E = p && p.eq; return [!!(E && E.v && E.cabeca), !!(E && E.v && E.cinto && E.cinto.some(k => !(typeof IVE !== 'undefined' && IVE.pots[k])))]; }   /* 16/12: a poção e a bandagem que já vêm no cinto não contam: a lição pede pôr comida nele */
function tvEqTick(p, T) { if (T.eqok) return; if (T.s > 7) { T.eqok = 1; p._tvK = null; return; } if (T.s !== 7) return;
  if (!T.eqdado) { T.eqdado = 1; p.inv.pc_gorro = (p.inv.pc_gorro || 0) + 1; if (!(p.inv.bread > 0)) p.inv.bread = (p.inv.bread || 0) + 2; sendStat(p); if (typeof ivManda === 'function') ivManda(p); p._tvK = null; tvSend(p);
    tell(p, '🧢 O Oren joga um gorro de couro e um pão: "Cabeça coberta e comida à mão, marujo." Abra TAB → Inventário: vista o gorro no espaço Cabeça e ponha o pão no Cinto de uso rápido.'); return; }
  const f = tvEqFeito(p), k = f.join(''); if (T._eqk !== k) { T._eqk = k; p._tvK = null; tvSend(p); }
  if (f[0] && f[1]) { T.eqok = 1; delete T._eqk; p._tvK = null; if (typeof gainXp === 'function') gainXp(p, 6); p.gold = (p.gold || 0) + TV_EQ.premio; sendStat(p); tvSend(p); tell(p, '⚓ A Travessia: O equipamento ✔ (+' + TV_EQ.premio + ' de ouro). Peças melhores se compram na Alfaiataria e na Forja, em Nae; cada guilda dá a sua armadura.'); } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof tvView === 'function') Nae.gancho('tvView', 'ensina.equipamento', function (next, p) { const v = next(p); try { const T = p.feats && p.feats.trav; if (T && typeof ivRec === 'function') { if (T.eqok) v.eq = 2; else if (T.s === 7 && T.eqdado) { v.eq = 1; v.eqs = tvEqFeito(p).map(x => x ? 1 : 0); } } } catch (e) { } return v; }, 510);
  if (typeof affTick === 'function') Nae.gancho('affTick', 'ensina.equipamento', function (next, now) { next(now); if (now - (S.tvEqT || 0) < 1000) return; S.tvEqT = now; if (typeof ivRec !== 'function' || typeof tvOn !== 'function') return;
    for (const p of Object.values(S.players)) { const T = p.feats && p.feats.trav; if (!T || T.eqok || T.s < 7 || !tvOn(p)) continue; try { tvEqTick(p, T); } catch (e) { T.eqok = 1; } } }, 35898); }
