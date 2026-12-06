// ============================================================
//  LISTA 25 (05/12, noite)
//  1. Dica da coleta automática bem à vista (uma faixa na tela) enquanto a missão do linho está aberta e o jogador
//     ainda não usou a coleta automática.
//  2. Coletar cansa de verdade: enquanto se trabalha o fôlego não volta entre os golpes; a barra desce na tela e a
//     coleta automática para um pouco para respirar e continua sozinha.
//  3. Depósito de lenha e pedra (telheiro com toras e caixote de pedra) ao lado da porta do Defumadouro: é lá que se
//     entregam as toras e o minério da missão do machado e da picareta.
//  4. Cavalo: montado, o clique no chão manda o cavalo até lá (pelas estradas quando é longe).
//  5. Quadro da Herdade: um quadro de avisos no muro ao lado da porta principal; F nele abre o painel da Herdade
//     (saiu da roda de emojis e de "qualquer cômodo").
//  6. Aba Habilidades (antes Progresso) ganha os ofícios; a antiga Habilidades virou Talentos.
//  (A adaga, o F que desce do cavalo e a rota do cavalo pelo centro das casas ficam em travessia.js e cavalo.js.)
// ============================================================
const L25 = { descansa: 0.6, quadroR: 2.0, viuAc: false, t: 0 };
if (typeof O !== 'undefined') { if (O.TVDEP == null) O.TVDEP = 87; if (O.HDQUADRO == null) O.HDQUADRO = 88; if (typeof BLOCKING !== 'undefined') { BLOCKING.add(O.TVDEP); BLOCKING.add(O.HDQUADRO); } }

/* ---------- 3. depósito de lenha e pedra ---------- */
function l25DepLugar() { if (L25._dep !== undefined) return L25._dep; L25._dep = null; try { if (typeof BUILDINGS === 'undefined' || typeof WORLD === 'undefined' || MAP_W < 768) return null; const b = BUILDINGS.find(q => q.name === 'Defumadouro'); if (!b) return null; const [dx, dy] = doorTile(b);
  const livre = (x, y) => { const i = y * MAP_W + x; return inBounds(x, y) && WORLD.bld[i] < 0 && !WORLD.rdir[i] && !BLOCKING.has(WORLD.obj[i]) && WORLD.ground[i] !== T.WATER && WORLD.ground[i] !== T.SHALLOW; };
  for (const [ox, oy] of [[2, 1], [-2, 1], [3, 1], [-3, 1], [2, 2], [-2, 2]]) { const x = dx + ox, y = dy + oy; if ((WORLD.obj[y * MAP_W + x] === O.TVDEP || livre(x, y)) && livre(x, y + 1)) { L25._dep = [x, y]; break; } } } catch (e) { } return L25._dep; }
function l25QuadroLugar() { if (L25._q !== undefined) return L25._q; L25._q = null; try { if (typeof HD === 'undefined' || typeof WORLD === 'undefined' || MAP_W < 768) return null; const [px, py] = HD.porta;
  for (const ox of [-1, 1, -2, 2]) { const x = px + ox, y = py, i = y * MAP_W + x; if (WORLD.bld[i] < 0 && !WORLD.rdir[i] && (WORLD.obj[i] === O.HDQUADRO || !BLOCKING.has(WORLD.obj[i]))) { L25._q = [x, y]; break; } } } catch (e) { } return L25._q; }
function l25Objetos() { const L = []; const d = l25DepLugar(), q = l25QuadroLugar(); if (d) L.push([d[1] * MAP_W + d[0], O.TVDEP]); if (q) L.push([q[1] * MAP_W + q[0], O.HDQUADRO]); return L; }
if (typeof WORLD !== 'undefined' && typeof O !== 'undefined') { try { for (const [i, o] of l25Objetos()) WORLD.obj[i] = o;
  /* o depósito fica à vista: as árvores do bosque a até 2 casas dele saem (o bosque continua com as outras) */
  const d = l25DepLugar(); if (d) for (let y = d[1] - 1; y <= d[1] + 1; y++) for (let x = d[0] - 2; x <= d[0] + 2; x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.TREE || WORLD.obj[i] === O.OAK || WORLD.obj[i] === O.PINE) { WORLD.obj[i] = O.NONE; if (typeof TV_BOSQUE !== 'undefined') { const k = TV_BOSQUE.findIndex(q => Math.floor(q[0]) === x && Math.floor(q[1]) === y); if (k >= 0) TV_BOSQUE.splice(k, 1); } } } } catch (e) { } }

