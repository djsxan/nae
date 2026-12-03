// ============================================================
//  SIMULAÇÃO DA CIDADE — etapa C (02/12): as terras das casas.
//  C1. As 8 fazendas dos arredores produzem trigo para o Celeiro da Coroa (js/celeiro.js): 5 são das casas nobres (uma de
//      cada) e 3 da Coroa. A casa ganha ouro com a colheita; a fazenda de casa de jogador paga ouro de verdade no banco.
//  C2. O rei dá as terras da Coroa: o rei NPC, de vez em quando, à casa de mais favor; o rei jogador, por um caso da audiência.
//  C3. A colheita é a principal renda da casa (o Solmire ganha menos no plano diário); casa sem colheita empobrece; cada
//      fazenda sustenta mais soldados na disputa.
//  C4. Incêndio: à noite, F na casa da fazenda; para de produzir por 1 estação (7 dias). Ser visto é crime grave (procurado ao
//      voltar à cidade). Casas NPC brigadas incendeiam as terras umas das outras; bandidos saqueiam fazenda sem guarda.
//  C5. Disputa pela força: casa NPC com relação abaixo de −50 e mais poder ataca uma fazenda da outra (5% ao dia, com notícia
//      na véspera). Batalha na fazenda, no modelo do cerco: soldados de verdade com jogador por perto (bata num soldado para
//      entrar do outro lado), luta calculada sem ninguém. Quem vence fica com a terra.
//  C6. Justiça do rei: quem perdeu pede; o rei devolve (a atacante perde favor) ou aceita (a vítima perde favor). O rei
//      jogador decide na audiência; sem resposta, a Mão decide e a legitimidade cai (como os outros casos).
// ============================================================
const TERRA = { prod: 4, est: { spring: 1, summer: 1.25, autumn: 1, winter: 0.4 }, ouroCasa: 1, semColheita: 1, powFaz: 0.25, queimaDias: 7, fogoMs: 5000, fogoH: [20, 5], fogoVisto: 12, vigiaVe: 0.4,
  saque: 0.05, guardaPow: 50, guardaCoroa: 300, guardaPH: 30, fogoNPC: 0.02, fogoRel: -30, disputaRel: -50, disputaChance: 0.05, disputaHora: 10, cooldown: 5,
  batR: 40, absMs: 30000, maxMs: 300000, per: 5, min: 4, max: 20, porFaz: 2, hp: 140, dmg: [10, 18], atkMs: 1300, see: 14, perdaPow: 1.5,
  doaDias: 7, doaChance: 0.25, doaFavor: 30, favorDevolve: 10, favorAceita: 5, procMs: 600000 };
const TERRA_NOMES = ['Fazenda dos Salgueiros', 'Fazenda do Moinho Velho', 'Fazenda das Três Cruzes', 'Fazenda do Corvo', 'Fazenda da Ribeira', 'Fazenda do Carvalho', 'Fazenda das Pedras Brancas', 'Fazenda do Vau'];
const TERRA_DONO0 = ['valcarne', 'crown', 'draemor', 'moranthe', 'crown', 'thornvale', 'solmire', 'crown'];
const terraPos = i => (typeof ARR !== 'undefined' && ARR.farms && ARR.farms[i]) || null;
const terraN = () => (typeof ARR !== 'undefined' && ARR.farms ? Math.min(8, ARR.farms.length) : 0);

// ---------------- SERVIDOR ----------------
function terraRec() { const E = S.estate; if (!E) return null; if (!E.terras) E.terras = { f: [], bat: null, pet: [], next: 0, day: 0, hr: -1, acus: [] };
  const T = E.terras; for (let i = 0; i < terraN(); i++) if (!T.f[i]) T.f[i] = { dono: TERRA_DONO0[i] || 'crown', ate: 0, saque: -1, hoje: 0, fogoT: 0 }; return T; }
