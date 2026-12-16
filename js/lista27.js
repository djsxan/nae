// ============================================================
//  LISTA 27 (v1.277.0, 08/12)
//  1. Mudar uma peça de lugar não prende mais ninguém: quem ficar embaixo da peça é posto ao lado dela.
//  2. Convite de sócio da Herdade: o convidado recebe um aviso que fica na tela (e o dono, a confirmação); o campo do
//     nome sugere quem está no reino e aceita o nome sem acento ou só o começo.
//  3. A cerca (ou a muralha) da Herdade aparece no mapa e no minimapa depois de erguida.
//  4. O modo de construção abre pela roda de emojis (🔨 Construir), dentro da cerca; saiu do painel.
//  5. Passeio a pé: na roda de emojis, 🚶 Seguir a estrada; o personagem acompanha a estrada como o cavalo de rédeas
//     soltas. Qualquer tecla de andar ou um clique encerra. As estradas ligadas estão em js/estradas.js.
// ============================================================
const L27 = { passo: 1.7, tick: 120, giros: [0, 0.2, -0.2, 0.4, -0.4, 0.65, -0.65, 0.9, -0.9, 1.2, -1.2], curvas: [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5] };

/* 16/12: o passeio nos largos. Numa praça (chão de estrada largo para todo lado) seguir reto levava à borda e o passeio
   parava. Ao entrar num largo, l27Largo procura pela praça as saídas (onde o chão volta a ser estreito) e escolhe a mais
   em frente, sem voltar pela entrada; devolve a rota até ela e o rumo de quem sai. Só lê o mapa (serve para testar). */
const L27L = { viz: 3, largo: 36, raio: 60, cone: 2.0, entrada: 6, ramo: 10, veio: 4 };
function l27Larg(i) { const W = MAP_W, x = i % W, y = (i / W) | 0; let n = 0; for (let dy = -L27L.viz; dy <= L27L.viz; dy++) for (let dx = -L27L.viz; dx <= L27L.viz; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < MAP_H && estradaTile(yy * W + xx)) n++; } return n; }
function l27Largo(x, y, v, entrada, veio, cone) { cone = cone || L27L.cone; if (typeof estradaTile !== 'function') return null; const W = MAP_W, s = tileAt(x, y); if (!estradaTile(s)) return null;
  const praca = l27Larg(s) >= L27L.largo, longe = j => !(veio || []).some(p => Math.hypot(j % W - p[0], ((j / W) | 0) - p[1]) < L27L.veio);   /* fora da praça (entroncamento, curva fechada): o ramo a 10 casas mais em frente, sem voltar por onde veio */
  const anda = j => j >= 0 && j < W * MAP_H && WORLD.bld[j] < 0 && canStand(j % W, (j / W) | 0, 0, 0.26), vao = new Map([[s, 0]]), prev = new Map([[s, -1]]), passos = new Map([[s, 0]]), fila = [s], a0 = Math.atan2(v[1], v[0]); let best = null, bs = 1e9;
  const pode = j => anda(j);   /* buracos de até 2 casas sem calçamento contam (a rua emendada aos pedaços), como no l31Salto */
  for (let q = 0; q < fila.length; q++) { const i = fila[q], ix = i % W, iy = (i / W) | 0, n = passos.get(i); if (n >= L27L.raio) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const j = i + dy * W + dx; if (prev.has(j) || !pode(j)) continue; if (dx && dy && (!pode(i + dx) || !pode(i + dy * W))) continue;
      const vj = estradaTile(j) ? 0 : vao.get(i) + 1; if (vj > 2) continue; vao.set(j, vj); prev.set(j, i); passos.set(j, n + 1); const jx = j % W, jy = (j / W) | 0; if (vj) { fila.push(j); continue; }
      if (praca ? l27Larg(j) < L27L.largo : n + 1 >= L27L.ramo) {   /* praça: a saída é onde o chão volta a ser rua estreita; entroncamento: a 10 casas */
        if (!praca && !longe(j)) continue;
        if (praca && entrada && Math.hypot(jx - entrada[0], jy - entrada[1]) < L27L.entrada) continue;
        const ox = jx - x, oy = jy - y, d = Math.hypot(ox, oy); if (d < 3) continue; let da = Math.atan2(oy, ox) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) > cone) continue;
        const sc = Math.abs(da) * 10 + d * 0.05; if (sc < bs) { bs = sc; best = j; } continue; }
      fila.push(j); } }
  if (best == null) return null; const rota = []; for (let j = best; j !== -1; j = prev.get(j)) rota.unshift([j % W, (j / W) | 0]);
  const p = prev.get(best), vx = best % W - p % W, vy = ((best / W) | 0) - ((p / W) | 0), n = Math.hypot(vx, vy) || 1; return { rota, v: [vx / n, vy / n] }; }

