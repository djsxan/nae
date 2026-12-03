// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa E (02/12): o calendário.
//  E1. Semana de segunda a domingo: cada estação de 7 dias é uma semana (o dia da semana vira à meia-noite). O nome do dia
//      aparece na tela, embaixo do relógio.
//  E2. Sábado é dia de feira (8h às 18h): barracas extras na praça do mercado com mercadores de fora (coisas raras e o que
//      está em falta), o dobro de visitantes, as lojas vendem mais, jogos com prêmio no Mestre da Feira (braço de ferro,
//      tiro ao alvo e dados) e o grão que os mercadores trazem enche um pouco o celeiro.
//  E3. Domingo é dia santo: lojas e oficinas fecham (taverna, pousada, Termas e Clube abrem), os moradores vão à missa
//      (mais Fé e humor; as casas ficam vazias) e quem trabalha ganha má fama com a Fé.
//  E4. Segunda é dia de coleta: os impostos da Coroa do lucro dos negócios são somados durante a semana e cobrados na
//      segunda, junto com o imposto do caixa parado e o dos moradores ricos (antes, todo dia).
//  E5. Torneio anual na quinta-feira do verão: justa, combate corpo a corpo e tiro com arco, no Campo dos Arqueiros.
//      Campeões das casas e jogadores inscritos (Mestre da Liça, na véspera e no dia); o vencedor ganha ouro, prestígio
//      para a casa e favor da coroa. Tramas acontecem: às vezes um campeão sofre um "acidente".
// ============================================================
const CAL = { dias: ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'],
  feira: { dia: 5, h: [8, 18], merc: 4, visit: 2, venda: 1.6, grao: 40, aposta: 10, premio: { braco: 25, alvo: 25, dados: 20 }, jogoMs: 15000 },
  credito: 5000,   /* a Coroa paga adiantado durante a semana; a coleta de segunda cobre */
  domingo: { dia: 6, missa: [6.5, 10.5], fe: 4, humor: 5, trabalho: -2 }, coleta: 0,
  torneio: { est: 1, dia: 3, provas: [10, 12, 14], fim: 16, inscr: 50, premio: [300, 150, 75], prest: 8, favor: 6, trama: 0.2 } };
const CAL_EST_DE = ['da Primavera', 'do Verão', 'do Outono', 'do Inverno'];
/* dia do calendário (vira à meia-noite; o dia do jogo vira ao meio-dia) */
function calDia(t) { const cd = Math.floor(((t ?? gameNow()) + ESTATE_DAY_MS / 2) / ESTATE_DAY_MS), dow = ((cd % 7) + 7) % 7, ei = ((Math.floor(cd / 7) % 4) + 4) % 4; return { cd, dow, nome: CAL.dias[dow], ei, est: SEASONS[ei].n, de: CAL_EST_DE[ei] }; }
function calRotulo() { const c = calDia(); return c.est + ' · ' + c.nome + (c.dow === CAL.feira.dia ? ' (feira)' : c.dow === CAL.domingo.dia ? ' (dia santo)' : c.dow === CAL.coleta ? ' (impostos)' : '') + (calTorneioHoje(c) ? ' · TORNEIO' : ''); }
const calHora = () => typeof resHour === 'function' ? resHour() : (((gameNow() % ESTATE_DAY_MS) / ESTATE_DAY_MS) * 24 + 12) % 24;
function calTorneioHoje(c) { c = c || calDia(); return c.ei === CAL.torneio.est && c.dow === CAL.torneio.dia; }
function calFeira() { const c = calDia(), h = calHora(); return c.dow === CAL.feira.dia && h >= CAL.feira.h[0] && h < CAL.feira.h[1]; }
function calDomingo() { return calDia().dow === CAL.domingo.dia; }

// ---------------- SERVIDOR ----------------
function calRec() { const E = S.estate; if (!E) return null; if (!E.cal) E.cal = { cd: 0, hr: -1, feira: null, tor: null, dom: {} }; return E.cal; }
/* E2/E3: ganchos usados no server.js */
function calVisMul() { return calFeira() ? CAL.feira.visit : 1; }
function calVendaMul() { return calFeira() ? CAL.feira.venda : 1; }
function calFechado(P) { if (!calDomingo() || !P) return false; if (P.kind === 'hotel') return false; return !(P.wk === 'tavern' || P.wk === 'baths' || P.wk === 'club' || P.wk === 'bakery' || P.wk === 'mill'); }   /* o pão não para: padaria e moinho abrem no domingo */
function calSegunda() { return calDia().dow === CAL.coleta; }
/* E2: a feira */
function calPraca() { const X0 = CENTER - 6, X1 = CENTER + 7, Y0 = CENTER + 10, Y1 = CENTER + 16, L = [];
  for (let y = Y0; y <= Y1; y += 2) for (let x = X0; x <= X1; x += 3) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && canStand(x + 0.5, y + 0.5, 0, 0.3) && canStand(x + 0.5, y + 1.5, 0, 0.3)) L.push([x, y]); } return L; }
