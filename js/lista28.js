// ============================================================
//  LISTA 28 (09/12, v1.278.0) — a Herdade mais prática
//  1. Semear pela barra de construir (aba 🌾 Semear, js/herdade7.js): escolhe a planta pela miniatura e clica nos canteiros
//     vazios; vários cliques entram numa fila e o personagem vai de um em um. F num canteiro vazio e a roda de emojis
//     (🌾 Semear) abrem a barra já nessa aba.
//  2. Bicho que morre deixa o corpo no terreno por 3 dias, com a causa; e todo dia de fome avisa quem é da Herdade.
//  (No mesmo pedido, em outros arquivos: qualquer fonte de força move a Casa das Máquinas — herdade4.js; esteiras rolam e
//   mostram a carga também dentro da casa — herdade4.js/herdade3d.js; a casa sob o mouse é a do centro — herdade7/11;
//   domésticos plantam canteiros vazios com a semente do baú e não repetem a mesma tarefa — herdade12.js.)
// ============================================================
const L28 = { espera: 1800, corpoDias: 3, maxCorpos: 12 };

/* ================= SERVIDOR: corpos dos bichos ================= */
if (typeof Nae !== 'undefined' && typeof hdAnimDia === 'function') Nae.gancho('hdAnimDia', 'lista28.corpos', function (next, d) {
  const H = hdRec(); if (!H) return next(d); const antes = H.anim.map(an => ({ an, pos: (S.hdAnimPos || {})[an.id] })), inverno = seasonNow(gameNow() - ESTATE_DAY_MS).k === 'winter';
  const r = next(d);
  try { H.mortos = (H.mortos || []).filter(m => d - m.d < L28.corpoDias); const vivos = new Set(H.anim.map(an => an.id));
    for (const { an, pos } of antes) { if (vivos.has(an.id) || !(an.fome >= HD3A.morre)) continue; const E = HD3A.esp[an.k] || {}, semAbrigo = !H.obras.some(q => q.o === hdAbr(H, an.k));
      H.mortos.push({ id: an.id, k: an.k, v: an.v | 0, x: pos ? +pos.x.toFixed(1) : HD.porta[0] + 0.5, y: pos ? +pos.y.toFixed(1) : HD.porta[1] + 2.5, d, c: inverno && semAbrigo ? 'frio' : 'fome' }); }
    if (H.mortos.length > L28.maxCorpos) H.mortos = H.mortos.slice(-L28.maxCorpos);
    const fome = H.anim.filter(an => an.fome > 0), pior = fome.reduce((m, an) => Math.max(m, an.fome), 0);
    if (fome.length) for (const p of Object.values(S.players)) if (hdMembro(p, H)) tell(p, '🐾 ' + fome.length + ' bicho(s) da Herdade passaram fome hoje (o pior está há ' + pior + ' dia(s) sem comer; com ' + HD3A.morre + ' morre). Ponha comida no cocho: F no galinheiro, curral ou chiqueiro com palha, cevada, trigo, batata, cenoura, repolho, frutas ou maçã.');
    hdSalva(); } catch (e) { console.warn('lista28', e); }
  return r; }, 28801);
function l28Mortos() { const H = typeof hdRec === 'function' ? hdRec() : null, d = estDay(); return ((H && H.mortos) || []).filter(m => d - m.d < L28.corpoDias).map(m => [m.id, (HD3A.esp[m.k] || {}).mod || '', m.v | 0, Math.round(m.x * 10), Math.round(m.y * 10), d - m.d, m.c === 'frio' ? 1 : 0, (HD3A.esp[m.k] || {}).n || '']); }
if (typeof hdAnimMove === 'function' && typeof S !== 'undefined') { const _am = hdAnimMove; hdAnimMove = function (now) { const r = _am.apply(this, arguments);
    try { const L = l28Mortos(); if (L.length || S.l28Mandou) { S.l28Mandou = L.length; for (const p of Object.values(S.players)) if (!(p.fl || 0) && Math.abs(p.x - 628) < 45 && Math.abs(p.y - 636) < 45) Net.toOne(p.id, { t: 'hdmortos', l: L }); } } catch (e) { }
    return r; }; }

