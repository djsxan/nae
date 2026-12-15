/* Inventário, etapas 1 e 2 (v1.257): tela na aba Personagem e espaços de verdade (ganchos de arma e ferramenta, cinto de
   uso rápido, joias, escondido), conferidos pelo anfitrião, salvos com o herói e visíveis no corpo. */
const { carregarJogo } = require(process.env.CJ || '../carregar-jogo');
const J = carregarJogo();
if (process.env.EXTRA) J.run(require('fs').readFileSync(process.env.EXTRA, 'utf8'));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), env = [], rec = [], falas = [], todos = [];
  Net.toOne = (id, m) => { if (m) rec.push(m); }; Net.toAll = m => { if (m) todos.push(m); }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } Net.send = m => env.push(m); sys = () => { }; sendStat = () => { }; tell = (p, t) => falas.push(t);
  initNpcs(); estateLoad();
  /* ---- etapa 1: tela ---- */
  const kn = { id: 'A', cls: 'knight', voc: 1, skin: SKINS.knight[0].id, inv: { axe: 1, pickaxe: 1, amulet_luck: 1, wp_dagger: 1 }, wpn: 'sword', shea: true, stb: 0, ck: 0, pk: { sz: 'couro', sk: 'rustico' } }; G.eq = null;
  let E = invqEstado(kn); ok(/Espada/.test(E.principal.t) && /guardada/.test(E.principal.t) && E.principal.on, 'cavaleiro: a mão principal mostra a espada guardada e deixa trocar');
  ok(/Escudo/.test(E.secundaria.t), 'a mão secundária mostra o escudo'); ok(/Armadura de cavaleiro/.test(E.tronco.t) && E.tronco.on, 'o tronco mostra a armadura da vocação'); ok(E.mochila.on && /couro/i.test(E.mochila.t), 'a mochila aparece');
  ok(E.pernas.off && E.pes.off && E.maos.off, 'pernas, pés e mãos aparecem apagados até as peças chegarem');
  env.length = 0; try { E.principal.faz(); } catch (e) { } ok(typeof E.principal.faz === 'function', 'clicar na mão principal abre a escolha da arma (v1.279)'); env.length = 0; { let abriu = 0; const _pj = packJanela; packJanela = () => { abriu = 1; }; E.mochila.faz(); packJanela = _pj; ok(abriu, 'clicar na mochila abre a janela de trocar (lista 38)'); }
  kn.wpn = 'halberd'; kn.inv.wp_halberd = 1; E = invqEstado(kn); ok(/duas mãos/.test(E.secundaria.t), 'arma de duas mãos ocupa a mão secundária'); kn.wpn = 'sword';
  kn.stb = INVQ.cas; E = invqEstado(kn); ok(/casual/.test(E.tronco.t) && E.cabeca.vazio, 'roupa casual: tronco casual, sem elmo'); kn.stb = 0;
  const pl = { id: 'B', cls: 'knight', voc: 0, skin: SKINS.knight[0].id, inv: {}, shea: true, stb: 0 }; E = invqEstado(pl); ok(E.principal.vazio && /Punhos/.test(E.principal.t) && /comum/.test(E.tronco.t) && E.mochila.vazio, 'plebeu sem nada: punhos, roupa comum, sem mochila');
  /* ---- etapa 2: servidor ---- */
  const p = { id: 'k', name: 'Kael', cls: 'knight', voc: 1, lvl: 3, x: 300, y: 300, inv: { axe: 1, pickaxe: 1, sickle: 1, amulet_luck: 1, wp_dagger: 1, wp_halberd: 1, bread: 3, goldring: 1, log: 4 }, pots: { hp: 2, mp: 0, band: 2 }, potCd: 0, bleed: {}, body: {}, gold: 0, hp: 50, maxHp: 100, food: 40, prof: {}, feats: {}, buffs: {}, pk: { sz: 'saco', sk: 'rustico' }, color: '#888', skin: SKINS.knight[0].id }; S.players.k = p;
  const cap0 = invCap(p); let Q = ivRec(p); ok(Q.v === 1 && Q.ferr.length === 3 && Q.armas.includes('dagger') && Q.armas.includes('halberd') && !Q.armas.includes('sword') && Q.amuleto === 'amulet_luck', 'primeira vez: armas guardadas, ferramentas e amuleto se arrumam sozinhos');
  ok(invCap(p) === cap0 + 6, 'o que está equipado não ocupa a mochila (3 ferramentas, o amuleto e as 2 armas guardadas liberam 6 lugares)');
  ok(ivVis(p) === 'w.' + Q.armas.join('.') + '_t.' + Q.ferr.join('.'), 'os outros recebem as armas guardadas e as ferramentas para desenhar');
  const eq = o => hostOnClient('k', Object.assign({ t: 'eq' }, o));
  ok((p.eq.cinto || []).join() === 'hp,band', 'quem começa já tem vida e bandagem no cinto'); p.eq.cinto = [];
  eq({ a: 'poe', s: 'cinto', i: 0, k: 'bread' }); eq({ a: 'poe', s: 'cinto', i: 1, k: 'band' }); ok(p.eq.cinto.join() === 'bread,band', 'comida e bandagem vão para o cinto'); eq({ a: 'poe', s: 'cinto', i: 2, k: 'mp' }); ok(!p.eq.cinto.includes('mp'), 'poção que você não tem não entra'); falas.length = 0; eq({ a: 'poe', s: 'cinto', i: 2, k: 'log' }); ok(p.eq.cinto.length === 2 && falas.length, 'tora não vai no cinto');
  eq({ a: 'poe', s: 'ferr', i: 3, k: 'bread' }); ok(!p.eq.ferr.includes('bread'), 'pão não é ferramenta'); eq({ a: 'poe', s: 'anel1', k: 'goldring' }); eq({ a: 'poe', s: 'anel2', k: 'goldring' }); ok(p.eq.anel2 === 'goldring' && !p.eq.anel1, 'um anel só ocupa um dedo');
  eq({ a: 'poe', s: 'escondido', k: 'goldring' }); ok(p.eq.escondido === 'goldring', 'item pequeno vai no espaço escondido'); eq({ a: 'poe', s: 'escondido', k: 'axe' }); ok(p.eq.escondido === 'goldring', 'machado não se esconde');
  const pao = p.inv.bread, fome = p.food; eq({ a: 'usa', i: 0 }); ok(p.inv.bread === pao - 1 && p.food > fome, 'Alt + 1 come o pão do cinto');
  delete p.inv.bread; ivRec(p); ok(!p.inv.bread && !p.eq.cinto.includes('bread'), 'acabou o pão: o espaço do cinto esvazia');
  eq({ a: 'tira', s: 'ferr', i: 0 }); ok(p.eq.ferr.length === 2 && p.inv.axe === 1, 'tirar do gancho devolve à mochila (o item nunca saiu do herói)');
  /* troca de arma roda pelos ganchos */
  p.wpn = 'sword'; p.eq.armas = ['dagger', 'halberd']; wpnSwap(p); ok(wpnKey(p) === 'dagger' && p.eq.armas.join() === 'halberd,sword', 'O troca a arma da mão pela do primeiro gancho, e a que estava na mão vai para o gancho');
  wpnSwap(p); wpnSwap(p); ok(wpnKey(p) === 'sword' && p.eq.armas.length === 2 && !p.eq.armas.includes('sword'), 'três trocas dão a volta');
  delete p.inv.wp_dagger; ivRec(p); ok(!p.eq.armas.includes('dagger') && p.eq.armas.includes('halberd'), 'vendeu a adaga: sai do gancho');
  ok(pinfo(p).eqv === ivVis(p), 'a ficha pública leva o que aparece no corpo');
  /* chega pelo olá, conferido */
  rec.length = 0; const q = { id: 'z', name: 'Zed', cls: 'archer', voc: 1, lvl: 2, x: 300, y: 300, inv: { axe: 1 }, pk: { sz: 'saco', sk: 'rustico' }, color: '#888', skin: SKINS.archer[0].id, feats: {}, prof: {}, buffs: {} }; S.players.z = q;
  q.eq = { armas: ['greatsword', 'dagger', 'dagger'], ferr: ['axe', 'pickaxe', 'martelo'], cinto: ['log'], amuleto: 'amulet_luck', anel1: 'goldring', anel2: null, escondido: 'axe', v: 1 }; Q = ivRec(q);
  ok(Q.armas.length === 0 && Q.ferr.join() === 'axe' && !Q.cinto.length && !Q.amuleto && !Q.anel1 && !Q.escondido, 'registro trazido pelo herói: o anfitrião tira tudo o que ele não tem (a adaga inicial do arqueiro já está na mão)');
  /* cliente: tela com espaços reais */
  G.eq = JSON.parse(JSON.stringify(p.eq)); const me = Object.assign({}, p, { shea: true, stb: 0 }); E = invqEstado(me); ok(E.cinto.chips && E.cinto.max === 4 && E.ferr.chips.length === p.eq.ferr.length && E.armas.chips.length === p.eq.armas.length, 'a tela mostra cinto, ferramentas e armas guardadas como ganchos');
  ok(E.escondido.on && /Anel/.test(E.escondido.t) && E.amuleto.on, 'escondido e amuleto mostram o que está neles');
  ok(ivEscolhas(me, 'ferr').includes('axe') && !ivEscolhas(me, 'ferr').includes(p.eq.ferr[0]), 'ao clicar num gancho, a lista oferece só o que serve e ainda não está equipado'); ok(ivEscolhas(me, 'cinto').every(k => ivCinto(k) || IVE.pots[k]), 'o cinto só oferece comida, bebida, poção e bandagem');
  return out.join(String.fromCharCode(10)); })()`).split(String.fromCharCode(10)).forEach(l => console.log(l));