function calFeiraAbre() { const R = calRec(), F = R.feira = { stalls: [], merc: [], t: now_() }; const L = calPraca().slice(0, CAL.feira.merc + 2);
  for (const [x, y] of L) { setObj(y * MAP_W + x, O.STALL); F.stalls.push(y * MAP_W + x); }
  const falta = typeof MKT !== 'undefined' ? Object.keys(MKT.m).filter(g => MKT.m[g] >= 1.3 && GOOD_ITEM[g] && GOOD_ITEM[g].loot && LOOT[GOOD_ITEM[g].loot]).map(g => GOOD_ITEM[g].loot) : [];
  const kinds = ['v_trav1', 'v_trav2', 'v_trav3', 'merchant'].filter(k => typeof NPC_LOOKS === 'undefined' || NPC_LOOKS[k]); const NM = ['Bartolomeu, mercador de Valtora', 'Yasmin, mercadora do deserto', 'Ottokar, o caixeiro do norte', 'Giulia, mercadora das ilhas', 'Hamid, vendedor de raridades', 'Edwina, a tecelã viajante'];
  L.slice(0, CAL.feira.merc).forEach(([x, y], k) => { const sell = {}; for (let j = 0; j < 3; j++) { const it = TRADER_POOL[(k * 3 + j + calDia().cd) % TRADER_POOL.length]; sell[it] = 2 + j; } for (const it of falta.slice(k, k + 2)) sell[it] = 4;
    const id = 'ev_merc' + k, n = { id, kind: kinds[k % kinds.length] || 'merchant', name: NM[(k + calDia().cd) % NM.length], transient: true, trader: 1, court: 'feira', tcat: { sell, buys: 'all', mark: 1.15, pay: 0.75 }, x: x + 0.5, y: y + 1.5, z: 0, fl: 0, fb: -1, hp: 120, maxHp: 120, downed: null, dead: false, dir: 4 };
    S.npcs[id] = n; F.merc.push(id); Net.toAll({ t: 'vspawn', v: visPublic(n) }); });
  const P0 = L[L.length - 1] || [CENTER, CENTER + 13], host = { id: 'ev_feira', kind: 'ev_feira', name: 'Mestre Gualter, o Mestre da Feira', transient: true, court: 'feira', x: P0[0] + 1.5, y: P0[1] + 1.5, z: 0, fl: 0, fb: -1, hp: 150, maxHp: 150, downed: null, dead: false, dir: 4 };
  S.npcs[host.id] = host; F.merc.push(host.id); Net.toAll({ t: 'vspawn', v: visPublic(host) });
  if (typeof sys === 'function') sys('🎪 Sábado, dia de feira! Barracas na praça do mercado com mercadores de fora' + (falta.length ? ' (trazem o que está em falta)' : '') + ', e jogos com prêmio com o Mestre da Feira até as 18h.'); }
function calFeiraFecha() { const R = calRec(), F = R.feira; if (!F) return; for (const i of F.stalls) if (WORLD.obj[i] === O.STALL) setObj(i, O.NONE); for (const id of F.merc) { const n = S.npcs[id]; if (n) visGone(n); }
  R.feira = null; const g = typeof celEntrega === 'function' ? celEntrega('wheat', CAL.feira.grao) : 0; if (typeof sys === 'function') sys('🎪 A feira acabou.' + (g ? ' Os mercadores deixaram ' + g + ' de grão no Celeiro da Coroa.' : '')); }