/* ================= CLIENTE ================= */
if (typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  /* ---- corpos no terreno ---- */
  const L28C = {};
  function l28Corpo(mod, v) { const key = mod + '|' + v; if (L28C[key]) return L28C[key]; const s = typeof natureSprite === 'function' ? natureSprite(mod, v) : null; if (!s || !s.c || s.c.width < 2) return null;
    const W = s.c.width, Hh = s.c.height, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
    x.save(); x.translate(W / 2, Hh * 0.62); x.rotate(Math.PI / 2); x.filter = 'grayscale(0.85) brightness(0.72)'; x.drawImage(s.c, -W / 2, -Hh / 2); x.restore();
    return (L28C[key] = { c, w: s.w, h: s.h, ax: s.w / 2, ay: s.h * 0.62 }); }
  function l28CorpoItens(items, ox, oy) { const M = G.hdMortos; if (!M || !M.length || !G.me || performance.now() - (G.hdMortosT || 0) > 6000) return;
    for (const [id, mod, v, x10, y10] of M) { const x = x10 / 10, y = y10 / 10, s = l28Corpo(mod, v); if (!s) continue; const p = iso(x, y); items.push({ d: x + y - 0.02, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); } }
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'lista28.corpos', function (next, items, ox, oy) { next(items, ox, oy); try { l28CorpoItens(items, ox, oy); } catch (e) { } }, 28802);
  /* o letreiro em cima do corpo (texto na tela, não no sprite, para ficar legível em qualquer zoom) */
  function l28Letreiros() { let box = document.getElementById('l28mortos'); const M = G.hdMortos, vale = M && M.length && G.started && G.me && !(G.me.fl || 0) && performance.now() - (G.hdMortosT || 0) < 6000 && typeof iso === 'function' && G.view;
    if (!vale) { if (box) box.remove(); return; } if (!box) { box = document.createElement('div'); box.id = 'l28mortos'; box.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:20'; document.body.appendChild(box); }
    let h = ''; for (const [id, mod, v, x10, y10, dias, frio, nome] of M) { const x = x10 / 10, y = y10 / 10; if (Math.hypot(x - G.me.x, y - G.me.y) > 9) continue; const p = iso(x, y), sx = (p.sx + G.view.ox) * SCALE, sy = (p.sy + G.view.oy) * SCALE - 14 * SCALE;
      h += '<div style="position:absolute;left:' + sx.toFixed(0) + 'px;top:' + sy.toFixed(0) + 'px;transform:translate(-50%,-100%);white-space:nowrap;font:12px Alegreya Sans,sans-serif;color:#f0d8d0;background:rgba(40,14,10,.78);border:1px solid #7a3a30;border-radius:8px;padding:1px 7px">☠ ' + String(nome).replace(/[&<>"]/g, '') + ' · morreu de ' + (frio ? 'frio e fome' : 'fome') + (dias ? ' há ' + dias + ' dia(s)' : ' hoje') + '</div>'; }
    box.innerHTML = h; }
  setInterval(() => { try { l28Letreiros(); } catch (e) { } }, 120);
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'lista28.progEvent', function (next, m, now) { if (m && m.t === 'hdmortos') { G.hdMortos = m.l || []; G.hdMortosT = performance.now(); return true; } return next(m, now); }, 28803);

  /* ---- semear: fila de canteiros ---- */
  function l28Pode() { const me = G.me; return !!(me && !(me.fl || 0) && !me.bathing && !(G.cav && G.cav.id) && typeof hdDentro === 'function' && typeof hdOk === 'function' && hdOk() && hdDentro(me.x, me.y) && G.hd && G.hd.eu && (G.hd.passo | 0) >= 4 && typeof hd7Abrir === 'function'); }
  function l28Vazios() { let n = 0; if (typeof HD_FOTO !== 'undefined') for (const i in HD_FOTO) if (HD_FOTO[i][0] === 'hdcant' && HD_FOTO[i][1] === 0) n++; return n; }
  function l28AbrirSemear() { if (!l28Pode()) return false; hd7Abrir(); const B = G.hdB; if (!B || !B.on) return false; B.aba = 'sem'; B.mov = null; B.sel = null;
    /* já deixa na mão a primeira planta da estação de que há semente */
    try { const L = hd7Itens().filter(q => q.tipo === 'semear' && hd7Tem(q.need)), pura = q => Object.keys(q.need).every(s => /^(sem_|muda_)/.test(s)); const it = L.find(q => !q.fora && pura(q)) || L.find(q => !q.fora) || L.find(pura) || L[0]; if (it) B.sel = it; } catch (e) { }
    hd7Barra(); return true; }
  function l28Limpa() { if (G.l28) { G.l28.f.length = 0; G.l28.andando = false; } }
  if (typeof hd7Ir === 'function') { const _ir = hd7Ir; hd7Ir = function (msg, i) { if (!msg || msg.a !== 'semear') return _ir.apply(this, arguments);
      const Q = G.l28 = G.l28 || { f: [], t: 0, andando: false }; if (Q.f.some(q => q.i === i)) return; Q.f.push({ msg, i }); Q.ir = _ir; if (Q.f.length > 1 && typeof showToast === 'function') showToast('🌾 ' + Q.f.length + ' canteiros na fila.'); }; }
  if (typeof hd7Sair === 'function') { const _sa = hd7Sair; hd7Sair = function () { l28Limpa(); return _sa.apply(this, arguments); }; }
  setInterval(() => { try { const Q = G.l28; if (!Q || (!Q.f.length && !Q.andando)) return; if (Q.f.length && Q.f[0].peca) return;   /* peças de uma linha: a fila de montagem cuida (mais abaixo) */ const now = performance.now();
      if (G.keys && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => G.keys.has(k))) { l28Limpa(); G.hd7Pend = null; return; }   /* andou com o teclado: larga a fila */
      if (G.hd7Pend) { Q.andando = true; return; } if (Q.andando) { Q.andando = false; Q.t = now; }
      if (now - Q.t < L28.espera) return; const nx = Q.f.shift(); if (!nx) return; const F = HD_FOTO[nx.i]; if (!F || F[0] !== 'hdcant' || F[1] !== 0) return;
      const C = HD2.cult[nx.msg.cult]; if (C && !hd7Tem(C.sem)) { l28Limpa(); if (typeof showToast === 'function') showToast('Acabaram as sementes de ' + C.n.toLowerCase() + '.'); if (typeof hd7Barra === 'function') hd7Barra(); return; }
      Q.ir(nx.msg, nx.i); if (G.hd7Pend) Q.andando = true; else Q.t = now; setTimeout(() => { try { if (G.hdB && G.hdB.on) hd7Barra(); } catch (e) { } }, L28.espera + 200); } catch (e) { } }, 150);
  /* F num canteiro vazio: em vez do painel de botões, a barra na aba Semear (os vasos da estufa continuam no painel) */
  if (typeof hdSemPainel === 'function') { const _sp = hdSemPainel; hdSemPainel = function (m) { if (m && m.vaso == null && l28AbrirSemear()) return; return _sp.apply(this, arguments); }; }
  /* roda de emojis */
  if (typeof emoteList === 'function') Nae.gancho('emoteList', 'lista28.roda', function (next) { const L = next().slice(); try { if (l28Pode() && l28Vazios() > 0 && !(G.hdB && G.hdB.on && G.hdB.aba === 'sem') && !L.some(e => e.k === 'l28semear')) L.push({ k: 'l28semear', n: 'Semear', i: '🌾' }); } catch (e) { } return L; }, 28804);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'lista28.roda', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && it.k === 'l28semear') { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); if (typeof l27Para === 'function') try { l27Para(); } catch (e) { } l28AbrirSemear(); return; } } return next(fire); }, 28804);
}

