/* ============================================================
   COLISEU — ETAPA 5, PARTES 4 A 6.
   4) JOGADOR CONTRA JOGADOR: no lanista, "desafiar" o jogador mais perto com aposta igual (25, 50, 100 ou 250). O outro aceita;
      os dois lutam na próxima vez da arena, sem crime, a plateia aposta, quem preside decide com o polegar. Ninguém morre: quem
      perde vai à enfermaria (com o polegar para baixo, sai em desonra). O vencedor leva 95% do pote.
   5) A CAÇADA: "todos contra feras e armadilhas". Quem se inscreve (30 de ouro) entra junto na areia; três ondas de feras sobem
      pelos alçapões (lobos, urso e o leão da arena). As armadilhas da casa trabalham: estacas que saem da areia depois de um
      tremor, o alçapão do fosso que abre embaixo de quem fica parado em cima (e solta uma fera), e os braseiros da borda. Cada
      fera abatida vale ouro e fama; quem cai vai à enfermaria.
      SABOTAGEM ESCONDIDA: Bruto Pelágio, o operador das armadilhas, fica na sala das máquinas do subsolo. Por 80 de ouro a arena
      "gosta" do próximo adversário de quem paga (as estacas procuram ele). Se o lanista descobrir (15%), quem pagou perde fama.
   6) PRÊMIOS: títulos da arena antes do nome (pela fama), a Placa da Fama (no lanista), um elmo temperado ao chegar a Veterano,
      um elmo DOURADO ao vencer um Campeão, e o RUDIS (a espada de madeira da liberdade), único no reino, para quem vence o
      Primus Palus (se outro tinha, passa para o novo dono).
   ============================================================ */
const COLV = { apostas: [25, 50, 100, 250], fama: 15, pote: 0.95 };
const COLH = { taxa: 30, ondas: [['wolf', 'wolf', 'wolf'], ['wolf', 'bear', 'wolf'], ['leao', 'wolf', 'wolf']], abate: { wolf: [12, 4], bear: [40, 12], leao: [60, 20] }, sobrevive: [40, 15], maxMs: 150000 };
const COLT = { estacas: 6500, estacasCaca: 4200, dano: 22, braseiro: 6, fosso: 18, fossoParado: 1300, sab: 80, sabRisco: 0.15 };
const COLF = { titulos: [[1000, 'Lenda da Arena'], [400, 'Campeão da Arena'], [150, 'Veterano da Arena'], [50, 'Gladiador']] };
/* ---------------- 4) JOGADOR CONTRA JOGADOR ---------------- */
function colPvpConvida(p, v) { const n = S.npcs.col_lan; if (!n || dist(p.x, p.y, n.x, n.y) > COLC.perto) return; if (!S.colEv) { colLanistaFala(p, 'Desafios só nos dias de jogos: sexta e domingo, a partir das 9h.'); return; }
  v = v | 0; if (!COLV.apostas.includes(v)) return; const q = Object.values(S.players).filter(o => o !== p && !o.downed && dist(o.x, o.y, n.x, n.y) < 6).sort((a, b) => dist(a.x, a.y, n.x, n.y) - dist(b.x, b.y, n.x, n.y))[0];
  if (!q) { colLanistaFala(p, 'Traga o seu adversário aqui, perto de mim, e eu escrevo o desafio.'); return; } if ((p.gold || 0) < v) { colLanistaFala(p, 'A aposta é de ' + v + ' de ouro para cada um.'); return; }
  S.colPvpInv = S.colPvpInv || {}; S.colPvpInv[q.id] = { from: p.id, v, until: now_() + 30000 }; Net.toOne(q.id, { t: 'colPvpInv', name: p.name, v }); colLanistaFala(p, 'Desafio escrito: ' + p.name + ' contra ' + q.name + ', ' + v + ' de ouro cada. Agora é com ' + q.name + '.'); }
function colPvpResp(q, ok) { const I = S.colPvpInv && S.colPvpInv[q.id]; if (!I || now_() > I.until) return; delete S.colPvpInv[q.id]; const p = S.players[I.from]; if (!p) return; if (!ok) { tell(p, q.name + ' recusou o desafio.'); return; }
  if (!S.colEv) { tell(q, 'Os jogos já acabaram.'); return; } S.colFila = S.colFila || []; if (S.colFila.some(c => [c.pid, c.qid].includes(p.id) || [c.pid, c.qid].includes(q.id))) { tell(q, 'Um de vocês já tem luta marcada hoje.'); tell(p, 'Um de vocês já tem luta marcada hoje.'); return; }
  if ((p.gold || 0) < I.v || (q.gold || 0) < I.v) { tell(p, 'Alguém não tem ouro para a aposta.'); tell(q, 'Alguém não tem ouro para a aposta.'); return; }
  p.gold -= I.v; q.gold -= I.v; sendStat(p); sendStat(q); S.colFila.push({ tipo: 'pvp', pid: p.id, qid: q.id, v: I.v, pago: I.v }); colAnuncia(p.name + ' desafia ' + q.name + ' na arena: ' + I.v + ' de ouro cada!'); }
