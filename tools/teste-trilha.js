/* Teste da trilha dos 30 minutos (29/11): um jogador novo (plebeu de nível 1) percorre os 7 passos como um jogador
   faria, e o teste mede o tempo de jogo de cada passo. O robô anda em linha reta a 1,9 casa/s (2,5 casas/s descontando
   as curvas das ruas) e leva 6 s em cada conversa ou menu. Usa as mensagens de verdade do jogo (quadro, biscate, comércio,
   cantil, pousada, missão, turno, forja, guilda). Luta com os punhos como o retrato do plebeu.
   Mede também: ouro, fome, sede, frio e vida ao longo do caminho, e se algum aviso de fome/frio apareceu.
   Uso: node tools/teste-trilha.js   (HORA=10 começa às 10h do jogo; MAT=valor da matrícula da trilha) */
const { carregarJogo } = require('./carregar-jogo');
if (process.env.MAT) process.env.JOGO_GLOBAIS = JSON.stringify({ __TRM: +process.env.MAT });
const J = carregarJogo();
if (process.env.MAT) J.ctx.__TRM = +process.env.MAT;
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__HORA = +(process.env.HORA || 10);
J.run(`(function () {
  const out = [], r1 = v => Math.round(v * 10) / 10, avisos = [], falas = [];
  if (typeof TRILHA !== 'undefined' && typeof __TRM !== 'undefined') TRILHA.matricula = __TRM;
  Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  Net.toOne = (id, m) => { if (id !== 'T') return; if (m.t === 'err' || m.t === 'tell' || m.t === 'info') { const t = m.text || ''; falas.push(t); if (/fome|frio|congel|faminto/.test(t)) avisos.push(r1(T() / 60) + ' min: ' + t.slice(0, 70)); } };
  initNpcs(); estateLoad();
  const dano = {}; { const _dp = damagePlayer; damagePlayer = function (q, v, by) { if (q && q.id === 'T' && v > 0) { const k = by && by.type ? by.type : by && by.name ? 'npc' : 'fome/sede/frio'; dano[k] = (dano[k] || 0) + Math.round(v); } return _dp.apply(this, arguments); }; }
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d + ESTATE_DAY_MS * (((__HORA - 12) % 24 + 24) % 24) / 24, 1, true); } catch (e) { }
  for (let k = 0; k < 50; k++) passo();
  hostOnClient('T', { t: 'hello', name: 'Novato', cls: 'knight', skin: '', ver: VERSION }); const p = S.players.T;
  for (let k = 0; k < 20; k++) passo();
  const t0 = getT(), T = () => (getT() - t0) / 1000, tr = () => p.feats && p.feats.tr;
  let metros = 0, fomeMin = 100, sedeMin = 100, frioMax = 0, vidaMin = 100;
  const tick = (n = 1) => { for (let i = 0; i < n; i++) { passo(); fomeMin = Math.min(fomeMin, p.food ?? 100); sedeMin = Math.min(sedeMin, p.water ?? 100); frioMax = Math.max(frioMax, p.cold || 0); if (!p.downed) vidaMin = Math.min(vidaMin, 100 * p.hp / p.maxHp); } };
  const espera = s => tick(Math.round(s * 10));
  const anda = (x, y, perto = 1.2) => { const P = npcPath(p.x, p.y, x, y) || [[x, y]]; P.push([x, y]); let i = 0, andou = 0; const nf0 = falas.length; for (let k = 0; k < 9000 && i < P.length; k++) { if (dist(p.x, p.y, x, y) <= perto) break; if (falas.length > nf0 && /pôs para fora/.test(falas[falas.length - 1])) break; const q = P[i], d = dist(p.x, p.y, q[0], q[1]); if (d < 0.2) { i++; continue; } const st = Math.min(d, 0.25); p.x += (q[0] - p.x) / d * st; p.y += (q[1] - p.y) / d * st; andou += st; p.walking = true; p.lastMv = getT(); tick(); } metros += andou; return dist(p.x, p.y, x, y) <= perto + 0.5; };   /* segue o caminho das ruas (o mesmo dos moradores) a 2,5 casas/s */
  const fala = m => { hostOnClient('T', m); espera(6); };
  const npc = id => S.npcs[id];
  const marcas = []; let sAnt = tr() ? tr().s : 0; const marca = () => { const s = tr() ? tr().s : 0; if (s !== sAnt) { marcas.push([sAnt, T(), p.gold]); sAnt = s; } console.log('  (passo ' + s + ' aos ' + r1(T() / 60) + ' min)'); };
  out.push('começo: plebeu=' + (p.voc === 0) + ' · trilha no passo ' + (tr() ? tr().s : 'nenhum') + ' · ouro ' + p.gold + ' · matrícula da trilha ' + trFee() + ' · hora do jogo ' + __HORA + 'h');
  /* 1: quadro */
  anda(NOTICE.x, NOTICE.y, 1.6); fala({ t: 'job', a: 'board' }); espera(1.2); marca();
  /* 2: um biscate (o mais curto do quadro) */
  { const offs = (p.jobOffers || []).map((o, k) => ({ o, k })).sort((a, b) => a.o.steps.length - b.o.steps.length); const pick = offs[0]; if (pick) { fala({ t: 'job', a: 'take', k: pick.k }); out.push('  biscate: ' + pick.o.title + ' (' + pick.o.steps.length + ' etapas, ' + pick.o.pay + ' de ouro)');
      for (let g = 0; g < 20 && p.job; g++) { const st = p.job.steps[p.job.i]; anda(st.x, st.y, 1.4); hostOnClient('T', { t: 'job', a: 'step' }); espera(2); } } espera(1.2); marca(); }
  /* 3: comer, beber, quarto */
  { const b = npc('st_bakery'); anda(b.x, b.y, 2.5); fala({ t: 'trade', a: 'buy', npc: 'st_bakery', k: 'bread', n: 1 }); hostOnClient('T', { t: 'use', k: 'bread' }); espera(2); hostOnClient('T', { t: 'use', k: 'water' }); espera(3);
    const h = npc('hotelkeeper'); anda(h.x, h.y, 2.5); fala({ t: 'hotel', a: 'rent', d: 1 }); espera(1.2); marca(); if (tr().s === 3) out.push('  passo 3 parado: ' + JSON.stringify(trView(p).sub) + ' · comida ' + Math.round(p.food) + ' · dist da estalajadeira ' + r1(dist(p.x, p.y, h.x, h.y)) + ' · ' + falas.slice(-4).join(' / ').slice(0, 300)); }
  /* 4: ratazanas com os punhos */
  { let lutas = 0, aquecer = 0, descanso = 0, emLuta = 0, andando = 0; const tl = T(); while (tr() && tr().s === 4 && T() - tl < 900) { const al = trAlvo(p, tr()); let alvo = null, bd = 1e9; for (const m of Object.values(S.monsters)) { if (m.type !== 'rat' || m.hp <= 0) continue; const d = al ? dist(al[0], al[1], m.x, m.y) : dist(p.x, p.y, m.x, m.y); if (d < bd) { bd = d; alvo = m; } }   /* segue o marcador da trilha */
      if (p.qdone && p.qdone.q_rat) { const mc = npc('merchant'); anda(mc.x, mc.y, 2.5); if (dist(p.x, p.y, mc.x, mc.y) > 3) { out.push('  caminho até o Borin interrompido (' + falas.slice(-1)[0].slice(0, 60) + '): atalho até ele'); Object.assign(p, { x: mc.x + 1, y: mc.y }); } fala({ t: 'npc', n: 'merchant', a: 'sell' }); out.push('  vendeu o butim ao Borin aos ' + r1(T() / 60) + ' min'); if (tr() && tr().s === 4) { out.push('  passo 4 parado depois da venda: ' + JSON.stringify(trView(p).sub) + ' · ' + falas.slice(-2).join(' / ').slice(0, 200)); break; } continue; }   /* 16/12: o passo 4 agora pede vender o butim */
      if ((p.cold || 0) > 50) { aquecer++; const b = npc('st_bakery'); anda(b.x, b.y, 1.5); for (let k = 0; k < 900 && (p.cold || 0) > 10; k++) tick(); continue; }   /* faz o que o aviso de frio diz: volta à cidade e se aquece */
      if (p.hp < p.maxHp * 0.5) { const td = T(); for (let k = 0; k < 600 && p.hp < p.maxHp * 0.8; k++) tick(); descanso += T() - td; }   /* ferido: descansa antes da próxima */
      if (!alvo) { espera(5); continue; } const ta = T(); anda(alvo.x, alvo.y, 1.1); andando += T() - ta; lutas++; const tf = T();
      for (let k = 0; k < 900 && S.monsters[alvo.id] && S.monsters[alvo.id].hp > 0; k++) { const m = S.monsters[alvo.id], d = dist(p.x, p.y, m.x, m.y); if (d > 1.1 && !p.atk) { p.x += (m.x - p.x) / d * 0.25; p.y += (m.y - p.y) / d * 0.25; }
        if (!p.atk && d <= 1.3 && (p.cst ?? 0) >= STRIKES.slashL.st * FIST.st) { p.dir = dirFromVecS(m.x - p.x, m.y - p.y); try { playerStrike(p, k % 2 ? 'slashL' : 'slashR', Math.atan2(m.y - p.y, m.x - p.x), getT()); } catch (e) { } } tick(); if (p.downed) break; }
      emLuta += T() - tf;
      if (p.downed) { out.push('  CAIU lutando contra ratazanas aos ' + r1(T() / 60) + ' min'); break; }
    }
    out.push('  ratazanas: ' + lutas + ' lutas · voltou à cidade para se aquecer ' + aquecer + ' vez(es) · menor vida no caminho ' + Math.round(vidaMin) + '% · tempo: andando ' + r1(andando / 60) + ' min, lutando ' + r1(emLuta / 60) + ' min, descansando ' + r1(descanso / 60) + ' min'); marca(); }
  /* 5: turnos na padaria até juntar (os turnos emendam sozinhos enquanto a pessoa fica no prédio) */
  { const n = npc('st_bakery'); anda(n.x, n.y, 0.6); hostOnClient('T', { t: 'shift', a: 'start' }); const t5 = T(), f0 = (p.feats.shifts || 0); if (!p.shift) out.push('  turno não começou: ' + falas.slice(-1)[0]);
    for (let k = 0; k < 18000 && tr() && tr().s === 5; k++) { tick(); if ((p.food ?? 100) < 35 && !p._comeu) { p._comeu = 1; hostOnClient('T', { t: 'trade', a: 'buy', npc: 'st_bakery', k: 'bread', n: 1 }); hostOnClient('T', { t: 'use', k: 'bread' }); } }
    const b = BUILDINGS[n.bi]; anda(b.x + b.w + 1, b.y + b.h + 1, 1); out.push('  turnos na padaria: ' + ((p.feats.shifts || 0) - f0) + ' completos em ' + r1((T() - t5) / 60) + ' min'); marca(); }
  /* 6: arma e matrícula (cavaleiro) */
  { const s = npc('smith'); anda(s.x, s.y, 2.5); fala({ t: 'npc', n: 'smith', a: 'gdbuy', item: 'arm_sword' }); const gm = npc(GUILD.g.knight.id); anda(gm.x, gm.y, 2.5); fala({ t: 'npc', n: GUILD.g.knight.id, a: 'gdjoin' }); espera(1.2); marca(); }
  /* 7: rumo */
  { espera(8); hostOnClient('T', { t: 'trilha', a: 'rumo', k: 'negocio' }); espera(1.2); marca(); }
  out.push('passo                         | concluído aos | duração | ouro no fim do passo');
  let tp = 0; for (const [s, t, g] of marcas) { if (!s) continue; out.push((s + '. ' + TRILHA.passos[s].n).padEnd(30) + '| ' + (r1(t / 60) + ' min').padStart(12) + '  | ' + (r1((t - tp) / 60) + ' min').padStart(7) + ' | ' + g); tp = t; }
  out.push('fim: passo ' + (tr() ? tr().s : '-') + (tr() && tr().s === 8 ? ' (trilha concluída, rumo ' + tr().rumo + ')' : ' (NÃO concluída)') + ' · vocação ' + p.voc + ' (' + p.cls + ') · tempo total ' + r1(T() / 60) + ' min · ouro ' + p.gold + ' · poções de vida ' + (p.pots && p.pots.hp));
  out.push('sobrevivência: fome mínima ' + Math.round(fomeMin) + ' · sede mínima ' + Math.round(sedeMin) + ' · frio máximo ' + Math.round(frioMax) + ' · menor vida ' + Math.round(vidaMin) + '% · avisos: ' + (avisos.length ? avisos.join(' | ') : 'nenhum'));
  out.push('dano recebido por origem: ' + JSON.stringify(dano));
  out.push('ouro (falas com ouro): ' + falas.filter(t => /ouro|pago|Pago|-[0-9]/.test(t)).slice(-10).map(t => t.slice(0, 90)).join(' / '));
  console.log(out.join(String.fromCharCode(10)));
})();`);
