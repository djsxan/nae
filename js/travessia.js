// ============================================================
//  A TRAVESSIA (refeita em 01/12 para a Baía da Caveira, aprovada na página "Baía da Caveira"): o plebeu novo era tripulante
//  do Bom Ganho, um mercante capturado pela tripulação da Capitã Rubra, e ninguém pagou o resgate. Ele acorda no porão, com o
//  navio ancorado no píer da Baía da Caveira, e ganha o Passe da Caveira para seguir até Nae, aprendendo o jogo:
//  02/12 (v3, aprovada na página das mochilas): resgate (o saco de viagem, tirar e pôr) · comida e água · a foice (colher linho) ·
//  o machado (lenha para o Defumadouro, sentindo o peso) · feira (vender) · a adaga · carenagem (primeira luta) ·
//  corte da Capitã (regras e uma escolha) · ponte da guarda (mapa, a lei de Nae) · portão. Só depois começa a trilha dos
//  Primeiros Passos. Quem já tem outro herói pode começar direto no porto. Nada é travado: quem quiser corta caminho.
// ============================================================
const TRAV = {
  premio: { 4: 12, 7: 15, 9: 20 }, lobos: 2, loboHp: 18, bicho: 'rat' /* v1.419: eram lodos, que saíram do mapa */, barris: 3, molhos: 5, toras: 4, minerio: 2, N: 10,
  passos: [null,
    { n: 'O resgate', d: 'Você acorda largado no píer, ao lado do Bom Ganho. Fale com o contramestre Oren Salgado (F perto dele): ele devolve o seu saco de viagem. Depois tire o saco com B e ponha de volta com B.' },
    { n: 'Comida e água', d: 'Coma o prato da Ti Benta no Caldeirão, na Rua da Baía (abra a mochila com I), e beba do odre que ela dá (0). Odre vazio enche em poços, rios e fontes.' },
    { n: 'A foice', d: 'A Ti Benta emprestou uma foice e quer ' + 5 + ' molhos de linho. Vá ao canteiro de mato alto em frente ao Caldeirão (a seta mostra) e segure F perto do mato. Para colher sozinho: roda de emojis (T) → ⛏ Coleta automática → 🌿 Linho e plantas.' },
    { n: 'O machado e a picareta', f: ['Fale com o Zé Gaivota no píer: ele dá um machado.', 'Corte madeira no bosque perto do Defumadouro: segure F perto de uma árvore. Leve 4 toras ao depósito, o telheiro ao lado da porta do Defumadouro. Lenha pesa: repare na mochila.', 'O depósito deu uma picareta. Quebre uma pedra (segure F perto dela) e traga 2 minérios para o caixote de pedra do mesmo depósito.'], d: 'Fale com o Zé Gaivota no píer: ele dá um machado. Corte madeira no bosque perto do Defumadouro (segure F perto de uma árvore) e leve 4 toras até o depósito, o telheiro ao lado da porta do Defumadouro. Lá você ganha uma picareta: quebre uma pedra (segure F perto dela) e traga 2 minérios para o caixote de pedra do mesmo depósito. Lenha e pedra pesam: repare na mochila.' },
    { n: 'A Feira do Butim', d: 'Venda a colher de prata ao Dário, na Feira do Butim (a pracinha morro acima). Ele compra também o linho que sobrou.' },
    { n: 'A adaga', d: 'Volte ao Oren, no píer: ele guardou uma lâmina para você.' },
    { n: 'A carenagem', d: 'Mate as duas ratazanas que saíram do porão e roem o casco deitado da carenagem, na ponta leste da praia. Saque a adaga com G, clique numa ratazana e bata com 1 a 4, na barra Arma; depois se afaste: o fôlego manda na luta.' },
    { n: 'A corte da Capitã', d: 'Entre no Encalhado, o navio deitado na areia, e fale com a Capitã Rubra.' },
    { n: 'A Ponte da Guarda', d: 'Suba a estrada para o norte, passe o poste da caveira e fale com o guarda na ponte do Canal do Porto. Aperte M para ver o mapa.' },
    { n: 'O portão', d: 'Atravesse o Bairro do Porto, suba a rua e entre em Nae pelo portão leste.' }] };
const TV_NPCS = [
  { id: 'tv_oren', name: 'Oren Salgado, o Contramestre', kind: 'tv_oren', at: [619.3, 689.4] },
  { id: 'tv_benta', name: 'Ti Benta, a Cozinheira', kind: 'tv_benta', vk: 'caldeirao', at: [614.5, 665.5] },
  { id: 'tv_ze', name: 'Zé Gaivota, o Marujo', kind: 'tv_ze', at: [617.4, 684.6] },
  { id: 'tv_simao', name: 'Velho Simão, o Vigia', kind: 'tv_simao', at: [636.5, 653.5] },
  { id: 'tv_tessa', name: 'Viúva Tessa', kind: 'tv_tessa', at: [602.5, 556.5] },
  { id: 'tv_guarda', name: 'Guarda Bastião, da Ponte', kind: 'tv_guarda', at: [539.5, 454.5] } ];

// ---------------- SERVIDOR ----------------
const tvOn = p => !!(p && p.feats && p.feats.trav && !p.feats.trav.off && p.feats.trav.s >= 1 && p.feats.trav.s <= TRAV.N);
const tvBen = () => { const [x, y] = (typeof GAIVOTAS !== 'undefined' ? GAIVOTAS.ben : [604, 638]); return [x + 0.5, y + 0.5]; };
const tvB = vk => typeof BUILDINGS !== 'undefined' ? BUILDINGS.find(b => b.vk === vk && b.cult === 'cav') : null;
const tvArm = () => { const b = BUILDINGS.find(q => q.name === 'Armazém do Rum'); if (!b) return [620, 667]; const [x, y] = doorTile(b); return [x + 0.5, y + 1.5]; };   /* na frente da porta do Armazém do Rum */
const tvDef = () => { if (typeof l25DepLugar === 'function') { const q = l25DepLugar(); if (q) return [q[0], q[1] + 1]; }   /* lista 25: entrega no depósito de lenha e pedra, ao lado da porta */ const b = BUILDINGS.find(q => q.name === 'Defumadouro'); if (!b) return [614, 648]; const [x, y] = doorTile(b), w = DOOR_V[b.door || 'S']; return [x + 0.5 + w[0], y + 0.5 + w[1]]; };   /* porta do Defumadouro, do lado de fora */
const tvCar = () => typeof CAVEIRA !== 'undefined' ? CAVEIRA.careen : [637, 670];
function tvTp(p, x, y) { Object.assign(p, { x, y, z: 0, fl: 0, fb: -1 }); p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 }); }
function tvAlvo(p, T) { const n = id => { const e = S.npcs && S.npcs[id]; return e && !e.dead ? [Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10] : null; };
  switch (T.s) { case 1: return n('tv_oren'); case 2: return n('tv_benta'); case 3: { const m = tvMato(p); if (m) return m; const c = typeof tvB === 'function' && tvB('caldeirao'); return c ? [c.x + c.w / 2, c.y + c.h + 3] : n('tv_benta'); }   /* v1.253.2: a seta vai ao capim mais perto */
    case 4: if (T.pic) return ((p.inv && p.inv.ore) || 0) >= TRAV.minerio ? tvDef() : (tvPedras()[0] || tvDef()); return !T.axe ? n('tv_ze') : tvLenha(p) >= TRAV.toras ? tvDef() : (TV_BOSQUE[0] || tvDef()); case 5: return n('cv_dario'); case 6: return n('tv_oren');
    case 7: { const w = (T.w || []).map(id => S.monsters[id]).find(m => m && m.hp > 0); return w ? [Math.round(w.x), Math.round(w.y)] : tvCar(); }
    case 8: return n('cv_rubra'); case 9: return n('tv_guarda'); case 10: return typeof CITY_X1 !== 'undefined' ? [CITY_X1 + 2, CENTER + 4.5] : null; } return null; }
