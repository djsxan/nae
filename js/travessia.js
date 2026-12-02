// ============================================================
//  A TRAVESSIA (refeita em 01/12 para a Baía da Caveira, aprovada na página "Baía da Caveira"): o plebeu novo era tripulante
//  do Bom Ganho, um mercante capturado pela tripulação da Capitã Rubra, e ninguém pagou o resgate. Ele acorda no porão, com o
//  navio ancorado no píer da Baía da Caveira, e ganha o Passe da Caveira para seguir até Nae, aprendendo o jogo:
//  resgate (falar, adaga) · praia (mochila, comer, primeiro trabalho) · feira (vender e comprar) · carenagem (primeira luta) ·
//  corte da Capitã (regras e uma escolha) · ponte da guarda (mapa, a lei de Nae) · portão. Só depois começa a trilha dos
//  Primeiros Passos. Quem já tem outro herói pode começar direto no porto. Nada é travado: quem quiser corta caminho.
// ============================================================
const TRAV = {
  premio: { 2: 12, 4: 15, 7: 20 }, lobos: 2, loboHp: 18, bicho: 'slime', barris: 3,
  passos: [null,
    { n: 'O resgate', d: 'Você acorda no porão do Bom Ganho. Fale com o contramestre Oren Salgado no píer (F perto dele).' },
    { n: 'A praia das barracas', d: 'Coma o prato da Ti Benta no Caldeirão, na Rua da Baía (abra a mochila com I), e ajude o Zé: leve 3 barris de rum do píer até o Armazém do Rum.' },
    { n: 'A Feira do Butim', d: 'Venda a colher de prata ao Dário, na Feira do Butim (a pracinha morro acima), e compre um odre de água.' },
    { n: 'A carenagem', d: 'Raspe os dois lodos grudados no casco deitado da carenagem, na ponta leste da praia. Saque a adaga com G, bata e se afaste: o fôlego manda na luta.' },
    { n: 'A corte da Capitã', d: 'Entre no Encalhado, o navio deitado na areia, e fale com a Capitã Rubra.' },
    { n: 'A Ponte da Guarda', d: 'Suba a estrada para o norte, passe o poste da caveira e fale com o guarda na ponte do Canal do Porto. Aperte M para ver o mapa.' },
    { n: 'O portão', d: 'Atravesse o Bairro do Porto, suba a rua e entre em Nae pelo portão leste.' }] };
const TV_NPCS = [
  { id: 'tv_oren', name: 'Oren Salgado, o Contramestre', kind: 'tv_oren', at: [620.5, 682.5] },
  { id: 'tv_benta', name: 'Ti Benta, a Cozinheira', kind: 'tv_benta', vk: 'caldeirao', at: [612.5, 665.5] },
  { id: 'tv_ze', name: 'Zé Gaivota, o Marujo', kind: 'tv_ze', at: [618.6, 676.5] },
  { id: 'tv_simao', name: 'Velho Simão, o Vigia', kind: 'tv_simao', at: [636.5, 653.5] },
  { id: 'tv_tessa', name: 'Viúva Tessa', kind: 'tv_tessa', at: [602.5, 556.5] },
  { id: 'tv_guarda', name: 'Guarda Bastião, da Ponte', kind: 'tv_guarda', at: [539.5, 454.5] } ];