/* jogos da feira */
function calJogo(p, k) { const R = calRec(), host = S.npcs.ev_feira; if (!R.feira || !host || naeLonge(p, dist(p.x, p.y, host.x, host.y) > 3.5, host)) return; if (now_() - (p.calJogoT || 0) < CAL.feira.jogoMs) { tell(p, 'Mestre Gualter: "Calma, respire entre uma rodada e outra."'); return; }
  if (!canPay(p, CAL.feira.aposta)) { tell(p, 'A aposta é ' + CAL.feira.aposta + ' de ouro.'); return; } payCity(p, CAL.feira.aposta); p.calJogoT = now_(); const say = t => near(host.x, host.y, { t: 'anim', w: 'n', id: host.id, a: 'talk', txt: t, ms: 1 }, VIEW_RADIUS);
  let ch = 0.5, txt = ''; const lv = p.lvl || 1;
  if (k === 'braco') { ch = Math.max(0.1, Math.min(0.85, 0.25 + lv * 0.02 + (p.cls === 'knight' ? 0.15 : 0))); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'shove', ms: 1800 }); txt = 'braço de ferro contra o Brutamontes da feira'; }
  else if (k === 'alvo') { ch = Math.max(0.1, Math.min(0.85, 0.2 + lv * 0.02 + (p.cls === 'archer' ? 0.25 : 0) + (typeof useLvl === 'function' ? useLvl(p, 'bow') * 0.01 : 0))); txt = 'três flechas no alvo de palha'; }
  else { const a = 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6), b = 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6); if (a === b) { p.gold += CAL.feira.aposta; sendStat(p); say('Empate: ' + a + ' a ' + b + '. A aposta volta para você.'); return; } ch = a > b ? 1 : 0; txt = 'dados: você tirou ' + a + ', a banca ' + b; }
  const win = Math.random() < ch; if (win) { const pr = coroaPay(CAL.feira.premio[k] || 20) || CAL.feira.aposta; p.gold += pr; say('🏆 ' + p.name + ' venceu o ' + txt + '! Leva ' + pr + ' de ouro.'); near(host.x, host.y, { t: 'anim', w: 'n', id: host.id, a: 'cheer', ms: 1400 }); } else say('Ah! ' + p.name + ' perdeu o ' + txt + '. Quem sabe na próxima rodada.');
  sendStat(p); }
/* E3: domingo, a missa cheia; quem trabalha ganha má fama com a Fé */
function calTemplo() { const bi = typeof templeBi === 'function' ? templeBi() : BUILDINGS.findIndex(b => b.kind === 'temple'); return bi >= 0 ? { bi, b: BUILDINGS[bi] } : null; }
function calVaiMissa(n, now, dt) { const T = calTemplo(); if (!T) return false; if (!n._missa || n._missa.cd !== calDia().cd) { const b = T.b; let pt = null; for (let k = 0; k < 20 && !pt; k++) { const x = b.x + 1 + Math.random() * (b.w - 2), y = b.y + 1 + Math.random() * (b.h - 2); if (WORLD.bld[tileAt(x, y)] === T.bi && canStand(x, y, 0, 0.22)) pt = [x, y]; } n._missa = { cd: calDia().cd, pt }; }
  const P = n._missa.pt; if (!P) return false; if (dist(n.x, n.y, P[0], P[1]) > 0.7) npcWalk(n, P[0], P[1], 1.1, dt); else { n.walk = false; n.sitting = false; } return true; }
