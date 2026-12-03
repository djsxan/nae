// ============================================================
//  HERDADE DA BAÍA, ETAPA 1 (03/12): herança e ruína. Resumo do Claude Chat + marca "Casa herdada" na Prancheta.
//  Uma só por reino, na costa leste do cabo da Ponta das Gaivotas (terra sem Coroa). O primeiro herói que termina
//  os Primeiros Passos (ou já tem nível 4) recebe por mensageiro a carta de um parente que morreu na Baía; quem chega
//  com a carta herda. Trilha curta: limpar o mato → consertar o telhado → erguer a cerca com portão → plantar o
//  primeiro trigo. Depois: casa com cama, baú e fogão; praia privativa (píer velho, fogueira, espreguiçadeiras e um
//  barquinho), canteiros de trigo (2 dias), pesca com vara em qualquer água (10 a 30 s, peixe pelo lugar, hora e
//  estação). Dono convida sócios; só o dono expulsa, vende ou decide o cofre. Dentro da cerca ninguém se fere em briga.
//  Fica salvo em S.estate.hd. Visual: js/herdade3d.js (casa em ruína, canteiros, praia).
// ============================================================
const HD = { box: [615, 626, 643], casa: [624, 633, 5, 4], porta: [626, 637], gate: [636, 638], mato: 20, telhado: { log: 6, rope: 2 }, cerca: { log: 8 }, plantar: { wheat: 2 },
  cresce: 2, colhe: 4, maxCant: 12, pescaMs: [10000, 30000], venda: 5000, cartaDias: 3, nivel: 4, bau: 16,
  heranca: { wheat: 4, rope: 2, sickle: 1, vara: 1, hd_diario: 1 } };
const HD_MATO = () => [O.TALLGRASS, O.FERN, O.BUSH, O.BERRY, O.ROOTS, O.SHROOMS, O.HERB, O.FLOWER, O.MUSHROOM].filter(o => o != null);
const HD_PASSOS = ['Receber a herança', 'Limpar o mato', 'Consertar o telhado', 'Erguer a cerca com portão', 'Plantar o primeiro trigo'];
const hdBi = () => typeof BUILDINGS !== 'undefined' ? BUILDINGS.findIndex(b => b.hd) : -1;
const hdOk = () => typeof MAP_W !== 'undefined' && MAP_W >= 768 && hdBi() >= 0;
function hdCosta(y) { let x = HD.box[0]; while (x < HD.box[0] + 50 && WORLD.ground[y * MAP_W + x] !== T.WATER && WORLD.ground[y * MAP_W + x] !== T.BRIDGE) x++; return x; }
const hdX1 = y => hdCosta(y) - 1;   /* a cerca vai até a água */
function hdDentro(x, y) { const B = HD.box; x = Math.round(x); y = Math.round(y); return y >= B[1] && y <= B[2] && x >= B[0] && x <= hdX1(Math.max(B[1], Math.min(B[2], y))); }

/* ---- terreno (os dois lados, igual para todos): praia de areia ao longo da costa e o píer velho ---- */
function hdTerreno() { if (typeof WORLD === 'undefined' || !WORLD.ground || !hdOk()) return; const B = HD.box;
  for (let y = B[1] + 1; y <= B[2] - 1; y++) { const c = hdCosta(y); for (let x = c - 3; x < c; x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0) continue; WORLD.ground[i] = T.SAND; WORLD.obj[i] = O.NONE; } }
  const py = 630, c = hdCosta(py); for (let x = c; x <= c + 3; x++) WORLD.ground[py * MAP_W + x] = T.BRIDGE; }
hdTerreno();

