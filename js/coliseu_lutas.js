/* ============================================================
   COLISEU — ETAPA 5, PARTE 1: GLADIADOR CONTRA GLADIADOR. Um plantel de gladiadores (os seis estilos romanos, com nome e
   degrau: Novato, Gladiador, Veterano, Campeão, Primus Palus) fica salvo no mundo (S.estate.col). Nos dias de jogos há três
   lutas, as mais fortes por último: o arauto anuncia, os dois entram pelos portões, saúdam o camarote e lutam com os golpes da
   sua arma (o escudo bloqueia, a rede do retiário prende). Golpe bonito ganha o favor da torcida. Quem cai pede clemência; a
   torcida grita "Missio!" ou "Iugula!" e quem preside (o rei, ou a Mão do Rei se ele estiver doente) decide com o polegar,
   pesando a torcida. Poupado, sai ferido (volta no próximo dia de jogos); condenado, o vencedor executa e os servos levam o
   corpo pela Porta dos Mortos. O vencedor sai pela Porta Triunfal e sobe de degrau com as vitórias; quem morre dá lugar a um
   novato no plantel.
   ============================================================ */
const COLG = { lutas: 3, graus: ['Novato', 'Gladiador', 'Veterano', 'Campeão', 'Primus Palus'], sobe: [2, 4, 7, 11], plantel: 12, intervalo: 6000, entra: 9000, maxLuta: 45000,
  estilos: {
    mu: { n: 'Múrmilo', arma: 'gladio', esc: 5, pc: { cabeca: 'pc_gl_murmilo', tronco: 'pc_gl_balteus', pernas: 'pc_gl_faixas', pes: 'pc_gl_ocrea', maos: 'pc_gl_manica' }, golpes: ['atk_slashR', 'atk_stab', 'atk_slashL'], vel: 1.35, bloq: 0.3 },
    tr: { n: 'Trácio', arma: 'sica', esc: 30, pc: { cabeca: 'pc_gl_grifo', tronco: 'pc_gl_balteus', pernas: 'pc_gl_faixas', pes: 'pc_gl_ocreas', maos: 'pc_gl_manica' }, golpes: ['atk_slashL', 'atk_slashR', 'atk_slashL'], vel: 1.1, bloq: 0.18 },
    re: { n: 'Retiário', arma: 'tridente', esc: 0, pc: { tronco: 'pc_gl_balteus', pernas: 'pc_gl_faixas', pes: 'pc_gl_tornoz', maos: 'pc_gl_galerus' }, golpes: ['atk_stab', 'atk_stab', 'atk_over'], vel: 1.2, bloq: 0.05, rede: 0.14 },
    se: { n: 'Secutor', arma: 'gladio', esc: 5, pc: { cabeca: 'pc_gl_secutor', tronco: 'pc_gl_balteus', pernas: 'pc_gl_faixas', pes: 'pc_gl_ocrea', maos: 'pc_gl_manica' }, golpes: ['atk_stab', 'atk_slashR', 'atk_stab'], vel: 1.45, bloq: 0.32 },
    ho: { n: 'Hoplômaco', arma: 'gladio', esc: 30, pc: { cabeca: 'pc_gl_hoplo', tronco: 'pc_gl_balteus', pernas: 'pc_gl_calcas', pes: 'pc_gl_ocreas', maos: 'pc_gl_manica' }, golpes: ['atk_stab', 'atk_slashR', 'atk_over'], vel: 1.25, bloq: 0.2 },
    pr: { n: 'Provocador', arma: 'gladio', esc: 5, pc: { cabeca: 'pc_gl_provoc', tronco: 'pc_gl_cardio', pernas: 'pc_gl_faixas', pes: 'pc_gl_ocrea', maos: 'pc_gl_manica' }, golpes: ['atk_slashR', 'atk_stab', 'atk_over'], vel: 1.3, bloq: 0.28 } },
  nomes: ['Flamma', 'Spiculus', 'Priscus', 'Verus', 'Carpophorus', 'Hermes', 'Tetraites', 'Celadus', 'Crescens', 'Marcus Attilius', 'Aurelius', 'Brutus', 'Torvo de Nae', 'Garra do Vale', 'Corvo Cinzento', 'Bram Quebra-Ossos', 'Ulric, o Manso', 'Dario do Porto', 'Tiberio Sal', 'Vesta Ferro', 'Ilsa do Norte', 'Kael Duas-Mãos'],
  gritosV: ['Missio!', 'Missio! Missio!', 'Poupa!', 'Lutou bem!'], gritosM: ['Iugula!', 'Mata!', 'Sangue!', 'Acaba com ele!'] };