/* v1.253.2 (05/12): o mato alto do linho — o capim e as samambaias a até 14 casas do ponto atrás do Caldeirão. Se houver
   menos de 8, o mundo ganha um canteiro de capim ali (ele volta sozinho depois de colhido, como o resto). A seta da missão
   aponta para o pé de capim mais perto de quem está jogando. */
function tvMatoLista() { const now = Date.now(); if (S.tvMatoL && now - S.tvMatoL.t < 2000) return S.tvMatoL.L; const c = typeof tvB === 'function' && tvB('caldeirao'); if (!c) return [];
  const cx = Math.round(c.x + c.w / 2), cy = Math.round(c.y + c.h + 3), L = [], R = 14, ok = (x, y) => { const i = y * MAP_W + x; return inBounds(x, y) && WORLD.bld[i] < 0 && !WORLD.rdir[i] && [T.GRASS, T.SAND, T.DIRT, T.FOREST].includes(WORLD.ground[i]); };
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { if (!inBounds(x, y)) continue; const o = WORLD.obj[y * MAP_W + x]; if (o === O.TALLGRASS && ok(x, y)) L.push([x, y]); }   /* lista 24: só o capim (a samambaia pede herbalista nível 2 e nem parece mato alto) */
  const voltando = (S.objBack || []).filter(q => q.o === O.TALLGRASS).length;
  if (L.length + voltando < 8 && !S.tvMatoOk) { S.tvMatoOk = 1; for (let r = 1; r <= 8 && L.length < 12; r++) for (let a = 0; a < 16 && L.length < 12; a++) { const x = Math.round(cx + Math.cos(a * 0.393) * r), y = Math.round(cy + Math.sin(a * 0.393) * r * 0.7); if (ok(x, y) && WORLD.obj[y * MAP_W + x] === O.NONE && !L.some(q => q[0] === x && q[1] === y)) { setObj(y * MAP_W + x, O.TALLGRASS); L.push([x, y]); } } }
  S.tvMatoL = { t: now, L }; return L; }
function tvMato(p) { const perto = L => { let best = null, bd = 1e9; for (const [x, y] of L) { if (WORLD.obj[y * MAP_W + x] !== O.TALLGRASS) continue; const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = [x, y]; } } return best; };
  return perto(typeof TV_LINHO !== 'undefined' ? TV_LINHO : []) || perto(tvMatoLista()); }   /* lista 24: primeiro o canteiro atrás do Caldeirão (o centro da casa é o número inteiro) */
const tvLenha = p => ((p.inv && p.inv.log) || 0) + ((p.inv && p.inv.hardwood) || 0);
const tvMortos = T => Math.min(TRAV.lobos, Math.max(T.k || 0, (T.w || []).filter(id => !(S.monsters[id] && S.monsters[id].hp > 0)).length));
function tvView(p) { const T = p.feats.trav; return { s: T.s, off: T.off ? 1 : 0, alvo: tvOn(p) ? tvAlvo(p, T) : null, sub: T.s === 1 ? [T.pk ? 1 : 0, T.poff ? 1 : 0, T.pon ? 1 : 0] : T.s === 2 ? [T.benta ? 1 : 0, T.ate ? 1 : 0, T.drank ? 1 : 0] : T.s === 3 ? [Math.min(TRAV.molhos, Math.max(0, ((p.inv && p.inv.flaxraw) || 0) - (T.fx0 || 0))), TRAV.molhos] : T.s === 4 ? [T.axe ? 1 : 0, T.pic ? TRAV.toras : Math.min(TRAV.toras, tvLenha(p)), TRAV.toras, T.pic ? 1 : 0, Math.min(TRAV.minerio, (p.inv && p.inv.ore) || 0), TRAV.minerio] : T.s === 5 ? [T.vendeu ? 1 : 0] : T.s === 7 ? [tvMortos(T), TRAV.lobos] : null }; }
function tvSend(p) { const v = tvView(p), k = JSON.stringify(v); if (k === p._tvK) return; p._tvK = k; Net.toOne(p.id, { t: 'trav', v }); }
function tvNext(p, extra) { const T = p.feats.trav, s = T.s, pr = TRAV.premio[s] || 0; let got = 0; if (pr) { got = s === 4 || s === 7 || typeof coroaPay !== 'function' ? pr : coroaPay(pr);   /* na Caveira quem paga é a tripulação; em Nae, o tesouro da Coroa */ p.gold = (p.gold || 0) + got; }
  T.s = s + 1; T.t = T.t || []; T.t[s] = Math.round((Date.now() - (T.st || Date.now())) / 1000);
  tell(p, '⚓ A Travessia: ' + TRAV.passos[s].n + ' ✔' + (got ? ' (+' + got + ' de ouro)' : '') + (T.s <= TRAV.N ? ' · Agora: ' + TRAV.passos[T.s].n + '.' : '') + (extra ? ' ' + extra : ''));
  if (T.s === 3) { if (!p.inv.sickle) p.inv.sickle = 1; T.fx0 = p.inv.flaxraw || 0; setTimeout(() => { if (S.players[p.id]) tell(p, '💡 Coleta automática: segure T para abrir a roda de emojis e escolha ⛏ Coleta automática → 🌿 Linho e plantas. O personagem vai sozinho de pé em pé de linho; ande para parar. Serve também para lenha e minério.'); }, 2500); }   /* a foice da Ti Benta */
  if (T.s === 7 && !(T.w && T.w.length)) tvLobos(p, T);
  if (T.s > TRAV.N) tvFim(p); sendStat(p); p._tvK = null; tvSend(p); }
function tvFim(p, pulou) { const T = p.feats.trav; T.s = TRAV.N + 1; if (pulou) T.off = 1; for (const id of T.w || []) if (S.monsters[id] && !S.monsters[id].aggro) delete S.monsters[id]; if (!p.pk) p.pk = { sz: 'saco', sk: 'rustico' };   /* quem pula ou termina sem mochila leva o saco */
  if (!pulou) tell(p, '⚓ Você chegou a Nae. Começam os seus primeiros passos na cidade.');
  if (typeof trStart === 'function' && p.voc === 0 && !(p.feats.tr && p.feats.tr.s > 1)) { trStart(p); p._trK = null; if (typeof trSend === 'function') setTimeout(() => { if (S.players[p.id]) trSend(p); }, 800); } }
function tvStart(p) { p.feats = p.feats || {}; p.feats.trav = { s: 1, v: 3, st: Date.now(), t: [] }; delete p.feats.tr; p.inv.tv_colher = 1; p.pk = null; p.poc = ['tv_colher']; if (typeof packLog === 'function') packLog(estOwner(p), 'Os piratas tomaram o Bom Ganho: você acordou sem mochila. O Oren, no píer, guardou o seu saco.');   /* chega sem mochila: o Oren devolve o saco */ tvTp(p, PALAF.inicio[0], PALAF.inicio[1]); p._tvK = null;
  setTimeout(() => { if (!S.players[p.id]) return; tell(p, '⚓ O Bom Ganho foi tomado por piratas e está ancorado na Baía da Caveira. Tiraram você do porão e largaram no píer, sem a sua mochila, com uma colher de prata escondida no bolso. O contramestre chama ali perto.'); tvSend(p); sendStat(p); }, 2500); }