/* ---- itens ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  hd_carta: { name: 'Carta da Herança', price: 0, icon: '📜', color: '#d8c090', kg: 0.05, desc: 'Lacre de cera verde. Um parente que você mal conheceu morreu na Baía da Caveira e deixou a casa da costa para você. Clique para ler.' },
  hd_diario: { name: 'Diário do Tio Bartolomeu', price: 0, icon: '📔', color: '#8a6a4a', kg: 0.3, desc: 'O caderno do parente que deixou a herdade. Clique para ler.' },
  vara: { name: 'Vara de Pesca', price: 12, icon: '🎣', color: '#a8844a', tool: 1, kg: 1, desc: 'Fique perto de qualquer água (mar, rio, lago ou píer) e aperte F para jogar a linha. Espere sem andar.' },
  px_sardinha: { name: 'Sardinha', price: 3, icon: '🐟', color: '#9ab0c0', kg: 0.2, desc: 'Peixe pequeno e comum. Duas viram Sardinhas Assadas no fogão.' },
  px_tainha: { name: 'Tainha', price: 5, icon: '🐟', color: '#8aa0a8', kg: 0.5, desc: 'Peixe comum da beira. Assa bem no fogão.' },
  px_robalo: { name: 'Robalo', price: 12, icon: '🐠', color: '#b8c0b0', kg: 0.8, desc: 'Peixe incomum, de carne branca. Mais fácil de manhã cedo e no fim da tarde.' },
  px_linguado: { name: 'Linguado', price: 12, icon: '🐠', color: '#a89a7a', kg: 0.6, desc: 'Peixe chato do fundo. Incomum, aparece mais no inverno.' },
  px_garoupa: { name: 'Garoupa', price: 35, icon: '🐡', color: '#a8604a', kg: 2, desc: 'Peixe raro e grande, mais fácil do píer. Com uma erva vira caldeirada.' },
  peixe_brasa: { name: 'Peixe na Brasa', price: 14, icon: '🍢', color: '#c8904a', desc: 'Peixe assado com sal grosso. Enche a barriga.' } });
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { peixe_brasa: 38 });
if (typeof RECIPES !== 'undefined') Object.assign(RECIPES, {
  hd_sardinha: { name: 'Sardinhas Assadas', need: { px_sardinha: 2 }, out: 'sardinha', desc: 'Duas sardinhas na brasa.' },
  hd_tainha: { name: 'Tainha na Brasa', need: { px_tainha: 1 }, out: 'peixe_brasa', desc: 'Tainha assada com sal grosso.' },
  hd_robalo: { name: 'Robalo na Brasa', need: { px_robalo: 1 }, out: 'peixe_brasa', desc: 'Robalo assado com sal grosso.' },
  hd_linguado: { name: 'Linguado na Brasa', need: { px_linguado: 1 }, out: 'peixe_brasa', desc: 'Linguado assado com sal grosso.' },
  hd_caldeirada: { name: 'Caldeirada de Garoupa', need: { px_garoupa: 1, herb: 1 }, out: 'caldeirada', desc: 'Garoupa cozida com ervas: enche a barriga e esquenta o corpo.' } });
if (typeof INV_TOYS !== 'undefined') { INV_TOYS.hd_carta = 1; INV_TOYS.hd_diario = 1; }
if (typeof ACTS !== 'undefined' && !ACTS.pesca) { const P0 = { aA: [1.05, 0.25, 0.55], aB: [0.85, 0.05, 0.95], tw: 0.12, ht: 0.05 }; ACTS.pesca = [[0, {}], [0.06, P0], [0.97, P0], [1, {}]]; }
const HD_PEIXES = ['px_sardinha', 'px_tainha', 'px_robalo', 'px_linguado', 'px_garoupa'];
if (typeof TRADE !== 'undefined') { for (const id of ['innkeeper']) if (TRADE[id] && Array.isArray(TRADE[id].buys)) TRADE[id].buys.push(...HD_PEIXES); if (TRADE.merchant && TRADE.merchant.sell) TRADE.merchant.sell.vara = 3; }

/* ================= SERVIDOR ================= */
function hdRec() { const E = S.estate; if (!E) return null; if (!E.hd) E.hd = { dono: null, nomeDono: '', carta: null, cartaDia: 0, passo: 0, mato: 0, lp: [], cant: [], socios: [], venda: 'vendedor', bau: {}, oferta: null }; return E.hd; }
const hdMembro = (p, H) => { H = H || hdRec(); const k = estOwner(p); return !!H && (H.dono === k || H.socios.some(s => s.k === k)); };
const hdDono = (p, H) => { H = H || hdRec(); return !!H && H.dono === estOwner(p); };
S.hdObj = S.hdObj || {};
function hdPut(i, k, v) { const q = S.hdObj[i]; if (q && q[0] === k && q[1] === v && WORLD.obj[i] === O.HDPROTO) return; S.hdObj[i] = [k, v | 0]; if (WORLD.obj[i] !== O.HDPROTO) setObj(i, O.HDPROTO); Net.toAll({ t: 'hdo', i, k, v: v | 0 }); }
function hdTira(i) { if (S.hdObj[i]) { delete S.hdObj[i]; Net.toAll({ t: 'hdo', i, k: null }); } if (WORLD.obj[i] !== O.NONE) setObj(i, O.NONE); }
function hdCantV(c) { const d = estDay() - c.d0; return c.colhido ? 0 : d >= HD.cresce ? 2 : 1; }
/* aplica o estado salvo no mundo (no começo do reino e depois de cada mudança) */
function hdApply() { const H = hdRec(); if (!H || !hdOk()) return; const B = HD.box, bi = hdBi(), [px, py] = HD.porta, pi = py * MAP_W + px;
  for (const i of H.lp) if (HD_MATO().includes(WORLD.obj[i])) setObj(i, O.NONE);
  if (H.passo <= 2) { if (WORLD.obj[pi] !== O.LOG) setObj(pi, O.LOG); } else if (WORLD.obj[pi] === O.LOG) setObj(pi, O.NONE);
  if (H.passo >= 4) { const cerca = []; for (let x = B[0]; x <= hdX1(B[1]); x++) cerca.push([x, B[1]]); for (let x = B[0]; x <= hdX1(B[2]); x++) cerca.push([x, B[2]]); for (let y = B[1] + 1; y < B[2]; y++) if (y < HD.gate[0] || y > HD.gate[1]) cerca.push([B[0], y]);
    for (const [x, y] of cerca) { const i = y * MAP_W + x; if (WORLD.bld[i] < 0 && WORLD.ground[i] !== T.WATER && WORLD.obj[i] !== O.FENCE) setObj(i, O.FENCE); }
    const c1 = hdCosta(633), c2 = hdCosta(636), c3 = hdCosta(638);
    hdPut(633 * MAP_W + c1 - 2, 'hdespreg', 0); hdPut(635 * MAP_W + hdCosta(635) - 2, 'hdespreg', 1); hdPut(636 * MAP_W + c2 + 1, 'hdbarco', 0); if (WORLD.obj[638 * MAP_W + c3 - 3] !== O.CAMPFIRE) setObj(638 * MAP_W + c3 - 3, O.CAMPFIRE); }
  for (const c of H.cant) hdPut(c.i, 'hdcant', hdCantV(c));
  BUILDINGS[bi].mstyle = H.passo <= 2 ? 'ruina' : undefined; }
function hdSync(to) { const H = hdRec(); if (!H) return; const um = id => { const p = S.players[id]; if (!p) return; Net.toOne(id, { t: 'hdst', passo: H.passo, dono: H.nomeDono, eu: hdDono(p, H) ? 'dono' : hdMembro(p, H) ? 'socio' : '', objs: S.hdObj }); };
  if (to) um(to); else for (const id in S.players) um(id); }
function hdSalva() { estateSave(); }
function hdNews(t) { if (typeof hNews === 'function') hNews(t); if (typeof sys === 'function') sys('🏡 ' + t); }

/* ---- a carta ---- */
function hdApto(p) { const T = p.feats && p.feats.tr; return !p.dev && ((T && T.s >= 8) || (p.lvl || 1) >= HD.nivel); }
function hdCartaCheck() { const H = hdRec(); if (!H || !hdOk() || H.dono) return;
  if (H.carta) { const vivo = Object.values(S.players).some(q => estOwner(q) === H.carta); if (vivo) H.cartaDia = estDay(); else if (estDay() - (H.cartaDia || 0) >= HD.cartaDias) { H.carta = null; hdSalva(); } else return; }
  const p = Object.values(S.players).find(q => !q.downed && hdApto(q)); if (!p) return;
  H.carta = estOwner(p); H.cartaDia = estDay(); p.inv.hd_carta = 1; sendStat(p); hdSalva();
  tell(p, '📜 Um mensageiro sujo de estrada entrega uma carta com lacre verde: um parente seu morreu na Baía da Caveira e deixou a casa da costa para você. Clique na carta (mochila) para ler.'); }
