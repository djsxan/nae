// ============================================================
//  CASA DE BANHOS DO VAPOR RUBRO — etapa 2 (16/12; respostas do dono: dona OK, fornalheiro OK, clientes estranhos OK,
//  banho que cura e emprego OK). Quem mora e trabalha lá:
//   · Madame Bruma, a dona (3º andar): contrata para a faxina — 3 tarefas por turno (esfregar uma banheira, levar chá a um cliente);
//   · o Velho Fornalha (porão), de seis braços, com os bonequinhos de fuligem carregando carvão: pede ajuda com os baldes;
//   · Mestre Kaito, o sushiman (2º andar): vende sushi e chá;
//   · Lírio na recepção (térreo) e Juca Vapor no banho grande (1º): ele põe você na banheira — o banho cura como nas Termas;
//   · clientes estranhos: o Mascarado (oferece ouro que vira lama; dê um sushi e ele paga de verdade), o Senhor Rabanete e os
//     Pintinhos do Orvalho de molho nas banheiras.
//  Coordenadas em casas da planta (u ao longo da fachada, v da parede do fundo para a frente). Desenho próprio para os espíritos.
// ============================================================
const ABU2 = { preco: { banho: 4, sushi: 6, cha: 2 }, paga: { tarefa: 6, turno: 6, carvao: 12 }, turnos: 2, lama: 120000,
  banheiras: [[4.5, 1.5], [4.5, 4.5], [10.5, 1.5], [10.5, 4.5]], carvao: [[5.0, 2.4], [8.6, 1.6], [3.2, 3.0]], caldeira: [6.9, 1.4], cozinha: [3.5, 1.9],
  npcs: [
    { id: 'abu_bruma', kind: 'abu_bruma', name: 'Madame Bruma', fl: 3, at: [10.5, 0.6], face: [0, 1] },
    { id: 'abu_forn', kind: 'abu_forn', name: 'Velho Fornalha', fl: -1, at: [7.5, 2.5], face: [0, -1] },
    { id: 'abu_kaito', kind: 'abu_kaito', name: 'Mestre Kaito, o sushiman', fl: 2, at: [3.5, 0.6], face: [0, 1] },
    { id: 'abu_lirio', kind: 'abu_lirio', name: 'Lírio, da recepção', fl: 0, at: [7.5, 0.5], face: [0, 1] },
    { id: 'abu_juca', kind: 'abu_juca', name: 'Juca Vapor, o atendente do banho', fl: 1, at: [7.5, 2.8], face: [0, 1] },
    { id: 'abu_masc', kind: 'abu_masc', name: 'O Mascarado', fl: 0, at: [12.4, 4.8], face: [-1, 0] },
    { id: 'abu_rab', kind: 'abu_rab', name: 'Senhor Rabanete', fl: 1, at: [10.5, 4.5], face: [0, -1] },
    { id: 'abu_pint', kind: 'abu_pint', name: 'Os Pintinhos do Orvalho', fl: 1, at: [4.5, 1.5], face: [0, 1] }] };
const ABU2_ESP = new Set(['abu_forn', 'abu_masc', 'abu_rab', 'abu_pint']);   /* desenho próprio (não são gente) */
const ABU2_FALA = {
  abu_bruma: ['Tempo é ouro, e ouro é MEU.', 'Esfregue direito, que espírito sujo não volta!', 'Hmpf. Mais clientes, mais lucro.'],
  abu_forn: ['Mais carvão, pequenos! A caldeira tem fome!', 'Ai, minhas costas… as seis.', 'Ervas de banho: uma pitada de cada gaveta.'],
  abu_kaito: ['Peixe da baía, pescado hoje cedo!', 'O segredo está no arroz.', 'Mais um prato na esteira!'],
  abu_rab: ['Ahhh… a água está no ponto.', 'Um rabanete precisa de calor para pensar.'], abu_pint: ['Piu!', 'Piu-piu!', 'Piiiu…'], abu_masc: ['…', 'Ah… ah…'] };
function abuBi() { if (typeof BUILDINGS === 'undefined') return -1; if (ABU2._bi != null && BUILDINGS[ABU2._bi] && BUILDINGS[ABU2._bi].baia && BUILDINGS[ABU2._bi].baia.aburaya) return ABU2._bi; ABU2._bi = BUILDINGS.findIndex(b => b.baia && b.baia.aburaya); return ABU2._bi; }
function abuW(u, v) { return localToWorld(BUILDINGS[abuBi()], u, v); }
function abuDir(du, dv) { const [x0, y0] = abuW(5, 3), [x1, y1] = abuW(5 + du, 3 + dv); return dirFromVecS(x1 - x0, y1 - y0); }
function abuPerto(p, fl, u, v, r) { if (!p || (p.fl || 0) !== fl || (fl !== 0 && p.fb !== abuBi())) return false;   /* no térreo o jogo não marca o prédio (fb = -1) */ const [x, y] = abuW(u, v); return dist(p.x, p.y, x, y) <= r; }
function abuDiz(p, id, t) { if (S.npcs && S.npcs[id]) Net.toOne(p.id, { t: 'npc', n: id, text: t }); else tell(p, t); }