// ---------------- SERVIDOR ----------------
const tvOn = p => !!(p && p.feats && p.feats.trav && !p.feats.trav.off && p.feats.trav.s >= 1 && p.feats.trav.s <= 7);
const tvBen = () => { const [x, y] = (typeof GAIVOTAS !== 'undefined' ? GAIVOTAS.ben : [604, 638]); return [x + 0.5, y + 0.5]; };
const tvB = vk => typeof BUILDINGS !== 'undefined' ? BUILDINGS.find(b => b.vk === vk && b.cult === 'cav') : null;
const tvArm = () => { const b = BUILDINGS.find(q => q.name === 'Armazém do Rum'); if (!b) return [620, 667]; const [x, y] = doorTile(b); return [x + 0.5, y + 1.5]; };   /* na frente da porta do Armazém do Rum */
const tvCar = () => typeof CAVEIRA !== 'undefined' ? CAVEIRA.careen : [637, 670];
function tvTp(p, x, y) { Object.assign(p, { x, y, z: 0, fl: 0, fb: -1 }); p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 }); }
function tvAlvo(p, T) { const n = id => { const e = S.npcs && S.npcs[id]; return e && !e.dead ? [Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10] : null; };
  switch (T.s) { case 1: return n('tv_oren'); case 2: return !T.benta || !T.ate ? n('tv_benta') : T.carr ? tvArm() : n('tv_ze'); case 3: return n('cv_dario');
    case 4: { const w = (T.w || []).map(id => S.monsters[id]).find(m => m && m.hp > 0); return w ? [Math.round(w.x), Math.round(w.y)] : tvCar(); }
    case 5: return n('cv_rubra'); case 6: return n('tv_guarda'); case 7: return typeof CITY_X1 !== 'undefined' ? [CITY_X1 + 2, CENTER + 4.5] : null; } return null; }
const tvMortos = T => Math.min(TRAV.lobos, Math.max(T.k || 0, (T.w || []).filter(id => !(S.monsters[id] && S.monsters[id].hp > 0)).length));
function tvView(p) { const T = p.feats.trav; return { s: T.s, off: T.off ? 1 : 0, alvo: tvOn(p) ? tvAlvo(p, T) : null, sub: T.s === 2 ? [T.benta ? 1 : 0, T.ate ? 1 : 0, Math.min(TRAV.barris, T.rum || 0)] : T.s === 3 ? [T.vendeu ? 1 : 0, p.hasSkin ? 1 : 0] : T.s === 4 ? [tvMortos(T), TRAV.lobos] : null }; }
function tvSend(p) { const v = tvView(p), k = JSON.stringify(v); if (k === p._tvK) return; p._tvK = k; Net.toOne(p.id, { t: 'trav', v }); }
function tvNext(p, extra) { const T = p.feats.trav, s = T.s, pr = TRAV.premio[s] || 0; let got = 0; if (pr) { got = s === 2 || s === 4 || typeof coroaPay !== 'function' ? pr : coroaPay(pr);   /* na Caveira quem paga é a tripulação; em Nae, o tesouro da Coroa */ p.gold = (p.gold || 0) + got; }
  T.s = s + 1; T.t = T.t || []; T.t[s] = Math.round((Date.now() - (T.st || Date.now())) / 1000);
  tell(p, '⚓ A Travessia: ' + TRAV.passos[s].n + ' ✔' + (got ? ' (+' + got + ' de ouro)' : '') + (T.s <= 7 ? ' · Agora: ' + TRAV.passos[T.s].n + '.' : '') + (extra ? ' ' + extra : ''));
  if (T.s === 4 && !(T.w && T.w.length)) tvLobos(p, T);
  if (T.s > 7) tvFim(p); sendStat(p); p._tvK = null; tvSend(p); }
function tvFim(p, pulou) { const T = p.feats.trav; T.s = 8; if (pulou) T.off = 1; for (const id of T.w || []) if (S.monsters[id] && !S.monsters[id].aggro) delete S.monsters[id]; if (T.carr) { T.carr = 0; if (p.lifted === O.BARREL) p.lifted = null; }
  if (!pulou) tell(p, '⚓ Você chegou a Nae. Começam os seus primeiros passos na cidade.');
  if (typeof trStart === 'function' && p.voc === 0 && !(p.feats.tr && p.feats.tr.s > 1)) { trStart(p); p._trK = null; if (typeof trSend === 'function') setTimeout(() => { if (S.players[p.id]) trSend(p); }, 800); } }
