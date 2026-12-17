// ============================================================
//  EQUIPE (3.2): aba Funcionários no painel Negócios (tecla N)
//  todos os empregados do jogador (doméstica, seguranças e os contratados dos negócios),
//  onde cada um está, e as ordens que valem de longe. A tela é a de js/patrao.js (aba Negócios do TAB).
//  v1.354: entram os trabalhadores da Herdade (as duas), o retrato de cada um, "Chamar todos" e as ordens por categoria.
// ============================================================
const EQ_WAIT = 60000;   /* contratado de negócio chamado: espera 1 minuto perto do patrão e volta ao trabalho */
function eqDistrict(x, y) { const dx = x - CENTER, dy = y - CENTER; return dx < -45 ? 'Vila do Oeste' : dy < -14 ? 'Alto da Catedral' : dx > 12 ? (dy > 12 ? 'Bairro da Guarda' : 'Bairro Nobre') : dy > 12 ? 'Rua do Mercado' : dx < -12 ? 'Rua Nova' : 'Centro'; }
function eqBldName(bi) { const P = PROPS.find(q => q.bi === bi && !q.apt), b = BUILDINGS[bi]; return (P && P.name) || (b && b.name) || 'um prédio'; }
/* "na Padaria da Praça", "no Boticário de Elva", "nos Arcanos" */
function eqEm(s) { const w = String(s).split(' ')[0]; return (/^(Termas)$/.test(w) ? 'nas ' : /^(Arcanos|Pergaminhos|Elixires|Aposentos)$/.test(w) ? 'nos ' : /^(um|Sr\.?|Dona)$/.test(w) ? 'em ' : /^(Forja|Torre|Su[ií]te|Catedral|Capela|Pris[aã]o|Guarni[cç][aã]o|.*a)$/i.test(w) ? 'na ' : 'no ') + s; }
function eqWhere(n) { if (!n) return null; const fl = n.fl || 0; if (fl && n.fb != null && n.fb >= 0) return eqEm(eqBldName(n.fb)) + (fl > 0 ? ' (' + fl + 'º andar)' : ' (subsolo)');
  const i = tileAt(n.x, n.y), bi = WORLD.bld[i]; if (bi != null && bi >= 0) return eqEm(eqBldName(bi)); return 'na rua, ' + eqDistrict(n.x, n.y); }