/* ---------------- SERVIDOR ---------------- */
function colRec() { const E = S.estate; if (!E) return null; const R = E.col || (E.col = { glad: [], seq: 0, mortos: 0, hist: [] }); return R; }
function colGladNovo(R, grau) { const ks = Object.keys(COLG.estilos), usados = new Set(R.glad.filter(g => g.vivo).map(g => g.nome)), livre = COLG.nomes.filter(n => !usados.has(n)), nome = livre.length ? livre[Math.floor(Math.random() * livre.length)] : 'Recruta ' + (R.seq + 1);
  const g = { gid: ++R.seq, nome, est: ks[Math.floor(Math.random() * ks.length)], grau: grau || 0, vit: grau ? COLG.sobe[grau - 1] || 0 : 0, der: 0, vivo: true, ferido: 0, fama: 0 }; R.glad.push(g); return g; }
function colPlantel() { const R = colRec(); if (!R) return null; if (!R.glad.length) for (const gr of [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4]) colGladNovo(R, gr);
  while (R.glad.filter(g => g.vivo && !g.dono).length < COLG.plantel) colGladNovo(R, 0);   /* os gladiadores dos jogadores não contam no plantel da casa */ if (R.glad.length > 60) R.glad = R.glad.filter(g => g.vivo).concat(R.glad.filter(g => !g.vivo).slice(-20)); return R; }
function colCentro() { const L = colLote(); return [L.x0 - 0.5 + COL3.cx, L.y0 - 0.5 + COL3.cz]; }
function colPreside() { const k = S.npcs.k_king; if (k && k.colAt && k.colAt.fase === 'sentado') return k; const h = S.npcs.k_hand; if (h && h.colAt && h.colAt.fase === 'sentado') return h; return null; }
/* escolhe os dois da próxima luta: graus vizinhos, os mais fortes no fim do programa */
function colEscolhe(n) { const R = colPlantel(), ok = R.glad.filter(g => g.vivo && !g.dono && !(g.ferido > 0)), alvo = n === COLG.lutas - 1 ? 4 : n === 0 ? 0 : 2; while (ok.length < 2 && R.glad.filter(g => g.vivo && !g.dono).length < 40) ok.push(colGladNovo(R, 0));   /* v1.413.1: no fim de um domingo cheio (bigas, dupla, montada, batalha) podiam não sobrar dois inteiros e a luta principal não acontecia; a casa chama novatos */ if (ok.length < 2) return null;
  ok.sort((a, b) => Math.abs(a.grau - alvo) - Math.abs(b.grau - alvo) || Math.random() - 0.5); const a = ok[0], b = ok.slice(1).find(g => Math.abs(g.grau - a.grau) <= 1 && g.est !== a.est) || ok[1]; return [a, b]; }
function colGladNpc(g, lado) { const [cx, cz] = colCentro(), x = cx + lado * (COL3.arena[0] - 0.7), y = cz, id = 'glad_' + g.gid, E = COLG.estilos[g.est], mx = 240 + g.grau * 70;
  const n = { id, kind: 'gl_' + g.est, name: g.nome + ', ' + E.n.toLowerCase() + ' (' + COLG.graus[g.grau] + ')' + (g.casa && typeof HOUSE_BY !== 'undefined' && HOUSE_BY[g.casa] ? ', campeão da ' + HOUSE_BY[g.casa].n : g.dono && g.donoNome ? ', de ' + g.donoNome : ''), transient: true, x, y, z: 0, fl: 0, fb: -1, hp: mx, maxHp: mx, downed: null, dead: false, dir: lado > 0 ? 6 : 2, colAt: { fase: 'arena' }, colGlad: { gid: g.gid, lado, fav: 0, prox: 0, preso: 0 } };
  S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); return n; }