function colDescJ(F) { return 'Jogador · ' + F.vit + 'V ' + F.der + 'D · fama ' + F.fama; }
/* chamado pelos contratos quando a vez é de uma luta de outro tipo */
function colLutaOutra(now, c) { const [cx, cz] = colCentro(), noCol = p => p && !p.downed && Math.hypot(p.x - cx, p.y - cz) < COL3.a + 10;
  if (c.tipo === 'pvp') { const p = S.players[c.pid], q = S.players[c.qid]; if (!noCol(p) || !noCol(q)) { for (const o of [p, q]) if (o) { o.gold = (o.gold || 0) + c.pago; sendStat(o); tell(o, 'Um dos dois não estava no Coliseu quando o arauto chamou. Aposta devolvida.'); } return false; }
    const FA = colFicha(p), FB = colFicha(q); S.colLuta = { tipo: 'pvp', A: p, B: q, a: p.id, b: q.id, v: c.v, fase: 'apostas', t: now + COLA.aberta, t0: now, apT: 0, favA: 0, favB: 0, caiu: {}, bets: [], da: colDescJ(FA), db: colDescJ(FB), cot: colCotas({ est: 'mu', grau: FA.grau, vit: FA.vit }, { est: 'mu', grau: FB.grau, vit: FB.vit }) };
    colAnuncia(p.name + ' contra ' + q.name + ', ' + c.v + ' de ouro cada! Apostas abertas: ' + p.name + ' paga ×' + S.colLuta.cot.ma + ', ' + q.name + ' paga ×' + S.colLuta.cot.mb + '.'); colApSend(S.colLuta); return true; }
  if (c.tipo === 'caca') { const grupo = [c].concat(S.colFila.filter(x => x.tipo === 'caca')); S.colFila = S.colFila.filter(x => x.tipo !== 'caca'); const jog = [];
    for (const x of grupo) { const p = S.players[x.pid]; if (noCol(p)) jog.push(p.id); else if (p) { p.gold = (p.gold || 0) + x.pago; sendStat(p); tell(p, 'Você não estava no Coliseu na hora da caçada. Inscrição devolvida.'); } }
    if (!jog.length) return false; S.colLuta = { tipo: 'caca', jog, fora: [], fase: 'entra', t: now + 4000, t0: now, onda: -1, abates: {} }; colAnuncia('A CAÇADA! ' + jog.map(id => S.players[id].name).join(', ') + ' contra as feras da arena!'); return true; }
  return false; }
/* ---------------- 5) A CAÇADA ---------------- */
function colCacaInscreve(p) { const n = S.npcs.col_lan; if (!n || dist(p.x, p.y, n.x, n.y) > COLC.perto) return; if (!S.colEv) { colLanistaFala(p, 'A caçada é nos dias de jogos.'); return; } S.colFila = S.colFila || [];
  if (S.colFila.some(c => [c.pid, c.qid].includes(p.id))) { colLanistaFala(p, 'Você já está na fila de hoje.'); return; } if ((p.gold || 0) < COLH.taxa) { colLanistaFala(p, 'A caçada custa ' + COLH.taxa + ' de ouro.'); return; }
  p.gold -= COLH.taxa; sendStat(p); S.colFila.push({ tipo: 'caca', pid: p.id, pago: COLH.taxa }); colLanistaFala(p, 'Inscrito na caçada. Quem mais se inscrever agora entra junto com você.'); }
function colFeras(Lu) { return Object.values(S.monsters).filter(m => m.colFera === Lu.t0 && m.hp > 0); }
function colAlcapoes() { const [cx, cz] = colCentro(); return COL3.alcapoes.map(([dx, dz]) => [cx + dx, cz + dz]); }
function colOnda(Lu, now) { Lu.onda++; const tipos = COLH.ondas[Lu.onda].slice(), vivos = Lu.jog.filter(id => S.players[id] && !Lu.fora.includes(id)); for (let i = 1; i < vivos.length; i++) tipos.push('wolf'); const A = colAlcapoes().sort(() => Math.random() - 0.5);
  tipos.forEach((t, i) => { const [x, y] = A[i % A.length], alvo = vivos[Math.floor(Math.random() * vivos.length)]; spawnAt(t, x, y, { colFera: Lu.t0, aggro: alvo, z: 0 }); sfx(x, y, 'O alçapão se abre!', '#e0a050', 0, true); });
  colAnuncia(Lu.onda === 2 ? (typeof colChefeHoje === 'function' && colChefeHoje(Lu) ? 'Terceira onda: ' : 'A última onda: ') + (tipos[0] === 'tigre' ? 'o TIGRE' : 'o LEÃO') + ' da arena!' : 'Onda ' + (Lu.onda + 1) + ': ' + tipos.map(t => MON[t].name).join(', ') + '!'); }
function colCacaFim(Lu, now, venceu) { for (const m of colFeras(Lu)) { delete S.monsters[m.id]; near(m.x, m.y, { t: 'mdie', id: m.id, d: 0 }, 45); }
  for (const id of Lu.jog) { const p = S.players[id]; if (!p) continue; p.colLuta = null; if (venceu && !Lu.fora.includes(id)) { const F = colFicha(p); const gx = COLH.sobrevive[0] * (typeof colMult === 'function' ? colMult() : 1); p.gold = (p.gold || 0) + gx; F.fama += COLH.sobrevive[1]; F.vit++; sendStat(p); tell(p, 'Você sobreviveu à caçada: +' + gx + ' de ouro e ' + COLH.sobrevive[1] + ' de fama.'); } }
  colAnuncia(venceu ? 'As feras caíram! A arena aplaude os caçadores.' : 'As feras venceram a caçada.'); if (typeof estateSave === 'function') estateSave(); Lu.fase = 'sai'; Lu.t = now + 5000; }
