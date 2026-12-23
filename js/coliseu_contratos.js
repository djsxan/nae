/* ============================================================
   COLISEU — ETAPA 5, PARTE 3: VOCÊ CONTRA OS GLADIADORES. O lanista (Marcus Vettius, na entrada leste do Coliseu) vende
   contratos nos dias de jogos, um por degrau: Novato, Gladiador, Veterano, Campeão e Primus Palus. Vencer um degrau libera o
   seguinte. Quem assina luta na próxima vez da arena (a plateia aposta também). Vitória: prêmio em ouro e fama; derrotar o
   gladiador ainda leva ao polegar de quem preside (poupar ou matar o vencido). Derrota: o jogador NUNCA morre na arena — vai à
   enfermaria (porta oeste) com 30% de vida; com o polegar para baixo perde fama e sai "em desonra" (decisão aprovada pelo dono
   em 23/12). Sair da areia no meio da luta é abandono (derrota sem polegar).
   ============================================================ */
const COLC = { entrada: [20, 50, 120, 250, 500], premio: [60, 150, 350, 700, 1600], fama: [10, 20, 35, 60, 120], desonra: 20, fila: 4, perto: 5 };
const COL_LANISTA = (() => { if (typeof CENTER === 'undefined' || typeof CASTLE === 'undefined' || typeof colEntradas !== 'function') return null; const [x, y] = colEntradas()[3]; return { id: 'col_lan', name: 'Marcus Vettius, o lanista', kind: 'lanista', x: Math.round(x * 10) / 10, y: Math.round((y + 1.6) * 10) / 10 }; })();
if (COL_LANISTA && typeof NPCS !== 'undefined' && !NPCS.some(q => q.id === 'col_lan')) { NPCS.push(COL_LANISTA); if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function') G.npcs.col_lan = mkEnt({ ...COL_LANISTA, isNpc: true, visible: true, dir: 2 }); }
/* ---------------- SERVIDOR ---------------- */
function colFicha(p) { const R = colRec(); if (!R) return null; R.pl = R.pl || {}; const k = typeof estOwner === 'function' ? estOwner(p) : p.name; const F = R.pl[k] || (R.pl[k] = { nome: p.name, vit: 0, der: 0, fama: 0, grau: 0, desonra: 0 }); F.nome = p.name; return F; }
function colEnfermaria() { const [x, y] = colEntradas()[1]; return [x, y + 1.2]; }
function colLanistaFala(p, txt) { const n = S.npcs.col_lan; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt, ms: 1 }); Net.toOne(p.id, { t: 'npc', n: 'col_lan', text: txt }); }
function colContrato(p, g) { const n = S.npcs.col_lan, F = colFicha(p); if (!n || !F || dist(p.x, p.y, n.x, n.y) > COLC.perto) return; g = Math.max(0, Math.min(4, g | 0));
  if (!S.colEv) { colLanistaFala(p, 'Contratos só nos dias de jogos: sexta e domingo, a partir das 13h. Volte lá, e traga coragem.'); return; }
  if (g > F.grau) { colLanistaFala(p, 'Calma. Você ainda não venceu um ' + COLG.graus[F.grau] + '. Comece por aí.'); return; }
  S.colFila = S.colFila || []; if (S.colFila.some(c => c.pid === p.id || c.qid === p.id) || (S.colLuta && S.colLuta.tipo === 'pl' && S.colLuta.A === p)) { colLanistaFala(p, 'Você já tem contrato. Fique na arena e espere o arauto.'); return; }
  if (S.colFila.length >= COLC.fila) { colLanistaFala(p, 'A fila de hoje está cheia. Tente no próximo dia de jogos.'); return; }
  if ((p.gold || 0) < COLC.entrada[g]) { colLanistaFala(p, 'A inscrição custa ' + COLC.entrada[g] + ' de ouro.'); return; }
  p.gold -= COLC.entrada[g]; sendStat(p); S.colFila.push({ pid: p.id, g, pago: COLC.entrada[g] }); colLanistaFala(p, 'Contrato assinado: ' + COLG.graus[g] + '. Prêmio de ' + COLC.premio[g] * (typeof colMult === 'function' ? colMult() : 1) + ' de ouro se vencer. Fique no Coliseu: o arauto chama você.'); }