function colAnuncia(txt) { const [cx, cz] = colCentro(); near(cx, cz, { t: 'colAnun', txt }, 45); const text = 'Arena: ' + txt; if (typeof S !== 'undefined') { (S.events = S.events || []).push([Date.now(), text]); if (S.events.length > 80) S.events.shift();
  for (const p of Object.values(S.players || {})) if (p && Math.hypot(p.x - cx, p.y - cz) <= COL_OUVE) Net.toOne(p.id, { t: 'chat', name: '', text }); } }   /* v1.416: a narração só chega ao chat de quem está em Nae ou perto do Coliseu, não na Baía */
const COL_OUVE = 230;
function colLutaComeca(now, n) { const par = colEscolhe(n); if (!par) return false; const [ga, gb] = par, a = colGladNpc(ga, 1), b = colGladNpc(gb, -1);
  S.colLuta = { n, A: a, B: b, a: a.id, b: b.id, ga: ga.gid, gb: gb.gid, fase: 'entra', t: now + COLG.entra, t0: now };
  colAnuncia(ga.nome + ' (' + COLG.estilos[ga.est].n + ', ' + COLG.graus[ga.grau] + ', ' + ga.vit + ' vitórias) contra ' + gb.nome + ' (' + COLG.estilos[gb.est].n + ', ' + COLG.graus[gb.grau] + ', ' + gb.vit + ' vitórias)!'); return true; }