function hdHerda(p) { const H = hdRec(); H.dono = estOwner(p); H.nomeDono = p.name; H.passo = 1; H.carta = null; delete p.inv.hd_carta; H.bau = Object.assign({}, HD.heranca);
  sendStat(p); hdApply(); hdSync(); hdSalva(); hdNews(p.name + ' herdou a velha casa da costa, na Baía da Caveira.');
  tell(p, '🏡 A herança é sua: a casa do Tio Bartolomeu, tomada pelo mato, com o telhado furado. No baú que sobrou ficaram uma foice, uma vara de pesca, cordas, trigo e o diário dele. Primeiro passo: limpar o mato (F perto do capim e dos arbustos do terreno).'); }

/* ---- trilha da ruína ---- */
function hdTem(p, need) { return Object.entries(need).every(([k, n]) => (p.inv[k] || 0) + (hdRec().bau[k] || 0) >= n); }
function hdGasta(p, need) { const B = hdRec().bau; for (const [k, n] of Object.entries(need)) { let r = n; const a = Math.min(r, B[k] || 0); B[k] = (B[k] || 0) - a; if (!B[k]) delete B[k]; r -= a; if (r) { p.inv[k] -= r; if (!p.inv[k]) delete p.inv[k]; } } }
const hdFalta = (p, need) => Object.entries(need).filter(([k, n]) => (p.inv[k] || 0) + (hdRec().bau[k] || 0) < n).map(([k, n]) => (n - (p.inv[k] || 0) - (hdRec().bau[k] || 0)) + ' ' + ((LOOT[k] && LOOT[k].name) || k).toLowerCase()).join(', ');
function hdAvanca(p, txt) { const H = hdRec(); H.passo++; hdApply(); hdSync(); hdSalva(); hdInfo(p); if (txt) tell(p, txt);
  if (H.passo === 5) { hdNews('A herdade da costa, na Baía da Caveira, voltou a viver: cerca de pé, telhado novo e o primeiro trigo no chão.'); if (typeof crAdd === 'function') try { crAdd('herdade', H.nomeDono + ' reergueu a velha herdade da costa, na Baía da Caveira.', 2); } catch (e) { } } }
function hdObra(p, ms, anim, fim) { if (p.hdObra && p.hdObra > now_()) return; const x0 = p.x, y0 = p.y; p.hdObra = now_() + ms; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: anim, ms });
  setTimeout(() => { p.hdObra = 0; if (!S.players[p.id] || p.downed || dist(p.x, p.y, x0, y0) > 0.8) { tell(p, 'Você parou no meio do serviço.'); return; } fim(); }, ms); }

/* ---- pesca ---- */
function hdAgua(x, y) { const g = WORLD.ground[y * MAP_W + x]; return g === T.WATER || g === T.SHALLOW; }
function hdPontoAgua(p) { let best = null, bd = 9; const px = Math.round(p.x), py = Math.round(p.y);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy; if (!hdAgua(x, y)) continue; const d = Math.hypot(x - p.x, y - p.y); if (d < bd && d <= 2.2) { bd = d; best = [x, y]; } } return best; }
function hdSorteio(lugar) { const h = resHour(), est = seasonNow().k, w = { px_sardinha: 40, px_tainha: 30, px_robalo: 12, px_linguado: 12, px_garoupa: 3 };
  if (lugar === 'pier') { w.px_garoupa = 7; w.px_robalo = 16; w.px_sardinha = 32; }
  if ((h >= 5 && h < 8) || (h >= 17 && h < 20)) { w.px_robalo *= 1.5; w.px_linguado *= 1.3; w.px_garoupa *= 1.4; }
  if (h >= 21 || h < 4) { w.px_robalo *= 1.3; w.px_sardinha *= 0.6; }
  if (est === 'summer') w.px_sardinha *= 1.4; if (est === 'winter') { w.px_linguado *= 1.6; w.px_sardinha *= 0.7; }
  let t = 0; for (const k in w) t += w[k]; let r = Math.random() * t; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return 'px_sardinha'; }
function hdPesca(p) { if (p.downed || p.fl || p.hdPesca) return; if (!(p.inv.vara > 0)) { tell(p, 'Precisa de uma vara de pesca (Empório do Borin).'); return; }
  const A = hdPontoAgua(p); if (!A) { tell(p, 'Chegue mais perto da água para pescar.'); return; }
  const pier = WORLD.ground[Math.round(p.y) * MAP_W + Math.round(p.x)] === T.BRIDGE, ms = HD.pescaMs[0] + Math.random() * (HD.pescaMs[1] - HD.pescaMs[0]);
  p.hdPesca = { fim: now_() + ms, x: p.x, y: p.y, ax: A[0], ay: A[1], lugar: pier ? 'pier' : 'beira' }; p.dir = dirFromVecS(A[0] - p.x, A[1] - p.y);
  near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'pesca', ms: ms + 600 }); near(p.x, p.y, { t: 'hdfish', id: p.id, x: A[0] + 0.5, y: A[1] + 0.5, ms }); }
function hdPescaTick(p, now) { const F = p.hdPesca; if (!F) return;
  if (p.downed || dist(p.x, p.y, F.x, F.y) > 0.35) { p.hdPesca = null; near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1 }); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'idle', ms: 1 }); return; }
  if (now < F.fim) return; p.hdPesca = null;
  if (Math.random() < 0.15) { near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1, x: F.ax + 0.5, y: F.ay + 0.5 }); tell(p, 'O peixe beliscou a isca e escapou.'); return; }
  const k = hdSorteio(F.lugar); if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia: o peixe voltou para a água.'); near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1 }); return; }
  p.inv[k] = (p.inv[k] || 0) + 1; sendStat(p); Net.toOne(p.id, { t: 'loot', k }); near(p.x, p.y, { t: 'hdfish', id: p.id, fim: 1, k, x: F.ax + 0.5, y: F.ay + 0.5 });
  tell(p, '🎣 Você pescou: ' + LOOT[k].name + (k === 'px_garoupa' ? '! Que bicho!' : '.')); if (typeof useGain === 'function') try { useGain(p, 'cook', 1); } catch (e) { } }