function eqPos(n) { return n ? { x: +n.x.toFixed(1), y: +n.y.toFixed(1), fl: n.fl || 0, fb: n.fl ? n.fb : -1 } : null; }
const EQ_OFICIO = { sell: ['Vendedor', 'Vendedora'], stock: ['Estoquista', 'Estoquista'], make: ['Artesão', 'Artesã'], coll: ['Coletor', 'Coletora'] };
function eqList(p) {
  const key = estOwner(p), E = S.estate || {}, out = [];
  const em = E.emp && E.emp[key]; if (em) { const n = S.npcs[empNid(em)], st = em.mode === 'follow' ? 'seguindo você' : em.mode === 'shop' ? 'fazendo compras' : em.mode === 'deliver' ? 'levando a carga para casa' : n && n.forage ? 'buscando comida' : 'cuidando da casa';
    out.push({ k: 'emp', cat: 'dom', modo: em.mode, g: em.g, look: (n && n.kind) || em.look, casa: em.home === 'hd' ? 'Herdade da Baía' : (PROPS_BY[em.home] || {}).name || '', perto: n && (n.fl || 0) === (p.fl || 0) && dist(n.x, n.y, p.x, p.y) < 3 ? 1 : 0, busca: em.forageOn ? 1 : 0, al: em.warn ? 'salário atrasado' : '', id: empNid(em), n: em.n, grp: 'Casa', ro: em.g === 'f' ? 'Doméstica' : 'Doméstico', st, where: eqWhere(n) || 'em casa', pos: eqPos(n), w: em.w || 0 }); }
  for (const r of (typeof segList === 'function' ? segList(key) : [])) { const n = S.npcs[segNid(r)], st = r.jail ? 'preso' : r.flee ? 'fugiu' : r.mode === 'follow' ? 'acompanhando você' : r.mode === 'post' ? 'vigiando um ponto' : r.mode === 'home' ? 'guardando a sua porta' : r.mode === 'bank' ? 'levando ouro ao banco' : 'de serviço';
    out.push({ k: 'seg', cat: 'seg', modo: r.mode, g: r.g, look: (n && n.kind) || (typeof r.look === 'string' ? segKind(r) : 'v_segm'), arma: SEG_ARMA_N[segArma(r)], al: r.jail ? 'preso: fiança com o carcereiro' : r.flee ? 'fugiu da guarda' : r.warn ? 'salário atrasado' : '', id: segNid(r), n: r.n, grp: 'Segurança', ro: 'Segurança', st, where: eqWhere(n) || '—', pos: eqPos(n), w: r.w || 0 }); }
  for (const pid in (E.r || {})) { const rr = E.r[pid], P = PROPS_BY[pid]; if (!rr || rr.owner !== key || !rr.biz || !P) continue; const B = rr.biz; if (typeof staffNorm === 'function') staffNorm(P, B);
    (B.staff || []).forEach((s, i) => { const n = S.npcs[s.id], ro = (EQ_OFICIO[s.ro] || ['Funcionário', 'Funcionária'])[s.g === 'f' ? 1 : 0], st = !n ? 'de folga, volta às 7h' : n.eqCall ? 'vindo até você' : n.collector ? (n.cst === 'back' ? 'voltando com a carga' : n.cst === 'work' ? 'coletando' : 'procurando o que coletar') : n.goingHome ? 'indo para casa' : WORLD.bld[tileAt(n.x, n.y)] === PROPS_BY[pid].bi ? 'trabalhando' : 'indo para o trabalho';
      out.push({ k: 'biz', cat: 'loj', modo: !n || n.goingHome || n.leavingC ? 'folga' : n.eqCall ? 'chamado' : 'trab', g: s.g, look: s.kind, al: B.closed ? 'parado: falta ouro no banco para os salários' : '', id: s.id, pid, i, n: s.n, grp: P.name, ro, st, where: n ? eqWhere(n) : 'em casa, ' + eqDistrict(...staffHome(s.id)), pos: n ? eqPos(n) : { x: staffHome(s.id)[0], y: staffHome(s.id)[1], fl: 0, fb: -1 }, w: s.w || 0 }); }); }
  eqHd(key, (w, D, H, i) => { const n = S.npcs[hd12Nid(w)], t = Object.keys(w.t || {}).filter(k => HD12.tarefas[k]), md = w.modo || 'trab', h = empHour(), noite = h >= HD12.ate || h < HD12.de;
    out.push({ k: 'hd', cat: 'her', hdi: i, wid: w.id, modo: md, t, g: w.g, look: w.look, id: hd12Nid(w), n: w.n, grp: EQ_HD[i], ro: w.g === 'f' ? 'Trabalhadora' : 'Trabalhador', w: w.w || 0, where: eqWhere(n) && !hdDentro(n.x, n.y) ? eqWhere(n) : 'na ' + EQ_HD[i], pos: eqPos(n), ult: w.ult || '',
      st: md === 'segue' ? 'seguindo você' : md === 'aqui' ? 'esperando onde você deixou' : md === 'folga' ? 'de folga' : noite ? 'descansando até as ' + HD12.de + 'h' : !t.length ? 'sem tarefa' : w.ult ? 'por último, ' + w.ult : 'trabalhando', al: w.warn ? 'salário atrasado' : md === 'trab' && !t.length ? 'sem tarefa marcada' : '' }); });
  return out;
}
const EQ_HD = ['Herdade da Baía', 'Herdade do Rio'];
/* passa pelos trabalhadores das Herdades de que a pessoa é dona, cada um no contexto da Herdade dele */
function eqHd(key, f) { if (typeof hd12Rec !== 'function' || typeof hdEm !== 'function') return; for (let i = 0; i < HDM.n; i++) hdEm(i, () => { const H = hdRec(); if (!H || H.dono !== key || !H.dom) return; for (const w of H.dom.l.slice()) f(w, H.dom, H, i); }); }
function eqSend(p) { Net.toOne(p.id, { t: 'eqlist', l: eqList(p) }); }
function eqMsg(p, m) {
  const key = estOwner(p);
  if (m.a === 'eqlist') { eqSend(p); return true; }
  if (m.a === 'eqtodos') { const vem = [], nao = []; for (const it of eqList(p)) { if (it.cat !== m.c) continue; const [ok, t] = eqChama(p, it, key); if (ok) vem.push(it.n); else nao.push(t); }
    tell(p, (vem.length ? vem.join(', ').replace(/, ([^,]*)$/, ' e $1') + (vem.length > 1 ? ' estão vindo' : ' está vindo') + ' até você.' : '') + (nao.length ? ' ' + nao.join(' ') : '') || 'Ninguém para chamar.'); eqSend(p); return true; }
  if (m.a !== 'eqcall' && m.a !== 'eqfire' && m.a !== 'eqord') return false;
  const id = String(m.id || ''), it = eqList(p).find(x => x.id === id); if (!it) { tell(p, 'Esse funcionário não é mais seu.'); eqSend(p); return true; }
  if (m.a === 'eqfire') {
    if (it.k === 'emp') empMsg(p, { a: 'order', o: 'fire' });
    else if (it.k === 'seg') segOrder(p, key, { id, o: 'fire' });
    else if (it.k === 'hd') eqHd(key, (w, D, H, i) => { if (i === it.hdi && w.id === it.wid) hd12Sai(w, w.n + ' foi dispensad' + (w.g === 'f' ? 'a' : 'o') + ' da Herdade.'); });
    else bizMsg(p, { pid: it.pid, a: 'fire', i: it.i }); }
  else if (m.a === 'eqord') eqOrdem(p, it, key, String(m.o || ''), m);
  else tell(p, eqChama(p, it, key)[1]);
  eqSend(p); return true;
}
/* chamar um funcionário: devolve [vem?, o que dizer] */
function eqChama(p, it, key) { const E = S.estate, id = it.id;
  if (it.k === 'emp') { const r = E.emp[key], n = S.npcs[empNid(r)]; if (!n) return [0, it.n + ' não está por perto agora.'];
    if (r.mode === 'shop' || r.mode === 'sell') return [0, it.n + ' está ' + (r.mode === 'shop' ? 'fazendo compras' : 'vendendo as suas coisas') + '; espere voltar.'];
    r.mode = 'follow'; r.forageOn = 0; n.forage = null; n.goal = null; n.task = null; empSay(n, 'Já vou!'); estateSave(); empSend(r, key); return [1, it.n + ' está vindo e vai seguir você.']; }
  if (it.k === 'seg') { const r = segList(key).find(x => segNid(x) === id), n = r && S.npcs[segNid(r)]; if (!r || !n) return [0, it.n + ' não está por perto agora.']; if (r.jail || r.flee) return [0, r.n + (r.jail ? ' está preso.' : ' fugiu.')];
    if (r.mode === 'bank') return [0, r.n + ' está levando ouro ao banco; volta logo.'];
    r.mode = 'follow'; r.post = null; empSay(n, 'A caminho, patrão.'); estateSave(); if (typeof segSend === 'function') segSend(key); return [1, r.n + ' está vindo e vai acompanhar você.']; }
  if (it.k === 'hd') { eqHdModo(key, it, 'segue'); return [1, it.n + ' está vindo e vai seguir você até você mandar voltar ao trabalho.']; }
  const n = S.npcs[id]; if (!n || n.dead) return [0, it.n + ' está em casa, de folga (os contratados trabalham de dia).'];
  if (n.collector && S.collRes && S.collRes[n.ci] === n.id) delete S.collRes[n.ci];
  n.eqCall = { pid: p.id, until: 0 }; n.walkTo = null; if (n.collector) n.cst = null; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: 'Já vou, patrão!', ms: 1 }); return [1, it.n + ' está vindo; espera 1 minuto perto de você e volta ao trabalho.']; }
