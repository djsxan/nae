// ============================================================
//  CAVALOS DE NAE (v1.232.0): o cavalo articulado (js/cavalo3d.js) entra no jogo. Estábulo (F na porta): comprar nas 6
//  pelagens, guardar até 3, retirar um de cada vez. F perto do seu cavalo monta e desmonta; U assobia e ele vem.
//  Velocidade progressiva: montado, W/A/S/D anda a passo; cada toque em Shift sobe um nível (passo, trote, galope,
//  disparada) e, sem tocar, cai um nível a cada 2 s. Fôlego do cavalo: o galope gasta pouco, a disparada muito; parado
//  e a passo recupera. Fôlego zerado: ele cai para o trote e às vezes empina e derruba o cavaleiro.
//  Fica salvo em S.estate.cav. Ferimentos, quedas, vínculo e carroça vêm nas próximas versões.
// ============================================================
const CAVJ = { preco: 400, max: 3, vel: [0, 2.0, 3.4, 5.4, 8.0], nomesNivel: ['parado', 'passo', 'trote', 'galope', 'disparada'], anim: ['parado', 'passo', 'trote', 'galope', 'disparada'],
  fol: { max: 100, d: [8, 4, -0.6, -3, -10] }, decai: 2000, cansado: 30, empina: 0.25, assobio: 70, envio: 200, raio: 45,
  nomes: ['Trovão', 'Estrela', 'Ventania', 'Castanha', 'Relâmpago', 'Brisa', 'Faísca', 'Sombra', 'Canela', 'Lua', 'Ferrugem', 'Pimenta', 'Mel', 'Corisco', 'Garoa', 'Tição'] };
const CV_PEL = { baio: 'Baio', alazao: 'Alazão', preto: 'Preto', tordilho: 'Tordilho', palomino: 'Palomino', pampa: 'Pampa' };
function cvEstabulo() { if (typeof BUILDINGS === 'undefined') return null; const bi = BUILDINGS.findIndex(b => b.kind === 'stable'); if (bi < 0) return null; const b = BUILDINGS[bi], [dx, dy] = doorTile(b); return { bi, x: dx + 0.5, y: dy + 1.6 }; }

/* o pátio: o lugar aberto mais perto da porta do estábulo (a porta dá para a muralha) */
let CV_PATIO = null;
function cvPatio() { if (CV_PATIO) return CV_PATIO; const st = cvEstabulo(); if (!st) return null; const x0 = Math.round(st.x), y0 = Math.round(st.y), livre = (x, y) => { const i = tileAt(x, y); return WORLD.bld[i] < 0 && !BLOCKING.has(WORLD.obj[i]) && WORLD.ground[i] !== T.WATER && WORLD.ground[i] !== T.CLIFF && (typeof walkableTile === 'function' ? walkableTile(x, y) : true); };
  const vis = new Set([x0 + ',' + y0]), fila = [[x0, y0, 0]]; let best = null, bs = -1;
  while (fila.length) { const [x, y, d] = fila.shift(); if (d > 14) continue; let n = 0, fr = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (livre(x + dx, y + dy)) n++; for (let dy = 1; dy <= 6; dy++) for (let dx = -1; dx <= 6; dx++) if (!livre(x + dx, y + dy)) fr++;   /* nada alto entre o cavalo e a câmera */
    const sc = n * 10 - d - fr * 6; if (n === 25 && fr === 0) { best = [x + 0.5, y + 0.5]; break; } if (n >= 23 && sc > bs) { bs = sc; best = [x + 0.5, y + 0.5]; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (vis.has(k) || !livre(x + dx, y + dy)) continue; vis.add(k); fila.push([x + dx, y + dy, d + 1]); } }
  return (CV_PATIO = best ? { x: best[0], y: best[1] } : { x: st.x, y: st.y }); }

