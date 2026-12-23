/* ============================================================
   COLISEU — ETAPA 4: O PÚBLICO. Nos dias de jogos (sexta e domingo, à tarde) os NPCs do mundo lotam a arquibancada: moradores
   e trabalhadores, visitantes, os nobres das cinco casas (no terraço do pódio, perto do camarote do rei), o pessoal do Veludo,
   o povo da Baía da Caveira. Só personagens que existem no mundo; ninguém é inventado para encher.
   Quem vai: anda até a entrada mais perto (se algum jogador está vendo) e some no arco; aparece sentado no seu lugar. Longe
   dos jogadores, chega direto. Os lugares que a câmera mais vê (o lado norte) enchem primeiro.
   Durante os jogos a torcida se levanta, grita e senta de novo; tudo numa mensagem só para quem está perto (t: 'colTor').
   No fim, saem aos poucos e voltam às suas rotinas. Nos tiques dos NPCs, quem tem n.colAt é controlado só por aqui.
   ============================================================ */
const COLP = { dias: [4, 6], chega: 13, comeca: 14, fecha: 19, vai: { morador: 0.75, visitante: 0.85, nobre: 1, rei: 1, conselho: 1, escola: 0.65, veludo: 0.6, baia: 0.55, outro: 0.45 }, max: 420,
  torcida: 1300, fracao: 0.07, levanta: 1700, gritos: ['Ave!', 'Sangue!', 'Mais um!', 'Ooooh!', 'De novo!', 'Viva Nae!', 'Vai, vai!', 'Que golpe!', 'Pela Coroa!'] };