function eqHdModo(key, it, md) { eqHd(key, (w, D, H, i) => { if (i !== it.hdi || w.id !== it.wid) return; w.modo = md; const n = S.npcs[hd12Nid(w)]; if (n) { n.goal = null; n.task = null; n.hdJob = null; empSay(n, { trab: 'Volto ao trabalho.', segue: 'Já vou!', folga: 'Obrigad' + (w.g === 'f' ? 'a' : 'o') + '! Vou descansar um pouco.' }[md]); } hdSalva(); }); }
/* ordens que valem de longe, por categoria. Entregar dinheiro (compras, banco) continua pedindo que a pessoa esteja perto. */
function eqOrdem(p, it, key, o, m) {
  if (it.k === 'emp' && (o === 'home' || o === 'forage')) { const r = S.estate.emp[key]; if (r.mode === 'shop' || r.mode === 'sell') { tell(p, it.n + ' está fora, na rua; espere voltar.'); return; } EQ_LONGE = 1; try { empMsg(p, { a: 'order', o }); } finally { EQ_LONGE = 0; } tell(p, o === 'home' ? it.n + ' vai cuidar da casa.' : it.n + ' vai buscar comida todo dia, até você mandar parar.'); }
  else if (it.k === 'seg' && (o === 'post' || o === 'home')) { const r = segList(key).find(x => segNid(x) === it.id); if (r && r.mode === 'bank') { tell(p, it.n + ' está levando ouro ao banco; volta logo.'); return; } EQ_LONGE = 1; try { segOrder(p, key, { id: it.id, o }); } finally { EQ_LONGE = 0; } if (r && !r.jail && !r.flee) tell(p, o === 'post' ? it.n + ' vem vigiar o lugar onde você está.' : it.n + ' vai guardar a sua porta.'); }
  else if (it.k === 'hd' && (o === 'trab' || o === 'folga')) { eqHdModo(key, it, o); tell(p, it.n + (o === 'trab' ? ' voltou ao trabalho.' : ' está de folga até você mandar voltar.')); }
  else if (it.k === 'hd' && o === 'tarefa') { const t = String(m.k || ''); if (!Object.prototype.hasOwnProperty.call(HD12.tarefas, t)) return; eqHd(key, (w, D, H, i) => { if (i !== it.hdi || w.id !== it.wid) return; w.t = w.t || {}; if (m.on) w.t[t] = 1; else delete w.t[t]; hdSalva(); }); }
  else if (it.k === 'biz' && o === 'volta') { const n = S.npcs[it.id]; if (n && n.eqCall) { n.eqCall.until = 1; tell(p, it.n + ' voltou ao trabalho.'); } } }