function colTiraDaArena(p, Lu, motivo) { if (!Lu.fora.includes(p.id)) Lu.fora.push(p.id); const [ex, ey] = colEnfermaria(); p.colLuta = null; p.downed = null; p.hp = Math.max(p.hp, Math.round(p.maxHp * 0.3)); Object.assign(p, { x: ex, y: ey, z: 0, fl: 0, fb: -1 }); Net.toOne(p.id, { t: 'tp', x: ex, y: ey, z: 0, fl: 0, fb: -1 }); sendStat(p); const F = colFicha(p); F.der++; tell(p, motivo || 'Os médicos da arena levam você à enfermaria.'); }
/* ---------------- ARMADILHAS DA CASA ---------------- */
function colArmadilhas(Lu, now) { const [cx, cz] = colCentro(), alvosP = Lu.tipo === 'caca' ? Lu.jog.filter(id => !Lu.fora.includes(id)).map(id => S.players[id]).filter(Boolean) : Lu.tipo === 'pvp' ? [Lu.A, Lu.B] : [Lu.A];
  const ivl = Lu.tipo === 'caca' ? COLT.estacas : COLT.estacas * 1.6; if (now >= (Lu.estT || now + 1) || !Lu.estT) { if (!Lu.estT) { Lu.estT = now + ivl; } else { Lu.estT = now + ivl * (0.7 + Math.random() * 0.6);
    const sab = S.colSab && alvosP.find(p => p.id === S.colSab.alvo), alvo = sab && Math.random() < 0.8 ? sab : Math.random() < 0.55 ? alvosP[Math.floor(Math.random() * alvosP.length)] : null;
    let x = alvo ? alvo.x + (Math.random() - 0.5) * 0.8 : cx + (Math.random() - 0.5) * COL3.arena[0] * 1.3, y = alvo ? alvo.y + (Math.random() - 0.5) * 0.8 : cz + (Math.random() - 0.5) * COL3.arena[1] * 1.15; const tx = Math.round(x), ty = Math.round(y), i = ty * MAP_W + tx;
    if (WORLD.obj[i] === O.NONE) { sfx(tx, ty, 'A areia treme!', '#e0c080', 0); setTimeout(() => { if (!S.colLuta) return; setObj(i, O.SPIKES); for (const q of Object.values(S.players)) if (q.colLuta && Math.hypot(q.x - tx, q.y - ty) < 0.85) damagePlayer(q, COLT.dano, { x: tx, y: ty, name: 'As estacas da arena', id: 'arena' }, 0, 'legs');
      for (const m of Object.values(S.monsters)) if (m.colFera && Math.hypot(m.x - tx, m.y - ty) < 0.85) m.hp -= COLT.dano; setTimeout(() => { if (WORLD.obj[i] === O.SPIKES) setObj(i, O.NONE); }, 2500); }, 1000); } } }
  /* braseiros da borda */
  if (now - (Lu.braT || 0) > 1000) { Lu.braT = now; for (const p of alvosP) { if (!p || !p.colLuta) continue; const [X, Z] = colLocal(p.x, p.y); if (colDL(X, Z) < colGeo().dF + 0.55) { damagePlayer(p, COLT.braseiro, { x: p.x, y: p.y, name: 'Os braseiros da arena', id: 'arena' }, 0, 'legs'); sfx(p.x, p.y, '🔥', '#ff9040', 0); } } }
  /* alçapão do fosso (na caçada): abre embaixo de quem fica parado em cima, fere e solta um lobo */
  if (Lu.tipo === 'caca') { Lu.fos = Lu.fos || {}; for (const [k, [ax, ay]] of colAlcapoes().entries()) { if (now < (Lu.fos['cd' + k] || 0)) continue; const em = alvosP.find(p => p && Math.hypot(p.x - ax, p.y - ay) < 0.62);
      if (!em) { Lu.fos[k] = 0; continue; } if (!Lu.fos[k]) Lu.fos[k] = now; else if (now - Lu.fos[k] > COLT.fossoParado) { Lu.fos[k] = 0; Lu.fos['cd' + k] = now + 20000; sfx(ax, ay, 'O fosso se abre!', '#e06050', 0, true); damagePlayer(em, COLT.fosso, { x: ax, y: ay, name: 'O fosso da arena', id: 'arena' }, 0, 'legs'); spawnAt('wolf', ax + 0.8, ay, { colFera: Lu.t0, aggro: em.id, z: 0 }); } } }
}
/* sabotagem: Bruto Pelágio, o operador das armadilhas, na sala das máquinas do subsolo */
function colSabotagem(p) { const n = S.npcs.col_arm; if (!n || dist(p.x, p.y, n.x, n.y) > 4 || (p.fl || 0) !== -1) return; const falar = t => { near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: t, ms: 1 }); Net.toOne(p.id, { t: 'npc', n: n.id, text: t }); };
  const fila = S.colFila || [], minha = fila.find(c => c.pid === p.id || c.qid === p.id), Lu = S.colLuta; let alvo = null;
  if (minha && minha.tipo === 'pvp') alvo = minha.pid === p.id ? minha.qid : minha.pid; else if (Lu && Lu.tipo === 'pvp' && (Lu.A === p || Lu.B === p)) alvo = (Lu.A === p ? Lu.B : Lu.A).id; else { const o = fila.find(c => c.pid !== p.id && !c.tipo); alvo = o ? o.pid : null; }
  if (!alvo || !S.players[alvo]) { falar('Hoje não tem ninguém marcado pra cair nas minhas estacas. Volta quando tiver.'); return; } if ((p.gold || 0) < COLT.sab) { falar('Isso custa ' + COLT.sab + ' de ouro. Ouro primeiro, estaca depois.'); return; }
  p.gold -= COLT.sab; sendStat(p); S.colSab = { alvo, por: p.id }; if (Math.random() < COLT.sabRisco) { const F = colFicha(p); F.fama = Math.max(0, F.fama - 30); if (typeof sys === 'function') sys('Arena: Marcus Vettius descobriu que ' + p.name + ' subornou o homem das armadilhas! -30 de fama.'); falar('Ih... o lanista viu. Eu não te conheço.'); }
  else falar('(cochicha) A areia vai gostar muito de ' + S.players[alvo].name + '. Ninguém precisa saber.'); }
