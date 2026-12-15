/* Lista 41 (v1.341.0): guardar a arma da mão na mochila (adaga do Oren e arma comprada) e empunhar de novo. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error() { }, info() { }, debug() { } };
J.run(`(function () { const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; initNpcs(); estateLoad();
  const entra = (id, x) => { hostOnClient(id, Object.assign({ t: 'hello', name: id, cls: 'knight', lvl: 1, voc: 0, uid: id.toLowerCase() + '12345', skin: '', ver: VERSION }, x)); return S.players[id]; };
  const p = entra('Cora', { trav: 0 }); p.inv = { rope: 1 }; tvAdaga(p); ivRec(p); ok(p.inv.tv_adaga === 1 && wpnHas(p, 'dagger'), 'plebeu com a adaga do Oren');
  ok(vsReserva(p).tv_adaga === 1 && !vsLivre(p).tv_adaga, 'antes: a adaga fica no corpo, fora da grade');
  hostOnClient('Cora', { t: 'eq', a: 'tira', s: 'principal', i: 0 });
  ok(!p.inv.tv_adaga && p.inv.tv_adaga_m === 1, 'guardar: a adaga vai para a mochila');
  ok(vsLivre(p).tv_adaga_m === 1, 'e aparece na grade da mochila');
  ok(!wpnHas(p, 'dagger'), 'o plebeu fica de punhos');
  ok(tvAdaga(p) === false && !p.inv.tv_adaga, 'o Oren não dá outra');
  hostOnClient('Cora', { t: 'wpn', k: 'dagger' }); ok(p.inv.tv_adaga === 1 && !p.inv.tv_adaga_m && p.wpn === 'dagger', 'clicar na adaga (troca de arma): volta para a mão');
  hostOnClient('Cora', { t: 'eq', a: 'tira', s: 'principal', i: 0 }); hostOnClient('Cora', { t: 'use', k: 'tv_adaga_m' }); ok(p.inv.tv_adaga === 1 && !p.inv.tv_adaga_m, 'usar a adaga guardada também empunha');
  /* plebeu com a maça comprada na forja */
  const mi = WEAPONS.mace.k; p.inv[mi] = 1; hostOnClient('Cora', { t: 'wpn', k: 'mace' }); ok(wpnKey(p) === 'mace', 'plebeu empunha a maça comprada');
  p.sheT = 0; hostOnClient('Cora', { t: 'sheathe' }); const s1 = p.sheT > 0; p.sheT = 0; hostOnClient('Cora', { t: 'sheathe' }); ok(s1 && p.sheT > 0 && wpnKey(p) === 'mace' && p.wpn === 'mace', 'G guarda e saca e continua a maça (antes voltava para a adaga)');
  hostOnClient('Cora', { t: 'eq', a: 'tira', s: 'principal', i: 0 }); ok(wpnKey(p) === 'dagger' && vsLivre(p)[mi] === 1, 'guardar a maça: volta a adaga e a maça fica na mochila');
  hostOnClient('Cora', { t: 'eq', a: 'tira', s: 'principal', i: 0 }); ok(!p.inv.tv_adaga && p.inv.tv_adaga_m === 1, 'guarda também a adaga');
  hostOnClient('Cora', { t: 'wpn', k: 'mace' }); ok(wpnKey(p) === 'mace' && plArm(p), 'sem a adaga na mão, ainda empunha a maça');
  p.sheathed = true; p.sheT = 0; hostOnClient('Cora', { t: 'sheathe' }); ok(p.sheT > 0 && wpnKey(p) === 'mace', 'G saca a maça');
  const k = entra('Kai', { voc: 1, cls: 'knight' }); const it = WEAPONS.spear.k; k.inv[it] = 1; hostOnClient('Kai', { t: 'wpn', k: 'spear' });
  ok(wpnKey(k) === 'spear' && vsReserva(k)[it] === 1, 'cavaleiro com lança comprada na mão');
  hostOnClient('Kai', { t: 'eq', a: 'tira', s: 'principal', i: 0 }); ok(wpnKey(k) !== 'spear' && vsLivre(k)[it] === 1, 'guardar: a lança fica livre na mochila e a mão volta para ' + wpnKey(k));
} catch (e) { out.push('FAIL erro ' + e.stack); } return out.join('\\n'); })()`).split('\n').forEach(l => console.log(l));
const ruim = 0; process.exit(0);