/* ================= LINHAS PRONTAS (aba Máquinas) =================
   Exemplos de sequências que funcionam, testados em tools/testes/l28test.js. Cada peça: [tipo, dx, dy, frente], com a linha
   virada para o leste (frente 0 leste, 1 sul, 2 oeste, 3 norte). Toda peça empurra o que faz para a casa da FRENTE; a máquina
   recebe por qualquer lado; peças coladas dispensam esteira. */
const L28_LINHAS = [
  { k: 'farinha', n: 'Farinha', poe: 'trigo', sai: 'farinha', p: [['entrada', 0, 0, 0], ['debulha', 1, 0, 0], ['mo', 2, 0, 0], ['saida', 3, 0, 0]], txt: 'Quatro peças coladas em fila, sem esteira. A palha fica na debulhadora (F nela recolhe).' },
  { k: 'pao', n: 'Pão', poe: 'trigo (e lenha no forno)', sai: 'pão', p: [['entrada', 0, 0, 0], ['debulha', 1, 0, 0], ['mo', 2, 0, 0], ['forno', 3, 0, 0], ['saida', 4, 0, 0]], txt: 'Cinco em fila. O forno não usa força: F nele com lenha na mochila.' },
  { k: 'paou', n: 'Pão em duas fileiras', poe: 'trigo (e lenha no forno)', sai: 'pão', p: [['entrada', 0, 0, 0], ['debulha', 1, 0, 0], ['esteira', 2, 0, 1], ['mo', 2, 1, 2], ['forno', 1, 1, 2], ['saida', 0, 1, 2]], txt: 'Cabe em 3 por 2 casas: a esteira faz a curva e a fileira de baixo volta para o começo.' },
  { k: 'tabua', n: 'Tábuas', poe: 'toras', sai: 'tábuas', p: [['entrada', 0, 0, 0], ['serra', 1, 0, 0], ['saida', 2, 0, 0]], txt: 'Três peças coladas. Cada tora vira 2 tábuas.' },
  { k: 'longe', n: 'Com esteiras', poe: 'trigo', sai: 'grão', p: [['entrada', 0, 0, 0], ['esteira', 1, 0, 0], ['debulha', 2, 0, 0], ['esteira', 3, 0, 0], ['saida', 4, 0, 0]], txt: 'Quando as peças ficam afastadas, a esteira leva de uma à outra (um item por casa).' }];