/* ---------------- O TIQUE DAS LUTAS DE JOGADORES (pvp) E DA CAÇADA ---------------- */
Nae.gancho('colLutaTick', 'coliseu.arena', function (next, now, dt) { const Lu = S.colLuta; if (!Lu || (Lu.tipo !== 'pvp' && Lu.tipo !== 'caca')) return next(now, dt); const [cx, cz] = colCentro();
  if (Lu.tipo === 'caca') {
    for (const id of Lu.jog) { const p = S.players[id]; if (!p && !Lu.fora.includes(id)) Lu.fora.push(id); }
    if (Lu.fase === 'entra') { if (!Lu.dentro) { Lu.dentro = 1; Lu.jog.forEach((id, i) => { const p = S.players[id], a = i / Lu.jog.length * 2 * Math.PI; Object.assign(p, { x: cx + Math.cos(a) * 1.8, y: cz + Math.sin(a) * 1.4, z: 0, fl: 0, fb: -1, sit: null, colLuta: Lu.t0 }); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); tell(p, 'A caçada vai começar! Cuidado com a areia: ela treme antes das estacas.'); }); }
      if (now >= Lu.t) { Lu.fase = 'luta'; Lu.t0l = now; colOnda(Lu, now); } return; }
    if (Lu.fase === 'luta') { colArmadilhas(Lu, now); for (const id of Lu.jog) { const p = S.players[id]; if (!p || Lu.fora.includes(id)) continue; const [X, Z] = colLocal(p.x, p.y); if (colDL(X, Z) < colGeo().dF - 0.4) colTiraDaArena(p, Lu, 'Você saiu da areia: a caçada acabou para você.'); }
      const restam = Lu.jog.filter(id => S.players[id] && !Lu.fora.includes(id)); if (!restam.length) { colCacaFim(Lu, now, false); return; }
      for (const m of colFeras(Lu)) { const dx = m.x - cx, dz = m.y - cz; const RA = COL3.arena[0] - 0.6, RB = COL3.arena[1] - 0.6; if ((dx / RA) ** 2 + (dz / RB) ** 2 > 1) { const k = 1 / Math.sqrt((dx / RA) ** 2 + (dz / RB) ** 2); m.x = cx + dx * k; m.y = cz + dz * k; } if (!m.aggro || !restam.includes(m.aggro)) m.aggro = restam[Math.floor(Math.random() * restam.length)]; }
      if (!colFeras(Lu).length && !(typeof colChefeVivo === 'function' && colChefeVivo(Lu))) { if (Lu.onda >= COLH.ondas.length - 1 + (typeof colChefeHoje === 'function' && colChefeHoje(Lu) ? 1 : 0)) colCacaFim(Lu, now, true); else if (!Lu.proxOnda) Lu.proxOnda = now + 3000; else if (now >= Lu.proxOnda) { Lu.proxOnda = 0; colOnda(Lu, now); } }
      if (Lu.fase === 'luta' && now - Lu.t0l > COLH.maxMs + (Lu.chefe && typeof COLJ !== 'undefined' ? COLJ.chefe.mais : 0)) colCacaFim(Lu, now, false); return; }
    if (Lu.fase === 'sai') { if (now < Lu.t) return; for (const id of Lu.jog) { const p = S.players[id]; if (p) p.colLuta = null; } S.colLuta = null; if (S.colEv) S.colEv.proxLuta = now + COLG.intervalo; } return; }
  /* jogador contra jogador */
  const p = Lu.A, q = Lu.B, FA = colFicha(p), FB = colFicha(q), outro = e => e === p ? q : p, fim = (perde, motivo) => { Lu.perdedor = perde.id; Lu.vencedor = outro(perde).id; Lu.motivo = motivo; };
  if ((!S.players[p.id] || !S.players[q.id]) && !Lu.perdedor) { fim(S.players[p.id] ? q : p, 'saiu'); Lu.fase = 'decide'; Lu.poupa = true; Lu.t = now; }
  if (Lu.fase === 'entra') { if (!Lu.dentro) { Lu.dentro = 1; for (const [e, sx] of [[p, 1], [q, -1]]) { Object.assign(e, { x: cx + sx * 5, y: cz, z: 0, fl: 0, fb: -1, sit: null, colLuta: Lu.t0 }); Net.toOne(e.id, { t: 'tp', x: e.x, y: e.y, z: 0, fl: 0, fb: -1 }); tell(e, 'Entre na areia! Saúde o camarote e lute com ' + outro(e).name + '.'); } }
    if (now >= Lu.t) { const P = colPreside(); for (const e of [p, q]) anim('p', e, 'salute', P ? P.x : cx, P ? P.y : cz - 10); Lu.fase = 'saudacao'; Lu.t = now + 1800; } return; }
  if (Lu.fase === 'saudacao') { if (now >= Lu.t) { Lu.fase = 'luta'; Lu.t0l = now; colAnuncia('Que comece a luta!'); } return; }
  if (Lu.fase === 'luta') { colArmadilhas(Lu, now); for (const e of [p, q]) { const [X, Z] = colLocal(e.x, e.y); if (colDL(X, Z) < colGeo().dF - 0.4) { fim(e, 'fugiu'); colAnuncia(e.name + ' fugiu da areia! A arena vaia.'); colGritos(0); break; } if (Lu.caiu[e.id] || e.hp <= e.maxHp * KNEEL_HP + 0.5) { fim(e); colAnuncia(e.name + ' caiu e pede clemência!'); break; } }
    if (!Lu.perdedor && now - Lu.t0l > COLG.maxLuta * 1.5) { fim(p.hp / p.maxHp < q.hp / q.maxHp ? p : q, 'tempo'); colAnuncia('Fim do tempo! O juiz da arena dá a luta a ' + S.players[Lu.vencedor].name + '.'); }
    if (Lu.perdedor) { const fv = Lu.vencedor === p.id ? Lu.favA : Lu.favB, fp = Lu.vencedor === p.id ? Lu.favB : Lu.favA; Lu.tend = Math.max(0.08, Math.min(0.92, 0.2 + fp / Math.max(1, fv + fp) * 0.6 + (now - Lu.t0l > 25000 ? 0.12 : 0))); Lu.fase = Lu.motivo === 'fugiu' ? 'decide' : 'missio'; Lu.poupa = Lu.motivo === 'fugiu' ? false : undefined; Lu.t = now + (Lu.motivo === 'fugiu' ? 1500 : 5000); }
    return; }
  if (Lu.fase === 'missio') { if (Math.random() < 0.25) colGritos(Lu.tend); if (now < Lu.t) return; const P = colPreside(), prob = P ? 0.7 * Lu.tend + 0.3 * (0.5 + (Math.random() - 0.5) * 0.6) : Lu.tend; Lu.poupa = Math.random() < prob; const quem = P ? (P.id === 'k_king' ? 'O rei' : 'A Mão do Rei') : 'O povo', perd = S.players[Lu.perdedor];
    if (P) { colAnim(P, Lu.poupa ? 'polegar_cima' : 'polegar_baixo', 2400); sfx(P.x, P.y, Lu.poupa ? '👍' : '👎', Lu.poupa ? '#9ad070' : '#e06050', 200, true); } colAnuncia(Lu.poupa ? quem + ' ergue o polegar: ' + perd.name + ' sai com honra.' : quem + ' vira o polegar: ' + perd.name + ' sai em desonra.'); Lu.fase = 'decide'; Lu.t = now + 2600; return; }
  if (Lu.fase === 'decide') { if (now < Lu.t) return; const ven = S.players[Lu.vencedor], perd = S.players[Lu.perdedor], Fv = ven === p ? FA : FB, Fp = ven === p ? FB : FA, pote = Math.floor(Lu.v * 2 * COLV.pote);
    if (ven) { ven.gold = (ven.gold || 0) + pote; sendStat(ven); Fv.vit++; Fv.fama += COLV.fama + Math.round(ven === p ? Lu.favA : Lu.favB); tell(ven, 'Vitória! Você leva ' + pote + ' de ouro.'); }
    Fp.der++; if (!Lu.poupa) { Fp.fama = Math.max(0, Fp.fama - COLC.desonra); Fp.desonra++; }
    if (perd) { const [ex, ey] = colEnfermaria(); Object.assign(perd, { x: ex, y: ey, z: 0, fl: 0, fb: -1, colLuta: null, downed: null }); perd.hp = Math.max(perd.hp, Math.round(perd.maxHp * 0.3)); Net.toOne(perd.id, { t: 'tp', x: ex, y: ey, z: 0, fl: 0, fb: -1 }); sendStat(perd); tell(perd, 'Os médicos da arena levam você à enfermaria.' + (Lu.poupa ? '' : ' -' + COLC.desonra + ' de fama.')); }
    const R = colRec(); R.hist.push({ dia: typeof calDia === 'function' ? calDia().cd : 0, v: ven && ven.name, p: perd && perd.name, poupa: !!Lu.poupa, jogador: 2 }); if (R.hist.length > 40) R.hist.shift(); if (typeof estateSave === 'function') estateSave(); Lu.fase = 'sai'; Lu.t = now + 4000; return; }
  if (Lu.fase === 'sai') { if (now < Lu.t) return; for (const e of [p, q]) e.colLuta = null; S.colLuta = null; if (S.colEv) S.colEv.proxLuta = now + COLG.intervalo; }
}, 46044);
/* dano: na luta de jogadores só o adversário (e as armadilhas) ferem; ninguém cai de vez; sem crime nem seguranças */
if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'coliseu.arena', function (next, p, raw, m, delay, zone, part) { const Lu = S.colLuta; if (!Lu || !p.colLuta || (Lu.tipo !== 'pvp' && Lu.tipo !== 'caca')) return next(p, raw, m, delay, zone, part); if (Lu.fase !== 'luta') return;
  if (Lu.tipo === 'pvp') { const o = p === Lu.A ? Lu.B : Lu.A; if (!m || (m.id !== o.id && m.id !== 'arena' && m !== o)) return; const r = next(p, raw, m, delay, zone, part); if (m.id === o.id || m === o) { if (o === Lu.A) Lu.favA += raw / 14; else Lu.favB += raw / 14; } if (p.downed || p.hp <= p.maxHp * KNEEL_HP) { p.downed = null; p.hp = Math.max(1, Math.floor(p.maxHp * KNEEL_HP)); Lu.caiu[p.id] = 1; sendStat(p); } return r; }
  const r = next(p, raw, m, delay, zone, part); if (p.downed || p.hp <= p.maxHp * KNEEL_HP) colTiraDaArena(p, Lu, 'Você caiu na caçada. Os médicos da arena levam você à enfermaria.'); return r; }, 46070);