function calFeTrabalho(p, why) { const R = calRec(), k = estOwner(p); if (!R || !calDomingo() || (R.dom[k] === calDia().cd)) return; R.dom[k] = calDia().cd; if (typeof repAdd === 'function') repAdd(p, 'fe', CAL.domingo.trabalho, why); tell(p, '⛪ Domingo é dia santo: ' + why + ' pegou mal com a Fé.'); }
/* E5: o torneio */
function calCampo() { const fx = CENTER + 80, fy = CENTER - 13, w = typeof GPLAN !== 'undefined' && GPLAN.field ? GPLAN.field[0].length : 16, h = typeof GPLAN !== 'undefined' && GPLAN.field ? GPLAN.field.length : 10; return [fx + w / 2, fy + h / 2, w, h]; }
function calLica(on) { const ex = S.npcs.ev_lica; if (!on) { if (ex) visGone(ex); return; } if (ex) return; const [cx, cy, w, h] = calCampo(); const n = { id: 'ev_lica', kind: 'ev_lica', name: 'Sor Godofredo, Mestre da Liça', transient: true, court: 'torneio', x: cx - w / 2 - 1.5, y: cy, z: 0, fl: 0, fb: -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: 2 }; S.npcs[n.id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
function calTorRec() { const R = calRec(), cd = calDia().cd; if (!R.tor || R.tor.cd < cd - 1) R.tor = { cd: calTorneioHoje() ? cd : cd + 1, ins: {}, pts: {}, fora: {}, feito: [] }; return R.tor; }
function calInscreve(p) { const T = calTorRec(), n = S.npcs.ev_lica; if (!n || naeLonge(p, dist(p.x, p.y, n.x, n.y) > 3.5, n)) return; const k = estOwner(p); if (T.ins[k]) { tell(p, 'Você já está inscrito no torneio.'); return; } if (T.feito.length) { tell(p, 'As provas já começaram: as inscrições fecharam.'); return; }
  if (!canPay(p, CAL.torneio.inscr)) { tell(p, 'A inscrição custa ' + CAL.torneio.inscr + ' de ouro.'); return; } payCity(p, CAL.torneio.inscr); T.ins[k] = { n: p.name }; sendStat(p); tell(p, '⚔ Inscrito no torneio! As provas: justa às 10h, combate corpo a corpo às 12h e tiro com arco às 14h, no Campo dos Arqueiros.'); estateSave(); }
function calCompetidores() { const T = calTorRec(), L = [], H = typeof hRec === 'function' ? hRec() : null; const U = typeof sucRec === 'function' ? sucRec() : {};
  for (const h of (typeof HOUSES !== 'undefined' ? HOUSES : [])) { if (!H || !H.st[h.id] || (typeof PH_BY !== 'undefined' && PH_BY[h.id])) continue; const nm = h.heir || ('Campeão da ' + h.n); if (T.fora[nm]) continue; L.push({ k: 'h:' + h.id, n: nm + ' (' + h.n + ')', h: h.id, pow: H.st[h.id].power || 40 }); }
  for (const k in T.ins) { const p = Object.values(S.players).find(o => estOwner(o) === k); if (!p || T.fora[k]) continue; L.push({ k, n: T.ins[k].n, p }); } return L; }
function calNota(c, prova) { const r = Math.random() * 10; if (!c.p) return c.pow / 10 + r + (prova === 'justa' ? 1 : 0); const p = c.p, lv = p.lvl || 1;
  return lv * 0.45 + r + (prova === 'justa' ? (p.cls === 'knight' ? 3 : 0) : prova === 'luta' ? (p.cls === 'knight' ? 2.5 : p.cls === 'archer' ? 0.5 : 0) + (typeof useLvl === 'function' ? useLvl(p, 'sword') * 0.03 : 0) : (p.cls === 'archer' ? 3.5 : 0) + (typeof useLvl === 'function' ? useLvl(p, 'bow') * 0.04 : 0)); }
const CAL_PROVA = { justa: ['a justa', 'as lanças se partiram uma a uma até sobrar', 'derrubou o último adversário da sela'], luta: ['o combate corpo a corpo', 'o aço cantou na liça até restar de pé', 'deixou todos de joelhos'], arco: ['o tiro com arco', 'as flechas voaram até sobrar', 'acertou o centro do alvo três vezes'] };
function calProva(prova) { const T = calTorRec(), L = calCompetidores(); if (L.length < 2) return; const notas = L.map(c => [c, calNota(c, prova)]).sort((a, b) => b[1] - a[1]), P = CAL_PROVA[prova];
  notas.slice(0, 3).forEach(([c], i) => { T.pts[c.k] = (T.pts[c.k] || 0) + (3 - i); T.pts['_n' + c.k] = c.n; });
  if (typeof sys === 'function') sys('⚔ Torneio — ' + P[0] + ': ' + P[1] + ' ' + notas[0][0].n + ', que ' + P[2] + '. Depois vieram ' + notas[1][0].n + (notas[2] ? ' e ' + notas[2][0].n : '') + '.');
  for (const [c] of notas) if (c.p) tell(c.p, 'Você ficou em ' + (notas.findIndex(x => x[0] === c) + 1) + 'º lugar em ' + P[0] + '.');
  if (Math.random() < CAL.torneio.trama / 3) { const alvo = L.filter(c => c.h)[Math.floor(Math.random() * L.filter(c => c.h).length)]; if (alvo) { T.fora[alvo.n.split(' (')[0]] = 1; const susp = HOUSES.filter(h => h.id !== alvo.h)[Math.floor(Math.random() * (HOUSES.length - 1))]; if (susp && typeof hRel === 'function') hRel(alvo.h, susp.id, -10);
    if (typeof hNews === 'function') hNews(alvo.n + ' sofreu um "acidente" no torneio e está fora da disputa. Dizem que a sela foi cortada a mando da ' + (susp ? susp.n : 'outra casa') + '.'); } } }
function calTorneioFim() { const T = calTorRec(), L = Object.keys(T.pts).filter(k => !k.startsWith('_n')).sort((a, b) => T.pts[b] - T.pts[a]); if (!L.length) return; const H = hRec(), kn = typeof sucKingName === 'function' ? sucKingName() : 'rei';
  L.slice(0, 3).forEach((k, i) => { const nm = T.pts['_n' + k]; if (k.startsWith('h:')) { const s = H.st[k.slice(2)]; if (s) { s.prestige = clampH(s.prestige + (i ? 2 : CAL.torneio.prest), 0, 100); if (!i) s.crown = clampH(s.crown + CAL.torneio.favor, -100, 100); } }
    else { const p = Object.values(S.players).find(o => estOwner(o) === k); if (p) { const v = coroaPay(CAL.torneio.premio[i]); p.gold += v; sendStat(p); tell(p, '🏆 ' + (i + 1) + 'º lugar no torneio: +' + v + ' de ouro' + (!i ? ' e o favor do ' + kn : '') + '!'); if (!i && typeof repAdd === 'function') repAdd(p, 'nobreza', 6, 'campeão do torneio'); const vh = H.vow && H.vow[k]; if (!i && vh && H.st[vh]) H.st[vh].prestige = clampH(H.st[vh].prestige + 4, 0, 100); } } });
  const camp = T.pts['_n' + L[0]]; if (typeof hNews === 'function') hNews('Torneio anual: ' + camp + ' foi o campeão, com ' + T.pts[L[0]] + ' pontos nas três provas, e recebeu a coroa de louros das mãos do ' + kn + '.'); T.feito.push('fim'); estateSave(); }
/* os moradores assistem ao torneio */
function calAssiste(n, dt) { const [cx, cy, w, h] = calCampo(); if (!n._tor || n._tor.cd !== calDia().cd) { let pt = null; for (let k = 0; k < 20 && !pt; k++) { const a = Math.random() * Math.PI * 2, x = cx + Math.cos(a) * (w / 2 + 2 + Math.random() * 2), y = cy + Math.sin(a) * (h / 2 + 2 + Math.random() * 2); if (canStand(x, y, 0, 0.22)) pt = [x, y]; } n._tor = { cd: calDia().cd, pt }; }
  const P = n._tor.pt; if (!P) return false; if (dist(n.x, n.y, P[0], P[1]) > 0.7) npcWalk(n, P[0], P[1], 1.2, dt); else { n.walk = false; if (Math.random() < 0.002) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'cheer', ms: 1200 }); } return true; }