function tvLobos(p, T) { const F = tvCar(); T.w = []; T.k = 0;
  for (let k = 0; k < TRAV.lobos; k++) { let x = F[0] - 3 + k * 5, y = F[1] - 3; for (let t = 0; t < 30 && !canStand(x, y, 0); t++) { x = F[0] - 5 + Math.random() * 9; y = F[1] - 5 + Math.random() * 4; }
    const id = S.nextMid++; S.monsters[id] = { id, type: TRAV.bicho, zone: zoneAt(Math.round(x), Math.round(y)), x, y, homeX: x, homeY: y, hp: TRAV.loboHp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: 1, path: null, pathT: 0, wander: null, waitUntil: 0, trav: p.id }; T.w.push(id); } }
/* a adaga velha: o plebeu saca com G e bate mais forte que com os punhos (some da conta quando ele entra numa guilda) */
function tvAdaga(p) { if (p.inv.tv_adaga || p.voc !== 0) return false; p.inv.tv_adaga = 1; p.wpn = 'dagger'; p.sheathed = true; p.autoShea = false; p.sheT = 0;   /* lista 25: depois de coletar o jogo dava a 'arma' por sacada (punhos), e o primeiro G guardava a adaga em vez de sacar */ sendStat(p); return true; }
/* conta a morte de verdade: a ratazana da missão (morta por qualquer um) ou qualquer outra que o jogador mate perto da carenagem */
if (typeof killMonster === 'function' && typeof S !== 'undefined') { const _kmTV = killMonster; killMonster = function (m, p) { try { const o = m && m.trav ? S.players[m.trav] : null, F = tvCar();
  const conta = q => { if (q && tvOn(q) && q.feats.trav.s === 7 && q.feats.trav.w && q.feats.trav.w.length) { q.feats.trav.k = (q.feats.trav.k || 0) + 1; q._tvK = null; } };
  if (o) conta(o); else if (p && m.type === TRAV.bicho && dist(m.x, m.y, F[0], F[1]) < 14) conta(p); } catch (e) { } return _kmTV.apply(this, arguments); }; }
function tvCheck(p) { if (p.voc !== 0 && p.wpn === 'dagger' && !(p.inv && p.inv.wp_dagger > 0) && !(WPN_START[p.cls] || []).includes('dagger')) delete p.wpn; const T = p.feats.trav;
  if (T.s === 2 && T.benta && T.ate && T.drank) tvNext(p, 'A Ti Benta sorri: "Agora sim. Tome esta foice emprestada: o mato alto atrás do Caldeirão está pedindo corte."');
  if (T.s === 3 && ((p.inv.flaxraw || 0) - (T.fx0 || 0)) >= TRAV.molhos) tvNext(p, 'A Ti Benta confere o linho: "Linho bom! Fique com a foice. O Zé, no píer, precisa de braço para a lenha."');
  if (T.s === 4 && T.axe && !T.pic && tvLenha(p) >= TRAV.toras) { const [dx, dy] = tvDef(); if (dist(p.x, p.y, dx, dy) < 2.6) { let n = TRAV.toras; for (const k of ['log', 'hardwood']) { const q = Math.min(n, p.inv[k] || 0); if (q) { p.inv[k] -= q; if (p.inv[k] <= 0) delete p.inv[k]; n -= q; } } near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 1200 }); if (typeof gainXp === 'function') gainXp(p, 6); T.pic = 1; if (!p.inv.pickaxe) p.inv.pickaxe = 1; tvPedras(); p._tvK = null; sendStat(p); tell(p, '⚓ As toras estão entregues. O fumeiro estende uma picareta: "O fogão está bambo. Quebre uma pedra ali no pé do morro (segure F perto dela) e traga ' + TRAV.minerio + ' minérios para calçar." O marcador mostra a pedra.'); } }
  if (T.s === 4 && T.pic && ((p.inv && p.inv.ore) || 0) >= TRAV.minerio) { const [dx, dy] = tvDef(); if (dist(p.x, p.y, dx, dy) < 2.6) { p.inv.ore -= TRAV.minerio; if (p.inv.ore <= 0) delete p.inv.ore; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 1200 }); if (typeof gainXp === 'function') gainXp(p, 6); tvNext(p, 'O fogão do Defumadouro ficou firme e o Zé conta as moedas: "As suas primeiras. Fique com o machado e a picareta. Agora a feira: o Dário compra qualquer coisa, até colher roubada."'); } }
  if (T.s === 5 && p._cvColher && !T.vendeu) { T.vendeu = 1; p._tvK = null; }
  if (T.s === 5 && T.vendeu) tvNext(p, 'O Dário cochicha: "o Oren anda te procurando no píer".');
  if (T.s === 7 && T.w && T.w.length && tvMortos(T) >= TRAV.lobos) tvNext(p, 'O Gancho Ferreira joga as moedas: "Casco limpo! Agora vá ao Encalhado, que a Capitã quer ver a cara do marujo novo."');
  if (T.s === 10 && typeof CASTLE !== 'undefined' && p.x > CASTLE.x0 && p.x < CITY_X1 && p.y > CASTLE.y0 && p.y < CASTLE.y1) tvNext(p); }