if (typeof witnessCrime === 'function') Nae.gancho('witnessCrime', 'coliseu.arena', function (next, p, x, y, kind) { if (p && p.colLuta && S.colLuta && S.colLuta.tipo === 'pvp' && S.colLuta.fase === 'luta') return; return next(p, x, y, kind); }, 46070);
if (typeof segDefend === 'function') Nae.gancho('segDefend', 'coliseu.arena', function (next, a, v) { if (v && v.colLuta && S.colLuta) return; return next(a, v); }, 46070);
/* feras: atacam na arena durante a caçada (a cidade é zona segura) e não saem da areia; cada abate vale ouro e fama */
if (typeof inSafe === 'function') Nae.gancho('inSafe', 'coliseu.caca', function (next, x, y) { const Lu = S && S.colLuta; if (Lu && Lu.tipo === 'caca' && Lu.fase === 'luta') { const [cx, cz] = colCentro(); if (((x - cx) / 9.2) ** 2 + ((y - cz) / 7.2) ** 2 < 1) return false; } return next(x, y); }, 46070);
if (typeof monStand === 'function') Nae.gancho('monStand', 'coliseu.caca', function (next, x, y, m) { if (m && m.colFera) { const [cx, cz] = colCentro(); if (((x - cx) / (COL3.arena[0] - 0.4)) ** 2 + ((y - cz) / (COL3.arena[1] - 0.4)) ** 2 > 1) return false; } return next(x, y, m); }, 46070);
if (typeof killMonster === 'function') Nae.gancho('killMonster', 'coliseu.caca', function (next, m, p, delay) { const r = next(m, p, delay); if (m && m.colFera && p && S.players[p.id]) { const [g0, f] = COLH.abate[m.type] || [10, 3], g = g0 * (typeof colMult === 'function' ? colMult() : 1), F = colFicha(p); p.gold = (p.gold || 0) + g; F.fama += f; sendStat(p); tell(p, MON[m.type].name + ' abatido: +' + g + ' de ouro, +' + f + ' de fama.'); colGritos(0.9); } return r; }, 46070);
if (typeof MON !== 'undefined' && !MON.leao) MON.leao = { name: 'Leão da Arena', hp: 220, dmg: [12, 22], xp: 110, gold: [0, 0], speed: 3.1, atk: 1150, aggro: 12, beh: 'pred', sempre: 1 /* v1.417: ataca sempre, não só os fracos */, base: 'wolf', modelo: 'leao' }; if (typeof MON_TYPES !== 'undefined' && !MON_TYPES.includes('leao')) MON_TYPES.push('leao');   /* o tipo vai pela rede como índice desta lista */
/* ---------------- 6) PRÊMIOS ---------------- */
function colTitulo(F) { for (const [f, n] of COLF.titulos) if (F && F.fama >= f) return n; return null; }
function colPlacaFama() { const R = colRec(); if (!R) return ''; const J = Object.values(R.pl || {}).filter(F => F.vit + F.der > 0).sort((a, b) => b.fama - a.fama).slice(0, 8), G = R.glad.filter(g => g.vivo).sort((a, b) => b.vit - a.vit || b.fama - a.fama).slice(0, 5);
  return 'PLACA DA FAMA — ' + (J.length ? J.map((F, i) => (i + 1) + '. ' + F.nome + ' (fama ' + F.fama + ', ' + F.vit + 'V' + (F.rudis ? ', dono do Rudis' : '') + ')').join('; ') : 'nenhum jogador ainda') + '. Gladiadores: ' + G.map(g => g.nome + ' (' + COLG.graus[g.grau] + ', ' + g.vit + 'V)').join('; ') + (R.mortos ? '. Mortos na areia: ' + R.mortos : '') + '.'; }
