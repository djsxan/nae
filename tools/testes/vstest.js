/* Lista 34: o que está equipado sai da mochila e só volta ao tirar do corpo. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), stat = [], falas = [];
  Net.toOne = (id, m) => { if (m && m.inv) stat.push(Object.assign({}, m.inv)); }; Net.toAll = () => { }; Net.toOthers = () => { }; sys = () => { }; tell = (p, t) => falas.push(t); estateSave = () => { };
  initNpcs(); estateLoad();
  const p = S.players.k = { id: 'k', name: 'Kael', cls: 'knight', voc: 1, lvl: 3, x: 300, y: 300, z: 0, inv: { pc_cota: 2, pc_botas: 1, axe: 2, pickaxe: 1, bread: 3, log: 4, wp_halberd: 1, wp_dagger: 1 }, pots: { hp: 1 }, bleed: {}, body: {}, gold: 0, hp: 50, maxHp: 100, food: 40, prof: {}, feats: { pck: 1 }, buffs: {}, pk: { sz: 'saco', sk: 'rustico' }, color: '#888', skin: SKINS.knight[0].id, wpn: 'sword', ck: 0, cds: [], potCd: 0 };
  p.eq = { armas: ['halberd'], ferr: ['axe'], cinto: ['bread'], amuleto: null, anel1: null, anel2: null, escondido: null, tronco: 'pc_cota', pes: 'pc_botas', v: 1 };
  let L = vsLivre(p); ok(L.pc_cota === 1 && !L.pc_botas, 'duas cotas: uma no corpo, outra na mochila; a bota única some da mochila');
  ok(L.axe === 1 && L.pickaxe === 1 && !L.bread && !L.wp_halberd && L.wp_dagger === 1 && L.log === 4, 'machado do gancho, pão do cinto e alabarda guardada saem; o resto fica');
  const cap0 = (PACK_INFO.saco.slots + PACK.poc); ok(invCap(p) - cap0 === 3, 'só libera lugar o que saiu inteiro (bota, pão, alabarda): ' + (invCap(p) - cap0));
  const env = o => hostOnClient('k', o);
  env({ t: 'descarta', k: 'pc_cota', q: 9 }); ok(p.inv.pc_cota === 1 && p.eq.tronco === 'pc_cota', 'jogar fora todas as cotas só joga a da mochila');
  env({ t: 'descarta', k: 'pc_cota', q: 9 }); ok(p.inv.pc_cota === 1, 'a do corpo não dá para jogar fora sem tirar');
  ok(stat.length && stat[stat.length - 1].pc_cota === 1, 'o jogador recebe o inventário inteiro, com o que está vestido');
  env({ t: 'solta', k: 'axe', q: 9 }); ok(p.inv.axe === 1 && p.eq.ferr.includes('axe'), 'soltar os machados deixa o do gancho');
  /* vender tudo */
  const mer = S.npcs.merchant; p.x = mer.x; p.y = mer.y; p.inv.ore = 5; env({ t: 'npc', n: 'merchant', a: 'sell' });
  ok(!p.inv.ore && p.inv.axe === 1 && p.inv.pc_botas === 1 && p.inv.pc_cota === 1 && p.inv.wp_halberd === 1, 'vender todo o saque não vende o que está no corpo');
  /* tirar a mochila */
  p.inv.log = 4; p.inv.gem = 2; packDrop(p); ok(!p.pk && p.inv.pc_cota === 1 && p.inv.axe === 1 && p.inv.bread === 3 && !p.inv.log && !p.inv.gem, 'sem a mochila, continua vestido e com o cinto'); const P = Object.values(packsS()).find(q => !q.solta); ok(P && P.inv.log === 4 && !P.inv.pc_cota && !P.inv.pc_botas, 'a mochila no chão só leva o que estava dentro dela'); packWear(p, P);
  /* tirar e pôr */
  env({ t: 'eq', a: 'tira', s: 'pes' }); ok(!p.eq.pes && vsLivre(p).pc_botas === 1, 'tirou a bota: volta para a mochila'); env({ t: 'eq', a: 'poe', s: 'pes', k: 'pc_botas' }); ok(p.eq.pes === 'pc_botas' && !vsLivre(p).pc_botas, 'vestiu: some da mochila');
  ok(vsEspaco(p, 'pc_botas') === 'pes' && vsEspaco(p, 'axe') === 'ferr' && vsEspaco(p, 'wp_halberd') === 'principal' && vsEspaco(p, 'tocha') === 'secundaria' && vsEspaco(p, 'log') === null, 'clicar na mochila sabe onde cada coisa se equipa');
  /* arma de qualidade na mão */
  p.inv.wp_sword_q1 = 1; ok(!vsLivre(p).wp_sword_q1 && vsLivre(p, 1).wp_sword_q1 === 1, 'a espada boa na mão sai da mochila, mas ainda pode ser vendida na loja');
  p.ck = 1; p.inv[CLOAKS[1].k] = 1; ok(!vsLivre(p)[CLOAKS[1].k], 'a capa vestida sai da mochila');
  /* nada some numa sequência grande */
  const soma = () => Object.values(p.inv).reduce((a, b) => a + b, 0), s0 = soma(); for (let k = 0; k < 50; k++) { env({ t: 'trade', a: 'open', npc: 'merchant' }); env({ t: 'hd', a: 'bau', op: 'put', k: 'nada' }); } ok(soma() === s0 && !p._fora, 'cem pedidos depois, nada sumiu');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