function terraDonoN(d) { return d === 'crown' ? 'Coroa' : (HOUSE_BY[d] && HOUSE_BY[d].n) || d; }
function terraDe(d) { const T = terraRec(); return T ? T.f.map((f, i) => f.dono === d ? i : -1).filter(i => i >= 0) : []; }
const terraPH = d => typeof PH_BY !== 'undefined' && !!PH_BY[d];
function terraSt(d) { return d && d !== 'crown' && typeof hRec === 'function' ? hRec().st[d] : null; }
function terraProduz(i) { const T = terraRec(), f = T.f[i], d = estDay(); return !(f.ate > d) && f.saque !== d && !(T.bat && T.bat.on && T.bat.f === i); }
function terraGuardada(i) { const f = terraRec().f[i], st = terraSt(f.dono); if (f.dono === 'crown') return coroaTr() >= TERRA.guardaCoroa; if (terraPH(f.dono)) return !!(st && st.power >= TERRA.guardaPH); return !!(st && st.power >= TERRA.guardaPow); }
function terraSync(to) { const T = terraRec(); if (!T) return; const d = estDay(), msg = { t: 'terras', f: T.f.map((f, i) => ({ dono: f.dono, n: terraDonoN(f.dono), q: f.ate > d ? 1 : 0, fogoT: f.fogoT || 0, bat: T.bat && T.bat.on && T.bat.f === i ? 1 : 0 })) }; if (to) Net.toOne(to, msg); else Net.toAll(msg); }
function terraNews(t) { if (typeof hNews === 'function') hNews(t); if (typeof sys === 'function') sys('🌾 ' + t); }
/* toda hora do jogo: a colheita entra no celeiro */
function terraHora() { const T = terraRec(); if (!T) return; const k = TERRA.est[seasonNow().k] || 1;
  for (let i = 0; i < T.f.length; i++) { if (!terraProduz(i)) continue; const f = T.f[i]; f.frac = (f.frac || 0) + TERRA.prod / 24 * k; const q = Math.floor(f.frac); if (!q) continue; f.frac -= q; f.hoje += q; if (typeof celEntrega === 'function') celEntrega('wheat', q); } }
/* fim do dia: renda das terras, casas sem colheita, saques, incêndios das casas NPC, disputas, justiça e doações do rei NPC */
function terraDia() { const T = terraRec(); if (!T) return; const H = hRec(), d = estDay(), BK = typeof bankLoad === 'function' ? bankLoad() : null;
  const tem = {}; for (let i = 0; i < T.f.length; i++) { const f = T.f[i], st = terraSt(f.dono), frac = f.hoje / TERRA.prod;
    if (f.hoje > 0) tem[f.dono] = 1;
    if (st) { st.gold = clampH((st.gold || 0) + TERRA.ouroCasa * frac + (f.gfrac || 0), 0, 100); f.gfrac = st.gold % 1; st.gold = Math.floor(st.gold); }
    if (terraPH(f.dono) && BK && f.hoje > 0) { const h = PH_BY[f.dono], v = coroaPay(Math.round(f.hoje * GOODS.wheat.p * (CEL ? CEL.compra : 0.8))); if (v > 0) { const A = BK.acc[h.owner] || (BK.acc[h.owner] = { g: 0, loan: 0, due: 0, wk: estDay() }); A.g += v; const q = Object.values(S.players).find(o => estOwner(o) === h.owner); if (q) tell(q, '🌾 A ' + TERRA_NOMES[i] + ' colheu ' + f.hoje + ' de trigo: +' + v + ' de ouro no banco.'); } }
    f.hoje = 0; }
  for (const h of HOUSES) { const st = H.st[h.id]; if (!st) continue; const n = terraDe(h.id).length;
    if (n && !tem[h.id]) st.gold = clampH(st.gold - TERRA.semColheita, 0, 100); T.powf = T.powf || {}; T.powf[h.id] = (T.powf[h.id] || 0) + (n ? TERRA.powFaz * n : -TERRA.powFaz); const w = Math.trunc(T.powf[h.id]); if (w) { T.powf[h.id] -= w; st.power = clampH((st.power || 0) + w, 0, 100); } }
  /* bandidos saqueiam fazenda sem guarda */
  for (let i = 0; i < T.f.length; i++) if (!terraGuardada(i) && !(T.f[i].ate > d) && Math.random() < TERRA.saque) { T.f[i].saque = d + 1; terraNews('Bandidos dos acampamentos saquearam a ' + TERRA_NOMES[i] + ' (' + terraDonoN(T.f[i].dono) + '), que estava sem guarda. Um dia de colheita perdido.'); }
  /* casas NPC brigadas incendeiam as terras da rival */
  const npcH = HOUSES.filter(h => !terraPH(h.id) && H.st[h.id]);
  for (const a of npcH) for (const b of npcH) { if (a === b || ((H.st[a.id].rel || {})[b.id] || 0) > TERRA.fogoRel || Math.random() >= TERRA.fogoNPC) continue; const alvo = terraDe(b.id).filter(i => !(T.f[i].ate > d)); if (!alvo.length) continue;
    const i = alvo[Math.floor(Math.random() * alvo.length)]; terraQueima(i); hRel(a.id, b.id, -10); terraNews('A ' + TERRA_NOMES[i] + ', da ' + b.n + ', ardeu durante a noite. Muitos culpam a ' + a.n + '.'); }
  for (let i = 0; i < T.f.length; i++) if (T.f[i].queimado && !(T.f[i].ate > d)) { T.f[i].queimado = 0; terraTrigo(i, true); terraNews('A ' + TERRA_NOMES[i] + ' voltou a ter trigo no campo.'); }
  terraJustica(); terraDisputa(); terraDoacaoNPC(); terraSync(); estateSave(); }