const COL_ELMOS = ['murmilo', 'grifo', 'secutor', 'hoplo', 'provoc'];
function colDa(p, k, txt) { p.inv = p.inv || {}; p.inv[k] = (p.inv[k] || 0) + 1; sendStat(p); tell(p, txt); }
/* chamado quando um jogador vence: prêmios por degrau */
Nae.gancho('colLutaTick', 'coliseu.premios', function (next, now, dt) { const Lu = S.colLuta, antes = Lu && Lu.fase; if (Lu && Lu.tipo === 'pl' && Lu.fase === 'luta') colArmadilhas(Lu, now);   /* as armadilhas da casa também nas lutas de contrato */ const r = next(now, dt);
  if (Lu && Lu.tipo === 'pl' && antes === 'decide' && Lu.fase !== 'decide' && Lu.vencedor === Lu.A.id) { const p = Lu.A, F = colFicha(p); F.premios = F.premios || {};
    if (Lu.g >= 2 && !F.premios.temp) { F.premios.temp = 1; const k = 'pc_gl_' + COL_ELMOS[Math.floor(Math.random() * 5)] + '_t'; if (typeof LOOT !== 'undefined' && LOOT[k]) colDa(p, k, 'O lanista entrega um prêmio de Veterano: ' + LOOT[k].name + '.'); }
    if (Lu.g >= 3 && !F.premios.ouro) { F.premios.ouro = 1; const k = 'pc_gl_' + COL_ELMOS[Math.floor(Math.random() * 5)] + '_o'; if (typeof LOOT !== 'undefined' && LOOT[k]) colDa(p, k, 'Prêmio de Campeão: ' + LOOT[k].name + '!'); colAnuncia(p.name + ' recebe o elmo dourado de Campeão da Arena!'); } }
  return r; }, 46055);