/* conversa com cada morador da Travessia, conforme o passo */
function tvTalk(p, id, say) { const T = p.feats.trav || {}, s = tvOn(p) ? T.s : 0;
  if (id === 'tv_oren') { if (s === 1 && !T.pk) { T.pk = 1; if (!p.pk) p.pk = { sz: 'saco', sk: 'rustico' }; p._tvK = null; sendStat(p); say('Acordou, marujo? Pois é: o Bom Ganho agora é da Capitã Rubra, e ninguém pagou o seu resgate. Na Caveira, quem não tem dono trabalha. Tome o seu saco de viagem, que eu salvei do saque. Aprenda logo: tire com B e ponha de volta com B. Mochila largada aqui some. E a colher no seu bolso? Eu não vi nada. Venda na feira.'); return; }
    if (tvOn(p) && T.pk && !p.pk && !Object.keys(p.inv || {}).some(k => /^pk_/.test(k) && p.inv[k] > 0) && !(typeof packMinhas === 'function' && packMinhas(p).length)) { p.pk = { sz: 'saco', sk: 'rustico' }; sendStat(p); say('Perdeu o saco? Marujo novo perde até a sombra. Tome outro, e não desgrude dele.'); return; }   /* v1.336 */
    if (s === 1) { say(!T.poff ? 'Tire o saco das costas (B). Perto de uma mesa, ele vai para a mesa.' : 'Agora ponha de volta (B, perto dele).'); return; }
    if (s === 6) { tvAdaga(p); say('Agora sim, uma lâmina: adaga de pescador, G saca e guarda. O Gancho, na carenagem, paga quem der cabo das ratazanas do casco.'); tvNext(p); return; }
    say(['A maré sobe à tarde. O Bom Ganho vai ganhar bandeira nova.', 'Fui contramestre de mercante por vinte anos. Pirata paga melhor e chicoteia menos.', 'Nae fica ao norte, subindo a estrada. Mas quem sai da Caveira sem o passe da Capitã não volta.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_benta') { if (s === 2 && !T.benta) { T.benta = 1; p.inv.caldeirada = (p.inv.caldeirada || 0) + 1; p.hasSkin = true; p.pots = p.pots || {}; p.pots.water = Math.max(p.pots.water || 0, 3); p._tvK = null; sendStat(p); say('Mais um que o mar trouxe, coitado. Tome uma caldeirada quente e este odre com água. Abra a mochila (I), coma, e beba do odre (0). Vazio, ele enche em poço, rio ou fonte.'); return; }
    if (s === 2 && !T.ate) { say('Coma primeiro! Mochila (I), clique na caldeirada.'); return; }
    if (s === 2 && !T.drank) { say('Agora beba do odre (0). Água é vida, filho.'); return; }
    if (s === 3) { say('O canteiro de mato alto fica aqui em frente, no campo. Segure F perto dele, com a foice, ou use a Coleta automática da roda de emojis (T). ' + TRAV.molhos + ' molhos de linho!'); return; }
    say(['Cozinho para pirata há trinta anos. Nenhum reclamou duas vezes.', 'Se cair por aí, a gente te cuida aqui na Caveira. Já vi muito marujo voltar machucado.', 'Antes isto aqui era a Ponta das Gaivotas, vila de pescador. Agora é da Capitã. O peixe é o mesmo.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_ze') { if (s === 4 && !T.axe) { T.axe = 1; if (!p.inv.axe) p.inv.axe = 1; p._tvK = null; sendStat(p); say('O Defumadouro está sem lenha, e peixe sem fumaça não vende. Tome este machado: corte madeira no bosque ali perto (segure F perto de uma árvore) e traga ' + TRAV.toras + ' toras até o depósito, o telheiro ao lado da porta do Defumadouro. Madeira pesa, viu? Olhe a mochila.'); return; }
    if (s === 4) { say(tvLenha(p) >= TRAV.toras ? 'Isso! Leve até o depósito, o telheiro ao lado da porta do Defumadouro.' : 'Faltam toras: ' + tvLenha(p) + ' de ' + TRAV.toras + '. A árvore cai depois de uns golpes.'); return; }
    if (s < 4) { say(s <= 2 ? 'Primeiro passe na Ti Benta, que ela não deixa ninguém trabalhar de barriga vazia.' : 'Termine o linho da Benta, que depois eu tenho serviço.'); return; }
    say(['Rum no armazém é rum que ninguém rouba. Quase ninguém.', 'Eu era pescador. Agora sou marujo de pirata. O mar é o mesmo, o patrão é que mudou.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_simao') { if (!(p.feats.tvSimao) && (p.inv.berries || 0) >= 2) { p.inv.berries -= 2; if (p.inv.berries <= 0) delete p.inv.berries; p.feats.tvSimao = 1; p.inv.bread = (p.inv.bread || 0) + 1; p.gold = (p.gold || 0) + 5; sendStat(p); say('Frutinhas! Tome um pão e umas moedas. Daqui da vigia eu toco o sino quando aparece vela da Coroa.'); return; }
    say(p.feats.tvSimao ? ['Daqui de cima se vê a barra inteira. Nenhum navio da Coroa entra sem eu ver.', 'O sino tocou duas vezes este ano. As duas, alarme falso.'][Math.floor(Math.random() * 2)] : 'Me traga duas frutas silvestres dos arbustos da trilha (F perto deles), que eu dou um pão e umas moedas. Corra com Shift, de olho no fôlego.'); return; }
  if (id === 'tv_tessa') { say(['O trigo vai bem este ano. Os bichos do brejo é que não me deixam dormir.', 'Vem da Caveira? Não conto a ninguém. Meu falecido também vinha.', 'Siga a estrada para o norte: a Ponte da Guarda fica no canal.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_guarda') { if (s === 9 && T.her === 1) { say('Alto! Ouvi dizer que tem uma herança esperando por você lá na costa, ao norte do farol. Vá ver a sua casa primeiro; a cidade não sai do lugar.'); return; }
    if (s === 9) { say('Alto! Vem da Caveira, é? Dá para sentir o cheiro de rum daqui. Escute bem: do poste da caveira para cá vale a lei da Coroa. Arma guardada dentro dos muros (G), nada de briga nem roubo, senão é cadeia, e toda compra paga o imposto do rei.' + (p.inv.tv_carta ? ' E essa carta lacrada... não é da minha conta.' : '') + ' Trabalho honesto tem no quadro de avisos da praça do mercado. Pode passar.'); tvNext(p); return; }
    say(['A Coroa me paga para vigiar a ponte, e eu vigio. Até as gaivotas.', 'Pirata da Caveira aqui não manda nada. Lá eles fazem o que querem.'][Math.floor(Math.random() * 2)]); return; } }
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naTV = npcAction; npcAction = function (p, m) {
  if (m && m.n === 'cv_rubra' && (m.a === 'cvtalk' || m.a === 'cvcarta')) { const sn = S.npcs.cv_rubra, say = text => Net.toOne(p.id, { t: 'npc', n: 'cv_rubra', text }); p.feats = p.feats || {};
    if (sn && dist(p.x, p.y, sn.x, sn.y) <= 3.5) {
      if (m.a === 'cvcarta') { if (!p.inv.tv_passe) { say('Carta minha só leva quem tem o meu passe.'); return; } if (p.feats.cvCarta) { say('Você já levou a minha carta. Não abuse.'); return; } p.inv.tv_carta = 1; p.feats.cvCarta = 1; sendStat(p); say('Para o Corvin, em Nae. Em mãos, e sem abrir. Ele vai saber pagar.'); return; }
      if (tvOn(p) && p.feats.trav.s === 8 && !p.feats.trav.cvok && typeof cvRec === 'function') { say('Mensageiro a pé não me serve. O Oren soltou o cavalo que vinha no porão do Bom Ganho e o bicho fugiu para o mato: vá buscá-lo, monte nele, e depois conversamos.'); return; }   /* lista 24: primeiro o cavalo, depois a carta */
      if (tvOn(p) && p.feats.trav.s === 8) { if (typeof hdCartaPara === 'function' && !p.feats.trav.her && hdCartaPara(p)) p.feats.trav.her = 1; p.inv.tv_passe = 1; sendStat(p); say('Então você é o marujo do Bom Ganho que raspou o meu casco. Escute o Código da Baía: a Guarda de Nae não passa do poste da caveira. Procurado aqui dorme em paz. A feira não paga imposto a rei nenhum. Briga é livre, mas quem bate em quem não reage paga multa, e quem insiste fica marcado. E recém-chegado é sagrado. Tome o meu passe: com ele você entra, sai e volta. Ah, e se for a Nae... tenho uma carta para um amigo. Se quiser levar, é só pedir.'); tvNext(p); return; } } }
  const d = m && TV_NPCS.find(q => q.id === m.n); if (!d || !/^tv/.test(m.a || '')) return _naTV.apply(this, arguments);
  const sn = S.npcs && S.npcs[d.id]; if (!sn) return; if (dist(p.x, p.y, sn.x, sn.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; } p.feats = p.feats || {};
  const say = text => Net.toOne(p.id, { t: 'npc', n: d.id, text });
  if (m.a === 'tvtalk') { tvTalk(p, d.id, say); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'talk', txt: '💬', ms: 1 }); return; }
  if (m.a === 'tvbarril' && d.id === 'tv_ze') { const T = p.feats.trav; if (!tvOn(p) || T.s !== 2) { say('O rum já está no armazém. Obrigado, marujo!'); return; } if (!T.benta || !T.ate) { say('Primeiro coma o prato da Ti Benta.'); return; }
    if ((T.rum || 0) >= TRAV.barris) { tvNext(p, 'O Zé conta as moedas: "Tome, as suas primeiras. Agora a feira: o Dário compra qualquer coisa, até colher roubada."'); return; }
    if (T.carr) { say('Você já está com um barril no ombro! Leve ao Armazém do Rum.'); return; } if (p.lifted) { say('Largue o que está carregando primeiro.'); return; }
    T.carr = 1; p.lifted = O.BARREL; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 900 }); say(['Esse é pesado. Até o Armazém do Rum, ali na rua!', 'Cuidado, não derrube!', 'Mais um. Força, marujo!'][T.rum || 0] || 'Mais um!'); p._tvK = null; tvSend(p); return; }
  return _naTV.apply(this, arguments); }; }
/* comer conta no passo da praia */
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiTV = useItem; useItem = function (p, k) { const n0 = p && p.inv ? p.inv[k] || 0 : 0, w0 = p && p.pots ? p.pots.water || 0 : 0, d0 = p ? p.water ?? 100 : 100, r = _uiTV.apply(this, arguments);
  try { const T = p && p.feats && p.feats.trav; if (tvOn(p) && T.s === 2 && FOOD[k] && (p.inv[k] || 0) < n0) { T.ate = 1; p._tvK = null; tvSend(p); } if (tvOn(p) && T.s === 2 && T.benta && k === 'water' && ((p.pots && p.pots.water || 0) < w0 || (p.water ?? 100) > d0)) { T.drank = 1; p._tvK = null; tvSend(p); } } catch (e) { } return r; }; }
/* tirar e pôr a mochila contam no passo 1 (chamado por js/mochila.js) */
function tvPackEvt(p, k) { try { const T = p && p.feats && p.feats.trav; if (!tvOn(p) || T.s !== 1 || !T.pk) return; if (k === 'off') T.poff = 1; else if (k === 'on' && T.poff) T.pon = 1; p._tvK = null; if (T.poff && T.pon) tvNext(p, 'O Oren ri: "Isso! Mochila largada é mochila perdida, aqui na Caveira. A Ti Benta, no Caldeirão da Rua da Baía, dá um prato a quem chega."'); else tvSend(p); } catch (e) { } }
/* quem cai antes de chegar à cidade acorda na pracinha da Caveira */
if (typeof respawnTemple === 'function' && typeof S !== 'undefined') { const _rtTV = respawnTemple; respawnTemple = function (p) { const r = _rtTV.apply(this, arguments); try { if (tvOn(p) && S.players[p.id]) { const [x, y] = tvBen(); tvTp(p, x, y); tell(p, 'Você acorda na pracinha da Caveira, com a Ti Benta abanando o seu rosto. "Descansa, que o mar não foge."'); } } catch (e) { } return r; }; }
if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'travessia.passos', function (next, now) { next(now); if (now - (S.tvT || 0) < 1000) return; S.tvT = now;
  for (const p of Object.values(S.players)) { try { if (tvOn(p)) { tvCheck(p); if (tvOn(p)) tvSend(p); }
    if (p.inv && p.inv.tv_carta && S.npcs && S.npcs.k_whisper) { const n = S.npcs.k_whisper; if (!n.dead && !n.downed && (n.fl || 0) === (p.fl || 0) && dist(n.x, n.y, p.x, p.y) < 2.6) { delete p.inv.tv_carta; p.gold = (p.gold || 0) + 40; p.feats.cvCartaOk = 1; sendStat(p); Net.toOne(p.id, { t: 'npc', n: 'k_whisper', text: 'Uma caveira no lacre... A Rubra ainda se lembra de mim. Você não leu, leu? Ótimo. Tome, pelo incômodo, e esqueça o meu rosto. Ou não: posso precisar de você.' }); tell(p, '✉ Você entregou a carta da Capitã ao Mestre Corvin (+40 de ouro).'); } } } catch (e) { console.warn('travessia', e); } } }, 9320);
if (typeof hostOnClient === 'function' && typeof S !== 'undefined') { const _hoTV = hostOnClient; hostOnClient = function (from, m) {
  if (m && m.t === 'sheathe' && S.players[from] && S.players[from].voc === 0 && plArm(S.players[from]) && !S.players[from].duel) { const p = S.players[from]; if (!p.wpn || !wpnHas(p, p.wpn)) { p.wpn = Object.keys(WEAPONS).find(w => wpnHas(p, w)) || 'dagger'; p.sheathed = true; }   /* lista 41: fica com a arma que tem na mão (a maça comprada não volta a ser adaga) */   /* lista 25: a primeira vez sempre saca */ p.autoShea = false; sheatheToggle(p); return; }   /* plebeu com a adaga: G saca e guarda */
  if (m && m.t === 'trilha' && m.a === 'pular') { const p = S.players[from]; if (p && tvOn(p)) { tvFim(p, 1); tvTp(p, 596.5, 436.5); tell(p, 'Travessia dispensada: você está no Bairro do Porto. O portão leste da cidade fica subindo a rua.'); p._tvK = null; Net.toOne(p.id, { t: 'trav', v: tvView(p) }); return; } }
  const r = _hoTV.apply(this, arguments);
  if (m && m.t === 'hello' && typeof MAP_W !== 'undefined' && MAP_W >= 768) { const p = S.players[from]; if (p) { p.feats = p.feats || {}; const f0 = m.feats && typeof m.feats === 'object' ? m.feats : {}, t0 = f0.trav;
    if (t0 && typeof t0 === 'object' && isFinite(t0.s)) { let s = clamp(t0.s | 0, 1, 11); const velha = !t0.v; if (velha) s = s <= 4 ? 1 : s === 5 ? 9 : s <= 7 ? 10 : 11; else if (t0.v === 2) s = ({ 1: 1, 2: 2, 3: 5, 4: 7, 5: 8, 6: 9, 7: 10, 8: 11 })[clamp(t0.s | 0, 1, 8)];   /* Travessia antiga (Ponta das Gaivotas) e a de 7 passos (v2): cada passo vai para o seu lugar na de 10 */
      const v3 = t0.v === 3; p.feats.trav = { s, v: 3, off: t0.off ? 1 : 0, st: Date.now(), t: Array.isArray(t0.t) ? t0.t.slice(0, 11).map(x => +x || 0) : [], pk: v3 && t0.pk ? 1 : 0, poff: v3 && t0.poff ? 1 : 0, pon: v3 && t0.pon ? 1 : 0, benta: !velha && t0.benta ? 1 : 0, ate: !velha && t0.ate ? 1 : 0, drank: v3 && t0.drank ? 1 : 0, fx0: v3 ? t0.fx0 | 0 : 0, axe: v3 && t0.axe ? 1 : 0, vendeu: !velha && t0.vendeu ? 1 : 0, her: v3 ? (t0.her | 0) : 0, cvok: v3 && t0.cvok ? 1 : 0, cvid: v3 && t0.cvid ? String(t0.cvid) : 0, eqok: v3 && t0.eqok ? 1 : 0, eqdado: v3 && t0.eqdado ? 1 : 0 };   /* lista 24: a herança e o cavalo não se perdem ao sair e voltar */
      if (s >= 2 && !p.pk && tvOn(p) && !(typeof packMinhas === 'function' && packMinhas(p).length)) p.pk = { sz: 'saco', sk: 'rustico' };
      if (tvOn(p)) { if (!f0.tr) delete p.feats.tr; if (velha && s === 1) { p.inv.tv_colher = p.inv.tv_colher || 1; tvTp(p, PALAF.inicio[0], PALAF.inicio[1]); } else if (!isFinite(m.px)) { const [x, y] = tvBen(); tvTp(p, x, y); } } }
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 1) tvStart(p);   /* herói novo: chega preso no Bom Ganho */
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 0) { p.feats.trav = { s: TRAV.N + 1, v: 3, off: 1, t: [] }; if (!p.pk) p.pk = { sz: 'saco', sk: 'rustico' }; if (!isFinite(m.px)) tvTp(p, 596.5, 436.5); }   /* quem já tem herói pode começar no porto */
    setTimeout(() => { const q = S.players[from]; if (q && q.feats && q.feats.trav) { q._tvK = null; Net.toOne(q.id, { t: 'trav', v: tvView(q) }); } }, 1600); } }
  return r; }; }