function colFichaFala(p) { const F = colFicha(p); if (!F) return; colLanistaFala(p, F.nome + ': ' + F.vit + ' vitórias, ' + F.der + ' derrotas, fama ' + F.fama + '. Pode lutar até ' + COLG.graus[F.grau] + (F.desonra ? '. Desonras: ' + F.desonra : '') + (F.rudis ? '. Dono do Rudis!' : '') + '.'); }
if (typeof npcAction === 'function') Nae.gancho('npcAction', 'coliseu.lanista', function (next, p, m) { if (!m || m.n !== 'col_lan') return next(p, m); if (m.a === 'colCt') colContrato(p, m.g); else if (m.a === 'colFicha') colFichaFala(p); else return next(p, m); }, 46060);
/* a luta de um jogador começa no lugar da próxima luta do programa, se ele ainda estiver no Coliseu */
function colLutaPlComeca(now) { const [cx, cz] = colCentro(); while (S.colFila && S.colFila.length) { const c = S.colFila.shift(); if (c.tipo && typeof colLutaOutra === 'function') { if (colLutaOutra(now, c)) return true; continue; } const p = S.players[c.pid];   /* jogador x jogador e caçada: js/coliseu_arena.js */ if (!p || p.downed || Math.hypot(p.x - cx, p.y - cz) > COL3.a + 10) { if (p) { p.gold = (p.gold || 0) + c.pago; sendStat(p); tell(p, 'Você não estava no Coliseu quando o arauto chamou. A inscrição foi devolvida.'); } continue; }
    const R = colPlantel(), ok = R.glad.filter(g => g.vivo && !g.dono && !(g.ferido > 0)); if (!ok.length) return false; ok.sort((a, b) => Math.abs(a.grau - c.g) - Math.abs(b.grau - c.g) || Math.random() - 0.5); const gb = ok[0], B = colGladNpc(gb, -1), F = colFicha(p);
    S.colLuta = { tipo: 'pl', g: c.g, A: p, B, a: p.id, b: B.id, ga: -1, gb: gb.gid, fase: 'apostas', t: now + COLA.aberta, t0: now, apT: 0, favA: 0, bets: [], da: 'Jogador · ' + F.vit + 'V ' + F.der + 'D · fama ' + F.fama };
    S.colLuta.cot = colCotas({ est: 'mu', grau: Math.min(4, F.grau + 0.3), vit: F.vit }, gb);
    colAnuncia(p.name + ', desafiante (' + COLG.graus[c.g] + '), contra ' + gb.nome + ' (' + COLG.estilos[gb.est].n + ', ' + COLG.graus[gb.grau] + ')! Apostas abertas: ' + p.name + ' paga ×' + S.colLuta.cot.ma + ', ' + gb.nome + ' paga ×' + S.colLuta.cot.mb + '.'); colApSend(S.colLuta); return true; }
  return false; }