/* ---- painel ---- */
function hdInfo(p) { const H = hdRec(); if (!H) return; const dono = hdDono(p, H), membro = hdMembro(p, H), d = estDay();
  Net.toOne(p.id, { t: 'hdinfo', passo: H.passo, dono: H.nomeDono, eu: dono ? 'dono' : membro ? 'socio' : '', mato: H.mato, matoMeta: HD.mato, socios: H.socios.map(s => s.n), venda: H.venda,
    precisa: H.passo === 2 ? HD.telhado : H.passo === 3 ? HD.cerca : H.passo === 4 ? HD.plantar : null, falta: H.passo === 2 ? hdFalta(p, HD.telhado) : H.passo === 3 ? hdFalta(p, HD.cerca) : H.passo === 4 ? hdFalta(p, HD.plantar) : '',
    bau: membro ? H.bau : null, cant: H.cant.map(c => ({ v: hdCantV(c), falta: Math.max(0, HD.cresce - (d - c.d0)) })), oferta: H.oferta ? { para: H.oferta.n, preco: H.oferta.preco, pmim: H.oferta.k === estOwner(p) } : null, rubra: hdPrecoRubra() }); }
function hdPrecoRubra() { return HD.venda; }   /* + metade das máquinas, quando houver (etapa 4) */
function hdLibera(motivo) { const H = hdRec(); for (const c of H.cant) hdTira(c.i); Object.assign(H, { dono: null, nomeDono: '', carta: null, socios: [], oferta: null, cant: [], venda: 'vendedor' }); hdApply(); hdSync(); hdSalva(); if (motivo) hdNews(motivo); }

