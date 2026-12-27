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
const cvDe = p => Object.values(cvRec().h).filter(h => h.dono === estOwner(p) && h.est !== 'morto');
const cvSoCarga = h => !!(h && typeof CVRACA !== 'undefined' && CVRACA[h.raca] && CVRACA[h.raca].carga);   /* etapa 8: a lhama só carrega e anda solta junto do cavalo */
const cvSolto = p => cvDe(p).find(h => h.est === 'solto' && !h.atr && !cvSoCarga(h));   /* lista 26: cavalo atrelado à carroça não conta como o cavalo solto do dono */
function cvRt(h) { let r = S.cvR[h.id]; if (!r) r = S.cvR[h.id] = { x: h.x, y: h.y, dir: 2, n: 0, rider: null, alvo: null }; return r; }
function cvPainel(p) { const st = cvEstabulo(); Net.toOne(p.id, { t: 'cvpainel', preco: CAVJ.preco, max: CAVJ.max, gold: p.gold | 0, pel: CV_PEL, cura: CVF.cura, tonico: CVF.tonico, h: cvDe(p).map(h => { cvMigra(h); const r = S.cvR[h.id]; return { id: h.id, nome: h.nome, pel: h.pel, est: h.est, fol: Math.round(h.fol), vida: Math.round(h.vida), vmax: h.vmax, fer: Object.entries(h.fer).filter(([, v]) => v > 0).map(([k, v]) => CVF.nomes[k].replace(/^n[ao] /, '') + (v >= 2 ? ' (grave)' : '')), caido: !!(r && r.st && r.st !== 'ok'), vinc: h.vinc | 0, niv: cvNiv(h) }; }), escova: CVV.escova.preco, temEscova: !!(p.inv && p.inv.escova), xp: CVV.xp, nomesV: CVV.nomes, perto: !!st && dist(p.x, p.y, st.x, st.y) < 5 }); }
function cvSync(p) { const r = p.cav && S.cvR[p.cav], h = p.cav && cvRec().h[p.cav]; Net.toOne(p.id, { t: 'cvme', id: p.cav || null, fol: h ? Math.round(h.fol) : 0, manca: h ? cvManca(h) : 4 }); }
function cvDesmonta(p, txt) { const r = p.cav && S.cvR[p.cav]; if (r) { r.rider = null; r.n = 0; } const id = p.cav; p.cav = null; p.sit = null; cvSync(p); if (id) near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: null }); if (txt) tell(p, txt); }
function cvMsg(p, m) { const L = cvRec(); if (!L || !m) return; const a = m.a, st = cvEstabulo();
  if (a === 'painel') { cvPainel(p); return; }
  if (a === 'comprar') { if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Compre no Estábulo, perto do portão sul.'); return; } if (!CV_PEL[m.pel]) return; if (cvDe(p).length >= CAVJ.max) { tell(p, 'O estábulo guarda no máximo ' + CAVJ.max + ' cavalos seus.'); return; }
    if ((p.gold || 0) < CAVJ.preco) { tell(p, 'Um cavalo custa ' + CAVJ.preco + ' de ouro.'); return; } p.gold -= CAVJ.preco; if (typeof coroaPay === 'function') { } const id = 'cv' + (++L.seq), solto = !cvSolto(p);
    const nome = CAVJ.nomes[(L.seq * 7) % CAVJ.nomes.length]; const pt = cvPatio(); L.h[id] = { id, dono: estOwner(p), nomeDono: p.name, nome, pel: m.pel, est: solto ? 'solto' : 'estabulo', x: pt.x, y: pt.y, fol: CAVJ.fol.max, vida: 100, vinc: 0 };
    sendStat(p); estateSave(); cvPainel(p); tell(p, '🐴 ' + nome + ' (' + CV_PEL[m.pel].toLowerCase() + ') é seu' + (solto ? ': está no pátio, perto do estábulo. T (roda de emojis) perto dele para montar (ou U para chamar).' : ', guardado no estábulo.')); return; }
  const h = L.h[m.id];
  if (a === 'retirar') { if (!h || h.dono !== estOwner(p) || h.est !== 'estabulo') return; if (!st || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Retire no Estábulo.'); return; } const o = cvSoCarga(h) ? cvDe(p).find(q => q.est === 'solto' && cvSoCarga(q)) : cvSolto(p); if (o) cvGuarda(p, o); const pt = cvPatio(); h.est = 'solto'; h.x = pt.x; h.y = pt.y; delete S.cvR[h.id]; estateSave(); cvPainel(p); return; }
  if (a === 'guardar') { if (!h || h.dono !== estOwner(p) || h.est !== 'solto') return; const r = cvRt(h), pt = cvPatio(); if (!st || (dist(r.x, r.y, st.x, st.y) > 8 && dist(r.x, r.y, pt.x, pt.y) > 6) || dist(p.x, p.y, st.x, st.y) > 5) { tell(p, 'Traga o cavalo até o Estábulo (ou o pátio dele) para guardar.'); return; } cvGuarda(p, h); estateSave(); cvPainel(p); return; }
  if (a === 'tonico') { const T = Object.values(L.h).find(q => q.est === 'solto' && S.cvR[q.id] && S.cvR[q.id].st === 'agonia' && dist(p.x, p.y, S.cvR[q.id].x, S.cvR[q.id].y) < 2.6); if (!T) return; if (!(p.inv.tonico_cav > 0)) { cvReanima(p, T); return; }   /* v1.279: sem tônico, reanima à mão (mais demorado, levanta fraco) */ p.inv.tonico_cav--; if (!p.inv.tonico_cav) delete p.inv.tonico_cav; const r = S.cvR[T.id]; T.vida = Math.round(T.vmax * 0.3); r.st = 'levanta'; r.q.t2 = now_(); r.q.morrendo = false; sendStat(p); estateSave(); tell(p, '🧪 ' + T.nome + ' bebeu o tônico e se levanta!'); return; }
  if (a === 'comprartonico') { if (!st || dist(p.x, p.y, st.x, st.y) > 5) return; if ((p.gold || 0) < CVF.tonico) { tell(p, 'O tônico custa ' + CVF.tonico + '.'); return; } if (!p.inv.tonico_cav && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; } p.gold -= CVF.tonico; p.inv.tonico_cav = (p.inv.tonico_cav || 0) + 1; sendStat(p); cvPainel(p); return; }
  if (a === 'curar') { const hh = L.h[m.id]; if (!hh || hh.dono !== estOwner(p) || !st || dist(p.x, p.y, st.x, st.y) > 5) return; cvMigra(hh); const nf = Object.values(hh.fer).reduce((s, v) => s + v, 0) + (hh.vida < hh.vmax ? 1 : 0), custo = nf * CVF.cura; if (!nf) { tell(p, hh.nome + ' está inteiro.'); return; } if ((p.gold || 0) < custo) { tell(p, 'Curar ' + hh.nome + ' custa ' + custo + '.'); return; } p.gold -= custo; hh.vida = hh.vmax; for (const k in hh.fer) hh.fer[k] = 0; sendStat(p); estateSave(); cvPainel(p); tell(p, '🐴 O cavalariço tratou ' + hh.nome + ': curado.'); return; }
  if (a === 'montar') { if (p.cav) return; const hh = cvSolto(p); if (!hh || p.downed || (p.fl || 0) || p.riding || p.sit || p.sleep != null) return; const r = cvRt(hh); if (r.st && r.st !== 'ok') { tell(p, hh.nome + ' está caído.'); return; } if (r.susto) { tell(p, '🐴 ' + hh.nome + ' está assustado e se esquiva. F perto dele para acalmar.'); return; } if (dist(p.x, p.y, r.x, r.y) > 2.2 * (typeof cvAlcanceK === 'function' ? cvAlcanceK(p) : 1)) { tell(p, 'Chegue mais perto de ' + hh.nome + '.'); return; } if (r.rider) return;
    r.rider = p.id; p.cav = hh.id; hh.pasta = 0; p.x = r.x; p.y = r.y; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); cvSync(p); near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: hh.id }); if (cvPuxa(p)) tell(p, '🐴 Você atrelou a carroça em ' + hh.nome + ': ela vai atrás, até o galope.'); return; }
  if (a === 'desmontar') { if (!p.cav) return; const r = S.cvR[p.cav]; cvDesmonta(p); if (r) { p.x = r.x + 0.7; p.y = r.y + 0.3; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); } return; }
  if (a === 'assobio') { const hh = cvSolto(p); near(p.x, p.y, { t: 'cvassobio', pid: p.id }); if (!hh) { tell(p, 'Você assobia... mas não tem cavalo solto. Retire um no Estábulo.'); return; } const r = cvRt(hh); if (r.rider) return;
    if (dist(p.x, p.y, r.x, r.y) > CVV.assobio[cvNiv(hh) - 1]) { tell(p, hh.nome + ' está longe demais para ouvir.'); return; } r.alvo = p.id; r.foge = null; if (hh.pasta) { hh.pasta = 0; estateSave(); } return; }
  cvMsgVinc(p, m, a, st); }