Nae.gancho('colLutasTick', 'coliseu.contratos', function (next, now, dt) { const E = S.colEv; if (E && !S.colLuta && colFaseJogos() && now >= (E.proxLuta || 0) && S.colFila && S.colFila.length) { colPlantel(); if (colLutaPlComeca(now)) return; } return next(now, dt); }, 46060);
/* os jogos esperam a fila de contratos; no fim, quem não lutou recebe a inscrição de volta */
Nae.gancho('colJogosAgora', 'coliseu.contratos', function (next) { const r = next(); if (r) return r; return !!(S.colEv && S.colFila && S.colFila.length && typeof calHora === 'function' && calHora() < COLP.fecha + 1); }, 46060);
Nae.gancho('colTermina', 'coliseu.contratos', function (next, now) { for (const c of S.colFila || []) for (const id of [c.pid, c.qid]) { const p = id && S.players[id]; if (p) { p.gold = (p.gold || 0) + c.pago; sendStat(p); tell(p, 'Os jogos acabaram antes da sua vez. A inscrição foi devolvida.'); } } S.colFila = []; return next(now); }, 46060);
/* a luta do jogador (as apostas e o placar vêm da parte 2) */
Nae.gancho('colLutaTick', 'coliseu.contratos', function (next, now, dt) { const Lu = S.colLuta; if (!Lu || Lu.tipo !== 'pl') return next(now, dt); const p = Lu.A, n = Lu.B, R = colRec(), [cx, cz] = colCentro(), F = colFicha(p), gb = R.glad.find(g => g.gid === Lu.gb);
  const fimPl = (perdeu, motivo) => { Lu.perdedor = perdeu ? p.id : n.id; Lu.vencedor = perdeu ? n.id : p.id; Lu.motivo = motivo; n.walk = false; };
  if (!S.players[p.id]) { if (!Lu.perdedor) { fimPl(true, 'saiu'); Lu.fase = 'sai'; Lu.t = now + 3000; } }
  if (Lu.fase === 'entra') { if (!Lu.dentro) { Lu.dentro = 1; Object.assign(p, { x: cx + (COL3.arena[0] - 0.7), y: cz, z: 0, fl: 0, fb: -1, sit: null, colLuta: Lu.t0 }); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); tell(p, 'Entre na areia! Saúde o camarote e lute.'); }
    colPasso(n, cx - 1.6, cz, 1.6, dt); if (now >= Lu.t) { const P = colPreside(); colAnim(n, 'salute', 1600, P ? { tx: P.x, ty: P.y } : { tx: cx, ty: cz - 10 }); Lu.fase = 'saudacao'; Lu.t = now + 1800; } return; }
  if (Lu.fase === 'saudacao') { if (now >= Lu.t) { Lu.fase = 'luta'; Lu.t0l = now; colAnuncia('Que comece a luta!'); } return; }
  if (Lu.fase === 'luta') { const [X, Z] = colLocal(p.x, p.y); if (colDL(X, Z) < colGeo().dF - 0.4) { fimPl(true, 'fugiu'); colAnuncia(p.name + ' fugiu da areia! A arena vaia.'); colGritos(0); F.der++; F.fama = Math.max(0, F.fama - 5); Lu.fase = 'sai'; Lu.t = now + 4000; return; }
    colLutadorPl(n, p, now, dt, cx, cz);
    if (n.hp <= n.maxHp * 0.12) { fimPl(false); n.kneel = 1; colAnim(n, 'mercy', 4000, { txt: 'Missio...' }); colAnuncia(n.name.split(',')[0] + ' caiu e pede clemência!'); }
    else if (Lu.plCaiu || p.hp <= p.maxHp * KNEEL_HP + 0.5) { fimPl(true); colAnuncia(p.name + ' caiu e pede clemência!'); }
    else if (now - Lu.t0l > COLG.maxLuta * 1.5) { fimPl(p.hp / p.maxHp < n.hp / n.maxHp, 'tempo'); colAnuncia('Fim do tempo! O juiz da arena dá a luta a ' + (Lu.vencedor === p.id ? p.name : n.name.split(',')[0]) + '.'); }
    if (Lu.perdedor) { const fv = Lu.vencedor === p.id ? Lu.favA : n.colGlad.fav, fp = Lu.vencedor === p.id ? n.colGlad.fav : Lu.favA; Lu.tend = Math.max(0.08, Math.min(0.92, 0.2 + fp / Math.max(1, fv + fp) * 0.6 + (now - Lu.t0l > 25000 ? 0.12 : 0))); Lu.fase = 'missio'; Lu.t = now + 5000; }
    return; }
  if (Lu.fase === 'missio') { if (Math.random() < 0.25) colGritos(Lu.tend); if (now < Lu.t) return; const P = colPreside(), prob = P ? 0.7 * Lu.tend + 0.3 * (0.5 + (Math.random() - 0.5) * 0.6) : Lu.tend; Lu.poupa = Math.random() < prob;
    const quem = P ? (P.id === 'k_king' ? 'O rei' : 'A Mão do Rei') : 'O povo', vencido = Lu.perdedor === p.id ? p.name : n.name.split(',')[0]; if (P) { colAnim(P, Lu.poupa ? 'polegar_cima' : 'polegar_baixo', 2400); sfx(P.x, P.y, Lu.poupa ? '👍' : '👎', Lu.poupa ? '#9ad070' : '#e06050', 200, true); }
    colAnuncia(Lu.poupa ? quem + ' ergue o polegar: ' + vencido + ' vive!' : Lu.perdedor === p.id ? quem + ' vira o polegar... mas a lei de Nae não deixa matar um cidadão na arena: ' + p.name + ' sai em desonra.' : quem + ' vira o polegar: ' + vencido + ' vai morrer.');
    Lu.fase = 'decide'; Lu.t = now + 2600; return; }
  if (Lu.fase === 'decide') { if (now < Lu.t) return; const venceu = Lu.vencedor === p.id;
    if (venceu) { const pr = COLC.premio[Lu.g] * (typeof colMult === 'function' ? colMult() : 1); p.gold = (p.gold || 0) + pr; F.vit++; F.fama += COLC.fama[Lu.g] + Math.round(Lu.favA); if (Lu.g === F.grau && F.grau < 4) { F.grau++; tell(p, 'O lanista libera o próximo degrau: ' + COLG.graus[F.grau] + '.'); } sendStat(p); tell(p, 'Vitória! Prêmio de ' + pr + ' de ouro e ' + COLC.fama[Lu.g] + ' de fama.'); if (gb) { gb.der++; } if (typeof colVenceuPrimus === 'function' && Lu.g === 4) colVenceuPrimus(p);
      if (!Lu.poupa) { anim('p', p, 'execute', n.x, n.y); Lu.fase = 'execucao'; Lu.t = now + 900; } else { if (gb) gb.ferido = 1; n.kneel = 0; Lu.fase = 'sai'; Lu.t = now + 6000; } }
    else { F.der++; if (!Lu.poupa) { F.fama = Math.max(0, F.fama - COLC.desonra); F.desonra++; } if (gb) { gb.vit++; gb.fama += 5; } const [ex, ey] = colEnfermaria(); Object.assign(p, { x: ex, y: ey, z: 0, fl: 0, fb: -1, colLuta: null }); p.hp = Math.max(p.hp, Math.round(p.maxHp * 0.3)); if (p.downed && typeof revivePlayer === 'function') revivePlayer(p, 0.3, 'os médicos da arena'); else { Net.toOne(p.id, { t: 'tp', x: ex, y: ey, z: 0, fl: 0, fb: -1 }); sendStat(p); } tell(p, 'Os médicos da arena levam você à enfermaria.' + (Lu.poupa ? '' : ' A arena não esquece: -' + COLC.desonra + ' de fama.')); Lu.fase = 'sai'; Lu.t = now + 5000; }
    R.hist.push({ dia: typeof calDia === 'function' ? calDia().cd : 0, v: venceu ? p.name : gb && gb.nome, p: venceu ? gb && gb.nome : p.name, poupa: !!Lu.poupa, jogador: 1 }); if (R.hist.length > 40) R.hist.shift(); if (typeof estateSave === 'function') estateSave(); return; }
  if (Lu.fase === 'execucao') { if (now < Lu.t) return; n.dead = true; n.hp = 0; n.kneel = 0; if (gb) { gb.vivo = false; R.mortos++; } near(n.x, n.y, { t: 'blood', x: n.x, y: n.y, n: 14 }, 45); Lu.fase = 'sai'; Lu.t = now + 6000; return; }
  if (Lu.fase === 'sai') { if (!n.dead && Lu.perdedor === n.id) colPasso(n, cx - (COL3.arena[0] - 0.4), cz, 1.2, dt); else if (!n.dead) colPasso(n, cx - (COL3.arena[0] - 0.4), cz, 2.2, dt); if (now < Lu.t) return;
    if (n.dead) colAnuncia('Os servos levam ' + n.name.split(',')[0] + ' pela Porta dos Mortos.'); if (S.npcs[n.id] === n) { if (typeof visGone === 'function') visGone(n); else delete S.npcs[n.id]; } p.colLuta = null;
    S.colLuta = null; if (S.colEv) S.colEv.proxLuta = now + COLG.intervalo; }
}, 46045);
/* o gladiador contra um jogador: chega perto, rodeia e golpeia; o dano passa pela defesa e pela armadura do jogador */
function colLutadorPl(q, p, now, dt, cx, cz) { const C = q.colGlad, E = COLG.estilos[q.kind.slice(3)], g = colRec().glad.find(x => x.gid === C.gid) || { grau: 0 };
  if (C.golpe && now >= C.golpe.t) { const G0 = C.golpe; C.golpe = null; if (Math.hypot(p.x - q.x, p.y - q.y) < 1.9) { const forte = Math.random() < 0.1, dano = Math.round((10 + g.grau * 5 + Math.random() * 10) * (forte ? 1.6 : 1)); damagePlayer(p, dano, { x: q.x, y: q.y, name: q.name.split(',')[0], id: q.id, npc: 1 }, 0, Math.random() < 0.2 ? 'head' : 'torso'); C.fav += dano / 14 + (forte ? 2 : 0); if (E.rede && G0.rede) { p.redeUntil = now + 1500; sfx(p.x, p.y, 'Rede!', '#c0e0ff', 0, true); } } }
  if (C.preso > now) { q.walk = false; return; }
  const d = Math.hypot(p.x - q.x, p.y - q.y); if (d > 1.25) colPasso(q, p.x, p.y, 1.8, dt);
  else { q.walk = false; q.dir = dirFromVecS(p.x - q.x, p.y - q.y); if (!C.golpe && now >= C.prox) { const a = E.golpes[Math.floor(Math.random() * E.golpes.length)], rede = !!E.rede && Math.random() < E.rede; colAnim(q, rede ? 'atk_over' : a, 520, { tx: p.x, ty: p.y }); C.golpe = { t: now + 420, rede }; C.prox = now + E.vel * 1000 * (0.8 + Math.random() * 0.5) - g.grau * 50; } }
  const dx = q.x - cx, dz = q.y - cz; if ((dx / 8.2) ** 2 + (dz / 6.2) ** 2 > 1) { const k = 1 / Math.sqrt((dx / 8.2) ** 2 + (dz / 6.2) ** 2); q.x = cx + dx * k; q.y = cz + dz * k; } }