function colVenceuPrimus(p) { const R = colRec(), F = colFicha(p), k = typeof estOwner === 'function' ? estOwner(p) : p.name; if (R.rudis && R.rudis.dono === k) return; const velho = R.rudis && Object.values(S.players).find(q => (typeof estOwner === 'function' ? estOwner(q) : q.name) === R.rudis.dono);
  if (velho && velho.inv && velho.inv.wp_rudis) { delete velho.inv.wp_rudis; sendStat(velho); tell(velho, 'O Rudis passou para ' + p.name + ', que venceu o Primus Palus.'); } if (R.rudis && R.pl[R.rudis.dono]) R.pl[R.rudis.dono].rudis = false;
  R.rudis = { dono: k, nome: p.name }; F.rudis = true; colDa(p, 'wp_rudis', 'Você recebe o RUDIS, a espada de madeira da liberdade. Só existe um no reino.'); colAnuncia(p.name + ' venceu o Primus Palus e recebe o RUDIS! Livre para sempre na arena!'); }
/* quem perdeu o Rudis enquanto estava fora não fica com ele */
if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'coliseu.arena', function (next, from, m) { const p0 = S.players && S.players[from];
  if (p0 && m && m.t === 'colPvpOk') { colPvpResp(p0, !!m.ok); return; }
  const r = next(from, m); if (m && m.t === 'hello') { const p = S.players[from], R = colRec(); if (p && p.inv && p.inv.wp_rudis && R && (!R.rudis || R.rudis.dono !== (typeof estOwner === 'function' ? estOwner(p) : p.name))) { delete p.inv.wp_rudis; sendStat(p); tell(p, 'O Rudis tem outro dono agora.'); } } return r; }, 46070);
/* títulos da arena antes do nome (junto com os da Coroa no cliente) */
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.titulos', function (next, now, dt) { if (now - (S.colTtlT || 0) > 5000 && S.estate) { S.colTtlT = now; const L = {}; for (const q of Object.values(S.players)) { const R = S.estate.col, k = typeof estOwner === 'function' ? estOwner(q) : q.name, t = R && R.pl && colTitulo(R.pl[k]); if (t) L[q.id] = t; } const js = JSON.stringify(L); if (js !== S.colTtlL) { S.colTtlL = js; Net.toAll({ t: 'colttl', l: L }); } } return next(now, dt); }, 46080);
if (typeof npcAction === 'function') Nae.gancho('npcAction', 'coliseu.arena', function (next, p, m) { if (!m) return next(p, m);
  if (m.n === 'col_lan' && m.a === 'colPvp') return colPvpConvida(p, m.v); if (m.n === 'col_lan' && m.a === 'colCaca') return colCacaInscreve(p); if (m.n === 'col_lan' && m.a === 'colPlaca') { colLanistaFala(p, colPlacaFama()); return; } if (m.n === 'col_arm' && m.a === 'colSab') return colSabotagem(p); return next(p, m); }, 46070);
