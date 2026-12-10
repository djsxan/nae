/* Escola de Magia, etapa 3 (v1.283.0): Clube de Duelos (treino contra alunos, barras de 100, desviar, placar, prêmio até 5
   por dia), caldeirões (receita por nível, ordem certa x fumaça, poções novas) e canteiros da Estufa. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.t === 'npc') falas.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t); near = () => { };
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const bi = escBi(), b = BUILDINGS[bi]; let hora = 9, dia = 200; ESC.hora = () => hora; ESC.dia = () => dia; let agora = now_(); ESC.agora = () => agora;
  hostOnClient('M', { t: 'hello', name: 'Morgana', cls: 'mage', lvl: 5, skin: '', ver: VERSION }); const M = S.players.M; M.voc = 1; M.gold = 5000;
  escTick(Date.now()); estateTick(agora); const iris = S.npcs[ESC.duelo.id], ir = (p, n) => Object.assign(p, { x: n.x + 0.6, y: n.y, fl: n.fl || 0, fb: n.fl ? bi : -1 });
  ok(iris && iris.fl === 1 && canStandFloor(iris.x, iris.y, bi, 1, 0.2), 'a Monitora Íris fica no Clube de Duelos');
  ir(M, iris); falas.length = 0; npcAction(M, { n: ESC.duelo.id, a: 'escduelo', nv: 0 }); ok(!S.escDuelo && /Cerimônia do Brasão/.test(falas.join()), 'sem Torre não tem duelo');
  escDe(M).torre = 2;
  const comeca = nv => { ir(M, iris); npcAction(M, { n: ESC.duelo.id, a: 'escduelo', nv }); return S.escDuelo; }, passa = ms => { agora += ms; escDueloTick(agora); };
  let D = comeca(0); const rv = S.npcs.esc_rival; ok(D && D.st === 'cumprimento' && rv && rv.escDuel && rv.fl === 1 && M.fl === 1 && Math.abs(M.y - (b.y + ESC.duelo.eu[1])) < 0.01 && M.escDuel === 1, 'o duelo começa na passarela: você numa ponta, o rival na outra');
  { const e0 = D.ele; npcDamage(rv, 30, M); ok(D.ele === e0, 'durante o cumprimento os golpes não contam'); }
  passa(3100); ok(D.st === 'luta', 'depois do cumprimento, em guarda');
  { const hp0 = rv.hp, e0 = D.ele; npcDamage(rv, 30, M); ok(D.ele === e0 - 30 && rv.hp === hp0 && !M.wanted, 'acertar o rival tira da barra dele, não da vida, e não é crime'); }
  /* o rival avisa e acerta onde você estava */
  { passa(ESC.duelo.nv[0].cada); ok(!!D.mira, 'o rival avisa o feitiço'); const eu0 = D.eu; passa(750); ok(D.eu === eu0 - ESC.duelo.nv[0].tira, 'parado, você leva o feitiço na barra (e não na vida: ' + M.hp + '/' + M.maxHp + ')'); }
  { passa(ESC.duelo.nv[0].cada); const eu0 = D.eu; M.x += 1.6; passa(750); ok(D.eu === eu0, 'quem se mexe, desvia'); M.x -= 1.6; }
  { const x0 = M.xp, p0 = escRec().pts[2]; npcDamage(rv, 9999, M); ok(!S.escDuelo && !M.escDuel && escRec().pts[2] === p0 + ESC.duelo.nv[0].pts && M.xp > x0 && escDueloRec().v[estOwner(M)].w === 1 && msgs.some(t => /Vitória no Clube/.test(t)), 'vitória: pontos para a Torre, experiência e uma vitória no placar'); }
  ir(M, iris); falas.length = 0; npcAction(M, { n: ESC.duelo.id, a: 'escplacar' }); ok(/1º Morgana \\(Âmbar\\): 1/.test(falas.join()), 'o placar da semana mostra o nome, a Torre e as vitórias');
  /* derrota: nada se perde */
  { D = comeca(2); passa(3100); const g0 = M.gold, hp0 = M.hp; for (let k = 0; k < 12 && S.escDuelo; k++) { passa(ESC.duelo.nv[2].cada); passa(750); } ok(!S.escDuelo && M.gold === g0 && M.hp === hp0 && msgs.some(t => /zerou a sua barra/.test(t)), 'derrota para o monitor: nada se perde, nem vida nem ouro'); }
  { D = comeca(0); passa(3100); Object.assign(M, { x: b.x + 2, y: b.y + 2 }); passa(100); ok(!S.escDuelo && msgs.some(t => /saiu do salão/.test(t)), 'sair do salão encerra o duelo'); }
  { D = comeca(0); passa(3100); npcAction(M, { n: ESC.duelo.id, a: 'escdesiste' }); ok(!S.escDuelo, 'dá para desistir'); }
  { const p0 = escRec().pts[2]; for (let k = 0; k < 6; k++) { D = comeca(0); passa(3100); npcDamage(S.npcs.esc_rival, 9999, M); } ok(escRec().pts[2] === p0 + ESC.duelo.nv[0].pts * 4 && escDueloRec().v[estOwner(M)].w === 7 && msgs.some(t => /já recebeu os 5 prêmios/.test(t)), 'só 5 duelos por dia rendem pontos; as vitórias seguem contando no placar'); }
  { const al = S.npcs.esc_al0, h0 = al.hp; npcDamage(al, 50, M); ok(al.hp === h0 && !al.dead, 'alunos e mestres não se ferem'); }
  /* caldeirões */
  const [cx, cy] = escXY(ESC.caldeiroes[0][0], ESC.caldeiroes[0][1]), noLab = () => Object.assign(M, { x: cx + 1, y: cy, fl: -1, fb: bi });
  Object.assign(M.inv, { herb: 20, berries: 20, apple: 5, raiz_lunar: 4 }); M.pots = { hp: 0, mp: 0 };
  Object.assign(M, { x: b.x + 2, y: b.y + 2, fl: 0, fb: -1 }); msgs.length = 0; prazMsg(M, { a: 'escpocao', r: 'vida', seq: ['herb', 'herb', 'berries'] }); ok(M.pots.hp === 0 && M.inv.herb === 20 && msgs.some(t => /perto de um caldeirão/.test(t)), 'longe do caldeirão não se faz poção');
  noLab(); prazMsg(M, { a: 'escpocao', r: 'vida', seq: ['herb', 'herb', 'berries'] }); ok(M.pots.hp === 1 && M.inv.herb === 18 && M.inv.berries === 19, 'ordem certa: Poção de Vida pronta e os ingredientes gastos');
  msgs.length = 0; prazMsg(M, { a: 'escpocao', r: 'mana', seq: ['herb', 'berries', 'berries'] }); ok(M.pots.mp === 0 && M.inv.herb === 17 && M.inv.berries === 17 && msgs.some(t => /fumaça/.test(t)), 'ordem errada: fumaça, nada feito e os ingredientes se perdem');
  msgs.length = 0; prazMsg(M, { a: 'escpocao', r: 'folego', seq: ['herb', 'apple', 'herb'] }); ok(!M.inv.poc_folego && M.inv.apple === 5 && msgs.some(t => /pede nível 1 de Poções/.test(t)), 'receita avançada pede nível de Poções');
  escDe(M).n.poc = 9; prazMsg(M, { a: 'escpocao', r: 'folego', seq: ['herb', 'apple', 'herb'] }); prazMsg(M, { a: 'escpocao', r: 'foco', seq: ['raiz_lunar', 'berries', 'herb'] }); prazMsg(M, { a: 'escpocao', r: 'antidoto', seq: ['herb', 'raiz_lunar', 'herb', 'berries'] });
  ok(M.inv.poc_folego === 1 && M.inv.poc_foco === 1 && M.inv.poc_antidoto === 1 && M.inv.raiz_lunar === 2, 'com nível 3: Fôlego, Foco e Antídoto');
  M.buffs.licPoc = now_() + 60000; prazMsg(M, { a: 'escpocao', r: 'mana', seq: ['berries', 'herb', 'berries'] }); ok(M.pots.mp === 2 && !(M.buffs.licPoc > now_()), 'com a lição de Poções do dia, a próxima poção sai em dobro');
  { const inv0 = M.inv.herb; prazMsg(M, { a: 'escpocao', r: 'vida', seq: ['herb', 'herb', 'dragonscale'] }); ok(M.inv.herb === inv0, 'sem o ingrediente na mochila nada acontece'); }
  M.cst = 1; M.useT = 0; useItem(M, 'poc_folego'); ok(M.cst === cstMaxOf(M) && !M.inv.poc_folego, 'Poção de Fôlego enche o fôlego');
  M.useT = 0; useItem(M, 'poc_foco'); ok(buffOn(M, 'licFoco') && !M.inv.poc_foco, 'Poção de Foco liga o foco por 5 minutos');
  M.bleed = { torso: 3 }; M.cold = 50; M.useT = 0; useItem(M, 'poc_antidoto'); ok(M.bleed.torso === 0 && M.cold === 0 && !M.inv.poc_antidoto, 'Antídoto estanca o sangramento e tira o frio');
  /* estufa */
  const flora = S.npcs.esc_p_herb; ir(M, flora); M.fl = 0; M.fb = -1; { const h0 = M.inv.herb; falas.length = 0; npcAction(M, { n: 'esc_p_herb', a: 'esccolhe' }); ok(M.inv.herb === h0 + 2 && M.inv.raiz_lunar === 2 && /nível 2 de Herbologia/.test(falas.join()), 'colheita do dia na Estufa: duas ervas no nível 0');
    falas.length = 0; npcAction(M, { n: 'esc_p_herb', a: 'esccolhe' }); ok(M.inv.herb === h0 + 2 && /já colheu hoje/.test(falas.join()), 'uma colheita por dia');
    dia = 201; escDe(M).n.herb = 9; npcAction(M, { n: 'esc_p_herb', a: 'esccolhe' }); ok(M.inv.herb === h0 + 2 + 5 && M.inv.raiz_lunar === 4, 'com nível 3 de Herbologia: cinco ervas e duas raízes lunares'); }
  console.log(out.join(String.fromCharCode(10)));
})();`);