if (typeof LOOT !== 'undefined') LOOT.tv_adaga = { name: 'Adaga Velha do Oren', price: 30, icon: '🔪', color: '#b8bcc4', desc: 'Presente do contramestre Oren. Com ela na mão (G saca e guarda), o plebeu bate bem mais forte que com os punhos. Quem entra numa guilda troca pela arma da vocação.' };
/* o bosque do Zé (02/12): a Baía quase não tinha árvore de cortar (o coqueiro não se corta); 7 árvores perto do Defumadouro para a missão do machado */
const TV_BOSQUE = (() => { if (typeof WORLD === 'undefined' || typeof MAP_W === 'undefined' || MAP_W < 768 || typeof BUILDINGS === 'undefined') return []; const b = BUILDINGS.find(q => q.name === 'Defumadouro'); if (!b) return []; const out = [], cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const doors = BUILDINGS.filter(q => Math.abs(q.x - cx) < 30 && Math.abs(q.y - cy) < 30).map(q => doorTile(q));
  for (let r = 4; r <= 11 && out.length < 7; r++) for (let a = 0; a < 32 && out.length < 7; a++) { const x = Math.round(cx + Math.cos(a / 32 * 6.283) * r), y = Math.round(cy + Math.sin(a / 32 * 6.283) * r), i = y * MAP_W + x, g = WORLD.ground[i];
    if (WORLD.bld[i] >= 0 || WORLD.rdir[i] || ![O.NONE, O.TALLGRASS, O.FERN].includes(WORLD.obj[i]) || g === T.WATER || g === T.SHALLOW || g === T.BRIDGE || g === T.COBBLE) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ax, ay]) => WORLD.rdir[i + ay * MAP_W + ax])) continue;   /* v1.325: nenhuma árvore encostada na trilha */
    if (out.some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) < 3) || doors.some(([dx, dy]) => Math.abs(dx - x) <= 2 && Math.abs(dy - y) <= 2)) continue;
    let viz = 0; for (let k = 0; k < 4; k++) { const j = i + [1, -1, MAP_W, -MAP_W][k]; if (WORLD.bld[j] >= 0 || BLOCKING.has(WORLD.obj[j])) viz++; } if (viz) continue;
    WORLD.obj[i] = O.TREE; out.push([x + 0.5, y + 0.5]); } return out; })();