/* ---- os moradores (do lado do servidor) ---- */
function abuGente() { if (typeof S === 'undefined' || !S.npcs || abuBi() < 0) return; for (const d of ABU2.npcs) { if (S.npcs[d.id]) continue; const [x, y] = abuW(d.at[0], d.at[1]);
    const n = { id: d.id, kind: d.kind, name: d.name, transient: true, court: 'abu', x, y, z: 0, fl: d.fl, fb: d.fl ? abuBi() : -1, postX: x, postY: y, hp: 150, maxHp: 150, downed: null, dead: false, dir: abuDir(d.face[0], d.face[1]), sit: d.id === 'abu_rab' || d.id === 'abu_forn' ? 1 : 0 };
    S.npcs[d.id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); } }
function abuRec() { S.estate = S.estate || {}; return S.estate.abu || (S.estate.abu = { turnos: {} }); }

/* ---- diálogos ---- */
if (typeof NPC_DIALOG !== 'undefined') Object.assign(NPC_DIALOG, {
  abu_bruma: { greet: 'Hmm! Um forasteiro na MINHA casa de banhos? Aqui quem não trabalha, paga. E quem trabalha… paga menos.', opts: [['🧹 Quero trabalhar aqui (faxina e chá)', { a: 'abujob' }], ['📜 Sobre a Casa de Banhos', { a: 'abucasa' }]] },
  abu_forn: { greet: 'Hã? Mais um? Seis braços e mesmo assim falta mão nesta caldeira.', opts: [['⚫ Ajudar com o carvão (3 baldes)', { a: 'abucarvao' }], ['🌿 Perguntar sobre as gavetas de ervas', { a: 'abuervas' }]] },
  abu_kaito: { greet: 'Irasshai! Peixe da baía, pescado hoje cedo. Sente-se na esteira ou leve um prato.', opts: [['🍣 Um prato de sushi — ' + ABU2.preco.sushi + ' ouro', { a: 'abusushi' }], ['🍵 Uma xícara de chá — ' + ABU2.preco.cha + ' ouro', { a: 'abucha' }]] },
  abu_lirio: { greet: 'Bem-vindo à Casa de Banhos do Vapor Rubro! O banho grande fica no 1º andar, o restaurante no 2º. O elevador é no canto.', opts: [['♨ Como funciona o banho?', { a: 'abuinfo' }]] },
  abu_juca: { greet: 'Água quente de ervas, no ponto! Quer um banho?', opts: [['♨ Entrar na banheira mais perto — ' + ABU2.preco.banho + ' ouro', { a: 'abubanho' }]] },
  abu_masc: { greet: '… (o mascarado estende as mãos cheias de ouro, em silêncio)', opts: [['🪙 Aceitar o ouro', { a: 'abuouro' }], ['🍣 Dar a ele um prato de sushi', { a: 'abudar' }]] },
  abu_rab: { greet: 'Ahhh… a água está no ponto. Um rabanete precisa de calor para pensar.', opts: [['Conversar', { a: 'abuprosa' }]] },
  abu_pint: { greet: 'Piu! Piu-piu! (três espíritos-pintinhos de molho na água, com chapéus de folha)', opts: [] } });

