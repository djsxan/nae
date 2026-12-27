const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','porto','caveira','trilha','travessia','mochila3d','mochila','fim'].map(require('./_arquivo')).join(String.fromCharCode(10));
code += `
;(function(){
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, fl: 0, fb: -1, dir: 0, lvl: 1, voc: 0, xp: 0, hp: 150, maxHp: 150, mp: 50, maxMp: 50, gold: 5, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, inv: {}, food: 60, water: 60, feats: {}, quests: {} };
  initNpcs(); estateLoad(); Net.myId = 'HOST';
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), say = id => (sent.filter(m => m._to === id && m.t === 'npc').slice(-1)[0] || {}).text || '';
  const goTo = (p, id) => { const n = S.npcs[id]; Object.assign(p, { x: n.x + 0.8, y: n.y, fl: 0, fb: -1 }); }, talk = (p, id) => { goTo(p, id); npcAction(p, { n: id, a: id === 'po_tomas' ? 'potalk' : 'tvtalk' }); };
  const tick = () => { S.tvT = 0; for (const p of Object.values(S.players)) if (tvOn(p)) { tvCheck(p); tvSend(p); } };
  ok(['tv_oren', 'tv_benta', 'tv_ze', 'tv_simao', 'tv_tessa', 'tv_guarda', 'cv_rubra', 'cv_dario', 'cv_olho', 'cv_tonho', 'cv_juca'].every(k => S.npcs[k]), 'moradores da Travessia e da Caveira');
  const bC = BUILDINGS.filter(b => b.cult === 'cav'); ok(bC.length >= 13 && ['O Encalhado', 'Caldeirão da Benta', 'Armazém do Rum', 'Casa da Capitã Rubra'].every(n => bC.some(b => b.name === n)), 'predios da Baia da Caveira: ' + bC.length);
  { const ov = []; for (const b of bC) for (const c of BUILDINGS) if (c !== b && !c.hdSub && !b.hdSub && b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h) ov.push(b.name + '/' + c.name); ok(!ov.length, 'predios sem sobreposicao ' + ov.slice(0, 3).join(' ')); }
  { const cnt = o => { let n = 0; for (let y = 590; y < 705; y++) for (let x = 556; x < 665; x++) if (WORLD.obj[y * MAP_W + x] === o) n++; return n; }; ok(cnt(O.PALM) > 28 && cnt(O.LONA) >= 1 /* 15/12: o dono mandou tirar a maioria das barracas */ && cnt(O.CAREEN) === 1 && cnt(O.CANNON) >= 2 && cnt(O.SKULLPOLE) === 2 && cnt(O.CAVE) === 1 && PALAF.tab.size > 100 /* v1.328: os navios agora são peças próprias (js/palafitas.js) */, 'coqueiros ' + cnt(O.PALM) + ', barracas ' + cnt(O.LONA) + ', canhoes ' + cnt(O.CANNON) + ', navios'); }
  { const bad = []; for (const b of bC) { const [dx, dy] = doorTile(b), v = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] }[b.door || 'S'], ox = dx + v[0], oy = dy + v[1]; if (!canStand(ox, oy, 0)) bad.push(b.name || (b.x + "," + b.y)); } ok(!bad.length, 'porta de cada predio com chao livre na frente ' + bad.join(', ')); }
  ok(cvIn(607, 643) && cvIn(606, 680) && !cvIn(600, 580) && !cvIn(CENTER, CENTER), 'divisa da terra sem Coroa');
  const p = mk('Novo', 0, 0); tvStart(p); const T = p.feats.trav;
  ok(T.s === 1 && Math.abs(p.x - 620.6) < 1 && p.inv.tv_colher === 1, 'comeca no pier do Bom Ganho com a colher de prata');
  ok(!p.feats.tr, 'sem a trilha dos Primeiros Passos durante a Travessia');
  const runT = () => { for (const t of timers.splice(0)) t.f(); }; const passo = ms => { setT(getT() + ms); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } };
  ok(!p.pk && invCapOf(p) === 4, 'chega sem mochila: só os bolsos');
  talk(p, 'tv_oren'); ok(p.pk && p.pk.sz === 'saco' && T.pk && T.s === 1 && /saco/.test(say('Novo')), '1 resgate: o Oren devolve o saco de viagem');
  packMsg(p); passo(1500); ok(!p.pk && T.poff && T.s === 1 && Object.keys(S.packs || {}).length === 1, 'tirar o saco (B) conta');
  p.pkBusy = 0; packMsg(p); ok(p.pk && T.s === 2, 'pôr de volta (B): passo 1 completo');
  talk(p, 'tv_benta'); ok(T.benta && p.inv.caldeirada === 1 && p.hasSkin && p.pots.water >= 3, '2: a Ti Benta dá a caldeirada e o odre');
  useItem(p, 'caldeirada'); tick(); ok(T.ate && T.s === 2, 'comer conta');
  passo(3000); p.water = 40; useItem(p, 'water'); tick(); ok(T.drank && T.s === 3 && p.inv.sickle === 1, '2 comida e água: beber completa e a Benta empresta a foice');
  const colhe = (i, q) => { const x = i % MAP_W, y = Math.floor(i / MAP_W); const L = [[0.5, 1.2], [0.5, -1], [1.2, 0], [-1.2, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].find(([u, v]) => WORLD.bld[tileAt(x + u, y + v)] < 0) || [0.5, 1.2]; Object.assign(p, { x: x + L[0], y: y + L[1] });   /* lista 38: de fora, a coleta não atravessa parede */ const _r = Math.random; Math.random = () => 0.2; for (let k = 0; k < q; k++) { p.cst = 400; p.food = 90; p.gatherT = 0; gather(p, { i }); } Math.random = _r; };
  { const c = BUILDINGS.find(b => b.name === 'Caldeirão da Benta'), g = []; for (let y = c.y - 8; y < c.y + 14; y++) for (let x = c.x - 8; x < c.x + 14; x++) if (WORLD.obj[y * MAP_W + x] === O.TALLGRASS) g.push(y * MAP_W + x);
    ok(g.length >= 5, 'mato alto perto do Caldeirão: ' + g.length); for (const i of g.slice(0, 6)) colhe(i, 1); tick(); ok(T.s === 4 && (p.inv.flaxraw || 0) >= 5, '3 foice: ' + (p.inv.flaxraw || 0) + ' molhos de linho, a foice fica'); }
  goTo(p, 'tv_ze'); npcAction(p, { n: 'tv_ze', a: 'tvtalk' }); ok(p.inv.axe === 1 && T.axe, '4: o Zé dá o machado');
  ok(TV_BOSQUE.length >= 5 && TV_BOSQUE.every(([x, y]) => WORLD.obj[Math.floor(y) * MAP_W + Math.floor(x)] === O.TREE), 'bosque do Zé plantado perto do Defumadouro: ' + TV_BOSQUE.length);
  const kg0 = loadOf(p); for (const [x, y] of TV_BOSQUE.slice(0, 2)) colhe(Math.floor(y) * MAP_W + Math.floor(x), 3); tick();
  ok(tvLenha(p) >= 4 && loadOf(p) >= kg0 + 10, 'toras na mochila: ' + tvLenha(p) + ' (peso ' + kg0.toFixed(1) + ' -> ' + loadOf(p).toFixed(1) + ' kg)');
  ok(WORLD.obj[Math.floor(TV_BOSQUE[0][1]) * MAP_W + Math.floor(TV_BOSQUE[0][0])] === O.STUMP, 'a árvore cortada vira toco (e volta a crescer)');
  const g0 = p.gold; { const [dx, dy] = tvDef(); Object.assign(p, { x: dx, y: dy }); } tick(); ok(T.s === 4 && T.pic === 1 && p.inv.pickaxe === 1 && tvLenha(p) < 4, '4 machado: toras entregues, vem a picareta'); const ped = tvPedras(); ok(ped.length >= 3 && ped.every(([x, y]) => WORLD.obj[y * MAP_W + x] === O.ROCK), 'há pedras perto do Defumadouro: ' + ped.length); p.inv.ore = 2; tick(); ok(T.s === 5 && p.gold > g0 && !p.inv.ore, '4 picareta: os 2 minérios no Defumadouro pagam (' + (p.gold - g0) + ')');
  goTo(p, 'cv_dario'); npcAction(p, { n: 'cv_dario', a: 'cvsell' }); ok(!p.inv.tv_colher, 'feira compra a colher'); tick(); ok(T.s === 6, '5 feira: vendeu a colher');
  talk(p, 'tv_oren'); ok(p.inv.tv_adaga === 1 && T.s === 7, '6 adaga: o Oren dá a adaga de pescador');
  p.sheathed = true; hostOnClient('Novo', { t: 'sheathe' }); runT(); ok(!p.sheathed && p.wpn === 'dagger', 'plebeu com a adaga saca com G'); hostOnClient('Novo', { t: 'sheathe' }); runT(); ok(p.sheathed, 'e guarda de novo');
  ok(T.w && T.w.length === 2 && T.w.every(id => S.monsters[id] && S.monsters[id].type === 'rat' && dist(S.monsters[id].x, S.monsters[id].y, CAVEIRA.careen[0], CAVEIRA.careen[1]) < 9), '7 carenagem: duas ratazanas perto do casco');
  const m1 = S.monsters[T.w[0]]; m1.hp = 0; killMonster(m1, p, 0); tick(); ok(tvView(p).sub[0] === 1, 'contagem sobe a cada ratazana: ' + JSON.stringify(tvView(p).sub)); const m2 = S.monsters[T.w[1]]; m2.hp = 0; killMonster(m2, p, 0); tick(); ok(T.s === 8, 'casco limpo');
  goTo(p, 'cv_rubra'); npcAction(p, { n: 'cv_rubra', a: 'cvcarta' }); ok(!p.inv.tv_carta, 'sem passe a Capita nao da a carta');
  npcAction(p, { n: 'cv_rubra', a: 'cvtalk' }); ok(T.s === 9 && p.inv.tv_passe === 1 && /Código/.test(say('Novo')), '8 corte: a Capita le o Codigo e da o passe');
  npcAction(p, { n: 'cv_rubra', a: 'cvcarta' }); ok(p.inv.tv_carta === 1, 'carta para o Corvin');
  talk(p, 'tv_guarda'); ok(T.s === 10 && /Caveira/.test(say('Novo')) && /carta/.test(say('Novo')), '9 ponte: o guarda explica a lei de Nae');
  Object.assign(p, { x: CITY_X1 - 3, y: CENTER + 4.5 }); tick(); ok(T.s === 11 && p.feats.tr && p.feats.tr.s === 1, '10 portao: entrou na cidade, comeca a trilha');
  { const k = S.npcs.k_whisper; if (k) { Object.assign(p, { x: k.x + 1, y: k.y, fl: k.fl || 0 }); const g1 = p.gold; S.tvT = 0; try { affTick(getT()); } catch (e) { } ok(!p.inv.tv_carta && p.gold >= g1 + 40, 'carta entregue ao Corvin (ou Corvin longe)'); } }
  const q = mk('Caido', 0, 0); tvStart(q); respawnTemple(q); ok(dist(q.x, q.y, GAIVOTAS.ben[0] + 0.5, GAIVOTAS.ben[1] + 0.5) < 1.5, 'quem cai na Travessia acorda na pracinha');
  { const a = mk('Brigao', 607, 660), now = getT(); a.gold = 100; const hp0 = q.hp; Object.assign(q, { x: 607.5, y: 660 }); pvpHit(a, q, { k: 'slashL', a: 0, c: 0, W: {}, reach: 1.55, arc: 1.15 }, now); ok(q.hp === hp0, 'ninguem encosta em quem esta na Travessia'); }
  hostOnClient('Caido', { t: 'trilha', a: 'pular' }); ok(q.feats.trav.s === 11 && q.pk && q.feats.trav.off && q.feats.tr && Math.abs(q.y - 436.5) < 1, 'pular a Travessia: vai ao porto e comeca a trilha');
  { const a = S.players.Brigao, v = mk('Vitima', 607, 661); Object.assign(a, { x: 607, y: 660 }); const g = a.gold; v.hp = 1; v.downed = null; pvpHit(a, v, { k: 'slashL', a: 0, c: 0, W: {}, reach: 1.55, arc: 1.15 }, getT()); const caiu = v.downed || v.hp <= 0; ok(!caiu || a.gold === g - CV.multa, 'bater em quem nao reagiu custa multa (' + (g - a.gold) + ')'); }
  { const j = mk('Jogador', 0, 0); Object.assign(j, { x: S.npcs.cv_olho.x + 0.8, y: S.npcs.cv_olho.y }); j.gold = 30; npcAction(j, { n: 'cv_olho', a: 'cvdado' }); ok(j.gold !== 30 || /Empate/.test(say('Jogador')), 'dados do Olho de Vidro: ' + j.gold); j.feats.cvMark = getT() + 60000; Object.assign(j, { x: S.npcs.cv_dario.x + 0.8, y: S.npcs.cv_dario.y }); j.inv.log = 3; npcAction(j, { n: 'cv_dario', a: 'cvsell' }); ok(j.inv.log === 3 && /marcad/.test(say('Jogador')), 'marcado: a feira nao negocia'); }
  { const v = mk('Velho', 0, 0); hostOnClient('Velho', { t: 'hello', name: 'Velho', feats: { trav: { s: 3, benta: 1, ate: 1, rede: 3 } } }); const t = (S.players.Velho.feats || {}).trav; ok(!t || t.s === 1, 'Travessia antiga recomeca no Bom Ganho: ' + (t && t.s)); }
  { mk('V2', 0, 0); hostOnClient('V2', { t: 'hello', name: 'V2', feats: { trav: { s: 4, v: 2, benta: 1, ate: 1 } } }); const t = S.players.V2.feats.trav; ok(t.s === 7 && t.v === 3 && S.players.V2.pk, 'Travessia de 7 passos (carenagem) vira o passo 7 da de 10, com o saco: ' + t.s); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