/* o canteiro de linho da Ti Benta (lista 24, 05/12): a seta apontava para capim solto, que se confunde com o enfeite do chão
   (e atrás da casa o telhado esconde tudo). Agora há um canteiro cerrado de mato alto em campo aberto, do lado da porta do
   Caldeirão, sem prédio a menos de 4 casas para não ficar escondido, e é para ele que a missão aponta. */
const TV_LINHO = (() => { if (typeof WORLD === 'undefined' || typeof MAP_W === 'undefined' || MAP_W < 768 || typeof BUILDINGS === 'undefined') return []; const c = tvB('caldeirao'); if (!c) return [];
  const w = DOOR_V[c.door || 'S'], [px, py] = doorTile(c), fx = px + w[0] * 5, fy = py + w[1] * 5;
  const livre = (x, y) => { if (!inBounds(x, y)) return false; const i = y * MAP_W + x; return WORLD.bld[i] < 0 && !WORLD.rdir[i] && [O.NONE, O.TALLGRASS, O.FERN, O.FLOWER].includes(WORLD.obj[i]) && [T.GRASS, T.FOREST].includes(WORLD.ground[i]); };
  const aberto = (x, y) => { for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const i = (y + dy) * MAP_W + x + dx; if (inBounds(x + dx, y + dy) && (WORLD.bld[i] >= 0 && Math.abs(dx) <= 6 && Math.abs(dy) <= 6 || [O.PALM, O.TREE, O.PINE, O.OAK].includes(WORLD.obj[i]))) return false; } return true; };
  const bloco = (x, y) => { const L = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= 2.3 && livre(x + dx, y + dy)) L.push([x + dx, y + dy]); return L; };
  let best = null, bd = 1e9; for (let y = Math.round(fy) - 14; y <= Math.round(fy) + 14; y++) for (let x = Math.round(fx) - 14; x <= Math.round(fx) + 14; x++) { if (!livre(x, y) || !aberto(x, y)) continue; const L = bloco(x, y); if (L.length < 14) continue; const d = Math.hypot(x - fx, y - fy); if (d < bd) { bd = d; best = L; } }
  if (!best) { for (let r = 2; r <= 14 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.round(fx + Math.cos(a * 0.262) * r), y = Math.round(fy + Math.sin(a * 0.262) * r), L = livre(x, y) ? bloco(x, y) : []; if (L.length >= 9) best = L; } }
  for (const [x, y] of best || []) WORLD.obj[y * MAP_W + x] = O.TALLGRASS; return best || []; })();
/* moradores da Travessia (a Ti Benta fica no balcão do Caldeirão) */
if (typeof NPCS !== 'undefined' && typeof MAP_W !== 'undefined' && MAP_W >= 768) for (const d of TV_NPCS) { if (NPCS.some(q => q.id === d.id)) continue; let [x, y] = d.at;
  if (d.vk) { const b = tvB(d.vk); if (b) { const L = interiorLayout(b, 0).npc; if (L) [x, y] = bLocal(b, L.i, L.j); } }
  const def = { id: d.id, name: d.name, kind: d.kind, x, y }; NPCS.push(def);
  if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }

// ---------------- CLIENTE ----------------
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  G.trav = null;
  if (typeof helloMsg === 'function') { const _hmTV = helloMsg; helloMsg = function () { const m = _hmTV.apply(this, arguments); try { if (m && !m.feats) m.trav = G.travPular ? 0 : 1; } catch (e) { } return m; }; }   /* herói novo (nada salvo): pela Travessia, ou pelo porto se pediu */
  if (typeof clientOnServer === 'function') { const _coTV = clientOnServer; clientOnServer = function (m) {
    if (m && m.t === 'trav') { G.trav = m.v; if (G.me) { G.me.feats = G.me.feats || {}; const o = G.me.feats.trav || (G.me.feats.trav = {}); o.s = m.v.s; o.off = m.v.off; }
      if (m.v.s <= TRAV.N && !m.v.off) G.trilha = { s: 1, off: 0, alvo: m.v.alvo, trav: 1 }; else if (G.trilha && G.trilha.trav) G.trilha = null;
      if (typeof trRender === 'function') trRender(); return; }
    return _coTV.apply(this, arguments); }; }
  if (typeof trRender === 'function') { const _trTV = trRender; globalThis.trRender = function () { const T = G.trav; if (!T || T.off || T.s > TRAV.N) return _trTV.apply(this, arguments);
    let d = document.getElementById('trilha'); if (!d) { _trTV.apply(this, arguments); d = document.getElementById('trilha'); } if (!d) return; d.classList.remove('hidden');
    const nAg = T.s + (T.eq === 2 ? 1 : 0) + (T.cv === 2 ? 1 : 0) + (T.her === 2 ? 1 : 0), nTot = TRAV.N + (T.eq || (T.s < 7 && typeof TV_EQ !== 'undefined') ? 1 : 0) + (T.cv || (T.s < 8 && typeof CAVJ !== 'undefined') ? 1 : 0) + (T.her ? 1 : 0);   /* v1.416: a conta inclui o equipamento, o cavalo e a herança */
    if (G.trMin) { d.innerHTML = '<button class="tr-mini" data-tr="min">⚓ A Travessia · ' + nAg + ' de ' + nTot + '</button>'; return; }
    const P = TRAV.passos; let h = '<div class="tr-head"><b>⚓ A Travessia</b><span>' + nAg + ' de ' + nTot + '</span><button data-tr="min" title="Recolher">–</button></div><ol>';
    for (let i = 1; i <= TRAV.N; i++) { if (i === 7 && T.eq === 1 && typeof TV_EQ !== 'undefined') h += '<li class="cur">' + TV_EQ.n + '<div class="tr-d">' + TV_EQ.d + '</div>' + trTarefas(['Vestir o gorro', 'Pão no cinto'], T.eqs || []) + '</li>'; if (i === 7 && T.eq === 2 && typeof TV_EQ !== 'undefined') h += '<li class="ok">' + TV_EQ.n + '</li>';   /* v1.261: o equipamento, junto da carenagem */ if (i === 8 && T.cv === 1) { h += '<li class="cur">' + TV_CAV.n + '<div class="tr-d">' + TV_CAV.d + '</div></li><li>' + P[8].n + '</li>'; continue; } if (i === 8 && T.cv === 2) h += '<li class="ok">' + TV_CAV.n + '</li>';   /* lista 24: o cavalo vem antes da Capitã */ if (i === 9 && T.her === 1 && T.s === 9) { h += '<li class="cur">' + TV_HER.n + '<div class="tr-d">' + TV_HER.d + '</div></li><li>' + P[9].n + '</li>'; continue; }
      if (i === 9 && T.her === 2) h += '<li class="ok">' + TV_HER.n + '</li>';   /* v1.253.2: a herança cumprida continua na lista */ const st = i < T.s ? 'ok' : i === T.s ? 'cur' : ''; h += '<li class="' + st + '">' + P[i].n;
      if (i === T.s) { h += '<div class="tr-d">' + (P[i].f && T.sub ? P[i].f[!T.sub[0] ? 0 : !T.sub[3] ? 1 : 2] : P[i].d) + '</div>'; const sb = trTarefas;   /* v1.416: passo comprido mostra só a parte de agora */
        if (T.sub && i === 1) h += sb(['Ganhar o saco', 'Tirar (B)', 'Pôr de volta (B)'], T.sub); if (T.sub && i === 2) h += sb(['Ti Benta', 'Comer', 'Beber (0)'], T.sub);
        if (T.sub && i === 3) h += sb(['Linho: ' + T.sub[0] + ' de ' + T.sub[1]], [T.sub[0] >= T.sub[1]]); if (T.sub && i === 4) h += sb(['Machado do Zé', 'Toras ' + T.sub[1] + '/' + T.sub[2], 'Picareta: minério ' + (T.sub[4] || 0) + '/' + (T.sub[5] || 2)], [T.sub[0], T.sub[1] >= T.sub[2], T.sub[3] && T.sub[4] >= T.sub[5]]);
        if (T.sub && i === 5) h += sb(['Vender a colher'], T.sub); if (T.sub && i === 7) h += sb(['Ratazanas: ' + T.sub[0] + ' de ' + T.sub[1]], [T.sub[0] >= T.sub[1]]); if (TRAV.premio[i]) h += '<div class="tr-pr">Recompensa: ' + TRAV.premio[i] + ' de ouro</div>'; }
      h += '</li>'; }
    d.innerHTML = h + '</ol><button class="tr-skip" data-tr="pular">Pular a Travessia</button>'; }; }
  if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
    const look = (cls, sk, c1, c2, o) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(o.trim || c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, o.x || {});
    Object.assign(NPC_LOOKS, {
      tv_oren: look('archer', 'scout', '#2a2a3a', '#a8402a', { x: { armor: 'vest', hair: tone('#1a1414'), beard: tone('#2a1a14'), skin: tone('#b88a68'), head: 'none', pirHat: 'tricorn', pirTone: '#2a1e16' } }),
      tv_benta: look('mage', 'adept~f', '#3a3a3a', '#e8dcc0', { x: { armor: 'robe', hairStyle: 'bun', hair: tone('#c8c8c8'), skin: tone('#c89870'), head: 'hood', headTone: tone('#2a2a2a') } }),
      tv_ze: look('archer', 'scout', '#e8dcc0', '#3a5a7a', { x: { armor: 'vest', hair: tone('#3a2416'), skin: tone('#a87a58'), head: 'none', pirHat: 'bandana', pirTone: '#3a5a7a' } }),
      tv_simao: look('mage', 'adept', '#1e2a4a', '#e8dcc0', { x: { armor: 'robe', hair: tone('#e8e8e8'), beard: tone('#f0f0f0'), skin: tone('#d8a880'), head: 'cap', headTone: tone('#1e2a4a') } }),
      tv_tessa: look('mage', 'adept~f', '#5a4a2a', '#e8dcc0', { x: { armor: 'robe', hairStyle: 'braid', hair: tone('#6a4a2a'), skin: tone('#e0b896'), head: 'hood', headTone: tone('#3a3020') } }),
      tv_guarda: look('knight', 'iron', '#8a2a24', '#c8a050', { x: { armor: 'chain', hair: tone('#3a2416'), skin: tone('#d8a880'), head: 'helm' } }) });
    if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { tv_oren: 'archer', tv_benta: 'mage', tv_ze: 'archer', tv_simao: 'mage', tv_tessa: 'mage', tv_guarda: 'knight' });
    if (typeof FEM_KINDS !== 'undefined') for (const k of ['tv_benta', 'tv_tessa']) FEM_KINDS.add(k); }
  if (typeof NPC_DIALOG !== 'undefined') { const talk = ['Conversar', { a: 'tvtalk' }];
    Object.assign(NPC_DIALOG, {
      tv_oren: { greet: 'Ei, você do porão! Venha cá, marujo.', opts: [talk] },
      tv_benta: { greet: 'Senta, filho, que a caldeirada está quente.', opts: [talk] },
      tv_ze: { greet: 'Opa! O Defumadouro vive com fome de lenha.', opts: [talk] },
      tv_simao: { greet: 'Hum? Visita na vigia? Faz tempo.', opts: [talk] },
      tv_tessa: { greet: 'Ah, um viajante! Será que você pode me ajudar?', opts: [talk] },
      tv_guarda: { greet: 'Ponte da Guarda, a serviço da Coroa.', opts: [talk] } });
    if (NPC_DIALOG.cv_rubra) NPC_DIALOG.cv_rubra.opts.splice(1, 0, ['✉ Pedir a carta para o Corvin', { a: 'cvcarta' }]);
    /* v1.416: a conversa que faz a missão andar vem em primeiro, com a âncora e um nome que diz o que é */
    const tvRot = id => { const T = G.trav; if (!T || T.off || T.s > TRAV.N) return ''; const s = T.s, sub = T.sub || [];
      if (id === 'tv_oren') return s === 1 ? (sub[0] ? '⚓ O que eu faço com o saco?' : '⚓ Pedir o meu saco de viagem') : s === 6 ? '⚓ Pedir a lâmina que ele guardou' : '';
      if (id === 'tv_benta') return s === 2 ? (sub[0] ? '⚓ E agora, Ti Benta?' : '⚓ Pedir um prato de comida') : s === 3 ? '⚓ Onde fica o linho?' : '';
      if (id === 'tv_ze') return s === 4 ? (sub[0] ? '⚓ Quantas toras faltam?' : '⚓ Pedir o machado') : '';
      if (id === 'tv_guarda') return s === 9 ? '⚓ Pedir passagem para Nae' : '';
      if (id === 'cv_rubra') return s === 8 ? '⚓ Apresentar-se à Capitã' : ''; return ''; };
    if (typeof buildDialogOptions === 'function' && typeof Nae !== 'undefined') Nae.gancho('buildDialogOptions', 'travessia.rotulo', function (next, id) { const r = next(id); try { const rot = tvRot(id), box = document.getElementById('dlg-opts'); if (rot && box) for (const b of box.querySelectorAll(':scope>button')) if (b.textContent === 'Conversar' && !b.dataset.cvRaw) { b.textContent = rot; b.dataset.cvMissao = 1; b.classList.add('active'); break; } } catch (e) { } return r; }, 380); }
}

