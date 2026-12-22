// ============================================================
//  ELEFANTES SELVAGENS (v1.402.0) — as manadas
//  · Duas manadas de quatro, em campos abertos e distantes: a da Índia (asiáticos) e a da África. São os mesmos bichos
//    dos elefantes de guerra, sem armadura, torre nem manta (raças elefante_selv e elefante_af_selv).
//  · Não têm medo de gente nem de bicho grande: não fogem. Quem chega correndo, montado ou de arma na mão recebe um
//    aviso (orelhas abertas, pé no chão); se não recuar, um deles investe e pisoteia.
//  · FÚRIA: ferido, o elefante entra em fúria. Solto, a manada inteira investe contra quem feriu. O de guerra, com
//    o dono em cima, pisoteia tudo em volta por alguns segundos e pode jogar o dono no chão.
//  · RATO: a única coisa que assusta um elefante é a ratazana. A manada foge; o montado empina e pode derrubar.
//    Nada mais os assusta (monstro, camelo, ferida).
//  · DOMA: cinco frutas ou grãos na mão, uma de cada vez, de arma guardada; depois F monta e são 18 s de equilíbrio.
//    Domado, é seu, em pelo (ocupa duas vagas). Quem cai é jogado longe e ele não deixa chegar por 3 minutos.
//  · CAÇA: têm a vida do elefante de guerra, sem a armadura. Abatido, F no corpo tira as presas, o couro e a carne.
//    A manada se refaz devagar: um a cada 4 dias.
//  Ficam em S.estate.cav.h com dono '*selvagem' e h.manada = número da manada; S.els guarda o momento.
// ============================================================
const ELS_NOME = 'O elefante selvagem';
const ELS = { manadas: [{ raca: 'elefante_selv', pel: 'elefante', de: 'elefante', n: 4, nome: 'da Índia' }, { raca: 'elefante_af_selv', pel: 'elefante_af', de: 'elefante_af', n: 4, nome: 'da África' }],
  raio: 7, longe: 150, entre: 130, cavalos: 70, ve: 7, solta: 10, aviso: 3500, perto: 2.6, comidas: 5, doma: 18000, forca: 1.25, birra: 180000, queda: [22, 34],
  velPasso: 0.9, velFuga: 3.0, velCarga: 5.0, furia: 20000, furiaAviso: 8000, furiaManso: 8000, furiaCd: 15000, joga: 0.35, pisa: [34, 52], pisaR: 1.7, pisaCd: 2200, voo: 2.2, larga: 34,
  rato: 4.5, ratoCd: 30000, ratoFoge: 7000, ratoDerruba: 0.5, refaz: 4, xp: 350, xpDoma: 400, colhe: { marfim: 2, hide: 3, venison: 4 },
  come: ['apple', 'cenoura', 'berries', 'bread', 'cevada', 'wheat'], nomes: ['Surus', 'Kandula', 'Airavata', 'Abul', 'Suleiman', 'Tembo', 'Raja', 'Gaja', 'Ndovu'] };
if (typeof LOOT !== 'undefined') LOOT.marfim = { name: 'Presa de Marfim', price: 380, icon: '🦷', color: '#efe6cf', kg: 9, desc: 'Presa de elefante selvagem. Pesada e muito cara: os mercadores de longe pagam bem.' };
/* as duas raças soltas: a vida e o passo do elefante de guerra, sem a armadura; não se vendem em lugar nenhum */
if (typeof CVRACA !== 'undefined' && CVRACA.elefante) for (const M of ELS.manadas) CVRACA[M.raca] = Object.assign({}, CVRACA[M.de], { n: M.de === 'elefante' ? 'Elefante da Índia sem armadura' : 'Elefante africano sem armadura', preco: 0, protege: 1, loja: 'mato', selvagem: 1, pels: [M.pel],
  d: 'solto nos campos distantes; domado, é montado em pelo: a vida do elefante de guerra, sem a armadura; só passo e trote; ocupa duas vagas' });
if (typeof CVRH !== 'undefined') Object.assign(CVRH, { elefante_selv: { epoca: 'todas as épocas', regiao: 'Índia e Sudeste da Ásia', frase: 'Na Índia, os elefantes de guerra eram capturados adultos nas florestas e amansados aos poucos, com comida e paciência.' },
  elefante_af_selv: { epoca: 'todas as épocas', regiao: 'África', frase: 'Ferido, um elefante corre contra quem o feriu; os romanos aprenderam a abrir fileiras para deixá-lo passar.' } });