const colAnim = (n, a, ms, extra) => near(n.x, n.y, Object.assign({ t: 'anim', w: 'n', id: n.id, a, ms }, extra || {}), 45);
function colPasso(n, tx, ty, v, dt) { const d = Math.hypot(tx - n.x, ty - n.y); if (d < 0.05) { n.walk = false; return true; } const s = Math.min(d, v * dt); n.x += (tx - n.x) / d * s; n.y += (ty - n.y) / d * s; n.dir = dirFromVecS(tx - n.x, ty - n.y); n.walk = true; return d <= v * dt; }
function colLutaTick(now, dt) { const Lu = S.colLuta; if (!Lu) return; const a = Lu.A, b = Lu.B, R = colRec(), N = id => id === a.id ? a : b; const [cx, cz] = colCentro();   /* os lutadores ficam guardados na luta: o morto pode sair da lista de NPCs antes do fim */
  if (Lu.fase === 'entra') { colPasso(a, cx + 1.6, cz, 2.2, dt); colPasso(b, cx - 1.6, cz, 2.2, dt);   /* v1.405: arena maior, andam mais depressa e têm 9 s para chegar ao centro */ if (now >= Lu.t) { const P = colPreside(); for (const q of [a, b]) { q.walk = false; colAnim(q, 'salute', 1600, P ? { tx: P.x, ty: P.y } : { tx: cx, ty: cz - 10 }); } Lu.fase = 'saudacao'; Lu.t = now + 1800; } return; }
  if (Lu.fase === 'saudacao') { if (now >= Lu.t) { Lu.fase = 'luta'; Lu.t0l = now; colAnuncia('Que comece a luta!'); } return; }
  if (Lu.fase === 'luta') { for (const [q, o] of [[a, b], [b, a]]) colLutador(q, o, now, dt, cx, cz);
    const caiu = [a, b].find(q => q.hp <= q.maxHp * 0.12) || (now - Lu.t0l > COLG.maxLuta ? (a.hp / a.maxHp < b.hp / b.maxHp ? a : b) : null);
    if (caiu) { const ven = caiu === a ? b : a; Lu.perdedor = caiu.id; Lu.vencedor = ven.id; caiu.walk = false; ven.walk = false; caiu.kneel = 1; caiu.colGlad.preso = 0; colAnim(caiu, 'mercy', 4000, { txt: 'Missio...' }); colAnim(ven, 'salute', 1500, { tx: cx, ty: cz - 10 });
      const fa = caiu.colGlad.fav, fv = ven.colGlad.fav, dur = (now - Lu.t0l) / 1000, gp = R.glad.find(g => g.gid === caiu.colGlad.gid);
      Lu.tend = Math.max(0.08, Math.min(0.92, 0.18 + (fa / Math.max(1, fa + fv)) * 0.6 + (dur > 25 ? 0.12 : 0) + (gp && gp.grau >= 3 ? 0.1 : 0)));
      Lu.fase = 'missio'; Lu.t = now + 5000; colAnuncia(caiu.name.split(',')[0] + ' caiu e pede clemência!'); }
    return; }
  if (Lu.fase === 'missio') { if (Math.random() < 0.25) colGritos(Lu.tend); if (now < Lu.t) return;
    const P = colPreside(), capricho = P && P.id === 'k_king' ? 0.5 + (Math.random() - 0.5) * 0.6 : 0.5, prob = P ? 0.7 * Lu.tend + 0.3 * capricho : Lu.tend, poupa = Math.random() < prob, caiu = N(Lu.perdedor);
    Lu.poupa = poupa; const quem = P ? (P.id === 'k_king' ? 'O rei' : 'A Mão do Rei') : 'O povo';
    if (P) { colAnim(P, poupa ? 'polegar_cima' : 'polegar_baixo', 2400); sfx(P.x, P.y, poupa ? '👍' : '👎', poupa ? '#9ad070' : '#e06050', 200, true); }
    colAnuncia(poupa ? quem + ' ergue o polegar: ' + caiu.name.split(',')[0] + ' vive!' : quem + ' vira o polegar: ' + caiu.name.split(',')[0] + ' vai morrer.');
    Lu.fase = 'decide'; Lu.t = now + 2600; return; }
  if (Lu.fase === 'decide') { if (now < Lu.t) return; const caiu = N(Lu.perdedor), ven = N(Lu.vencedor), gv = R.glad.find(g => g.gid === ven.colGlad.gid), gp = R.glad.find(g => g.gid === caiu.colGlad.gid);
    if (gv) { gv.vit++; gv.fama += 10 + gp.grau * 5 + Math.round(ven.colGlad.fav); while (gv.grau < 4 && gv.vit >= COLG.sobe[gv.grau]) { gv.grau++; colAnuncia(gv.nome + ' agora é ' + COLG.graus[gv.grau] + '!'); } }
    if (gp) gp.der++;
    if (Lu.poupa) { if (gp) gp.ferido = 1; caiu.kneel = 0; Lu.fase = 'sai'; Lu.t = now + 6000; }
    else { colAnim(ven, 'execute', 900, { tx: caiu.x, ty: caiu.y }); Lu.fase = 'execucao'; Lu.t = now + 900; }
    R.hist.push({ dia: typeof calDia === 'function' ? calDia().cd : 0, v: gv && gv.nome, p: gp && gp.nome, poupa: !!Lu.poupa }); if (R.hist.length > 40) R.hist.shift(); if (typeof estateSave === 'function') estateSave(); return; }
  if (Lu.fase === 'execucao') { if (now < Lu.t) return; const caiu = N(Lu.perdedor), gp = R.glad.find(g => g.gid === caiu.colGlad.gid); caiu.dead = true; caiu.hp = 0; caiu.kneel = 0; if (gp) { gp.vivo = false; R.mortos++; }
    near(caiu.x, caiu.y, { t: 'blood', x: caiu.x, y: caiu.y, n: 14 }, 45); colGritos(0); Lu.fase = 'sai'; Lu.t = now + 6000; return; }
  if (Lu.fase === 'sai') { const caiu = N(Lu.perdedor), ven = N(Lu.vencedor); colPasso(ven, cx + (COL3.arena[0] - 0.4), cz, 2.4, dt); if (!caiu.dead) colPasso(caiu, cx - (COL3.arena[0] - 0.4), cz, 1.6, dt);
    if (now < Lu.t) return; if (caiu.dead) colAnuncia('Os servos levam ' + caiu.name.split(',')[0] + ' pela Porta dos Mortos.');
    for (const q of [caiu, ven]) if (q && S.npcs[q.id] === q) { if (typeof visGone === 'function') visGone(q); else delete S.npcs[q.id]; }
    S.colLuta = null; S.colEv && (S.colEv.lutas = (S.colEv.lutas || 0) + 1, S.colEv.proxLuta = now + COLG.intervalo); }
}
function colGritos(tend) { const E = S.colEv; if (!E) return; const sent = E.ids.map(id => S.npcs[id]).filter(n => n && n.colAt && n.colAt.fase === 'sentado'), L = [];
  for (let i = 0; i < Math.min(14, sent.length); i++) { const n = sent[Math.floor(Math.random() * sent.length)], v = Math.random() < tend; L.push([n.id, 'shout', 1500, (v ? COLG.gritosV : COLG.gritosM)[Math.floor(Math.random() * 4)]]); }
  const [cx, cz] = colCentro(); if (L.length) near(cx, cz, { t: 'colTor', l: L }, 45); }