function cvGuarda(p, h) { const r = S.cvR[h.id]; if (r && r.rider) { const q = S.players[r.rider]; if (q) cvDesmonta(q); } h.est = 'estabulo'; delete S.cvR[h.id]; }
/* andadura e fôlego: o cliente diz o nível; o servidor decide o fôlego e o cansaço */
function cvTick(now) { const L = cvRec(); if (!L) return; const dt = S.cvT ? Math.min(1, (now - S.cvT) / 1000) : 0; S.cvT = now; let salva = false;
  const dia = estDay(); if (S.cvDia !== dia) { if (S.cvDia != null) for (const h of Object.values(L.h)) { cvMigra(h); for (const k in h.fer) h.fer[k] = Math.max(0, h.fer[k] - 1); h.vida = Math.min(h.vmax, h.vida + h.vmax * 0.3); } S.cvDia = dia; }
  for (const h of Object.values(L.h)) { if (h.est !== 'solto') continue; const r = cvRt(h); cvMigra(h); cvEstado(h, r, now_()); if (r.st && r.st !== 'ok') { r.n = 0; continue; } if (h.vida < h.vmax) h.vida = Math.min(h.vmax, h.vida + 0.05 * dt); const q = r.rider && S.players[r.rider];
    if (r.rider && (!q || q.cav !== h.id || q.downed || (q.fl || 0))) { if (q && q.cav === h.id) cvDesmonta(q); r.rider = null; r.n = 0; }
    if (q) { r.x = q.x; r.y = q.y; }
    else if (typeof elsPasso === 'function' && elsPasso(h, r, dt, now)) { /* js/elefantes.js: manada solta, fúria e pânico */ }
    else if (r.alvo) { const a = S.players[r.alvo]; if (!a || (a.fl || 0)) r.alvo = null; else { const dd = dist(r.x, r.y, a.x, a.y); if (dd < 1.6) { r.alvo = null; r.n = 0; } else { const sp = Math.min(dd, CAVJ.vel[dd > 8 ? 3 : 2] * dt); r.x += (a.x - r.x) / dd * sp; r.y += (a.y - r.y) / dd * sp; r.dir = dirFromVecS(a.x - r.x, a.y - r.y); r.n = dd > 8 ? 3 : 2; } } }
    else if (h.pasta && !r.foge) cvPasta(h, r, dt, now);
    else if (r.foge) { const dd = dist(r.x, r.y, r.foge.x, r.foge.y); if (dd < 0.3) { r.foge = null; r.n = 0; } else { const sp = Math.min(dd, CAVJ.vel[2] * dt); r.x += (r.foge.x - r.x) / dd * sp; r.y += (r.foge.y - r.y) / dd * sp; r.dir = dirFromVecS(r.foge.x - r.x, r.foge.y - r.y); r.n = 2; } }
    else if (h.selv != null && typeof svPasso === 'function') svPasso(h, r, dt);   /* js/selvagens.js */
    else r.n = 0;
    if (r.susto && now_() > r.susto) r.susto = 0; cvViuMonstro(h, r, now);
    const dF = CAVJ.fol.d[r.n | 0]; h.fol = Math.max(0, Math.min(cvFolMax(h), h.fol + (dF < 0 && cvPuxa(q) ? dF * (typeof c26Fol === 'function' ? c26Fol() : CVC.fol) : dF) * dt)); if (q && (r.n | 0) > 0) { h._mt = (h._mt || 0) + dt; if (h._mt >= CVV.monta) { h._mt -= CVV.monta; cvVinc(h, 1, q); } }
    if (q && h.fol <= 0 && !r.exausto) { r.exausto = 1; if (Math.random() < CAVJ.empina) { near(r.x, r.y, { t: 'cvempina', id: h.id }); cvDesmonta(q, '🐴 ' + h.nome + ' empinou de cansaço e te derrubou!'); q.knockUntil = now_() + 1400; } else tell(q, '🐴 ' + h.nome + ' está sem fôlego: só trota até descansar.'); }
    if (h.fol >= CAVJ.cansado) r.exausto = 0;
    if (q && q.cav === h.id && ((now - (r.syncT || 0)) > 1000)) {   /* lista 20: depois de um susto ou empinada que derruba, não manda de novo 'montado' (prendia na pose de cavaleiro) */ r.syncT = now; Net.toOne(q.id, { t: 'cvme', id: h.id, fol: Math.round(h.fol), exausto: r.exausto ? 1 : 0, manca: cvManca(h) }); }
    if (Math.abs(h.x - r.x) + Math.abs(h.y - r.y) > 0.5) { h.x = r.x; h.y = r.y; salva = true; } }
  if (salva && now - (S.cvSave || 0) > 10000) { S.cvSave = now; estateSave(); }
  if (now - (S.cvEnv || 0) < CAVJ.envio) return; S.cvEnv = now;
  const ST = { ok: 0, cai: 1, chao: 2, levanta: 3, agonia: 4, morto: 5 }, nn = now_(); const lista = Object.values(L.h).filter(h => h.est === 'solto' || (h.est === 'morto' && S.cvR[h.id] && S.cvR[h.id].q && nn - S.cvR[h.id].q.t3 < CVF.mortoMs)).map(h => { const r = cvRt(h), s = ST[r.st || 'ok'] || 0, q = r.q || {}; const t = s === 1 ? nn - q.t0 : s === 3 ? nn - q.t2 : 0; return [h.id, typeof cvPelR === 'function' ? cvPelR(h) : h.pel, Math.round(r.x * 10), Math.round(r.y * 10), r.dir | 0, r.n | 0, r.rider || '', h.nome, h.dono, s, Math.round(t), q.perna | 0, cvManca(h), r.susto ? 1 : 0, h.vinc | 0, r.rider && typeof cvCaronas === 'function' ? cvCaronas(r.rider) : [], h.pasta ? 1 : 0, typeof c26GearCode === 'function' ? c26GearCode(h) : 0]; });
  for (const p of Object.values(S.players)) { const eu = estOwner(p), l = lista.filter(c => Math.abs(c[2] / 10 - p.x) < CAVJ.raio && Math.abs(c[3] / 10 - p.y) < CAVJ.raio).map(c => c.slice(0, 8).concat([c[8] === eu ? 1 : 0], c.slice(9, 14), [c[8] === eu ? c[14] : 0, c[15], c[16], c[17]])); if (l.length || p._cvTinha) Net.toOne(p.id, { t: 'cvs', l }); p._cvTinha = l.length > 0; } }
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'cavalo.msgs', function (next, from, m) { const p = S.players && S.players[from];
  if (m && m.t === 'cv') { if (p) try { cvMsg(p, m); } catch (e) { console.warn('cavalo', e); } return; }
  if (m && m.t === 'mv' && p && p.cav) { const r = S.cvR[p.cav]; if (r) { const nx = +m.x, ny = +m.y; if (isFinite(nx) && isFinite(ny) && WORLD.bld[tileAt(nx, ny)] >= 0 && !(typeof hdBaiaBi === 'function' && hdBaiaBi(WORLD.bld[tileAt(nx, ny)]))) { cvDesmonta(p, 'Cavalo não entra em prédio: você desceu na porta.'); return next(from, m); }
      const lim = Math.min(r.exausto ? 2 : 4, p._bolaCav > now_() ? 3 : 4, cvManca(cvRec().h[p.cav]), cvPuxa(p) ? (typeof c26Max === 'function' ? c26Max() : CVC.max) : 4); r.n = Math.max(0, Math.min(lim, m.cg | 0)); if (m.w && Math.hypot(nx - p.x, ny - p.y) > 0.01) r.dir = dirFromVecS(nx - p.x, ny - p.y); m.sl = 1; } }
  if (m && (m.t === 'sit' || m.t === 'sleep') && p && p.cav) return;
  return next(from, m); }, 35900);
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'cavalo.tick', function (next, now) { const r = next(now); try { cvTick(Date.now()); } catch (e) { console.warn('cavalo', e); } return r; }, 35900);
if (typeof damagePlayer === 'function' && typeof Nae !== 'undefined') Nae.gancho('damagePlayer', 'cavalo.derruba', function (next, p, raw, m, ...a) { const r = next(p, raw, m, ...a); try { if (p && p.cav && p.downed) cvDesmonta(p); } catch (e) { } return r; }, 35900);

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined') { G.cav = G.cav || { id: null, nivel: 0, toque: 0, fol: 100, exausto: 0 }; G.cvs = G.cvs || {}; if (typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { try { if (G.cav && G.cav.id) cavHud(); } catch (e) { } }, 250); }
function cavVel() { const C = G.cav; if (C.trava && performance.now() < C.trava) return 0; return Math.max(0.01, C.vAt || 0); }   /* v1.237: a inércia de cavMove decide */
function cavNivelAgora() { const C = G.cav, now = performance.now(); if (C.nivel > 0 && now - C.toque > CAVJ.decai) { C.nivel--; C.toque = now; } return C.nivel; }
function cavShift() { const C = G.cav; if (!C.id) return false; C.nivel = Math.min(C.exausto ? 1 : 3, (C.manca || 4) - 1, cavPuxaEu() ? (typeof c26MaxC === 'function' ? c26MaxC() : CVC.max) - 1 : 3, C.nivel + 1); C.toque = performance.now(); cavHud(); return true; }
function cavPerto() { const me = G.me, mw = G.mouseW, mx = mw ? (mw.x != null ? mw.x : mw[0]) : null, my = mw ? (mw.y != null ? mw.y : mw[1]) : null; let best = null, bd = 2.2 * (typeof cvAlcanceK === 'function' ? cvAlcanceK(me) : 1), bm = null, bmd = 0.9; for (const id in G.cvs) { const c = G.cvs[id]; if (c.rider) continue; const dd = Math.hypot(c.x1 - me.x, c.y1 - me.y); if (dd >= 2.2) continue; c._id = id; if (dd < bd) { bd = dd; best = c; } if (mx != null) { const dm = Math.hypot(c.x1 - mx, c.y1 - my); if (dm < bmd) { bmd = dm; bm = c; } } } return bm || best; }   /* v1.276: com dois cavalos lado a lado (parelha da carroça), vale o que está debaixo do mouse */
/* lista 22: a roda de emojis (T) ganha Montar / Descer / Garupa / Acalmar, conforme a situação */
function cavRodaItens() { const me = G.me, L = []; if (!me || me.downed || (me.fl || 0)) return L; if (G.carona) return [{ k: 'cvdesce', n: 'Descer da garupa', i: '🐴' }]; if (G.cav && G.cav.id) return [{ k: 'cvdesce', n: 'Descer do cavalo', i: '🐴' }];
  const c = typeof cavPerto === 'function' ? cavPerto() : null; if (c && c.meu && !c.st) L.push(c.susto ? { k: 'cvacalma', n: 'Acalmar o cavalo', i: '🐴' } : { k: 'cvmonta', n: 'Montar', i: '🐴' });
  else for (const id in G.cvs) { const c2 = G.cvs[id]; if (!c2.rider || c2.rider === G.myId || c2.st) continue; const e2 = G.players && G.players[c2.rider]; if (e2 && Math.hypot((e2.rx ?? e2.x) - me.x, (e2.ry ?? e2.y) - me.y) < 2.4) { L.push({ k: 'cvgarupa', n: 'Subir na garupa', i: '🐴' }); break; } } return L; }
function cavRodaFaz(k) { if (k === 'cvdesce') Net.send({ t: 'cv', a: G.carona ? 'carona' : 'desmontar' }); else if (k === 'cvmonta') Net.send({ t: 'cv', a: 'montar' }); else if (k === 'cvacalma') Net.send({ t: 'cv', a: 'acalmar' }); else if (k === 'cvgarupa') Net.send({ t: 'cv', a: 'carona' }); else return false; return true; }
if (typeof emoteList === 'function' && typeof Nae !== 'undefined' && typeof G !== 'undefined') { Nae.gancho('emoteList', 'lista22.cavalo', function (next) { const L = next().slice(); try { for (const it of cavRodaItens()) if (!L.some(e => e.k === it.k)) L.unshift(it); } catch (e) { } return L; }, 8320);
  Nae.gancho('closeEmoteWheel', 'lista22.cavalo', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && /^cv(desce|monta|acalma|garupa)$/.test(it.k)) { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); cavRodaFaz(it.k); return; } } return next(fire); }, 8320); }
function cavF() { const me = G.me; if (!me || me.downed) return false; if (G.carona) { Net.send({ t: 'cv', a: 'carona' }); return true; } if (G.cav.id && cavPuxaEu() && typeof hd6Comprador === 'function' && typeof hdDentro === 'function' && !hdDentro(me.x, me.y)) { const id = hd6Comprador(); if (id) { Net.send({ t: 'hd', a: 'esvende', id }); return true; } }
  /* lista 22: montar, descer e a garupa foram para a roda de emojis (T) */
  for (const id in G.cvs) { const c2 = G.cvs[id]; if (c2.st === 4 && Math.hypot(c2.x1 - me.x, c2.y1 - me.y) < 2.4) { Net.send({ t: 'cv', a: 'tonico' }); return true; } }
  const c = cavPerto(); if (c && c.meu && !c.st && c.susto && !G.cav.id) { Net.send({ t: 'cv', a: 'acalmar' }); return true; }
  const st = cvEstabulo(); if (st && !(me.fl || 0) && Math.hypot(me.x - st.x, me.y - st.y) < 2.6) { Net.send({ t: 'cv', a: 'painel' }); return true; }
  if (G.cav.id) { Net.send({ t: 'cv', a: 'desmontar' }); return true; }   /* lista 25: montado, o F desce (o aviso dizia isso e não funcionava); montar continua na roda de emojis */
  return false; }
function cavAssobio() { if (G.dev || !G.me) return false; if (G.cav.id) return cavAuto(); Net.send({ t: 'cv', a: 'assobio' }); return true; }
function cavHud() { let d = document.getElementById('cvhud'); const C = G.cav; if (!C.id) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'cvhud'; d.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,16,12,.72);color:#efe6d6;padding:6px 12px;border-radius:8px;font:600 13px Alegreya Sans,sans-serif;pointer-events:none;z-index:30;text-align:center;min-width:180px'; document.body.appendChild(d); }
  const n = G.me && G.me.walking ? cavNivelAgora() + 1 : 0; d.innerHTML = '🐴 ' + CAVJ.nomesNivel[n] + (C.exausto ? ' · <span style="color:#f88">sem fôlego</span>' : '') + ((C.manca || 4) < 4 ? ' · <span style="color:#fc8">mancando</span>' : '') + '<div style="height:5px;background:#3a3026;border-radius:3px;margin-top:4px"><div style="height:5px;width:' + Math.max(0, Math.min(100, C.fol)) + '%;background:' + (C.fol < CAVJ.cansado ? '#e86a4a' : '#7cc0a4') + ';border-radius:3px"></div></div><div style="font-size:11px;opacity:.75">Shift sobe o passo · ' + (cavPuxaEu() ? (typeof c26MaxC === 'function' && c26MaxC() >= 4 ? '🛒 com a carroça e dois cavalos: até a disparada' : '🛒 com a carroça: até o galope') + ' · F vende perto de quem compra; longe deles, F estaciona' : 'F desce') + cavDicaEspaco() + (C.auto ? ' · <b>' + (C.auto.k === 'destino' ? 'indo ao destino' : 'seguindo a estrada') + '</b>' : G.destino ? ' · U vai ao destino' : '') + '</div>'; }
function cavPainel(m) { let d = document.getElementById('cvp'); if (d) d.remove(); d = document.createElement('div'); d.id = 'cvp'; d.className = 'gpanel';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let h = '<div class="gp-head"><span>🐴 Estábulo</span><button class="gp-x">✕</button></div><div class="gp-note">Seus cavalos (' + m.h.length + '/' + m.max + '):<br>' + (m.h.length ? m.h.map(c => '<b>' + esc(c.nome) + '</b> · ' + esc(m.pel[c.pel]) + ' · vida ' + c.vida + '/' + c.vmax + (c.fer.length ? ' · <span style="color:#e88">' + esc(c.fer.join(', ')) + '</span>' : '') + (c.caido ? ' · caído' : '') + ((c.fer.length || c.vida < c.vmax) ? ' <button class="gp-btn sm" data-a="curar" data-id="' + c.id + '">Curar (' + m.cura + ' por ferida)</button>' : '') + ' · fôlego ' + c.fol + ' · 💛 ' + esc(m.nomesV[c.niv - 1]) + (c.niv < 4 ? ' (' + c.vinc + '/' + m.xp[c.niv] + ')' : '') + ' · ' + (c.est === 'solto' ? 'solto <button class="gp-btn sm" data-a="guardar" data-id="' + c.id + '">Guardar</button>' : 'no estábulo <button class="gp-btn sm" data-a="retirar" data-id="' + c.id + '">Retirar</button>')).join('<br>') : 'nenhum ainda') + '</div>';
  if (m.h.length < m.max) h += '<div class="est-cost">Comprar um cavalo: <b>' + m.preco + '</b> de ouro (você tem ' + m.gold + ')</div><div class="gp-note">' + Object.entries(m.pel).map(([k, n]) => '<button class="gp-btn sm" data-a="comprar" data-pel="' + k + '">' + esc(n) + '</button>').join(' ') + '</div>';
  h += '<div class="gp-note">' + (m.temEscova ? '🧹 Você já tem uma escova.' : '<button class="gp-btn sm" data-a="comprarescova">🧹 Escova de Cavalo: ' + m.escova + '</button> <small>escove seu cavalo uma vez por dia</small>') + '</div>';
  h += '<div class="gp-note"><button class="gp-btn sm" data-a="comprartonico">🧪 Tônico de Cavalo: ' + m.tonico + '</button> <small>reanima um cavalo caído que agoniza</small></div>';
  h += '<div class="gp-note">Montado: Shift sobe o passo (trote, galope, disparada), sem tocar ele desacelera; a disparada cansa rápido. U assobia para o cavalo vir. Monta-se pela roda de emojis (T); montado, F desce e o clique no chão manda o cavalo até lá pelas estradas. Perto dele (a pé), escove e dê maçã, cenoura, cevada ou trigo: o vínculo sobe e ele cansa menos, ouve de mais longe e se assusta menos.</div>';
  d.innerHTML = h; document.body.appendChild(d); d.querySelector('.gp-x').onclick = () => d.remove();
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'cv', a: b.dataset.a, id: b.dataset.id, pel: b.dataset.pel }); }); }
/* desenho: um esqueleto por pelagem, posado e fotografado pelo cenário 3D (com cache) */
const CV_RIG = {};
function cavSemRider(R) { for (const k in (typeof CV_RIDER !== 'undefined' ? CV_RIDER : {})) { const o = CV_RIDER[k].R.root; if (o.parent) o.parent.remove(o); } if (R._arreio) { for (const o of R._arreio) if (o.parent) o.parent.remove(o); R._arreio = null; } }
function cavRig(pel) { let R = CV_RIG[pel]; if (!R) { R = CV_RIG[pel] = buildHorse(String(pel).split('~')[0]); if (typeof c26Gear === 'function') c26Gear(R, pel); R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); } return R; }
const CV_FR = { parado: 16, passo: 8, trote: 8, galope: 8, disparada: 8 };
function cavSprite(pel, anim, fr, dir) { if (typeof scen3 !== 'function' || typeof buildHorse !== 'function') return null; return scen3('cv|' + pel + '|' + anim + '|' + fr + '|' + dir, () => { const R = cavRig(pel), A = CAV.andaduras[anim], g = new THREE.Group(); cavSemRider(R);
  const t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavPose(R, anim, t); g.add(R.root); const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy); return g; }); }