/* ---- as ações ---- */
if (typeof Nae !== 'undefined' && typeof npcAction === 'function' && typeof S !== 'undefined') Nae.gancho('npcAction', 'aburaya2.acoes', function (next, p, m) { if (!p || !m || typeof m.a !== 'string' || m.a.slice(0, 3) !== 'abu') return next(p, m);
  const now = now_(), R = abuRec(), dono = typeof estOwner === 'function' ? estOwner(p) : p.name, dia = typeof estDay === 'function' ? estDay() : 0, paga = (q, msg) => { p.gold = (p.gold || 0) + q; sendStat(p); if (msg) tell(p, msg); }, cobra = q => { if ((p.gold || 0) < q) return false; p.gold -= q; sendStat(p); return true; };
  switch (m.a) {
    case 'abucasa': abuDiz(p, 'abu_bruma', 'Esta casa recebe espíritos do mar e da terra, e qualquer pirata que pague. Banho no 1º, sushi no 2º, e o meu escritório aqui. Lá embaixo, o Fornalha esquenta a água. Quer ganhar ouro? Trabalhe.'); return;
    case 'abujob': { if (p.abuJob) { abuDiz(p, 'abu_bruma', 'Você já está trabalhando! Faça a tarefa e volte.'); abuMostra(p); return; } const T = R.turnos[dono] || (R.turnos[dono] = { d: dia, n: 0 }); if (T.d !== dia) { T.d = dia; T.n = 0; }
      if (T.n >= ABU2.turnos) { abuDiz(p, 'abu_bruma', 'Dois turnos por dia já bastam. Volte amanhã, ou vai cair de sono numa banheira.'); return; }
      T.n++; p.abuJob = { feitas: 0, alvo: null }; abuNovaTarefa(p); abuDiz(p, 'abu_bruma', 'Contratado! Três tarefas, ' + ABU2.paga.tarefa + ' de ouro cada e um agrado no fim. Não me envergonhe.'); return; }
    case 'abucarvao': { if (p.abuCarv) { abuDiz(p, 'abu_forn', 'Ainda faltam ' + (3 - p.abuCarv.n) + ' baldes. Os montes de carvão ficam no chão, a caldeira aqui atrás.'); return; } p.abuCarv = { n: 0, leva: false }; abuDiz(p, 'abu_forn', 'Ótimo! Pegue carvão num dos montes e jogue na caldeira. Três baldes. Os pequenos vão te ajudar… ou atrapalhar.'); abuMostra(p); return; }
    case 'abuervas': abuDiz(p, 'abu_forn', 'Cada gaveta tem uma erva: hortelã para o cansaço, gengibre para o frio, casca de salgueiro para as feridas. Eu misturo tudo na caldeira, e a água sobe pelos canos até as banheiras.'); return;
    case 'abusushi': { if (!cobra(ABU2.preco.sushi)) { abuDiz(p, 'abu_kaito', 'São ' + ABU2.preco.sushi + ' de ouro, amigo.'); return; } p.food = Math.min(100, (p.food || 0) + 35); p.abuSushi = (p.abuSushi || 0) + 1; sendStat(p); abuDiz(p, 'abu_kaito', 'Um prato de salmão, atum e ovas. Itadakimasu! (Coma aqui ou leve: você guarda um prato de sobra.)'); return; }
    case 'abucha': { if (!cobra(ABU2.preco.cha)) { abuDiz(p, 'abu_kaito', 'Dois de ouro pelo chá.'); return; } p.water = Math.min(100, (p.water || 0) + 30); p.cst = Math.min(typeof cstMaxOf === 'function' ? cstMaxOf(p) : 100, (p.cst || 0) + 30); sendStat(p); abuDiz(p, 'abu_kaito', 'Chá verde quente. Devolve o fôlego.'); return; }
    case 'abuinfo': abuDiz(p, 'abu_lirio', 'Suba ao 1º andar e fale com o Juca Vapor: ele te põe numa banheira por ' + ABU2.preco.banho + ' de ouro. Fique uns quinze segundos na água e você sai descansado, quente e com as feridas limpas. Para sair, é só andar.'); return;
    case 'abubanho': return abuEntraBanho(p, now);
    case 'abuouro': { if (p.abuLama && now < p.abuLama.ate) { abuDiz(p, 'abu_masc', '… (ele inclina a cabeça; já te deu ouro)'); return; } p.abuLama = { ate: now + ABU2.lama, q: 30 }; paga(30, '🪙 O Mascarado põe 30 de ouro nas suas mãos. Ele brilha demais…'); return; }
    case 'abudar': { if (!(p.abuSushi > 0)) { abuDiz(p, 'abu_masc', '… (ele olha para a esteira de sushi lá em cima, faminto)'); return; } p.abuSushi--; paga(25, '🍣 Você dá o sushi ao Mascarado. Ele come em silêncio e deixa cair uma pepita de ouro de verdade: +25.'); return; }
    case 'abuprosa': abuDiz(p, 'abu_rab', ['Eu vim do outro lado do mar, num barco de folhas. A Madame cobra caro, mas a água… ahhh.', 'Já reparou que o Mascarado só come quando ninguém olha?', 'O velho da caldeira tem seis braços e nenhum descanso. Leve um chá para ele um dia.'][Math.floor(Math.random() * 3)]); return;
  } return next(p, m); }, 41240);