/* um lutador: chega perto, rodeia, golpeia; o golpe acerta ou é bloqueado depois da preparação */
function colLutador(q, o, now, dt, cx, cz) { const C = q.colGlad, E = COLG.estilos[q.kind.slice(3)], R = colRec(), g = R.glad.find(x => x.gid === C.gid), go = R.glad.find(x => x.gid === o.colGlad.gid);
  if (C.golpe && now >= C.golpe.t) { const G0 = C.golpe; C.golpe = null; const Eo = COLG.estilos[o.kind.slice(3)], dist = Math.hypot(o.x - q.x, o.y - q.y);
    if (dist < 1.9) { if (Math.random() < Eo.bloq * (o.colGlad.preso > now ? 0.2 : 1)) { sfx(o.x, o.y, 'bloqueio', '#d0d0c0', 0); C.fav += 0.3; }
      else { const forte = Math.random() < 0.12, dano = Math.round((14 + g.grau * 4 + Math.random() * 12 - (go ? go.grau : 0) * 1.5) * (forte ? 1.8 : 1)); o.hp = Math.max(1, o.hp - dano); colAnim(o, 'hurt', 450); sfx(o.x, o.y, String(dano), forte ? '#ffd040' : '#ff7a6a', 0, forte); if (forte) { C.fav += 3; colAnuncia(q.name.split(',')[0] + ': que golpe!'); } C.fav += dano / 14;
        if (Math.random() < 0.3) near(o.x, o.y, { t: 'blood', x: o.x, y: o.y, n: forte ? 8 : 3 }, 45);
        if (E.rede && G0.rede) { o.colGlad.preso = now + 1800; sfx(o.x, o.y, 'Rede!', '#c0e0ff', 0, true); C.fav += 1.5; } } } }
  if (C.preso > now) { q.walk = false; return; }
  const d = Math.hypot(o.x - q.x, o.y - q.y); let tx = o.x, ty = o.y;
  if (d > 1.25) { colPasso(q, tx, ty, 1.7, dt); }
  else { q.walk = false; q.dir = dirFromVecS(o.x - q.x, o.y - q.y); if (Math.random() < 0.012) { const ang = Math.atan2(q.y - o.y, q.x - o.x) + (Math.random() < 0.5 ? 0.9 : -0.9); colPasso(q, o.x + Math.cos(ang) * 1.3, o.y + Math.sin(ang) * 1.3, 2.2, 0.35); }
    if (!C.golpe && now >= C.prox) { const a = E.golpes[Math.floor(Math.random() * E.golpes.length)], rede = !!E.rede && Math.random() < E.rede; colAnim(q, rede ? 'atk_over' : a, 520, { tx: o.x, ty: o.y }); C.golpe = { t: now + 380, rede }; C.prox = now + E.vel * 1000 * (0.75 + Math.random() * 0.5) - g.grau * 60; } }
  const dx = q.x - cx, dz = q.y - cz; if ((dx / 8.2) ** 2 + (dz / 6.2) ** 2 > 1) { const k = 1 / Math.sqrt((dx / 8.2) ** 2 + (dz / 6.2) ** 2); q.x = cx + dx * k; q.y = cz + dz * k; }   /* não sai da areia */
}
function colLutasTick(now, dt) { const E = S.colEv; if (!E || !colFaseJogos()) return; colPlantel(); if (S.colLuta) { colLutaTick(now, dt); return; }
  if ((E.lutas || 0) >= COLG.lutas) return; if (now < (E.proxLuta || 0)) return; const ok = colLutaComeca(now, E.lutas || 0); if (!ok) E.lutas = COLG.lutas; }
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.lutas', function (next, now, dt) { try { if (COLI.bi != null && S.colEv) colLutasTick(now, dt || 0.1); } catch (e) { console.warn('coliseu lutas', e && e.stack); } return next(now, dt); }, 46040);
/* os jogos não acabam no meio de uma luta; no começo dos jogos, quem estava ferido já se recuperou */
if (typeof colJogosAgora === 'function') Nae.gancho('colJogosAgora', 'coliseu.lutas', function (next) { return next() || !!(S.colLuta && S.colEv); }, 46040);
if (typeof colComeca === 'function') Nae.gancho('colComeca', 'coliseu.lutas', function (next, now) { const R = colPlantel(); if (R) for (const g of R.glad) g.ferido = 0; const r = next(now); if (S.colEv) { S.colEv.lutas = 0; S.colEv.proxLuta = 0; } return r; }, 46040);
/* ---------------- CLIENTE ---------------- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof pcaCode === 'function') for (const [k, E] of Object.entries(COLG.estilos)) {
  NPC_LOOKS['gl_' + k] = () => Object.assign(heroLook('knight', 'iron~p' + pcaCode(E.pc) + (E.esc ? '~e' + E.esc : ''), '#8a2a1a'), { weapon: (typeof WEAPONS !== 'undefined' && WEAPONS[E.arma] && WEAPONS[E.arma].model) || E.arma, cape: false });
  if (typeof NPC_CLS !== 'undefined') NPC_CLS['gl_' + k] = 'knight'; if (typeof ARMED_NPC !== 'undefined') ARMED_NPC.add('gl_' + k); }
if (typeof ACTS !== 'undefined') { ACTS.polegar_cima = [[0, {}], [0.25, { aB: [2.1, 0.15, 0.25], tw: 0.15, ht: -0.05 }], [0.85, { aB: [2.25, 0.15, 0.2], tw: 0.15, ht: -0.05 }], [1, {}]];   /* braço erguido para a frente: vive */
  ACTS.polegar_baixo = [[0, {}], [0.25, { aB: [1.4, 0.1, 0.05], tw: 0.15, tl: 0.05 }], [0.55, { aB: [0.95, 0.1, 0.05], tw: 0.15, tl: 0.08 }], [0.85, { aB: [1.0, 0.1, 0.05], tw: 0.15, tl: 0.08 }], [1, {}]];   /* braço estendido que desce: morre */
  if (typeof ACT_MS !== 'undefined') { ACT_MS.polegar_cima = 2400; ACT_MS.polegar_baixo = 2400; } }
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.arauto', function (next, m) { if (m && m.t === 'colAnun') { if (typeof showToast === 'function') showToast('🏟️ ' + m.txt); return; } return next(m); }, 46040);
/* ============================================================
   ETAPA 5, PARTE 2: APOSTAS. Antes de cada luta as apostas ficam abertas 15 s (os gladiadores esperam nos portões). A cotação sai
   do degrau e das vitórias de cada um (o favorito paga pouco, o azarão paga muito; a casa fica com 10%). Quem está no Coliseu vê
   o painel (10, 25, 50 ou 100 de ouro, uma aposta por luta) e, durante a luta, o placar com a vida dos dois e quanto se apostou
   em cada um. Quem acerta recebe na hora em que o vencedor é conhecido.
   ============================================================ */
