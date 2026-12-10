/* Magia, rodada 2, etapa 3 (v1.300.0): ícones de estado sobre o alvo — o servidor manda os estados de quem está perto. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = {};
  Net.toOne = (id, m) => { if (m && m.t === 'ests') (env[id] = env[id] || []).push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; tell = () => { }; near = () => { };
  initNpcs(); estateLoad();
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); hostOnClient('K', { t: 'hello', name: 'Kael', cls: 'knight', lvl: 14, skin: '', ver: VERSION }); hostOnClient('L', { t: 'hello', name: 'Longe', cls: 'knight', lvl: 14, skin: '', ver: VERSION });
  const M = S.players.M, K = S.players.K, L = S.players.L; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(K, { x: 302.5, y: 300.5, fl: 0, fb: -1 }); Object.assign(L, { x: 380.5, y: 380.5, fl: 0, fb: -1 });
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80; for (const k in S.monsters) delete S.monsters[k];
  const manda = () => { for (const k in env) delete env[k]; S.estuiT = 0; estuiEnvia(Date.now()); }, de = (id) => (env[id] || []).slice(-1)[0];
  try {
  manda(); ok(!de('M') && !de('K'), 'sem estado por perto, nada é enviado');
  const o = nasce('orc', 304.5, 300.5); estPoe(o, 'oil', 0, M); estPoe(o, 'wet', 0, M); manda();
  { const m = de('M'), l = m && m.l.find(a => a[0] === 'm' && a[1] === o.id); ok(l && l[2].length === 2 && l[2].some(q => q[0] === 'oil' && q[1] > 11000 && q[1] <= 12000) && l[2].some(q => q[0] === 'wet'), 'orc oleado e molhado: os dois estados chegam com o tempo que falta'); ok(de('K') && de('K').l.length === 1, 'quem está perto também recebe'); ok(!de('L'), 'quem está longe não recebe'); }
  { const m = de('M').l[0][2].map(q => q[0]); ok(m.indexOf('wet') < m.indexOf('oil'), 'a ordem dos selos é fixa'); }
  o._burnT = now_() + 3000; manda(); ok(de('M').l[0][2].some(q => q[0] === 'burn'), 'os campos antigos (em chamas) também contam');
  estPoe(K, 'poison', 0, M); manda(); ok(de('M').l.some(a => a[0] === 'p' && a[1] === 'K' && a[2][0][0] === 'poison'), 'jogador envenenado aparece'); ok(de('K').l.some(a => a[0] === 'p' && a[1] === 'K'), 'e ele vê o próprio estado');
  K.buffs = K.buffs || {}; K.buffs.iluInv = now_() + 5000; manda(); ok(!de('M').l.some(a => a[0] === 'p' && a[1] === 'K') && de('K').l.some(a => a[1] === 'K'), 'jogador invisível não entrega a posição pelos selos (só ele vê)'); K.buffs.iluInv = 0; estTira(K, 'poison');
  { const n = Object.values(S.npcs).find(q => !q.transient && !q.dead && q.court !== 'escola'); Object.assign(n, { x: 301.5, y: 302.5, fl: 0, fb: -1 }); estPoe(n, 'mud', 0, M); manda(); ok(de('M').l.some(a => a[0] === 'n' && a[1] === n.id && a[2].some(q => q[0] === 'mud')), 'morador enlameado aparece'); n.fl = 1; manda(); ok(!de('M').l.some(a => a[0] === 'n'), 'em outro andar não aparece'); n.fl = 0; estTira(n, 'mud'); n.x += 80; }
  for (const k of ['oil', 'wet', 'burn']) estTira(o, k); manda(); ok(de('M') && de('M').l.length === 0, 'acabados os estados, uma lista vazia limpa os selos'); manda(); ok(!de('M'), 'e depois o envio para');
  ok(ESTUI.ordem.length === 8 && ESTUI.ordem.every(k => EST.dur[k] && ESTUI_FIG[k] && ESTUI_COR[k]), 'os oito estados têm selo desenhado');
  ok(!/fillText|strokeText/.test(Object.values(ESTUI_FIG).map(String).join('')), 'os selos não têm texto');
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