/* o banho: o Juca põe você num lugar livre da banheira mais perto; o efeito é o do ofurô (bathTick em js/server.js) */
function abuEntraBanho(p, now) { if (!abuPerto(p, 1, 7.5, 3, 9)) { tell(p, 'Fale com o Juca no banho grande (1º andar).'); return; } if (p.bath || p.downed) return; if (typeof naeOcupado === 'function' && naeOcupado(p, 'carrying')) return;
  const bi = abuBi(), lug = []; for (const [u, v] of ABU2.banheiras) for (const [du, dv] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.35], [0.45, 0.35]]) { const [x, y] = abuW(u + du, v + dv); lug.push({ x, y, cx: abuW(u, v), k: lug.length }); }
  const ocup = new Set(Object.values(S.players).filter(q => q.bath && q.bath.bi === bi).map(q => q.bath.seat)); const livres = lug.filter(L => !ocup.has(L.k) && !Object.values(S.npcs || {}).some(n => n.fb === bi && (n.fl || 0) === 1 && dist(n.x, n.y, L.x, L.y) < 0.5)).sort((a, c) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, c.x, c.y));
  if (!livres.length) { abuDiz(p, 'abu_juca', 'Tudo cheio! Espere alguém sair.'); return; } if ((p.gold || 0) < ABU2.preco.banho) { abuDiz(p, 'abu_juca', 'O banho custa ' + ABU2.preco.banho + ' de ouro.'); return; }
  p.gold -= ABU2.preco.banho; sendStat(p); abuAgua(); const L = livres[0]; p.x = L.x; p.y = L.y; p.dir = dirFromVecS(L.cx[0] - L.x, L.cx[1] - L.y); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: p.fl, fb: p.fb });
  const [rx, ry] = abuW(14.5, 2.5); bathBegin(p, { rack: [rx, ry] }, { mode: 'seat', seat: L.k }, now); }
/* as banheiras da casa estão sempre cheias e quentes (o Fornalha cuida) */
function abuAgua() { if (typeof tubRec !== 'function') return; const T = tubRec(abuBi()); T.lv = 1; T.mode = ''; T.t = Date.now(); T.cold = false; T.fullG = Date.now(); }

/* ---- a faxina e o carvão ---- */
function abuNovaTarefa(p) { const J = p.abuJob; if (!J) return; if (Math.random() < 0.55) { const [u, v] = ABU2.banheiras[Math.floor(Math.random() * 4)]; J.alvo = { tipo: 'esfregar', fl: 1, u, v, t: 0 }; }
  else { const qm = ['abu_rab', 'abu_masc', 'abu_pint'][Math.floor(Math.random() * 3)], d = ABU2.npcs.find(q => q.id === qm); J.alvo = { tipo: 'cha', fase: 0, fl: 2, u: ABU2.cozinha[0], v: ABU2.cozinha[1], para: qm, fl2: d.fl, u2: d.at[0], v2: d.at[1] }; }
  abuMostra(p); }
function abuMostra(p) { let m = { t: 'abualvo', on: 0 }; const J = p.abuJob, C = p.abuCarv;
  if (J && J.alvo) { const A = J.alvo; if (A.tipo === 'esfregar') { tell(p, '🧹 Tarefa ' + (J.feitas + 1) + '/3: esfregue a banheira marcada no banho grande (1º andar) — fique ao lado dela uns segundos.'); m = { t: 'abualvo', on: 1, fl: 1, u: A.u, v: A.v }; }
    else if (!A.fase) { tell(p, '🍵 Tarefa ' + (J.feitas + 1) + '/3: pegue o chá na cozinha do restaurante (2º andar).'); m = { t: 'abualvo', on: 1, fl: 2, u: A.u, v: A.v }; }
    else { tell(p, '🍵 Leve o chá para ' + (S.npcs[A.para] ? S.npcs[A.para].name : 'o cliente') + '.'); m = { t: 'abualvo', on: 1, fl: A.fl2, u: A.u2, v: A.v2 }; } }
  else if (C) { if (!C.leva) { tell(p, '⚫ Balde ' + (C.n + 1) + '/3: pegue carvão num dos montes do porão.'); m = { t: 'abualvo', on: 1, fl: -1, u: ABU2.carvao[0][0], v: ABU2.carvao[0][1] }; } else { tell(p, '⚫ Jogue o carvão na caldeira.'); m = { t: 'abualvo', on: 1, fl: -1, u: ABU2.caldeira[0], v: ABU2.caldeira[1] }; } }
  Net.toOne(p.id, m); }