/* ================= SERVIDOR ================= */
function cvRec() { const E = S.estate; if (!E) return null; if (!E.cav) E.cav = { h: {}, seq: 0 }; return E.cav; }
S.cvR = S.cvR || {};   /* estado de cada cavalo solto no mundo (posição, andadura, quem monta) */
const cvDe = p => Object.values(cvRec().h).filter(h => h.dono === estOwner(p));
const cvSolto = p => cvDe(p).find(h => h.est === 'solto');
function cvRt(h) { let r = S.cvR[h.id]; if (!r) r = S.cvR[h.id] = { x: h.x, y: h.y, dir: 2, n: 0, rider: null, alvo: null }; return r; }
function cvPainel(p) { const st = cvEstabulo(); Net.toOne(p.id, { t: 'cvpainel', preco: CAVJ.preco, max: CAVJ.max, gold: p.gold | 0, pel: CV_PEL, h: cvDe(p).map(h => ({ id: h.id, nome: h.nome, pel: h.pel, est: h.est, fol: Math.round(h.fol) })), perto: !!st && dist(p.x, p.y, st.x, st.y) < 5 }); }
function cvSync(p) { const r = p.cav && S.cvR[p.cav]; Net.toOne(p.id, { t: 'cvme', id: p.cav || null, fol: r ? Math.round(cvRec().h[p.cav].fol) : 0 }); }
function cvDesmonta(p, txt) { const r = p.cav && S.cvR[p.cav]; if (r) { r.rider = null; r.n = 0; } const id = p.cav; p.cav = null; p.sit = null; cvSync(p); if (id) near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: null }); if (txt) tell(p, txt); }
function cvMsg(p, m) { const L = cvRec(); if (!L || !m) return; const a = m.a, st = cvEstabulo();
  if (a === 'painel') { cvPainel(p); return; }
  if (a === 'comprar') { if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Compre no Estábulo, perto do portão sul.'); return; } if (!CV_PEL[m.pel]) return; if (cvDe(p).length >= CAVJ.max) { tell(p, 'O estábulo guarda no máximo ' + CAVJ.max + ' cavalos seus.'); return; }
    if ((p.gold || 0) < CAVJ.preco) { tell(p, 'Um cavalo custa ' + CAVJ.preco + ' de ouro.'); return; } p.gold -= CAVJ.preco; if (typeof coroaPay === 'function') { } const id = 'cv' + (++L.seq), solto = !cvSolto(p);
    const nome = CAVJ.nomes[(L.seq * 7) % CAVJ.nomes.length]; const pt = cvPatio(); L.h[id] = { id, dono: estOwner(p), nomeDono: p.name, nome, pel: m.pel, est: solto ? 'solto' : 'estabulo', x: pt.x, y: pt.y, fol: CAVJ.fol.max, vida: 100, vinc: 0 };
    sendStat(p); estateSave(); cvPainel(p); tell(p, '🐴 ' + nome + ' (' + CV_PEL[m.pel].toLowerCase() + ') é seu' + (solto ? ': está no pátio, perto do estábulo. F perto dele para montar (ou U para chamar).' : ', guardado no estábulo.')); return; }
  const h = L.h[m.id];
  if (a === 'retirar') { if (!h || h.dono !== estOwner(p) || h.est !== 'estabulo') return; if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Retire no Estábulo.'); return; } const o = cvSolto(p); if (o) cvGuarda(p, o); const pt = cvPatio(); h.est = 'solto'; h.x = pt.x; h.y = pt.y; delete S.cvR[h.id]; estateSave(); cvPainel(p); return; }
  if (a === 'guardar') { if (!h || h.dono !== estOwner(p) || h.est !== 'solto') return; const r = cvRt(h), pt = cvPatio(); if (!st || (dist(r.x, r.y, st.x, st.y) > 8 && dist(r.x, r.y, pt.x, pt.y) > 6) || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Traga o cavalo até o Estábulo (ou o pátio dele) para guardar.'); return; } cvGuarda(p, h); estateSave(); cvPainel(p); return; }
  if (a === 'montar') { if (p.cav) return; const hh = cvSolto(p); if (!hh || p.downed || (p.fl || 0) || p.riding || p.sit || p.sleep != null) return; const r = cvRt(hh); if (dist(p.x, p.y, r.x, r.y) > 2.2) { tell(p, 'Chegue mais perto de ' + hh.nome + '.'); return; } if (r.rider) return;
    r.rider = p.id; p.cav = hh.id; p.x = r.x; p.y = r.y; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); cvSync(p); near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: hh.id }); return; }
  if (a === 'desmontar') { if (!p.cav) return; const r = S.cvR[p.cav]; cvDesmonta(p); if (r) { p.x = r.x + 0.7; p.y = r.y + 0.3; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); } return; }
  if (a === 'assobio') { const hh = cvSolto(p); near(p.x, p.y, { t: 'cvassobio', pid: p.id }); if (!hh) { tell(p, 'Você assobia... mas não tem cavalo solto. Retire um no Estábulo.'); return; } const r = cvRt(hh); if (r.rider) return;
    if (dist(p.x, p.y, r.x, r.y) > CAVJ.assobio) { tell(p, hh.nome + ' está longe demais para ouvir.'); return; } r.alvo = p.id; return; } }