/* ================= SERVIDOR ================= */
/* onde as manadas vivem: campos abertos, longe da cidade, dos cavalos soltos e uma da outra (igual para todos) */
function elsLugares() { if (elsLugares.L) return elsLugares.L; const C = [], R = 10, cav = typeof svLugares === 'function' ? svLugares().concat(svLugares.Z || []) : [];
  /* o campo mais limpo: árvore e pedra pesam muito (as copas escondem o bicho), água e construção mais ainda */
  for (let y = 34; y < MAP_H - 34; y += 4) for (let x = 34; x < MAP_W - 34; x += 4) { if (!REACH[y * MAP_W + x] || (typeof hdDentro === 'function' && hdDentro(x, y))) continue; let n = 0;
    for (let b = -R; b <= R + 3; b++) for (let a = -R; a <= R + 3; a++) { const k = (y + b) * MAP_W + x + a, g = WORLD.ground[k]; n += WORLD.bld[k] >= 0 || g === T.WATER || g === T.CLIFF || g === T.SWAMP ? 6 : BLOCKING.has(WORLD.obj[k]) ? 3 : (g === T.GRASS ? 0 : 0.3) + (WORLD.obj[k] ? 0.3 : 0); }   /* fora da grama (terra lavrada, areia) e com coisa plantada também pesa */
    C.push([x, y, n, Math.hypot(x - CENTER, y - CENTER), cav.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.y - y)), 1e9)]); }
  C.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1]); let L = [];
  for (const k of [1, 0.75, 0.5, 0.3]) { L = []; for (const c of C) if (L.length < ELS.manadas.length && c[3] >= ELS.longe * k && c[4] >= ELS.cavalos * k && L.every(q => Math.hypot(q[0] - c[0], q[1] - c[1]) > ELS.entre * k)) L.push(c); if (L.length >= ELS.manadas.length) break; }
  return elsLugares.L = L.map(([x, y, n]) => ({ x, y, n })); }
const elsRt = () => S.els || (S.els = { b: elsLugares().map(q => ({ x: q.x, y: q.y, cx: q.x, cy: q.y, av: {} })), t: 0 });
const elsDaManada = k => Object.values(cvRec().h).filter(h => h.manada === k && h.est === 'solto');
const elsLivre = (x, y) => inBounds(Math.round(x), Math.round(y)) && WORLD.bld[tileAt(x, y)] < 0 && WORLD.ground[tileAt(x, y)] !== T.WATER && canStandZ(x, y, 0, 0.45, 0, -1);
function elsNasce(k) { const L = cvRec(), B = elsRt().b[k], M = ELS.manadas[k]; if (!B || !M) return null; let x = B.cx, y = B.cy;
  for (let j = 0; j < 30; j++) { const a = Math.random() * 6.283, d = Math.random() * ELS.raio, X = B.cx + Math.cos(a) * d, Y = B.cy + Math.sin(a) * d; if (elsLivre(X, Y)) { x = X; y = Y; break; } }
  const id = 'el' + (++L.seq), h = L.h[id] = { id, dono: SV.dono, nomeDono: '', nome: ELS_NOME, pel: M.pel, raca: M.raca, est: 'solto', x, y, fol: 100, vinc: 0, manada: k };
  cvMigra(h); if (typeof cvVidaRaca === 'function') cvVidaRaca(h); h.vida = h.vmax; return h; }
/* anda até um ponto, desviando; devolve false se não achou passagem */
function elsVai(r, x, y, v, dt, n) { const d = Math.hypot(x - r.x, y - r.y); if (d < 0.05) return true; const s = Math.min(d, v * dt), a0 = Math.atan2(y - r.y, x - r.x);
  for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const X = r.x + Math.cos(a0 + da) * s, Y = r.y + Math.sin(a0 + da) * s; if (!elsLivre(X + Math.cos(a0 + da) * 0.5, Y + Math.sin(a0 + da) * 0.5)) continue; r.x = X; r.y = Y; r.dir = dirFromVecS(Math.cos(a0 + da), Math.sin(a0 + da)); r.n = n; return true; }
  r.n = 0; return false; }