function abuTick(now) { if (typeof S === 'undefined' || !S.players || !S.npcs || abuBi() < 0) return; abuGente(); if (now - (ABU2._t || 0) < 500) return; ABU2._t = now; abuAgua();
  for (const p of Object.values(S.players)) {
    if (p.abuLama && now >= p.abuLama.ate) { const q = Math.min(p.abuLama.q, p.gold || 0); p.gold = (p.gold || 0) - q; p.abuLama = null; sendStat(p); tell(p, '🟤 O ouro do Mascarado virou lama nas suas mãos' + (q ? ' (−' + q + ').' : '.')); }
    const J = p.abuJob; if (J && J.alvo) { const A = J.alvo;
      if (A.tipo === 'esfregar') { if (abuPerto(p, 1, A.u, A.v, 1.9) && !p.walking) { A.t += 500; if (A.t >= 4000) abuFeita(p); else if (A.t % 1500 === 0) tell(p, '🧽 Esfregando… '); } }
      else if (!A.fase) { if (abuPerto(p, 2, A.u, A.v, 1.6)) { A.fase = 1; abuMostra(p); } }
      else if (abuPerto(p, A.fl2, A.u2, A.v2, 1.9)) abuFeita(p); }
    const C = p.abuCarv; if (C) { if (!C.leva) { if (ABU2.carvao.some(([u, v]) => abuPerto(p, -1, u, v, 1.3))) { C.leva = true; tell(p, '⚫ Você enche o balde de carvão.'); abuMostra(p); } }
      else if (abuPerto(p, -1, ABU2.caldeira[0], ABU2.caldeira[1], 1.5)) { C.leva = false; C.n++; near(p.x, p.y, { t: 'abuchama', bi: abuBi() }); if (C.n >= 3) { p.abuCarv = null; p.gold = (p.gold || 0) + ABU2.paga.carvao; sendStat(p); abuDiz(p, 'abu_forn', 'Ha! A caldeira ronca de gosto. Tome ' + ABU2.paga.carvao + ' de ouro, e volte quando quiser.'); Net.toOne(p.id, { t: 'abualvo', on: 0 }); } else { tell(p, '🔥 A caldeira engole o carvão (' + C.n + '/3).'); abuMostra(p); } } } }
  if (now - (ABU2._f || 0) > 11000) { ABU2._f = now; for (const id in ABU2_FALA) { const n = S.npcs[id]; if (!n || Math.random() > 0.4) continue; if (!Object.values(S.players).some(q => q.fb === n.fb && (q.fl || 0) === (n.fl || 0) && dist(q.x, q.y, n.x, n.y) < 9)) continue; const L = ABU2_FALA[id]; near(n.x, n.y, { t: 'anim', w: 'n', id, a: 'talk', txt: L[Math.floor(Math.random() * L.length)], ms: 1 }); } } }
function abuFeita(p) { const J = p.abuJob; J.feitas++; p.gold = (p.gold || 0) + ABU2.paga.tarefa; sendStat(p); tell(p, '✅ Tarefa feita: +' + ABU2.paga.tarefa + ' de ouro.');
  if (J.feitas >= 3) { p.abuJob = null; p.gold += ABU2.paga.turno; sendStat(p); tell(p, '👛 Turno completo! A Madame Bruma manda um agrado: +' + ABU2.paga.turno + ' de ouro.'); Net.toOne(p.id, { t: 'abualvo', on: 0 }); return; } abuNovaTarefa(p); }
if (typeof bathTick === 'function' && typeof Nae !== 'undefined') Nae.gancho('bathTick', 'aburaya2.tick', function (next, now) { next(now); try { abuTick(now); } catch (e) { console.warn('aburaya2', e); } }, 41241);

