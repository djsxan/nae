/* Lista 34 (13/12): defesa automática (js/defesa.js) e barras de ação (js/barras.js). */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo({ defesa: 1 });
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t), env = [];
  Net.toOne = (id, m) => env.push(m); Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); for (const id in S.monsters) delete S.monsters[id];
  const X = CENTER + 100, Y = CENTER, novo = (id, cls, x) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, skin: '', ver: VERSION }); const p = S.players[id]; Object.assign(p, { x, y: Y, z: 0, fl: 0, fb: -1, sheathed: false, sit: null, dir: 0 }); p.cst = cstMaxOf(p); p.hp = p.maxHp; return p; };
  const K = novo('K', 'knight', X), dir = (p, a) => { p.dir = dirFromVecS(Math.cos(a), Math.sin(a)); };
  const m = S.monsters[spawnAt('goblin', X + 1, Y)]; Object.assign(m, { hp: 1e6, maxHp: 1e6, x: X + 1, y: Y });
  const conta = (n, A) => { const R = { esq: 0, contra: 0, apara: 0, nada: 0 }; for (let i = 0; i < n; i++) { K.cst = cstMaxOf(K); R[dfRola(K, m.x, m.y, getT(), A) || 'nada']++; } return R; };
  dir(K, 0); ok(dfFrente(K, X + 1, Y) && !dfFrente(K, X - 1, Y), 'sabe quem está na frente e quem está nas costas');
  K.use = { parry: 0 }; const r0 = conta(4000); K.use.parry = 5000; const r1 = conta(4000);
  ok(Math.abs(r0.apara / 4000 - 0.16) < 0.03 && Math.abs(r0.esq / 4000 - 0.04) < 0.015 && Math.abs(r0.contra / 4000 - 0.03) < 0.015, 'perícia 0 com escudo: apara 16%, esquiva 4%, contra-ataca 3% (' + JSON.stringify(r0) + ')');
  ok(Math.abs(r1.apara / 4000 - 0.42) < 0.03 && Math.abs(r1.esq / 4000 - 0.16) < 0.03 && Math.abs(r1.contra / 4000 - 0.14) < 0.03, 'perícia 100: apara 42%, esquiva 16%, contra-ataca 14% (' + JSON.stringify(r1) + ')');
  dir(K, Math.PI); ok(conta(300).nada === 300, 'pelas costas não há defesa'); dir(K, 0);
  K.stunUntil = getT() + 999; ok(conta(300).nada === 300, 'atordoado não se defende'); K.stunUntil = 0; K.parry = { t0: getT(), a: 0 }; ok(conta(300).nada === 300, 'aparando à mão (servidor), a automática não entra'); K.parry = null;
  { let n = 0; for (let i = 0; i < 300; i++) { K.cst = 2; if (dfRola(K, m.x, m.y, getT())) n++; } ok(!n, 'sem fôlego não se defende'); } K.cst = cstMaxOf(K);
  /* dano menor */
  const R0 = Math.random; Math.random = () => 0.999; const leva = () => { K.hp = K.maxHp; for (const k in K.body) K.body[k] = 100; damagePlayer(K, 40, m, 0, null, 'torso'); return K.maxHp - K.hp; }; K.use.parry = 0; const d0 = leva(); K.use.parry = 5000; const d1 = leva(); dir(K, Math.PI); const d2 = leva(); dir(K, 0); ok(d1 < d0 && Math.abs(d1 / d0 - 0.75) < 0.07 && d2 >= d0, 'perícia 100 tira 25% do dano de frente, nada pelas costas (' + [d0, d1, d2].join(' ') + ')');
  DEFA.on = 0; const d3 = leva(); DEFA.on = 1; ok(d3 >= d0, 'DEFA.on = 0 desliga');
  /* cada resultado */
  const golpe = v => { K.cst = cstMaxOf(K); K.hp = K.maxHp; K.shieldHp = 100; m.stunUntil = 0; const h = m.hp; env.length = 0; let i = 0; Math.random = () => i++ ? 0.5 : v; const r = dfDefende(K, { k: 'm', o: m, A: { k: 'slashL' } }, getT()); return { r, dm: h - m.hp, dk: K.maxHp - K.hp, tipos: env.filter(Boolean).map(e => e.t + (e.perfect ? '!' : '')), esc: K.shieldHp, st: m.stunUntil > getT(), cst: cstMaxOf(K) - K.cst }; };
  const e1 = golpe(0.01), e2 = golpe(0.2), e3 = golpe(0.5), e4 = golpe(0.95);
  ok(e1.r && e1.tipos.includes('whiff') && !e1.dm && e1.cst === DEFA.custo.esq, 'esquiva: o golpe passa no vazio e gasta fôlego'); ok(e2.r && e2.tipos.includes('clang!') && e2.dm > 0 && e2.st, 'contra-ataque: fere e desequilibra o inimigo (' + e2.dm + ')'); ok(e3.r && e3.tipos.includes('clang') && e3.esc < 100 && !e3.dm, 'aparou: gasta o escudo'); ok(!e4.r, 'no resto das vezes o golpe entra');
  Math.random = R0;
  /* golpe de verdade */
  { K.use.parry = 5000; let def = 0; for (let i = 0; i < 200; i++) { K.cst = cstMaxOf(K); K.hp = K.maxHp; K.downed = null; K.stunUntil = K.knockUntil = 0; K.atk = null; const h = K.hp; resolveMonStrike(m, { k: 'slashL', a: Math.PI, reach: 2, arc: 1, W: 300 }, getT()); if (K.hp >= h) def++; } ok(def > 110 && def < 185, 'em 200 golpes de goblin, um mestre segura ' + def); }
  /* soco com a arma na mão */
  K.atk = null; K.cst = cstMaxOf(K); K.stunUntil = K.knockUntil = 0; K.sheT = 0; hostOnClient('K', { t: 'atk', k: 'under', a: 0, c: 0, p: 1 }); ok(K.atk && K.atk.wpn === 'fist', 'barra Corpo a corpo: soca mesmo de espada na mão'); K.atk = null; K.cst = cstMaxOf(K); hostOnClient('K', { t: 'atk', k: 'under', a: 0, c: 0 }); ok(K.atk && K.atk.wpn !== 'fist', 'barra Arma: volta a usar a espada'); K.atk = null;
  /* flecha e magia no escudo */
  { let n = 0; for (let i = 0; i < 400; i++) { K._dfE = null; K.shieldHp = 100; K.cst = cstMaxOf(K); if (mShield(K, m, 1) < 1) n++; } ok(n > 210 && n < 310, 'escudo segura parte das magias sozinho (' + n + ' de 400)'); }

  /* ---- cliente ---- */
  const man = [], dicas = []; Net.send = x => man.push(x); showToast = t => dicas.push(t); G.started = true; G.myId = 'E'; G.monsters = {}; G.players = {}; G.npcs = {}; G.keys = new Set(); G.target = null;
  const me = G.me = { id: 'E', cls: 'knight', voc: 1, x: 100, y: 100, rx: 100, ry: 100, z: 0, fl: 0, fa: 0, wpn: 'sword', shea: false, inv: {}, use: {}, feats: {}, mp: 10, dir: 0 }; G.players.E = me;
  const nomes = b => barAcoes(b).map(a => a.n).join(', '); ok(barAcoes(1).length === 8 && /Lateral, De cima, Estocada, De baixo, Escudo, Esquiva, Trocar arma, Automático/.test(nomes(1)), 'barra Arma do cavaleiro: ' + nomes(1));
  ok(/Soco, Gancho, Empurrar, Chute, Banda, Voadora, Puxar, Corda no pé/.test(nomes(2)), 'barra Corpo a corpo: ' + nomes(2)); me.cls = 'archer'; ok(/^Atirar, Lateral/.test(nomes(1)) && barAcoes(1).length === 8, 'arco: a primeira é Atirar (' + nomes(1) + ')'); me.cls = 'knight';
  G.monsters[5] = { id: 5, type: 'goblin', rx: 101, ry: 101, visible: true, hp: 50 }; G.target = 5; G.alvoMeu = 1; ok(Math.abs(barMira() - Math.PI / 4) < 0.01, 'a mira vai no alvo escolhido'); G.alvoMeu = 0; me.fa = 2; ok(barMira() === 2, 'sem alvo escolhido, vai para onde o herói olha (o mouse)');
  G.alvoMeu = 1; man.length = 0; strike('slashL'); ok(man.some(x => x.t === 'atk' && Math.abs(x.a - Math.PI / 4) < 0.01), 'golpe sai na direção do alvo'); G.predAtk = null; G.monsters[5].rx = 106; man.length = 0; dicas.length = 0; strike('slashL'); ok(!man.length && /longe/i.test(dicas.join()), 'alvo longe: não bate, só avisa');
  G.monsters[5].rx = 130; ok(barAlvo() === null, 'alvo a mais de 12 casas deixa de mandar na mira'); G.monsters[5].rx = 106;
  /* automático anda até o alvo */
  findPath = (a, b, c, d) => [[c - 1, d]]; G.path = null; barAutoTroca(); ok(G.autoAtk === true, 'R liga o automático também no cavaleiro'); barAutoPasso(performance.now() + 5000); ok(G.path && G.path[0][0] === 105, 'automático: anda até o alvo longe'); G.path = null; G.barCaminho = null; G.monsters[5].rx = 101; G.monsters[5].ry = 100; man.length = 0; G.predAtk = null; barAutoPasso(performance.now() + 9000); ok(man.some(x => x.t === 'atk'), 'automático: perto, bate sozinho'); barAutoTroca(); ok(!G.autoAtk, 'R de novo desliga');
  /* pessoa */
  G.npcs.n1 = { id: 'n1', kind: 'merchant', rx: 100.8, ry: 100, name: 'Borin' }; G.alvoMeu = 0; G.target = null; barPessoa({ k: 'n', id: 'n1' }); ok(barAlvo() && barAlvo().k === 'n', 'pessoa pode ser o alvo'); man.length = 0; barAcoes(2)[2].on(); ok(man.some(x => x.t === 'brawl' && x.a === 'push' && x.id === 'n1'), 'Empurrar vai na pessoa escolhida'); man.length = 0; barAcoes(2)[3].on(); ok(man.some(x => x.t === 'kick'), 'Chute sai da barra');
  man.length = 0; const S1 = barAcoes(2)[0]; G.predAtk = null; S1.on(); ok(G.melee && G.melee.p === 1 && !man.length, 'segurar o Soco carrega'); S1.off(); ok(!G.melee && man.some(x => x.t === 'atk' && x.p === 1), 'soltar golpeia de punho');
  barTroca(2, 1); ok(G.barra === 2, 'troca de barra'); barTroca(3, 1); ok(G.barra === 0, 'depois da última volta à primeira');
})();`);