/* pisoteia um jogador: joga longe e fere muito */
function elsPisa(h, r, p, now, por) { if (!p || p.downed || (p.fl || 0) || now < (p._elsCd || 0)) return false; p._elsCd = now + ELS.pisaCd;
  if (p.cav && typeof cvDesmonta === 'function') { const hh = cvRec().h[p.cav]; cvDesmonta(p, '🐘 O elefante derrubou você da sela!'); if (hh && !cvEhEl(hh)) { try { cvFere(hh, 'corpo', rint(18, 28), 'golpe', null); } catch (e) { } } }
  if (typeof flingPlayer === 'function') flingPlayer(p, r.x, r.y, ELS.voo); p.knockUntil = now + 1600; const dano = rint(ELS.pisa[0], ELS.pisa[1]);
  setTimeout(() => { try { if (S.players[p.id] && !p.downed) damagePlayer(p, dano, null, 0); } catch (e) { } }, 350); tell(p, '🐘 ' + (por || 'O elefante') + ' te pisoteou!'); near(r.x, r.y, { t: 'els', k: 'pisa', id: h.id }); return true; }
/* um passo do elefante sem cavaleiro: fuga do rato, fúria ou o pasto da manada. Devolve true se cuidou do movimento */
function elsPasso(h, r, dt, now) { if (typeof cvEhEl !== 'function' || !cvEhEl(h)) return false; const tn = now_();
  if (r.elMedo) { if (r.elMedo.ate > tn && Math.hypot(r.elMedo.x - r.x, r.elMedo.y - r.y) > 0.5 && elsVai(r, r.elMedo.x, r.elMedo.y, ELS.velFuga, dt, 2)) return true; r.elMedo = null; r.n = 0; return h.manada != null; }
  if (r.elF) { const p = S.players[r.elF.alvo], d = p ? Math.hypot(p.x - r.x, p.y - r.y) : 1e9;
    if (r.elF.ate <= tn || !p || p.downed || (p.fl || 0) || d > ELS.larga) { r.elF = null; r.n = 0; return h.manada != null; }
    if (d <= ELS.pisaR) { r.dir = dirFromVecS(p.x - r.x, p.y - r.y); r.n = 0; if (elsPisa(h, r, p, tn, h.manada != null ? 'O elefante' : h.nome) && r.elF.uma) r.elF = null; return true; }
    elsVai(r, p.x, p.y, ELS.velCarga, dt, 2); return true; }
  if (h.manada == null) return false; const B = elsRt().b[h.manada]; if (!B) { r.n = 0; return true; }
  if (r.svD) { r.n = 0; return true; }
  if (!r.elVai) { r.n = 0; if (tn > (r.elT || 0)) { r.elT = tn + 6000 + Math.random() * 14000; if (Math.random() < 0.6) for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, d = Math.random() * ELS.raio, x = B.cx + Math.cos(a) * d, y = B.cy + Math.sin(a) * d; if (elsLivre(x, y)) { r.elVai = { x, y, ate: tn + 20000 }; break; } } } return true; }
  const longe = Math.hypot(r.x - B.cx, r.y - B.cy) > ELS.raio * 2; if (Math.hypot(r.elVai.x - r.x, r.elVai.y - r.y) < 0.4 || tn > r.elVai.ate || !elsVai(r, r.elVai.x, r.elVai.y, longe ? ELS.velFuga : ELS.velPasso, dt, longe ? 2 : 1)) { r.elVai = null; r.n = 0; }
  return true; }
/* a fúria: quem feriu vira o alvo. Solto, a manada inteira; o de guerra, ver elsFerido */
function elsFuria(h, alvo, ms, uma) { const r = cvRt(h); if (r.rider || (r.st && r.st !== 'ok')) return; r.elMedo = null; r.elVai = null; r.alvo = null; r.foge = null; r.elF = { alvo: alvo.id, ate: now_() + ms, uma: uma ? 1 : 0 }; }
function elsFerido(h, por) { const r = cvRt(h), now = now_(); if (h.est !== 'solto') return;
  if (h.manada != null) { if (!por || !S.players[por.id]) return; const B = elsRt().b[h.manada]; for (const o of elsDaManada(h.manada)) elsFuria(o, por, ELS.furia); if (B && now > (B.furT || 0)) { B.furT = now + 6000; tell(por, '🐘 A manada entrou em fúria e vem para cima de você!'); elsAvisa(por, 2); near(r.x, r.y, { t: 'els', k: 'furia', id: h.id }); } return; }
  if ((r.st && r.st !== 'ok') || now < (r.elFcd || 0)) return; r.elFcd = now + ELS.furiaCd; const q = r.rider && S.players[r.rider]; near(r.x, r.y, { t: 'els', k: 'furia', id: h.id }); near(r.x, r.y, { t: 'cvempina', id: h.id });
  if (q && Math.random() < ELS.joga) { cvDesmonta(q, '🐘 ' + h.nome + ', ferido, entrou em fúria e jogou você no chão!'); q.knockUntil = now + 1400; const [ux, uy] = cvVetor(r.dir); if (typeof flingPlayer === 'function') flingPlayer(q, q.x - ux, q.y - uy, 1.4); }
  else if (q) { r.elFm = now + ELS.furiaManso; tell(q, '🐘 ' + h.nome + ' foi ferido e entrou em fúria: por alguns segundos pisoteia quem estiver em volta, amigo ou inimigo.'); elsAvisa(q, 2); return; }
  if (por && S.players[por.id] && estOwner(por) !== h.dono) elsFuria(h, por, ELS.furiaManso); }