/* ---- cliente: aparência, os espíritos, o alvo da tarefa, a esteira e os peixes andando ---- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  const look = (cls, sk, c1, c2, x) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, x);
  Object.assign(NPC_LOOKS, {
    abu_bruma: look('mage', 'adept~f', '#2a2a5a', '#c8a24a', { armor: 'robe', hairStyle: 'bun', hair: tone('#d8d4cc'), skin: tone('#e0b898'), head: 'none' }),
    abu_kaito: look('knight', 'iron', '#ece6d8', '#2a3a6a', { armor: 'vest', hair: tone('#1a1a1a'), skin: tone('#d8a880'), head: 'none' }),
    abu_lirio: look('archer', 'scout~f', '#c84a5a', '#f2e6c8', { armor: 'robe', hairStyle: 'braid', hair: tone('#2a1a12'), skin: tone('#e8c0a0'), head: 'none' }),
    abu_juca: look('knight', 'iron', '#3a6a7a', '#e8dcc0', { armor: 'vest', hair: tone('#6a3a1a'), skin: tone('#c89070'), head: 'none' }) });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { abu_bruma: 'mage', abu_kaito: 'knight', abu_lirio: 'archer', abu_juca: 'knight', abu_forn: 'knight', abu_masc: 'mage', abu_rab: 'knight', abu_pint: 'knight' });
  if (typeof FEM_KINDS !== 'undefined') { FEM_KINDS.add('abu_bruma'); FEM_KINDS.add('abu_lirio'); } }
if (typeof THREE !== 'undefined' && typeof NATURE !== 'undefined') {
  const L = (c, o) => smat(null, c, Object.assign({ rough: 0.7 }, o || {}));
  /* o Velho Fornalha: careca, bigode branco comprido, óculos redondos escuros, colete marrom e SEIS braços compridos (v = quadro do vaivém) */
  NATURE.abuforn = [function (v) { const g = grp(), pele = L('#c8946a'), colete = L('#6a4a2a'), cal = L('#3a3028'), branco = L('#f2eee6'), oc = L('#1a1a1a', { rough: 0.2, metal: 0.4 });
    const tronco = mk(new THREE.CylinderGeometry(0.2, 0.26, 0.62, 10), colete); tronco.position.y = 0.62; g.add(tronco); const cab = mk(new THREE.SphereGeometry(0.17, 12, 10), pele); cab.position.y = 1.05; g.add(cab);
    for (const s of [-1, 1]) { const o2 = mk(new THREE.TorusGeometry(0.05, 0.012, 6, 12), oc); o2.position.set(s * 0.065, 1.07, 0.15); g.add(o2); const b2 = mk(new THREE.CylinderGeometry(0.012, 0.03, 0.34, 6), branco); b2.position.set(s * 0.14, 0.94, 0.13); b2.rotation.z = s * 1.2; g.add(b2); }
    const pern = mk(new THREE.BoxGeometry(0.42, 0.26, 0.3), cal); pern.position.set(0, 0.2, 0.08); g.add(pern);
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const a = (v % 2 ? 1 : -1) * (k - 1) * 0.25 * s, arm = new THREE.Group(); arm.position.set(s * 0.2, 0.82 - k * 0.12, 0); const b1 = mk(new THREE.CylinderGeometry(0.03, 0.035, 0.5, 6), pele); b1.position.x = s * 0.25; b1.rotation.z = Math.PI / 2; arm.add(b1); const b3 = mk(new THREE.CylinderGeometry(0.025, 0.03, 0.4, 6), pele); b3.position.set(s * 0.5, 0.18, 0); b3.rotation.z = s * 0.3; arm.add(b3); arm.rotation.z = s * (0.35 - k * 0.3) + a; arm.rotation.y = (k - 1) * 0.5; g.add(arm); }
    return g; }, 1.15];
  /* bonequinho de fuligem: bolinha preta peluda, dois olhos brancos, um carvão em cima (v: pulinho) */
  NATURE.abufuli = [function (v) { const g = grp(), preto = L('#121010', { rough: 1 }); const b = mk(new THREE.SphereGeometry(0.1, 10, 8), preto); b.position.y = 0.1 + (v ? 0.04 : 0); g.add(b); for (let k = 0; k < 18; k++) { const c = mk(new THREE.ConeGeometry(0.015, 0.06, 4), preto); const a = k / 18 * 6.28, e = (k % 3 - 1) * 0.6; c.position.set(Math.cos(a) * 0.1, 0.1 + (v ? 0.04 : 0) + e * 0.06, Math.sin(a) * 0.1); c.lookAt(c.position.x * 3, c.position.y + e * 0.1, c.position.z * 3); c.rotateX(Math.PI / 2); g.add(c); }
    for (const s of [-1, 1]) { const o2 = mk(new THREE.SphereGeometry(0.025, 8, 6), L('#ffffff', { rough: 0.3 })); o2.position.set(s * 0.035, 0.13 + (v ? 0.04 : 0), 0.085); g.add(o2); const pu = mk(new THREE.SphereGeometry(0.011, 6, 5), L('#000000')); pu.position.set(s * 0.035, 0.13 + (v ? 0.04 : 0), 0.105); g.add(pu); }
    const carv = mk(new THREE.DodecahedronGeometry(0.06), L('#2a2826', { rough: 0.9 })); carv.position.y = 0.24 + (v ? 0.04 : 0); g.add(carv); return g; }, 1.0];
  /* o Mascarado: alto, preto e meio transparente, com a máscara branca de marcas roxas */
  NATURE.abumasc = [function () { const g = grp(), corpo = new THREE.MeshStandardMaterial({ color: 0x141218, transparent: true, opacity: 0.78, roughness: 0.9 }); const c = mk(new THREE.CylinderGeometry(0.2, 0.34, 1.7, 14), corpo); c.position.y = 0.85; g.add(c); const t = mk(new THREE.SphereGeometry(0.2, 12, 10), corpo); t.position.y = 1.72; g.add(t);
    const m = mk(new THREE.SphereGeometry(0.15, 12, 10), L('#f4f0e8', { rough: 0.4 })); m.scale.set(0.9, 1.2, 0.45); m.position.set(0, 1.6, 0.17); g.add(m); for (const s of [-1, 1]) { const o2 = mk(new THREE.BoxGeometry(0.05, 0.02, 0.02), L('#1a1a1a')); o2.position.set(s * 0.05, 1.66, 0.24); g.add(o2); const r = mk(new THREE.BoxGeometry(0.03, 0.1, 0.02), L('#7a4a8a')); r.position.set(s * 0.05, 1.56, 0.235); g.add(r); } const bo = mk(new THREE.BoxGeometry(0.04, 0.015, 0.02), L('#1a1a1a')); bo.position.set(0, 1.47, 0.225); g.add(bo); return g; }, 1.0];
  /* o Senhor Rabanete: rabanete enorme e branco, folhas verdes no alto, de molho até a cintura */
  NATURE.aburab = [function () { const g = grp(), br = L('#f2eee2', { rough: 0.6 }); const c = mk(new THREE.SphereGeometry(0.42, 16, 12), br); c.scale.set(1, 1.35, 1); c.position.y = 0.45; g.add(c); for (let k = 0; k < 5; k++) { const f = mk(new THREE.ConeGeometry(0.09, 0.6, 5), L('#4a8a3a')); const a = k / 5 * 6.28; f.position.set(Math.cos(a) * 0.08, 1.15, Math.sin(a) * 0.08); f.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(f); }
    for (const s of [-1, 1]) { const o2 = mk(new THREE.SphereGeometry(0.03, 8, 6), L('#1a1a1a')); o2.position.set(s * 0.1, 0.72, 0.38); g.add(o2); const b2 = mk(new THREE.CylinderGeometry(0.03, 0.035, 0.32, 6), br); b2.position.set(s * 0.42, 0.5, 0.05); b2.rotation.z = s * 0.9; g.add(b2); } const bo = mk(new THREE.TorusGeometry(0.05, 0.012, 5, 10, Math.PI), L('#c84a4a')); bo.position.set(0, 0.62, 0.4); bo.rotation.z = Math.PI; g.add(bo); return g; }, 1.0];
  /* os Pintinhos do Orvalho: três espíritos-pintinhos amarelos com chapéu de folha, de molho */
  NATURE.abupint = [function () { const g = grp(); for (const [x, z, s] of [[-0.35, 0, 1], [0.1, 0.25, 0.85], [0.4, -0.15, 0.95]]) { const p = mk(new THREE.SphereGeometry(0.16 * s, 12, 10), L('#f2d24a', { rough: 0.6 })); p.position.set(x, 0.2 * s, z); g.add(p); const bi = mk(new THREE.ConeGeometry(0.03 * s, 0.07 * s, 5), L('#e88a2a')); bi.rotation.x = Math.PI / 2; bi.position.set(x, 0.22 * s, z + 0.16 * s); g.add(bi);
      const ch = mk(new THREE.ConeGeometry(0.13 * s, 0.08 * s, 8), L('#5a8a3a')); ch.position.set(x, 0.36 * s, z); g.add(ch); for (const e of [-1, 1]) { const o2 = mk(new THREE.SphereGeometry(0.018 * s, 6, 5), L('#1a1a1a')); o2.position.set(x + e * 0.05 * s, 0.26 * s, z + 0.13 * s); g.add(o2); } } return g; }, 1.0]; }