function hdMsg(p, m) { const H = hdRec(); if (!H || !hdOk() || !m) return; const a = m.a;
  if (a === 'info') { hdInfo(p); return; }
  if (a === 'pescar') { hdPesca(p); return; }
  if (a === 'comprar') { const O2 = H.oferta; if (!O2 || O2.k !== estOwner(p)) return; if ((p.gold || 0) < O2.preco) { tell(p, 'Faltam ' + (O2.preco - (p.gold || 0)) + ' de ouro.'); return; }
    const vend = Object.values(S.players).find(q => estOwner(q) === H.dono); p.gold -= O2.preco; if (vend) { vend.gold = (vend.gold || 0) + O2.preco; sendStat(vend); tell(vend, '🏡 ' + p.name + ' comprou a herdade por ' + O2.preco + ' de ouro.'); } else { const BK = typeof bankLoad === 'function' ? bankLoad() : null; if (BK && typeof bankAdd === 'function') bankAdd(H.dono, O2.preco); else H.devido = (H.devido || 0) + O2.preco; }
    const ant = H.nomeDono; Object.assign(H, { dono: estOwner(p), nomeDono: p.name, socios: [], oferta: null }); sendStat(p); hdSync(); hdSalva(); hdNews(p.name + ' comprou de ' + ant + ' a herdade da costa, na Baía da Caveira.'); hdInfo(p); return; }
  if (!hdMembro(p, H)) { tell(p, 'Esta herdade não é sua.'); return; }
  if (a === 'limpar') { if (H.passo < 1) return; const i = m.i | 0, x = i % MAP_W, y = Math.floor(i / MAP_W); if (!hdDentro(x, y) || !HD_MATO().includes(WORLD.obj[i]) || dist(p.x, p.y, x + 0.5, y + 0.5) > 2) return;
    hdObra(p, p.inv.sickle ? 900 : 2200, 'reap', () => { if (!HD_MATO().includes(WORLD.obj[i])) return; const o = WORLD.obj[i]; setObj(i, O.NONE); if (!H.lp.includes(i)) H.lp.push(i);
      const ganho = o === O.BERRY ? 'berries' : o === O.HERB ? 'herb' : null; if (ganho && (p.inv[ganho] || Object.keys(p.inv).length < invCapOf(p))) { p.inv[ganho] = (p.inv[ganho] || 0) + 1; sendStat(p); }
      if (H.passo === 1) { H.mato++; if (H.mato >= HD.mato) { hdAvanca(p, '✔ Mato limpo! Agora o telhado: ' + HD.telhado.log + ' toras de madeira e ' + HD.telhado.rope + ' cordas (as cordas do tio estão no baú). F na porta da casa para consertar.'); return; } }
      hdSalva(); if (H.passo === 1 && H.mato % 5 === 0) tell(p, 'Mato limpo: ' + H.mato + ' de ' + HD.mato + '.'); }); return; }
  if (a === 'telhado') { if (H.passo !== 2) return; if (!hdTem(p, HD.telhado)) { tell(p, 'Para o telhado faltam: ' + hdFalta(p, HD.telhado) + '.'); return; } if (dist(p.x, p.y, HD.porta[0] + 0.5, HD.porta[1] + 0.5) > 3) return;
    hdObra(p, 8000, 'chop', () => { if (!hdTem(p, HD.telhado)) return; hdGasta(p, HD.telhado); sendStat(p); hdAvanca(p, '✔ Telhado novo e a porta desimpedida: a casa tem cama, baú e fogão. Agora a cerca: ' + HD.cerca.log + ' toras. F na porta de novo.'); }); return; }
  if (a === 'cerca') { if (H.passo !== 3) return; if (!hdTem(p, HD.cerca)) { tell(p, 'Para a cerca faltam: ' + hdFalta(p, HD.cerca) + '.'); return; } if (!hdDentro(p.x, p.y)) return;
    hdObra(p, 9000, 'chop', () => { if (!hdTem(p, HD.cerca)) return; hdGasta(p, HD.cerca); sendStat(p); hdAvanca(p, '✔ Cerca de pé, com portão para a estrada, e a praia é só sua. Último passo: plantar o primeiro trigo (F num lugar limpo do terreno, com 2 espigas de trigo).'); }); return; }
  if (a === 'plantar') { if (H.passo < 4) { tell(p, 'Primeiro erga a cerca.'); return; } const i = m.i | 0, x = i % MAP_W, y = Math.floor(i / MAP_W);
    if (!hdDentro(x, y) || WORLD.obj[i] !== O.NONE || WORLD.bld[i] >= 0 || ![T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i]) || dist(p.x, p.y, x + 0.5, y + 0.5) > 2) { tell(p, 'Aqui não dá para plantar: escolha um lugar limpo de terra ou capim, dentro da cerca.'); return; }
    if (H.cant.length >= HD.maxCant) { tell(p, 'Já há ' + HD.maxCant + ' canteiros (mais virá com a lavoura).'); return; } if (!hdTem(p, HD.plantar)) { tell(p, 'Para plantar precisa de ' + HD.plantar.wheat + ' espigas de trigo.'); return; }
    hdObra(p, 2500, 'reap', () => { if (WORLD.obj[i] !== O.NONE || !hdTem(p, HD.plantar)) return; hdGasta(p, HD.plantar); sendStat(p); H.cant.push({ i, d0: estDay(), por: p.name }); hdPut(i, 'hdcant', 1);
      if (H.passo === 4) hdAvanca(p, '✔ O primeiro trigo da herdade está no chão (colhe em ' + HD.cresce + ' dias). A herdade é sua: pesque na praia, durma em casa e convide sócios (F na porta).'); else { hdSalva(); tell(p, 'Trigo plantado: colhe em ' + HD.cresce + ' dias.'); } }); return; }
  if (a === 'colher') { const c = H.cant.find(q => q.i === (m.i | 0)); if (!c || hdCantV(c) !== 2 || dist(p.x, p.y, (c.i % MAP_W) + 0.5, Math.floor(c.i / MAP_W) + 0.5) > 2) return;
    hdObra(p, 1500, 'reap', () => { if (hdCantV(c) !== 2) return; const q = HD.colhe; if (!p.inv.wheat && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; }
      p.inv.wheat = (p.inv.wheat || 0) + q; H.cant = H.cant.filter(z => z !== c); hdTira(c.i); sendStat(p); hdSalva(); tell(p, '🌾 Você colheu ' + q + ' espigas de trigo.'); }); return; }
  if (a === 'bau') { const k = String(m.k || ''), q = Math.max(1, Math.min(999, m.q | 0)); if (!LOOT[k] || WORLD.bld[tileAt(p.x, p.y)] !== hdBi()) { tell(p, 'O baú fica dentro da casa.'); return; }
    if (m.op === 'put') { const n = Math.min(q, p.inv[k] || 0); if (!n) return; if (!H.bau[k] && Object.keys(H.bau).length >= HD.bau) { tell(p, 'O baú está cheio (' + HD.bau + ' tipos de item).'); return; } p.inv[k] -= n; if (!p.inv[k]) delete p.inv[k]; H.bau[k] = (H.bau[k] || 0) + n; }
    else { const n = Math.min(q, H.bau[k] || 0); if (!n) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; } H.bau[k] -= n; if (!H.bau[k]) delete H.bau[k]; p.inv[k] = (p.inv[k] || 0) + n; }
    sendStat(p); hdSalva(); hdInfo(p); return; }
  if (!hdDono(p, H)) { tell(p, 'Só o dono decide isso.'); return; }
  if (a === 'convidar') { const nm = String(m.n || '').trim().toLowerCase(), q = Object.values(S.players).find(z => String(z.name || '').trim().toLowerCase() === nm && z !== p); if (!q) { tell(p, 'Esse jogador não está no reino agora.'); return; }
    if (H.socios.length >= 6) { tell(p, 'No máximo 6 sócios.'); return; } if (hdMembro(q, H)) return; H.socios.push({ k: estOwner(q), n: q.name }); hdSalva(); hdInfo(p); hdSync(); tell(q, '🏡 ' + p.name + ' fez de você sócio da herdade da costa, na Baía da Caveira: pode plantar, colher, pescar e usar o baú.'); return; }
  if (a === 'expulsar') { const n0 = H.socios.length; H.socios = H.socios.filter(s => s.n !== m.n); if (H.socios.length !== n0) { hdSalva(); hdInfo(p); hdSync(); } return; }
  if (a === 'venda') { H.venda = m.v === 'cofre' ? 'cofre' : 'vendedor'; hdSalva(); hdInfo(p); return; }
  if (a === 'oferecer') { const nm = String(m.n || '').trim().toLowerCase(), q = Object.values(S.players).find(z => String(z.name || '').trim().toLowerCase() === nm && z !== p), preco = Math.max(1, Math.min(1e6, m.preco | 0));
    if (!q) { tell(p, 'Esse jogador não está no reino agora.'); return; } H.oferta = { k: estOwner(q), n: q.name, preco }; hdSalva(); hdInfo(p); tell(q, '🏡 ' + p.name + ' quer vender a herdade da Baía da Caveira para você por ' + preco + ' de ouro. Vá até a porta da casa (F) para comprar.'); return; }
  if (a === 'cancelar') { H.oferta = null; hdSalva(); hdInfo(p); return; }
  if (a === 'rubra') { const v = hdPrecoRubra(); p.gold = (p.gold || 0) + v; sendStat(p); hdLibera(p.name + ' vendeu a herdade da costa à Capitã Rubra.'); tell(p, 'A Capitã Rubra pagou ' + v + ' de ouro pela herdade. A carta vai para outro herdeiro.'); return; } }

/* ---- ciclo do servidor ---- */
function hdTick(now) { const H = hdRec(); if (!H || !hdOk()) return;
  for (const p of Object.values(S.players)) { if (p.hdPesca) hdPescaTick(p, now); if (!H.dono && H.carta && p.inv && p.inv.hd_carta && estOwner(p) === H.carta && hdDentro(p.x, p.y) && !(p.fl || 0)) hdHerda(p); }
  if (!S.hdT || now - S.hdT > 5000) { S.hdT = now; hdCartaCheck(); const d = estDay(); if (S.hdDia !== d) { S.hdDia = d; for (const c of H.cant) hdPut(c.i, 'hdcant', hdCantV(c)); } } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'herdade.tick', function (next, now) { const r = next(now); try { hdTick(Date.now()); } catch (e) { console.warn('herdade', e); } return r; }, 35850);