function colJogosAgora() { if (S.colForca != null) return !!S.colForca; if (typeof calDia !== 'function' || typeof calHora !== 'function') return false; const c = calDia(), h = calHora(); return COLP.dias.includes(c.dow) && h >= COLP.chega && h < COLP.fecha; }
function colFaseJogos() { if (S.colForca === 2) return true; if (typeof calHora !== 'function') return false; const h = calHora(); return h >= COLP.comeca; }
/* em que grupo o NPC está (e se pode ir) */
function colGrupo(n) {
  if (n.id === 'col_lan' || n.kind === 'lanista') return null;   /* o lanista trabalha nos jogos: não larga o posto para assistir (v1.406: em alguns dias ele ia para a arquibancada) */
  if (n.dead || n.downed || n.entOf || n.fight || n.flee || n.crowd || n.emp || n.seg || n.cch != null || n.vj || n.collector || n.bizWorker || n.bard || n.assist || n.dragBy || n.gripBy || n.carrying || n.mission || n.job) return null;
  if (n.kind === 'guard' || (typeof CROWD_SKIP !== 'undefined' && CROWD_SKIP.has(n.kind)) || (typeof CROWD_SKIP !== 'undefined' && CROWD_SKIP.has(n.id))) return null;
  if (n.court === 'house' || n.court === 'housekid' || n.court === 'royalkid') return 'nobre';
  if (['king', 'queen', 'prince', 'princess'].includes(n.court)) return n.court === 'king' && typeof crownRec === 'function' && crownRec().bad ? null : 'rei';   /* o rei doente fica no castelo */
  if (['hand', 'maester', 'coin', 'whisper', 'cmd'].includes(n.court)) return 'conselho';
  if (n.court === 'escola') return 'escola';
  if (n.court === 'praz') { const T = typeof VEL_STAFF !== 'undefined' && VEL_STAFF.find(q => q.id === n.id); return T && !T.show && !T.serp && !T.crier && !T.cap ? 'veludo' : null;   /* os capangas ficam de guarda */ }
  if (n.court) return null;
  if (n.x > 520 && n.y > 590) return 'baia';
  if (n.transient) return 'visitante';
  if (n.role && n.home != null) return 'morador';
  return 'outro';
}
const colOrdemG = q => ({ rei: 0, conselho: 1, nobre: 2 })[q.g] ?? 3 + (q.n.court === 'king' ? -9 : q.n.court === 'queen' ? -8 : 0);
const colHash = (s, d) => { let h = 2166136261 ^ d; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
/* lugares por ordem: o lado norte primeiro (é o que a câmera vê); nobres no terraço perto do camarote; Veludo no anel de baixo; Baía e visitantes no de cima */
function colLugares() { if (COLI.lugares) return COLI.lugares; const L = colLote(), cx = L.x0 - 0.5 + COL3.cx, cz = L.y0 - 0.5 + COL3.cz, Y = COL3.cav.yPod, todos = [];
  for (let k = COLI.s0; k < COLI.s1; k++) { const s = WORLD.seats[k], dx = s.x - cx, dz = s.y - cz; if (s.casa) continue; todos.push({ k, terr: Math.abs(s.col - Y) < 0.05, anel: s.fl, nota: -dz + Math.abs(dx) * 0.15, rei: Math.hypot(dx, dz + COL3.arena[1] + 5) }); }
  const ord = (f, g) => todos.filter(f).sort(g).map(q => q.k), porNota = (a, b) => b.nota - a.nota;
  const cam = COLI.cam || {};
  return COLI.lugares = { casas: cam.casas || {}, rei: cam.rei || [], conselho: cam.mag || [], escola: ord(q => q.anel === 2, porNota), nobre: ord(q => q.terr, (a, b) => a.rei - b.rei), veludo: ord(q => !q.terr && q.anel === 1, porNota), baia: ord(q => q.anel === 2, porNota), visitante: ord(q => q.anel === 2, porNota), geral: ord(q => !q.terr, porNota) }; }
function colEntradas() { if (COLI.ents) return COLI.ents; const G0 = colGeo(), T = colVaosT(), L = colLote(), out = []; for (const k of [0, COL3.q, 2 * COL3.q, 3 * COL3.q]) { const tc = (T[k] + T[k + 1]) / 2, d = G0.dFach - 1.2; out.push([L.x0 - 0.5 + COL3.cx + Math.cos(tc) * (G0.ai - d), L.y0 - 0.5 + COL3.cz + Math.sin(tc) * (G0.bi - d)]); } return COLI.ents = out; }
const colVisto = (x, y) => Object.values(S.players).some(p => Math.abs(p.x - x) < VIEW_RADIUS + 10 && Math.abs(p.y - y) < VIEW_RADIUS + 10);
function colComeca(now) {
  const dia = typeof calDia === 'function' ? calDia().cd : 0, Lg = colLugares(), usado = new Set(Object.keys(S.seatTaken || {}).map(Number)), ids = []; S.seatTaken = S.seatTaken || {};
  const pega = (lista) => { for (const k of lista) if (!usado.has(k) && !S.seatTaken[k]) { usado.add(k); return k; } return null; };
  const cand = Object.values(S.npcs).map(n => ({ n, g: colGrupo(n) })).filter(q => q.g && colHash(q.n.id, dia) < COLP.vai[q.g]).sort((a, b) => colOrdemG(a) - colOrdemG(b) || colHash(a.n.id, dia + 7) - colHash(b.n.id, dia + 7));
  for (const { n, g } of cand) { if (ids.length >= COLP.max) break; const k = (g === 'nobre' && n.house && Lg.casas[n.house] ? pega(Lg.casas[n.house]) : null) ?? pega(Lg[g] || []) ?? (g === 'rei' || g === 'conselho' ? pega(Lg.nobre) : null) ?? pega(Lg.geral); if (k == null) break;
    const E = colEntradas(), ent = E.reduce((a, b) => Math.hypot(b[0] - n.x, b[1] - n.y) < Math.hypot(a[0] - n.x, a[1] - n.y) ? b : a);
    if (typeof seatFree === 'function' && n.seatK != null) seatFree(n); n.colAt = { k, g, fase: 'vai', ent, t: now + Math.random() * 40000, t0: now, x0: n.x, y0: n.y, fl0: n.fl || 0, fb0: n.fb ?? -1 }; ids.push(n.id); }
  S.colEv = { t0: now, ids, torT: 0 }; if (typeof sys === 'function') sys('Dia de jogos: o povo de Nae vai ao Coliseu (' + ids.length + ' pessoas).');
}
function colSenta(n) { const A = n.colAt, s = WORLD.seats[A.k]; S.seatTaken[A.k] = n.id; n.seatK = A.k; n.x = s.x; n.y = s.y; n.fl = s.fl; n.fb = COLI.bi; n.sitting = 1; n.sleeping = false; n.doze = 0; n.kneel = 0; n.dir = s.dir; n.walk = false;   /* quem dormia acorda para os jogos */ n.rpath = null; n.path = null; n.legs = null; A.fase = 'sentado'; }
function colSolta(n) { const A = n.colAt; if (!A) return; if (S.seatTaken && S.seatTaken[A.k] === n.id) delete S.seatTaken[A.k]; if (n.seatK === A.k) n.seatK = null;
  const volta = A.g !== 'morador' && A.g !== 'nobre' && A.g !== 'veludo' && !colVisto(A.x0, A.y0) && !colVisto(A.ent[0], A.ent[1]), [x, y] = volta ? [A.x0, A.y0] : A.ent; n.x = x; n.y = y; n.fl = volta ? A.fl0 : 0; n.fb = volta ? A.fb0 : -1;   /* quem veio de longe (Baía, posto fixo) volta direto quando ninguém está vendo */ n.sitting = 0; n.walk = false; n.colAt = null; n.rpath = null; n.act = null; n.arrived = false; if (!n.transient && !n.role && !n.court) n.goHome = true; }
/* o tique de quem está indo, sentado ou saindo (true = já tratado) */
function colNpcTick(n, now, dt) { const A = n.colAt; if (!A) return false;
  if (n.dead || n.downed || n.fight || n.flee || n.dragBy) { if (S.seatTaken && S.seatTaken[A.k] === n.id) delete S.seatTaken[A.k]; n.colAt = null; n.sitting = 0; return false; }
  if (A.fase === 'vai') { if (now < A.t) { n.walk = false; return true; }
    if (!colVisto(n.x, n.y) || (n.fl || 0) !== 0 || bldAt(n.x, n.y) >= 0 || Math.hypot(n.x - A.ent[0], n.y - A.ent[1]) < 0.8 || now - A.t > 60000) { colSenta(n); return true; }   /* dentro de prédio ou num andar de cima (o caminho dos NPCs é só no térreo): sai direto */
    if (typeof npcWalk === 'function' && npcWalk(n, A.ent[0], A.ent[1], 1.25, dt)) colSenta(n); return true; }
  if (A.fase === 'sentado') { if (n.colTorAte && now > n.colTorAte) { n.colTorAte = 0; n.sitting = 1; } return true; }
  if (A.fase === 'sai') { if (now >= A.t) colSolta(n); return true; }
  return true; }
function colTermina(now) { const E = S.colEv; if (!E) return; for (const id of E.ids) { const n = S.npcs[id]; if (n && n.colAt) { if (n.colAt.fase === 'sentado') { n.colAt.fase = 'sai'; n.colAt.t = now + Math.random() * 30000; } else colSolta(n); } } S.colEv = null; if (typeof sys === 'function') sys('Fim dos jogos: o Coliseu esvazia.'); }
/* a torcida: uma fração levanta, grita e senta de novo */
function colTorcida(now) { const E = S.colEv; if (!E || now - E.torT < COLP.torcida) return; E.torT = now; const jogos = colFaseJogos(), sent = E.ids.map(id => S.npcs[id]).filter(n => n && n.colAt && n.colAt.fase === 'sentado' && !n.colTorAte); if (!sent.length) return;
  const L = [], q = Math.max(1, Math.round(sent.length * (jogos ? COLP.fracao : COLP.fracao * 0.25)));
  for (let i = 0; i < q; i++) { const n = sent[Math.floor(Math.random() * sent.length)]; if (n.colTorAte) continue; const r = Math.random();
    if (jogos && r < 0.75) { n.sitting = 0; n.colTorAte = now + COLP.levanta; L.push([n.id, r < 0.5 ? 'cheer' : r < 0.62 ? 'shout' : 'surprise', COLP.levanta, r >= 0.5 && r < 0.62 ? COLP.gritos[Math.floor(Math.random() * COLP.gritos.length)] : '']); }
    else if (r < 0.9) L.push([n.id, 'talk', 1800, '']); }
  if (L.length) { const Lt = colLote(); near(Lt.x0 + 20, Lt.y0 + 18, { t: 'colTor', l: L }, 45); } }
function colPubTick(now) { if (COLI.bi == null || COLI.s0 == null || typeof S === 'undefined' || !S.npcs) return; if (now - (S.colPT || 0) < 400) return; S.colPT = now;
  const on = colJogosAgora(); if (on && !S.colEv) colComeca(now); else if (!on && S.colEv) colTermina(now); if (S.colEv) colTorcida(now); }
if (typeof npcTick === 'function') Nae.gancho('npcTick', 'coliseu.publico', function (next, now, dt) { try { colPubTick(now); } catch (e) { console.warn('coliseu público', e); } return next(now, dt); }, 46030);
/* cliente: a torcida (uma mensagem com vários) vira as animações comuns dos NPCs */
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.torcida', function (next, m) { if (m && m.t === 'colTor') { const me = G.me; for (const [id, a, ms, txt] of m.l || []) { const e = G.npcs && G.npcs[id]; const perto = e && me && Math.hypot(e.rx - me.rx, e.ry - me.ry) < 10; if (perto) next({ t: 'anim', w: 'n', id, a, ms, txt: txt || undefined }); else if (txt) next({ t: 'anim', w: 'n', id, a: 'talk', ms, txt }); } return; }   /* de longe só o balão: a pose nova de cada um custa caro */ return next(m); }, 46030);
/* cliente: quem está sentado longe de você no Coliseu usa a aparência do ofício (o esqueleto de cada um não cabe na memória com centenas) */
if (typeof npcSprite3D === 'function') Nae.gancho('npcSprite3D', 'coliseu.plateia', function (next, kind, P) { if (P && P.nid && COLI.bi != null && typeof G !== 'undefined' && G.me) { const e = G.npcs && G.npcs[P.nid]; if (e && e.fb === COLI.bi && e.custP && e.custP.sit && Math.hypot(e.rx - G.me.rx, e.ry - G.me.ry) > 6) return next(kind, Object.assign({}, P, { nid: '' })); } return next(kind, P); }, 46030);