const CV_QFR = 20;   /* quadros da queda (0 a 1,9 s) */
function cavQuedaSprite(pel, perna, fr, dir) { return scen3('cvq|' + pel + '|' + perna + '|' + fr + '|' + dir, () => { const R = cavRig(pel), g = new THREE.Group(); cavSemRider(R); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavPose(R, 'galope', 0.3); cavQueda(R, 1.9 * fr / (CV_QFR - 1), { perna, vel: 5.4 }); g.add(R.root); const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy); return g; }); }
function cavQuedaSpr(c, now, dir) { const t = (now - (c.stT || now)) / 1000; let fr; if (c.st === 1) fr = Math.min(CV_QFR - 1, Math.floor(t / 1.9 * (CV_QFR - 1))); else if (c.st === 3) fr = Math.max(0, Math.floor((1 - t / 1.2) * 13)); else fr = CV_QFR - 1;
  return cavQuedaSprite(c.pel, c.perna | 0, fr, dir) || cavQuedaSprite(c.pel, c.perna | 0, CV_QFR - 1, dir) || cavSprite(c.pel, 'parado', 0, dir); }
/* arqueiro montado puxando a corda: o quanto puxou (3 degraus) e para onde mira (eu: o cursor ou o alvo; os outros: o rumo que o servidor manda) */
function cavTiro(e, meu, x, y, dir, now) { if (!e || e.cls !== 'archer' || typeof bowPose !== 'function') return null; const bp = bowPose(e, now); if (!bp) return null; let fd = dir;
  if (meu) { const w = (typeof barAlvo === 'function' && barAlvo()) || G.mouseW; if (w && Math.hypot(w.x - x, w.y - y) > 0.3) fd = dirFromVec(w.x - x, w.y - y, dir); } else if (e.srvDir != null) fd = e.srvDir;
  return { f: bp.f >= 9 ? 2 : bp.f >= 4 ? 1 : 0, fd: fd & 7 }; }
function cavItems(items, ox, oy) { if (!G.me || typeof iso !== 'function') return; const now = performance.now();
  const atrel = typeof c26Cavs === 'function' ? c26Cavs() : [], puxaId = G.hdPuxa && G.hdPuxa.id, guiaId = puxaId ? atrel.find(q => G.cvs[q] && G.cvs[q].rider === puxaId) : null;
  const parada = !puxaId && typeof carParada === 'function' && carParada(items, ox, oy);
  for (const id in G.cvs) { const c = G.cvs[id]; if ((parada || (guiaId && id !== guiaId)) && atrel.includes(id) && !c.rider && !c.st) continue;   /* v1.276: o segundo cavalo da parelha sai na cena da carroça */ const meu = c.rider === G.myId, e = c.rider ? (meu ? G.me : G.players && G.players[c.rider]) : null; let x, y, dir, n;
    if (e) { x = e.rx ?? e.x; y = e.ry ?? e.y; dir = meu && G.cav.vDir ? dirFromVec(G.cav.vDir[0], G.cav.vDir[1], c.dir) : c.dir; /* v1.321: o rumo é o do caminho, não o do olhar (o mouse girava o cavalo) */ n = meu ? (G.me.walking ? cavNivelReal() : 0) : c.n; }
    else { const k = Math.min(1, (now - c.t) / CAVJ.envio); x = c.x0 + (c.x1 - c.x0) * k; y = c.y0 + (c.y1 - c.y0) * k; dir = c.dir; n = c.n; }
    if (c.st) { const s2 = cavQuedaSpr(c, now, dir & 7); if (s2) { const p2 = iso(x, y); items.push({ d: x + y - 0.03, k: 0, o: typeof O !== 'undefined' ? O.HDPROTO : 0, x: Math.round(x), y: Math.round(y), sx: p2.sx + ox, sy: p2.sy + oy, spr: s2 }); } continue; }
    const anim = CAVJ.anim[n | 0], A = CAV.andaduras[anim], fr = anim === 'parado' ? Math.floor(now / 500) % CV_FR.parado : Math.floor(now / 1000 * (A.hz || 1) * CV_FR[anim]) % CV_FR[anim];
    if (c.emp && now - c.emp < CVV.empinaMs && !(G.hdPuxa && G.hdPuxa.id === c.rider)) { const fr2 = Math.min(CV_EFR - 1, Math.floor((now - c.emp) / CVV.empinaMs * CV_EFR)), rd = e && !e.downed && !e.fling ? e : null; const s3 = cavEmpinaSprite(c.pel, rd, fr2, dir & 7); if (s3) { c._comRider = !!rd; const p3 = iso(x, y); items.push({ d: x + y - 0.03, k: 0, o: typeof O !== 'undefined' ? O.HDPROTO : 0, x: Math.round(x), y: Math.round(y), sx: p3.sx + ox, sy: p3.sy + oy, spr: s3 }); continue; } }
    let s = null; c._comRider = false; const pas = cavPasEnt(c); if (e && !e.downed && !e.fling && G.hdPuxa && G.hdPuxa.id === c.rider) { const o2 = id === guiaId ? atrel.find(q => q !== id && G.cvs[q] && !G.cvs[q].rider && !G.cvs[q].st) : null, pel2 = o2 ? G.cvs[o2].pel : null; s = carDesenha(c.rider, e, c, anim, fr, pas, pel2); if (s) c._comRider = true; }
    if (!s && e && !e.downed && !e.fling) { const tiro = cavTiro(e, meu, x, y, dir & 7, now); s = (tiro && cavSpriteMontado(c.pel, e, anim, fr, dir & 7, pas, tiro)) || cavSpriteMontado(c.pel, e, anim, fr, dir & 7, pas) || cavSpriteMontado(c.pel, e, anim, 0, dir & 7, pas); if (s) c._comRider = true; }
    if (s) for (const [pe] of pas) pe._cvDraw = now;
    if (!s && !e && !(n | 0) && c.ges && typeof cuiDesenho === 'function') s = cuiDesenho(c, now, dir & 7);   /* v1.326: comendo na mão, pedindo carinho */
    if (!s) s = cavSprite(c.pel, anim, fr, dir & 7) || cavSprite(c.pel, anim, 0, dir & 7) || cavSprite(c.pel, 'parado', 0, dir & 7); if (!s) continue; const p = iso(x, y);
    items.push({ d: x + y - 0.03, k: 0, o: typeof O !== 'undefined' ? O.HDPROTO : 0, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s, inside: !!(typeof hdCasaBi === 'function' && G.me && !(G.me.fl || 0) && hdCasaBi(WORLD.bld[tileAt(x, y)]) && hdCasaBi(bldAt(G.me.rx, G.me.ry))) }); } }   /* v1.248: cavalo na baia aparece quando a casa da Herdade está aberta */
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'cavalo.desenho', function (next, items, ox, oy) { next(items, ox, oy); try { cavItems(items, ox, oy); } catch (e) { } }, 35900);
/* o cavaleiro sentado nas costas: a mesma pose de montar da guardiã, na altura do lombo */
if (typeof entRideLift === 'function' && typeof Nae !== 'undefined') Nae.gancho('entRideLift', 'cavalo.lombo', function (next, e) { const id = e === G.me ? G.cav.id : e.cavId; if (id) return CV_LOMBO; return next(e); }, 100);
const CV_LOMBO = 22;   /* altura do lombo na tela (o desenho sobe CV_LOMBO × 0,62) */
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'cavalo.progEvent', function (next, m, now) {
  if (m.t === 'cvs') { const pn = performance.now(), vivos = new Set(); for (const [id, pel0, x10, y10, dir, n, rider, nome, meu, st, tq, perna, manca, susto, vinc, pas, pasta, gear] of m.l) { const pel = pel0 + (gear ? '~' + gear : '');   /* lista 26: sela e alforje entram na chave do desenho */ const ex = G.cvs[id]; if (ex) { if ((st | 0) !== (ex.st | 0)) ex.stT = pn - (tq | 0); ex.st = st | 0; ex.perna = perna | 0; ex.manca = manca; } else { setTimeout(() => { const c3 = G.cvs[id]; if (c3) { c3.st = st | 0; c3.perna = perna | 0; c3.stT = pn - (tq | 0); } }, 0); } vivos.add(id); if (ex) { ex.susto = !!susto; ex.vinc = vinc | 0; ex.pas = pas || []; ex.pasta = !!pasta; } const c = G.cvs[id], x = x10 / 10, y = y10 / 10; if (c) { const k = Math.min(1, (pn - c.t) / CAVJ.envio); Object.assign(c, { x0: c.x0 + (c.x1 - c.x0) * k, y0: c.y0 + (c.y1 - c.y0) * k, x1: x, y1: y, t: pn, dir, n, rider: rider || null, pel, nome, meu: !!meu }); } else G.cvs[id] = { x0: x, y0: y, x1: x, y1: y, t: pn, dir, n, rider: rider || null, pel, nome, meu: !!meu, susto: !!susto, vinc: vinc | 0 };
      if (rider && G.players && G.players[rider]) G.players[rider].cavId = id; } for (const id in G.cvs) if (!vivos.has(id)) delete G.cvs[id]; for (const pid in G.players || {}) { const e = G.players[pid]; if (e.cavId && !(G.cvs[e.cavId] && G.cvs[e.cavId].rider === pid)) e.cavId = null; } return true; }
  if (m.t === 'cvhit') { if (typeof addBlood === 'function') for (let k = 0; k < 3; k++) addBlood(m.x + (Math.random() - 0.5) * 0.6, m.y + (Math.random() - 0.5) * 0.6, 0, 0.25, 30000); return true; }
  if (m.t === 'cvme') { const C = G.cav; const era = C.id; C.id = m.id; C.fol = m.fol; C.manca = m.manca || 4; if (C.manca < 4 && C.nivel > C.manca - 1) C.nivel = Math.max(0, C.manca - 1); C.exausto = m.exausto ? 1 : 0; if (!m.id) C.nivel = 0; if (C.exausto && C.nivel > 1) C.nivel = 1; if (G.me) G.me.cavId = m.id; cavHud(); return true; }
  if (m.t === 'cvmonta') { const e = m.pid === G.myId ? G.me : G.players && G.players[m.pid]; if (e) e.cavId = m.id; return true; }
  if (m.t === 'cvpainel') { cavPainel(m); for (const c of m.h) if (G.cvs[c.id]) G.cvs[c.id].meu = true; G.cavMeus = new Set(m.h.map(c => c.id)); return true; }
  if (m.t === 'cvassobio') { if (typeof showToast === 'function' && m.pid === G.myId) showToast('🎵 Fiiiu!'); return true; }
  if (m.t === 'cvempina') { const c = G.cvs[m.id]; if (c) c.emp = performance.now(); if (G.cav.id === m.id) G.cav.trava = performance.now() + CVV.empinaMs; return true; }
  if (m.t === 'cvcarona') { G.carona = m.on ? { host: m.h, l: m.l } : null; if (G.me) { G.me.walking = false; } return true; }
  if (m.t === 'cvderrapa') { if (G.cav.id !== m.id) cavPoeira(m.id); return true; }
  if (m.t === 'cvcuida') { const c = G.cvs[m.id]; if (c && typeof spawnPart === 'function' && typeof tileW === 'function') { const w = tileW(c.x1, c.y1, 1.6); for (let k = 0; k < 4; k++) spawnPart(m.k === 'escova' ? 'dust' : 'sparkle', w.x + (Math.random() - 0.5) * 8, w.y); } return true; }
  if (m.t === 'cvvinc') { if (typeof showToast === 'function') showToast(m.txt); return true; }
  return next(m, now); }, 35900);

// ============================================================
//  FERIMENTOS E QUEDAS (v1.233.0): o cavalo leva dano por parte (cabeça, pescoço, corpo e cada pata) de flecha, golpe e
//  monstro (montado, metade dos ataques ao cavaleiro acertam o cavalo). Flecha na pata a galope derruba (7 em 10; golpe,
//  4 em 10): a perna dobra, os joelhos vão ao chão e ele tomba de lado; o cavaleiro sai voando e se fere conforme a
//  velocidade. Caído, levanta em alguns segundos. Pata ferida manca (só trota; grave, só passo). Sem vida, agoniza:
//  30 s para um Tônico de Cavalo (F perto dele) ou morre de vez. O Estábulo cura (30 por ferida) e vende o tônico.
// ============================================================
const CVF = { vmax: 150, mult: { cabeca: 1.6, pescoco: 1.3, corpo: 1, FE: 0.7, FD: 0.7, TE: 0.7, TD: 0.7 }, quedaFlecha: 0.7, quedaGolpe: 0.4, montado: 0.45, caiMs: 1900, chaoMs: 5000, levantaMs: 1200, agoniaMs: 30000, mortoMs: 120000,
  cura: 30, tonico: 60, impacto: [0, 0, 4, 10, 18], voo: [0, 0, 1.5, 3, 4.5], regen: 0.5,
  nomes: { cabeca: 'na cabeça', pescoco: 'no pescoço', corpo: 'no corpo', FE: 'na pata dianteira esquerda', FD: 'na pata dianteira direita', TE: 'na pata traseira esquerda', TD: 'na pata traseira direita' } };