if (typeof estateLoad === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateLoad', 'herdade.carga', function (next, ...a) { const E = next(...a); try { if (E && S.hdApplied !== E && typeof WORLD !== 'undefined' && hdOk()) { S.hdApplied = E; S.hdObj = {}; hdApply(); } } catch (e) { console.warn('herdade', e); } return E; }, 35850);
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'herdade.msgs', function (next, from, m) {
  const p = S.players && S.players[from];
  if (m && m.t === 'hd') { if (p) try { hdMsg(p, m); } catch (e) { console.warn('herdade', e); } return; }
  if (m && m.t === 'sleep' && m.on && p && typeof BEDS !== 'undefined') { const b = BEDS[m.b | 0]; if (b && b.bi === hdBi() && !hdMembro(p)) { tell(p, 'Essa cama é de quem é da herdade.'); return; } }
  const r = next(from, m); if (m && m.t === 'hello' && S.players[from]) try { hdSync(from); } catch (e) { } return r; }, 35850);
/* dentro da cerca ninguém se fere em briga entre jogadores */
if (typeof damagePlayer === 'function' && typeof Nae !== 'undefined') Nae.gancho('damagePlayer', 'herdade.paz', function (next, p, raw, m, ...a) {
  try { if (p && hdOk() && hdDentro(p.x, p.y) && !(p.fl || 0)) { const doJog = (m && m.name && !m.npc && Object.values(S.players).some(q => q.name === m.name && q !== p)) || (p._hitBy && p._hitBy.k === 'p' && now_() - p._hitBy.t < 120); if (doJog) return; } } catch (e) { }
  return next(p, raw, m, ...a); }, 35850);
/* ler a carta e o diário */
if (typeof useItem === 'function' && typeof Nae !== 'undefined') Nae.gancho('useItem', 'herdade.ler', function (next, p, k) {
  if (k === 'hd_carta') { Net.toOne(p.id, { t: 'hdler', k }); return; } if (k === 'hd_diario') { Net.toOne(p.id, { t: 'hdler', k }); return; } return next(p, k); }, 35850);
/* trilha concluída: a carta pode chegar na hora */
if (typeof trNext === 'function' && typeof Nae !== 'undefined') Nae.gancho('trNext', 'herdade.carta', function (next, p) { const r = next(p); try { if (p.feats.tr && p.feats.tr.s >= 8) setTimeout(() => { try { hdCartaCheck(); } catch (e) { } }, 4000); } catch (e) { } return r; }, 35850);

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined') G.hd = G.hd || { passo: 0 };
function hdNoMato() { const me = G.me; if (!me || (me.fl || 0)) return -1; let best = -1, bd = 1.7; const px = Math.round(me.x), py = Math.round(me.y), M = HD_MATO();
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = px + dx, y = py + dy, i = y * MAP_W + x; if (!M.includes(WORLD.obj[i]) || !hdDentro(x, y)) continue; const d = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (d < bd) { bd = d; best = i; } } return best; }
function hdCantPerto(v) { const me = G.me; let best = -1, bd = 1.7; for (const i in HD_FOTO) { const q = HD_FOTO[i]; if (q[0] !== 'hdcant' || (v != null && q[1] !== v)) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), d = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (d < bd) { bd = d; best = +i; } } return best; }
function hdLivre() { const me = G.me, x = Math.round(me.x + Math.cos(me.fa || 0) * 0.9), y = Math.round(me.y + Math.sin(me.fa || 0) * 0.9), i = y * MAP_W + x; return hdDentro(x, y) && WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && [T.GRASS, T.DIRT, T.FOREST].includes(WORLD.ground[i]) ? i : -1; }
function hdAguaPerto() { const me = G.me; if (!me || (me.fl || 0)) return false; const px = Math.round(me.x), py = Math.round(me.y); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const g = WORLD.ground[(py + dy) * MAP_W + px + dx]; if ((g === T.WATER || g === T.SHALLOW) && Math.hypot(dx, dy) <= 2.2) return true; } return false; }
/* tecla F: porta da casa (painel), mato (limpar), canteiro maduro (colher), lugar limpo (plantar), água com vara (pescar) */
function hdF() { const me = G.me; if (!me || me.downed || typeof WORLD === 'undefined' || !hdOk()) return false; const H = G.hd || {};
  if (!(me.fl || 0) && Math.hypot(me.x - HD.porta[0] - 0.5, me.y - HD.porta[1] - 0.5) < 2.2) { Net.send({ t: 'hd', a: 'info' }); return true; }
  if (WORLD.bld[tileAt(me.x, me.y)] === hdBi() && !(me.fl || 0) && typeof nearStove === 'function' && !nearStove(1.8) && !(typeof BEDS !== 'undefined' && BEDS.some(b => b.bi === hdBi() && Math.hypot(b.x - me.x, b.y - me.y) < 1.4))) { Net.send({ t: 'hd', a: 'info' }); return true; }
  if (hdDentro(me.x, me.y) && H.eu) { const c = hdCantPerto(2); if (c >= 0) { Net.send({ t: 'hd', a: 'colher', i: c }); return true; }
    const mt = hdNoMato(); if (mt >= 0 && H.passo >= 1) { Net.send({ t: 'hd', a: 'limpar', i: mt }); return true; }
    if (H.passo >= 4 && me.inv && (H.passo === 4 || (me.inv.wheat || 0) >= HD.plantar.wheat)) { const l = hdLivre(); if (l >= 0 && hdCantPerto() < 0) { Net.send({ t: 'hd', a: 'plantar', i: l }); return true; } } }
  if (me.inv && me.inv.vara > 0 && hdAguaPerto()) { Net.send({ t: 'hd', a: 'pescar' }); return true; }
  return false; }