/* ================= SERVIDOR ================= */
/* 1. ninguém fica preso dentro de uma peça recém-posta */
function l27Solta() { if (typeof S === 'undefined' || !S.players || typeof hdOk !== 'function' || !hdOk() || typeof canStand !== 'function') return 0; let n = 0;
  for (const p of Object.values(S.players)) { if (!p || p.sleep != null || p.sit || p.aff || p.bath || p.cav || p.carriedBy || (p.fl || 0) || (p.z || 0) ||   /* lista 33: quem dorme, senta ou monta está em cima da peça de propósito */ !hdDentro(p.x, p.y) || canStand(p.x, p.y, 0, 0.15)) continue; const b0 = WORLD.bld[tileAt(p.x, p.y)]; let ok = null;
    for (let r = 0.4; r <= 8 && !ok; r += 0.4) for (let k = 0; k < 16 && !ok; k++) { const a = k * Math.PI / 8, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!inBounds(Math.round(x), Math.round(y))) continue; if (WORLD.bld[tileAt(x, y)] === b0 && canStand(x, y, 0, 0.3)) ok = [x, y]; }
    if (!ok) continue; p.x = ok[0]; p.y = ok[1]; n++; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: p.fb ?? -1 }); }
  return n; }
if (typeof hdApply === 'function' && typeof S !== 'undefined') { const _a = hdApply; hdApply = function () { const r = _a.apply(this, arguments); try { l27Solta(); } catch (e) { } return r; }; }
if (typeof setInterval === 'function' && typeof S !== 'undefined') setInterval(() => { try { if (S.players && S.estate) l27Solta(); } catch (e) { } }, 2000);   /* rede de segurança: confere de 2 em 2 s */
if (typeof hd4Apply === 'function' && typeof S !== 'undefined') { const _a4 = hd4Apply; hd4Apply = function () { const r = _a4.apply(this, arguments); try { l27Solta(); } catch (e) { } return r; }; }
/* 2. o nome do convite: sem acento, sem maiúsculas; vale o nome inteiro ou um começo que só bata com um jogador */
function l27Limpa(s) { return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function l27Acha(p, nome) { const nm = l27Limpa(nome); if (!nm) return null; const L = Object.values(S.players).filter(z => z && z !== p && z.name); const ex = L.find(z => l27Limpa(z.name) === nm); if (ex) return ex; const co = L.filter(z => l27Limpa(z.name).startsWith(nm)); return co.length === 1 ? co[0] : null; }

/* ================= CLIENTE ================= */
if (typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* 2. aviso que fica na tela até fechar */
  function l27Aviso(titulo, html) { let d = document.getElementById('l27aviso'); if (d) d.remove(); d = document.createElement('div'); d.id = 'l27aviso'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:70;max-width:min(92vw,460px);padding:0';
    d.innerHTML = '<div class="gp-head"><span>' + titulo + '</span><button class="gp-x" data-x>✕</button></div><div class="est-cost" style="margin:10px 12px">' + html + '</div><div style="padding:0 12px 12px;text-align:right"><button class="gp-btn" data-x>Entendi</button></div>';
    d.addEventListener('mousedown', ev => ev.stopPropagation()); d.addEventListener('click', ev => { if (ev.target.closest('[data-x]')) d.remove(); }); document.body.appendChild(d); return d; }
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'lista27.convite', function (next, m, now) {
    if (m.t === 'hdconv') { const txt = '<b>' + esc(m.de) + '</b> fez de você <b>sócio da Herdade da Baía</b>, na Baía da Caveira (sudeste do mapa).<br><br>Como sócio você planta, colhe, cuida dos bichos, pesca no deque, usa o baú e constrói (roda de emojis, 🔨 Construir, dentro da cerca). Só o dono vende a herdade ou tira sócios.';
      l27Aviso('🏡 Convite da Herdade', txt); if (typeof noteLog === 'function') noteLog('', '🏡 ' + m.de + ' fez de você sócio da Herdade da Baía.', 'tip'); return true; }
    return next(m, now); }, 27701);
  /* 2. o campo do convite sugere quem está no reino */
  if (typeof hdPainel === 'function') Nae.gancho('hdPainel', 'lista27.painel', function (next, m) { next(m); try { const d = document.getElementById('hdp'); if (!d) return;
      const b7 = d.querySelector('[data-hd7]'); if (b7 && b7.parentNode) b7.parentNode.innerHTML = '<small>🔨 Para construir: <b>roda de emojis → Construir</b>, dentro da cerca.</small>';   /* 4. o botão saiu do painel */
      const inp = d.querySelector('#hdn'); if (!inp || d.querySelector('#l27nomes')) return; const nomes = new Set(); for (const e of Object.values(G.players || {})) if (e && e.name && e !== G.me) nomes.add(e.name); for (const q of G.pmap || []) if (q && q[3] && q[0] !== G.myId) nomes.add(q[3]);
      const dl = document.createElement('datalist'); dl.id = 'l27nomes'; dl.innerHTML = [...nomes].map(n => '<option value="' + esc(n) + '">').join(''); d.appendChild(dl); inp.setAttribute('list', 'l27nomes'); inp.placeholder = nomes.size ? 'nome do jogador (clique para ver quem está no reino)' : 'nome do jogador (ninguém mais no reino agora)'; inp.style.width = '72%';
      const nota = document.createElement('small'); nota.style.display = 'block'; nota.textContent = 'O convidado precisa estar no reino; ele vira sócio na hora e recebe um aviso na tela.'; inp.parentNode.appendChild(nota); } catch (e) { } }, 460);

  /* 3. a cerca no mapa */
  function l27CercaTiles() { if (typeof hdOk !== 'function' || !hdOk() || typeof hd7Perim !== 'function') return []; const L = []; for (const t of hd7Perim()) { const o = WORLD.obj[t]; if (o === O.FENCE || o === O.LOWWALL) L.push([t, o === O.LOWWALL ? 1 : 0]); } return L; }
  let l27Mini = ''; setInterval(() => { try { if (!G.started || typeof MINI === 'undefined') return; const L = l27CercaTiles(), k = L.length + ':' + (L[0] ? L[0][1] : 0); if (k === l27Mini) return; l27Mini = k; const m = MINI.getContext('2d'); for (const [t, pedra] of L) { m.fillStyle = pedra ? '#d8d2c4' : '#5a3a1e'; m.fillRect(t % MAP_W, Math.floor(t / MAP_W), 1, 1); } } catch (e) { } }, 3000);
  if (typeof drawWorldMap === 'function') { const _dw = drawWorldMap; drawWorldMap = function () { const r = _dw.apply(this, arguments); try { const cv = document.getElementById('wm-canvas'), L = l27CercaTiles(); if (!cv || !L.length || !G.mapOpen) return r;
        const meu = G.hd && G.hd.eu, visto = t => meu || G.dev || (G.fog && G.fog[t]); const S0 = new Map(L.filter(([t]) => visto(t))); if (!S0.size) return r;
        const x = cv.getContext('2d'), size = G.mapSize || cv.getBoundingClientRect().width, V = wmView(size), pedra = L[0][1]; x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
        const traco = () => { x.beginPath(); for (const [t] of S0) { const tx = t % MAP_W, ty = Math.floor(t / MAP_W), [ax, ay] = V.P(tx, ty); let liga = false; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const u = t + dy * MAP_W + dx; if (!S0.has(u)) continue; const [bx, by] = V.P(tx + dx, ty + dy); x.moveTo(ax, ay); x.lineTo(bx, by); liga = true; } if (!liga) { x.moveTo(ax, ay); x.lineTo(ax + 0.01, ay); } } x.stroke(); };
        const w = Math.max(1.6, Math.min(4, V.s * 0.9)); x.lineWidth = w + 1.6; x.strokeStyle = pedra ? 'rgba(42,26,10,0.8)' : 'rgba(240,226,190,0.75)'; traco(); x.lineWidth = w; x.strokeStyle = pedra ? '#e6dfcf' : '#5a3a1e'; traco(); x.restore(); } catch (e) { } return r; }; }

  /* 4 e 5. roda de emojis: construir (na Herdade) e seguir a estrada (a pé) */
  function l27PodeConstruir() { const me = G.me; return !!(me && !(me.fl || 0) && !me.bathing && !(G.cav && G.cav.id) && typeof hdDentro === 'function' && typeof hdOk === 'function' && hdOk() && hdDentro(me.x, me.y) && G.hd && G.hd.eu && (G.hd.passo | 0) >= 5 && typeof hd7Abrir === 'function'); }
  function l27PodePassear() { const me = G.me; return !!(me && !(me.fl || 0) && !(me.z || 0) && !me.bathing && !me.downed && !(G.cav && G.cav.id) && !G.carona && !(G.hdB && G.hdB.on) && typeof estradaEm === 'function' && WORLD.bld[tileAt(me.x, me.y)] < 0 && estradaEm(me.x, me.y)); }
  if (typeof emoteList === 'function') Nae.gancho('emoteList', 'lista27.roda', function (next) { const L = next().slice(); try {
      if (l27PodeConstruir() && !L.some(e => e.k === 'l27obra')) L.push(G.hdB && G.hdB.on ? { k: 'l27obra', n: 'Sair da construção', i: '🔨' } : { k: 'l27obra', n: 'Construir', i: '🔨' });
      if (!L.some(e => e.k === 'l27passeio')) { if (G.passeio) L.push({ k: 'l27passeio', n: 'Parar o passeio', i: '🛑' }); else if (l27PodePassear()) L.push({ k: 'l27passeio', n: 'Seguir a estrada', i: '🚶' }); } } catch (e) { } return L; }, 27702);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'lista27.roda', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && (it.k === 'l27obra' || it.k === 'l27passeio')) { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden');
        if (it.k === 'l27obra') { if (G.hdB && G.hdB.on) hd7Sair(); else { l27Para(); hd7Abrir(); } } else if (G.passeio) l27Para('🚶 Passeio encerrado.'); else l27Passeia(); return; } } return next(fire); }, 27702);

  /* 5. passeio a pé */
  function l27Para(txt) { if (!G.passeio) return; const P = G.passeio; G.passeio = null; if (G.path === P.path) { G.path = null; G.pathGoal = null; } if (txt && typeof showToast === 'function') showToast(txt); }
  function l27Rumo(me, v) { const a0 = Math.atan2(v[1], v[0]);
    for (const da of L27.giros) { const a = a0 + da, ux = Math.cos(a), uy = Math.sin(a); if (estradaEm(me.x + ux * 1.2, me.y + uy * 1.2) && estradaEm(me.x + ux * 2.2, me.y + uy * 2.2) && canStand(me.x + ux * 0.7, me.y + uy * 0.7, 0, 0.26) && WORLD.bld[tileAt(me.x + ux * 1.2, me.y + uy * 1.2)] < 0) return [ux, uy]; }
    /* curva fechada, entroncamento ou caminho de uma casa só: basta o chão logo à frente ser estrada */
    for (const da of L27.curvas) { const a = a0 + da, ux = Math.cos(a), uy = Math.sin(a); if (estradaEm(me.x + ux * 1.0, me.y + uy * 1.0) && canStand(me.x + ux * 0.6, me.y + uy * 0.6, 0, 0.26) && WORLD.bld[tileAt(me.x + ux * 1.0, me.y + uy * 1.0)] < 0) return [ux, uy]; }
    if (typeof l31Salto === 'function') return l31Salto(me, v, (x, y) => estradaEm(x, y) && WORLD.bld[tileAt(x, y)] < 0, (x, y) => canStand(x, y, 0, 0.26) && WORLD.bld[tileAt(x, y)] < 0);   /* lista 31: atravessa o vão até a estrada continuar */ return null; }
  function l27Passeia() { const me = G.me; if (!l27PodePassear()) { if (typeof showToast === 'function') showToast('Para passear, fique a pé em cima de uma estrada.'); return; }
    let v0 = [1, 0]; try { if (typeof dirVec === 'function') { const d = dirVec(me.dir); if (d && (d[0] || d[1])) { const n = Math.hypot(d[0], d[1]); v0 = [d[0] / n, d[1] / n]; } } } catch (e) { }
    let v = l27Rumo(me, v0); if (!v) for (const g of [Math.PI / 2, -Math.PI / 2, Math.PI]) { const a = Math.atan2(v0[1], v0[0]) + g; v = l27Rumo(me, [Math.cos(a), Math.sin(a)]); if (v) break; }
    if (!v) { if (typeof showToast === 'function') showToast('Daqui a estrada não segue para lado nenhum.'); return; }
    if (me.sit && typeof standUp === 'function') standUp(); G.passeio = { v, path: null, t0: performance.now() }; l27Passo(); if (typeof showToast === 'function') showToast('🚶 Passeio: seguindo a estrada. Tecla de andar ou clique encerra.'); }
  function l27Passo() { const P = G.passeio, me = G.me; if (!P) return; if (!me || me.downed || (me.fl || 0) || (G.cav && G.cav.id) || G.carona || (G.hdB && G.hdB.on)) { l27Para(); return; }
    if (P.path && G.path !== P.path) { G.passeio = null; if (!G.path && typeof showToast === 'function') showToast('🚶 Passeio encerrado.'); return; }   /* andou por conta própria, clicou no chão ou esbarrou */
    const agora = performance.now();
    if (P.largo) { const L = P.largo, R = L.rota, f = R[R.length - 1];   /* 16/12: atravessando um largo ou um entroncamento pela rota até a saída */
      { let bk = L.k, bd = 1e9; for (let i = L.k; i < R.length; i++) { const d = Math.hypot(R[i][0] - me.x, R[i][1] - me.y); if (d < bd) { bd = d; bk = i; } } L.k = bk; if (L.k < R.length - 1 && bd < 1.3) L.k++; }   /* o ponto da rota mais perto (o andar corta caminho em linha livre) */
      if (agora - L.t0 > 3000 + R.length * 700) { l27Para('🚶 A estrada acaba aqui.'); return; }
      const passou = (me.x - f[0]) * L.v[0] + (me.y - f[1]) * L.v[1] > -0.4 && Math.hypot(f[0] - me.x, f[1] - me.y) < 2.5;
      if (!passou) { const a = R[Math.min(R.length - 1, L.k + 1)]; P.path = [[a[0], a[1]], [f[0] + L.v[0] * 1.5, f[1] + L.v[1] * 1.5]]; G.path = P.path;   /* o 2º ponto (além da saída) evita que o caminho acabe entre um passo e outro, o que pareceria um clique */ G.pathGoal = null; return; }
      P.v = L.v; P.veio = R.slice(-8, -2); P.largo = null; P.hist = []; }
    if (l27Larg(tileAt(me.x, me.y)) < L27L.largo) P.ult = [me.x, me.y]; P.veio = P.veio || []; const ul = P.veio[P.veio.length - 1]; if (!ul || Math.hypot(ul[0] - me.x, ul[1] - me.y) >= 1) { P.veio.push([me.x, me.y]); if (P.veio.length > 8) P.veio.shift(); }
    const acaba = () => { const L = l27Largo(me.x, me.y, P.v, P.ult, P.veio.slice(0, -1)) || l27Largo(me.x, me.y, P.v, P.ult, P.veio.slice(0, -1), 3.2);   /* nada em frente: qualquer ramo que não seja o caminho por onde veio */ if (!L || L.rota.length < 2) { l27Para('🚶 A estrada acaba aqui.'); return; } P.largo = { rota: L.rota, v: L.v, k: 0, t0: agora }; P.hist = []; const a = L.rota[1], f = L.rota[L.rota.length - 1]; P.path = [[a[0], a[1]], [f[0] + L.v[0] * 1.5, f[1] + L.v[1] * 1.5]]; G.path = P.path; G.pathGoal = null; };
    const v = l27Rumo(me, P.v); if (!v) { acaba(); return; }
    P.hist = (P.hist || []).filter(h => agora - h[0] < 3200); if (P.hist.length && P.hist[0][1] * v[0] + P.hist[0][2] * v[1] < -0.7) { acaba(); return; }   /* deu meia-volta em 3 s: largo ou fim de linha */ P.hist.push([agora, v[0], v[1]]);
    P.v = v; P.path = [[me.x + v[0] * L27.passo, me.y + v[1] * L27.passo]]; G.path = P.path; G.pathGoal = null; }
  setInterval(() => { try { if (G.passeio) l27Passo(); } catch (e) { } }, L27.tick);
}
