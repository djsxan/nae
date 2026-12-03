/* Simulação da cidade, etapa D (03/12): população viva e doenças — idades, casais, filhos, crianças, chegadas e partidas,
   camas e teto, herdeiro no posto, doença e contágio, cura, peste e quarentena, jogador doente. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const DAY = ESTATE_DAY_MS, _r = Math.random;
  initNpcs(); estateLoad(); const R = popRec(); popFichas();
  /* 1. fichas e idades */
  const L = Object.values(S.npcs).filter(n => popMorador(n)), ages = L.map(n => popIdade(n.id)); ok(L.length >= 60 && ages.some(a => a < 25) && ages.some(a => a >= 50), 'cada morador tem idade (de ' + Math.min(...ages) + ' a ' + Math.max(...ages) + ' anos)');
  ok(R.p.st_mill.g === 'f' && R.p.st_saw.g === 'm', 'a moleira é mulher e o serrador é homem');
  const a0 = popIdade('st_saw'); setT(getT() + DAY); ok(popIdade('st_saw') === a0, 'um dia não muda a idade'); setT(getT() + (POP.diasAno - 1) * DAY); ok(popIdade('st_saw') === a0 + 1, 'um ano por semana do jogo');
  /* 2. casais */
  const solt0 = L.filter(n => !R.p[n.id].conj).length; Math.random = () => 0.001; popCasais(); Math.random = _r; const cas = Object.values(R.p).filter(p => p.conj).length;
  ok(cas >= 10, 'solteiros adultos formam casais (' + cas / 2 + ' casais)'); ok(msgs.some(t => /casou com|para casar com/.test(t)), 'aviso de casamento no chat');
  /* 3. filhos e crianças */
  const mae = Object.values(S.npcs).find(n => R.p[n.id] && R.p[n.id].g === 'f' && R.p[n.id].conj && popIdade(n.id) <= 45 && n.home != null); if (mae) R.p[mae.id].i0 = 25;
  Math.random = () => 0.001; popFilhos(); Math.random = _r; const kids = Object.values(S.npcs).filter(n => n.crianca);
  ok(kids.length >= 1 && kids.every(k => k.transient && NPC_SCALE[k.kind] === 0.6), 'casais têm filhos, com tamanho de criança (' + kids.length + ')');
  const k1 = kids[0]; hostOnClient('P', { t: 'hello', name: 'Malvado', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const P = S.players.P; const hp0 = k1.hp; npcDamage(k1, 50, P); ok(k1.hp === hp0 && !k1.dead, 'criança não pode ser atacada');
  const hh = h => { const d = Math.floor(getT() / DAY); setT(d * DAY + ((h - 12 + 24) % 24) / 24 * DAY); }; hh(14); for (let i = 0; i < 1000; i++) { setT(getT() + 100); popKidTick(k1, Date.now(), 0.1); } ok(Math.hypot(k1.x - CENTER, k1.y - (CENTER + 13)) < 8, 'à tarde a criança brinca na praça');
  /* 4. vira adulta aos 20 com o ofício do pai */
  R.p[k1.id].i0 = 25; popIdades(); const ad = S.npcs[k1.id]; ok(ad && !ad.crianca && !ad.transient && ad.role && ad.home != null, 'aos 20 vira adulta, com casa e rotina de morador (' + (ad && ad.kind) + ')');
  /* 5. velhice */
  const velho = L.find(n => !n.dead && n.id !== 'sxan'); R.p[velho.id].i0 = 80; Math.random = () => 0.001; popIdades(); Math.random = _r; ok(R.p[velho.id].velho > estDay(), 'aos 80 anos adoece de velhice, com aviso de 2 dias'); setT(getT() + 2 * DAY); popIdades(); ok(velho.dead, velho.name.split(',')[0] + ' morreu de velhice');
  /* 6. herdeiro assume o posto */
  const pai = S.npcs.st_mine; const filho = popNovo({ g: 'm', idade: 25, nm: 'Rui Pedrafunda', kind: 'v_trav1', home: pai.home ?? 0, role: 'morador', pais: ['st_mine'] }); R.p.st_mine.filhos.push(filho.id); filho.gold = 50; pai.gold = 70;
  npcDie(pai, null); setT(getT() + DAY + 1000); S.simT = 0; simTick(Date.now()); const novo = S.npcs.st_mine; ok(novo && !novo.dead && /^Rui Pedrafunda, o Mineiro$/.test(novo.name) && !S.npcs[filho.id], 'o filho assumiu o posto do pai: ' + (novo && novo.name));
  ok(novo.gold >= 100, 'e herdou o ouro (' + novo.gold + ')');
  /* 7. sem família e cidade em crise: posto vago */
  const vit = S.npcs.st_saw; R.p.st_saw.filhos = []; R.p.st_saw.conj = null; npcDie(vit, null); celRec().fome = 2; setT(getT() + 3 * DAY); S.simT = 0; simTick(Date.now()); ok(S.estate.mortos.st_saw, 'cidade com fome: o posto do serrador fica vago');
  celRec().fome = 0; celRec().wheat = 400; for (const n of Object.values(S.npcs)) if (n.mood != null) n.mood = 70; S.simT = 0; simTick(Date.now()); ok(!S.estate.mortos.st_saw, 'cidade próspera de novo: chega alguém de fora');
  /* 8. chegadas: família de fora com a cidade próspera, até o teto e enquanto houver cama */
  const n0 = popNovos(); Math.random = () => 0.01; for (let i = 0; i < 6; i++) popMigra(); Math.random = _r; ok(popNovos() > n0, 'famílias de fora chegam (' + (popNovos() - n0) + ' pessoas)');
  const cam = popCamaLivre(); out.push('     camas livres agora: ' + cam.livre + ' · moradores novos: ' + popNovos() + ' (teto ' + POP.teto + ')');
  R.camas = 0; const salva = popCasas; popCasas = () => []; const n1 = popNovos(); Math.random = () => 0.01; popMigra(); Math.random = _r; popCasas = salva; ok(popNovos() === n1, 'sem cama livre, ninguém chega');
  /* 9. crise: famílias vão embora */
  celRec().fome = 3; const n2 = popNovos(); Math.random = () => 0.01; popMigra(); Math.random = _r; celRec().fome = 0; ok(popNovos() < n2 && msgs.some(t => /foi embora/.test(t)), 'com fome, uma família vai embora');
  /* 10. doença, contágio, cura */
  const d1 = L.find(n => !n.dead && n.id !== 'sxan' && R.p[n.id]); popAdoece(d1); ok(popDoente(d1), d1.name.split(',')[0] + ' adoeceu');
  const viz = L.find(n => n !== d1 && !n.dead && R.p[n.id] && !popDoente(n)); Object.assign(viz, { x: d1.x + 1, y: d1.y, fl: d1.fl }); Math.random = () => 0.01; popContagio(); Math.random = _r; ok(popDoente(viz), 'quem passou a hora perto pegou a doença');
  Object.assign(P, { x: d1.x + 1.2, y: d1.y, fl: d1.fl || 0 }); Math.random = () => 0.01; popContagio(); Math.random = _r; ok(P.doenca, 'o jogador perto também pegou');
  P.inv.tea = 2; Math.random = () => 0.01; hostOnClient('P', { t: 'gift', id: viz.id, k: 'tea' }); Math.random = _r; ok(!popDoente(viz), 'chá dado de presente curou o doente');
  Math.random = () => 0.01; useItem(P, 'tea'); Math.random = _r; ok(!P.doenca, 'o jogador bebeu chá e se curou');
  R.p[d1.id].doente.d = estDay() - 3; d1.gold = 0; Math.random = () => 0.99; popDoencaDia(); Math.random = _r; ok(R.p[d1.id].doente && R.p[d1.id].doente.grave, 'em 3 dias, sem sorte, a doença piora');
  Math.random = () => 0.01; popDoencaDia(); Math.random = _r; ok(d1.dead, 'doente grave sem tratamento pode morrer');
  /* 11. peste e a ação do rei (NPC) */
  const sick = L.filter(n => !n.dead && R.p[n.id]).slice(0, 10); for (const n of sick) { popAdoece(n); n.gold = 0; } Math.random = () => 0.99; popDoencaDia(); Math.random = _r; ok(R.peste && hRec().news.some(x => /peste chegou/.test(x[1])), 'com 8 doentes ou mais, a peste é anunciada');
  setT(getT() + DAY); const tr = coroaTr(); rkRec().tr = 50; Math.random = () => 0.99; popDoencaDia(); Math.random = _r; ok(R.peste && R.peste.acao === 'quarentena' && popQuar(), 'o rei, sem ouro para remédio, decretou quarentena');
  const tav = PROPS.find(P0 => P0.wk === 'tavern'); ok(calFechado(tav) && calVisMul() === 0, 'na quarentena a taverna fecha e não entram visitantes');
  ok(typeof crRec !== 'function' || crRec().l.some(e => e.k === 'peste'), 'a peste entra na crônica');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