/* os espíritos são desenhados com o modelo próprio no lugar do boneco; o Fornalha ganha os bonequinhos de fuligem em volta */
if (typeof drawHeroEntity === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('drawHeroEntity', 'aburaya2.espiritos', function (next, ctx, e, sx, sy, now) { if (!e || !e.isNpc || !ABU2_ESP.has(e.kind)) return next(ctx, e, sx, sy, now);
  try { const mod = { abu_forn: 'abuforn', abu_masc: 'abumasc', abu_rab: 'aburab', abu_pint: 'abupint' }[e.kind], fr = e.kind === 'abu_forn' ? Math.floor(now / 380) % 2 : 0, s = natureSprite(mod, fr); if (s) pblit(ctx, s, sx, sy + (e.kind === 'abu_rab' || e.kind === 'abu_pint' ? 10 : 0));
    if (e.kind === 'abu_forn' && abuBi() >= 0) { const b = BUILDINGS[abuBi()], [fx, fy] = localToWorld(b, 7.5, 2.5), pf = iso(fx, fy);
      for (let k = 0; k < 5; k++) { const ph = ((now / 3200 + k / 5) % 1), ida = ph < 0.5, t = ida ? ph * 2 : (1 - ph) * 2, [a0, b0] = ABU2.carvao[k % 3], [a1, b1] = ABU2.caldeira, [wx, wy] = localToWorld(b, a0 + (a1 - a0) * t, b0 + (b1 - b0) * t), q = iso(wx, wy), fs = natureSprite('abufuli', Math.floor(now / 140 + k) % 2); if (fs) pblit(ctx, fs, sx + q.sx - pf.sx, sy + q.sy - pf.sy); } } } catch (er) { } }, 41242);
/* o alvo da tarefa (círculo dourado) e a esteira/aquário andando: desenhados junto com o interior */
const ABU2C = { alvo: null };
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'aburaya2.msgs', function (next, m, now) { if (m && m.t === 'abualvo') { ABU2C.alvo = m.on ? m : null; return true; }
  if (m && m.t === 'abuchama') { if (G.me && typeof spawnPart === 'function' && abuBi() >= 0) { const [x, y] = localToWorld(BUILDINGS[abuBi()], ABU2.caldeira[0], ABU2.caldeira[1]), q = iso(x, y); for (let k = 0; k < 10; k++) spawnPart('ember', q.sx + (Math.random() - 0.5) * 20, q.sy - 20 + 0 * k); } return true; } return next(m, now); }, 24140);
