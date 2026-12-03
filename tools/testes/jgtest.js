/* Simulação da cidade, etapa G (03/12): julgamento — preso por crime grave espera o julgamento das 14h, testemunhas,
   depoimentos e suborno mudam a chance, a Mão julga, duelo judicial, exílio para nobre, marca a ferro, multa, pelourinho. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t); const _r = Math.random;
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } } };
  initNpcs(); estateLoad(); const R = jgRec();
  const novo = (id, nome) => { hostOnClient(id, { t: 'hello', name: nome, cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; p.x = CENTER + 2; p.y = CENTER + 20; return p; };
  const A = novo('A', 'Assassino'), T1 = novo('T', 'Testemunha'), T2 = novo('U', 'Amigo');
  /* 1. assassino preso vai para a cadeia esperando julgamento, não para a guilhotina */
  crimeSentence(A, 'murder'); A.murderer = true; A.downed = { until: Date.now() + 30000 }; const g = Object.values(S.npcs).find(n => n.kind === 'guard'); startLead(g, A, 'stage', Date.now());
  const c = jgCaso(estOwner(A)); ok(c && c.crimes.includes('assassinato') && g.lead && g.lead.dest === 'jail' && !A.condemned, 'o assassino vai à cadeia esperando o julgamento (não à guilhotina)');
  ok(Math.round((((c.at % ESTATE_DAY_MS) / ESTATE_DAY_MS) * 24 + 12) % 24) === JG.hora && c.at - gameNow() >= JG.aviso * BIZ_HOUR_MS, 'julgamento marcado para as ' + JG.hora + 'h, com pelo menos ' + JG.aviso + ' horas de aviso');
  g.lead = null; jailPlayer(A, CRIME_MS.murder); ok(A.jailUntil >= Date.now() + (c.at - gameNow()), 'fica na cela até a hora do julgamento');
  /* 2. testemunhas, depoimentos, suborno */
  const ch0 = jgChance(c); S.wit = S.wit || {}; S.wit.assassino = [{ kind: 'murder', t: Date.now(), vic: 'st_saw', seen: ['st_mine', 'st_farm'] }]; const ch1 = jgChance(c); ok(ch1 > ch0, 'testemunha do crime aumenta a chance de culpa (' + ch0 + ' -> ' + ch1 + ')');
  jgMsg(T1, { a: 'contra', id: c.id }); const ch2 = jgChance(c); jgMsg(T2, { a: 'favor', id: c.id }); jgMsg(T2, { a: 'favor', id: c.id }); const ch3 = jgChance(c); ok(ch2 > ch1 && ch3 < ch2 && c.favor.length === 1, 'depor contra sobe, depor a favor desce (e cada um depõe uma vez)');
  T2.gold = 1000; Math.random = () => 0.99; jgMsg(T2, { a: 'subornar', id: c.id }); Math.random = _r; ok(c.sub && jgChance(c) < ch3, 'suborno aceito pela Mão baixa a chance');
  jgMsg(A, { a: 'lista' }); jgMsg(A, { a: 'contra', id: c.id }); ok(!c.contra.includes(estOwner(A)), 'o acusado não depõe no próprio julgamento');
  /* 3. a Mão julga: culpado vai ao cadafalso */
  setT(getT() + (c.at - gameNow()) + 1000); Math.random = () => 0.01; jgTick(Date.now()); Math.random = _r; ok(c.ver === 'culpado' && A.condemned, 'às 14h a Mão julgou: culpado, a caminho da guilhotina');
  ok(msgs.some(t => /declarado CULPADO/.test(t)) && hRec().news.some(x => /foi julgado/.test(x[1])), 'o veredito sai no chat e nas notícias');
  /* 4. fiança da guilhotina: escapa, mas fica marcado a ferro */
  A.julgCulpado = 1; condemn(A, false); jailPlayer(A, CRIME_MS.murder); ok(A.feats.jm === 1, 'quem escapou da guilhotina pela fiança fica marcado a ferro');
  const n0 = Object.values(S.npcs).find(n => n.kind === 'merchant'); const pm = opPriceMul(n0, A), pn = opPriceMul(n0, T1); ok(pm > pn * 1.15, 'marcado paga 20% a mais nas lojas (' + pn + ' -> ' + pm + ')');
  /* 5. nobre culpado de assassinato: exílio no lugar da guilhotina */
  const N = novo('N', 'Lorde Nobre'); crownRec().titles = crownRec().titles || {}; crownRec().titles[estOwner(N)] = 'lorde'; const cn = jgAbre(N, 'assassinato'); jgVeredito(cn, true, 'teste');
  ok(N.feats.jx > gameNow() && !N.condemned, 'nobre culpado é exilado por ' + JG.exilio + ' dias');
  N.x = CENTER; N.y = CENTER + 12; N.wanted = 0; jgTick(Date.now()); ok(N.wanted > Date.now(), 'exilado que entra na cidade fica procurado');
  /* 6. inocente sai livre; acusação falsa volta contra quem acusou */
  const I = novo('I', 'Inocente'); jgMsg(T1, { a: 'acusar', who: 'Inocente', cr: 'roubo' }); const ci = jgCaso(estOwner(I)); ok(ci && ci.acus === 'Testemunha' && jgChance(ci) <= 0.35, 'acusação sem flagrante começa com pouca chance (' + jgChance(ci) + ')');
  const rep0 = repOf(T1); setT(getT() + (ci.at - gameNow()) + 1000); Math.random = () => 0.99; jgTick(Date.now()); Math.random = _r; ok(ci.ver === 'inocente' && repOf(T1) <= rep0, 'inocente; quem acusou perde fama');
  /* 7. duelo judicial: vencer o Campeão da Coroa é sair inocente */
  const D = novo('D', 'Duelista'); const cd = jgAbre(D, 'incêndio de fazenda'); jgMsg(D, { a: 'duelo', id: cd.id }); ok(cd.duelo === 'eu', 'o acusado de crime grave exige duelo');
  setT(getT() + (cd.at - gameNow()) + 1000); jgTick(Date.now()); const ch = S.npcs.jg_campeao; ok(ch && ch.fight && ch.fight.id === D.id, 'às 14h o Campeão da Coroa entra no salão para o duelo');
  ch.downed = { until: Date.now() + 9999 }; jgTick(Date.now()); ok(cd.ver === 'inocente' && !S.npcs.jg_campeao, 'derrubou o campeão: inocente');
  const D2 = novo('E', 'Perdedor'); const ce = jgAbre(D2, 'traição à coroa'); jgMsg(D2, { a: 'duelo', id: ce.id }); setT(getT() + (ce.at - gameNow()) + 1000); jgTick(Date.now()); D2.downed = { until: Date.now() + 9999 }; jgTick(Date.now()); ok(ce.ver === 'culpado', 'caiu no duelo: culpado');
  /* 8. crimes leves: multa (ou trabalho forçado) e pelourinho para o reincidente */
  const L = novo('L', 'Brigao'); L.gold = 500; L.dano = 40; L.feats = {}; jailPlayer(L, CRIME_MS.assault); ok(L.gold === 420, 'agressão: multa de 2× o dano (80)');
  releasePlayer(L, 'x'); L.gold = 0; L.dano = 60; const j0 = Date.now(); jailPlayer(L, CRIME_MS.assault); ok(L.jailUntil - j0 > CRIME_MS.assault + 2 * JG.turno, 'sem ouro: turnos de trabalho forçado somados à pena');
  releasePlayer(L, 'x'); jailPlayer(L, CRIME_MS.assault); ok(L.pelo && !(L.jailUntil > Date.now()), 'terceira vez: pelourinho na praça em vez da cela');
  passo(Math.ceil(JG.pelo * BIZ_HOUR_MS / 100) + 2); jgTick(Date.now()); ok(!L.pelo && !L.bound, 'depois de 1 hora do jogo sai do pelourinho');
  /* 9. marca e exílio ficam salvos com o herói */
  hostOnClient('Z', { t: 'hello', name: 'Marcado2', cls: 'knight', lvl: 5, skin: '', ver: VERSION, feats: { jm: 1, jx: gameNow() + ESTATE_DAY_MS } }); ok(S.players.Z.feats.jm === 1 && S.players.Z.feats.jx > gameNow(), 'a marca e o exílio voltam com o herói salvo');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