/* ---- A herança (lista 19): quem recebe a carta da Capitã Rubra herda a casa da costa antes de subir para Nae. O passo
   aparece entre a corte da Capitã e a Ponte da Guarda; termina quando a pessoa chega com a carta e herda. ---- */
const TV_HER = { n: 'A herança', d: 'A Capitã Rubra entregou uma carta lacrada: um parente seu morreu e deixou a casa da costa, ao norte do farol, para você. Leve a carta até lá (entre na cerca da herdade) para herdar. Depois, a cidade.' };
if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'travessia.heranca', function (next, now) { next(now); if (now - (S.tvHerT || 0) < 1000) return; S.tvHerT = now;
  for (const p of Object.values(S.players)) { const T = p.feats && p.feats.trav; if (!T || T.her !== 1) continue; const H = typeof hdRec === 'function' && hdRec();
    if (H && H.dono === estOwner(p)) { T.her = 2; p._tvK = null; tvSend(p); tell(p, '⚓ A herança ✔ · A casa da costa é sua (o painel dela explica como recuperar). Agora siga para Nae: fale com o guarda na Ponte da Guarda, ao norte.'); }
    else if (H && (H.dono || (H.carta && H.carta !== estOwner(p)))) { T.her = 0; p._tvK = null; tvSend(p); } } }, 35895);
if (typeof tvView === 'function') { const _tvvH = tvView; tvView = function (p) { const v = _tvvH(p), T = p.feats.trav; if (T && T.cvok) v.cv = 2; else if (T && T.s === 8 && typeof cvRec === 'function') { v.cv = 1; if (tvOn(p)) { const a = tvCavAlvo(p, T); if (a) v.alvo = a; } } if (T && T.her === 2) v.her = 2; if (T && T.her === 1 && T.s === 9) { v.her = 1; if (tvOn(p) && typeof HD !== 'undefined') v.alvo = [HD.porta[0] + 0.5, HD.porta[1] + 1.5]; } return v; }; }

/* ---- O cavalo (lista 24, 05/12): antes da corte da Capitã (e da carta), o recém-chegado resgata o cavalo que vinha no porão
   do Bom Ganho e fugiu para o mato. O cavalo é dele: a missão termina quando ele monta (roda de emojis, T). ---- */
const TV_CAV = { n: 'O cavalo', d: 'O cavalo que vinha no porão do Bom Ganho fugiu para o mato quando os piratas o desembarcaram. O Oren disse que é seu se você o buscar: siga a seta, chegue perto e abra a roda de emojis (T) → 🐴 Montar. Montado, W/A/S/D anda e Shift acelera; T → Descer do cavalo. U assobia e ele vem.' };
function tvCavLugar() { const F = tvCar(), ok = (x, y) => inBounds(x, y) && canStand(x, y, 0) && WORLD.bld[y * MAP_W + x] < 0 && [T.GRASS, T.DIRT, T.FOREST, T.SAND].includes(WORLD.ground[y * MAP_W + x]) && WORLD.obj[y * MAP_W + x] === O.NONE;
  for (let r = 7; r <= 18; r++) for (let a = 0; a < 16; a++) { const x = Math.round(F[0] + Math.cos(a * 0.393 + 3.9) * r), y = Math.round(F[1] - 5 + Math.sin(a * 0.393 + 3.9) * r * 0.6); if (ok(x, y) && ok(x + 1, y) && ok(x, y + 1) && ok(x - 1, y)) return [x, y]; }
  return [Math.round(F[0]), Math.round(F[1]) - 7]; }
function tvCavAlvo(p, T) { const L = typeof cvRec === 'function' && cvRec(), h = L && T.cvid && L.h[T.cvid]; if (!h) return null; const r = S.cvR && S.cvR[h.id]; return [Math.round((r ? r.x : h.x) * 10) / 10, Math.round((r ? r.y : h.y) * 10) / 10]; }
function tvCavTick(p, T) { const L = cvRec(); if (!L) return; const meus = cvDe(p), feito = txt => { T.cvok = 1; p._tvK = null; tvSend(p); if (txt) tell(p, txt); };
  const mont = p.cav && meus.find(h => h.id === p.cav); if (mont) { feito('⚓ O cavalo ✔ · ' + mont.nome + ' agora é seu. U assobia e ele vem; Shift acelera; T desce. Agora a Capitã Rubra, no Encalhado (desça do cavalo para entrar).'); return; }
  if (T.cvid && L.h[T.cvid] && L.h[T.cvid].est !== 'morto' && L.h[T.cvid].dono === estOwner(p)) return;
  if (meus.length) { const h = meus.find(q => q.est === 'solto'); if (h) { T.cvid = h.id; p._tvK = null; tvSend(p); return; } feito(''); return; }   /* já tem cavalo guardado no estábulo: segue adiante */
  const [x, y] = tvCavLugar(), id = 'cv' + (++L.seq), nome = CAVJ.nomes[(L.seq * 7) % CAVJ.nomes.length]; L.h[id] = { id, dono: estOwner(p), nomeDono: p.name, nome, pel: 'baio', est: 'solto', x, y, fol: CAVJ.fol.max, vida: 100, vinc: 0 };
  T.cvid = id; if (typeof estateSave === 'function') estateSave(); p._tvK = null; tvSend(p);
  tell(p, '🐴 O Oren grita do píer: "Ei, marujo! O baio que vinha no porão fugiu para o mato quando o desembarcaram. Ninguém aqui quer correr atrás de cavalo: se você o pegar, é seu." Siga a seta, chegue perto e use a roda de emojis (T) → Montar.'); }
if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'travessia.cavalo', function (next, now) { next(now); if (now - (S.tvCavT || 0) < 1000) return; S.tvCavT = now; if (typeof cvRec !== 'function') return;
  for (const p of Object.values(S.players)) { const T = p.feats && p.feats.trav; if (!T || T.s !== 8 || T.cvok || !tvOn(p)) continue; try { tvCavTick(p, T); } catch (e) { T.cvok = 1; } } }, 35896);

/* lista 21: pedras para a missão da picareta — as rochas a até 25 casas do Defumadouro; se houver menos de 3, o mundo ganha
   pedras num lugar livre ali perto (elas voltam sozinhas depois de quebradas, como as outras) */
function tvPedras() { const [dx, dy] = tvDef(), cx = Math.round(dx), cy = Math.round(dy), L = []; const livre = (x, y) => { const i = y * MAP_W + x; return inBounds(x, y) && WORLD.obj[i] === O.NONE && WORLD.bld[i] < 0 && !WORLD.rdir[i] && [T.GRASS, T.SAND, T.DIRT, T.FOREST].includes(WORLD.ground[i]); };
  for (let y = cy - 25; y <= cy + 25; y++) for (let x = cx - 25; x <= cx + 25; x++) { if (!inBounds(x, y)) continue; const o = WORLD.obj[y * MAP_W + x]; if (o === O.ROCK) L.push([x, y, Math.hypot(x - cx, y - cy)]); }
  if (L.length < 3 && !S.tvPedrasOk) { S.tvPedrasOk = 1; let k = 0; for (let r = 5; r <= 14 && L.length < 3; r++) for (let a = 0; a < 16 && L.length < 3; a++) { const x = Math.round(cx + Math.cos(a * 0.39 + k) * r), y = Math.round(cy + Math.sin(a * 0.39 + k) * r); if (livre(x, y) && livre(x + 1, y) && livre(x, y + 1) && !L.some(q => Math.hypot(q[0] - x, q[1] - y) < 3)) { setObj(y * MAP_W + x, O.ROCK); L.push([x, y, r]); k += 1.3; } } }
  return L.sort((a, b) => a[2] - b[2]).map(q => [q[0], q[1]]); }