/* toda hora do jogo e a virada do dia do calendário */
function calTick(now) { const R = calRec(); if (!R) return; const c = calDia(), h = Math.floor(calHora());
  if (R.cd !== c.cd) { R.cd = c.cd; if (typeof sys === 'function' && R.hr >= 0) sys('📅 ' + (c.nome.charAt(0).toUpperCase() + c.nome.slice(1)) + ', ' + (c.dow + 1) + 'º dia ' + c.de + '.' + (c.dow === CAL.feira.dia ? ' Hoje tem feira na praça.' : c.dow === CAL.domingo.dia ? ' Dia santo: lojas e oficinas fechadas, missa às 8h.' : c.dow === CAL.coleta ? ' Dia de coleta dos impostos da Coroa.' : '') + (calTorneioHoje(c) ? ' Hoje é o TORNEIO ANUAL no Campo dos Arqueiros!' : (c.ei === CAL.torneio.est && c.dow === CAL.torneio.dia - 1) ? ' Amanhã é o torneio anual: inscrições com o Mestre da Liça, no Campo dos Arqueiros.' : '')); }
  if (R.hr === h) return; R.hr = h;
  /* feira */
  if (calFeira() && !R.feira) calFeiraAbre(); else if (!calFeira() && R.feira) calFeiraFecha();
  /* domingo: a missa cheia às 8h30 */
  if (calDomingo() && h === 8) { const T = calTemplo(); for (const n of Object.values(S.npcs)) if (!n.transient && !n.dead && n.mood != null) moodAdd(n, CAL.domingo.humor);
    for (const p of Object.values(S.players)) if (T && WORLD.bld[tileAt(p.x, p.y)] === T.bi && typeof repAdd === 'function') { repAdd(p, 'fe', CAL.domingo.fe, 'missa de domingo'); tell(p, '⛪ Missa de domingo com a Catedral cheia: +Fé.'); } }
  if (calDomingo() && h === 12) for (const p of Object.values(S.players)) { const k = estOwner(p); if (Object.values(S.estate.r || {}).some(r => r.owner === k && r.biz && !r.biz.closed)) calFeTrabalho(p, 'manter o negócio aberto'); }
  /* torneio: Mestre da Liça na véspera e no dia; provas às 10h, 12h e 14h; prêmios às 16h */
  const vesp = c.ei === CAL.torneio.est && c.dow === CAL.torneio.dia - 1, hoje = calTorneioHoje(c); calLica((vesp && h >= 8) || (hoje && h < CAL.torneio.fim + 1));
  if (hoje) { const T = calTorRec(); const idx = CAL.torneio.provas.indexOf(h); if (idx >= 0 && !T.feito.includes(idx)) { T.feito.push(idx); calProva(['justa', 'luta', 'arco'][idx]); } if (h === CAL.torneio.fim && !T.feito.includes('fim')) calTorneioFim(); } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'calendario.tick', function (next, now) { const r = next(now); try { if (S.estate) calTick(now); } catch (e) { console.warn('calendário', e); } return r; }, 35400);