/* o de guerra em fúria, com o dono em cima: quem está em volta cai */
function elsFuriaMontado(h, r, now) { const q = S.players[r.rider]; if (!q || (r.n | 0) < 1) return;
  for (const p of Object.values(S.players)) if (p !== q && Math.hypot(p.x - r.x, p.y - r.y) <= ELS.pisaR) elsPisa(h, r, p, now, h.nome);
  for (const n of Object.values(S.npcs || {})) { if (n.dead || n.downed || n.transient || (n.fl || 0) || now < (n._elsCd || 0) || Math.hypot(n.x - r.x, n.y - r.y) > ELS.pisaR) continue; n._elsCd = now + ELS.pisaCd; if (typeof npcDamage === 'function') try { npcDamage(n, rint(ELS.pisa[0], ELS.pisa[1]), q); } catch (e) { } }
  for (const m of Object.values(S.monsters || {})) { if (m.dead || now < (m._elsCd || 0) || Math.hypot(m.x - r.x, m.y - r.y) > ELS.pisaR) continue; m._elsCd = now + ELS.pisaCd; if (typeof knockMon === 'function') try { knockMon(m, r, now); } catch (e) { } } }
/* a ratazana: a única coisa que assusta um elefante */
function elsViuRato(h, r, now) { if (now - (r.elVT || 0) < 700) return; r.elVT = now; if (!S.monsters || now < (r.elRcd || 0) || (r.st && r.st !== 'ok')) return; let rato = null;
  for (const id in S.monsters) { const o = S.monsters[id]; if (o && o.type === 'rat' && o.hp > 0 && !o.dead && dist(o.x, o.y, r.x, r.y) <= ELS.rato) { rato = o; break; } } if (!rato) return;
  const grupo = h.manada != null ? elsDaManada(h.manada) : [h]; for (const o of grupo) cvRt(o).elRcd = now + ELS.ratoCd; const q = r.rider && S.players[r.rider]; near(r.x, r.y, { t: 'cvempina', id: h.id }); near(r.x, r.y, { t: 'els', k: 'rato', id: h.id });
  if (q) { if (Math.random() < ELS.ratoDerruba) { cvDesmonta(q, '🐘 ' + h.nome + ' viu uma ratazana, entrou em pânico e derrubou você!'); q.knockUntil = now + 1400; const [ux, uy] = cvVetor(r.dir); if (typeof flingPlayer === 'function') flingPlayer(q, q.x - ux, q.y - uy, 1.3); } else { tell(q, '🐘 ' + h.nome + ' viu uma ratazana e empinou: segure firme!'); elsAvisa(q, 3); return; } }
  for (const o of grupo) { const z = cvRt(o); if (z.rider || (z.st && z.st !== 'ok')) continue; const dx = z.x - rato.x, dy = z.y - rato.y, l = Math.hypot(dx, dy) || 1; let alvo = null; for (const D of [12, 9, 6, 4]) { const X = z.x + dx / l * D, Y = z.y + dy / l * D; if (elsLivre(X, Y)) { alvo = { x: X, y: Y }; break; } } z.elF = null; z.elVai = null; if (alvo) z.elMedo = { x: alvo.x, y: alvo.y, ate: now + ELS.ratoFoge }; }
  for (const p of Object.values(S.players)) if (p !== q && Math.hypot(p.x - r.x, p.y - r.y) < 16) { tell(p, h.manada != null ? '🐘 Os elefantes viram uma ratazana e fugiram em pânico!' : '🐘 ' + h.nome + ' viu uma ratazana e entrou em pânico!'); elsAvisa(p, 3); } }