function terraQueima(i) { const f = terraRec().f[i]; f.ate = estDay() + TERRA.queimaDias; f.fogoT = Date.now(); f.queimado = 1; terraTrigo(i, false); terraSync(); }
/* o trigo das duas faixas de lavoura (de 7 a 12 casas acima e abaixo do terreiro) some no incêndio e volta quando a fazenda volta a produzir */
function terraFaixas(i, fn) { const P = terraPos(i); if (!P) return; const [fx, fy] = P; for (const sy of [-1, 1]) for (let y = fy + sy * 7; Math.abs(y - fy) <= 12; y += sy) for (let x = fx - 7; x <= fx + 7; x++) if (inBounds(x, y)) fn(y * MAP_W + x, x, y); }
function terraTrigo(i, volta) { terraFaixas(i, (k, x, y) => { if (!volta && WORLD.obj[k] === O.WHEAT) setObj(k, O.NONE); else if (volta && WORLD.obj[k] === O.NONE && WORLD.ground[k] === T.DEAD && y % 2 === 0) setObj(k, O.WHEAT); }); }
/* C5: disputa pela força */
function terraDisputa() { const T = terraRec(), H = hRec(), d = estDay(); if (T.bat || d < (T.next || 0)) return;
  const U = typeof sucRec === 'function' ? sucRec() : {}, cands = [];
  for (const a of HOUSES) { if (terraPH(a.id) || !H.st[a.id] || U.king === 'h:' + a.id) continue;
    for (let i = 0; i < T.f.length; i++) { const dn = T.f[i].dono; if (dn === 'crown' || dn === a.id) continue; const sb = terraSt(dn); if (!sb) continue; const rel = (H.st[a.id].rel || {})[dn] ?? ((sb.rel || {})[a.id] || 0);
      if (rel < TERRA.disputaRel && H.st[a.id].power > sb.power) cands.push([a.id, dn, i]); } }
  if (!cands.length || Math.random() >= TERRA.disputaChance) return; const [a, dn, i] = cands[Math.floor(Math.random() * cands.length)];
  let dh = (TERRA.disputaHora - resHour() + 24) % 24; if (dh < 12) dh += 24; T.bat = { f: i, a, d: dn, dia: d + 1, at: gameNow() + dh * BIZ_HOUR_MS, on: 0, sides: {} };   /* o próximo 10h com pelo menos 12 horas de aviso */ terraNews('A ' + terraDonoN(a) + ' reúne homens para tomar a ' + TERRA_NOMES[i] + ' da ' + terraDonoN(dn) + ' amanhã às ' + TERRA.disputaHora + 'h. Quem quiser lutar, que vá à fazenda.'); }
function terraTropa(dn) { const st = terraSt(dn); return Math.max(TERRA.min, Math.min(TERRA.max, Math.round(((st && st.power) || 0) / TERRA.per) + TERRA.porFaz * terraDe(dn).length)); }
function terraBatStart() { const B = terraRec().bat; Object.assign(B, { on: 1, ra: terraTropa(B.a), rd: terraTropa(B.d), ra0: 0, rd0: 0, t0: now_(), abs: 1, lastAbs: now_(), sides: {} }); B.ra0 = B.ra; B.rd0 = B.rd;
  terraNews('⚔ Começou a batalha pela ' + TERRA_NOMES[B.f] + ': ' + B.ra + ' soldados da ' + terraDonoN(B.a) + ' contra ' + B.rd + ' da ' + terraDonoN(B.d) + '.'); terraSync(); }