/* contratado de negócio chamado: anda até o patrão, espera 1 minuto e volta */
function eqCallTick(n, now, dt) { const C = n.eqCall, q = S.players[C.pid];
  if (!q || (C.until && now > C.until)) { n.eqCall = null; if (n.bizWorker) { n.walkTo = [n.postX, n.postY]; n.act = null; } return; }
  let tx = q.x, ty = q.y; if ((q.fl || 0) && BUILDINGS[q.fb]) { const [dx, dy] = doorTile(BUILDINGS[q.fb]); tx = dx; ty = dy; }   /* patrão num andar de cima: espera na porta do prédio */
  if (dist(n.x, n.y, tx, ty) < 1.6) { n.walk = false; n.dir = dirFromVecS(q.x - n.x, q.y - n.y); if (!C.until) { C.until = now + EQ_WAIT; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: 'Às ordens!', ms: 1 }); } return; }
  if (dist(n.x, n.y, tx, ty) > 60) { n.x = tx - 1; n.y = ty; return; }
  npcWalk(n, tx, ty, 1.0, dt); }
if (typeof workerTick === 'function') { const _wkE = workerTick; workerTick = function (n, now, dt) { if (n.eqCall && !n.goingHome) { eqCallTick(n, now, dt); return; } return _wkE(n, now, dt); }; }
if (typeof collectorTick === 'function') { const _ctE = collectorTick; collectorTick = function (n, now, dt) { if (n.eqCall && !n.leavingC) { eqCallTick(n, now, dt); return; } return _ctE(n, now, dt); }; }
if (typeof phMsg === 'function') { const _phE = phMsg; phMsg = function (p, m) { if (m && typeof m.a === 'string' && m.a.startsWith('eq') && eqMsg(p, m)) return; return _phE(p, m); }; }

// ---------- lado do jogador ----------
if (typeof G !== 'undefined') { G.equipe = null; G.locate = null; }
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'equipe.progEvent', function (next, m, now) {
  if (m.t === 'eqlist') { G.equipe = m.l || []; if (G.locate) { const it = G.equipe.find(x => x.id === G.locate.id); if (it && it.pos) Object.assign(G.locate, it.pos); else if (!it) G.locate = null; } if (typeof pnRender === 'function') pnRender(); return true; }
  return next(m, now); }, 5900); }
/* atualiza a lista enquanto a aba está aberta (e a posição de quem está sendo localizado) */
if (typeof setInterval === 'function' && typeof G !== 'undefined' && typeof document !== 'undefined') setInterval(() => { try { if (((typeof PN !== 'undefined' && PN.on) || G.locate) && typeof Net !== 'undefined' && G.started) Net.send({ t: 'funda', a: 'eqlist' }); } catch (e) { } }, 3000);
/* seta do Localizar: usa o mesmo marcador das entregas */
function eqMarkSpot() { const me = G.me, L = G.locate; if (!me || !L) return null; const e = G.npcs && G.npcs[L.id], x = e && e.rx != null ? e.rx : L.x, y = e && e.ry != null ? e.ry : L.y, fl = e ? (e.fl || 0) : L.fl, fb = e ? e.fb : L.fb;
  if (fl === (me.fl || 0) && (!fl || fb === me.fb) && Math.hypot(x - me.x, y - me.y) < 2) { G.locate = null; return null; }
  if (fl && BUILDINGS[fb] && !((me.fl || 0) && me.fb === fb)) { const [dx, dy] = doorTile(BUILDINGS[fb]); return { x: dx, y: dy }; }   /* está num andar de um prédio: leva até a porta */
  return { x, y }; }
if (typeof G !== 'undefined' && typeof addEventListener === 'function') addEventListener('load', () => { if (typeof drawJobsOverlay !== 'function') return; const _djE = drawJobsOverlay; drawJobsOverlay = function (ctx, now) { if (G.job && G.job.step) return _djE(ctx, now); let s = null; try { s = eqMarkSpot(); } catch (e) { } if (!s) return _djE(ctx, now); const J0 = G.job; G.job = { step: s, cp: 1 }; try { return _djE(ctx, now); } finally { G.job = J0; } }; });