/* a faixa na tela de quem está perto: 1 aviso, 2 fúria, 3 pânico do rato */
function elsAvisa(p, e) { Net.toOne(p.id, { t: 'els', k: 'faixa', e }); }
/* quanto este jogador incomoda a manada */
function elsAmeaca(p) { if ((p.fl || 0) || p.dev || p.downed || p._elD) return false; if (p.buffs && (p.buffs.iluInv || 0) > now_()) return false; const hc = p.cav && cvRec().h[p.cav]; return !!((hc && !cvEhEl(hc)) || p.coc || p.sheathed === false || (p.walking && p.running)); }   /* quem vem em cima de outro elefante não incomoda */
function elsTick() { if (!S.estate || !cvRec() || typeof REACH === 'undefined' || typeof cvEhEl !== 'function') return; const now = now_(), R = elsRt(); if (now - R.t < 190 && R.t) return; R.t = now; const L = cvRec(); L.els = L.els || {};
  if (!R.ini) { R.ini = 1; for (const h of Object.values(L.h)) if (h.manada != null && !R.b[h.manada]) delete L.h[h.id]; R.b.forEach((B, k) => { if (!L.els[k]) { L.els[k] = 1; for (let j = 0; j < ELS.manadas[k].n; j++) elsNasce(k); } }); }
  if (R.dia !== estDay()) { const novo = R.dia != null; R.dia = estDay(); if (novo) R.b.forEach((B, k) => { if (elsDaManada(k).length < ELS.manadas[k].n && estDay() % ELS.refaz === 0 && !Object.values(S.players).some(p => Math.hypot(p.x - B.cx, p.y - B.cy) < 40)) elsNasce(k); }); }
  for (const h of Object.values(L.h)) { if (h.manada != null && h.est === 'morto') { const r = S.cvR[h.id]; if (!r || !r.q || now - r.q.t3 > CVF.mortoMs) { delete L.h[h.id]; if (S.cvR) delete S.cvR[h.id]; } continue; }
    if (h.est !== 'solto' || !cvEhEl(h)) continue; const r = S.cvR[h.id]; if (r && r.rider && (r.elFm || 0) > now) elsFuriaMontado(h, r, now); }
  R.b.forEach((B, k) => { const H = elsDaManada(k).filter(h => { const r = cvRt(h); return !r.rider && (!r.st || r.st === 'ok'); }); if (!H.length) return;
    for (const p of Object.values(S.players)) { if (Math.hypot(p.x - B.cx, p.y - B.cy) > 60) { delete B.av[p.id]; continue; } let d = 1e9, perto = null; for (const h of H) { const r = cvRt(h), dd = Math.hypot(r.x - p.x, r.y - p.y); if (dd < d) { d = dd; perto = h; } }
      if (H.some(h => cvRt(h).elF || cvRt(h).elMedo)) { delete B.av[p.id]; continue; }
      if (d > ELS.solta || !elsAmeaca(p)) { if (d > ELS.solta) delete B.av[p.id]; continue; } if (d > ELS.ve) continue;
      if (!B.av[p.id]) { B.av[p.id] = now; const r = cvRt(perto); r.dir = dirFromVecS(p.x - r.x, p.y - r.y); r.elVai = null; r.elT = now + 5000; tell(p, '🐘 O elefante abre as orelhas e bate o pé no chão: recue, ou guarde a arma e ande devagar.'); elsAvisa(p, 1); }
      else if (now - B.av[p.id] > ELS.aviso) { delete B.av[p.id]; elsFuria(perto, p, ELS.furiaAviso, true); tell(p, '🐘 O elefante investe contra você!'); elsAvisa(p, 2); near(p.x, p.y, { t: 'els', k: 'furia', id: perto.id }); } } });
  for (const p of Object.values(S.players)) if (p._elD) elsDomaTick(p, now); for (const id in L.h) { const h = L.h[id]; if (h.manada != null && S.cvR[id] && S.cvR[id].svD && !S.players[S.cvR[id].svD]) { const r = S.cvR[id]; r.svD = null; r.rider = null; } } }