function cvGuarda(p, h) { const r = S.cvR[h.id]; if (r && r.rider) { const q = S.players[r.rider]; if (q) cvDesmonta(q); } h.est = 'estabulo'; delete S.cvR[h.id]; }
/* andadura e fôlego: o cliente diz o nível; o servidor decide o fôlego e o cansaço */
function cvTick(now) { const L = cvRec(); if (!L) return; const dt = S.cvT ? Math.min(1, (now - S.cvT) / 1000) : 0; S.cvT = now; let salva = false;
  for (const h of Object.values(L.h)) { if (h.est !== 'solto') continue; const r = cvRt(h), q = r.rider && S.players[r.rider];
    if (r.rider && (!q || q.cav !== h.id || q.downed || (q.fl || 0))) { if (q && q.cav === h.id) cvDesmonta(q); r.rider = null; r.n = 0; }
    if (q) { r.x = q.x; r.y = q.y; }
    else if (r.alvo) { const a = S.players[r.alvo]; if (!a || (a.fl || 0)) r.alvo = null; else { const dd = dist(r.x, r.y, a.x, a.y); if (dd < 1.6) { r.alvo = null; r.n = 0; } else { const sp = Math.min(dd, CAVJ.vel[dd > 8 ? 3 : 2] * dt); r.x += (a.x - r.x) / dd * sp; r.y += (a.y - r.y) / dd * sp; r.dir = dirFromVecS(a.x - r.x, a.y - r.y); r.n = dd > 8 ? 3 : 2; } } }
    else r.n = 0;
    h.fol = Math.max(0, Math.min(CAVJ.fol.max, h.fol + CAVJ.fol.d[r.n | 0] * dt));
    if (q && h.fol <= 0 && !r.exausto) { r.exausto = 1; if (Math.random() < CAVJ.empina) { near(r.x, r.y, { t: 'cvempina', id: h.id }); cvDesmonta(q, '🐴 ' + h.nome + ' empinou de cansaço e te derrubou!'); q.knockUntil = now_() + 1400; } else tell(q, '🐴 ' + h.nome + ' está sem fôlego: só trota até descansar.'); }
    if (h.fol >= CAVJ.cansado) r.exausto = 0;
    if (q && ((now - (r.syncT || 0)) > 1000)) { r.syncT = now; Net.toOne(q.id, { t: 'cvme', id: h.id, fol: Math.round(h.fol), exausto: r.exausto ? 1 : 0 }); }
    if (Math.abs(h.x - r.x) + Math.abs(h.y - r.y) > 0.5) { h.x = r.x; h.y = r.y; salva = true; } }
  if (salva && now - (S.cvSave || 0) > 10000) { S.cvSave = now; estateSave(); }
  if (now - (S.cvEnv || 0) < CAVJ.envio) return; S.cvEnv = now;
  const lista = Object.values(L.h).filter(h => h.est === 'solto').map(h => { const r = cvRt(h); return [h.id, h.pel, Math.round(r.x * 10), Math.round(r.y * 10), r.dir | 0, r.n | 0, r.rider || '', h.nome, h.dono]; });
  for (const p of Object.values(S.players)) { const eu = estOwner(p), l = lista.filter(c => Math.abs(c[2] / 10 - p.x) < CAVJ.raio && Math.abs(c[3] / 10 - p.y) < CAVJ.raio).map(c => c.slice(0, 8).concat([c[8] === eu ? 1 : 0])); if (l.length || p._cvTinha) Net.toOne(p.id, { t: 'cvs', l }); p._cvTinha = l.length > 0; } }
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'cavalo.msgs', function (next, from, m) { const p = S.players && S.players[from];
  if (m && m.t === 'cv') { if (p) try { cvMsg(p, m); } catch (e) { console.warn('cavalo', e); } return; }
  if (m && m.t === 'mv' && p && p.cav) { const r = S.cvR[p.cav]; if (r) { const nx = +m.x, ny = +m.y; if (isFinite(nx) && isFinite(ny) && WORLD.bld[tileAt(nx, ny)] >= 0) { cvDesmonta(p, 'Cavalo não entra em prédio: você desceu na porta.'); return next(from, m); }
      const lim = r.exausto ? 2 : 4; r.n = Math.max(0, Math.min(lim, m.cg | 0)); if (m.w && Math.hypot(nx - p.x, ny - p.y) > 0.01) r.dir = dirFromVecS(nx - p.x, ny - p.y); m.sl = 1; } }
  if (m && (m.t === 'sit' || m.t === 'sleep') && p && p.cav) return;
  return next(from, m); }, 35900);
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'cavalo.tick', function (next, now) { const r = next(now); try { cvTick(Date.now()); } catch (e) { console.warn('cavalo', e); } return r; }, 35900);
if (typeof damagePlayer === 'function' && typeof Nae !== 'undefined') Nae.gancho('damagePlayer', 'cavalo.derruba', function (next, p, raw, m, ...a) { const r = next(p, raw, m, ...a); try { if (p && p.cav && p.downed) cvDesmonta(p); } catch (e) { } return r; }, 35900);

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined') { G.cav = G.cav || { id: null, nivel: 0, toque: 0, fol: 100, exausto: 0 }; G.cvs = G.cvs || {}; if (typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { try { if (G.cav && G.cav.id) cavHud(); } catch (e) { } }, 250); }
function cavVel() { const C = G.cav; return CAVJ.vel[Math.max(1, Math.min(C.exausto ? 2 : 4, C.nivel + 1))]; }
function cavNivelAgora() { const C = G.cav, now = performance.now(); if (C.nivel > 0 && now - C.toque > CAVJ.decai) { C.nivel--; C.toque = now; } return C.nivel; }
function cavShift() { const C = G.cav; if (!C.id) return false; C.nivel = Math.min(C.exausto ? 1 : 3, C.nivel + 1); C.toque = performance.now(); cavHud(); return true; }
function cavPerto() { const me = G.me; let best = null, bd = 2.2; for (const id in G.cvs) { const c = G.cvs[id]; if (c.rider) continue; const dd = Math.hypot(c.x1 - me.x, c.y1 - me.y); if (dd < bd) { bd = dd; best = c; } } return best; }
function cavF() { const me = G.me; if (!me || me.downed) return false; if (G.cav.id) { Net.send({ t: 'cv', a: 'desmontar' }); return true; }
  const c = cavPerto(); if (c && c.meu) { Net.send({ t: 'cv', a: 'montar' }); return true; }
  const st = cvEstabulo(); if (st && !(me.fl || 0) && Math.hypot(me.x - st.x, me.y - st.y) < 2.6) { Net.send({ t: 'cv', a: 'painel' }); return true; } return false; }