const CVF_PERNA = { FE: 0, FD: 1, TE: 2, TD: 3 };
/* v1.279: reanimar sem tônico — ajoelhado ao lado dele por 5 s (quem se mexe interrompe); levanta com 15% da vida */
CVF.agoniaMs = 60000; CVF.reanimaMs = 5000; CVF.reanimaVida = 0.15;
function cvReanima(p, T) { const r = S.cvR[T.id]; if (!r || r.st !== 'agonia' || p.cvRean) return; const x0 = p.x, y0 = p.y; p.cvRean = 1; r.q.t1 = Math.max(r.q.t1, now_() - CVF.agoniaMs + CVF.reanimaMs + 3000);   /* enquanto você cuida, ele não morre */
  near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: CVF.reanimaMs, tx: r.x, ty: r.y }); tell(p, '🐴 Você se ajoelha e cuida de ' + T.nome + '... (5 s; não se mexa. Com Tônico de Cavalo seria na hora.)');
  setTimeout(() => { p.cvRean = 0; const r2 = S.cvR[T.id]; if (!S.players[p.id] || p.downed || dist(p.x, p.y, x0, y0) > 0.8) { tell(p, 'Você parou de cuidar de ' + T.nome + '.'); return; } if (!r2 || r2.st !== 'agonia') return;
    T.vida = Math.max(1, Math.round(T.vmax * CVF.reanimaVida)); r2.st = 'levanta'; r2.q.t2 = now_(); r2.q.morrendo = false; estateSave(); tell(p, '🐴 ' + T.nome + ' se levanta, fraco (' + T.vida + ' de vida). Leve ao Estábulo para curar.'); }, CVF.reanimaMs); }
if (typeof LOOT !== 'undefined') LOOT.tonico_cav = { name: 'Tônico de Cavalo', price: CVF.tonico, icon: '🧪', color: '#c87a3a', kg: 0.3, desc: 'Do Estábulo. F perto de um cavalo caído que agoniza: ele se levanta.' };
function cvMigra(h) { if (h.vmax == null) { h.vmax = CVF.vmax; h.vida = CVF.vmax; } h.fer = h.fer || { FE: 0, FD: 0, TE: 0, TD: 0 }; }
const cvManca = h => { cvMigra(h); const v = Object.values(h.fer); return v.some(x => x >= 2) ? 1 : v.some(x => x >= 1) ? 2 : 4; };   /* nível máximo: 1 passo, 2 trote, 4 livre */
function cvVetor(dir) { const th = (dir | 0) * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
function cvFere(h, parte, dano, tipo, por) { cvMigra(h); const r = cvRt(h); if (r.st && r.st !== 'ok' && r.st !== 'levanta') { if (r.st === 'agonia' || r.st === 'chao') { h.vida = Math.max(0, h.vida - dano * 0.5); } return; }
  h.vida = Math.max(0, h.vida - Math.round(dano * (CVF.mult[parte] || 1))); const pata = parte in CVF_PERNA; if (pata) h.fer[parte] = Math.min(2, h.fer[parte] + (dano >= 16 || h.fer[parte] ? 1 : 1));
  near(r.x, r.y, { t: 'cvhit', id: h.id, parte, x: r.x, y: r.y });
  const dono = Object.values(S.players).find(q => estOwner(q) === h.dono); if (dono) tell(dono, '🐴 ' + h.nome + ' foi ferido ' + CVF.nomes[parte] + (pata && h.fer[parte] >= 2 ? ' (grave: só anda a passo)' : pata ? ' (vai mancar)' : '') + '.');
  if (h.vida <= 0) { cvCai(h, pata ? parte : 'TE', true); return; }
  if (pata && (r.n | 0) >= 3 && Math.random() < (tipo === 'flecha' ? CVF.quedaFlecha : CVF.quedaGolpe) * CVV.queda[cvNiv(h) - 1]) { cvCai(h, parte, false); estateSave(); return; }
  cvSusto(h, r, por ? por.x : r.x - 1, por ? por.y : r.y, 'ferido');
  estateSave(); }
function cvCai(h, parte, morrendo) { const r = cvRt(h), now = now_(), n = r.n | 0; r.st = 'cai'; r.q = { t0: now, perna: CVF_PERNA[parte] ?? 2, vel: CAVJ.vel[Math.max(2, n)], morrendo }; r.alvo = null;
  const q = r.rider && S.players[r.rider]; if (q) { cvDesmonta(q, '🐴 ' + h.nome + ' caiu e você foi ao chão!'); const [ux, uy] = cvVetor(r.dir), D = CVF.voo[n] || 1; if (D > 0 && typeof flingPlayer === 'function') flingPlayer(q, q.x - ux, q.y - uy, D); else if (typeof knockPlayer === 'function') knockPlayer(q, { x: q.x - ux, y: q.y - uy }, now);
    const imp = CVF.impacto[n] || 0; if (imp) setTimeout(() => { try { if (S.players[q.id] && !q.downed) damagePlayer(q, imp, null, 0); } catch (e) { } }, 500); }
  r.n = 0; estateSave(); }
function cvEstado(h, r, now) { if (!r.st || r.st === 'ok') return; const dt = now - (r.q ? r.q.t0 : now);
  if (r.st === 'cai' && dt >= CVF.caiMs) { r.st = r.q && r.q.morrendo ? 'agonia' : 'chao'; r.q.t1 = now; if (r.st === 'agonia') { const dono = Object.values(S.players).find(q => estOwner(q) === h.dono); if (dono) tell(dono, '🐴 ' + h.nome + ' está caído e agoniza: 1 minuto para reanimar (F perto dele: com Tônico de Cavalo, na hora; sem, 5 s ajoelhado) ou ele morre.'); } }
  else if (r.st === 'chao' && now - r.q.t1 >= CVF.chaoMs) { r.st = 'levanta'; r.q.t2 = now; }
  else if (r.st === 'levanta' && now - r.q.t2 >= CVF.levantaMs) { r.st = 'ok'; r.q = null; }
  else if (r.st === 'agonia' && now - r.q.t1 >= CVF.agoniaMs) { r.st = 'morto'; r.q.t3 = now; h.est = 'morto'; h.morreu = estDay(); const dono = Object.values(S.players).find(q => estOwner(q) === h.dono); if (dono) tell(dono, '🐴 ' + h.nome + ' morreu.'); if (typeof hNews === 'function' && (h.vinc || 0) >= 3) hNews(h.nomeDono + ' perdeu ' + h.nome + ', seu cavalo.'); estateSave(); } }
/* flechas: o cavalo como dois círculos (frente e trás); o cavaleiro fica mais alto, em cima do lombo */
function cvAlvos(A) { const L = cvRec(); if (!L || (A.fl || 0)) return []; const out = [];
  for (const h of Object.values(L.h)) { if (h.est !== 'solto' || A.cavId === h.id) continue; const r = cvRt(h); if (r.st === 'morto') continue; const [ux, uy] = cvVetor(r.dir), deitado = r.st && r.st !== 'ok' && r.st !== 'levanta';
    for (const s of [1, -1]) out.push({ q: { x: r.x + ux * 0.42 * s, y: r.y + uy * 0.42 * s, cv: h, frente: s > 0 }, k: 'cv', r: 0.4, H: deitado ? 0.8 : 2.7, base: 0 }); }
  return out; }
function cvMiraAlt(tx, ty, bd) { const L = cvRec(); if (!L) return 0; let best = 0; for (const h of Object.values(L.h)) { if (h.est !== 'solto') continue; const r = S.cvR[h.id]; if (!r || r.st === 'morto') continue; const d = dist(r.x, r.y, tx, ty); if (d < bd) { bd = d; best = r.st && r.st !== 'ok' ? 0.4 : 1.3; } } return best; }
function cvFlecha(A, shooter, T0, rel, lat) { const q = T0.q, h = q.cv; let parte;
  if (rel < 0.42) parte = q.frente ? (lat < 0 ? 'FE' : 'FD') : (lat < 0 ? 'TE' : 'TD'); else if (rel < 0.72 || !q.frente) parte = 'corpo'; else parte = rel > 0.88 ? 'cabeca' : 'pescoco';
  const dano = Math.round(10 + 16 * Math.max(0.3, Math.min(1, A.pow ?? 0.7))); cvFere(h, parte, dano, 'flecha', shooter); near(A.x, A.y, { t: 'arrowend', id: A.id }, VIEW_RADIUS + 10); }
if (typeof resolvePlayerStrike0 === 'function' && typeof Nae !== 'undefined') Nae.gancho('resolvePlayerStrike0', 'cavalo.golpe', function (next, p, A, now) { const r0 = next(p, A, now);
  try { const L = cvRec(); if (!L || (p.fl || 0)) return r0; const Hs = A.hit || (A.hit = new Set()), B = STRIKES[A.k] || {};
    for (const h of Object.values(L.h)) { if (h.est !== 'solto' || p.cav === h.id || Hs.has('cv' + h.id)) continue; const r = cvRt(h); if (r.st === 'morto' || !inArc(p.x, p.y, A.a, r.x, r.y, A.reach, A.arc, 0.65)) continue; Hs.add('cv' + h.id);
      const [ux, uy] = cvVetor(r.dir), frente = ((p.x - r.x) * ux + (p.y - r.y) * uy) > 0, lado = ((p.x - r.x) * -uy + (p.y - r.y) * ux) < 0, dano = (A.wpn === 'fist' ? rint(2, 5) : rint(8, 14)) + ((A.c || 0) >= HEAVY ? 8 : 0);
      const parte = B.zone === 'legs' ? (frente ? (lado ? 'FE' : 'FD') : (lado ? 'TE' : 'TD')) : B.zone === 'head' && frente ? 'cabeca' : 'corpo'; cvFere(h, parte, dano, 'golpe', p); } } catch (e) { console.warn('cavalo golpe', e); }
  return r0; }, 100);
/* monstro atacando o cavaleiro: quase metade dos golpes acerta o cavalo */
if (typeof damagePlayer === 'function' && typeof Nae !== 'undefined') Nae.gancho('damagePlayer', 'cavalo.monstro', function (next, p, raw, m, ...a) {
  try { if (p && p.cav && m && m.type && typeof MON !== 'undefined' && MON[m.type] && Math.random() < CVF.montado) { const h = cvRec().h[p.cav]; if (h) { const R = Math.random(), parte = R < 0.4 ? ['FE', 'FD', 'TE', 'TD'][Math.floor(R * 10)] : R < 0.85 ? 'corpo' : 'cabeca'; cvFere(h, parte, Math.round(raw), 'golpe', null); return; } } } catch (e) { }
  return next(p, raw, m, ...a); }, 35910);

/* ---- cavaleiro dentro da cena do cavalo (v1.233.0, depois do teste do dono): a perna do lado de lá fica atrás do corpo do
   cavalo e a pose segue a referência de equitação: linha orelha-ombro-quadril-calcanhar, quadril aberto (~110°), joelho
   ~115°, coxa e panturrilha encostadas no barril (sem joelho para fora), calcanhar embaixo do quadril, mãos baixas nas rédeas. */
const CV_RIDER = {};
const CVR = { coxa: 0.6, joelho: 0.72, abre: 0.4, gira: 0, pe: 0.2, tronco: 0.06, rédea: [0.55, 0.12, 1.05], sela: 0.215, selaZ: 0.04, giraTronco: 1.6, escX: 0.3, escRotY: Math.PI / 2, lancaPe: 3.0 };
/* o visual de quem monta é o mesmo do herói a pé (lista 19): skin, roupa casual (~c), sem capacete (~h), uniforme de trabalho,
   capa e a arma da vez — como em heroPoseFor/heroSprite3D */
function cavRiderVisual(e) { if (!e || typeof e !== 'object') return null; const stb = e.stb || 0; let skin = String(e.skin || 'iron'); const cas = (stb & 2097152) && typeof casOk === 'function' && casOk(e.cas) ? e.cas : 0;
  if (e.pcs) skin += '~p' + e.pcs;   /* inventário, etapa 3: as peças vestidas valem sobre a roupa casual e o capacete da skin */ else if (cas) skin += '~c' + cas; else if ((stb & 4194304) && typeof helmSkin === 'function' && helmSkin(e.cls, e.skin)) skin += '~h';
  if (e.hq && !((stb >> 7) & 7) && e.cls !== 'archer') skin += '~q' + e.hq;   /* a cor de qualidade da arma também a cavalo */
  if (e.escu && !e.shea && !((stb >> 7) & 7)) skin += '~e' + e.escu;   /* etapa 8: o escudo equipado também a cavalo (antes ia só o da classe) */
  const uni = (stb >> 7) & 7, cloak = typeof G !== 'undefined' && e === G.me && G.me.ck != null ? G.me.ck : e.ckx != null ? e.ckx : (stb >> 16) & 15, wk = typeof G !== 'undefined' && e === G.me ? e.wpn : (typeof WPN_CODE !== 'undefined' ? WPN_CODE[(stb >>> 26) & 15] : '') || ((stb & 64) ? 'halberd' : (stb & 33554432) ? 'dagger' : ''), wpn = wk && typeof WEAPONS !== 'undefined' && WEAPONS[wk] && wk !== (typeof WPN_DEF !== 'undefined' ? WPN_DEF[e.cls] : '') ? wk : '';
  const mv = typeof maoVazia === 'function' && (typeof G !== 'undefined' && e === G.me ? maoVazia(e) : !!(stb & 8192)); return { cls: e.cls, skin, color: e.color, uni, cloak, wpn: mv ? '' : wpn, mv }; }
function cavRiderRigNpc(e, lugar) { const vk = e.kind + '#' + e.id, lk = 'npc:' + vk + (lugar ? '#' + lugar : ''); let E = CV_RIDER[lk]; if (E) return E; if (typeof buildHumanoid !== 'function' || typeof NPC_LOOKS === 'undefined' || !NPC_LOOKS[e.kind]) return null;
  const L = typeof lookFor === 'function' ? lookFor('npc:' + vk, typeof npcLookOf === 'function' ? () => npcLookOf(e.kind, String(e.id)) : NPC_LOOKS[e.kind]) : NPC_LOOKS[e.kind](); const R = buildHumanoid(L, typeof NPC_SCALE !== 'undefined' && NPC_SCALE[e.kind] ? { scale: NPC_SCALE[e.kind] } : undefined);
  R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); R.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); R.LA.hp.getWorldPosition(hp); return (CV_RIDER[lk] = { R, lk, cls: (typeof NPC_CLS !== 'undefined' && NPC_CLS[e.kind]) || 'archer', hipY: hp.y }); }
