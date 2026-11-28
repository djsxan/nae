/* Retrato dos menus da Casa de Veludo e do Clube (velMenu): em situações fixas (hora do dia e o que o jogador tem),
   chama o menu de cada funcionário e grava todas as mensagens que ele manda ao jogador (menu, falas, extras).
   Determinístico (tools/carregar-jogo.js). Antes e depois de mexer nos embrulhos do velMenu, o diff tem de ser vazio.
   Uso: node tools/retrato-menus.js > saida.txt */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
  let H = 22; empHour = () => H;
  const step = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } }
    for (const fn of [() => npcTick(getT(), 0.1), () => empTick(getT()), () => mageTick(getT())]) try { fn(); } catch (e) { } } };
  initNpcs(); estateLoad(); step(200);
  for (let i = 0; i < 12 && vlClosed(); i++) { setT(getT() + ESTATE_DAY_MS); step(20); }   /* um dia em que a casa não está fechada para um lorde */
  const b = velB('velvet'), L2W = (u, v) => localToWorld(b, u, v);
  const p = S.players.HOST = { id: 'HOST', name: 'Retratista', cls: 'knight', x: 0, y: 0, z: 0, dir: 0, lvl: 20, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 100000, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  [p.x, p.y] = L2W(3.6, 7.9);
  const staff = VEL_STAFF.filter(t => t.menu);
  const perto = T => { const n = S.npcs[T.id]; if (n) { p.x = n.x + 0.6; p.y = n.y; p.fl = n.fl || 0; p.fb = n.fb ?? -1; return n; } return { id: T.id, name: T.name, x: p.x, y: p.y, fl: 0, fb: -1 }; };
  const acao = (m, idPerto) => { if (idPerto) perto({ id: idPerto }); sent.length = 0; try { hostOnClient('HOST', m); } catch (e) { out.push('  (ação ' + m.a + ' falhou: ' + e.message + ')'); } step(30); const r = sent.filter(q => q.text || q.txt || q.t === 'say').map(q => (q.t || '') + ':' + String(q.text || q.txt || q.say || '').slice(0, 90)); out.push('  ação ' + m.a + ' -> ' + (r.join(' / ') || '(sem resposta)')); };
  const fotografar = rotulo => { step(50); out.push('== ' + rotulo + ' (H=' + H + ', ouro ' + p.gold + ')');
    for (const T of staff) { const n = perto(T); sent.length = 0; let erro = '';
      try { velMenu(p, T, n); } catch (e) { erro = ' ERRO ' + e.message; }
      const msgs = sent.filter(m => !m._to || m._to === 'HOST').map(m => JSON.stringify(m, (k, v) => typeof v === 'number' ? r3(v) : v));
      out.push('  ' + T.id + ' [' + T.menu + ']' + erro + ' -> ' + (msgs.length ? msgs.join(' | ') : '(nada)')); } };
  for (const h of [10, 19, 22, 2]) { H = h; fotografar('cliente comum'); }
  H = 22; velRec().pass[estOwner(p)] = estDay(); fotografar('com passe do clube');
  secGive(p, 'valcarne', 'plan', 'retrato'); secGive(p, 'draemor', 'gold', 'retrato'); secGive(p, 'moranthe', 'affair', 'retrato'); fotografar('com segredos e um pecado (caso)');
  acao({ t: 'vel', a: 'room', k: vlRooms()[0].k }, 'vl_mirela'); fotografar('com quarto alugado');
  acao({ t: 'vel', a: 'suite' }, 'vl_mirela'); fotografar('com a suíte');
  { const c = VL2.booths.findIndex((q, i) => vlBoothSt(i, p) === 'livre'); out.push('  (reservado livre: ' + c + ')'); acao({ t: 'vel', a: 'booth', c }, 'vl_mirela'); } fotografar('com reservado');
  acao({ t: 'vel', a: 'company', id: 'vl_lis' }, 'vl_lis'); fotografar('com companhia paga');
  acao({ t: 'vel', a: 'vl9buy' }, 'vl_ysolde'); fotografar('dono da Casa de Veludo, 22h');
  H = 10; fotografar('dono da Casa de Veludo, 10h');
  console.log(out.join(String.fromCharCode(10)));
})();`);
