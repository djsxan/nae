/* Lista 21, leva rápida (04/12): palmeira dá lenha; árvore cortada vira toco e volta em estágios (broto, muda, árvore);
   toco arrancado não volta; beira de estrada sem árvores; banquinhos e bancos viram assento; empregado que segue sobe na
   garupa quando o dono monta; cavalo solto no pasto da Herdade; fumar pela roda chega a quem está perto. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], perto = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  const near0 = near; near = (x, y, m, ...a) => { perto.push(m); return near0(x, y, m, ...a); }; const _r = Math.random;
  initNpcs(); estateLoad(); S.monsters = {};
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {}; B.gold = 3000;
  /* 1. palmeira e rebrota */
  ok(gatherOf(O.PALM) && gatherOf(O.PALM).item === 'log', 'palmeira dá lenha');
  const I = 162 * MAP_W + 226; for (let y = 160; y <= 164; y++) for (let x = 224; x <= 228; x++) WORLD.obj[y * MAP_W + x] = O.NONE; setObj(I, O.PALM); Object.assign(B, { x: 227.2, y: 162, fl: 0 }); B.inv.axe = 1; B.cst = 9999;
  Math.random = () => 0.01; for (let k = 0; k < 6 && WORLD.obj[I] === O.PALM; k++) { B.gatherT = 0; B.cst = 9999; gather(B, { i: I }); } Math.random = _r;
  ok(WORLD.obj[I] === O.STUMP && ((B.inv.log || 0) + (B.inv.hardwood || 0)) >= 1 && perto.some(m => m.t === 'tfall' && m.o === O.PALM), 'a palmeira cai (animação de queda) e vira toco; rendeu ' + (B.inv.log || 0) + ' tora(s)');
  const q = S.objBack.find(e => e.i === I); ok(q && q.est === 1, 'o toco entra na rebrota em estágios');
  Object.assign(B, { x: 240, y: 170 }); const passa = () => { const e = S.objBack.find(z => z.i === I); if (e) e.at = 0; setT(getT() + 200); try { hostTick(); } catch (er) { } };
  passa(); ok(WORLD.obj[I] === O.BROTO, 'estágio 1: broto no toco'); passa(); ok(WORLD.obj[I] === O.MUDA, 'estágio 2: muda'); passa(); ok(WORLD.obj[I] === O.PALM, 'estágio 3: a árvore voltou');
  /* 2. toco arrancado não volta */
  setObj(I, O.STUMP); S.objBack.push({ i: I, o: O.PALM, at: now_() + 99999, est: 1 }); Object.assign(B, { x: 227.2, y: 162 }); Math.random = () => 0.01; B.gatherT = 0; B.cst = 9999; gather(B, { i: I }); Math.random = _r;
  ok(WORLD.obj[I] === O.NONE && msgs.some(t => /não volta a crescer/.test(t)), 'toco arrancado num golpe'); Object.assign(B, { x: 240, y: 170 }); passa(); passa(); ok(WORLD.obj[I] === O.NONE && !S.objBack.some(e => e.i === I), 'sem toco, a árvore não volta');
  /* 3. beira de estrada */
  { const A = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.DEADTREE, O.PALM]); let n = 0, rd = 0; for (let i = 0; i < MAP_W * MAP_H; i++) { if (!WORLD.rdir[i]) continue; rd++; const x = i % MAP_W, y = (i / MAP_W) | 0; if (arrWallDist(x, y) <= 0) continue; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (A.has(WORLD.obj[(y + ay) * MAP_W + x + ax])) n++; } ok(rd > 1000 && n === 0, 'nenhuma árvore encostada nas estradas fora dos muros (' + rd + ' casas de estrada)'); }
  /* 4. assentos */
  ok(WORLD.seats.length >= 320, 'bancos, poltronas e banquinhos viram assento (' + WORLD.seats.length + ' lugares)');
  /* 5. fumar pela roda */
  perto.length = 0; hostOnClient('B', { t: 'emote', k: 'smokeup' }); ok(perto.some(m => m.t === 'pfuma' && m.id === 'B'), 'fumar: quem está perto vê');
  /* 6. cavalo: pasto da Herdade e empregado na garupa */
  const st = cvEstabulo(); Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'comprar', pel: 'baio' }); const h = cvSolto(B), r = cvRt(h);
  Object.assign(r, { x: 226.5, y: 166.5 }); Object.assign(B, { x: 227.3, y: 166.5 }); msgs.length = 0; cvMsg(B, { a: 'pastar' }); ok(!h.pasta && msgs.some(t => /dentro da cerca/.test(t)), 'fora da Herdade não solta no pasto');
  const H = hdRec(); H.dono = estOwner(B); H.passo = 5; Object.assign(r, { x: 620.5, y: 632.5 }); Object.assign(B, { x: 621.3, y: 632.5 }); cvMsg(B, { a: 'pastar' }); ok(h.pasta === 1, 'na Herdade: solto no pasto');
  const x0 = r.x, y0 = r.y; let saiu = true; for (let k = 0; k < 300; k++) { S.cvT = Date.now() - 500; if (r.ptAte) r.ptAte -= 3000; cvTick(Date.now()); if (!hdDentro(r.x, r.y)) saiu = false; } ok(Math.hypot(r.x - x0, r.y - y0) > 0.5 && saiu, 'ele anda pelo pasto e não sai da cerca (andou ' + Math.hypot(r.x - x0, r.y - y0).toFixed(1) + ')');
  Object.assign(B, { x: r.x + 6, y: r.y }); cvMsg(B, { a: 'assobio' }); ok(!h.pasta && r.alvo === 'B', 'o assobio chama do pasto');
  Object.assign(B, { x: r.x + 0.6, y: r.y }); r.alvo = null; cvMsg(B, { a: 'montar' }); const n = { id: 'empT', name: 'Dona Rita, a Doméstica', kind: 'v_maidf', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.empT = n;
  ok(cvGarupaNpc(n, B) === true && S.cvCarN.empT && cvCaronas('B').some(c => c[0] === 'n:empT'), 'o dono montou: a doméstica sobe na garupa');
  B.x += 5; cvGarupaNpc(n, B); ok(Math.abs(n.x - B.x) < 0.01, 'ela vai junto'); cvDesmonta(B); ok(cvGarupaNpc(n, B) === false && !S.cvCarN.empT && Math.hypot(n.x - B.x, n.y - B.y) > 0.5, 'o dono desceu: ela desce ao lado');
  near = near0; sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