function cavRiderRig(e, lugar) { if (e && e.isNpc) return cavRiderRigNpc(e, lugar); const V = cavRiderVisual(e); if (!V) return null; const { cls, skin, color, uni, cloak, wpn, mv } = V; const lk = cls + ':' + skin + ':' + color + (mv ? ':mv' : '') + (wpn && !uni ? ':w' + wpn : '') + (uni ? ':u' + uni : '') + (cloak && !uni ? ':k' + cloak : '') + (lugar ? '#' + lugar : ''); let E = CV_RIDER[lk]; if (E) return E;
  if (typeof buildHumanoid !== 'function' || typeof heroLook !== 'function') return null; const mk = () => { const L0 = skin === 'weaver' && typeof WEAVER_LOOK === 'function' ? WEAVER_LOOK() : heroLook(cls, skin, color); if (uni && typeof uniformLook === 'function') return uniformLook(L0, uni); if (wpn && WEAPONS[wpn]) { L0.weapon = WEAPONS[wpn].model || wpn; if (WEAPONS[wpn].two || cls !== 'knight') L0.shield = null; } if (cloak && typeof cloakLook === 'function') cloakLook(L0, cloak); if (mv) L0.weapon = null; return L0; };
  const L = typeof lookFor === 'function' ? lookFor(lk, mk) : mk();
  const R = buildHumanoid(L, skin === 'weaver' ? { scale: 1.12 } : undefined); try { if (skin === 'weaver') { if (typeof weaverExtras === 'function') weaverExtras(R); } else if (typeof epicHero === 'function') epicHero(R, L, 1, String(skin).split('~')[0]); } catch (er) { }
  R.root.traverse(o => { if (o.geometry) o.geometry.__keep = true; }); R.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); R.LA.hp.getWorldPosition(hp);
  return (CV_RIDER[lk] = { R, lk, cls, hipY: hp.y }); }
/* tiro (etapa 8): { f: 0..2 (corda puxada), tw: quanto o tiro gira em relação ao cavalo, em radianos } — o arqueiro puxa
   a corda e vira na sela: o tronco gira até ~90°, a cabeça completa o resto (no tiro para trás, o tiro parto) */
function cavRiderPose(E, anim, t, tiro) { const R = E.R, riste = !tiro && (anim === 'galope' || anim === 'disparada') && cavLancaDe(E), P0 = tiro ? { dir: 0, walk: -1, act: { k: 'bowdraw', f: [3, 7, 10][tiro.f | 0] } } : riste ? { dir: 0, walk: -1, act: { k: 'atk_stab', f: 4 } } : { dir: 0, walk: -1 }, Q = buildPose(E.cls, P0); if (R.shield && R.shield._cvEsc) { R.shield.visible = true; R.shield._cvEsc = 0; } applyPose(R, Q, P0, 0); const set = (o, x, y, z) => o.rotation.set(x, y, z, 'XZY');
  const sobe = anim === 'trote' ? Math.abs(Math.sin(t * Math.PI * 2 * 1.45)) * 0.06 : 0, lean = CVR.tronco + (anim === 'galope' ? 0.18 : anim === 'disparada' ? 0.38 : anim === 'trote' ? 0.08 : 0);
  if (tiro) { const tw = tiro.tw || 0, tr = Math.max(-CVR.giraTronco, Math.min(CVR.giraTronco, tw)), cab = Math.max(-1.1, Math.min(1.1, tw - tr)); set(R.spine, lean * 0.35, tr + (Q.tw || 0), 0); set(R.head, -lean * 0.3, cab - (Q.tw || 0) * 0.8, 0); }
  else { set(R.spine, lean, 0, 0); set(R.head, -lean * 0.6, 0, 0); }
  for (const [Lg, s] of [[R.LA, -1], [R.LB, 1]]) { set(Lg.hp, -CVR.coxa + sobe, s * CVR.gira, s * CVR.abre); Lg.kn.rotation.x = CVR.joelho - sobe * 0.5; Lg.ft.rotation.x = CVR.coxa - CVR.joelho + CVR.pe; }
  if (!tiro) { const [p0, ab, el] = CVR.rédea; if (!riste) { set(R.A.sh, -p0, 0, -ab); R.A.el.rotation.x = -el; if (R.weapon && !R.weapon.bow && cavLancaDe(E)) R.weapon.obj.rotation.x = (R.weapon.flip ? Math.PI : 0) - (CVR.lancaPe - (p0 + el)); } set(R.B.sh, -p0, 0, ab); R.B.el.rotation.x = -el; } return sobe; }   /* a passo e parado, a lança vai em pé */
/* lança de uma mão na mão do cavaleiro: no galope e na disparada ela vai em riste, presa debaixo do braço (a investida) */
function cavLancaDe(E) { if (E._lanca == null) { const w = /:w([^:#]+)/.exec(E.lk || ''); E._lanca = w && typeof ivcLanca === 'function' && ivcLanca(w[1]) ? 1 : 0; } return !!E._lanca; }
/* escudo grande (áspis, scutum, oval, pavês, torre…): a cavalo vai pendurado do lado esquerdo da sela, não no braço.
   "Grande" como na tabela dos escudos (ESC_DE); o pequeno e o médio continuam no braço. */
function cavEscGrande(E) { if (E._escG == null) { const m = /~e(\d+)/.exec(E.lk || ''); E._escG = 0; if (m && typeof ESC_IT !== 'undefined' && typeof ESC_DE !== 'undefined') for (const k in ESC_IT) if (String(ESC_IT[k].n) === m[1]) { E._escG = ESC_DE[k] === 'grande' ? 1 : 0; E._escK = k; break; } } return !!E._escG; }
function cavEscLado(R, E) { const sh = E.R.shield; if (!sh || !sh.visible || !cavEscGrande(E)) return; const k = CV_K / (R.esc || CAV.escala), c = sh.clone(true); c.visible = true; c.position.set(CVR.escX, CVR.sela - 0.2, CVR.selaZ - 0.25); c.rotation.set(0, CVR.escRotY, 0.12); c.scale.multiplyScalar(k); R.coluna.add(c); (R._arreio = R._arreio || []).push(c); sh.visible = false; sh._cvEsc = 1; }
const cavAngDir = d => { const th = d * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th); return Math.atan2(sy + sx / 2, sy - sx / 2); };
function cavSpriteMontado(pel, rider, anim, fr, dir, pas, tiro) { if (typeof scen3 !== 'function') return null; const E = cavRiderRig(rider); if (!E) return null; const P2 = (pas || []).slice(0, 1).map(([pe]) => cavRiderRig(pe, 'g')).filter(Boolean);
  const tw = tiro ? (() => { let a = cavAngDir(tiro.fd) - cavAngDir(dir); while (a > Math.PI) a -= Math.PI * 2; while (a <= -Math.PI) a += Math.PI * 2; return a; })() : 0;
  return scen3('cvm|' + pel + '|' + E.lk + '|' + anim + '|' + fr + '|' + dir + '|' + P2.map(q => q.lk).join(',') + (tiro ? '|b' + tiro.f + '.' + tiro.fd : ''), () => { const R = cavRig(pel), A = CAV.andaduras[anim], g = new THREE.Group(), t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1);
    R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavPose(R, anim, t); g.add(R.root);
    const sobe = cavRiderPose(E, anim, t, tiro ? { f: tiro.f, tw } : null); cavSemRider(R); cavRiderPoe(R, E, sobe); try { cavEscLado(R, E); } catch (er) { } for (const E2 of P2) { cavRiderPose(E2, anim, t); cavGarupaPose(E2); cavRiderPoe(R, E2, sobe); E2.R.root.position.z = CVR.selaZ - CVP.garupaZ; E2.R.root.position.y -= CVP.garupaY; }   /* quadril do cavaleiro na sela, no alto do barril */
    const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy);
    const out = new THREE.Group(); out.add(g); return out; }); }
/* com a imagem do cavaleiro montado pronta, o personagem não é desenhado por cima */
function cavMontadoPronto(e) { const id = e === G.me ? G.cav.id : e.cavId; if (!id) return false; const c = G.cvs[id]; return !!(c && c._comRider); }
if (typeof drawHeroEntity === 'function' && typeof Nae !== 'undefined') Nae.gancho('drawHeroEntity', 'cavalo.montado', function (next, ctx, e, sx, sy, now) { try { if (!e.isNpc && !e.downed && !e.fling && cavMontadoPronto(e)) { e._spr = null; e._sx = sx; e._sy = sy - 40; e._drawT = now; return; } } catch (er) { } return next(ctx, e, sx, sy, now); }, 35910);

// ============================================================
//  VÍNCULO (v1.234.0): cada cavalo tem um vínculo com o dono, do nível 1 (Desconfiado) ao 4 (Inseparável). Sobe montando
//  (1 ponto a cada 20 s andando), escovando (uma vez por dia, com a Escova do Estábulo), dando de comer (maçã, cenoura,
//  cevada ou trigo, até 3 por dia; devolve fôlego) e acalmando o cavalo assustado. Quanto maior, mais fôlego, assobio de
//  mais longe, menos susto (monstro perto ou ferida: empina, derruba o cavaleiro ou foge uns passos) e menos queda.
//  Nível 2: Espaço montado empina. Nível 3: Espaço a galope derrapa (para na hora). Nível 4: nunca se assusta.
// ============================================================
const CVV = { xp: [0, 100, 300, 700], nomes: ['Desconfiado', 'Acostumado', 'Companheiro', 'Inseparável'], fol: [100, 110, 120, 130], assobio: [70, 90, 120, 160],
  susto: [0.15, 0.07, 0.03, 0], sustoCd: 30000, medo: ['spider', 'boar', 'boarf', 'rat', 'toad', 'deer', 'bear', 'wolf'], medoR: 4.5, medoLobo: 8, derruba: [0.5, 0.35, 0.2, 0], queda: [1, 0.9, 0.8, 0.65], monta: 20, escova: { xp: 15, preco: 25 }, calma: 5, sustoMs: 6000, perto: 5, empinaMs: 1900,
  comer: { xp: 8, max: 3, fol: 25, itens: ['apple', 'cenoura', 'cevada', 'wheat'] },
  sobe: ['', '', 'mais fôlego, ouve o assobio de mais longe e empina com Espaço (montado)', 'derrapa com Espaço a galope e quase não se assusta', 'nunca se assusta e ouve o assobio de muito longe'] };
if (typeof LOOT !== 'undefined') LOOT.escova = { name: 'Escova de Cavalo', price: CVV.escova.preco, icon: '🧹', color: '#a8794a', kg: 0.2, desc: 'Do Estábulo. Perto do seu cavalo, escove uma vez por dia: o vínculo sobe. Não gasta.' };
const cvNivXp = v => { let n = 1; for (let i = 1; i < 4; i++) if ((v | 0) >= CVV.xp[i]) n = i + 1; return n; };
const cvNiv = h => cvNivXp(h.vinc);
const cvFolMax = h => Math.round((CVV.fol[cvNiv(h) - 1] + (h.livre === 2 ? 30 : h.livre ? 15 : 0)) * (typeof cvFolRaca === 'function' ? cvFolRaca(h) : 1)) + (typeof c26SelaFol === 'function' ? c26SelaFol(h) : 0);   /* etapa 8: a raça muda o fôlego */
function cvDono(h) { return Object.values(S.players).find(q => estOwner(q) === h.dono); }
function cvVinc(h, xp, p) { const a = cvNiv(h); h.vinc = (h.vinc | 0) + xp; const b = cvNiv(h); p = p || cvDono(h); if (b > a && p) { const txt = '💛 ' + h.nome + ' agora é ' + CVV.nomes[b - 1] + ' (vínculo ' + b + '): ' + CVV.sobe[b] + '.'; tell(p, txt); Net.toOne(p.id, { t: 'cvvinc', txt }); estateSave(); } }
/* susto: monstro chegando perto ou ferida. Montado empina (e às vezes derruba); solto foge uns passos e não deixa montar até acalmar */
function cvSusto(h, r, sx, sy, porque) { const nv = cvNiv(h), ch = CVV.susto[nv - 1]; if (!ch || r.st && r.st !== 'ok' || Math.random() >= ch) return false; r.sustoCd = now_() + CVV.sustoCd;   /* lista 22: depois de um susto, 30 s de calma */
  const q = r.rider && S.players[r.rider], quem = porque === 'monstro' ? ' com o monstro' : ''; r.n = 0; r.alvo = null; if (q && cvPuxa(q)) { tell(q, '🐴 ' + h.nome + ' se assustou' + quem + ' e empacou nos varais: segure as rédeas!'); return true; } near(r.x, r.y, { t: 'cvempina', id: h.id });
  if (q) { if (Math.random() < CVV.derruba[nv - 1]) { cvDesmonta(q, '🐴 ' + h.nome + ' se assustou' + quem + ', empinou e te derrubou!'); q.knockUntil = now_() + 1400; const [ux, uy] = cvVetor(r.dir); if (typeof flingPlayer === 'function') flingPlayer(q, q.x - ux, q.y - uy, 1.2); }
    else { tell(q, '🐴 ' + h.nome + ' se assustou' + quem + ' e empinou: segure firme!'); return true; } }
  r.susto = now_() + CVV.sustoMs; r.calmo = false; const dx = r.x - sx, dy = r.y - sy, l = Math.hypot(dx, dy) || 1, fx = r.x + dx / l * 4, fy = r.y + dy / l * 4;
  r.foge = typeof canStandZ === 'function' && canStandZ(fx, fy, 0, 0.18, 0, -1) && WORLD.bld[tileAt(fx, fy)] < 0 ? { x: fx, y: fy } : null; return true; }
function cvViuMonstro(h, r, now) { if (now - (r.vT || 0) < 1000) return; r.vT = now; if (!S.monsters) return; const tn = now_();
  for (const id in S.monsters) { const o = S.monsters[id]; if (!o || o.hp <= 0 || !CVV.medo.includes(o.type) || dist(o.x, o.y, r.x, r.y) > (o.type === 'wolf' ? CVV.medoLobo : CVV.medoR) || (o.type === 'bear' && (o.aggro || o.gp)) /* v1.419: urso já em briga não se assusta com o cavalo (a patada derruba da sela); o manso continua fugindo dele */) continue; if (o.type === 'wolf') { o.dragUntil = 0; o.taunt = null; } o.flee = { x: r.x, y: r.y, until: tn + 3500 }; o.aggro = null; o.atk = null; }   /* lista 22: aranha, javali e os bichos pequenos fogem do cavalo (e não o assustam) */
  if (r.susto || (r.st && r.st !== 'ok') || tn < (r.sustoCd || 0)) return; let m = null, bd = CVV.perto;
  for (const id in S.monsters) { const o = S.monsters[id]; if (!o || o.hp <= 0 || CVV.medo.includes(o.type)) continue; const d = dist(o.x, o.y, r.x, r.y); if (d < bd) { bd = d; m = o; } }
  if (!m) { r.viu = null; return; } if (r.viu === m.id) return; r.viu = m.id; cvSusto(h, r, m.x, m.y, 'monstro'); }
function cvMsgVinc(p, m, a, st) {
  if (a === 'comprarescova') { if (!st || dist(p.x, p.y, st.x, st.y) > 5) return; if (p.inv.escova) { tell(p, 'Você já tem uma escova.'); return; } if ((p.gold || 0) < CVV.escova.preco) { tell(p, 'A escova custa ' + CVV.escova.preco + '.'); return; } if (Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; } p.gold -= CVV.escova.preco; p.inv.escova = 1; sendStat(p); cvPainel(p); return; }
  const L0 = cvRec(), hi = m && m.id && L0 && L0.h[m.id], h = (hi && hi.dono === estOwner(p) && hi.est === 'solto' ? hi : null) || cvSolto(p); if (!h) return; const r = cvRt(h), dia = estDay();   /* v1.276: o painel de cuidar diz qual cavalo (com dois atrelados, nenhum é o "solto") */
  if (a === 'empinar' || a === 'derrapa') { if (p.cav !== h.id) return; const nv = cvNiv(h);
    if (a === 'empinar') { if (cvPuxa(p)) { tell(p, 'Atrelado à carroça, ' + h.nome + ' não empina.'); return; } if (nv < 2) { tell(p, 'Empinar: vínculo nível 2 (' + CVV.nomes[1] + ').'); return; } if (now_() - (r.empT || 0) < 2500) return; r.empT = now_(); r.n = 0; near(r.x, r.y, { t: 'cvempina', id: h.id }); return; }
    if (nv < 3) { tell(p, 'Derrapar: vínculo nível 3 (' + CVV.nomes[2] + ').'); return; } r.n = 0; near(r.x, r.y, { t: 'cvderrapa', id: h.id }); return; }
  if (a === 'pastar') { if (p.cav) return; if (h.pasta) { h.pasta = 0; estateSave(); tell(p, '🐴 ' + h.nome + ' para de pastar e fica esperando você.'); return; } if (typeof hdDentro !== 'function' || !hdDentro(r.x, r.y)) { tell(p, 'Leve ' + h.nome + ' para dentro da cerca da Herdade para soltá-lo no pasto.'); return; } if (dist(p.x, p.y, r.x, r.y) > 3) { tell(p, 'Chegue mais perto de ' + h.nome + '.'); return; } h.pasta = 1; r.alvo = null; estateSave(); tell(p, '🌿 ' + h.nome + ' está solto no pasto da Herdade: anda, pasta e descansa. O assobio (U) chama de volta.'); return; }
  if (a !== 'escovar' && a !== 'alimentar' && a !== 'acalmar') return;
  if (p.cav) { tell(p, 'Desça do cavalo para cuidar dele.'); return; } if (r.st && r.st !== 'ok') return; if (dist(p.x, p.y, r.x, r.y) > 2.6) { tell(p, 'Chegue mais perto de ' + h.nome + '.'); return; }
  if (a === 'acalmar') { if (!r.susto) return; r.susto = 0; r.foge = null; tell(p, '🐴 Você afaga o pescoço de ' + h.nome + ' e fala baixinho: ele se acalma.'); if (!r.calmo) { r.calmo = true; cvVinc(h, CVV.calma, p); } estateSave(); return; }
  if (r.susto) { tell(p, h.nome + ' está assustado: acalme primeiro (F).'); return; }
  if (a === 'escovar') { if (!p.inv.escova) { tell(p, 'Precisa de uma Escova de Cavalo (Estábulo, ' + CVV.escova.preco + ').'); return; } if (h.esc === dia) { tell(p, h.nome + ' já foi escovado hoje.'); return; }
    h.esc = dia; cvVinc(h, CVV.escova.xp, p); near(r.x, r.y, { t: 'cvcuida', id: h.id, k: 'escova' }); tell(p, '🧹 Você escova ' + h.nome + ' com calma. Ele encosta o focinho no seu ombro. (vínculo +' + CVV.escova.xp + ')'); estateSave(); return; }
  const it = CVV.comer.itens.find(k => p.inv[k] > 0); if (!it) { tell(p, h.nome + ' come maçã, cenoura, cevada ou trigo.'); return; }
  if (!h.com || h.com.d !== dia) h.com = { d: dia, n: 0 }; if (h.com.n >= CVV.comer.max) { tell(p, h.nome + ' já comeu o bastante hoje.'); return; }
  h.com.n++; p.inv[it]--; if (!p.inv[it]) delete p.inv[it]; h.fol = Math.min(cvFolMax(h), h.fol + CVV.comer.fol); cvVinc(h, CVV.comer.xp, p); sendStat(p); near(r.x, r.y, { t: 'cvcuida', id: h.id, k: 'come' });
  const nome = (typeof ITEMS !== 'undefined' && ITEMS[it] ? ITEMS[it].name : LOOT[it] ? LOOT[it].name : it).toLowerCase(); tell(p, '🐴 ' + h.nome + ' come ' + nome + ' da sua mão. (vínculo +' + CVV.comer.xp + ', fôlego +' + CVV.comer.fol + ')'); estateSave(); }

/* ---- cliente: empinar com o cavaleiro na cena, poeira da derrapada, dicas e os botões de cuidar ---- */
const CV_EFR = 20;
function cavEmpinaSprite(pel, rider, fr, dir) { if (typeof scen3 !== 'function' || typeof cavEmpina !== 'function') return null; const E = rider ? cavRiderRig(rider) : null; if (rider && !E) return null;
  return scen3('cve|' + pel + '|' + (E ? E.lk : '-') + '|' + fr + '|' + dir, () => { const R = cavRig(pel), g = new THREE.Group(); cavSemRider(R); R.root.rotation.set(0, 0, 0); R.root.position.set(0, 0, 0); cavEmpina(R, CVV.empinaMs / 1000 * fr / (CV_EFR - 1)); g.add(R.root);
    if (E) { const sobe = cavRiderPose(E, 'parado', 0); cavRiderPoe(R, E, sobe); if (E.R.spine) E.R.spine.rotation.x += 0.35; }
    const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy); const out = new THREE.Group(); out.add(g); return out; }); }