function l28Gira(dx, dy, d) { for (let k = 0; k < (d & 3); k++) [dx, dy] = [-dy, dx]; return [dx, dy]; }
/* as peças da linha postas a partir da casa i, girada d vezes: [{ t, i, d }] */
function l28LinhaPecas(ln, i, d) { const x = i % MAP_W, y = Math.floor(i / MAP_W); return ln.p.map(([t, dx, dy, pd]) => { const [rx, ry] = l28Gira(dx, dy, d); return { t, i: (y + ry) * MAP_W + x + rx, d: (pd + d) & 3 }; }); }
function l28LinhaCusto(ln) { const N = {}; for (const [t] of ln.p) for (const [k, n] of Object.entries(HD4.pecas[t].need || {})) N[k] = (N[k] || 0) + n; return N; }

if (typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined' && typeof HD4 !== 'undefined') {
  const nomeK = k => ((typeof LOOT !== 'undefined' && LOOT[k] && LOOT[k].name) || k).toLowerCase(), custoTxt = N => Object.entries(N).map(([k, n]) => n + ' ' + nomeK(k)).join(', ');
  const SETA = ['→', '↓', '←', '↑'], temFrente = t => { const D = HD4.pecas[t]; return !!D && (t === 'entrada' || t === 'esteira' || t === 'divisor' || !!D.rec || !!D.rc); };
  function l28LinhaItem(ln) { const N = l28LinhaCusto(ln); return { id: 'ln_' + ln.k, tipo: 'linha', linha: ln, n: 'Linha: ' + ln.n, aba: 'maq', gira: 1, need: N, custo: custoTxt(N), dica: ln.txt }; }
  /* a barra aceita a linha como uma peça só */
  if (typeof hd7Tiles === 'function') { const _t = hd7Tiles; hd7Tiles = function (it, i, d) { if (it && it.tipo === 'linha') return l28LinhaPecas(it.linha, i, d).map(q => q.i); return _t.apply(this, arguments); }; }
  if (typeof hd7Cabe === 'function') { const _c = hd7Cabe; hd7Cabe = function (it, i, d, ign) { if (it && it.tipo === 'linha') { const P = l28LinhaPecas(it.linha, i, d), itens = hd7Itens(); return P.every(q => { const pc = itens.find(a => a.tipo === 'peca' && a.id === q.t); return !!pc && _c(pc, q.i, q.d); }); } return _c.apply(this, arguments); }; }
  if (typeof hd7Msg === 'function') { const _m = hd7Msg; hd7Msg = function (it, i, d) { if (it && it.tipo === 'linha' && !(G.hdB && G.hdB.mov)) return { t: 'hd', a: 'l28linha', k: it.linha.k, i, d: d & 3 }; return _m.apply(this, arguments); }; }
  /* fila única: semear (lista28 acima) e montar a linha, peça por peça */
  if (typeof hd7Ir === 'function') { const _ir2 = hd7Ir; hd7Ir = function (msg, i) { if (!msg || msg.a !== 'l28linha') return _ir2.apply(this, arguments);
      const ln = L28_LINHAS.find(q => q.k === msg.k); if (!ln) return; const Q = G.l28 = G.l28 || { f: [], t: 0, andando: false }; Q.ir = Q.ir || _ir2; Q.irBase = _ir2;
      for (const q of l28LinhaPecas(ln, i, msg.d)) Q.f.push({ msg: { t: 'hd', a: 'mqfaz', pc: q.t, i: q.i, d: q.d }, i: q.i, peca: 1 });
      if (G.hdB) { G.hdB.sel = null; G.hdB.mov = null; } if (typeof showToast === 'function') showToast('⚙ Montando a linha ' + ln.n + ': ' + ln.p.length + ' peças, uma por vez.'); setTimeout(() => { try { hd7Barra(); } catch (e) { } }, 100); }; }
  /* as peças da fila de montagem: espera cada uma ficar pronta antes da próxima */
  setInterval(() => { try { const Q = G.l28; if (!Q || !Q.f.length || !Q.f[0].peca) return; const now = performance.now();
      if (G.keys && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => G.keys.has(k))) { Q.f.length = 0; Q.cur = null; G.hd7Pend = null; return; }
      if (Q.cur) { if (G.hd7Pend) return; if (!Q.cur.t) Q.cur.t = now; if (!HD_FOTO[Q.cur.i] && now - Q.cur.t < 7000) return; Q.f.shift(); Q.cur = null; if (G.hdB && G.hdB.on) hd7Barra(); return; }
      const nx = Q.f[0]; if (HD_FOTO[nx.i]) { Q.f.shift(); return; } (Q.irBase || Q.ir)(nx.msg, nx.i); Q.cur = { i: nx.i, t: G.hd7Pend ? 0 : now }; } catch (e) { } }, 160);
  /* planta fantasma da linha inteira e as setas de frente no modo construir */
  const L28S = {};
  function l28Seta(d, cor) { const key = d + cor; if (L28S[key]) return L28S[key]; const c = document.createElement('canvas'); c.width = 44; c.height = 32; const x = c.getContext('2d'), [dx, dy] = HD4_DIR[d & 3], vx = (dx - dy) * 2, vy = (dx + dy), L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L, px = -uy, py = ux;
    x.translate(22, 16); x.beginPath(); x.moveTo(ux * 14, uy * 14); x.lineTo(ux * 2 + px * 8, uy * 2 + py * 8); x.lineTo(ux * 2 + px * 3, uy * 2 + py * 3); x.lineTo(-ux * 12 + px * 3, -uy * 12 + py * 3); x.lineTo(-ux * 12 - px * 3, -uy * 12 - py * 3); x.lineTo(ux * 2 - px * 3, uy * 2 - py * 3); x.lineTo(ux * 2 - px * 8, uy * 2 - py * 8); x.closePath();
    x.fillStyle = cor; x.strokeStyle = '#1c140a'; x.lineWidth = 2; x.stroke(); x.fill(); return (L28S[key] = { c, w: 22, h: 16, ax: 11, ay: 8 }); }
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'lista28.linha', function (next, items, ox, oy) { next(items, ox, oy); try { const B = G.hdB; if (!B || !B.on || !G.me) return;
      const dentro = !!(typeof hdCasaBi === 'function' && !(G.me.fl || 0) && hdCasaBi(bldAt(G.me.rx, G.me.ry))), seta = (x, y, d, cor) => { const p = iso(x, y), casa = typeof hdCasaBi === 'function' && hdCasaBi(WORLD.bld[y * MAP_W + x]); if (casa && !dentro) return; items.push({ d: x + y + 0.6, k: 0, o: O.HDPROTO, x, y, sx: p.sx + ox, sy: p.sy + oy - 30, spr: l28Seta(d, cor), inside: !!casa }); };
      /* frente de cada peça pronta (aba Máquinas ou peça de máquina na mão) */
      if (B.aba === 'maq' || (B.sel && (B.sel.tipo === 'peca' || B.sel.tipo === 'linha'))) for (const k in HD_FOTO) { const F = HD_FOTO[k]; if (!/^hdm_/.test(F[0])) continue; const t = Object.keys(HD4.pecas).find(q => HD4.pecas[q].mod === F[0]); if (!t || !temFrente(t)) continue; seta(k % MAP_W, Math.floor(k / MAP_W), Math.floor(F[1] / 10) & 3, '#f0c040'); }
      if (!B.sel || B.mi == null) return;
      if (B.sel.tipo === 'peca' && temFrente(B.sel.id)) seta(B.mi % MAP_W, Math.floor(B.mi / MAP_W), B.d & 3, '#8fe08a');
      if (B.sel.tipo !== 'linha') return; const okk = hd7Cabe(B.sel, B.mi, B.d) && hd7Tem(B.sel.need);
      for (const q of l28LinhaPecas(B.sel.linha, B.mi, B.d)) { const x = q.i % MAP_W, y = Math.floor(q.i / MAP_W), p = iso(x, y), s = natureSprite(HD4.pecas[q.t].mod, q.d * 10);
        items.push({ d: x + y + 0.03, k: 0, o: O.HDPROTO, x, y, sx: p.sx + ox, sy: p.sy + oy, spr: s || undefined, inside: !!(typeof hdCasaBi === 'function' && hdCasaBi(WORLD.bld[q.i]) && dentro), ghost: okk ? 1 : 2, tiles: [[x, y]] }); if (temFrente(q.t)) seta(x, y, q.d, '#8fe08a'); } } catch (e) { } }, 28806);
  /* painel dos exemplos */
  function l28Linhas() { let d = document.getElementById('l28linhas'); if (d) { d.remove(); return; } const t = document.getElementById('hd11tut'); if (t) t.remove();
    d = document.createElement('div'); d.id = 'l28linhas'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,780px);max-height:80vh;overflow:auto;padding:0 0 10px';
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let h = '<div class="gp-head"><span>📋 Linhas prontas: sequências que funcionam</span><button class="gp-x">✕</button></div>';
    h += '<div class="est-cost" style="margin:8px 12px;line-height:1.5"><b>A regra é uma só:</b> toda peça empurra o que faz para a casa da <b>frente</b> (a seta amarela em cima dela no modo construir; <b>R</b> gira). O <b>baú de entrada</b> solta um item por segundo; a <b>máquina</b> recebe por qualquer lado e solta o produto pela frente; o <b>baú de saída</b> guarda. Peças <b>coladas</b> não precisam de esteira; a <b>esteira</b> só serve para ligar peças afastadas ou fazer curva. Ponha no baú de entrada só o que a primeira máquina usa: item errado trava a linha.</div>';
    for (const ln of L28_LINHAS) { const N = l28LinhaCusto(ln), tem = hd7Tem(N), W = Math.max(...ln.p.map(q => q[1])) + 1, Hh = Math.max(...ln.p.map(q => q[2])) + 1;
      let g = '<div style="display:grid;grid-template-columns:repeat(' + W + ',92px);gap:4px;flex:0 0 auto">'; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const q = ln.p.find(a => a[1] === x && a[2] === y);
          g += q ? '<div style="position:relative;width:92px;text-align:center;background:#1a140d;border:1px solid #4a3a24;border-radius:8px;padding:2px 0 3px"><canvas data-l28f="' + HD4.pecas[q[0]].mod + '|' + (q[3] * 10) + '" width="88" height="58" style="display:block;margin:0 auto;width:88px;height:58px"></canvas><small style="display:block;font-size:11px;line-height:1.15;color:#e6dcc6">' + esc(HD4.pecas[q[0]].n) + '</small>' + (temFrente(q[0]) ? '<b style="position:absolute;right:3px;top:0;color:#f0c040;font-size:17px">' + SETA[q[3]] + '</b>' : '') + '</div>' : '<div></div>'; } g += '</div>';
      h += '<div style="margin:8px 12px;padding:8px 10px;border:1px solid #6a5434;border-radius:10px;background:#2a2218"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">' + g + '<div style="flex:1;min-width:200px;color:#e6dcc6;font-size:14px;line-height:1.45"><b style="color:#f4e8c8;font-size:15px">' + esc(ln.n) + '</b><br>Entra: <b>' + esc(ln.poe) + '</b> · Sai: <b>' + esc(ln.sai) + '</b><br>' + esc(ln.txt) + '<br><small style="color:' + (tem ? '#c8b890' : '#e08a6a') + '">Custa: ' + esc(custoTxt(N)) + (tem ? '' : ' (falta material)') + '</small><br><button class="gp-btn sm" data-l28ln="' + ln.k + '" style="margin-top:4px">🔨 Montar esta linha</button></div></div></div>'; }
    h += '<div class="gp-note" style="margin:6px 12px">Visto de cima: a seta mostra para onde cada peça empurra. <b>Montar esta linha</b> põe a planta inteira na mão: leve até um lugar livre dentro da Casa das Máquinas (<b>R</b> gira a linha toda) e clique; o personagem monta peça por peça. As máquinas ainda precisam de uma <b>fonte de força</b> em qualquer lugar da Herdade (roda d’água no riacho, moinho ou roda de tração).</div>';
    d.innerHTML = h; document.body.appendChild(d); d.addEventListener('mousedown', ev => ev.stopPropagation()); d.querySelector('.gp-x').onclick = () => d.remove();
    d.querySelectorAll('[data-l28ln]').forEach(bt => bt.onclick = () => { const ln = L28_LINHAS.find(q => q.k === bt.dataset.l28ln); d.remove(); if (!ln) return; if (!(G.hdB && G.hdB.on)) hd7Abrir(); const B = G.hdB; if (!B || !B.on) return; B.aba = 'maq'; B.mov = null; B.sel = l28LinhaItem(ln); B.d = 0; hd7Barra(); if (typeof showToast === 'function') showToast('Linha ' + ln.n + ' na mão: leve para dentro da Casa das Máquinas, R gira, clique monta.'); });
    l28Figs(); }
  function l28Figs() { const d = document.getElementById('l28linhas'); if (!d) return; let falta = false; for (const cv of d.querySelectorAll('canvas[data-l28f]')) { if (cv._ok) continue; const [k, v] = cv.dataset.l28f.split('|'); let s = null; try { if (typeof R3 !== 'undefined') R3.canWait = true; if (typeof S3 !== 'undefined') S3.budget = Math.max(S3.budget || 0, 2); s = natureSprite(k, +v); } catch (e) { }
      const x = cv.getContext('2d'); x.clearRect(0, 0, 88, 58); if (s && s.c && s.c.width > 1) { const z = Math.min(84 / s.c.width, 54 / s.c.height, 1.6); x.drawImage(s.c, (88 - s.c.width * z) / 2, (58 - s.c.height * z) / 2, s.c.width * z, s.c.height * z); cv._ok = 1; } else falta = true; } if (falta) setTimeout(l28Figs, 600); }
  /* botão na aba Máquinas, ao lado do Como funciona */
  if (typeof hd7Barra === 'function') { const _br = hd7Barra; hd7Barra = function () { _br(); try { const b = document.getElementById('hd7bar'), B = G.hdB; if (!b || !B || !B.on || B.aba !== 'maq' || b.querySelector('[data-l28b]')) return;
      const bt = document.createElement('button'); bt.dataset.l28b = '1'; bt.textContent = '📋 Linhas prontas'; bt.style.cssText = 'font:inherit;padding:3px 10px;border-radius:8px;border:1px solid #e8b84a;cursor:pointer;background:#3a2e1a;color:#f4e8c8;margin-left:6px'; bt.onclick = ev => { ev.stopPropagation(); l28Linhas(); };
      const ref = b.querySelector('[data-hd11]') || b.querySelector('[data-aba="esc"]'); if (ref && ref.parentNode) ref.parentNode.insertBefore(bt, ref.nextSibling); else b.appendChild(bt);
      if (B.sel && B.sel.tipo === 'linha') { const nota = b.lastElementChild; if (nota) nota.innerHTML = '<b style="color:#efe6d6">' + B.sel.n + '</b>: ' + B.sel.dica + ' · custa ' + B.sel.custo + ' · leve para dentro da Casa das Máquinas e clique · <b>R</b> gira a linha toda · clique direito solta'; } } catch (e) { } }; }
}