const terraSold = side => Object.values(S.npcs).filter(n => n.tbat && n.side === side && !n.dead && !n.downed);
function terraSpawn(side, k) { const B = terraRec().bat, [fx, fy] = terraPos(B.f), dn = side === 'a' ? B.a : B.d, h = HOUSE_BY[dn] || {}, id = 'tb_' + side + '_' + (B.seq = (B.seq || 0) + 1);
  const ang = Math.atan2(CENTER - fy, CENTER - fx) + (side === 'a' ? 0 : Math.PI), r = side === 'a' ? 9 : 2.5, x = fx + 0.5 + Math.cos(ang) * r + ((k % 5) - 2) * 0.7, y = fy + 0.5 + Math.sin(ang) * r + Math.floor(k / 5) * 0.8;
  const n = { id, kind: 'hh_guard_' + dn, name: 'Soldado da ' + (h.n || terraDonoN(dn)), transient: true, tbat: 1, court: 'tbat', side, x, y, z: 0, fl: 0, fb: -1, hp: TERRA.hp, maxHp: TERRA.hp, downed: null, dead: false, dir: 0 };
  S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
function terraMaterialize() { const B = terraRec().bat; for (let k = 0; k < B.ra; k++) terraSpawn('a', k); for (let k = 0; k < B.rd; k++) terraSpawn('d', k); B.abs = 0; }
function terraDematerialize() { const B = terraRec().bat; B.ra = terraSold('a').length; B.rd = terraSold('d').length; for (const n of Object.values(S.npcs)) if (n.tbat && !n.dead) visGone(n); B.abs = 1; B.lastAbs = now_(); }
function terraHit(q, dmg) { if (!q || q.dead) return; q.hp -= dmg; near(q.x, q.y, { t: 'anim', w: 'n', id: q.id, a: 'hurt', ms: 300 }); if (q.hp <= 0) { q.hp = 0; q.dead = true; q.downed = null; } }
function terraSide(p) { const B = terraRec().bat; return B && B.on && B.sides ? B.sides[estOwner(p)] || null : null; }
function terraAI(now, dt) { const B = terraRec().bat, [fx, fy] = terraPos(B.f);
  for (const n of Object.values(S.npcs)) { if (!n.tbat || n.dead || n.downed) continue; let best = null, bd = TERRA.see;
    for (const q of Object.values(S.npcs)) { if (!q.tbat || q.dead || q.side === n.side) continue; const dd = dist(n.x, n.y, q.x, q.y); if (dd < bd) { bd = dd; best = { k: 'n', o: q }; } }
    for (const p of Object.values(S.players)) { const s = terraSide(p); if (!s || s === 'out' || s === n.side || p.downed) continue; const dd = dist(n.x, n.y, p.x, p.y); if (dd < bd) { bd = dd; best = { k: 'p', o: p }; } }
    if (!best) { const tx = n.side === 'a' ? fx + 0.5 : fx + 0.5 + ((n.id.length % 3) - 1), ty = fy + 1.5; if (dist(n.x, n.y, tx, ty) > 1) n.walk = !npcWalk(n, tx, ty, 1.8, dt); else n.walk = false; continue; }
    const o = best.o, dd = dist(n.x, n.y, o.x, o.y); if (dd > 1.3) { n.walk = !npcWalk(n, o.x, o.y, 2.2, dt); continue; } n.walk = false;
    if (now >= (n.nextAtk || 0)) { n.nextAtk = now + TERRA.atkMs; n.dir = dirFromVecS(o.x - n.x, o.y - n.y); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'atk_slashR', ms: 900, tx: o.x, ty: o.y }); const dmg = rint(TERRA.dmg[0], TERRA.dmg[1]);
      if (best.k === 'n') terraHit(o, dmg); else damagePlayer(o, dmg, { npc: 1, id: n.id, x: n.x, y: n.y, type: 'bandit' }); } } }
function terraAbstract(now) { const B = terraRec().bat; if (now - B.lastAbs < TERRA.absMs) return; B.lastAbs = now; const ka = Math.round(Math.random() * 0.3 * B.rd), kd = Math.round(Math.random() * 0.3 * B.ra); B.ra = Math.max(0, B.ra - ka); B.rd = Math.max(0, B.rd - kd); }
function terraBatEnd() { const B = terraRec().bat, T = terraRec(); if (!B || !B.on) return; if (!B.abs) { B.ra = terraSold('a').length; B.rd = terraSold('d').length; }
  for (const n of Object.values(S.npcs)) if (n.tbat && !n.dead) visGone(n);
  const win = B.ra > B.rd ? 'a' : 'd', ga = B.a, gd = B.d, i = B.f, sa = terraSt(ga), sd = terraSt(gd);
  if (sa) sa.power = clampH(Math.round(sa.power - (B.ra0 - B.ra) * TERRA.perdaPow), 0, 100); if (sd) sd.power = clampH(Math.round(sd.power - (B.rd0 - B.rd) * TERRA.perdaPow), 0, 100);
  if (HOUSE_BY[ga] && HOUSE_BY[gd] && hRec().st[ga] && hRec().st[gd]) hRel(ga, gd, -15);
  if (win === 'a') { T.f[i].dono = ga; T.pet.push({ f: i, ganhou: ga, perdeu: gd, dia: estDay() }); terraNews('A ' + terraDonoN(ga) + ' tomou a ' + TERRA_NOMES[i] + ' da ' + terraDonoN(gd) + ' pela força. A ' + terraDonoN(gd) + ' pede a justiça do rei.'); }
  else terraNews('A ' + terraDonoN(gd) + ' defendeu a ' + TERRA_NOMES[i] + ': os homens da ' + terraDonoN(ga) + ' recuaram.');
  for (const p of Object.values(S.players)) { const s = terraSide(p); if (s === win) tell(p, 'O seu lado venceu a batalha pela ' + TERRA_NOMES[i] + '.'); }
  T.bat = null; T.next = estDay() + TERRA.cooldown; terraSync(); estateSave(); }