function cavPoeira(id) { const c = G.cvs[id]; if (!c || typeof spawnPart !== 'function' || typeof tileW !== 'function') return; const e = c.rider === G.myId ? G.me : c.rider && G.players ? G.players[c.rider] : null, x = e ? (e.rx ?? e.x) : c.x1, y = e ? (e.ry ?? e.y) : c.y1;
  for (let k = 0; k < 10; k++) { const w = tileW(x + (Math.random() - 0.5) * 1.4, y + (Math.random() - 0.5) * 1.4, 0); spawnPart('dust', w.x, w.y); } }
function cavMeuVinc() { const c = G.cav.id && G.cvs[G.cav.id]; return cvNivXp(c ? c.vinc : 0); }
function cavDicaEspaco() { const n = cavMeuVinc(); return n >= 3 ? ' · Espaço empina (a galope, derrapa)' : n >= 2 ? ' · Espaço empina' : ''; }
function cavEspaco() { const C = G.cav; if (!C.id || !G.me || G.me.downed) return false; const n = cavMeuVinc(), nv = G.me.walking ? cavNivelAgora() + 1 : 0, aviso = t => { if (typeof showToast === 'function') showToast(t); };
  if (nv >= 3) { if (n < 3) { aviso('Derrapar: vínculo nível 3 (' + CVV.nomes[2] + ').'); return true; } C.nivel = 0; C.vAt = 0; C.auto = null; C.trava = performance.now() + 600; cavPoeira(C.id); Net.send({ t: 'cv', a: 'derrapa' }); return true; }
  if (n < 2) { aviso('Empinar: vínculo nível 2 (' + CVV.nomes[1] + ').'); return true; } Net.send({ t: 'cv', a: 'empinar' }); return true; }
function cavCuida() { if (typeof document === 'undefined') return; let d = document.getElementById('cvcuida'); const me = G.me, c = me && !G.cav.id && !me.downed && !(me.fl || 0) ? cavPerto() : null;
  if (!c || !c.meu || c.st) { if (d) d.remove(); return; } const nv = cvNivXp(c.vinc), k = c.nome + '|' + c.vinc + '|' + (c.susto ? 1 : 0) + '|' + (c.pasta ? 1 : 0) + '|' + (typeof hdDentro === 'function' && hdDentro(c.x1, c.y1) ? 1 : 0); if (d && d._k === k) return;
  if (!d) { d = document.createElement('div'); d.id = 'cvcuida'; d.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:rgba(20,16,12,.78);color:#efe6d6;padding:7px 12px;border-radius:8px;font:600 13px Alegreya Sans,sans-serif;z-index:30;text-align:center;min-width:220px'; document.body.appendChild(d); d.onclick = ev => { const b = ev.target.closest('[data-a]'); if (b) Net.send({ t: 'cv', a: b.dataset.a, id: d._id }); }; }
  d._k = k; d._id = c._id; const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])), pct = nv >= 4 ? 100 : Math.round(((c.vinc | 0) - CVV.xp[nv - 1]) / (CVV.xp[nv] - CVV.xp[nv - 1]) * 100);
  d.innerHTML = '🐴 <b>' + esc(c.nome) + '</b> · 💛 ' + CVV.nomes[nv - 1] + '<div style="height:5px;background:#3a3026;border-radius:3px;margin:4px 0"><div style="height:5px;width:' + pct + '%;background:#e8b84a;border-radius:3px"></div></div>' +
    (c.susto ? '<span style="color:#fc8">assustado · F acalma</span>' : '<button class="gp-btn sm" data-a="escovar">🧹 Escovar</button> <button class="gp-btn sm" data-a="alimentar">🍎 Alimentar</button>' + (c.pasta ? ' <button class="gp-btn sm" data-a="pastar">🐴 Chamar do pasto</button>' : typeof hdDentro === 'function' && hdDentro(c.x1, c.y1) ? ' <button class="gp-btn sm" data-a="pastar">🌿 Soltar no pasto</button>' : '') + '<div style="font-size:11px;opacity:.75;margin-top:3px">T: roda → Montar</div>'); }
if (typeof G !== 'undefined' && typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { try { cavCuida(); } catch (e) { } }, 250);

// ============================================================
//  CARROÇA PUXADA (v1.235.0): quem puxa a carroça da Herdade e monta o próprio cavalo atrela a carroça nele: varais até o
//  peito, a carroça vem atrás como reboque. Com a carroça o cavalo vai até o galope (sem disparada) e gasta 1,6× o fôlego;
//  a pé, puxar é lento (60% do passo). Montado, na cidade, F perto de quem compra vende a carga sem descer.
// ============================================================
const CVC = { max: 3, fol: 1.6, pe: 0.6 };
/* lista 31: quem conduz ou puxa a carroça, ou vai de carona, não ataca (o clique batia nos próprios seguranças e na doméstica) */
function cvConduz(q) { return !!q && (cvPuxa(q) || !!(S.cvCar && S.cvCar[q.id])); }
function cvConduzEu() { return !!(G.carona || (G.hdPuxa && G.hdPuxa.id === G.myId)); }
function cvPuxa(q) { try { return !!(q && typeof hd6Rec === 'function' && typeof hdRec === 'function' && hdRec() && hd6Rec().puxa === estOwner(q)); } catch (e) { return false; } }
function cavPuxaEu() { return !!(typeof G !== 'undefined' && G.hdPuxa && G.hdPuxa.id === G.myId); }

/* ---- escala (v1.235.1): o herói é modelado em metros (U = 25 unidades de arte por metro) e a cena do cavalo em casas
   (A3 = 45,25 por casa, ~1,81 m). O cavaleiro entra na cena convertido, do mesmo tamanho do herói andando a pé. ---- */
const CV_K = (typeof U !== 'undefined' && typeof A3 !== 'undefined') ? U / A3 : 0.5525;
function cavRiderPoe(R, E, sobe) { const es = R.esc || CAV.escala, k = CV_K / es; R.coluna.add(E.R.root); E.R.root.scale.setScalar(k); E.R.root.rotation.set(0, 0, 0); E.R.root.position.set(0, CVR.sela + sobe * 0.6 * k - E.hipY * k, CVR.selaZ); }
/* ---- carroça atrelada (v1.235.1, depois do teste do dono): numa carroça de varais de duas rodas a carroça anda presa ao
   cavalo (os varais ficam nas alças da sela de tiro), e quem conduz vai sentado no banco, com as rédeas — não na sela.
   Cavalo, arreio (sela de tiro, cilha e peitoral), carroça, cocheiro e rédeas saem numa cena só, com a sobreposição certa. ---- */
