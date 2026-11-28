const fs = require('fs'), vm = require('vm');
process.chdir(require('path').resolve(__dirname, '../..'));
const sent = [], timers = []; let T = 1e12;
const ctx = { sent, timers, getT: () => T, setT: v => T = v, window: { TEST3D: false }, localStorage: { getItem: () => null, setItem() { } }, console, Math, performance: { now: () => T }, setTimeout: (f, ms) => timers.push({ at: T + (ms || 0), f }), Net: { toOne: (id, m) => sent.push(Object.assign({ _to: id }, m)), toAll: m => sent.push(m), toOthers() { } }, dayInfo: () => ({ night: false }) };
ctx.Date = { now: () => T };
vm.createContext(ctx);
let code = ['config','ganchos','world','server','staff','ent','court','houses','influence','prazeres','tattoo','veludo','segredos','casaroes','campanhas','sucessao','tramas','cargos','cerco','fundar','rei','regras','linhagens','casamento','casamento2','lote','casa2','castelo','pecados','milicia','cobranca'].map(f => fs.readFileSync('js/' + f + '.js', 'utf8')).join(String.fromCharCode(10));
code += `
;(function(){
  const step = (n, f) => { for (let k = 0; k < n; k++) { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; t.f(); } npcTick(getT(), 0.1); empTick(getT()); mageTick(getT()); if (f && f()) return k; } return n; };
  const mk = (id, x, y) => S.players[id] = { id, name: id, cls: 'knight', x, y, z: 0, dir: 0, lvl: 10, xp: 0, hp: 300, maxHp: 300, mp: 50, maxMp: 50, gold: 0, buffs: {}, cds: {}, pots: { hp: 0, mp: 0, band: 0 }, body: Object.fromEntries(BODY_PARTS.map(k => [k, 100])), bleed: Object.fromEntries(BODY_PARTS.map(k => [k, 0])), cst: 200, lastCombat: 0, quests: {}, qdone: {}, inv: {}, food: 100, water: 100, lost: 0, nextAtk: 0, tree: {}, use: {}, sheathed: true, fl: 0, fb: -1 };
  initNpcs(); const E = estateLoad(); Net.myId = 'HOST';
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), last = n => sent.filter(m => m.t === 'err' || m.t === 'info').map(m => m.text).slice(-(n || 1)).join(' / ');
  try {
  let HR = 10; empHour = () => HR; const nextDay = () => { const d = estDay(); while (estDay() === d) setT(getT() + 5000); step(3); };
  step(30); const R = cpRec(), d0 = estDay(); ok(R.y && R.y.st === 'wait' && R.y.start - R.born >= 2 && R.y.start - R.born <= 5, 'Ysolde marcada para o dia ' + (R.y.start - R.born + 1) + ' do reino');
  ok(R.c && R.c.st === 'wait' && R.c.start - R.born >= 2 && R.c.start - R.born <= 5, 'Corvin marcado para o dia ' + (R.c.start - R.born + 1) + ' do reino; linha: ' + R.line.join(', '));
  R.y.start = estDay() + 1; R.c.start = estDay() + 1; nextDay(); ok(R.y.st === 'run' && R.c.st === 'run', 'as duas campanhas comecaram');
  const C = R.y, tgt = C.target, b = csSeat(tgt), bi = BUILDINGS.indexOf(b); ok(C.voices.length === 5 && new Set(C.voices).size === 5, 'Ysolde: rival ' + tgt + ', vozes ' + C.voices.map(cpVoiceName).join(', '));
  ok(R.c.target === R.line[0] && R.c.cand !== R.c.target, 'Corvin: alvo ' + R.c.target + ' (lidera a linha), candidato ' + R.c.cand);
  /* jogadores */
  const ys = S.npcs.vl_ysolde, cv = S.npcs.k_whisper, accY = (pl) => { const Y = S.npcs.vl_ysolde; pl.x = Y.x + 1; pl.y = Y.y; pl.fl = 0; pl.fb = -1; cpMsg(pl, { a: 'accept', m: 'y' }); }; const p = mk('Kael', ys.x + 1, ys.y), q = mk('Lia', ys.x + 1.5, ys.y);
  sent.length = 0; cpMsg(p, { a: 'open', m: 'y' }); const I = sent.find(m => m.t === 'campinfo'); ok(I && I.mis.k === 'thermae' && I.day === 1 && I.req, 'painel: dia 1, missao ' + (I && I.mis.n) + '; requisito: ' + (I && I.req));
  cpMsg(p, { a: 'accept', m: 'y' }); ok(!C.mis.acc.length, 'sem vassalagem nao aceita');
  const H = hRec(); H.vow[estOwner(p)] = 'solmire'; hFavor(p, 'solmire', 12, 't'); H.vow[estOwner(q)] = 'solmire'; hFavor(q, 'solmire', 12, 't');
  cpMsg(p, { a: 'accept', m: 'y' }); cpMsg(q, { a: 'accept', m: 'y' }); ok(C.mis.acc.length === 2, 'Kael e Lia aceitaram (qualquer um cumpre)');
  q.x = cv.x + 1; q.y = cv.y; q.fl = cv.fl || 0; q.fb = cv.fb; cpMsg(q, { a: 'accept', m: 'c' }); ok(!R.c.mis.acc.includes(estOwner(q)), 'Lia ja trabalha para a Ysolde hoje: Corvin recusa');
  /* 1. Termas */
  HR = 16.3; const L = cpLord(tgt); ok(csDay(tgt).venues.includes('thermae'), 'o lorde rival vai as Termas hoje');
  const kL = step(2500, () => thermaePoolAt(L.x, L.y)); ok(thermaePoolAt(L.x, L.y), 'lorde chegou na piscina em ' + (kL / 10).toFixed(0) + ' s');
  pzRec().pass[estOwner(p)] = estDay(); p.x = L.x + 1; p.y = L.y; p.fl = 0; p.fb = -1; const g0 = p.gold, s0 = secList(p).length; for (let z = 0; z < 26; z++) { p.x = L.x + 1; p.y = L.y; step(10); } ok(C.mis.st === 'done' && C.mis.by === estOwner(p) && p.gold === g0 + 40 && secList(p).length === s0 + 1, 'ouviu nas Termas: +40 e 1 segredo | ' + last(2));
  ok(C.pts >= 1 && C.bent.length === C.pts, 'voz dobrada: ' + C.bent.map(cpVoiceName).join(', '));
  /* 2. Clube */
  nextDay(); ok(C.mis.k === 'club', 'dia 2: Clube'); accY(p); const cid = cpCounselor(estDay()), cn = S.npcs[cid]; HR = 19.4; step(30); const cb = velB('club');
  ok(cn && cn.x >= cb.x - 0.5 && cn.x < cb.x + cb.w && cn.y >= cb.y - 0.5 && cn.y < cb.y + cb.h && canStand(cn.x, cn.y, 0, 0.2), cid + ' esta no Clube e de pe em lugar livre');
  p.x = cn.x + 1; p.y = cn.y; p.fl = 0; p.fb = -1; p.gold = 100; for (let i = 0; i < 3; i++) cpMsg(p, { a: 'drink', id: cid }); ok(C.mis.st === 'done' && p.gold === 100 - 45 + 60, 'tres tacas e ele falou: -45 +60 | ' + last());
  /* 3. Escritorio (e o caso de ser pego) */
  nextDay(); ok(C.mis.k === 'office', 'dia 3: escritorio'); HR = 14; accY(p); const [dx, dy] = seatPt(b, 1, CP_DESK[0], CP_DESK[1]); p.x = dx + 0.6; p.y = dy; p.fl = 1; p.fb = bi;
  for (const n of Object.values(S.npcs)) if (n.house === tgt && (n.fl || 0) === 1) { n.x = b.x - 5; n.fl = 0; n.fb = -1; n.csSleep = false; }
  cpMsg(p, { a: 'desk', bi }); ok(!!p.cpAct, 'procurando na escrivaninha'); const s1 = secList(p).length; step(35); ok(C.mis.st === 'done' && secList(p).length >= s1, 'carta roubada | ' + last());
  /* 4. seguir o criado */
  nextDay(); ok(C.mis.k === 'letter', 'dia 4: seguir o criado'); accY(p); HR = 20.05; const sv = cpServ(tgt); step(60);
  let caught = false; const k4 = step(30, () => { if (C.mis.st !== 'open') return true; const hx = sv.hx == null ? 1 : sv.hx, hy = sv.hy == null ? 0 : sv.hy; p.x = sv.x - hx * 4; p.y = sv.y - hy * 4; p.fl = sv.fl || 0; p.fb = sv.fb; return false; });
  ok(C.mis.st === 'open', 'seguindo 4 casas atras, ele nao percebe (' + (k4 / 10).toFixed(0) + ' s)');
  const hx = sv.hx == null ? 1 : sv.hx, hy = sv.hy == null ? 0 : sv.hy; p.x = sv.x - hx * 0.9; p.y = sv.y - hy * 0.9; cpMsg(p, { a: 'pick' }); ok(C.mis.st === 'done', 'bateu a carteira por tras | ' + last());
  /* 5. cofre */
  nextDay(); ok(C.mis.k === 'safe', 'dia 5: cofre'); accY(p); HR = 14; const [sx, sy] = localToWorld(b, seatMapU(b, CP_SAFE[0]) + (b.seatMirror ? 0.95 : -0.95), seatMapV(b, 1, CP_SAFE[1])); p.x = sx; p.y = sy; p.fl = 1; p.fb = bi;
  for (const n of Object.values(S.npcs)) if (n.house === tgt && (n.fl || 0) === 1) { n.x = b.x - 5; n.fl = 0; n.fb = -1; }
  const spz = Object.values(S.npcs).find(n => n.house === tgt && n.hrole === 'spouse'), Oz = CS_SPOUSE[csDay(tgt).spouse]; HR = Oz.h[0] + 0.3; step(900, () => !spz.fl && WORLD.bld[tileAt(spz.x, spz.y)] !== bi); p.x = sx; p.y = sy; p.fl = 1; p.fb = bi; cpMsg(p, { a: 'safe', bi }); step(45); ok(C.mis.st === 'done', 'prova plantada no cofre | ' + last());
  ok(C.by[estOwner(p)] === 5 && C.pts >= 5, 'Kael fez as 5; pontos: ' + C.pts);
  /* Corvin: a missao das Termas dele ficou sem ninguem e sem falha */
  ok(R.c.st === 'run' && !R.c.closed, 'Corvin seguiu sozinho: ' + R.c.pts + ' pontos');
  /* fim: o rei decide */
  const rnd = Math.random; Math.random = () => 0.01; nextDay(); Math.random = rnd; ok(R.y.st === 'none' && R.ysDama && R.dama === estOwner(p), 'Ysolde venceu: Dama; o pedido e de Kael | ' + last());
  ok(R.c.st === 'wait', 'Corvin terminou tambem (' + (R.ysDama ? '' : '') + 'proxima em ' + (R.c.start - estDay()) + ' dias); linha agora: ' + R.line.join(', '));
  /* pedido a Dama salva da guilhotina */
  const gd = Object.values(S.npcs).find(n => n.kind === 'guard'); p.fl = 0; p.fb = -1; p.x = gd.x + 1; p.y = gd.y; p.murderer = true; p.downed = { t: getT() }; startLead(gd, p, 'stage', getT()); ok(!p.condemned && !R.dama && !(p.wanted > getT()), 'o pedido salvou Kael da guilhotina | ' + last()); p.downed = null;
  /* Dama na corte de manha */
  HR = 9; step(20); ok(!!S.npcs.k_dama && !S.npcs.vl_ysolde, 'de manha a Dama Ysolde esta na corte'); HR = 14; step(20); ok(!S.npcs.k_dama && !!S.npcs.vl_ysolde, 'de tarde volta para a Casa de Veludo');
  /* Corvin perde e e descoberto */
  R.c.start = estDay() + 1; nextDay(); const Cc = R.c; ok(Cc.st === 'run', 'nova campanha do Corvin, candidato ' + Cc.cand); const u = mk('Ana', cv.x + 1, cv.y); u.fl = cv.fl || 0; u.fb = cv.fb; cpMsg(u, { a: 'accept', m: 'c' }); Cc.mis.st = 'done'; Cc.by[estOwner(u)] = 5;
  Math.random = () => 0.99; for (let i = 0; i < 4; i++) nextDay(); Math.random = () => 0.2; nextDay(); Math.random = rnd;
  ok(R.cvGone && !COURT.some(d => d.id === 'k_whisper') && !S.npcs.k_whisper, 'Corvin descoberto e preso | ' + last());
  step(5); ok(u.wanted > getT() && !R.pend[estOwner(u)], 'Ana, cumplice, ficou procurada');
  const hand = S.npcs.k_hand; u.x = hand.x + 1; u.y = hand.y; u.fl = hand.fl || 0; u.fb = hand.fb; u.gold = 200; sent.length = 0; velMsg(u, { a: 'cv', op: 'open' }); ok(sent.some(m => m.t === 'secmenu' && m.k === 'cv'), 'a Mao do Rei vende os sussurros');
  } catch (e) { out.push('ERRO ' + e.message + ' | R.c=' + JSON.stringify(cpRec().c).slice(0, 300)); }
  console.log(out.join(String.fromCharCode(10)));
})();`;
vm.runInContext(code, ctx);
