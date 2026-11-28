/* Retrato determinístico da Casa de Veludo.
   Carrega TODOS os arquivos do index.html, na ordem real, num contexto vm com tempo, sorteio e temporizadores fixos,
   simula o servidor em várias horas da noite com um jogador dentro e grava o estado da casa em cada ponto.
   Uso: node tools/retrato.js > saida.txt  (compare duas saídas com diff: tem de ser idêntico). */
const { carregarJogo } = require('./carregar-jogo');
const { ctx, vm, order, loadErr, worldHash, sent, timers } = carregarJogo({ swap: process.env.SWAP });
console.log('ARQUIVOS ' + order.length + ' | falhas ao carregar: ' + loadErr.length);
for (const e of loadErr) console.log('  carga ' + e);
console.log('MAPA ' + worldHash);
const sim = `
(function(){ const out = []; const r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
  let H = 20; empHour = () => H;
  const step = n => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { out.push('timer erro ' + e.message); } }
    for (const [nm, fn] of [['npc', () => npcTick(getT(), 0.1)], ['emp', () => empTick(getT())], ['mage', () => mageTick(getT())]]) try { fn(); } catch (e) { out.push(nm + ' erro ' + String(e.message).slice(0, 80)); } } };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 5000, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true };
  initNpcs(); estateLoad();
  const b = velB('velvet'), L2W = (u, v) => localToWorld(b, u, v); const c = mk('Cliente', ...L2W(3.6, 7.9));
  const snap = tag => { const ids = Object.keys(S.npcs).filter(id => /^vl|^h_|^praz/.test(id) || (S.npcs[id].fb === BUILDINGS.indexOf(b))).sort();
    out.push('== ' + tag + ' H=' + H + ' npcs=' + ids.length + ' sent=' + sent.length);
    for (const id of ids) { const n = S.npcs[id]; out.push('  ' + id + ' ' + [r3(n.x), r3(n.y), n.fl || 0, n.sitting ? 1 : 0, n.dir, n.walking ? 'w' : '', n.downed ? 'D' : '', n.anim || '', n.vw ? n.vw.ph : ''].join(' ')); }
    const keys = Object.keys(S).filter(k => /^vl|^vel|^l15|^af/.test(k)).sort(); for (const k of keys) { let s; try { s = JSON.stringify(S[k], (kk, v) => typeof v === 'number' ? r3(v) : v); } catch (e) { s = '?'; } out.push('  S.' + k + ' ' + (s || '').slice(0, 400)); }
    const types = {}; for (const m of sent.splice(0)) types[m.t] = (types[m.t] || 0) + 1; out.push('  msgs ' + JSON.stringify(types)); };
  for (const h of [20, 22, 0, 2, 4, 6, 8]) { H = h; step(300); snap('noite'); }
  H = 22; step(100); const li = S.npcs.vl_lis; if (li) { c.x = li.x + 1; c.y = li.y; }
  for (const a of [{ t: 'vel', a: 'company', id: 'vl_lis' }, { t: 'vel', a: 'drink' }, { t: 'vel', a: 'booth', c: 0 }]) { try { hostOnClient('Cliente', a); } catch (e) { out.push('acao erro ' + a.a + ' ' + e.message); } step(150); snap('acao ' + a.a); }
  console.log(out.join(String.fromCharCode(10))); })();`;
ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
try { vm.runInContext(sim, ctx, { filename: 'sim' }); } catch (e) { console.log('SIM ERRO ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
