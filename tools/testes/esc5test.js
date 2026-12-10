/* Escola de Magia, sobras da proposta (v1.284.0): duelo de treino entre dois magos (convite, barras, sem ferimento e sem
   crime, placar e pontos) e treino de mira nos alvos do pátio. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); else if (m) env.push([id, m]); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(p.name + ': ' + t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const bi = escBi(), b = BUILDINGS[bi]; let dia = 400, agora = now_(); ESC.hora = () => 10; ESC.dia = () => dia; ESC.agora = () => agora;
  const novo = (id, name) => { hostOnClient(id, { t: 'hello', name, cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const p = S.players[id]; p.voc = 1; return p; }, A = novo('A', 'Alba'), B = novo('B', 'Breno'), C = novo('C', 'Cora');
  escTick(Date.now()); estateTick(agora); escDe(A).torre = 0; escDe(B).torre = 1; escDe(C).torre = 2; const iris = S.npcs[ESC.duelo.id], noClube = (p, dx) => Object.assign(p, { x: iris.x + dx, y: iris.y + 1, fl: 1, fb: bi });
  noClube(A, 0.5); Object.assign(B, { x: b.x + 2, y: b.y + 2, fl: 1, fb: bi }); falas.length = 0; npcAction(A, { n: ESC.duelo.id, a: 'escpvp' }); ok(/Não há outro mago/.test(falas.join()), 'sem outro mago no salão não há a quem desafiar');
  noClube(B, 2); noClube(C, 4); env.length = 0; falas.length = 0; npcAction(A, { n: ESC.duelo.id, a: 'escpvp' }); ok(env.some(([id, m]) => id === 'B' && m.t === 'escconv' && m.de === 'Alba') && /Desafio feito a Breno/.test(falas.join()), 'o desafio vai para o mago mais próximo');
  msgs.length = 0; prazMsg(B, { a: 'escrecusa' }); ok(!S.escPvp && msgs.some(t => /Alba: Breno recusou/.test(t)), 'ele pode recusar');
  npcAction(A, { n: ESC.duelo.id, a: 'escpvp' }); prazMsg(B, { a: 'escaceita' }); let D = S.escPvp; ok(D && D.st === 'cumprimento' && A.escPvp && B.escPvp && A.pplAuto && B.pplAuto && Math.abs(A.y - B.y) > 4, 'aceito: os dois vão para as pontas da passarela');
  falas.length = 0; npcAction(C, { n: ESC.duelo.id, a: 'escduelo', nv: 0 }); ok(!S.escDuelo && /ocupada/.test(falas.join()), 'com um duelo em andamento a passarela fica ocupada');
  { const h0 = B.hp; damagePlayer(B, 30, null); ok(B.hp === h0 && D.hb === 100, 'no cumprimento nada conta'); }
  agora += 3100; escPvpTick(); ok(D.st === 'luta', 'em guarda');
  { const h0 = B.hp, espera = Math.max(1, Math.round(30 / B.maxHp * 100)); damagePlayer(B, 30, { x: A.x, y: A.y, name: A.name }); ok(B.hp === h0 && D.hb === 100 - espera, 'o golpe tira da barra (na proporção da vida máxima), não da vida'); }
  { let crime = 0; const _m = memEvent; msgs.length = 0; witnessCrime(A, A.x, A.y, 'assault'); ok(!(A.wanted > 0) && !(A.crimes && A.crimes.length), 'bater no rival durante o duelo não é crime'); }
  { const p0 = escRec().pts[0]; damagePlayer(B, 99999, null); ok(!S.escPvp && !A.escPvp && !B.escPvp && escRec().pts[0] === p0 + ESC.pvp.pts && escDueloRec().v[estOwner(A)].w === 1 && B.hp === B.maxHp && msgs.some(t => /Alba: .*Você venceu Breno/.test(t)) && msgs.some(t => /Breno: .*Alba venceu/.test(t)), 'barra zerada: vitória no placar, pontos para a Torre e ninguém ferido'); }
  { noClube(A, 0.5); noClube(B, 2); npcAction(A, { n: ESC.duelo.id, a: 'escpvp' }); prazMsg(B, { a: 'escaceita' }); agora += 3100; escPvpTick(); Object.assign(B, { x: b.x + 2, y: b.y + 2 }); escPvpTick(); ok(!S.escPvp && escDueloRec().v[estOwner(A)].w === 2, 'quem sai do salão perde'); }
  { noClube(A, 0.5); noClube(B, 2); npcAction(B, { n: ESC.duelo.id, a: 'escpvp' }); prazMsg(A, { a: 'escaceita' }); agora += 3100; escPvpTick(); damagePlayer(A, 20, null); agora += ESC.duelo.dura + 100; escPvpTick(); ok(!S.escPvp && escDueloRec().v[estOwner(B)] && escDueloRec().v[estOwner(B)].w === 1, 'no fim do tempo vence quem tem mais barra'); }
  { noClube(A, 0.5); noClube(B, 2); npcAction(A, { n: ESC.duelo.id, a: 'escpvp' }); agora += ESC.pvp.convite + 100; prazMsg(B, { a: 'escaceita' }); ok(!S.escPvp, 'convite vencido não vale'); }
  /* alvos do pátio */
  { const [X, Y] = ESC.alvos[0]; ok(WORLD.obj[(b.y + Y) * MAP_W + b.x + X] === O.ARCHTARGET, 'o alvo está onde o treino espera'); Object.assign(A, { x: b.x + X + 1, y: b.y + Y, fl: 0, fb: -1 }); const p0 = escRec().pts[0], x0 = A.xp; prazMsg(A, { a: 'escalvo' }); ok(escRec().pts[0] === p0 + 1 && A.xp > x0 && escDe(A).alvoN === 1, 'treino de mira: experiência e 1 ponto para a Torre');
    for (let k = 0; k < 12; k++) prazMsg(A, { a: 'escalvo' }); ok(escDe(A).alvoN === ESC.alvoDia && escRec().pts[0] === p0 + ESC.alvoDia, 'até 10 treinos por dia');
    Object.assign(A, { x: b.x + 14, y: b.y + 6 }); dia = 401; const n0 = escDe(A).alvoN; prazMsg(A, { a: 'escalvo' }); ok(escDe(A).alvoN === n0, 'longe do alvo não treina'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
