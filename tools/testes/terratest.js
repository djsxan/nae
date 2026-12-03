/* Simulação da cidade, etapa C (02/12): terras das casas — produção, renda, incêndio (crime), saque, disputa pela força
   (calculada e com soldados de verdade), justiça do rei, doação de terras da Coroa e casos da audiência do rei jogador. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__hr = () => Number(process.hrtime.bigint()) / 1e6;
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  const _sys = sys; sys = t => { msgs.push(t); };
  const passo = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } } };
  const hora = h => { const d = Math.floor(getT() / ESTATE_DAY_MS); setT(d * ESTATE_DAY_MS + ((h - 12 + 24) % 24) / 24 * ESTATE_DAY_MS); };   /* fase 0 do dia = meio-dia */
  initNpcs(); estateLoad(); const T = terraRec(), H = hRec();
  /* 1. donos iniciais */
  const donos = T.f.map(f => f.dono); ok(T.f.length === 8 && donos.filter(d => d === 'crown').length === 3 && new Set(donos.filter(d => d !== 'crown')).size === 5, '8 fazendas: 5 das casas (uma de cada) e 3 da Coroa');
  /* 2. colheita entra no celeiro */
  const C = celRec(); C.wheat = 0; C.flour = 0; for (let h = 0; h < 24; h++) terraHora(); ok(C.wheat >= 8 * TERRA.prod * 0.4 - 8, 'um dia de colheita das 8 fazendas entrou no celeiro (' + Math.round(C.wheat) + ' de trigo)');
  /* 3. renda das casas */
  const g0 = H.st.valcarne.gold; for (const f of T.f) f.hoje = TERRA.prod; const _r = Math.random; Math.random = () => 0.99; terraDia(); Math.random = _r; ok(H.st.valcarne.gold === g0 + 1, 'a colheita rende ouro à casa (' + g0 + ' -> ' + H.st.valcarne.gold + ')');
  /* 4. incêndio sem testemunha */
  hostOnClient('F', { t: 'hello', name: 'Incendiario', cls: 'archer', lvl: 8, skin: '', ver: VERSION }); const P = S.players.F; const iv = T.f.findIndex(f => f.dono === 'valcarne'), [fx, fy] = ARR.farms[iv];
  Object.assign(P, { x: fx + 2.5, y: fy + 0.5, fl: 0 }); for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, P.x, P.y) < 14) { n.x += 40; }
  hora(14); terraMsg(P, { f: iv, a: 'fogo' }); passo(60); ok(!(T.f[iv].ate > estDay()), 'de dia não dá para incendiar');
  const st0 = H.st.valcarne.power; H.st.valcarne.power = 10; hora(23); terraMsg(P, { f: iv, a: 'fogo' }); passo(Math.ceil(TERRA.fogoMs / 100) + 2);
  ok(T.f[iv].ate === estDay() + TERRA.queimaDias && !terraProduz(iv), 'à noite a plantação queima e fica ' + TERRA.queimaDias + ' dias sem produzir');
  ok(msgs.some(t => /Ninguém viu/.test(t)) && !P.arsonUntil, 'ninguém viu: não é crime (sem guarda nem testemunha)');
  /* 5. incêndio com testemunha: crime grave, procurado ao entrar na cidade */
  const ib = T.f.findIndex(f => f.dono === 'draemor'), [bx, by] = ARR.farms[ib]; Object.assign(P, { x: bx + 2.5, y: by + 0.5 }); const w = Object.values(S.npcs).find(n => !n.transient && !n.dead && n.kind !== 'guard'); Object.assign(w, { x: P.x + 3, y: P.y, fl: 0, sleeping: false });
  const sen0 = P.sentence || 0; terraMsg(P, { f: ib, a: 'fogo' }); passo(Math.ceil(TERRA.fogoMs / 100) + 2); ok(T.f[ib].ate > estDay() && P.sentence > sen0 && P.arsonUntil > Date.now() && T.acus.some(a => a.quem === 'Incendiario'), 'visto incendiando: crime grave, pena e acusação guardada');
  Object.assign(P, { x: CENTER + 2, y: CENTER + 26 }); P.wanted = 0; terraTick(Date.now()); ok(P.wanted > Date.now(), 'ao entrar na cidade, o incendiário fica procurado');
  H.st.valcarne.power = st0;
  /* 6. saque de bandidos em fazenda sem guarda */
  T.f.forEach(f => { f.ate = 0; f.saque = -1; }); for (const h of HOUSES) H.st[h.id].power = 10; Math.random = () => 0.01; T.bat = { f: 0, a: 'x', d: 'y', dia: 9e9, on: 0 }; const ot = T.next; T.next = 9e9; terraDia(); Math.random = _r; T.bat = null; T.next = ot;
  ok(T.f.some(f => f.saque === estDay() + 1) && msgs.some(t => /saquearam/.test(t)), 'bandidos saqueiam fazenda sem guarda');
  /* 7. disputa pela força, calculada (sem jogador perto) */
  T.f.forEach(f => { f.ate = 0; f.saque = -1; }); const fa = T.f.findIndex(f => f.dono === 'moranthe'); H.st.draemor.power = 80; H.st.moranthe.power = 20; H.st.draemor.rel.moranthe = -70; H.st.moranthe.rel.draemor = -70; T.next = 0;
  Math.random = () => 0.01; terraDisputa(); Math.random = _r; ok(T.bat && T.bat.a === 'draemor' && T.bat.d === 'moranthe' && msgs.some(t => /amanhã/.test(t)), 'Draemor (−70 com Moranthe, mais forte) marca o ataque com notícia na véspera');
  T.bat.f = fa; S.players = {}; const at0 = T.bat.at; setT(at0 - 60000); terraBatTick(Date.now()); ok(!T.bat.on, 'antes da hora marcada a batalha não começa'); setT(at0 + 100); ok(Math.round(resHour()) === TERRA.disputaHora, 'a hora marcada é ' + TERRA.disputaHora + 'h'); terraBatTick(Date.now()); ok(T.bat.on && T.bat.ra > T.bat.rd, 'no dia seguinte às 10h começa: ' + T.bat.ra + ' x ' + T.bat.rd);
  for (let k = 0; k < 40 && T.bat; k++) { setT(getT() + TERRA.absMs + 10); terraBatTick(Date.now()); }
  ok(!T.bat && T.f[fa].dono === 'draemor' && T.pet.some(p => p.perdeu === 'moranthe' && !p.done), 'a luta calculada terminou: Draemor ficou com a terra e Moranthe pediu justiça');
  /* 8. justiça do rei NPC */
  const cr0 = H.st.draemor.crown; setT(getT() + ESTATE_DAY_MS); Math.random = () => 0.01; terraJustica(); Math.random = _r; ok(T.f[fa].dono === 'moranthe' && H.st.draemor.crown < cr0, 'o rei mandou devolver: a terra voltou e a Draemor perdeu favor');
  /* 9. batalha com soldados de verdade e um jogador perto (C7: o peso no servidor) */
  T.next = 0; T.bat = { f: fa, a: 'draemor', d: 'moranthe', dia: estDay(), on: 0, sides: {} }; hora(11); terraBatTick(Date.now());
  hostOnClient('L', { t: 'hello', name: 'Lutador', cls: 'knight', lvl: 10, skin: '', ver: VERSION }); const Lp = S.players.L; const [ax, ay] = ARR.farms[fa]; Object.assign(Lp, { x: ax + 3, y: ay + 3, fl: 0 }); Lp.hp = Lp.maxHp * 50;
  setT(getT() + 300); terraBatTick(Date.now()); const sa = Object.values(S.npcs).filter(n => n.tbat && !n.dead); ok(sa.length === T.bat.ra + T.bat.rd || sa.length > 8, 'com jogador perto, os soldados aparecem (' + sa.length + ')');
  const alvo = sa.find(n => n.side === 'a'); npcDamage(alvo, 30, Lp); ok(T.bat.sides.lutador === 'd' || T.bat.sides[estOwner(Lp)] === 'd', 'bater num soldado da atacante põe o jogador do lado da defesa');
  let tot = 0, nn = 0, mx = 0; for (let k = 0; k < 600 && T.bat; k++) { setT(getT() + 100); const a = __hr(); terraBatTick(Date.now()); const d = __hr() - a; tot += d; nn++; mx = Math.max(mx, d); }
  out.push('     batalha com soldados: ' + nn + ' passos, ' + (tot / nn).toFixed(2) + ' ms por passo em média (máximo ' + mx.toFixed(1) + ' ms)' + (T.bat ? ' · ainda lutando' : ' · terminou')); ok(tot / nn < 8, 'a batalha de verdade pesa pouco no servidor (< 8 ms por passo)');
  if (T.bat) { setT(getT() + TERRA.maxMs); terraBatTick(Date.now()); } ok(!T.bat && !Object.values(S.npcs).some(n => n.tbat && !n.dead), 'a batalha termina e os soldados vão embora');
  /* 10. o rei NPC dá terra da Coroa à casa de mais favor */
  const crs = terraDe('crown').length; H.st.solmire.crown = 80; Math.random = () => 0.01; setT(Math.ceil(getT() / (7 * ESTATE_DAY_MS)) * 7 * ESTATE_DAY_MS + 100); terraDoacaoNPC(); Math.random = _r; ok(terraDe('crown').length === crs - 1 && terraDe('solmire').length >= 2, 'o rei NPC deu uma terra da Coroa à Solmire (mais favor)');
  /* 11. audiência do rei jogador: petição de terra e doação */
  T.pet.push({ f: fa, ganhou: 'thornvale', perdeu: 'moranthe', dia: estDay() - 1 }); const L = rkMakeCases(); const ct = L.find(c => c.k === 'terra'), cd = L.find(c => c.k === 'doar');
  ok(ct && cd && cd.o.length >= 3, 'a audiência traz a petição de terra e a doação das terras da Coroa');
  const fi = cd.fi, op = cd.o.findIndex(o => o[2] === 'valcarne'); rkResolve(cd, op, false); ok(T.f[fi].dono === 'valcarne', 'o rei jogador deu a terra da Coroa à Valcarne');
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