/* moradores: domingo de manhã vão à missa; no dia do torneio, assistem */
if (typeof residentTick === 'function' && typeof Nae !== 'undefined') Nae.gancho('residentTick', 'calendario.rotina', function (next, n, now, dt) { try { const h = calHora();
  if (!n.fight && !n.flee && !n.dragBy && !n.sleeping) { if (calDomingo() && h >= CAL.domingo.missa[0] && h < CAL.domingo.missa[1] && calVaiMissa(n, now, dt)) return; if (calTorneioHoje() && h >= 9.5 && h < CAL.torneio.fim + 0.5 && (n.id.length % 3) !== 0 && calAssiste(n, dt)) return; } } catch (e) { } return next(n, now, dt); }, 35400);
/* coletar no domingo pega mal */
if (typeof gather === 'function' && typeof Nae !== 'undefined') Nae.gancho('gather', 'calendario.domingo', function (next, p, m) { const r = next(p, m); try { if (S.estate && calDomingo()) calFeTrabalho(p, 'trabalhar na coleta'); } catch (e) { } return r; }, 35400);
/* conversas: Mestre da Feira e Mestre da Liça */
if (typeof npcAction === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('npcAction', 'calendario.npcs', function (next, p, m) { if (!m || !S.estate) return next(p, m);
  if (m.n === 'ev_feira' && ['braco', 'alvo', 'dados'].includes(m.a)) { calJogo(p, m.a); return; } if (m.n === 'ev_lica' && m.a === 'inscrever') { calInscreve(p); return; } return next(p, m); }, 35400);

// ---------------- CLIENTE ----------------
if (typeof NPC_DIALOG !== 'undefined') {
  NPC_DIALOG.ev_feira = { greet: 'Chegue, chegue! Sábado é dia de feira em Nae. Quer testar a sorte? Cada rodada custa ' + CAL.feira.aposta + ' de ouro.', opts: [['💪 Braço de ferro com o Brutamontes (ganha ' + CAL.feira.premio.braco + ')', { a: 'braco' }], ['🎯 Tiro ao alvo (ganha ' + CAL.feira.premio.alvo + ')', { a: 'alvo' }], ['🎲 Dados contra a banca (ganha ' + CAL.feira.premio.dados + ')', { a: 'dados' }]] };
  NPC_DIALOG.ev_lica = { greet: 'O torneio anual de Nae! Justa, combate corpo a corpo e tiro com arco. Os campeões das casas já confirmaram. E você, tem coragem?', opts: [['⚔ Inscrever-me no torneio (' + CAL.torneio.inscr + ' de ouro)', { a: 'inscrever' }]] }; }
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  if (!NPC_LOOKS.ev_feira) NPC_LOOKS.ev_feira = () => Object.assign(heroLook('archer', 'scout', '#a83a2a'), { armor: 'vest', body: tone('#a83a2a'), body2: tone('#e8c050'), head: 'none', hair: tone('#3a2416'), beard: tone('#3a2416'), weapon: null, quiver: false });
  if (!NPC_LOOKS.ev_lica) NPC_LOOKS.ev_lica = () => Object.assign(heroLook('knight', 'iron', '#e8c050'), { armor: 'plate', body: tone('#8a8c92'), body2: tone('#2a3a6a'), accent: tone('#e8c050'), head: 'none', hair: tone('#b8b6ae'), beard: tone('#b8b6ae'), cape: true, capeTone: tone('#2a3a6a'), weapon: 'sword' });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { ev_feira: 'archer', ev_lica: 'knight' }); }
