/* Magia, rodada 2, etapa 2 (v1.299.0): criaturas em 3D — o morto erguido leva o corpo de origem; direção do modelo igual à dos monstros; nada de texto em cima. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], env = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = (x, y, m) => { if (m && m.t === 'servo') env.push(m); };
  initNpcs(); estateLoad(); let dia = 1400; ESC.dia = () => dia; ESC.hora = () => 10;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 14, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; Object.assign(M, { x: 300.5, y: 300.5, fl: 0, fb: -1 }); escTick(Date.now()); escDe(M).torre = 0; M.feats = M.feats || {}; M.feats.oculto = 1; escDe(M).n.oc_necro = 6;
  const t = () => now_(), lanca = (id) => { M.pcd = {}; M.mp = M.maxMp; hostOnClient('M', { t: 'pskill', id, tx: M.x, ty: M.y, a: 0 }); };
  const nasce = (tipo, x, y) => { const ids = new Set(Object.keys(S.monsters)); spawnAt(tipo, x, y); return S.monsters[Object.keys(S.monsters).find(k => !ids.has(k))]; };
  for (const n of Object.values(S.npcs)) if (dist(n.x, n.y, 300, 300) < 40) n.x += 80; for (const k in S.monsters) delete S.monsters[k];
  try {
  { const o = nasce('orc', 302.5, 300.5); killMonster(o, M, 0); lanca('erguer'); const sv = invServos().M; ok(sv && sv.corpo && sv.corpo.mt === 'orc', 'morto erguido de um orc guarda o corpo de orc'); env.length = 0; S.invT = t() - 300; sv.envT = 0; invTick(t()); ok(env.some(m => m.co && m.co.mt === 'orc' && m.n === undefined || (m.co && m.co.mt === 'orc')), 'e o cliente recebe o corpo'); invSome(sv, ''); }
  { const n = Object.values(S.npcs).find(q => !q.transient && !q.dead && q.kind !== 'guard' && q.court !== 'escola'); Object.assign(n, { x: 302.5, y: 300.5, fl: 0, fb: -1 }); n.dead = true; lanca('erguer'); const sv = invServos().M; ok(sv && sv.corpo && sv.corpo.nk === n.kind && sv.corpo.nid === n.id, 'morto erguido de um morador guarda o tipo e o rosto do morador'); invSome(sv, ''); n.dead = false; n.x += 80; }
  { let igual = true; for (let a = 0; a < 16; a++) { const dx = Math.cos(a * Math.PI / 8), dy = Math.sin(a * Math.PI / 8); if (cr3Dir(dx, dy) !== dirFromVecS(dx, dy)) igual = false; } ok(igual, 'direção do modelo igual à regra dos monstros'); }
  ok(typeof cr3Elemental === 'function' && ['fire', 'water', 'wind', 'earth', 'holy'].every(k => INV.el[k]), 'os cinco elementos têm modelo');
  { const src = String(invHud) + String(cr3Items); ok(!/fillText|strokeText/.test(String(cr3Items)), 'o desenho 3D não escreve texto em cima da criatura'); }
  } catch (e) { out.push('ERRO ' + e.message + ' | ' + String(e.stack).split(String.fromCharCode(10))[1]); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
