/* Magia, rodada 2, etapa 4 (v1.301.0): raio do Dreno de Vida — quem está perto é avisado enquanto o canal dura. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = () => { }; tell = () => { }; near = (x, y, m) => { if (m && m.t === 'drenofx') env.push(m); };
  initNpcs(); estateLoad(); ESC.dia = () => 1500; ESC.hora = () => 10;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1; escDe(M).n.oc_necro = 6;
  for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80; for (const k in S.monsters) delete S.monsters[k];
  const ids = new Set(Object.keys(S.monsters)); spawnAt('orc', 302.5, 300.5); const o = S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; o.hp = 99999;
  try {
  S.invT = now_() - 100; invTick(now_()); ok(env.length === 0, 'sem canal aberto, nenhum aviso de raio');
  M.pcd = {}; M.mp = M.maxMp; hostOnClient('M', { t: 'pskill', id: 'dreno', tx: o.x, ty: o.y, a: 0 }); ok(!!M.dreno, 'canal aberto no orc');
  M._drfxT = 0; S.invT = now_() - 100; invTick(now_()); ok(env.length === 1 && env[0].by === 'M' && env[0].k === 'm' && env[0].id === o.id, 'o raio é avisado a quem está perto, com mago e alvo');
  S.invT = now_() - 100; invTick(now_()); ok(env.length === 1, 'no máximo um aviso a cada 300 ms');
  M.dreno = null; M._drfxT = 0; S.invT = now_() - 100; invTick(now_()); ok(env.length === 1, 'fechado o canal, os avisos param');
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