/* comida na mão: cinco vezes até ele confiar */
function elsComida(p, h) { const r = cvRt(h), now = now_(); if (r.elF || r.elMedo) { tell(p, '🐘 Agora não: espere a manada se acalmar.'); return; } if (elsAmeaca(p)) { tell(p, '🐘 Guarde a arma, desmonte e chegue andando.'); return; }
  const it = ELS.come.find(k => p.inv[k] > 0); if (!it) { tell(p, '🐘 Ele cheira as suas mãos vazias. Traga frutas, pão ou grãos.'); return; } r.conf = r.conf || {}; const c = r.conf[p.id] || 0; if (c >= ELS.comidas || now - (r.svC || 0) < 2500) return;
  r.svC = now; r.conf[p.id] = c + 1; p.inv[it]--; if (!p.inv[it]) delete p.inv[it]; r.elVai = null; r.elT = now + 8000; r.dir = dirFromVecS(p.x - r.x, p.y - r.y); near(r.x, r.y, { t: 'cvcuida', id: h.id, k: 'come' }); sendStat(p); Net.toOne(p.id, { t: 'els', k: 'conf', id: h.id, n: c + 1 });
  tell(p, ['🐘 A tromba pega da sua mão, desconfiada.', '🐘 Ele come e fica olhando para você.', '🐘 Ele chega um passo mais perto e pede mais.', '🐘 A tromba passa pelo seu ombro, procurando comida.', '🐘 Ele baixa a cabeça diante de você. Parece pronto.'][c]); }
function elsMonta(p, h) { const r = cvRt(h), now = now_(); if (p.cav || p.coc || p.downed || (p.fl || 0) || p.carrying || p.sit || r.rider || (r.st && r.st !== 'ok') || r.elF || r.elMedo) return;
  if ((r.birra || {})[p.id] > now) { tell(p, '🐘 Ele se lembra de você e não deixa chegar. Tente mais tarde.'); return; } if (((r.conf || {})[p.id] || 0) < ELS.comidas) { tell(p, '🐘 Ele ainda não confia em você: ofereça comida mais ' + (ELS.comidas - ((r.conf || {})[p.id] || 0)) + ' vez(es).'); return; }
  if (cvVagas(p) + 2 > CAVJ.max) { tell(p, 'O elefante ocupa duas vagas: o seu estábulo não tem lugar.'); return; }
  r.rider = p.id; r.svD = p.id; r.n = 0; r.elVai = null; p.cav = h.id; p.x = r.x; p.y = r.y; p._elD = { id: h.id, t0: now, f: ELS.forca, emp: 0, ms: ELS.doma }; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); cvSync(p); near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: h.id }); Net.toOne(p.id, { t: 'svdoma', on: 1, ms: ELS.doma, f: ELS.forca }); tell(p, '🐘 Segure firme no pescoço! A e D para se equilibrar.'); }
function elsDomaTick(p, now) { const D = p._elD, h = cvRec().h[D.id]; if (!h || p.cav !== D.id || p.downed) { elsCai(p, h, false); return; } const r = cvRt(h); r.n = 0; if (now - D.emp > 2200) { D.emp = now; r.dir = (r.dir + 1 + Math.floor(Math.random() * 3)) & 7; near(r.x, r.y, { t: 'cvempina', id: h.id }); } if (now - D.t0 > D.ms + 4000) elsCai(p, h, true); }
function elsCai(p, h, joga) { const now = now_(); p._elD = null; Net.toOne(p.id, { t: 'svdoma', on: 0 }); if (!h) return; const r = cvRt(h); r.svD = null; if (p.cav === h.id) cvDesmonta(p); r.rider = null;
  if (joga) { const [ux, uy] = cvVetor(r.dir); if (typeof flingPlayer === 'function') flingPlayer(p, p.x - ux, p.y - uy, 2); p.knockUntil = now + 1600; r.birra = r.birra || {}; r.birra[p.id] = now + ELS.birra; tell(p, '🐘 Ele sacudiu o corpo e jogou você longe. Por um tempo, não deixa chegar.'); const dano = rint(ELS.queda[0], ELS.queda[1]); setTimeout(() => { try { if (S.players[p.id]) damagePlayer(p, dano, null, 0); } catch (e) { } }, 450); } }
function elsDoma(p) { const D = p._elD, h = D && cvRec().h[D.id]; if (!h || p.cav !== h.id) return; if (now_() - D.t0 < D.ms - 700) return; const r = cvRt(h), o = cvSolto(p); if (o && o !== h) { cvGuarda(p, o); tell(p, '🐴 ' + o.nome + ' voltou para o Estábulo.'); }
  p._elD = null; r.svD = null; r.conf = {}; r.birra = {}; r.elVai = null; const k = h.manada; delete h.manada; h.dono = estOwner(p); h.nomeDono = p.name; const usados = cvDe(p).map(q => q.nome), livres = ELS.nomes.filter(n => !usados.includes(n)); h.nome = livres[Math.floor(Math.random() * livres.length)] || 'Tembo'; h.livre = 1; h.vinc = 30; h.fol = 60;
  Net.toOne(p.id, { t: 'svdoma', on: 0, ok: 1 }); cvSync(p); gainXp(p, ELS.xpDoma); tell(p, '🐘 Ele para, solta o ar pela tromba e baixa a cabeça. ' + h.nome + ' (elefante ' + ELS.manadas[k].nome + ') é seu. Vai em pelo: sem armadura nem torre.'); sendStat(p); estateSave(); if (typeof hNews === 'function') hNews(p.name + ' domou um elefante selvagem ' + ELS.manadas[k].nome + '.'); }
