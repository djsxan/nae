/* Retrato dos gestos de afeto (affTick e companhia): gestos entre DOIS jogadores em pé, sentados e deitados na mesma
   cama, um gesto com NPC (companhia da Casa de Veludo), recusa e mãos dadas andando. Para cada caso grava o estado de
   afeto dos dois, posições, efeitos (buffs) e as mensagens que cada um recebeu. Determinístico (tools/carregar-jogo.js).
   Uso: node tools/retrato-afeto.js > saida.txt   (antes e depois de mexer no affTick, o diff tem de ser vazio) */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
  /* captura o que vai para cada jogador (não há rede no retrato) */
  Net.toOne = (id, m) => sent.push(Object.assign({ _to: id }, m)); Net.toAll = m => sent.push(Object.assign({ _to: '*' }, m)); Net.toOthers = (ex, m) => sent.push(Object.assign({ _to: '*-' + ex }, m));
  let H = 14; empHour = () => H;
  const step = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } }
    for (const fn of [() => npcTick(getT(), 0.1), () => empTick(getT()), () => mageTick(getT())]) try { fn(); } catch (e) { out.push('  tick erro ' + String(e.message).slice(0, 80)); } } };
  initNpcs(); estateLoad(); step(100);
  const mk = (id, name, x, y) => S.players[id] = { id, name, cls: 'knight', x, y, z: 0, fl: 0, fb: -1, dir: 0, lvl: 20, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 5000, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, sex: 'f' };
  const A = mk('HOST', 'Ana', 0, 0), B = mk('P2', 'Bento', 0, 0); B.sex = 'm';
  const afs = p => p.aff ? [p.aff.k, p.aff.ctx || 'stand', p.aff.lead ? 'conduz' : 'segue', p.aff.w].join('/') : '-';
  const bf = p => Object.keys(p.buffs || {}).filter(k => p.buffs[k] > getT()).sort().join(',') || '-';
  const msgsDe = id => { const c = {}; for (const m of sent) if (m._to === id || m._to === '*') c[m.t] = (c[m.t] || 0) + 1; return Object.keys(c).sort().map(k => k + (c[k] > 1 ? 'x' + c[k] : '')).join(' '); };
  const falas = () => sent.filter(m => m.t === 'err' || m.t === 'info' || m.t === 'chat').map(m => m._to + ':' + String(m.text || '').slice(0, 70)).slice(0, 3).join(' / ');
  const foto = rot => out.push('  ' + rot + ' | Ana ' + afs(A) + ' (' + [r2(A.x), r2(A.y), A.dir, A.sit || '', A.sleep ?? ''].join(' ') + ') bf ' + bf(A) + ' | Bento ' + afs(B) + ' (' + [r2(B.x), r2(B.y), B.dir, B.sit || '', B.sleep ?? ''].join(' ') + ') bf ' + bf(B) + ' | msgs Ana[' + msgsDe('HOST') + '] Bento[' + msgsDe('P2') + ']' + (falas() ? ' | ' + falas() : ''));
  const gesto = (k, aceita = true) => { sent.length = 0; A._affAsk = {}; try { hostOnClient('HOST', { t: 'aff', a: 'ask', k, id: 'P2' }); } catch (e) { out.push('  ask erro ' + e.message); }
    try { hostOnClient('P2', { t: 'aff', a: 'ans', id: 'HOST', ok: aceita ? 1 : 0 }); } catch (e) { out.push('  ans erro ' + e.message); }
    step(25); foto(k + (aceita ? '' : ' (recusa)')); sent.length = 0; try { hostOnClient('HOST', { t: 'aff', a: 'stop' }); } catch (e) { } step(15); };
  /* em pé, numa rua da cidade */
  out.push('== em pé (rua)'); for (const p of [A, B]) { p.sit = null; p.sleep = null; } A.x = CENTER + 2; A.y = CENTER + 20; B.x = A.x + 0.9; B.y = A.y;
  for (const k of ['hand', 'hug', 'hold', 'kissF', 'kissM', 'kissH', 'sBackH', 'sFore', 'sDance', 'sHandK']) { B.x = A.x + 0.9; B.y = A.y; gesto(k); }
  gesto('kissM', false);
  /* mãos dadas andando: Ana conduz e anda 3 casas */
  sent.length = 0; A._affAsk = {}; hostOnClient('HOST', { t: 'aff', a: 'ask', k: 'hand', id: 'P2' }); hostOnClient('P2', { t: 'aff', a: 'ans', id: 'HOST', ok: 1 }); step(10);
  for (let i = 0; i < 6; i++) { A.x += 0.5; A.lastMv = getT(); step(5); } foto('hand andando 3 casas'); hostOnClient('HOST', { t: 'aff', a: 'stop' }); step(10);
  /* sentados lado a lado */
  const seats = WORLD.seats || []; let sa = -1, sb = -1;
  for (let i = 0; i < seats.length && sa < 0; i++) for (let j = i + 1; j < seats.length; j++) { const s = seats[i], t = seats[j]; if ((s.fl || 0) || (t.fl || 0)) continue; const d = Math.hypot(s.x - t.x, s.y - t.y); if (d > 0.6 && d < 1.3) { sa = i; sb = j; break; } }
  out.push('== sentados (assentos ' + sa + ' e ' + sb + ')');
  if (sa >= 0) { const sit = (p, id, si) => { p.sleep = null; p.x = seats[si].x; p.y = seats[si].y; hostOnClient(id, { t: 'sit', on: 1, s: si }); };
    for (const k of ['sShoulder', 'sHug', 'sKiss', 'sHand', 'sBelly', 'sLap', 'sLapK', 'sLean', 'sKissF2', 'sLapMe', 'sLapMeK', 'tLapH', 'tWhis']) { sit(A, 'HOST', sa); sit(B, 'P2', sb); step(3); gesto(k); } }
  /* deitados na mesma cama de casal */
  const bi = BEDS.findIndex(b => (b.w || 1) >= 2 && !b.apt && !b.vlRoom && !(b.fl || 0)); const bd = BEDS[bi];
  out.push('== deitados (cama ' + bi + ')');
  if (bd) { const deita = (p, id) => { p.sit = null; p.x = bd.x; p.y = bd.y; p.fl = 0; hostOnClient(id, { t: 'sleep', on: 1, b: bi }); };
    const aoLado = () => { hostOnClient('P2', { t: 'sleep', on: 0 }); B.sleep = null; B.sit = null; B.fl = 0; B.x = bd.x + 0.8; B.y = bd.y; };
    for (const k of ['bHold', 'bKiss', 'bBelly', 'bLap', 'bLapK', 'bLapMe', 'bLapMeK', 'bTop', 'bTopMe']) { deita(A, 'HOST'); aoLado(); step(3); gesto(k); }
    out.push('== os dois já deitados na mesma cama');
    for (const k of ['bHold', 'bKiss', 'bBelly', 'bLap', 'bLapK', 'bLapMe', 'bLapMeK', 'bTop', 'bTopMe']) { deita(A, 'HOST'); deita(B, 'P2'); step(3); gesto(k); }
    for (const [p, id] of [[A, 'HOST'], [B, 'P2']]) { hostOnClient(id, { t: 'sleep', on: 0 }); p.sleep = null; } }
  /* com NPC: companhia da Casa de Veludo, à noite */
  out.push('== com NPC (companhia do Veludo)'); H = 22; step(100); for (let i = 0; i < 12 && vlClosed(); i++) { setT(getT() + ESTATE_DAY_MS); step(20); }
  const li = S.npcs.vl_lis; if (li) { A.x = li.x + 0.7; A.y = li.y; A.fl = li.fl || 0; A.fb = li.fb ?? -1; A.gold = 5000; sent.length = 0; hostOnClient('HOST', { t: 'vel', a: 'company', id: 'vl_lis' }); step(20);
    const n = S.npcs.vl_lis; if (n) { A.x = n.x + 0.7; A.y = n.y; A.fl = n.fl || 0; A.fb = n.fb ?? -1; } sent.length = 0; A._affAsk = {}; hostOnClient('HOST', { t: 'aff', a: 'ask', k: 'hug', id: 'vl_lis' }); step(25);
    out.push('  hug com Lis | Ana ' + afs(A) + ' bf ' + bf(A) + ' | Lis ' + (n && n.aff ? n.aff.k + '/' + (n.aff.w || '') : '-') + ' | msgs Ana[' + msgsDe('HOST') + ']' + (falas() ? ' | ' + falas() : '')); }
  else out.push('  (Lis não está na casa)');
  console.log(out.join(String.fromCharCode(10)));
})();`);
