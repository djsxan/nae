/* Retrato das mensagens da Casa de Veludo e do Clube (velMsg): numa noite fixa, o jogador manda cada ação do velMsg
   (as da base e as de todos os embrulhos: clube, segredos, Corvin, quartos, suíte, reservado, bebidas, bandeja, festa,
   mesa dividida, Jade, lap dance, copinhos, área VIP, comprar a casa...) perto de quem a atende, primeiro como cliente
   comum e depois como dono da casa. Grava, para cada ação, todas as mensagens enviadas ao jogador, o ouro e um resumo
   do estado do jogador e da casa. Determinístico (tools/carregar-jogo.js). Antes e depois de mexer nos embrulhos
   do velMsg, o diff tem de ser vazio.   Uso: node tools/retrato-mensagens.js > saida.txt */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v, js = o => JSON.stringify(o, (k, v) => typeof v === 'number' ? r3(v) : v);
  let H = 22; empHour = () => H;
  const step = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } }
    for (const fn of [() => npcTick(getT(), 0.1), () => empTick(getT()), () => velTick(getT()), () => affTick(getT())]) try { fn(); } catch (e) { } } };
  initNpcs(); estateLoad(); step(200);
  for (let i = 0; i < 12 && vlClosed(); i++) { setT(getT() + ESTATE_DAY_MS); step(20); }
  const b = velB('velvet'), L2W = (u, v) => localToWorld(b, u, v);
  const p = S.players.HOST = { id: 'HOST', name: 'Retratista', cls: 'knight', x: 0, y: 0, z: 0, dir: 0, lvl: 20, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 100000, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, feats: {}, prof: {}, sheathed: true, fl: 0, fb: -1, voc: 1 };
  [p.x, p.y] = L2W(3.6, 7.9);
  const perto = id => { const n = id && S.npcs[id]; if (n) { p.x = n.x + 0.6; p.y = n.y; p.fl = n.fl || 0; p.fb = n.fb ?? -1; } };
  const estado = () => js({ ouro: p.gold, rest: p.vlRest ? 1 : 0, visita: p.vlVisit ? Object.keys(p.vlVisit).sort() : 0, aff: p.aff ? [p.aff.w, p.aff.k] : 0, sec: typeof secList === 'function' ? secList(p).length : 0, bet: p.vlBet || 0, dz: p.dzl ? 1 : 0, vl5: S.vl5 ? Object.keys(S.vl5).length : 0, tray: S.vlTrayRun ? 1 : 0, vip: p.vl15vip || 0 });
  const acao = (m, id, rot) => { perto(id); sent.length = 0; let erro = ''; try { hostOnClient('HOST', Object.assign({ t: 'vel' }, m)); } catch (e) { erro = ' ERRO ' + e.message; } step(40);
    const msgs = sent.filter(q => !q._to || q._to === 'HOST').map(q => js(q)); out.push('  ' + (rot || m.a) + (id ? ' @' + id : '') + erro + ' -> ' + (msgs.length ? msgs.join(' | ') : '(nada)') + ' · ' + estado()); };
  const roda = rotulo => { out.push('== ' + rotulo + ' (H=' + H + ')');
    acao({ a: 'talk', id: 'vl_mirela' }, 'vl_mirela'); acao({ a: 'talk', id: 'cl_anselmo' }, 'cl_anselmo');
    acao({ a: 'pay' }, 'cl_anselmo'); acao({ a: 'bet', amt: CLUB_BETS[0] }, 'cl_hugo'); step(40);
    acao({ a: 'wine' }, 'vl_jade');
    acao({ a: 'buy' }, 'vl_ysolde'); acao({ a: 'sell', i: 0 }, 'vl_ysolde'); acao({ a: 'rsbuy' }, 'vl_ysolde');
    acao({ a: 'rumor', i: 0 }, 'vl_ysolde'); acao({ a: 'cv', op: 'sell', i: 0 }, 'vl_ysolde'); acao({ a: 'bmopen' }, 'vl_ysolde'); acao({ a: 'bm', i: 0 }, 'vl_ysolde');
    acao({ a: 'room', k: vlRooms()[0].k }, 'vl_mirela'); acao({ a: 'tea' }, 'vl_mirela');
    { const c = VL2.booths.findIndex((q, i) => vlBoothSt(i, p) === 'livre'); acao({ a: 'booth', c }, 'vl_mirela', 'booth ' + c); }
    acao({ a: 'guests' }, 'vl_mirela'); acao({ a: 'close' }, 'vl_mirela'); acao({ a: 'down' }, 'vl_c1');
    acao({ a: 'suite' }, 'vl_mirela'); acao({ a: 'sguests' }, 'vl_mirela');
    acao({ a: 'company', id: 'vl_lis' }, 'vl_lis'); step(80);
    acao({ a: 'drink' }, 'vl_jade'); acao({ a: 'drink', ok: 1 }, 'vl_jade', 'drink ok');
    acao({ a: 'tray' }, 'vl_jade'); step(60); acao({ a: 'dismiss8' }, 'vl_jade');
    acao({ a: 'call8g', id: 'vl_lis' }, 'vl_mirela'); acao({ a: 'call8' }, 'vl_mirela'); acao({ a: 'order8' }, 'vl_jade');
    acao({ a: 'party' }, 'vl_mirela'); acao({ a: 'p6', k: 'kiss' }, 'vl_mirela');
    for (const a of ['vl7req', 'vl7c', 'vl7p', 'vl7n', 'vl7d', 'vl7ans']) acao({ a, i: 0, id: 'vl_lis' }, 'vl_mirela');
    acao({ a: 'lap8' }, 'vl_mirela'); step(60);
    acao({ a: 'cup11' }, 'vl_jade'); acao({ a: 'sip11' }, 'vl_jade');
    acao({ a: 'vl15vip' }, 'vl_mirela');
    acao({ a: 'nada-disso' }, 'vl_mirela');
    p.vlRest = null; p.aff = null; p.dzl = null; };
  secGive(p, 'valcarne', 'plan', 'retrato'); secGive(p, 'draemor', 'gold', 'retrato'); secGive(p, 'moranthe', 'affair', 'retrato');
  roda('cliente comum');
  acao({ a: 'vl9buy' }, 'vl_ysolde'); acao({ a: 'vl9take' }, 'vl_ysolde');
  roda('dono da Casa de Veludo');
  H = 10; roda('dono, de manhã');
  console.log(out.join(String.fromCharCode(10)));
})();`);