function mTvDep() { const g = grp(), wood = smat('wood', '#6a4a2a', { bump: 1 }), dark = smat('wood', '#4a3220', { bump: 1 }), bark = smat('bark', '#7a5a3a', { bump: 1.2 }), corte = smat(null, '#d8b888', { rough: 0.9 }), pedra = smat(null, '#8c8c88', { rough: 1 }), pedra2 = smat(null, '#6e6e6c', { rough: 1 }), telha = smat('shingle', '#6a3a26');
  for (const [x, z, h] of [[-0.85, -0.42, 1.55], [0.85, -0.42, 1.55], [-0.85, 0.42, 1.2], [0.85, 0.42, 1.2]]) g.add(mk(new THREE.CylinderGeometry(0.05, 0.06, h, 6).translate(x, h / 2, z), dark));
  const r = mk(new THREE.BoxGeometry(2.0, 0.07, 1.2), telha); r.position.set(0, 1.42, 0); r.rotation.x = 0.39; g.add(r);   /* telheiro de uma água, mais alto atrás */
  g.add(mk(new THREE.BoxGeometry(1.75, 0.05, 0.05).translate(0, 1.18, 0.42), dark)); g.add(mk(new THREE.BoxGeometry(0.05, 0.05, 0.9).translate(0, 0.62, 0), dark));
  /* lenha empilhada à esquerda: toras deitadas, a ponta cortada virada para a frente */
  for (let row = 0; row < 5; row++) for (let k = 0; k < (row > 3 ? 3 : 4); k++) { const x = -0.74 + k * 0.19 + (row % 2) * 0.09 + (row > 3 ? 0.05 : 0), y = 0.1 + row * 0.17;
    const c = mk(new THREE.CylinderGeometry(0.095, 0.095, 0.74, 8), bark); c.rotation.x = Math.PI / 2; c.position.set(x, y, 0); g.add(c);
    const e = mk(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 8), corte); e.rotation.x = Math.PI / 2; e.position.set(x, y, 0.375); g.add(e); }
  /* caixote de pedra à direita */
  g.add(mk(new THREE.BoxGeometry(0.78, 0.42, 0.05).translate(0.44, 0.21, 0.36), wood)); g.add(mk(new THREE.BoxGeometry(0.78, 0.5, 0.05).translate(0.44, 0.25, -0.36), wood));
  for (const x of [0.06, 0.82]) g.add(mk(new THREE.BoxGeometry(0.05, 0.46, 0.74).translate(x, 0.23, 0), wood));
  for (let k = 0; k < 9; k++) { const s = mk(new THREE.IcosahedronGeometry(0.11 + (k % 3) * 0.025, 0), k % 2 ? pedra : pedra2); s.position.set(0.2 + (k % 3) * 0.24, 0.3 + Math.floor(k / 3) * 0.13 + (k % 2) * 0.03, -0.2 + ((k * 7) % 3) * 0.2); s.rotation.set(k, k * 2, k * 3); g.add(s); }
  /* toco de rachar com o machado cravado, na frente */
  g.add(mk(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 10).translate(-0.3, 0.14, 0.6), bark)); g.add(mk(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 10).translate(-0.3, 0.29, 0.6), corte));
  const cabo = mk(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 5), wood); cabo.rotation.z = 0.7; cabo.position.set(-0.15, 0.48, 0.6); g.add(cabo); g.add(mk(new THREE.BoxGeometry(0.1, 0.12, 0.03).translate(-0.3, 0.34, 0.6), smat(null, '#8a8f96', { metal: 0.6, rough: 0.4 })));
  return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { tvdep: [mTvDep, 1.15] });
if (typeof objSprite === 'function' && typeof O !== 'undefined') { const _osL25 = objSprite; objSprite = function (o, x, y) {
  if (o === O.TVDEP) return natureSprite('tvdep', 0) || _osL25(O.BARREL, x, y); if (o === O.HDQUADRO) return natureSprite('board', 0) || _osL25(O.BARREL, x, y); return _osL25.apply(this, arguments); }; }
if (typeof CASTS !== 'undefined' && typeof O !== 'undefined') { CASTS.add(O.TVDEP); CASTS.add(O.HDQUADRO); }

/* ---------- 4. cavalo: o clique manda ---------- */
function l25CavVai(x, y) { const C = G.cav, me = G.me; if (!C || !C.id || !me) return false; G.path = null; G.pathGoal = null; G.l24r = null;
  if (Math.hypot(x - me.x, y - me.y) < 1.2) return true; const r = cavRota(me.x, me.y, x, y);
  if (!r || !r.pts.length) { if (typeof showToast === 'function') showToast('🐴 O cavalo não acha caminho até lá.'); return true; }
  C.auto = { k: 'destino', pts: r.pts, achou: r.achou, tx: x, ty: y, clique: 1 }; if (!C.nivel) C.nivel = 1; C.toque = performance.now(); C.solto = 0; if (typeof cavHud === 'function') cavHud(); return true; }