function terraBatTick(now) { const T = terraRec(), B = T && T.bat; if (!B) return; if (!B.on) { if (gameNow() >= (B.at || 0)) terraBatStart(); return; }
  const dt = Math.min(0.4, (now - (S.tbT || now)) / 1000) || 0.2; S.tbT = now; const [fx, fy] = terraPos(B.f);
  for (const p of Object.values(S.players)) if (p.downed && terraSide(p) && terraSide(p) !== 'out') { B.sides[estOwner(p)] = 'out'; tell(p, 'Você caiu na batalha: fica fora dela até o fim.'); }
  const perto = Object.values(S.players).some(p => dist(p.x, p.y, fx, fy) < TERRA.batR);
  if (!perto) { if (!B.abs) terraDematerialize(); terraAbstract(now); } else { if (B.abs) terraMaterialize(); terraAI(now, dt); }
  const ra = B.abs ? B.ra : terraSold('a').length, rd = B.abs ? B.rd : terraSold('d').length; if (!ra || !rd || now - B.t0 > TERRA.maxMs) terraBatEnd(); }
/* C6: justiça das terras (rei NPC; o rei jogador decide na audiência) */
function terraDecide(P, devolve, quem) { const T = terraRec(), H = hRec(), sg = H.st[P.ganhou], sp = H.st[P.perdeu], kn = typeof sucKingName === 'function' ? sucKingName() : 'rei';
  if (devolve) { T.f[P.f].dono = P.perdeu; if (sg) sg.crown = clampH(sg.crown - TERRA.favorDevolve, -100, 100); terraNews('O ' + kn + ' mandou a ' + terraDonoN(P.ganhou) + ' devolver a ' + TERRA_NOMES[P.f] + ' à ' + terraDonoN(P.perdeu) + (quem ? ' (' + quem + ')' : '') + '.'); }
  else { if (sp) sp.crown = clampH(sp.crown - TERRA.favorAceita, -100, 100); terraNews('O ' + kn + ' deixou a ' + TERRA_NOMES[P.f] + ' com a ' + terraDonoN(P.ganhou) + (quem ? ' (' + quem + ')' : '') + '. A ' + terraDonoN(P.perdeu) + ' saiu de mãos vazias.'); }
  P.done = 1; terraSync(); }
function terraJustica() { const T = terraRec(); T.pet = T.pet.filter(P => !P.done && estDay() - P.dia < 14); if (typeof rkHouse === 'function' && rkHouse()) return;   /* rei jogador: vai para a audiência */
  const H = hRec(); for (const P of T.pet) { if (estDay() <= P.dia) continue; const cg = (H.st[P.ganhou] || {}).crown || 0, cp = (H.st[P.perdeu] || {}).crown || 0, pr = Math.max(0.15, Math.min(0.85, 0.5 + (cp - cg) / 100)); terraDecide(P, Math.random() < pr); } T.pet = T.pet.filter(P => !P.done); }
/* C2: o rei NPC dá terras da Coroa à casa de mais favor */
function terraDoacaoNPC() { const T = terraRec(), d = estDay(); if (typeof rkHouse === 'function' && rkHouse()) return; if (d % TERRA.doaDias || Math.random() >= TERRA.doaChance) return; const cr = terraDe('crown'); if (!cr.length) return;
  const H = hRec(), U = typeof sucRec === 'function' ? sucRec() : {}, best = HOUSES.filter(h => H.st[h.id] && U.king !== 'h:' + h.id && H.st[h.id].crown >= TERRA.doaFavor).sort((a, b) => H.st[b.id].crown - H.st[a.id].crown)[0]; if (!best) return;
  const i = cr[0]; T.f[i].dono = best.id; terraNews('O ' + (typeof sucKingName === 'function' ? sucKingName() : 'rei') + ' deu a ' + TERRA_NOMES[i] + ', terra da Coroa, à ' + best.n + ' pela lealdade.'); terraSync(); }