const COLA = { aberta: 15000, valores: [10, 25, 50, 100], casa: 0.9, raio: 42 };
function colForca(g) { const E = COLG.estilos[g.est] || {}; return g.grau + Math.min(3, g.vit * 0.08) + (E.bloq || 0); }
function colCotas(ga, gb) { const pA = 1 / (1 + Math.exp(-(colForca(ga) - colForca(gb)) * 0.9)), m = p => Math.max(1.1, Math.round(COLA.casa / p * 10) / 10); return { pA, ma: m(pA), mb: m(1 - pA) }; }
function colApSend(Lu, fim) { const [cx, cz] = colCentro(), A = Lu.A, B = Lu.B, R = colRec(), ga = R.glad.find(g => g.gid === Lu.ga), gb = R.glad.find(g => g.gid === Lu.gb), hp = e => Math.max(0, Math.round((e.hp - e.maxHp * 0.12) / (e.maxHp * 0.88) * 100));
  const desc = g => COLG.estilos[g.est].n + ' · ' + COLG.graus[g.grau] + ' · ' + g.vit + 'V ' + g.der + 'D', sa = Lu.bets.filter(x => x.side === 'a').reduce((s, x) => s + x.v, 0), sb = Lu.bets.filter(x => x.side === 'b').reduce((s, x) => s + x.v, 0);
  near(cx, cz, { t: 'colAp', id: Lu.t0, st: fim ? 'fim' : Lu.fase === 'apostas' ? 'apostas' : 'luta', a: A.name.split(',')[0], b: B.name.split(',')[0], da: Lu.da || (ga ? desc(ga) : ''), db: Lu.db || (gb ? desc(gb) : ''), ma: Lu.cot.ma, mb: Lu.cot.mb, ha: hp(A), hb: hp(B), sa, sb, left: Lu.fase === 'apostas' ? Math.max(0, Math.ceil((Lu.t - now_()) / 1000)) : 0, ven: fim ? (Lu.vencedor === A.id ? 'a' : 'b') : null, poupa: fim ? !!Lu.poupa : null, ft: fim && Lu.fimTxt ? Lu.fimTxt : undefined }, 45); }