function cavAssobio() { if (G.dev || !G.me) return false; Net.send({ t: 'cv', a: 'assobio' }); return true; }
function cavHud() { let d = document.getElementById('cvhud'); const C = G.cav; if (!C.id) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'cvhud'; d.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,16,12,.72);color:#efe6d6;padding:6px 12px;border-radius:8px;font:600 13px Alegreya Sans,sans-serif;pointer-events:none;z-index:30;text-align:center;min-width:180px'; document.body.appendChild(d); }
  const n = G.me && G.me.walking ? cavNivelAgora() + 1 : 0; d.innerHTML = '🐴 ' + CAVJ.nomesNivel[n] + (C.exausto ? ' · <span style="color:#f88">sem fôlego</span>' : '') + '<div style="height:5px;background:#3a3026;border-radius:3px;margin-top:4px"><div style="height:5px;width:' + Math.max(0, Math.min(100, C.fol)) + '%;background:' + (C.fol < CAVJ.cansado ? '#e86a4a' : '#7cc0a4') + ';border-radius:3px"></div></div><div style="font-size:11px;opacity:.75">Shift sobe o passo · F desce</div>'; }
function cavPainel(m) { let d = document.getElementById('cvp'); if (d) d.remove(); d = document.createElement('div'); d.id = 'cvp'; d.className = 'gpanel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = '<div class="gp-head"><span>🐴 Estábulo</span><button class="gp-x">✕</button></div><div class="gp-note">Seus cavalos (' + m.h.length + '/' + m.max + '):<br>' + (m.h.length ? m.h.map(c => '<b>' + esc(c.nome) + '</b> · ' + esc(m.pel[c.pel]) + ' · fôlego ' + c.fol + ' · ' + (c.est === 'solto' ? 'solto <button class="gp-btn sm" data-a="guardar" data-id="' + c.id + '">Guardar</button>' : 'no estábulo <button class="gp-btn sm" data-a="retirar" data-id="' + c.id + '">Retirar</button>')).join('<br>') : 'nenhum ainda') + '</div>';
  if (m.h.length < m.max) h += '<div class="est-cost">Comprar um cavalo: <b>' + m.preco + '</b> de ouro (você tem ' + m.gold + ')</div><div class="gp-note">' + Object.entries(m.pel).map(([k, n]) => '<button class="gp-btn sm" data-a="comprar" data-pel="' + k + '">' + esc(n) + '</button>').join(' ') + '</div>';
  h += '<div class="gp-note">Montado: Shift sobe o passo (trote, galope, disparada), sem tocar ele desacelera; a disparada cansa rápido. U assobia para o cavalo vir. F perto dele monta e desmonta.</div>';
  d.innerHTML = h; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove();
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'cv', a: b.dataset.a, id: b.dataset.id, pel: b.dataset.pel }); }); }
/* desenho: um esqueleto por pelagem, posado e fotografado pelo cenário 3D (com cache) */
const CV_RIG = {};
function cavRig(pel) { let R = CV_RIG[pel]; if (!R) { R = CV_RIG[pel] = buildHorse(pel); R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); } return R; }
const CV_FR = { parado: 8, passo: 8, trote: 8, galope: 8, disparada: 8 };
function cavSprite(pel, anim, fr, dir) { if (typeof scen3 !== 'function' || typeof buildHorse !== 'function') return null; return scen3('cv|' + pel + '|' + anim + '|' + fr + '|' + dir, () => { const R = cavRig(pel), A = CAV.andaduras[anim], g = new THREE.Group();
  const t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavPose(R, anim, t); g.add(R.root); const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy); return g; }); }
