/* Coliseu, fase 2, entrega 1 (v1.404.0): um contrato por dia de jogos, privilégios do Rudis, tigre alternando com o leão,
   elefante da arena nos Grandes Jogos, elefante domado com armadura de guerra e arreio de carga. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push([id, m]); Net.toAll = m => env.push(['*', m]); Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  let erro = null; const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { erro = erro || e.stack; } } try { hostTick(); } catch (e) { erro = erro || e.stack; } } };
  passo(20); const lan = S.npcs.col_lan, [cx, cz] = colCentro(), entra = (id, g) => { hostOnClient(id, { t: 'hello', name: id, cls: 'knight', lvl: 20, voc: 1, skin: '', uid: id + '123', ver: VERSION }); passo(5); const p = S.players[id]; Object.assign(p, { x: lan.x - 1, y: lan.y, gold: g }); return p; };
  const A = entra('Ana', 9000), B = entra('Bruno', 9000); Object.assign(B, { x: lan.x - 1.5, y: lan.y + 0.5 }); const noLan = p => Object.assign(p, { x: lan.x - 1, y: lan.y, fl: 0, fb: -1, hp: p.maxHp, downed: null, colLuta: null });
  const anun = re => env.some(([, m]) => m && m.t === 'colAnun' && re.test(m.txt || ''));
  S.colGrandesForca = 0; S.colForca = 2; passo(15); ok(!!S.colEv, 'dia de jogos');
  /* ---- 1) um contrato por dia ---- */
  const FA = colFicha(A); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(A.gold === 9000 - 20 && S.colFila.length === 1 && FA.ctEv === S.colEv.t0, 'primeiro contrato do dia: assinado');
  Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'pl' && S.colLuta.fase === 'luta'); i++) passo(1); const L1 = S.colLuta; ok(L1 && L1.tipo === 'pl', 'a luta do contrato começou');
  for (let i = 0; i < 40 && L1.fase === 'luta'; i++) { npcDamage(L1.B, 40, A); passo(1); } for (let i = 0; i < 600 && S.colLuta; i++) passo(1); ok(FA.vit === 1, 'venceu o Novato');
  noLan(A); const g1 = A.gold; hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(A.gold === g1 && !S.colFila.length, 'segundo contrato no mesmo dia: recusado');
  hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCaca' }); ok(S.colFila.some(c => c.tipo === 'caca'), 'a caçada não entra no limite'); S.colFila.length = 0; A.gold += 30;
  hostOnClient('Bruno', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(S.colFila.length === 1, 'o limite é por jogador: Bruno assina'); const gB = B.gold; colTermina(getT()); ok(B.gold === gB + 20 && !colFicha(B).ctEv, 'jogos acabam antes da luta: inscrição devolvida e o dia não conta');
  S.colForca = 0; passo(30); S.colForca = 2; passo(15); noLan(A); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(S.colFila.some(c => c.pid === 'Ana'), 'no dia de jogos seguinte, pode de novo'); S.colFila.length = 0; FA.ctEv = 0; A.gold = 9000;
  /* ---- 2) o Rudis ---- */
  const fav = p => courtState(p).favor; colVenceuPrimus(A); ok(A.inv.wp_rudis === 1 && fav(A) === 10 && colTemRudis(A), 'Rudis: +10 de favor da coroa');
  FA.grau = 4; hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCt', g: 3 }); ok(A.gold === 9000 && S.colFila.length === 1 && S.colFila[0].pago === 0, 'com o Rudis não paga a inscrição (250 devolvidos)'); S.colFila.length = 0; FA.ctEv = 0;
  env.length = 0; Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); passo(15); ok(anun(/saúda Ana/), 'a arena saúda quem leva o Rudis'); env.length = 0; passo(30); ok(!anun(/saúda Ana/), 'só uma vez por dia de jogos');
  colVenceuPrimus(B); ok(fav(A) === 0 && fav(B) === 10 && !A.inv.wp_rudis && !colTemRudis(A), 'o Rudis muda de dono: o favor vai junto');
  noLan(A); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCt', g: 0 }); ok(A.gold === 9000 - 20, 'sem o Rudis volta a pagar'); S.colFila.length = 0; FA.ctEv = 0;
  /* ---- 3 e 4) caçada de Grandes Jogos: leão, depois o elefante ---- */
  ok(MON.tigre && MON.tigre.hp < MON.leao.hp && MON.tigre.speed > MON.leao.speed && MON_TYPES.includes('tigre'), 'tigre: menos vida e mais rápido que o leão');
  const caca = () => { noLan(A); hostOnClient('Ana', { t: 'npc', n: 'col_lan', a: 'colCaca' }); Object.assign(A, { x: cx, y: cz + COL3.arena[1] + 6 }); for (let i = 0; i < 4000 && !(S.colLuta && S.colLuta.tipo === 'caca' && S.colLuta.fase === 'luta'); i++) passo(1); return S.colLuta; };
  const limpa = L => { for (const m of colFeras(L)) delete S.monsters[m.id]; }, ate = (L, f) => { for (let i = 0; i < 80 && !f(); i++) { limpa(L); A.hp = A.maxHp; passo(1); } };
  S.colGrandesForca = 1; let L = caca(); ok(L && L.tipo === 'caca' && L.onda === 0, 'caçada nos Grandes Jogos'); ate(L, () => L.onda === 2); const t3 = colFeras(L).map(m => m.type); ok(t3.includes('leao'), 'terceira onda da primeira caçada: o leão (' + t3.join(',') + ')');
  env.length = 0; ate(L, () => L.onda === 3); const h = colChefeH(L); ok(h && h.colChefe && cvEhEl(h) && L.fase === 'luta', 'quarta onda: o elefante da arena entra'); ok(anun(/ELEFANTE/), 'o arauto anuncia o elefante');
  const base = Math.round(h.vmax / COLJ.chefe.vidaK); ok(h.vida === h.vmax && h.vmax > base * 1.4, 'com 50% a mais de vida (' + h.vmax + ' contra ' + base + ')');
  const r = cvRt(h); Object.assign(A, { x: cx - 5, y: cz, hp: A.maxHp }); const d0 = Math.hypot(A.x - r.x, A.y - r.y); passo(10); A.x = cx - 5; A.y = cz; const d1 = Math.hypot(A.x - r.x, A.y - r.y); ok(d1 < d0 - 2, 'ele vem para cima do caçador (' + d0.toFixed(1) + ' → ' + d1.toFixed(1) + ')');
  let dentro = true, hp0 = A.maxHp; A.maxHp = A.hp = 5000; for (let i = 0; i < 60; i++) { A.x = cx - 5; A.y = cz; passo(1); if (((r.x - cx) / (COLJ.chefe.a + 0.1)) ** 2 + ((r.y - cz) / (COLJ.chefe.b + 0.1)) ** 2 > 1.02) dentro = false; } ok(A.hp < 5000, 'pisoteia quem alcança (' + (5000 - A.hp) + ' de dano)'); ok(dentro, 'não sai da areia'); ok(L.fase === 'luta' && colChefeVivo(L), 'a caçada só acaba quando ele cai');
  const gA = A.gold, fA = FA.fama; for (let i = 0; i < 400 && !h.abatido; i++) { try { cvFere(h, 'corpo', 400, 'golpe', A); } catch (e) { erro = erro || e.stack; } A.x = cx - 6; A.y = cz + 3; passo(1); }
  ok(h.abatido, 'o elefante cai'); for (let i = 0; i < 20 && S.colLuta && S.colLuta.fase === 'luta'; i++) passo(1); ok(A.gold === gA + 150 * 2 + 40 * 2 && FA.fama === fA + 40 + 15, 'paga 150 em dobro (mais os 40 da caçada em dobro) e 40 de fama (' + (A.gold - gA) + ', ' + (FA.fama - fA) + ')');
  ok(!A.inv.marfim, 'sem marfim: o elefante é da casa'); for (let i = 0; i < 200 && S.colLuta; i++) passo(1); passo(60); ok(!cvRec().h[h.id], 'o corpo é retirado'); A.maxHp = hp0;
  /* segunda caçada, dia comum: o tigre, e sem elefante */
  S.colGrandesForca = 0; L = caca(); ate(L, () => L.onda === 2); const t3b = colFeras(L).map(m => m.type); ok(t3b.includes('tigre') && !t3b.includes('leao'), 'segunda caçada: o tigre no lugar do leão (' + t3b.join(',') + ')');
  const tg = colFeras(L).find(m => m.type === 'tigre'), g2 = A.gold; killMonster(tg, A, 0); ok(A.gold === g2 + 50, 'tigre abatido: 50 de ouro'); ate(L, () => !S.colLuta || S.colLuta.fase !== 'luta'); ok(!L.chefe, 'em dia comum não tem elefante'); for (let i = 0; i < 200 && S.colLuta; i++) passo(1);
  /* ---- 5) elefante domado ---- */
  elsTick(); const e = elsNasce(0); delete e.manada; Object.assign(e, { dono: estOwner(A), nomeDono: 'Ana', nome: 'Tembo', est: 'solto' }); const st = cvEstabulo(); Object.assign(A, { x: st.x, y: st.y, fl: 0, fb: -1, gold: 9000 }); const re = cvRt(e); re.x = e.x = A.x + 1.5; re.y = e.y = A.y; delete re.elF;
  env.length = 0; cvPainel(A); const pm = env.map(q => q[1]).find(m => m.t === 'cvpainel'); ok(pm && pm.elf && pm.elf.length === 1 && pm.elf[0].preco === 2000 && pm.arreio === 300, 'o Estábulo oferece armar o elefante (2000) e o arreio (300)');
  hostOnClient('Ana', { t: 'cv', a: 'a26compra', k: 'arreio_el' }); ok(A.inv.arreio_el === 1 && A.gold === 8700, 'arreio de carga comprado');
  hostOnClient('Ana', { t: 'cv', a: 'a26equipa', id: e.id, k: 'arreio_el' }); ok(e.alf === 'arreio_el' && !A.inv.arreio_el, 'arreio posto no elefante');
  A.inv.log = 30; A.inv.bread = 2; hostOnClient('Ana', { t: 'cv', a: 'a26poe', id: e.id, k: 'log', q: 30 }); hostOnClient('Ana', { t: 'cv', a: 'a26poe', id: e.id, k: 'bread', q: 1 }); ok(e.alfInv.log === 30 && !e.alfInv.bread && A.inv.bread === 2, 'leva 30 toras; pão ele não leva');
  hostOnClient('Ana', { t: 'cv', a: 'elArma', id: e.id }); ok(e.raca === 'elefante_selv' && A.gold === 8700, 'com o arreio não dá para armar');
  hostOnClient('Ana', { t: 'cv', a: 'a26desequipa', id: e.id, k: 'alf' }); ok(e.alf === 'arreio_el', 'arreio cheio não sai'); hostOnClient('Ana', { t: 'cv', a: 'a26tira', id: e.id, k: 'log', q: 30 }); hostOnClient('Ana', { t: 'cv', a: 'a26desequipa', id: e.id, k: 'alf' }); ok(!e.alf && A.inv.arreio_el === 1 && A.inv.log === 30, 'vazio, o arreio volta para a mochila');
  const cav = Object.values(cvRec().h).find(q => !cvEhEl(q)); if (cav) { cav.dono = estOwner(A); cav.est = 'solto'; const rc = cvRt(cav); rc.x = A.x + 1; rc.y = A.y + 1; hostOnClient('Ana', { t: 'cv', a: 'a26equipa', id: cav.id, k: 'arreio_el' }); ok(cav.alf !== 'arreio_el', 'cavalo não usa o arreio de elefante'); }
  const v0 = e.vmax; hostOnClient('Ana', { t: 'cv', a: 'elArma', id: e.id }); ok(e.raca === 'elefante' && A.gold === 6700 && cvEhEl(e), 'armado: vira o elefante de guerra da Índia (2000 de ouro)'); ok(CVRACA[e.raca].protege < 1 && e.vmax === v0, 'ganha a proteção das placas, a vida não muda');
  env.length = 0; cvPainel(A); const pm2 = env.map(q => q[1]).find(m => m.t === 'cvpainel'); ok(pm2 && pm2.elf && !pm2.elf.length, 'armado, sai da lista do Estábulo');
  /* ---- camarotes das casas e lugares reservados (v1.405) ---- */
  { const CC = COLI.cam.casas, ids = HOUSES.map(h => h.id); ok(ids.every(id => CC[id] && CC[id].length === 3), 'cinco camarotes de casa, três cadeiras cada');
    ok(ids.every(id => CC[id].every(k => { const st = WORLD.seats[k], [X, Z] = colLocal(st.x, st.y), Sx = colSupL(X, Z); return st.casa === id && Sx && Sx.some(q => q.casa != null && Math.abs(q.h - COL3.casaY) < 0.01); })), 'as cadeiras ficam no piso do camarote');
    const [rx, ry] = [WORLD.seats[COLI.cam.rei[0]].x, WORLD.seats[COLI.cam.rei[0]].y]; ok(ids.every(id => Math.hypot(WORLD.seats[CC[id][0]].x - rx, WORLD.seats[CC[id][0]].y - ry) > 3), 'nenhum camarote de casa em cima do camarote do rei');
    S.colForca = 0; passo(40); S.colForca = 2; passo(15); const nob = Object.values(S.npcs).filter(n => n.colAt && n.house && CC[n.house] && CC[n.house].includes(n.colAt.k)); ok(nob.length >= 5, 'as famílias nobres vão para o camarote da própria casa (' + nob.length + ')');
    const senta = (p, k) => { const st = WORLD.seats[k]; p.sit = null; Object.assign(p, { x: st.x + 0.4, y: st.y, fl: st.fl, fb: COLI.bi }); hostOnClient(p.id, { t: 'sit', on: 1, s: k }); return !!p.sit; };
    const livre = k0 => { for (let k = COLI.s0; k < COLI.s1; k++) { const st = WORLD.seats[k]; if (k0(st) && !(S.seatTaken && S.seatTaken[k])) return k; } return -1; };
    const kT = livre(st => st.terr), kF = livre(st => !st.terr && !st.casa && st.fl === 2), kC = CC.solmire.find(k => !(S.seatTaken && S.seatTaken[k])) ?? CC.solmire[0];
    ok(senta(A, kF), 'fileira comum: qualquer um senta'); ok(!senta(A, kT), 'terraço do pódio: sem título, favor nem Rudis, não senta'); ok(senta(B, kT), 'quem leva o Rudis senta no terraço'); B.sit = null;
    ok(!senta(A, kC), 'camarote da Casa Solmire: fechado para quem não é da casa'); const H = hRec(), kA = estOwner(A); H.vow[kA] = 'solmire'; H.favor[kA] = { solmire: 49 }; ok(!senta(A, kC), 'com juramento mas favor 49, ainda não');
    H.favor[kA].solmire = 50; ok(senta(A, kC), 'leal à casa com favor 50: senta no camarote dela'); A.sit = null; ok(senta(A, kT), 'e também no terraço'); A.sit = null; ok(!senta(A, CC.draemor[1]), 'mas não no camarote de outra casa'); Object.assign(A, { fl: 0, fb: -1 }); Object.assign(B, { fl: 0, fb: -1 }); }
  ok(!erro, 'sem erro no ciclo' + (erro ? ': ' + erro : ''));
} catch (e) { out.push('FAIL quebrou: ' + e.stack); } console.log(out.join('\\n')); console.log(out.some(l => l.startsWith('FAIL')) ? 'algo falhou' : 'tudo ok'); })()`);