/* o operador das armadilhas aparece na sala das máquinas do subsolo */
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.operador', function (next, now, dt) { if (COLI.bi != null && S.npcs && !S.npcs.col_arm && typeof colCentro === 'function') { const [cx, cz] = colCentro(), n = { id: 'col_arm', kind: 'col_arm', name: 'Bruto Pelágio, o das armadilhas', transient: true, court: 'coliseu', x: cx + COL3.hipo.xe - 3.4, y: cz + 2.2, z: 0, fl: -1, fb: COLI.bi, hp: 200, maxHp: 200, downed: null, dead: false, dir: 4 }; S.npcs[n.id] = n; if (typeof visPublic === 'function') Net.toAll({ t: 'vspawn', v: visPublic(n) }); } return next(now, dt); }, 46085);
/* ---------------- ITENS: o Rudis e os elmos dourados ---------------- */
if (typeof WEAPONS !== 'undefined' && WEAPONS.gladio && !WEAPONS.rudis) { WEAPONS.rudis = Object.assign({}, WEAPONS.gladio, { name: 'Rudis', dmg: (WEAPONS.gladio.dmg || 1) * 0.6 }); }
if (typeof COMBO_SEQ !== 'undefined' && !COMBO_SEQ.rudis && (COMBO_SEQ.gladio || COMBO_SEQ.sword)) COMBO_SEQ.rudis = COMBO_SEQ.gladio || COMBO_SEQ.sword;   /* o Rudis luta como o gládio */
if (typeof LOOT !== 'undefined' && !LOOT.wp_rudis) LOOT.wp_rudis = { name: 'Rudis', price: 0, icon: '🗡️', color: '#a07a44', kg: 1, desc: 'A espada de madeira da liberdade, dada a quem venceu o Primus Palus do Coliseu de Nae. Só existe uma no reino: se alguém vencer o Primus Palus, ela muda de dono.' };
if (typeof PCA !== 'undefined' && PCA.p && typeof LOOT !== 'undefined') for (const e of COL_ELMOS) { const b = 'pc_gl_' + e + '_t', k = 'pc_gl_' + e + '_o'; if (!PCA.p[b] || PCA.p[k]) continue;
  PCA.p[k] = PCA.p[b].slice(); if (PCA.porEsp && PCA.porEsp.cabeca && !PCA.porEsp.cabeca.includes(k)) PCA.porEsp.cabeca.push(k);
  if (LOOT[b]) LOOT[k] = Object.assign({}, LOOT[b], { name: LOOT[b].name.replace(/ temperad[oa]$/, '').replace(/^Elmo/, 'Elmo dourado') + ' de Campeão', price: Math.round((LOOT[b].price || 200) * 3), color: '#d4a843', premio: 1, desc: 'Prêmio do Coliseu de Nae para quem vence um Campeão da Arena. Bronze dourado sobre aço: protege como o temperado e brilha como a glória.' });
  if (typeof HIST !== 'undefined' && HIST[b]) HIST[k] = HIST[b];
  if (typeof window !== 'undefined' && window.PC3 && window.PC3.CB && window.PC3.CB[b]) { const CB = window.PC3.CB; let OUROM = null; CB[k] = (R, L, S0, P) => { const antes = new Set(R.head.children); CB[b](R, L, S0, P); OUROM = OUROM || new THREE.MeshStandardMaterial({ color: new THREE.Color('#d4a843').convertSRGBToLinear(), metalness: 0.85, roughness: 0.3 }); for (const c of R.head.children) if (!antes.has(c)) c.traverse(o => { if (o.isMesh) o.material = OUROM; }); }; } }
/* ---------------- CLIENTE ---------------- */
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.lanista) { NPC_DIALOG.lanista.opts = NPC_DIALOG.lanista.opts.concat(COLV.apostas.map(v => ['🤝 Desafiar o jogador mais perto de mim — ' + v + ' de ouro cada', { a: 'colPvp', v }]), [['🐾 Caçada: feras e armadilhas — ' + COLH.taxa + ' de ouro', { a: 'colCaca' }], ['📜 Placa da Fama', { a: 'colPlaca' }]]); }
if (typeof NPC_DIALOG !== 'undefined') NPC_DIALOG.col_arm = { greet: 'Cuidado onde pisa. Eu solto as estacas, abro o fosso e acendo os braseiros. (baixa a voz) E por um preço... a areia pode gostar mais de alguém.', opts: [['💰 Fazer a areia "gostar" do meu próximo adversário — ' + COLT.sab + ' de ouro', { a: 'colSab' }]] };
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') { NPC_LOOKS.col_arm = () => Object.assign(heroLook('knight', 'iron', '#4a3a2a'), { body: tone('#5a4630'), body2: tone('#3a2a1c'), weapon: null, cape: false, head: 'none', hair: tone('#1c140c'), beard: tone('#1c140c'), skin: tone('#9a6a44') }); if (typeof NPC_CLS !== 'undefined') NPC_CLS.col_arm = 'knight'; }
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.arena', function (next, m) {
  if (m && m.t === 'colPvpInv') { if (typeof gameAsk === 'function') gameAsk(m.name + ' desafia você para lutar na arena do Coliseu (' + m.v + ' de ouro cada). Aceita?', { yes: 'Aceitar' }).then(ok => Net.send({ t: 'colPvpOk', ok: ok ? 1 : 0 })); return; }
  if (m && m.t === 'colttl') { G.colTtl = m.l || {}; G.crownTtl = Object.assign({}, G.crownTtl0 || {}, G.colTtl); return; }
  if (m && m.t === 'crownttl') { G.crownTtl0 = m.l || {}; const r = next(m); G.crownTtl = Object.assign({}, G.colTtl || {}, G.crownTtl0); return r; }
  return next(m); }, 46070);
/* o leão: o corpo do lobo, maior, cor de mel, com juba */
if (typeof buildCreature === 'function') Nae.gancho('buildCreature', 'coliseu.leao', function (next, type) { if (type !== 'leao') return next(type); const R = next('wolf'); R.type = 'leao'; const mel = new THREE.MeshStandardMaterial({ color: new THREE.Color('#c08a3e').convertSRGBToLinear(), roughness: 0.9 }), escuro = new THREE.MeshStandardMaterial({ color: new THREE.Color('#6a3e1a').convertSRGBToLinear(), roughness: 0.95 });
  R.root.traverse(o => { if (o.isMesh && !(o.material && o.material.emissive && o.material.emissive.r > 0.1)) o.material = mel; });
  if (R.head) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), escuro); j.scale.set(1.15, 1.1, 0.8); j.position.set(0, 0.0, -0.06); R.head.add(j); }
  R.root.scale.set(1.35, 1.35, 1.35); return R; }, 46070);

if (typeof colTermina === 'function') Nae.gancho('colTermina', 'coliseu.sabotagem', function (next, now) { S.colSab = null; return next(now); }, 46070);   /* o suborno vale só para o dia de jogos */