function colApPaga(Lu) { const side = Lu.vencedor === Lu.A.id ? 'a' : 'b', mult = side === 'a' ? Lu.cot.ma : Lu.cot.mb, nome = (side === 'a' ? Lu.A : Lu.B).name.split(',')[0];
  for (const x of Lu.bets) { const p = S.players[x.who]; if (!p) continue; if (x.side === side) { const g = Math.floor(x.v * mult); p.gold = (p.gold || 0) + g; sendStat(p); tell(p, 'Aposta certa em ' + nome + ': você recebe ' + g + ' de ouro.'); } else tell(p, 'Aposta perdida: ' + nome + ' venceu.'); } }
/* a janela de apostas entra antes da entrada dos lutadores */
Nae.gancho('colLutaComeca', 'coliseu.apostas', function (next, now, n) { const r = next(now, n); const Lu = S.colLuta; if (r && Lu) { const R = colRec(), ga = R.glad.find(g => g.gid === Lu.ga), gb = R.glad.find(g => g.gid === Lu.gb); Lu.cot = colCotas(ga, gb); Lu.bets = []; Lu.fase = 'apostas'; Lu.t = now + COLA.aberta; Lu.apT = 0;
  colAnuncia('Apostas abertas por 15 segundos: ' + Lu.A.name.split(',')[0] + ' paga ×' + Lu.cot.ma + ', ' + Lu.B.name.split(',')[0] + ' paga ×' + Lu.cot.mb + '.'); colApSend(Lu); } return r; }, 46050);
Nae.gancho('colLutaTick', 'coliseu.apostas', function (next, now, dt) { const Lu = S.colLuta; if (Lu && Lu.cot) {
    if (Lu.fase === 'apostas') { if (now - Lu.apT > 1000) { Lu.apT = now; colApSend(Lu); } if (now >= Lu.t) { Lu.fase = 'entra'; Lu.t = now + COLG.entra; colAnuncia('Apostas fechadas!'); colApSend(Lu); } return; }
    const antes = Lu.fase; next(now, dt); const L2 = S.colLuta; if (!L2) { colApSend(Lu, true); return; } if (antes === 'missio' && L2.fase === 'decide') { colApPaga(L2); colApSend(L2, true); } else if (L2.fase === 'luta' && now - L2.apT > 700) { L2.apT = now; colApSend(L2); } return; }
  return next(now, dt); }, 46050);
if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'coliseu.apostas', function (next, from, m) { if (!m || m.t !== 'colAposta') return next(from, m); const p = S.players && S.players[from], Lu = S.colLuta; if (!p) return;
  const [cx, cz] = colCentro(); if (!Lu || !Lu.cot || Lu.fase !== 'apostas') { tell(p, 'As apostas desta luta já fecharam.'); return; } if (Math.hypot(p.x - cx, p.y - cz) > COLA.raio) { tell(p, 'Aposta-se dentro do Coliseu.'); return; }
  const v = m.v | 0, side = m.side === 'b' ? 'b' : 'a'; if (!COLA.valores.includes(v)) return; if (Lu.bets.some(x => x.who === p.id)) { tell(p, 'Você já apostou nesta luta.'); return; } if ((p.gold || 0) < v) { tell(p, 'Ouro insuficiente.'); return; }
  p.gold -= v; sendStat(p); Lu.bets.push({ who: p.id, side, v }); tell(p, 'Aposta de ' + v + ' em ' + (side === 'a' ? Lu.A : Lu.B).name.split(',')[0] + ' (paga ×' + (side === 'a' ? Lu.cot.ma : Lu.cot.mb) + ').'); colApSend(Lu); }, 46050);