/* golpe do jogador no gladiador: sem crime nem testemunha; ninguém de fora bate num gladiador */
if (typeof npcDamage === 'function') Nae.gancho('npcDamage', 'coliseu.gladiador', function (next, n, dmg, p) { if (!n || !n.colGlad) return next(n, dmg, p); const Lu = S.colLuta; if (!Lu || Lu.tipo !== 'pl' || Lu.fase !== 'luta' || !p || p !== Lu.A) return;
  n.hp = Math.max(1, n.hp - dmg); n.hurtT = now_(); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'hurt', ms: 400 }, 45); sfx(n.x, n.y, String(Math.round(dmg)), '#ff7a6a', 0); Lu.favA += dmg / 12; if (dmg > 25) { Lu.favA += 2; colAnuncia(p.name + ': que golpe!'); } }, 46060);
/* o jogador na arena não cai de vez: fica de joelhos e a luta vai ao polegar */
if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'coliseu.jogador', function (next, p, raw, m, delay, zone, part) { const Lu = S.colLuta; if (!Lu || Lu.tipo !== 'pl' || Lu.A !== p || !p.colLuta) return next(p, raw, m, delay, zone, part);
  if (Lu.fase !== 'luta' || !m || (m.id !== Lu.B.id && m.id !== 'arena')) return;   /* na arena só o gladiador (e as armadilhas) ferem o desafiante */
  const r = next(p, raw, m, delay, zone, part); if (p.downed || p.hp <= p.maxHp * KNEEL_HP) { p.downed = null; p.hp = Math.max(1, Math.floor(p.maxHp * KNEEL_HP)); Lu.plCaiu = true; sendStat(p); } return r; }, 46060);
/* ---------------- CLIENTE ---------------- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') { NPC_LOOKS.lanista = () => Object.assign(heroLook('archer', 'scout', '#7a2a1a'), { body: tone('#7a2a1a'), body2: tone('#e8dcc0'), accent: tone('#c9a24a'), trim: tone('#c9a24a'), weapon: null, quiver: false, cape: true, head: 'none', hair: tone('#3a2a1c'), beard: tone('#3a2a1c'), skin: tone('#b07a50') }); if (typeof NPC_CLS !== 'undefined') NPC_CLS.lanista = 'archer'; }
if (typeof NPC_DIALOG !== 'undefined') NPC_DIALOG.lanista = { greet: 'Marcus Vettius, lanista da arena. Quer sangue, ouro e fama? Assine. Contratos só nos dias de jogos.',
  opts: COLG.graus.map((n, g) => ['⚔ Contrato: ' + n + ' — ' + COLC.entrada[g] + ' de ouro (prêmio ' + COLC.premio[g] + ')', { a: 'colCt', g }]).concat([['📜 Minha ficha na arena', { a: 'colFicha' }]]) };