function tvStart(p) { p.feats = p.feats || {}; p.feats.trav = { s: 1, v: 2, st: Date.now(), t: [] }; delete p.feats.tr; p.inv.tv_colher = 1; tvTp(p, 620.6, 688.5); p._tvK = null;
  setTimeout(() => { if (!S.players[p.id]) return; tell(p, '⚓ O Bom Ganho foi tomado por piratas e está ancorado na Baía da Caveira. Você acorda no porão, com uma colher de prata escondida no bolso. Alguém chama no píer.'); tvSend(p); sendStat(p); }, 2500); }
function tvLobos(p, T) { const F = tvCar(); T.w = []; T.k = 0;
  for (let k = 0; k < TRAV.lobos; k++) { let x = F[0] - 3 + k * 5, y = F[1] - 3; for (let t = 0; t < 30 && !canStand(x, y, 0); t++) { x = F[0] - 5 + Math.random() * 9; y = F[1] - 5 + Math.random() * 4; }
    const id = S.nextMid++; S.monsters[id] = { id, type: TRAV.bicho, zone: zoneAt(Math.round(x), Math.round(y)), x, y, homeX: x, homeY: y, hp: TRAV.loboHp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: 1, path: null, pathT: 0, wander: null, waitUntil: 0, trav: p.id }; T.w.push(id); } }
/* a adaga velha: o plebeu saca com G e bate mais forte que com os punhos (some da conta quando ele entra numa guilda) */
function tvAdaga(p) { if (p.inv.tv_adaga || p.voc !== 0) return false; p.inv.tv_adaga = 1; sendStat(p); return true; }
/* conta a morte de verdade: o lodo da missão (morto por qualquer um) ou qualquer lodo que o jogador mate perto da carenagem */
if (typeof killMonster === 'function' && typeof S !== 'undefined') { const _kmTV = killMonster; killMonster = function (m, p) { try { const o = m && m.trav ? S.players[m.trav] : null, F = tvCar();
  const conta = q => { if (q && tvOn(q) && q.feats.trav.s === 4 && q.feats.trav.w && q.feats.trav.w.length) { q.feats.trav.k = (q.feats.trav.k || 0) + 1; q._tvK = null; } };
  if (o) conta(o); else if (p && m.type === TRAV.bicho && dist(m.x, m.y, F[0], F[1]) < 14) conta(p); } catch (e) { } return _kmTV.apply(this, arguments); }; }
function tvCheck(p) { if (p.voc !== 0 && p.wpn === 'dagger' && !(p.inv && p.inv.wp_dagger > 0) && !(WPN_START[p.cls] || []).includes('dagger')) delete p.wpn; const T = p.feats.trav;
  if (T.s === 2 && T.carr) { if (p.lifted !== O.BARREL) { T.carr = 0; p._tvK = null; tell(p, 'O barril caiu! Pegue outro com o Zé, no píer.'); }
    else { const [ax, ay] = tvArm(); if (dist(p.x, p.y, ax, ay) < 2.6) { p.lifted = null; T.carr = 0; T.rum = (T.rum || 0) + 1; p._tvK = null; if (typeof gainXp === 'function') gainXp(p, 3); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 1200 }); if (T.rum >= TRAV.barris) tvNext(p, 'Três barris no armazém! O Zé vem correndo e conta as moedas: "Tome, as suas primeiras. Agora a feira: o Dário compra qualquer coisa, até colher roubada."'); else tell(p, 'Barril no armazém (' + T.rum + ' de ' + TRAV.barris + '). Pegue outro com o Zé.'); } } }
  if (T.s === 3 && p._cvColher && !T.vendeu) { T.vendeu = 1; p._tvK = null; }
  if (T.s === 3 && T.vendeu && p.hasSkin) tvNext(p, 'O Dário cochicha: "a Capitã quer gente na carenagem; ali o Gancho paga quem raspa o casco".');
  if (T.s === 4 && T.w && T.w.length && tvMortos(T) >= TRAV.lobos) tvNext(p, 'O Gancho Ferreira joga as moedas: "Casco limpo! Agora vá ao Encalhado, que a Capitã quer ver a cara do marujo novo."');
  if (T.s === 7 && typeof CASTLE !== 'undefined' && p.x > CASTLE.x0 && p.x < CITY_X1 && p.y > CASTLE.y0 && p.y < CASTLE.y1) tvNext(p); }