/* ---------- 5. quadro da Herdade ---------- */
function l25QuadroPerto() { const me = G.me; if (!me || (me.fl || 0) || typeof hdOk !== 'function' || !hdOk()) return false; const q = l25QuadroLugar(); return !!q && Math.hypot(me.x - q[0], me.y - q[1]) <= L25.quadroR; }

/* ---------- 6. ofícios na aba Habilidades ---------- */
function l25ProfHtml() { const P0 = (G.me && G.me.prof) || {}; if (typeof PROFS === 'undefined') return ''; return '<div class="jb-profs">' + Object.keys(PROFS).map(k => { const xp = P0[k] || 0, lv = profLv(xp), a = 25 * (lv - 1) ** 2, b = 25 * lv ** 2; return '<div><span>' + PROFS[k] + ' <b>' + lv + '</b></span><i><em style="width:' + (lv >= 10 ? 100 : Math.round((xp - a) / (b - a) * 100)) + '%"></em></i></div>'; }).join('') + '</div>'; }

/* ---------- 1. dica da coleta automática ---------- */
function l25DicaOn() { const T = G.trav; return !!(T && !T.off && T.s === 3 && !L25.viuAc && !G.acol && G.me && G.me.inv && G.me.inv.sickle && !(T.sub && T.sub[0] >= T.sub[1])); }
function l25Dica() { if (typeof document === 'undefined') return; let d = document.getElementById('l25dica'); const on = l25DicaOn(); if (!on) { if (d) d.remove(); return; } if (d) return;
  d = document.createElement('div'); d.id = 'l25dica'; d.style.cssText = 'position:fixed;left:50%;top:92px;transform:translateX(-50%);max-width:min(560px,92vw);background:rgba(28,22,14,.94);color:#efe6d6;border:2px solid #e8c25a;border-radius:10px;padding:10px 16px;font:600 15px Alegreya Sans,sans-serif;z-index:40;text-align:center;box-shadow:0 0 18px rgba(232,194,90,.45);pointer-events:none';
  d.innerHTML = '<div style="color:#f0d890;font-size:13px;letter-spacing:.06em">💡 NOVO: COLETA AUTOMÁTICA</div>Aperte <b style="color:#ffe08a">T</b> para abrir a roda de emojis, escolha <b style="color:#ffe08a">⛏ Coleta automática</b> e depois <b style="color:#ffe08a">🌿 Linho e plantas</b>.<div style="font-size:13px;font-weight:400;opacity:.85;margin-top:2px">O personagem colhe sozinho, de pé em pé. Qualquer direção para. Vale também para lenha e pedra.</div>'; document.body.appendChild(d); }

if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'lista25.tick', function (next, now) { const r = next(now); try {
    if (G.acol) L25.viuAc = true;
    if (G.gath) { G.stamT = now; if (G.cst != null && G.stam != null && G.cst < G.stam) G.stam = G.cst; }   /* 2. trabalhando, a barra não se enche sozinha na tela e acompanha o servidor */
    if (now - L25.t > 400) { L25.t = now; l25Dica(); } } catch (e) { } return r; }, 505);
  /* 2. coleta automática: sem fôlego, respira e continua */
  if (typeof acTick === 'function') Nae.gancho('acTick', 'lista25.folego', function (next, now) { const A = G.acol; try { if (A && typeof COLETA !== 'undefined' && acRec(A.k) && !acRec(A.k).hd) { const c = G.cst ?? 999, mx = G.cstMax || CST_MAX;
      if (!A.l25d && !G.gath && c < COLETA.cst + 2) { A.l25d = 1; if (typeof showToast === 'function') showToast('😮‍💨 Sem fôlego: o personagem respira um pouco e continua sozinho.'); }
      if (A.l25d) { if (c >= mx * L25.descansa) A.l25d = 0; else { if (typeof myInput === 'function' && myInput()) acPara('Você andou: coleta automática parada.'); return; } } } } catch (e) { } return next(now); }, 505);
  /* 5. quadro */
  if (typeof hdF === 'function') Nae.gancho('hdF', 'lista25.quadro', function (next) { try { if (G.me && !G.me.downed && l25QuadroPerto()) { Net.send({ t: 'hd', a: 'info' }); return true; } } catch (e) { } return next(); }, 505);
  if (typeof jobsPrompt === 'function') Nae.gancho('jobsPrompt', 'lista25.quadro', function (next) { try { if (l25QuadroPerto()) return 'F: quadro da Herdade (obras, lavoura, criação)'; } catch (e) { } return next(); }, 505);
  /* anfitrião: o depósito e o quadro continuam no lugar mesmo em mundo guardado */
  if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'lista25.objetos', function (next, now) { next(now); if (now - (S.l25T || 0) < 5000) return; S.l25T = now; try { for (const [i, o] of l25Objetos()) if (WORLD.obj[i] !== o) setObj(i, o); } catch (e) { } }, 35897); }