/* abatido: quem derrubou ganha a experiência; o corpo dá presas, couro e carne a quem chegar com F */
function elsAbate(h) { if (h.abatido) return; h.abatido = 1; const r = cvRt(h), p = r.elPor && S.players[r.elPor]; for (const o of elsDaManada(h.manada)) if (o !== h && p) elsFuria(o, p, ELS.furia);
  if (p) { gainXp(p, ELS.xp); tell(p, '🐘 O elefante caiu. F ao lado do corpo tira as presas, o couro e a carne.'); if (typeof hNews === 'function') hNews(p.name + ' abateu um elefante selvagem ' + ELS.manadas[h.manada].nome + '.'); } estateSave(); }
function elsColhe(p, h) { const r = cvRt(h); if (!h.abatido || h.colhido || !['agonia', 'morto', 'chao', 'cai'].includes(r.st)) return; const itens = Object.entries(ELS.colhe).filter(([k]) => LOOT[k]), novos = itens.filter(([k]) => !p.inv[k]).length;
  if (Object.keys(p.inv).length + novos > invCapOf(p)) { tell(p, 'Sua mochila está cheia: libere ' + novos + ' espaço(s) para as presas, o couro e a carne.'); return; } h.colhido = 1; for (const [k, n] of itens) p.inv[k] = (p.inv[k] || 0) + n; sendStat(p); estateSave(); tell(p, '🐘 Você tirou ' + itens.map(([k, n]) => n + ' ' + LOOT[k].name.toLowerCase()).join(', ') + '.'); Net.toOne(p.id, { t: 'els', k: 'colhido', id: h.id }); }