function hdPainel(m) { G.hd = Object.assign(G.hd || {}, { eu: m.eu, passo: m.passo }); let d = document.getElementById('hdp'); if (d) d.remove(); d = document.createElement('div'); d.id = 'hdp'; d.className = 'gpanel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), nm = k => (LOOT[k] && LOOT[k].name) || k;
  let h = '<div class="gp-head"><span>🏡 Herdade da Baía</span><button class="gp-x">✕</button></div>';
  h += '<div class="est-cost">' + (m.dono ? 'Dono: <b>' + esc(m.dono) + '</b>' + (m.socios.length ? ' · sócios: ' + m.socios.map(esc).join(', ') : '') : 'Sem dono: a carta da herança ainda não foi entregue.') + '</div>';
  h += '<div class="gp-note">'; HD_PASSOS.forEach((t, k) => { const ok = m.passo > k, cur = m.passo === k; h += (ok ? '✔ ' : cur ? '▶ ' : '· ') + (cur ? '<b>' + t + '</b>' : t) + (cur && k === 1 ? ' (' + m.mato + ' de ' + m.matoMeta + ')' : '') + '<br>'; }); if (m.passo >= 5) h += '✔ <b>Herdade de pé</b><br>'; h += '</div>';
  if (m.precisa && m.eu) { h += '<div class="est-cost">Precisa: ' + Object.entries(m.precisa).map(([k, n]) => n + '× ' + esc(nm(k))).join(' + ') + (m.falta ? ' · <span style="color:#e88">faltam ' + esc(m.falta) + '</span>' : ' · <span style="color:#8e8">tudo pronto (conta o baú)</span>') + '</div>';
    if (m.passo === 2) h += '<button class="gp-btn" data-a="telhado">🔨 Consertar o telhado</button>'; if (m.passo === 3) h += '<button class="gp-btn" data-a="cerca">🪵 Erguer a cerca com portão</button>';
    if (m.passo === 4) h += '<div class="gp-note">Fique num lugar limpo dentro da cerca, de frente para a terra, e aperte F com 2 espigas de trigo.</div>'; }
  if (m.cant && m.cant.length) h += '<div class="gp-note">Canteiros: ' + m.cant.map(c => c.v === 2 ? '🌾 pronto' : '🌱 ' + c.falta + ' dia(s)').join(' · ') + '</div>';
  if (m.bau) { h += '<div class="est-cost"><b>Baú da casa</b> (dentro da casa)</div><div class="gp-note">' + (Object.keys(m.bau).length ? Object.entries(m.bau).map(([k, n]) => '<button class="gp-btn sm" data-a="bau" data-op="take" data-k="' + esc(k) + '">' + (LOOT[k] ? LOOT[k].icon + ' ' : '') + esc(nm(k)) + ' ×' + n + ' ⬆</button>').join(' ') : 'vazio') + '</div>';
    const inv = (G.me && G.me.inv) || {}; const gk = Object.keys(inv).filter(k => LOOT[k] && inv[k] > 0 && !/^wp_/.test(k)); if (gk.length) h += '<div class="gp-note">Guardar: ' + gk.slice(0, 14).map(k => '<button class="gp-btn sm" data-a="bau" data-op="put" data-k="' + esc(k) + '">' + LOOT[k].icon + ' ' + esc(nm(k)) + ' ⬇</button>').join(' ') + '</div>'; }
  if (m.eu === 'dono') { h += '<div class="est-cost"><b>Sócios</b> (plantam, colhem, pescam e usam o baú)</div><div class="gp-note"><input id="hdn" placeholder="nome do jogador" style="width:60%"> <button class="gp-btn sm" data-a="convidar">Convidar</button>' + m.socios.map(s => ' <button class="gp-btn sm" data-a="expulsar" data-n="' + esc(s) + '">Expulsar ' + esc(s) + '</button>').join('') + '</div>';
    h += '<div class="gp-note">Venda da produção: <button class="gp-btn sm' + (m.venda === 'vendedor' ? ' on' : '') + '" data-a="venda" data-v="vendedor">para quem vendeu</button> <button class="gp-btn sm' + (m.venda === 'cofre' ? ' on' : '') + '" data-a="venda" data-v="cofre">cofre comum</button></div>';
    h += '<div class="est-cost"><b>Vender a herdade</b></div><div class="gp-note">' + (m.oferta ? 'Oferecida a ' + esc(m.oferta.para) + ' por ' + m.oferta.preco + ' de ouro. <button class="gp-btn sm" data-a="cancelar">Cancelar</button>' : '<input id="hdc" placeholder="comprador" style="width:40%"> <input id="hdv" type="number" placeholder="preço" style="width:25%"> <button class="gp-btn sm" data-a="oferecer">Oferecer</button>') + '<br><button class="gp-btn sm" data-a="rubra">Vender à Capitã Rubra por ' + m.rubra + '</button></div>'; }
  if (m.oferta && m.oferta.pmim) h += '<button class="gp-btn" data-a="comprar">Comprar a herdade por ' + m.oferta.preco + ' de ouro</button>';
  d.innerHTML = h; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove();
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a, msg = { t: 'hd', a };
    if (a === 'convidar') msg.n = (document.getElementById('hdn') || {}).value; if (a === 'expulsar') msg.n = b.dataset.n; if (a === 'venda') msg.v = b.dataset.v; if (a === 'bau') { msg.op = b.dataset.op; msg.k = b.dataset.k; msg.q = 99; }
    if (a === 'oferecer') { msg.n = (document.getElementById('hdc') || {}).value; msg.preco = +((document.getElementById('hdv') || {}).value || 0); }
    if (a === 'rubra') { if (typeof gameAsk === 'function') { gameAsk('Vender a herdade à Capitã Rubra por ' + m.rubra + ' de ouro? A carta vai para outro herdeiro.', { yes: 'Vender', no: 'Não' }).then(ok => { if (ok) { Net.send(msg); d.remove(); } }); return; } }
    Net.send(msg); if (a === 'telhado' || a === 'cerca' || a === 'comprar') d.remove(); }); }
const HD_TEXTOS = { hd_carta: '<p><i>Lacre de cera verde, letra tremida.</i></p><p>“A quem for do meu sangue: morri, ou não estaria lendo isto. Deixo a casa da costa, na Baía da Caveira, a primeira depois da vila das Gaivotas, de frente para o mar, ao norte do farol. Está largada, mas a terra é boa, a água é perto e nenhum cobrador do rei passa do poste da caveira. Vá até lá com esta carta e ela é sua.”</p><p>— Bartolomeu, seu tio-avô</p>',
  hd_diario: '<p><i>Páginas manchadas de sal.</i></p><p>“Dia de sol: a roda d\'água que eu sonhava ainda está só no papel. Um riacho desce da nascente perto da cerca, bastaria represar.”</p><p>“As sardinhas vêm de manhã; o robalo, no fim da tarde. A garoupa, só do píer, e com paciência.”</p><p>“Se um dia houver mós e esteiras aqui, que sejam de quem souber cuidar da terra.”</p>' };