/* audiência do rei jogador: as petições de terra e a doação das terras da Coroa */
if (typeof rkMakeCases === 'function' && typeof Nae !== 'undefined') Nae.gancho('rkMakeCases', 'terras.casos', function (next) { const L = next(), T = terraRec(); if (!T) return L; const add = [];
  for (const P of T.pet) if (!P.done) add.push({ k: 'terra', pi: T.pet.indexOf(P), who: HOUSE_BY[P.perdeu] ? HOUSE_BY[P.perdeu].lord : terraDonoN(P.perdeu), t: 'A ' + terraDonoN(P.perdeu) + ' pede justiça: a ' + terraDonoN(P.ganhou) + ' tomou a ' + TERRA_NOMES[P.f] + ' pela força.', o: [['Devolver a terra (a ' + terraDonoN(P.ganhou) + ' perde favor)'], ['Aceitar: fica com a ' + terraDonoN(P.ganhou) + ' (a ' + terraDonoN(P.perdeu) + ' perde favor)']], def: 1 });
  const cr = terraDe('crown'); if (cr.length) { const kh = rkHouse(), cand = HOUSES.filter(h => hRec().st[h.id] && (!kh || h.id !== kh.id)).slice(0, 6); add.push({ k: 'doar', fi: cr[0], who: 'O mordomo das terras da Coroa', t: 'A ' + TERRA_NOMES[cr[0]] + ' é terra da Coroa. Majestade, deseja dá-la a alguma casa?', o: [['Manter com a Coroa']].concat(cand.map(h => ['Dar à ' + h.n, 0, h.id])), def: 0 }); }
  return add.concat(L).slice(0, RK.cases + add.length).map((c, i) => Object.assign(c, { i, done: null })); }, 35200);
if (typeof rkResolve === 'function' && typeof Nae !== 'undefined') Nae.gancho('rkResolve', 'terras.resolve', function (next, c, o, byHand) { if (!c || (c.k !== 'terra' && c.k !== 'doar')) return next(c, o, byHand); const opt = c.o[o]; if (!opt || c.done != null) return 'Esse caso já foi decidido.'; const T = terraRec();
  if (c.k === 'terra') { const P = T.pet[c.pi]; if (P && !P.done) terraDecide(P, o === 0, byHand ? 'decidido pela Mão' : ''); }
  else if (o > 0 && opt[2] && T.f[c.fi] && T.f[c.fi].dono === 'crown') { T.f[c.fi].dono = opt[2]; terraNews('O ' + sucKingName() + ' deu a ' + TERRA_NOMES[c.fi] + ', terra da Coroa, à ' + terraDonoN(opt[2]) + '.'); terraSync(); }
  c.done = o; c.hand = byHand ? 1 : 0; estateSave(); return null; }, 35200);
/* C4: o jogador incendeia a plantação à noite */
function terraPerto(p, i) { const P = terraPos(i); return !!(P && !(p.fl || 0) && dist(p.x, p.y, P[0] + 0.5, P[1] + 0.5) < 6); }
function terraNoite() { const h = resHour(); return h >= TERRA.fogoH[0] || h < TERRA.fogoH[1]; }
function terraMsg(p, m) { const T = terraRec(), i = m.f | 0; if (!T || !T.f[i] || p.downed || !terraPerto(p, i)) return; const f = T.f[i], d = estDay();
  if (m.a === 'info') { const st = terraSt(f.dono), est = f.ate > d ? 'queimada: volta a produzir em ' + (f.ate - d) + ' dia(s)' : f.saque === d ? 'saqueada hoje por bandidos' : T.bat && T.bat.f === i ? (T.bat.on ? 'em batalha!' : 'ameaçada: a ' + terraDonoN(T.bat.a) + ' ataca amanhã às ' + TERRA.disputaHora + 'h') : 'produzindo trigo para o Celeiro da Coroa';
    Net.toOne(p.id, { t: 'terrainfo', f: i, nome: TERRA_NOMES[i], dono: terraDonoN(f.dono), est, guard: terraGuardada(i) ? 1 : 0, noite: terraNoite() ? 1 : 0, prod: Math.round(TERRA.prod * (TERRA.est[seasonNow().k] || 1) * 10) / 10, est2: seasonNow().n, pode: f.ate > d ? 0 : 1 }); return; }
  if (m.a === 'fogo') { if (!terraNoite()) { tell(p, 'De dia, com os lavradores no campo? Só à noite.'); return; } if (f.ate > d) { tell(p, 'Essa plantação já está queimada.'); return; } if (p.terraFogo) return;
    p.terraFogo = i; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'reap', ms: TERRA.fogoMs }); tell(p, 'Você acende a tocha e começa a pôr fogo no trigo...');
    setTimeout(() => { p.terraFogo = null; if (!S.players[p.id] || p.downed || !terraPerto(p, i)) { tell(p, 'O fogo não pegou: você saiu de perto.'); return; } if (f.ate > estDay()) return;
      terraQueima(i); let viu = null; for (const n of Object.values(S.npcs)) { if (n.dead || n.downed || n.sleeping || dist(n.x, n.y, p.x, p.y) > TERRA.fogoVisto) continue; if (typeof sightClear === 'function' && !sightClear(n.x, n.y, p.x, p.y)) continue; viu = n.name.split(',')[0]; break; }
      if (!viu) for (const q of Object.values(S.players)) if (q !== p && dist(q.x, q.y, p.x, p.y) <= TERRA.fogoVisto) { viu = q.name; break; } if (!viu && terraGuardada(i) && Math.random() < TERRA.vigiaVe) viu = 'o vigia da fazenda';
      const dn = terraDonoN(f.dono);
      if (viu) { if (typeof secCrime === 'function') secCrime(p, 'arson', 'incêndio de fazenda', 360000); p.arsonUntil = now_() + TERRA.procMs; if (HOUSE_BY[f.dono] && typeof hFavor === 'function' && hRec().st[f.dono]) hFavor(p, f.dono, -30, 'você queimou as terras deles');
        T.acus.push({ quem: p.name, k: estOwner(p), crime: 'arson', f: i, dia: estDay(), viu }); if (T.acus.length > 30) T.acus.shift(); terraNews(p.name + ' foi visto (' + viu + ') incendiando a ' + TERRA_NOMES[i] + ' da ' + dn + '! Ele será procurado ao entrar na cidade.'); }
      else terraNews('A ' + TERRA_NOMES[i] + ' da ' + dn + ' ardeu durante a noite. Ninguém viu quem foi.');
      tell(p, '🔥 A plantação arde. Ela fica ' + TERRA.queimaDias + ' dias sem produzir.'); estateSave(); }, TERRA.fogoMs); } }