function abuTela(b, u, v, fl, alt) { const [x, y] = localToWorld(b, u, v), q = iso(x, y), fr = fl !== 0 ? fl * (bldDims(b).H / floorsOf(b)) * HV : 0; return [q.sx + G.view.ox, q.sy + G.view.oy - fr - (alt || 0) * HV]; }
if (typeof drawVlTrays === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('drawVlTrays', 'aburaya2.vivo', function (next, ctx, b, now) { next(ctx, b, now); try { if (!b || !b.baia || !b.baia.aburaya || !G.me || !G.view) return; const fl = G.me.fl || 0;
    const A = ABU2C.alvo; if (A && A.fl === fl) { const [x, y] = abuTela(b, A.u, A.v, fl, 0.05), r = 26 + Math.sin(now / 220) * 4; ctx.save(); ctx.strokeStyle = 'rgba(255,214,90,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    if (fl === 2) { /* os pratinhos andando na esteira (u 5,2–9,8 · v 1,6–3,4) */ const u0 = 5.2, u1 = 9.8, v0 = 1.6, v1 = 3.4, P = 2 * (u1 - u0) + 2 * (v1 - v0), cores = ['#e8e2d6', '#c8302a', '#2a5a9a', '#c8a24a', '#3a7a4a'], peixe = ['#f08a5a', '#c83a3a', '#f2d89a'];
      const P2 = typeof abuEstPer === 'function' ? abuEstPer() : P; for (let k = 0; k < 16; k++) { const [u, v] = typeof abuEstPos === 'function' ? abuEstPos((now / 1000) * 0.35 + k * P2 / 16) : [u0, v0];   /* 16/12: cantos curvos */
        const [x, y] = abuTela(b, u, v, fl, 0.85); ctx.fillStyle = cores[k % 5]; ctx.beginPath(); ctx.ellipse(x, y, 7, 3.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f4f0e6'; ctx.fillRect(x - 4, y - 4, 8, 3); ctx.fillStyle = peixe[k % 3]; ctx.fillRect(x - 4, y - 5, 8, 1.6); }
      /* peixes nadando no aquário (u 12,3–14,7 · v 0,9–4,7, altura 0,5–2,3) */
      for (let k = 0; k < 9; k++) { const t = now / 1000 * (0.25 + (k % 3) * 0.08) + k * 1.7, u = 13.5 + Math.sin(t) * 0.9, v = 2.8 + Math.sin(t * 0.7 + k) * 1.5, h = 0.9 + (k % 4) * 0.3 + Math.sin(t * 1.3) * 0.1, [x, y] = abuTela(b, u, v, fl, h), dir = Math.cos(t) > 0 ? 1 : -1;
        ctx.fillStyle = ['#f08a2a', '#f2d24a', '#3a8ad8', '#e84a6a'][k % 4]; ctx.beginPath(); ctx.ellipse(x, y, 5, 2.6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - dir * 4, y); ctx.lineTo(x - dir * 8, y - 3); ctx.lineTo(x - dir * 8, y + 3); ctx.fill(); } }
    if (fl === 1 && Math.random() < 0.25 && typeof spawnPart === 'function') { const [u, v] = ABU2.banheiras[Math.floor(Math.random() * 4)], [x, y] = abuTela(b, u + (Math.random() - 0.5), v + (Math.random() - 0.5), fl, 0.5); spawnPart('smoke', x - G.view.ox, y - G.view.oy, { color: '#f4f6f8' }); } } catch (e) { } }, 41243);
/* o menu do elevador (F dentro da cabine) com o nome de cada andar */
if (typeof liftFloorName === 'function' && typeof Nae !== 'undefined') Nae.gancho('liftFloorName', 'aburaya2.andares', function (next, b, f) { if (b && b.baia && b.baia.aburaya) return ['Térreo — recepção e saída', '1º andar — banho grande', '2º andar — restaurante de sushi', '3º andar — escritório da Madame Bruma'][f] || next(b, f); return next(b, f); }, 41244);
