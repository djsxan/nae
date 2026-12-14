/* Escola de Magia, etapa 4 (v1.284.0): vantagens dos níveis, bibliotecária (livro e Estudos), Seção Proibida (zelador,
   alarme e rituais), dormitório (descanso e baú), Corujal (cartas com item) e a tarefa da semana do Arquimago. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [], env = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); else if (m) env.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(p.name + ': ' + t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const bi = escBi(), b = BUILDINGS[bi]; let hora = 10, dia = 301; ESC.hora = () => hora; ESC.dia = () => dia;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; M.gold = 5000;
  hostOnClient('Z', { t: 'hello', name: 'Zara', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const Z = S.players.Z; Z.voc = 1; Z.gold = 100;
  escTick(Date.now()); escTick4(now_()); const G4 = ESC.gente4, N = k => S.npcs[G4[k].id], ir = (p, n) => Object.assign(p, { x: n.x + 0.6, y: n.y, fl: n.fl || 0, fb: n.fl ? bi : -1 }), fala = (p, k, a, x) => { ir(p, N(k)); falas.length = 0; npcAction(p, Object.assign({ n: G4[k].id, a }, x || {})); return falas.join(' '); };
  ok(['bib', 'zel', 'arq', 'cor'].every(k => N(k) && canStandFloor(N(k).x, N(k).y, bi, N(k).fl, 0.2)) && N('bib').fl === 2 && N('arq').fl === 4, 'bibliotecária, zelador, Arquimago e corujeiro nos seus lugares');
  ok(/Cerimônia do Brasão/.test(fala(M, 'bib', 'escler')), 'sem Torre, a biblioteca não atende'); escDe(M).torre = 1; escDe(Z).torre = 3;
  /* livro */
  { const x0 = M.xp; const t = fala(M, 'bib', 'escler'); const x1 = M.xp; fala(M, 'bib', 'escler'); ok(/página marcada/.test(t) && x1 > x0 && M.xp === x1, 'ler um livro: um trecho e experiência uma vez por dia'); }
  /* estudos */
  { const g0 = M.gold; let t = fala(M, 'bib', 'escestudo', { k: 'resp' }); ok(M.gold === g0 - ESC.estudoOuro && /separado na sua mesa/.test(t) && !escTem(M, 'resp'), 'começar um Estudo custa ouro e ainda não vale');
    t = fala(M, 'bib', 'escestudo', { k: 'pedra' }); ok(M.gold === g0 - ESC.estudoOuro && /Termine primeiro/.test(t), 'um Estudo por vez');
    t = fala(M, 'bib', 'escconclui'); ok(/Ainda é cedo/.test(t) && !escTem(M, 'resp'), 'no mesmo dia não dá para concluir');
    dia = 302; const m0 = escManaMul(M); t = fala(M, 'bib', 'escconclui'); ok(escTem(M, 'resp') && Math.abs(escManaMul(M) / m0 - 1.05) < 1e-9 && /Estudo concluído/.test(t), 'no dia seguinte o Estudo conclui e a mana passa a voltar 5% mais rápido'); }
  /* vantagens dos níveis */
  { const m0 = escManaMul(M); escDe(M).n.enc = 6; ok(Math.abs(escManaMul(M) / m0 - 1.06) < 1e-9, 'Encantamentos nível 2: mana 6% mais rápida'); }
  { const tira = () => { M.hp = M.maxHp; const h0 = M.hp; damagePlayer(M, 30, null, 0, null, 'torso'); /* sempre a mesma parte: na cabeça o golpe dói 25% mais */ const d2 = h0 - M.hp; M.hp = M.maxHp; return d2; }, a = tira(); escDe(M).n.def = 15; escDe(M).est.ok.pedra = 1; const c = tira(); ok(c < a && Math.abs(escDanoMul(M) - 0.95 * 0.97) < 1e-9, 'Defesa nível 5 com Pele de Pedra: menos dano (' + a + ' → ' + c + ')'); }
  { const g = () => { M.xp = 0; const l0 = M.lvl; gainXp(M, 50); return M.lvl === l0 ? M.xp : -1; }; M.buffs = {}; const a = g(); escDe(M).n.ast = 9; const c = g(); ok(a === 50 && c === 53, 'Astronomia nível 3: 6% mais experiência (' + a + ' → ' + c + ')'); }
  /* seção proibida */
  const dentro = p => Object.assign(p, { x: b.x + 13, y: b.y + 8, fl: 2, fb: bi });
  { const p0 = escRec().pts[3]; dentro(Z); hora = 10; msgs.length = 0; escTick4(now_()); ok(!escNaProibida(Z) && escRec().pts[3] === Math.max(0, p0 - 10) && msgs.some(t => /zelador pega/.test(t)), 'de dia, sem Defesa nível 3, o zelador põe para fora'); }
  { dentro(M); escTick4(now_()); ok(escNaProibida(M) && escPermissao(M), 'com Defesa nível 3 pode ficar'); }
  { hora = 23; Z.escPegoT = 0; dentro(Z); escTick4(now_()); ok(escNaProibida(Z), 'de noite o zelador dorme'); }
  { dentro(M); M.x = b.x + ESC.atril[0] - 1; const hp0 = (M.hp = M.maxHp); M.mp = 1; prazMsg(M, { a: 'escritual', k: 'pacto' }); ok(M.mp === M.maxMp && M.hp === hp0 - Math.round(M.maxHp * 0.3) && Math.abs(escManaMul(M) / (1.06 * 1.05) - 2) < 1e-9, 'Pacto de Sangue: custa vida, enche a mana e dobra a volta da mana');
    const h1 = M.hp; msgs.length = 0; prazMsg(M, { a: 'escritual', k: 'pacto' }); ok(M.hp === h1 && msgs.some(t => /só amanhã/.test(t)), 'um uso por dia');
    const g0 = M.gold, d0 = escDanoMul(M); prazMsg(M, { a: 'escritual', k: 'runas' }); ok(M.gold === g0 - 150 && Math.abs(escDanoMul(M) / d0 - 0.75) < 1e-9, 'Couraça de Runas: custa ouro e corta 25% do dano'); }
  { const _r = Math.random; Math.random = () => 0.1; dentro(Z); Z.x = b.x + ESC.atril[0] - 1; Z.hp = Z.maxHp; const p0 = (escRec().pts[3] = 40); msgs.length = 0; prazMsg(Z, { a: 'escritual', k: 'pacto' }); ok(!escNaProibida(Z) && escRec().pts[3] === p0 - 15 && Z.hp === Z.maxHp && msgs.some(t => /alarme/.test(t)), 'sem permissão, de noite, o atril pode disparar o alarme (−15 pontos)');
    Math.random = () => 0.9; dentro(Z); Z.x = b.x + ESC.atril[0] - 1; Z.mp = 1; prazMsg(Z, { a: 'escritual', k: 'pacto' }); ok(Z.mp === Z.maxMp, '…ou deixar ler'); Math.random = _r; }
  /* dormitório */
  { const [x0, y0] = ESC.quartos[1]; Object.assign(M, { x: b.x + x0 + 2, y: b.y + y0 + 2, fl: 3, fb: bi }); M.buffs.rested = 0; for (let k = 0; k < 22; k++) escTick4(now_()); ok(buffOn(M, 'rested'), '20 s parado no quarto da sua Torre: Bem descansado');
    Object.assign(Z, { x: M.x, y: M.y, fl: 3, fb: bi }); Z.buffs = {}; for (let k = 0; k < 22; k++) escTick4(now_()); ok(!buffOn(Z, 'rested'), 'no quarto de outra Torre não vale'); }
  { const [X, Y] = ESC.baus[1], [x, y] = escXY(X, Y); Object.assign(M, { x: x + 0.5, y: y + 1, fl: 3, fb: bi }); Object.assign(M.inv, { herb: 5, apple: 2 }); prazMsg(M, { a: 'escbau', op: 'poe', k: 'herb', tudo: 1 }); prazMsg(M, { a: 'escbau', op: 'poe', k: 'apple' }); ok(!M.inv.herb && M.inv.apple === 1 && escDe(M).bau.herb === 5 && escDe(M).bau.apple === 1 && env.some(m => m.t === 'escbau'), 'baú pessoal: guardar tudo ou uma unidade');
    prazMsg(M, { a: 'escbau', op: 'tira', k: 'herb' }); ok(M.inv.herb === 1 && escDe(M).bau.herb === 4, 'e pegar de volta');
    Object.assign(M, { x: b.x + 2, y: b.y + 9 }); prazMsg(M, { a: 'escbau', op: 'tira', k: 'herb', tudo: 1 }); ok(M.inv.herb === 1, 'longe do baú da sua Torre não abre'); }
  /* corujal */
  { const R = avRec(), dw = env.length, noite = v => { for (let k = 0; k < 4000 && avNoite() !== v; k++) setT(getT() + 3000); }, passa = (s, ate) => { for (let k = 0; k < s * 10; k++) { setT(getT() + 100); avTick(); if (ate && ate()) return true; } return false; }, manda = o => hostOnClient('M', Object.assign({ t: 'av', a: 'envia', id: 'esc' }, o)), fora = () => Object.values(R.v).filter(v => v.esc);
    ir(M, N('cor')); Object.assign(M.inv, { gem: 2 }); noite(false); msgs.length = 0; npcAction(M, { n: N('cor').id, a: 'esccartaui' }); ok(env.some(m => m.t === 'avp' && m.esc === ESC.carta), 'o Pio abre a mesma janela de cartas, com a coruja da Escola'); const g0 = M.gold; manda({ para: 'Zara', txt: 'Guarde <b>isto</b> para mim.', item: 'gem' }); ok(M.gold === g0 - ESC.carta && M.inv.gem === 1 && !Z.inv.gem && fora().length === 1 && fora()[0].fase === 'espera', 'custa ' + ESC.carta + ' e, de dia, a coruja espera a noite');
    noite(true); ok(passa(600, () => Z.inv.gem === 1) && avMaos(estOwner(Z))[0].txt === 'Guarde bisto/b para mim.', 'à noite ela voa e entrega a carta e o item'); ok(passa(600, () => !fora().length), 'e volta ao Corujal'); noite(true); manda({ para: 'Bruno', txt: 'Oi, Bruno.', item: 'gem' }); ok(passa(600, () => R.cx.bruno), 'quem está fora fica com a carta guardada'); hostOnClient('B', { t: 'hello', name: 'Bruno', cls: 'knight', lvl: 3, skin: '', ver: VERSION }); const Bq = S.players.B; passa(3); ok(Bq.inv.gem === 1 && !R.cx.bruno, 'e recebe quando entra');
    passa(600, () => !fora().length); noite(true); const n0 = avMaos(estOwner(M)).length; manda({ npc: 'priest', txt: 'Reze pela Escola.' }); passa(600, () => !fora().length); ok(avMaos(estOwner(M)).length === n0 + 1, 'a Irmã Lúmina responde pela coruja da Escola'); const g1 = M.gold; manda({ para: 'Morgana', txt: 'eu' }); ok(M.gold === g1, 'carta para si mesmo não vai'); ir(M, N('arq')); M.x += 8; manda({ para: 'Zara', txt: 'longe' }); ok(M.gold === g1 && !fora().length, 'longe do balcão não há coruja'); escCartas().zara = [{ de: 'Morgana', txt: 'antiga', item: null, q: 1 }]; escEntrega(Z); ok(!escCartas().zara, 'cartas guardadas antes da v1.333 ainda chegam'); }
  /* tarefa da semana */
  { const T0 = ESC.tarefas[Math.floor(dia / 7) % ESC.tarefas.length]; let t = fala(M, 'arq', 'esctarefa'); ok(new RegExp('0 de ' + T0.q).test(t), 'o Arquimago diz a tarefa da semana: ' + T0.n);
    for (let k = 0; k < T0.q; k++) escTarefaConta(M, T0.k); escTarefaConta(M, 'outra'); const g0 = M.gold, p0 = escRec().pts[1]; t = fala(M, 'arq', 'esctarefa'); ok(M.gold === g0 + ESC.tarefaOuro && escRec().pts[1] === p0 + ESC.tarefaPts, 'cumprida: ouro, experiência e pontos para a Torre');
    t = fala(M, 'arq', 'esctarefa'); ok(M.gold === g0 + ESC.tarefaOuro && /já cumpriu/.test(t), 'o prêmio sai uma vez por semana'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