function terraTick(now) { if (!S.estate || !terraN()) return; const T = terraRec(); const h = Math.floor(resHour()); if (T.hr !== h) { T.hr = h; terraHora(); }
  if (T.day !== estDay()) { const first = !T.day; T.day = estDay(); if (!first) terraDia(); else { for (let i = 0; i < T.f.length; i++) if (T.f[i].ate > estDay()) terraTrigo(i, false); terraSync(); } }
  if (now - (S.tbT0 || 0) >= 200) { S.tbT0 = now; terraBatTick(now); }
  for (const p of Object.values(S.players)) if (p.arsonUntil > now && inSafe(p.x, p.y) && !(p.wanted > now)) { p.wanted = now + 300000; Net.toAll({ t: 'wanted', id: p.id, ms: 300000 }); tell(p, 'Você foi reconhecido: o incêndio da fazenda ainda está na boca do povo. PROCURADO!'); p.arsonUntil = 0; } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'terras.tick', function (next, now) { const r = next(now); try { terraTick(now); } catch (e) { console.warn('terras', e); } return r; }, 35200);
/* bater num soldado da batalha: o primeiro golpe escolhe o lado; não é crime */
if (typeof npcDamage === 'function' && typeof Nae !== 'undefined') Nae.gancho('npcDamage', 'terras.soldados', function (next, n, dmg, p) { if (!n || !n.tbat) return next(n, dmg, p); if (n.dead || !p) return; const B = terraRec().bat; if (!B || !B.on) return; const k = estOwner(p);
  if (!B.sides[k]) { B.sides[k] = n.side === 'a' ? 'd' : 'a'; tell(p, 'Você entrou na batalha do lado da ' + terraDonoN(B.sides[k] === 'a' ? B.a : B.d) + '.'); }
  if (B.sides[k] === 'out' || B.sides[k] === n.side) return; terraHit(n, dmg); }, 35200);
/* aba Casas: quantas terras cada casa tem */
if (typeof housePublic === 'function' && typeof Nae !== 'undefined') Nae.gancho('housePublic', 'terras.casas', function (next, p) { const r = next(p); try { if (r && r.l && S.estate) { for (const h of r.l) h.terras = terraDe(h.id).length; r.terrasCoroa = terraDe('crown').length; } } catch (e) { } return r; }, 35200);
if (typeof empWelcome === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('empWelcome', 'terras.entrada', function (next, to) { const r = next(to); try { if (S.estate) terraSync(to); } catch (e) { } return r; }, 35200);

// ---------------- CLIENTE ----------------
function terraNear() { const me = G.me; if (!me || (me.fl || 0) || !G.terras) return -1; for (let i = 0; i < terraN(); i++) { const P = terraPos(i); if (P && Math.hypot(me.x - P[0] - 0.5, me.y - P[1] - 0.5) < 3.2) return i; } return -1; }
function terraPanel(m) { let d = document.getElementById('terrap'); if (d) d.remove(); d = document.createElement('div'); d.id = 'terrap'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,92vw);z-index:40;padding:14px';
  d.innerHTML = '<b>🌾 ' + m.nome + '</b><div class="gp-note" style="margin:6px 0">Dona: <b>' + m.dono + '</b> · ' + m.est + '</div><div style="font-size:13px;margin-bottom:8px">Produz ' + String(m.prod).replace('.', ',') + ' de trigo por dia (' + m.est2 + ') para o Celeiro da Coroa. ' + (m.guard ? 'Tem vigia.' : 'Está sem guarda.') + '</div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap">' + (m.pode ? '<button data-fogo ' + (m.noite ? '' : 'disabled title="Só à noite"') + '>🔥 Incendiar a plantação' + (m.noite ? '' : ' (só à noite)') + '</button>' : '') + '<button data-x>Fechar</button></div>';
  document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.remove(); const b = d.querySelector('[data-fogo]'); if (b) b.onclick = () => { if (b.dataset.sure) { Net.send({ t: 'terra', a: 'fogo', f: m.f }); d.remove(); } else { b.dataset.sure = 1; b.textContent = '🔥 Tem certeza? Ser visto é crime grave'; } }; }