const CVB = { couro: '#3a2414', fivela: '#c8a050', cocheiro: { coxa: 1.45, joelho: 1.5, ombro: 0.75, cotovelo: 0.7, tronco: 0.12 } };
function cavArreio(R) { const M = new THREE.MeshStandardMaterial({ color: CVB.couro, roughness: 0.75 }), Mf = new THREE.MeshStandardMaterial({ color: CVB.fivela, roughness: 0.4, metalness: 0.6 }), A = new THREE.Group(), P = new THREE.Group();
  const caixa = (g, m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  caixa(A, M, 0.26, 0.03, 0.16, 0, 0.17, 0.12); for (const x of [-0.25, 0.25]) { caixa(A, M, 0.03, 0.2, 0.05, x * 0.92, 0.08, 0.12); caixa(A, Mf, 0.05, 0.06, 0.07, x, -0.01, 0.12); }   /* sela de tiro e as alças dos varais */
  const cilha = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 6, 20), M); cilha.position.set(0, -0.0, 0.12); cilha.scale.set(0.85, 1.05, 1); A.add(cilha);   /* cilha em volta do barril */
  const peito = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.035, 6, 18), M); peito.rotation.x = Math.PI / 2; peito.position.set(0, 0.04, 0); P.add(peito);   /* peitoral / coelheira na base do pescoço */
  R.coluna.add(A); R.pesc1.add(P); R._arreio = [A, P]; }
function cavCocheiroPose(E) { const R = E.R, Q = buildPose(E.cls, { dir: 0, walk: -1 }); applyPose(R, Q, { dir: 0, walk: -1 }, 0); const set = (o, x, y, z) => o.rotation.set(x, y, z, 'XZY'), C = CVB.cocheiro;
  set(R.spine, C.tronco, 0, 0); set(R.head, -C.tronco * 0.5, 0, 0); for (const [Lg, s] of [[R.LA, -1], [R.LB, 1]]) { set(Lg.hp, -C.coxa, 0, s * 0.1); Lg.kn.rotation.x = C.joelho; Lg.ft.rotation.x = 0; }
  set(R.A.sh, -C.ombro, 0, -0.15); R.A.el.rotation.x = -C.cotovelo; set(R.B.sh, -C.ombro, 0, 0.15); R.B.el.rotation.x = -C.cotovelo; }
function cavRedea(g, a, b) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), o = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, L, 4), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.8 }));
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); }
function cavSpriteCarro(pel, rider, anim, fr, dir, cheia, pas, pel2) { if (typeof scen3 !== 'function' || typeof mHd6Carroca !== 'function') return null; const E = cavRiderRig(rider); if (!E) return null; const PS = (pas || []).slice(0, 3).map(([pe, l]) => [cavRiderRig(pe, 'c' + l), l]).filter(q => q[0]);
  const sl = (G.hdPuxa && G.hdPuxa.s) || 0; return scen3('cvc|' + pel + '|' + E.lk + '|' + anim + '|' + fr + '|' + dir + '|' + cheia + '|' + sl + '|' + PS.map(q => q[0].lk + '@' + q[1]).join(',') + '|' + (pel2 || ''), () => { const R = cavRig(pel), A = CAV.andaduras[anim], g = new THREE.Group(), t = anim === 'parado' ? fr * 0.5 : (fr / CV_FR[anim]) / (A.hz || 1), Q = HD6C.boleia;
    let h2 = null; if (pel2) { const R2 = cavRig(pel2); cavSemRider(R2); R2.root.rotation.set(0, 0, 0); R2.root.position.set(0, 0, 0); cavPose(R2, anim, anim === 'parado' ? t + 0.4 : t + 0.5 / (A.hz || 1)); cavArreio(R2); R2.root.updateMatrixWorld(true); h2 = R2.root.clone(true); cavSemRider(R2); h2.position.x = CVP.parelha; g.add(h2); }   /* v1.276: a parelha vai na mesma cena, lado a lado, com o passo desencontrado */
    cavSemRider(R); R.root.rotation.set(0, 0, 0); R.root.position.set(pel2 ? -CVP.parelha : 0, 0, 0); cavPose(R, anim, t); g.add(R.root); cavArreio(R);
    const cg = mHd6Carroca((pel2 ? 4000 : 2000) + (cheia ? 1 : 0) + sl * 1e5); if (cg.userData.rodas && anim !== 'parado') { const FR = CV_FR[anim] || 8, voltas = Math.max(1, Math.min((CAVJ.anim.indexOf(anim) || 1), Math.floor(FR / 2) - 1)); for (const rg of cg.userData.rodas) rg.rotation.z = -(fr / FR) * voltas * Math.PI / 4; }   /* rodas: 8 raios, um passo de raio (ou mais) por ciclo, sem emenda */ cg.rotation.y = -Math.PI / 2; cg.position.z = Q.z; g.add(cg);
    cavCocheiroPose(E); const k = CV_K; E.R.root.scale.setScalar(k); E.R.root.rotation.set(0, 0, 0); E.R.root.position.set(PS.length ? CVP.banco : 0, (Q.banco + 0.05) * HD6C.escala - E.hipY * k, Q.z + 0.26 * HD6C.escala); g.add(E.R.root);
    for (const [E2, l] of PS) { cavCocheiroPose(E2); if (l >= 1) { cavSentadoCaixa(E2); } E2.R.root.scale.setScalar(k); E2.R.root.rotation.set(0, l >= 1 ? Math.PI : 0, 0); const s = CVP.lugar[l] || CVP.lugar[0]; E2.R.root.position.set(s[0], s[1] * HD6C.escala - E2.hipY * k, Q.z + s[2] * HD6C.escala); g.add(E2.R.root); }
    g.updateMatrixWorld(true); const boca = new THREE.Vector3(); R.cab.getWorldPosition(boca); boca.z += 0.12; boca.y -= 0.08;
    for (const H of [E.R.A.hand, E.R.B.hand]) if (H) { const m = new THREE.Vector3(); H.getWorldPosition(m); if (pel2) cavRedea(g, m, boca.clone().setX(m.x > 0 ? CVP.parelha : -CVP.parelha)); else cavRedea(g, m, boca.clone().setX(boca.x + (m.x > 0 ? 0.05 : -0.05))); }
    const th = dir * Math.PI / 4, sx = Math.sin(th), sy = Math.cos(th), dx = sy + sx / 2, dy = sy - sx / 2; g.rotation.y = Math.atan2(dx, dy); const out = new THREE.Group(); out.add(g); return out; }); }

// ============================================================
//  ANDAR COMO CAVALO (v1.237.0, lista 19): a velocidade sobe e desce aos poucos (aceleração e freada), as curvas viram com
//  raio (mais aberto quanto mais rápido) e, soltando as teclas, o cavalo segue desacelerando até parar — com a carroça,
//  tudo mais pesado. Automático: com um destino marcado no mapa (M, clique), U montado segue sozinho até lá, preferindo
//  as estradas; e numa estrada, soltando as rédeas já andando, ele segue a estrada até perder o caminho. Qualquer
//  direção retoma o controle.
// ============================================================
const CVA = { acc: 2.4, freio: 3.2, accC: 1.3, freioC: 1.8, giro: [4.5, 4.5, 3.4, 2.4, 1.7], solta: 1.2, estrada: [5, 6, 7], custo: { 5: 1, 6: 1, 7: 1, 2: 2.6, 1: 2.6, 12: 2, 4: 3, 9: 3, 3: 4.5, 8: 6, 10: 7 }, nos: 160000, chega: 1.6 };
function cavEstradaEm(x, y) { if (typeof WORLD === 'undefined' || !inBounds(Math.round(x), Math.round(y))) return false; const t = tileAt(x, y); return typeof estradaTile === 'function' ? estradaTile(t) : CVA.estrada.includes(WORLD.ground[t]) && WORLD.bld[t] < 0; }   /* v1.277: a regra do que é estrada mora em js/estradas.js */
function cavLivre(x, y) { if (typeof WORLD === 'undefined' || !inBounds(Math.round(x), Math.round(y))) return false; const t = tileAt(x, y); if (WORLD.bld[t] >= 0 && !(typeof hdBaiaBi === 'function' && hdBaiaBi(WORLD.bld[t]))) return false; const g = WORLD.ground[t]; if (g === T.WATER || g === T.CLIFF) return false; return !(typeof BLOCKING !== 'undefined' && BLOCKING.has(WORLD.obj[t])); }
/* rota até o destino: A* nas casas, estrada custa menos; devolve pontos a cada casa */
function cavRota(sx, sy, tx, ty) { sx = Math.round(sx); sy = Math.round(sy); tx = Math.round(tx); ty = Math.round(ty); if (!inBounds(tx, ty)) return null;
  const W = MAP_W, ini = sy * W + sx, fim = ty * W + tx, g = new Map([[ini, 0]]), pai = new Map([[ini, -1]]), H = [[Math.hypot(tx - sx, ty - sy), ini]];
  const push = (f, i) => { H.push([f, i]); let k = H.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p; } };
  const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return top; };
  let n = 0, achou = false, melhor = ini, bd = 1e9; const viz = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  while (H.length && n++ < CVA.nos) { const [, i] = pop(); if (i === fim) { achou = true; break; } const x = i % W, y = (i / W) | 0, gi = g.get(i), dd = Math.hypot(tx - x, ty - y); if (dd < bd) { bd = dd; melhor = i; }
    for (const [dx, dy, c] of viz) { const nx = x + dx, ny = y + dy; if (!inBounds(nx, ny)) continue; const j = ny * W + nx; if (j !== fim && !cavLivre(nx, ny)) continue; if (dx && dy && (!cavLivre(x + dx, y) || !cavLivre(x, y + dy))) continue;
      const ng = gi + c * (CVA.custo[WORLD.ground[j]] || 3); if (ng < (g.get(j) ?? 1e18)) { g.set(j, ng); pai.set(j, i); push(ng + Math.hypot(tx - nx, ty - ny), j); } } }
  let i = achou ? fim : melhor; if (i === ini) return null; const L = []; while (i !== -1 && i !== undefined) { L.push([i % W, (i / W) | 0]); i = pai.get(i); }   /* lista 25: o centro da casa é o número inteiro (com +0,5 o cavalo mirava nos cantos e esbarrava) */ L.reverse();
  const P = [L[0]]; for (let k = 1; k < L.length; k++) if (k % 2 === 0 || k === L.length - 1) P.push(L[k]); return { pts: P, achou }; }
/* direção do automático */
function cavAutoDir(me, C) { const A = C.auto;
  if (A.k === 'destino') { const P = A.pts; while (P.length && Math.hypot(P[0][0] - me.x, P[0][1] - me.y) < 0.7) P.shift(); if (!P.length) { C.auto = null; if (typeof showToast === 'function' && !(A.clique && A.achou)) showToast(A.achou ? '🐴 Chegamos ao destino.' : '🐴 Daqui o cavalo não acha caminho: siga você.'); if (A.achou && !A.clique) G.destino = null; return null; }
    if (P.length > 1 && Math.hypot(P[0][0] - me.x, P[0][1] - me.y) > 6) { const r = cavRota(me.x, me.y, A.tx, A.ty); if (r) { A.pts = r.pts; A.achou = r.achou; } }   /* saiu muito da rota (empurrão, obstáculo): refaz */
    const dx = P[0][0] - me.x, dy = P[0][1] - me.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }
  /* seguir a estrada: a direção mais parecida com a atual cuja frente é estrada; sem nenhuma, para */
  const [vx, vy] = C.vDir || [1, 0], a0 = Math.atan2(vy, vx); let best = null;
  for (const da of [0, 0.2, -0.2, 0.4, -0.4, 0.65, -0.65, 0.9, -0.9, 1.2, -1.2]) { const a = a0 + da, ux = Math.cos(a), uy = Math.sin(a); if (cavEstradaEm(me.x + ux * 1.2, me.y + uy * 1.2) && cavEstradaEm(me.x + ux * 2.2, me.y + uy * 2.2) && cavLivre(me.x + ux * 0.8, me.y + uy * 0.8)) { best = [ux, uy]; break; } }
  if (!best && typeof l31Salto === 'function') best = l31Salto(me, [vx, vy], cavEstradaEm, cavLivre);   /* lista 31: atravessa o vão (portão, largo, emenda) até a estrada continuar */
  if (!best) { C.auto = null; return null; } return best; }
/* cada quadro, no movimento local: passageiro segue quem conduz; montado, a inércia, as curvas e o automático */
function cavMove(v, me, now, dt) { const C = G.cav;
  if (G.carona) { const h = G.players && G.players[G.carona.host]; if (h) { me.x = h.rx ?? h.x; me.y = h.ry ?? h.y; me.rx = me.x; me.ry = me.y; me.dir = h.dir ?? me.dir; } me.walking = false; return null; }
  if (!C.id) { C.vAt = 0; C.auto = null; C.vDir = null; return v; }
  if (v) { if (C.auto) { C.auto = null; if (typeof showToast === 'function') showToast('Você retomou as rédeas.'); } C.solto = 0; } else C.solto = (C.solto || 0) + dt;
  if (!v && C.auto) v = cavAutoDir(me, C);
  else if (!v && C.vAt > 1.5 && C.solto > CVA.solta && cavEstradaEm(me.x, me.y)) { C.auto = { k: 'estrada' }; v = cavAutoDir(me, C); if (v && typeof showToast === 'function') showToast('🐴 Rédeas soltas: ele segue a estrada.'); }
  const puxa = cavPuxaEu(), top = puxa ? carTopo(C, cavVelTopo()) : cavVelTopo(), alvo = v ? (C.auto ? Math.min(top, CAVJ.vel[Math.max(2, C.nivel + 1)]) : top) : 0, ac = puxa ? CVA.accC : CVA.acc, fr = puxa ? CVA.freioC : CVA.freio;
  C.vAt = C.vAt || 0; if (C.vAt < alvo) C.vAt = Math.min(alvo, C.vAt + ac * dt); else C.vAt = Math.max(alvo, C.vAt - fr * dt);
  if (C.trava && now < C.trava) { C.vAt = 0; return null; }
  if (v) { if (puxa) carGiro(C, v, me, dt); else if (!C.vDir || C.vAt < 0.5) C.vDir = v.slice(); else { const a0 = Math.atan2(C.vDir[1], C.vDir[0]), a1 = Math.atan2(v[1], v[0]); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const mx = CVA.giro[cavNivelReal()] * dt * (puxa ? 0.7 : 1) * (typeof cavGiroRaca === 'function' ? cavGiroRaca() : 1), a = a0 + Math.max(-mx, Math.min(mx, d)); C.vDir = [Math.cos(a), Math.sin(a)]; } }
  if (C.vAt < 0.05 || !C.vDir) { if (!v) C.vAt = 0; return null; } return C.vDir; }   /* lista 22: antes zerava sempre abaixo de 0,05 — a 60 quadros por segundo a aceleração de um quadro (0,04) nunca passava disso e o cavalo parado não saía do lugar */