function cavItems(items, ox, oy) { if (!G.me || typeof iso !== 'function') return; const now = performance.now();
  for (const id in G.cvs) { const c = G.cvs[id]; const meu = c.rider === G.myId, e = c.rider ? (meu ? G.me : G.players && G.players[c.rider]) : null; let x, y, dir, n;
    if (e) { x = e.rx ?? e.x; y = e.ry ?? e.y; dir = e.dir ?? c.dir; n = meu ? (G.me.walking ? cavNivelAgora() + 1 : 0) : c.n; }
    else { const k = Math.min(1, (now - c.t) / CAVJ.envio); x = c.x0 + (c.x1 - c.x0) * k; y = c.y0 + (c.y1 - c.y0) * k; dir = c.dir; n = c.n; }
    const anim = CAVJ.anim[n | 0], A = CAV.andaduras[anim], fr = anim === 'parado' ? Math.floor(now / 500) % CV_FR.parado : Math.floor(now / 1000 * (A.hz || 1) * CV_FR[anim]) % CV_FR[anim];
    let s = cavSprite(c.pel, anim, fr, dir & 7) || cavSprite(c.pel, anim, 0, dir & 7) || cavSprite(c.pel, 'parado', 0, dir & 7); if (!s) continue; const p = iso(x, y);
    items.push({ d: x + y - 0.03, k: 0, o: typeof O !== 'undefined' ? O.HDPROTO : 0, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'cavalo.desenho', function (next, items, ox, oy) { next(items, ox, oy); try { cavItems(items, ox, oy); } catch (e) { } }, 35900);
/* o cavaleiro sentado nas costas: a mesma pose de montar da guardiã, na altura do lombo */
if (typeof entRideLift === 'function' && typeof Nae !== 'undefined') Nae.gancho('entRideLift', 'cavalo.lombo', function (next, e) { const id = e === G.me ? G.cav.id : e.cavId; if (id) return CV_LOMBO; return next(e); }, 100);
const CV_LOMBO = 30;   /* altura do lombo na tela (o desenho sobe CV_LOMBO × 0,62) */
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'cavalo.progEvent', function (next, m, now) {
  if (m.t === 'cvs') { const pn = performance.now(), vivos = new Set(); for (const [id, pel, x10, y10, dir, n, rider, nome, meu] of m.l) { vivos.add(id); const c = G.cvs[id], x = x10 / 10, y = y10 / 10; if (c) { const k = Math.min(1, (pn - c.t) / CAVJ.envio); Object.assign(c, { x0: c.x0 + (c.x1 - c.x0) * k, y0: c.y0 + (c.y1 - c.y0) * k, x1: x, y1: y, t: pn, dir, n, rider: rider || null, pel, nome, meu: !!meu }); } else G.cvs[id] = { x0: x, y0: y, x1: x, y1: y, t: pn, dir, n, rider: rider || null, pel, nome, meu: !!meu };
      if (rider && G.players && G.players[rider]) G.players[rider].cavId = id; } for (const id in G.cvs) if (!vivos.has(id)) delete G.cvs[id]; for (const pid in G.players || {}) { const e = G.players[pid]; if (e.cavId && !(G.cvs[e.cavId] && G.cvs[e.cavId].rider === pid)) e.cavId = null; } return true; }
  if (m.t === 'cvme') { const C = G.cav; const era = C.id; C.id = m.id; C.fol = m.fol; C.exausto = m.exausto ? 1 : 0; if (!m.id) C.nivel = 0; if (C.exausto && C.nivel > 1) C.nivel = 1; if (G.me) G.me.cavId = m.id; cavHud(); return true; }
  if (m.t === 'cvmonta') { const e = m.pid === G.myId ? G.me : G.players && G.players[m.pid]; if (e) e.cavId = m.id; return true; }
  if (m.t === 'cvpainel') { cavPainel(m); for (const c of m.h) if (G.cvs[c.id]) G.cvs[c.id].meu = true; G.cavMeus = new Set(m.h.map(c => c.id)); return true; }
  if (m.t === 'cvassobio') { if (typeof showToast === 'function' && m.pid === G.myId) showToast('🎵 Fiiiu!'); return true; }
  if (m.t === 'cvempina') return true;
  return next(m, now); }, 35900);