/* plantação queimada: manchas escuras no campo e brasas nos primeiros minutos */
function drawTerras(ctx, P, now, vw, vh) { if (!G.terras) return; const t = Date.now();
  G.terras.forEach((f, i) => { if (!f.q) return; const F = terraPos(i); if (!F) return; const fx = F[0] + 0.5, fy = F[1] + 0.5, [cx, cy] = P(fx, fy); if (cx < -500 || cx > vw + 500 || cy < -400 || cy > vh + 400) return;
    let s = i * 7919 + 13; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280, idade = t - (f.fogoT || 0), fresco = idade < 240000, brasa = idade < 900000;
    ctx.save();
    const faixa = (y0, y1) => { const q = [P(fx - 7.5, y0), P(fx + 7.5, y0), P(fx + 7.5, y1), P(fx - 7.5, y1)]; ctx.beginPath(); q.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = 'rgba(24,17,12,0.55)'; ctx.fill(); };
    faixa(fy + 6.5, fy + 12.5); faixa(fy - 12.5, fy - 6.5);   /* as duas faixas de lavoura queimadas */
    for (let k = 0; k < 90; k++) { const dx = (rnd() - 0.5) * 14.5, dy = (6.8 + rnd() * 5.6) * (k % 2 ? 1 : -1); const [x, y] = P(fx + dx, fy + dy), R = 6 + rnd() * 10;
      ctx.fillStyle = 'rgba(' + (10 + rnd() * 14 | 0) + ',' + (8 + rnd() * 8 | 0) + ',6,' + (0.4 + rnd() * 0.3) + ')'; ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(8,6,4,0.85)'; ctx.lineWidth = 1.2; for (let j = 0; j < 4; j++) { const sx = x + (rnd() - 0.5) * R * 1.4, sy = y + (rnd() - 0.5) * R * 0.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (rnd() - 0.5) * 2.5, sy - 3 - rnd() * 5); ctx.stroke(); }   /* restolho carbonizado */
      if (brasa && rnd() < (fresco ? 0.55 : 0.18)) { const a = 0.5 + 0.5 * Math.sin(now / 110 + k * 1.7); ctx.fillStyle = 'rgba(255,' + (80 + 90 * a | 0) + ',20,' + ((fresco ? 0.45 : 0.25) + 0.4 * a) + ')'; ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * R, y + (rnd() - 0.5) * R * 0.4, 1 + a * 1.6, 0, 7); ctx.fill();
        if (fresco && rnd() < 0.5) { ctx.fillStyle = 'rgba(255,' + (120 + 80 * a | 0) + ',40,' + (0.3 + 0.35 * a) + ')'; ctx.beginPath(); ctx.ellipse(x, y - 4 - a * 5, 2.5 + a * 2, 4 + a * 6, 0, 0, 7); ctx.fill(); } } }   /* brasas (e chamas nos primeiros minutos) */
    if (brasa) for (let k = 0; k < 9; k++) { const ph = ((now / 5200 + k / 9) % 1), [x, y] = P(fx + (((k * 37) % 13) - 6), fy + (k % 2 ? 9 : -9) + (((k * 53) % 5) - 2)); ctx.fillStyle = 'rgba(70,64,60,' + (0.22 * (1 - ph) * (fresco ? 1.4 : 0.8)) + ')'; ctx.beginPath(); ctx.arc(x + ph * 10, y - 8 - ph * 60, 8 + ph * 22, 0, 7); ctx.fill(); }   /* fumaça subindo */
    ctx.restore(); }); }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'terras.progEvent', function (next, m, now) {
  if (m.t === 'terras') { G.terras = m.f; return true; }
  if (m.t === 'terrainfo') { terraPanel(m); return true; }
  return next(m, now); }, 35200);