function cavVelTopo() { const C = G.cav; return CAVJ.vel[Math.max(1, Math.min(C.exausto ? 2 : 4, C.manca || 4, cavPuxaEu() ? (typeof c26MaxC === 'function' ? c26MaxC() : CVC.max) : 4, C.nivel + 1))]; }
function cavNivelReal() { const v = (G.cav && G.cav.vAt) || 0; let n = 0; for (let i = 1; i < CAVJ.vel.length; i++) if (v >= CAVJ.vel[i] * 0.8) n = i; return v > 0.15 && !n ? 1 : n; }
/* U montado: segue para o destino marcado; a pé, assobia */
function cavAuto() { const C = G.cav, me = G.me; if (!G.destino) { if (typeof showToast === 'function') showToast('Marque um destino no mapa (M e clique) e aperte U montado.'); return true; }
  const r = cavRota(me.x, me.y, G.destino.x, G.destino.y); if (!r) { if (typeof showToast === 'function') showToast('O cavalo não acha caminho até lá.'); return true; }
  C.auto = { k: 'destino', pts: r.pts, achou: r.achou, tx: G.destino.x, ty: G.destino.y }; if (!C.nivel) C.nivel = 1; C.toque = performance.now(); if (typeof showToast === 'function') showToast('🐴 A caminho do destino (' + Math.round(Math.hypot(G.destino.x - me.x, G.destino.y - me.y)) + ' casas). Qualquer direção retoma as rédeas.'); return true; }
/* destino no mapa: clique marca (clique de novo perto tira); desenhado por cima do mapa */
if (typeof document !== 'undefined' && typeof G !== 'undefined') setTimeout(() => { try { const cv = document.getElementById('wm-canvas'); if (!cv) return; cv.addEventListener('click', e => { if (G.dev || G.devTools) return; if (performance.now() - (G.mapDragAt || 0) < 300) return; const r = cv.getBoundingClientRect(), V = wmView(r.width), w = V.inv(e.clientX - r.left, e.clientY - r.top); if (G.destino && Math.hypot(G.destino.x - w[0], G.destino.y - w[1]) < 6) G.destino = null; else G.destino = { x: w[0], y: w[1] }; drawWorldMap(); });
  /* lista 21: duplo clique no mapa = ir agora (a pé pelas ruas e estradas; montado, o cavalo vai sozinho) */
  cv.addEventListener('dblclick', e => { if (G.dev || G.devTools || !G.me) return; const r = cv.getBoundingClientRect(), V = wmView(r.width), w = V.inv(e.clientX - r.left, e.clientY - r.top); mapaIr(w[0], w[1]); });
  window.mapaIr = (mx, my) => { const w = [mx, my]; if (!G.me) return; G.destino = { x: w[0], y: w[1] }; if (G.cav && G.cav.id) cavAuto(); else { const R0 = (G.me.fl || 0) ? null : cavRota(G.me.x, G.me.y, w[0], w[1]); if (R0 && R0.pts.length) { if (typeof l24Vai === 'function') l24Vai(R0.pts, w); else { G.path = R0.pts; G.autoRua = 1; G.pathGoal = { x: Math.round(w[0]), y: Math.round(w[1]) }; } if (typeof showToast === 'function') showToast('🚶 A caminho, pelas ruas e estradas. Qualquer direção para.'); } else if (typeof showToast === 'function') showToast('Não achei caminho até lá.'); } if (typeof toggleWorldMap === 'function' && G.mapOpen) toggleWorldMap(); }; } catch (er) { } }, 0);
if (typeof drawWorldMap === 'function') { const _dwmCv = drawWorldMap; drawWorldMap = function () { const r = _dwmCv.apply(this, arguments); try { const D = G.destino, cv = document.getElementById('wm-canvas'); if (D && cv) { const x = cv.getContext('2d'), V = wmView(G.mapSize), [px, py] = V.P(D.x, D.y); jrPino(x, px, py, 1, 'O seu destino', '#2f6a8c'); } } catch (er) { } return r; }; }

// ============================================================
//  PASSAGEIROS (v1.237.0, lista 19): o cavalo leva 2 (quem conduz e um na garupa); a carroça atrelada leva 4 (o cocheiro e
//  mais um no banco, dois atrás, na caixa). F perto do cavalo de quem está montado sobe como passageiro; F de novo desce.
//  O passageiro vai junto (não anda sozinho) e desce quando quem conduz desce.
// ============================================================
S.cvCar = S.cvCar || {};
S.cvCarN = S.cvCarN || {};
function cvCaronas(hostId) { return Object.entries(S.cvCar).filter(([, c]) => c.h === hostId).map(([pid, c]) => [pid, c.l]).concat(Object.entries(S.cvCarN).filter(([, c]) => c.h === hostId).map(([nid, c]) => ['n:' + nid, c.l])); }
/* lista 21: o empregado que segue o dono sobe na garupa (ou na carroça) quando o dono monta, se houver lugar */
function cvGarupaNpc(n, q) { const c = S.cvCarN[n.id]; if (!q || !q.cav || q.downed || (q.fl || 0)) { if (c) { delete S.cvCarN[n.id]; if (q) { n.x = q.x + 0.9; n.y = q.y + 0.5; } } return false; }
  if (!c) { const cap = cvPuxa(q) ? 3 : 1, us = cvCaronas(q.id).map(k => k[1]); if (us.length >= cap || dist(n.x, n.y, q.x, q.y) > 4) return false; let l = 0; while (us.includes(l)) l++; S.cvCarN[n.id] = { h: q.id, l }; tell(q, '🐴 ' + String(n.name || 'Seu empregado').split(',')[0] + ' subiu ' + (cvPuxa(q) ? 'na carroça.' : 'na garupa.')); }
  else if (c.l >= 1 && !cvPuxa(q)) { delete S.cvCarN[n.id]; return false; }
  n.x = q.x; n.y = q.y; n.walk = false; n.path = null; return true; }
function cvCaronaDesce(p, txt) { const c = S.cvCar[p.id]; if (!c) return; delete S.cvCar[p.id]; p.carona = null; const q = S.players[c.h]; const bx = (q ? q.x : p.x) + 0.8, by = (q ? q.y : p.y) + 0.4; p.x = bx; p.y = by; p.lastMv = now_(); Net.toOne(p.id, { t: 'tp', x: bx, y: by, z: 0, fl: 0, fb: -1 }); Net.toOne(p.id, { t: 'cvcarona', on: 0 }); if (txt) tell(p, txt); }
function cvCaronaMsg(p) { if (S.cvCar[p.id]) { cvCaronaDesce(p, 'Você desceu.'); return; } if (p.cav || p.downed || (p.fl || 0) || p.sit || p.sleep != null) return;
  let q = null, bd = 2.6; for (const o of Object.values(S.players)) { if (o === p || !o.cav || o.downed) continue; const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; q = o; } } if (!q) { tell(p, 'Chegue perto de alguém montado para subir junto.'); return; }
  const cap = cvPuxa(q) ? 3 : 1, us = cvCaronas(q.id).map(c => c[1]); if (us.length >= cap) { tell(p, cvPuxa(q) ? 'A carroça está cheia (4 pessoas).' : 'O cavalo já leva dois.'); return; }
  let l = 0; while (us.includes(l)) l++; S.cvCar[p.id] = { h: q.id, l }; p.carona = { h: q.id, l }; p.x = q.x; p.y = q.y; Net.toOne(p.id, { t: 'cvcarona', on: 1, h: q.id, l });
  tell(p, cvPuxa(q) ? '🛒 Você subiu na carroça de ' + q.name + (l === 0 ? ', no banco da frente.' : ', atrás.') + ' F desce.' : '🐴 Você subiu na garupa de ' + q.name + '. F desce.'); tell(q, '🐴 ' + p.name + ' subiu ' + (cvPuxa(q) ? 'na carroça.' : 'na garupa.')); }
if (typeof hostOnClient === 'function' && typeof Nae !== 'undefined') Nae.gancho('hostOnClient', 'cavalo.carona', function (next, from, m) { const p = S.players && S.players[from];
  if (p && m && m.t === 'cv' && m.a === 'carona') { try { cvCaronaMsg(p); } catch (e) { console.warn('carona', e); } return; }
  if (p && S.cvCar[p.id] && m && (m.t === 'mv' || m.t === 'sit' || m.t === 'sleep')) return;   /* passageiro não anda sozinho */
  return next(from, m); }, 35905);
function cvCaronaTick() { for (const nid of Object.keys(S.cvCarN)) { const c = S.cvCarN[nid], n = S.npcs[nid], q = S.players[c.h]; if (!n || n.dead || n.downed || !q || !q.cav) { delete S.cvCarN[nid]; if (n && q) { n.x = q.x + 0.9; n.y = q.y + 0.5; } } }
  for (const pid of Object.keys(S.cvCar)) { const p = S.players[pid], c = S.cvCar[pid]; if (!p) { delete S.cvCar[pid]; continue; } const q = S.players[c.h];
    if (!q || !q.cav || p.downed || (q.fl || 0)) { cvCaronaDesce(p, q && !q.cav ? 'A viagem acabou: você desceu.' : null); continue; } if (c.l >= 1 && !cvPuxa(q)) { cvCaronaDesce(p, 'A carroça ficou para trás: você desceu.'); continue; } p.x = q.x; p.y = q.y; } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'cavalo.carona', function (next, now) { const r = next(now); try { cvCaronaTick(); } catch (e) { } return r; }, 35905);

/* passageiros no desenho */
const CVP = { parelha: 0.3, garupaZ: 0.3, garupaY: 0.015, banco: 0.17, lugar: [[-0.17, 0.65, 0.26], [0.16, 0.5, -0.32], [-0.16, 0.5, -0.32]] };   /* lugar: x do mundo; y e z da carroça (antes da escala). 0 = banco, 1 e 2 = atrás, sentados de costas na beira */
function cavPasEnt(c) { const L = []; for (const [pid, l] of c.pas || []) { const e = String(pid).startsWith('n:') ? G.npcs && G.npcs[String(pid).slice(2)] : pid === G.myId ? G.me : G.players && G.players[pid]; if (e && !e.downed) L.push([e, l]); } return L; }
function cavGarupaPose(E) { const R = E.R, set = (o, x, y, z) => o.rotation.set(x, y, z, 'XZY'); set(R.A.sh, -0.95, 0, -0.35); R.A.el.rotation.x = -1.25; set(R.B.sh, -0.95, 0, 0.35); R.B.el.rotation.x = -1.25; set(R.spine, 0.12, 0, 0); }   /* abraçado na cintura de quem conduz */
function cavSentadoCaixa(E) { const R = E.R, set = (o, x, y, z) => o.rotation.set(x, y, z, 'XZY'); for (const [Lg, s] of [[R.LA, -1], [R.LB, 1]]) { set(Lg.hp, -1.5, 0, s * 0.12); Lg.kn.rotation.x = 1.55; } set(R.A.sh, -0.35, 0, -0.2); R.A.el.rotation.x = -0.4; set(R.B.sh, -0.35, 0, 0.2); R.B.el.rotation.x = -0.4; }   /* sentado na beira de trás, pernas para fora */
if (typeof drawHeroEntity === 'function' && typeof Nae !== 'undefined') Nae.gancho('drawHeroEntity', 'cavalo.carona', function (next, ctx, e, sx, sy, now) { try { if (e._cvDraw && performance.now() - e._cvDraw < 400) { e._spr = null; e._sx = sx; e._sy = sy - 40; e._drawT = now; return; } } catch (er) { } return next(ctx, e, sx, sy, now); }, 35912);

/* ---- lista 21: cavalo solto no pasto da Herdade — anda de um ponto a outro dentro da cerca, para para pastar e descansa
   (o fôlego volta); o assobio ou montar tira do pasto ---- */
function cvPasta(h, r, dt, now) { if (typeof hdDentro !== 'function') { h.pasta = 0; return; } const P = r.pt;
  if (!P || now > (r.ptAte || 0)) { if (P && dist(r.x, r.y, P.x, P.y) < 0.4 && !r.ptPara) { r.ptPara = 1; r.ptAte = now + 6000 + Math.random() * 9000; r.n = 0; return; }
    for (let k = 0; k < 12; k++) { const x = r.x + (Math.random() - 0.5) * 12, y = r.y + (Math.random() - 0.5) * 12, t = tileAt(x, y); if (hdDentro(x, y) && WORLD.bld[t] < 0 && !BLOCKING.has(WORLD.obj[t]) && WORLD.obj[t] !== O.HDPROTO && WORLD.ground[t] !== T.WATER && canStandZ(x, y, 0, 0.18, 0, -1)) { r.pt = { x, y }; r.ptPara = 0; r.ptAte = now + 20000; break; } } r.n = 0; return; }
  const dd = dist(r.x, r.y, P.x, P.y); if (dd < 0.4 || r.ptPara) { if (!r.ptPara) { r.ptPara = 1; r.ptAte = now + 6000 + Math.random() * 9000; } r.n = 0; return; }
  const sp = Math.min(dd, CAVJ.vel[1] * 0.6 * dt); r.x += (P.x - r.x) / dd * sp; r.y += (P.y - r.y) / dd * sp; r.dir = dirFromVecS(P.x - r.x, P.y - r.y); r.n = 1; }