function hdLer(k) { let d = document.getElementById('hdler'); if (d) d.remove(); d = document.createElement('div'); d.id = 'hdler'; d.className = 'gpanel'; d.innerHTML = '<div class="gp-head"><span>' + LOOT[k].icon + ' ' + LOOT[k].name + '</span><button class="gp-x">✕</button></div><div class="gp-note" style="font-size:14px;line-height:1.5">' + HD_TEXTOS[k] + '</div>'; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove(); }
/* boia da linha de pesca (no chão, na camada de sangue e fogo) */
function drawHerdade(ctx, P, now) { const F = G.hdFish; if (!F) return; for (const id in F) { const f = F[id], e = G.players && G.players[id]; if (!e || now > f.ate) { delete F[id]; continue; }
  const [bx, by] = P(f.x, f.y), [hx, hy] = P(e.rx, e.ry), bob = Math.sin(now / 300) * 1.5 + (f.puxa && now > f.puxa ? Math.sin(now / 40) * 2 : 0);
  ctx.save(); ctx.strokeStyle = 'rgba(230,225,210,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx + 8, hy - 30); ctx.quadraticCurveTo((hx + bx) / 2, Math.max(hy, by) - 6, bx, by + bob); ctx.stroke();
  ctx.fillStyle = '#e83a2a'; ctx.beginPath(); ctx.arc(bx, by + bob - 1, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(bx, by + bob + 1, 1.6, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(bx, by + 3, 5 + Math.sin(now / 400) * 2, 2, 0, 0, 7); ctx.stroke(); ctx.restore(); } }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade.progEvent', function (next, m, now) {
  if (m.t === 'hdst') { for (const k in HD_FOTO) delete HD_FOTO[k]; for (const i in m.objs || {}) HD_FOTO[i] = m.objs[i]; G.hd = Object.assign(G.hd || {}, { passo: m.passo, dono: m.dono, eu: m.eu }); const b = BUILDINGS[hdBi()]; if (b) b.mstyle = m.passo <= 2 ? 'ruina' : undefined; return true; }
  if (m.t === 'hdo') { if (m.k) HD_FOTO[m.i] = [m.k, m.v | 0]; else delete HD_FOTO[m.i]; return true; }
  if (m.t === 'hdinfo') { hdPainel(m); return true; }
  if (m.t === 'hdler') { hdLer(m.k); return true; }
  if (m.t === 'hdfish') { G.hdFish = G.hdFish || {}; const pn = performance.now(); if (m.fim) { delete G.hdFish[m.id]; if (m.k && m.x != null && typeof G.blood !== 'undefined') { } } else G.hdFish[m.id] = { x: m.x, y: m.y, ate: pn + m.ms + 1500, puxa: pn + m.ms - 1200 }; return true; }
  return next(m, now); }, 35850);
/* a casa em ruína: paredes de pedra quebradas, vigas à mostra, sobras de palha e hera (enquanto o telhado não for consertado) */
if (typeof mBuilding === 'function' && typeof Nae !== 'undefined') Nae.gancho('mBuilding', 'herdade.ruina', function (next, b, night) {
  if (!b || !b.hd || b.mstyle !== 'ruina') return next(b, night); const g = grp(), w = b.w, h = b.h, H = Math.min(2.2, bldDims(b).H * 0.75), M = HD3.M(), R = rng(91), y0 = 0.1;
  const wall = (x, z, lw, ld, hh) => hdBox(g, M.stone, lw, hh, ld, x, y0 + hh / 2, z);
  hdBox(g, M.stone, w + 0.1, 0.12, h + 0.1, w / 2, 0.06, h / 2);
  wall(w / 2, 0.15, w, 0.3, H); wall(0.15, h / 2, 0.3, h, H); wall(w - 0.15, h * 0.3, 0.3, h * 0.6, H * 0.5);
  wall(w * 0.22, h - 0.15, w * 0.44, 0.3, H); wall(w * 0.82, h - 0.15, w * 0.36, 0.3, H * 0.35);
  hdBox(g, M.dark, 0.7, 1.2, 0.05, w / 2, y0 + 0.6, h + 0.01); hdBox(g, M.old, 0.85, 0.08, 0.06, w / 2, y0 + 0.75, h + 0.05, 0, 0, 0.45); hdBox(g, M.old, 0.85, 0.08, 0.06, w / 2, y0 + 0.4, h + 0.05, 0, 0, -0.35);
  for (let k = 0; k < 16; k++) hdBox(g, M.stone, 0.25 + R() * 0.2, 0.18, 0.22 + R() * 0.15, w - 0.1 + R() * 0.9, 0.09 + (k % 3) * 0.08, h * 0.5 + R() * h * 0.6, 0, R() * 3);
  for (let k = 0; k < 6; k++) { const x = 0.5 + k * (w - 1) / 5; if (k === 4) { hdBox(g, M.dwood, 0.12, 0.12, h * 0.9, x, 0.9, h * 0.55, 1.0, 0.3); continue; } for (const s of [-1, 1]) hdBox(g, M.dwood, 0.1, 0.1, h * 0.62, x, y0 + H + 0.55, h / 2 + s * h * 0.25, s * 0.62); }
  hdBox(g, M.dwood, w + 0.2, 0.12, 0.12, w / 2, y0 + H + 1.0, h / 2);
  for (const s of [-1, 1]) { const p = hdBox(g, M.thatch, w * 0.42, 0.14, h * 0.62, w * 0.24, y0 + H + 0.55, h / 2 + s * h * 0.25, s * 0.62); p.scale.y = 1.4; }
  for (let k = 0; k < 22; k++) { const hh = 0.3 + R() * 1.1; const iv = mk(new THREE.PlaneGeometry(0.35 + R() * 0.4, hh), M.ivy); if (k % 2) { iv.position.set(-0.01, y0 + hh / 2 + R() * 0.4, 0.3 + R() * (h - 0.6)); iv.rotation.y = -Math.PI / 2; } else { iv.position.set(0.3 + R() * (w * 0.4), y0 + hh / 2, h + 0.01); } g.add(iv); }
  return g; }, 35850);
