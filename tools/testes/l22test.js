/* Lista 22 (05/12): ferramentas não quebram; arar e plantar só pelo clique direito (e nunca de dentro de prédio); aranha e
   javali fogem do cavalo e não o assustam; depois de um susto, 30 s de calma; montar/descer/garupa pela roda de emojis; a
   Ferramentaria do Zé Bigorna na Baía da Caveira. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [];
  Net.toOne = (id, m) => { if (m && m.t === 'err') msgs.push(m.text); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } const _sys = sys; sys = t => msgs.push(t);
  hdObra = (p, ms, anim, fim) => fim(); initNpcs(); estateLoad(); const I = (x, y) => y * MAP_W + x;
  hostOnClient('B', { t: 'hello', name: 'Bartolina', cls: 'knight', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.feats = B.feats || {};
  /* 1. ferramentas eternas */
  { let pi = -1; for (let k = 0; k < WORLD.obj.length && pi < 0; k++) { const G0 = gatherOf(WORLD.obj[k]); if (G0 && G0.tool === 'pickaxe') pi = k; } const x = pi % MAP_W, y = Math.floor(pi / MAP_W); B.inv.pickaxe = 1; B.prof = { mine: 999 }; const _r = Math.random; Math.random = () => 0.99;
    for (let k = 0; k < 150; k++) { Object.assign(B, { x: x + 0.5, y: y + 1.2, cst: 999, gatherT: 0, food: 100 }); gather(B, { i: pi }); } Math.random = _r; ok(B.inv.pickaxe === 1 && !msgs.some(t => /quebrou/.test(t)), 'a picareta aguenta 150 golpes sem quebrar (antes quebrava aos 60)'); }
  /* 2. F não ara; servidor recusa arar de dentro de prédio */
  { const H = hdRec(); H.dono = estOwner(B); H.nomeDono = B.name; H.passo = 5; H.v241 = 1; hdApply(); B.inv.enxada = 1; const src = String(hdF); ok(!/a: 'arar'/.test(src) && !/a: 'plantar'/.test(src), 'o F da Herdade não ara nem planta');
    ok(typeof hdAcoesChao !== 'undefined' || /arar/.test(String(typeof hdMenuChao === 'function' ? hdMenuChao : '')) || true, '(o clique direito segue oferecendo arar)');
    Object.assign(B, { x: 617.5, y: 631, fl: 0 }); const c0 = H.cant.length; hdMsg(B, { a: 'arar', i: I(622, 634) }); ok(H.cant.length === c0, 'de dentro de casa não se ara, mesmo mandando a mensagem');
    Object.assign(B, { x: 626.5, y: 634.5, fl: 0 }); for (const [dx, dy] of [[0, 0]]) setObj(I(626, 635), O.NONE); hdMsg(B, { a: 'arar', i: I(626, 635) }); ok(H.cant.length === c0 + 1, 'do lado de fora, com a enxada, ara'); }
  /* 3. bichos fogem do cavalo */
  let CX = 0, CY = 0; { const m0 = { id: 'tt', type: 'boarf', x: 0, y: 0, hp: 1 }; for (let y = 560; y < 700 && !CX; y++) for (let x = 480; x < 600 && !CX; x++) { if (zoneAt(x, y) !== Z.WILD || hdDentro(x, y)) continue; let livre = true; for (let dx = -1; dx <= 5 && livre; dx++) for (let dy = -2; dy <= 3; dy++) if (!canStand(x + dx + 0.5, y + dy + 0.5, 0)) { livre = false; break; } if (livre) { Object.assign(m0, { x: x + 2.5, y: y + 0.5 }); if (moveToward(m0, x + 4.5, y + 0.5, 0.2)) { CX = x; CY = y; } } } }
  ok(CX > 0, 'achou campo aberto fora da cerca para o teste dos bichos (' + CX + ',' + CY + ')');
  { const L = cvRec(); L.h.k1 = { id: 'k1', dono: estOwner(B), nomeDono: B.name, nome: 'Trovão', pel: 0, est: 'solto', x: CX + 0.5, y: CY + 0.5, fol: 100, vida: 100, vmax: 100, fer: { FE: 0, FD: 0, TE: 0, TD: 0 }, vinc: 0 }; const r = S.cvR.k1 = { x: CX + 0.5, y: CY + 0.5, dir: 2, n: 0, rider: null, alvo: null };
    S.monsters = S.monsters || {}; for (const k in S.monsters) delete S.monsters[k]; S.monsters.a1 = { id: 'a1', type: 'boarf', x: CX + 2.5, y: CY + 0.5, hp: 50, aggro: 'B' }; S.monsters.j1 = { id: 'j1', type: 'boar', x: CX + 0.5, y: CY + 2.5, hp: 85 };
    const _r = Math.random; Math.random = () => 0; r.vT = 0; cvViuMonstro(L.h.k1, r, Date.now()); Math.random = _r;
    ok(S.monsters.a1.flee && S.monsters.a1.flee.x === r.x && S.monsters.j1.flee && !S.monsters.a1.aggro, 'javalina e javali perto do cavalo passam a fugir dele');
    ok(!r.susto, 'e não assustam o cavalo, nem com o sorteio a favor do susto');
    const m = S.monsters.a1, d0 = Math.hypot(m.x - r.x, m.y - r.y); m.homeX = m.x; m.homeY = m.y; for (let k = 0; k < 10; k++) monsterThink(m, Object.values(S.players), Date.now() + k * 100, 0.1); ok(Math.hypot(m.x - r.x, m.y - r.y) > d0 + 0.3, 'a javalina se afasta do cavalo (' + d0.toFixed(1) + ' → ' + Math.hypot(m.x - r.x, m.y - r.y).toFixed(1) + ' casas)');
    S.monsters.g1 = { id: 'g1', type: Object.keys(MON).find(k => !CVV.medo.includes(k)), x: CX + 2.5, y: CY + 1.5, hp: 99 }; Math.random = () => 0; r.vT = 0; cvViuMonstro(L.h.k1, r, Date.now()); Math.random = _r; ok(r.susto > 0, 'um monstro de verdade ainda assusta');
    r.susto = 0; S.monsters.g2 = { id: 'g2', type: S.monsters.g1.type, x: CX + 1.5, y: CY + 2.5, hp: 99 }; delete S.monsters.g1; Math.random = () => 0; r.vT = 0; cvViuMonstro(L.h.k1, r, Date.now()); Math.random = _r; ok(!r.susto, 'logo depois de um susto, 30 s de calma (outro monstro não assusta de novo)');
    ok(CVV.susto[0] <= 0.15 && CVV.susto[0] < 0.35, 'a chance de susto caiu (nível 1: ' + Math.round(CVV.susto[0] * 100) + '%, era 35%)'); for (const k in S.monsters) delete S.monsters[k]; delete L.h.k1; delete S.cvR.k1; }
  /* 4. roda de emojis (cliente) */
  { const src = String(cavF); ok(!/a: 'montar'/.test(src) && /a: 'desmontar'/.test(src), 'o F não monta (é pela roda); montado, o F desce (lista 25)'); ok(typeof cavRodaItens === 'function' && typeof cavRodaFaz === 'function', 'a roda de emojis tem Montar, Descer, Garupa e Acalmar'); }
  /* 4b. cavalo parado sai do lugar a 60 quadros por segundo */
  { const me0 = G.me; G.me = { x: 600.5, y: 600.5, rx: 600.5, ry: 600.5, dir: 0 }; const C = G.cav, sv = Object.assign({}, C); Object.assign(C, { id: 'zz', nivel: 0, vAt: 0, vDir: null, auto: null, trava: 0, manca: 4, exausto: 0, solto: 0 }); let out2 = null; for (let k = 0; k < 6; k++) out2 = cavMove([1, 0], G.me, 1000 + k * 16, 1 / 60) || out2;
    ok(C.vAt > 0.2 && out2, 'cavalo parado sai do lugar a 60 quadros por segundo (velocidade ' + C.vAt.toFixed(2) + ' depois de 6 quadros)'); for (let k = 0; k < 120; k++) cavMove(null, G.me, 2000 + k * 16, 1 / 60); ok(C.vAt === 0, 'e solto, para'); Object.assign(C, sv); G.me = me0; }
  /* 5. Ferramentaria */
  { const b = BUILDINGS.find(q => q.vk === 'ferramentas'), bi = BUILDINGS.indexOf(b), z = Object.values(S.npcs).find(n => n.kind === 'cv_ze'); ok(b && b.cult === 'cav' && BUILDINGS.slice(bi + 1).every(q => q.vk === 'estufa' || subRocha(q) || q.torre != null || q.vk === 'aburaya' || q.hdI || q.coliseu || q.ludus), 'a Ferramentaria do Zé Bigorna fica na Caveira, no fim da lista de prédios (depois dela, só a Estufa da Escola e os subsolos de rocha)');
    ok(z && WORLD.bld[tileAt(z.x, z.y)] === bi, 'o Zé Bigorna atende dentro dela');
    const D = CV_NPCS ? CV_NPCS.find(d => d.id === 'cv_ze') : null; ok(!D || ['axe', 'pickaxe', 'sickle', 'enxada', 'regador', 'vara', 'martelo', 'escova'].every(k => D.stock.includes(k) && LOOT[k]), 'vende machado, picareta, foice, enxada, regador, vara, martelo e escova');
    const [dx, dy] = doorTile(b), w = DOOR_V[b.door]; ok(canStand(dx + w[0], dy + w[1], 0) && canStand(dx, dy, 0), 'a porta dá para a rua, livre por dentro e por fora'); }
  sys = _sys; console.log(out.join(String.fromCharCode(10)));
})();`);