function elsMsg(p, m) { const h = cvRec().h[String(m.id || '')]; if (!h || h.manada == null) return; const r = cvRt(h); if (dist(p.x, p.y, r.x, r.y) > ELS.perto + 0.6) { tell(p, 'Chegue mais perto.'); return; } if (m.a === 'comida') elsComida(p, h); else if (m.a === 'monta') elsMonta(p, h); else if (m.a === 'colhe') elsColhe(p, h); }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'elefantes.tick', function (next, now) { const r = next(now); try { elsTick(); } catch (e) { if (!S.elsErr) { S.elsErr = 1; console.warn('elefantes', e); } } return r; }, 44140);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'elefantes.msgs', function (next, from, m) { const p = S.players && S.players[from];
    if (p && m && m.t === 'els') { try { elsMsg(p, m); } catch (e) { console.warn('elefantes', e); } return; }
    if (p && p._elD && m) { if (m.t === 'sv') { try { if (m.a === 'domou') elsDoma(p); else if (m.a === 'caiu') elsCai(p, cvRec().h[p._elD.id], true); } catch (e) { console.warn('elefantes', e); } return; } if (['mv', 'cv', 'atk', 'shoot', 'skill', 'tskill', 'dodge', 'kick', 'draw', 'coc'].includes(m.t)) return; }
    return next(from, m); }, 44141);
  /* nada assusta um elefante (só a ratazana, que tem a regra dela) */
  if (typeof cvSusto === 'function') Nae.gancho('cvSusto', 'elefantes.semmedo', function (next, h, ...a) { return typeof cvEhEl === 'function' && cvEhEl(h) ? false : next(h, ...a); }, 44142);
  if (typeof cvViuMonstro === 'function') Nae.gancho('cvViuMonstro', 'elefantes.rato', function (next, h, r, now) { try { if (typeof cvEhEl === 'function' && cvEhEl(h)) { elsViuRato(h, r, now_()); return; } } catch (e) { console.warn('elefantes', e); } return next(h, r, now); }, 44143);
  /* ferido, entra em fúria; o último que feriu fica anotado para a caça */
  if (typeof cvFere === 'function') Nae.gancho('cvFere', 'elefantes.furia', function (next, h, parte, dano, tipo, por) { const el = typeof cvEhEl === 'function' && cvEhEl(h); if (el && por && por.id && S.players[por.id]) cvRt(h).elPor = por.id; const v = next(h, parte, dano, tipo, por); try { if (el) elsFerido(h, por); } catch (e) { console.warn('elefantes', e); } return v; }, 44144);
  if (typeof cvReanima === 'function') Nae.gancho('cvReanima', 'elefantes.semreanimar', function (next, p, T) { const h = T && cvRec() && cvRec().h[T.id]; if (h && h.manada != null) { tell(p, '🐘 Não há o que fazer por ele.'); return; } return next(p, T); }, 44149);
  if (typeof cvCai === 'function') Nae.gancho('cvCai', 'elefantes.abate', function (next, h, parte, morrendo) { const v = next(h, parte, morrendo); try { if (h && h.manada != null && morrendo) elsAbate(h); } catch (e) { console.warn('elefantes', e); } return v; }, 44145); }

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined') G.els = G.els || { n: {}, colhido: {} };
function elsPertoC() { const me = G.me; if (!me || me.downed || (me.fl || 0) || G.coc || (G.cav && G.cav.id) || !G.cvs) return null; let b = null, bd = ELS.perto; for (const id in G.cvs) { if (!id.startsWith('el')) continue; const c = G.cvs[id]; if (c.rider || c.nome !== ELS_NOME || c.meu || (G.cavMeus && G.cavMeus.has(id))) continue; const d = Math.hypot(c.x1 - me.x, c.y1 - me.y); if (d < bd) { bd = d; b = id; } } return b; }
function elsAcao() { const id = elsPertoC(); if (!id) return null; const c = G.cvs[id], n = G.els.n[id] || 0; if (c.st) return c.st >= 4 && !G.els.colhido[id] ? { id, a: 'colhe' } : null; if (G.me.shea === false || G.me.shea === 0) return null; if (n >= ELS.comidas) return { id, a: 'monta' }; const i = (G.me && G.me.inv) || {}, it = ELS.come.find(k => i[k] > 0); return { id, a: 'comida', it, n }; }
function elsFaixa(e) { let d = document.getElementById('elsfaixa'); if (d) d.remove(); if (!e) return; const T = { 1: ['🐘 O elefante abriu as orelhas: recue ou guarde a arma', '#e8b84a'], 2: ['🐘 Elefante em fúria!', '#e86a4a'], 3: ['🐘 Uma ratazana! Os elefantes entraram em pânico', '#7cc0a4'] }[e]; if (!T) return;
  d = document.createElement('div'); d.id = 'elsfaixa'; d.style.cssText = 'position:fixed;left:50%;top:150px;transform:translateX(-50%);background:rgba(20,16,12,.8);color:' + T[1] + ';padding:8px 16px;border-radius:8px;font:700 15px Alegreya Sans,sans-serif;pointer-events:none;z-index:30;text-align:center;border:1px solid ' + T[1]; d.textContent = T[0]; document.body.appendChild(d); clearTimeout(elsFaixa.t); elsFaixa.t = setTimeout(() => { const x = document.getElementById('elsfaixa'); if (x) x.remove(); }, e === 2 ? 6000 : 4500); }
if (typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof hdF === 'function') Nae.gancho('hdF', 'elefantes.f', function (next) { try { if (!(G.sv && G.sv.D)) { const A = elsAcao(); if (A) { if (A.a !== 'comida' || A.it) Net.send({ t: 'els', a: A.a, id: A.id }); else if (typeof toast === 'function') toast('Traga frutas, pão ou grãos para ele.'); return true; } } } catch (e) { } return next(); }, 44146);
  if (typeof jobsPrompt === 'function') Nae.gancho('jobsPrompt', 'elefantes.dica', function (next) { try { if (!(G.sv && G.sv.D)) { const A = elsAcao(); if (A) return A.a === 'colhe' ? 'F: tirar as presas, o couro e a carne' : A.a === 'monta' ? 'F: montar e domar' : A.it ? 'F: oferecer ' + LOOT[A.it].name.toLowerCase() + ' (' + (ELS.comidas - A.n) + ' para ele confiar)' : 'Ele aceita frutas, pão ou grãos (' + (ELS.comidas - A.n) + ' para confiar)'; } } catch (e) { } return next(); }, 44147);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'elefantes.msgs', function (next, m, now) { if (m.t === 'els') { try { if (m.k === 'faixa') elsFaixa(m.e); else if (m.k === 'conf') G.els.n[m.id] = m.n; else if (m.k === 'colhido') G.els.colhido[m.id] = 1; } catch (e) { } return true; } return next(m, now); }, 44148); }