/* cliente: o placar e o painel de aposta */
function colHud(m) { let h = document.getElementById('colhud'); if (!document.getElementById('colhudcss')) { const st = document.createElement('style'); st.id = 'colhudcss'; st.textContent = '#colhud{position:fixed;top:122px;left:50%;transform:translateX(-50%);z-index:30;background:rgba(20,14,10,.88);border:1px solid rgba(201,162,74,.5);border-radius:8px;padding:8px 14px;color:#f1e6c8;font:500 14px "Alegreya Sans",sans-serif;min-width:420px}#colhud .du-t{font:700 12px "Alegreya Sans SC",sans-serif;letter-spacing:.1em;color:#e8c060}#colhud .du-row{display:flex;align-items:center;gap:8px;margin:4px 0}#colhud .du-row b{min-width:90px}#colhud .du-bar{flex:1;height:8px;background:rgba(255,255,255,.12);border-radius:4px;overflow:hidden}#colhud .du-bar i{display:block;height:100%}#colhud .du-vs{color:#c8402c;font-weight:700}#colhud .du-s{font-size:12px;color:#c9b99a}'; document.head.appendChild(st); }
  if (!h) { h = document.createElement('div'); h.id = 'colhud'; document.body.appendChild(h); } clearTimeout(G.colHudT);
  const bar = (v, c) => '<div class="du-bar"><i style="width:' + v + '%;background:' + c + '"></i></div>', tit = m.st === 'apostas' ? 'ARENA · apostas abertas · ' + m.left + ' s' : m.st === 'fim' ? (m.ft || 'ARENA · venceu ' + (m.ven === 'a' ? m.a : m.b) + (m.poupa ? ' · o vencido foi poupado' : ' · o vencido morreu')) : 'ARENA · luta';
  h.innerHTML = '<div class="du-t">' + tit + '</div><div class="du-row"><b>' + m.a + '</b>' + bar(m.ha, '#d8a040') + '<span class="du-vs">×</span>' + bar(m.hb, '#5a9ad8') + '<b>' + m.b + '</b></div><div class="du-s">' + m.da + ' (paga ×' + m.ma + ')  ·  ' + m.db + ' (paga ×' + m.mb + ')</div><div class="du-s">Apostas: ' + m.sa + ' em ' + m.a + ', ' + m.sb + ' em ' + m.b + '</div>';
  const bp = document.getElementById('colbet');
  if (m.st === 'apostas' && G.colBetDone !== m.id && !bp) { const d = document.createElement('div'); d.id = 'colbet'; d.className = 'gpanel lift-panel'; d.style.top = '62%';
    d.innerHTML = '<div class="gp-head"><span>Apostar na luta</span><button class="gp-x" data-x>✕</button></div><div class="lift-list">' + ['a', 'b'].map(sd => COLA.valores.map(v => '<button class="lift-btn" data-s="' + sd + '" data-v="' + v + '"><span class="lift-n">' + v + '</span><span>' + v + ' em ' + m[sd] + ' · paga ' + Math.floor(v * m['m' + sd]) + '</span></button>').join('')).join('') + '</div>';
    document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => { d.remove(); G.colBetDone = m.id; }; d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { Net.send({ t: 'colAposta', side: b.dataset.s, v: +b.dataset.v }); d.remove(); G.colBetDone = m.id; }); }
  if (m.st !== 'apostas' && bp) bp.remove();
  if (m.st === 'fim') G.colHudT = setTimeout(() => { const x = document.getElementById('colhud'); if (x) x.remove(); }, 7000); }
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.placar', function (next, m) { if (m && m.t === 'colAp') { try { colHud(m); } catch (e) { console.warn('placar da arena', e); } return; } return next(m); }, 46050);