/* conversa com cada morador da Travessia, conforme o passo */
function tvTalk(p, id, say) { const T = p.feats.trav || {}, s = tvOn(p) ? T.s : 0;
  if (id === 'tv_oren') { if (s === 1) { tvAdaga(p); say('Acordou, marujo? Pois é: o Bom Ganho agora é da Capitã Rubra, e ninguém pagou o seu resgate. Na Caveira, quem não tem dono trabalha. Tome esta adaga velha (G saca e guarda), que a ilha tem bicho. A Ti Benta, no Caldeirão da Rua da Baía, dá um prato a quem chega. E a colher no seu bolso? Eu não vi nada. Venda na feira.'); tvNext(p); return; }
    say(['A maré sobe à tarde. O Bom Ganho vai ganhar bandeira nova.', 'Fui contramestre de mercante por vinte anos. Pirata paga melhor e chicoteia menos.', 'Nae fica ao norte, subindo a estrada. Mas quem sai da Caveira sem o passe da Capitã não volta.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_benta') { if (s === 2 && !T.benta) { T.benta = 1; p.inv.caldeirada = (p.inv.caldeirada || 0) + 1; sendStat(p); say('Mais um que o mar trouxe, coitado. Tome uma caldeirada quente. Abra a mochila (I) e coma. Depois o Zé, no píer, paga uns trocados a quem carrega barril.'); return; }
    if (s === 2 && !T.ate) { say('Coma primeiro! Mochila (I), clique na caldeirada.'); return; }
    say(['Cozinho para pirata há trinta anos. Nenhum reclamou duas vezes.', 'Se cair por aí, a gente te cuida aqui na Caveira. Já vi muito marujo voltar machucado.', 'Antes isto aqui era a Ponta das Gaivotas, vila de pescador. Agora é da Capitã. O peixe é o mesmo.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_ze') { if (s === 2 && (T.rum || 0) < TRAV.barris) { say(!T.benta ? 'Primeiro passe na Ti Benta, que ela não deixa ninguém trabalhar de barriga vazia.' : T.carr ? 'Esse barril vai para o Armazém do Rum, ali na rua. Não derrube!' : 'Quer ganhar uns trocados? Pegue um barril de rum e leve até o Armazém do Rum. São ' + TRAV.barris + '.'); return; }
    if (s === 2 && !T.ate) { say('Coma o prato da Benta antes, marujo.'); return; }
    say(['Rum no armazém é rum que ninguém rouba. Quase ninguém.', 'Eu era pescador. Agora sou marujo de pirata. O mar é o mesmo, o patrão é que mudou.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_simao') { if (!(p.feats.tvSimao) && (p.inv.berries || 0) >= 2) { p.inv.berries -= 2; if (p.inv.berries <= 0) delete p.inv.berries; p.feats.tvSimao = 1; p.inv.bread = (p.inv.bread || 0) + 1; p.gold = (p.gold || 0) + 5; sendStat(p); say('Frutinhas! Tome um pão e umas moedas. Daqui da vigia eu toco o sino quando aparece vela da Coroa.'); return; }
    say(p.feats.tvSimao ? ['Daqui de cima se vê a barra inteira. Nenhum navio da Coroa entra sem eu ver.', 'O sino tocou duas vezes este ano. As duas, alarme falso.'][Math.floor(Math.random() * 2)] : 'Me traga duas frutas silvestres dos arbustos da trilha (F perto deles), que eu dou um pão e umas moedas. Corra com Shift, de olho no fôlego.'); return; }
  if (id === 'tv_tessa') { say(['O trigo vai bem este ano. Os bichos do brejo é que não me deixam dormir.', 'Vem da Caveira? Não conto a ninguém. Meu falecido também vinha.', 'Siga a estrada para o norte: a Ponte da Guarda fica no canal.'][Math.floor(Math.random() * 3)]); return; }
  if (id === 'tv_guarda') { if (s === 6) { say('Alto! Vem da Caveira, é? Dá para sentir o cheiro de rum daqui. Escute bem: do poste da caveira para cá vale a lei da Coroa. Arma guardada dentro dos muros (G), nada de briga nem roubo, senão é cadeia, e toda compra paga o imposto do rei.' + (p.inv.tv_carta ? ' E essa carta lacrada... não é da minha conta.' : '') + ' Trabalho honesto tem no quadro de avisos da praça do mercado. Pode passar.'); tvNext(p); return; }
    say(['A Coroa me paga para vigiar a ponte, e eu vigio. Até as gaivotas.', 'Pirata da Caveira aqui não manda nada. Lá eles fazem o que querem.'][Math.floor(Math.random() * 2)]); return; } }
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naTV = npcAction; npcAction = function (p, m) {
  if (m && m.n === 'cv_rubra' && (m.a === 'cvtalk' || m.a === 'cvcarta')) { const sn = S.npcs.cv_rubra, say = text => Net.toOne(p.id, { t: 'npc', n: 'cv_rubra', text }); p.feats = p.feats || {};
    if (sn && dist(p.x, p.y, sn.x, sn.y) <= 3.5) {
      if (m.a === 'cvcarta') { if (!p.inv.tv_passe) { say('Carta minha só leva quem tem o meu passe.'); return; } if (p.feats.cvCarta) { say('Você já levou a minha carta. Não abuse.'); return; } p.inv.tv_carta = 1; p.feats.cvCarta = 1; sendStat(p); say('Para o Corvin, em Nae. Em mãos, e sem abrir. Ele vai saber pagar.'); return; }
      if (tvOn(p) && p.feats.trav.s === 5) { p.inv.tv_passe = 1; sendStat(p); say('Então você é o marujo do Bom Ganho que raspou o meu casco. Escute o Código da Baía: a Guarda de Nae não passa do poste da caveira. Procurado aqui dorme em paz. A feira não paga imposto a rei nenhum. Briga é livre, mas quem bate em quem não reage paga multa, e quem insiste fica marcado. E recém-chegado é sagrado. Tome o meu passe: com ele você entra, sai e volta. Ah, e se for a Nae... tenho uma carta para um amigo. Se quiser levar, é só pedir.'); tvNext(p); return; } } }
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
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiTV = useItem; useItem = function (p, k) { const n0 = p && p.inv ? p.inv[k] || 0 : 0, r = _uiTV.apply(this, arguments);
  try { const T = p && p.feats && p.feats.trav; if (tvOn(p) && T.s === 2 && FOOD[k] && (p.inv[k] || 0) < n0) { T.ate = 1; p._tvK = null; tvSend(p); } } catch (e) { } return r; }; }
/* quem cai antes de chegar à cidade acorda na pracinha da Caveira */
if (typeof respawnTemple === 'function' && typeof S !== 'undefined') { const _rtTV = respawnTemple; respawnTemple = function (p) { const r = _rtTV.apply(this, arguments); try { if (tvOn(p) && S.players[p.id]) { const [x, y] = tvBen(); tvTp(p, x, y); if (p.feats.trav.carr) { p.feats.trav.carr = 0; p.lifted = null; } tell(p, 'Você acorda na pracinha da Caveira, com a Ti Benta abanando o seu rosto. "Descansa, que o mar não foge."'); } } catch (e) { } return r; }; }
if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'travessia.passos', function (next, now) { next(now); if (now - (S.tvT || 0) < 1000) return; S.tvT = now;
  for (const p of Object.values(S.players)) { try { if (tvOn(p)) { tvCheck(p); if (tvOn(p)) tvSend(p); }
    if (p.inv && p.inv.tv_carta && S.npcs && S.npcs.k_whisper) { const n = S.npcs.k_whisper; if (!n.dead && !n.downed && (n.fl || 0) === (p.fl || 0) && dist(n.x, n.y, p.x, p.y) < 2.6) { delete p.inv.tv_carta; p.gold = (p.gold || 0) + 40; p.feats.cvCartaOk = 1; sendStat(p); Net.toOne(p.id, { t: 'npc', n: 'k_whisper', text: 'Uma caveira no lacre... A Rubra ainda se lembra de mim. Você não leu, leu? Ótimo. Tome, pelo incômodo, e esqueça o meu rosto. Ou não: posso precisar de você.' }); tell(p, '✉ Você entregou a carta da Capitã ao Mestre Corvin (+40 de ouro).'); } } } catch (e) { console.warn('travessia', e); } } }, 9320);
if (typeof hostOnClient === 'function' && typeof S !== 'undefined') { const _hoTV = hostOnClient; hostOnClient = function (from, m) {
  if (m && m.t === 'sheathe' && S.players[from] && S.players[from].voc === 0 && S.players[from].inv.tv_adaga && !S.players[from].duel) { const p = S.players[from]; p.wpn = 'dagger'; p.autoShea = false; sheatheToggle(p); return; }   /* plebeu com a adaga: G saca e guarda */
  if (m && m.t === 'trilha' && m.a === 'pular') { const p = S.players[from]; if (p && tvOn(p)) { tvFim(p, 1); tvTp(p, 596.5, 436.5); tell(p, 'Travessia dispensada: você está no Bairro do Porto. O portão leste da cidade fica subindo a rua.'); p._tvK = null; Net.toOne(p.id, { t: 'trav', v: tvView(p) }); return; } }
  const r = _hoTV.apply(this, arguments);
  if (m && m.t === 'hello' && typeof MAP_W !== 'undefined' && MAP_W >= 768) { const p = S.players[from]; if (p) { p.feats = p.feats || {}; const f0 = m.feats && typeof m.feats === 'object' ? m.feats : {}, t0 = f0.trav;
    if (t0 && typeof t0 === 'object' && isFinite(t0.s)) { let s = clamp(t0.s | 0, 1, 8); const velha = !t0.v; if (velha && s <= 7) s = s <= 4 ? 1 : s === 5 ? 6 : 7;   /* Travessia antiga (Ponta das Gaivotas): recomeça no Bom Ganho, ou segue da ponte */
      p.feats.trav = { s, v: 2, off: t0.off ? 1 : 0, st: Date.now(), t: Array.isArray(t0.t) ? t0.t.slice(0, 8).map(x => +x || 0) : [], benta: !velha && t0.benta ? 1 : 0, ate: !velha && t0.ate ? 1 : 0, rum: velha ? 0 : clamp(t0.rum | 0, 0, TRAV.barris), vendeu: !velha && t0.vendeu ? 1 : 0 };
      if (tvOn(p)) { if (!f0.tr) delete p.feats.tr; if (velha && s === 1) { p.inv.tv_colher = p.inv.tv_colher || 1; tvTp(p, 620.6, 688.5); } else if (!isFinite(m.px)) { const [x, y] = tvBen(); tvTp(p, x, y); } } }
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 1) tvStart(p);   /* herói novo: chega preso no Bom Ganho */
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 0) { p.feats.trav = { s: 8, v: 2, off: 1, t: [] }; if (!isFinite(m.px)) tvTp(p, 596.5, 436.5); }   /* quem já tem herói pode começar no porto */
    setTimeout(() => { const q = S.players[from]; if (q && q.feats && q.feats.trav) { q._tvK = null; Net.toOne(q.id, { t: 'trav', v: tvView(q) }); } }, 1600); } }
  return r; }; }
if (typeof LOOT !== 'undefined') LOOT.tv_adaga = { name: 'Adaga Velha do Oren', price: 30, icon: '🔪', color: '#b8bcc4', desc: 'Presente do contramestre Oren. Com ela na mão (G saca e guarda), o plebeu bate bem mais forte que com os punhos. Quem entra numa guilda troca pela arma da vocação.' };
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
    if (m && m.t === 'trav') { G.trav = m.v; if (G.me) { G.me.feats = G.me.feats || {}; const o = G.me.feats.trav || (G.me.feats.trav = {}); o.s = m.v.s; o.off = m.v.off; if (m.v.sub && m.v.s === 2) { o.benta = m.v.sub[0]; o.ate = m.v.sub[1]; o.rum = m.v.sub[2]; } }
      if (m.v.s <= 7 && !m.v.off) G.trilha = { s: 1, off: 0, alvo: m.v.alvo, trav: 1 }; else if (G.trilha && G.trilha.trav) G.trilha = null;
      if (typeof trRender === 'function') trRender(); return; }
    return _coTV.apply(this, arguments); }; }
  if (typeof trRender === 'function') { const _trTV = trRender; globalThis.trRender = function () { const T = G.trav; if (!T || T.off || T.s > 7) return _trTV.apply(this, arguments);
    let d = document.getElementById('trilha'); if (!d) { _trTV.apply(this, arguments); d = document.getElementById('trilha'); } if (!d) return; d.classList.remove('hidden');
    if (G.trMin) { d.innerHTML = '<button class="tr-mini" data-tr="min">⚓ A Travessia · ' + T.s + ' de 7</button>'; return; }
    const P = TRAV.passos; let h = '<div class="tr-head"><b>⚓ A Travessia</b><span>' + T.s + ' de 7</span><button data-tr="min" title="Recolher">–</button></div><ol>';
    for (let i = 1; i <= 7; i++) { const st = i < T.s ? 'ok' : i === T.s ? 'cur' : ''; h += '<li class="' + st + '">' + (i < T.s ? '✔ ' : i === T.s ? '▶ ' : '· ') + P[i].n;
      if (i === T.s) { h += '<div class="tr-d">' + P[i].d + '</div>'; if (T.sub && i === 2) h += '<div class="tr-sub">' + ['Ti Benta', 'Comer', 'Barris ' + T.sub[2] + '/' + TRAV.barris].map((n, k) => (k < 2 ? T.sub[k] : T.sub[2] >= TRAV.barris) ? '✔ ' + n : '○ ' + n).join(' · ') + '</div>';
        if (T.sub && i === 3) h += '<div class="tr-sub">' + ['Vender a colher', 'Comprar o odre'].map((n, k) => T.sub[k] ? '✔ ' + n : '○ ' + n).join(' · ') + '</div>';
        if (T.sub && i === 4) h += '<div class="tr-sub">Lodos: ' + T.sub[0] + ' de ' + T.sub[1] + '</div>'; if (TRAV.premio[i]) h += '<div class="tr-pr">Recompensa: ' + TRAV.premio[i] + ' de ouro</div>'; }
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
      tv_ze: { greet: 'Opa! Cuidado com os barris.', opts: [['🛢 Pegar um barril de rum', { a: 'tvbarril' }], talk] },
      tv_simao: { greet: 'Hum? Visita na vigia? Faz tempo.', opts: [talk] },
      tv_tessa: { greet: 'Ah, um viajante! Será que você pode me ajudar?', opts: [talk] },
      tv_guarda: { greet: 'Ponte da Guarda, a serviço da Coroa.', opts: [talk] } });
    if (NPC_DIALOG.cv_rubra) NPC_DIALOG.cv_rubra.opts.splice(1, 0, ['✉ Pedir a carta para o Corvin', { a: 'cvcarta' }]); }
}
