// ============================================================
//  HERDADE DA BAÍA — MARTELO DE CONSTRUÇÃO (v1.241.0, lista 21): o modo de construir com a planta à vista.
//  O martelo vem no baú do tio (quem já tinha a herdade ganha um). Usar o martelo (mochila) ou o botão do painel abre o
//  modo construção: uma barra com tudo o que dá para construir, em fichas ilustradas com o custo; escolhida a peça, a
//  planta semitransparente segue o mouse (verde = cabe, vermelho = não), R gira as máquinas, o clique constrói (longe, o
//  herói anda até lá e martela) e a peça fica na mão para repetir. Clique direito numa peça pronta: desmontar (devolve
//  metade) — e, nas próximas versões, melhorar. Esc ou clique direito no vazio sai.
// ============================================================
const HD7 = { preco: 15, alcance: 1.9, volta: 0.5,
  spr: { poco: null, compost: 'hdcompost', espant: 'hdespant', estufa: 'hdestufa', galinheiro: 'hdgalinheiro', curral: 'hdcurral', colmeia: 'hdcolmeia', carroca: 'hdcarroca' },
  abas: [['lav', '🌱 Lavoura'], ['ani', '🐔 Animais'], ['maq', '⚙ Máquinas'], ['esc', '🛒 Escoamento']],
  aba: { cant: 'lav', poco: 'lav', compost: 'lav', espant: 'lav', estufa: 'lav', colmeia: 'ani', galinheiro: 'ani', curral: 'ani', carroca: 'esc' },
  dica: { cant: 'Terra arada para semear (precisa da enxada).', poco: 'Enche o regador.', compost: 'Palha e restos viram adubo.', espant: 'Espanta metade das pragas em volta.', estufa: '4 vasos que crescem até no inverno.', colmeia: 'Mel e cera de tempos em tempos.', galinheiro: 'Abrigo das galinhas.', curral: 'Abrigo de ovelhas, cabras e porcos.', carroca: 'Leva a produção para vender.' } };
if (typeof LOOT !== 'undefined') LOOT.martelo = { name: 'Martelo de Construção', price: HD7.preco, icon: '🔨', color: '#b08a58', tool: 1, kg: 1, desc: 'Na Herdade da Baía: clique para abrir o modo construção. A planta segue o mouse; R gira; clique constrói; clique direito numa peça pronta desmonta.' };
if (typeof INV_TOYS !== 'undefined') INV_TOYS.martelo = 1;
if (typeof TRADE !== 'undefined' && TRADE.merchant && TRADE.merchant.sell) TRADE.merchant.sell.martelo = 3;   /* o Empório do Borin vende */

/* ================= SERVIDOR ================= */
/* quem já tinha a herdade ganha o martelo no baú */
if (typeof Nae !== 'undefined' && typeof hdApply === 'function') Nae.gancho('hdApply', 'herdade7.martelo', function (next) { const r = next(); try { const H = hdRec(); if (H && H.dono && !H.v241) { H.v241 = 1; H.bau = H.bau || {}; H.bau.martelo = (H.bau.martelo || 0) + 1; hdSalva(); } else if (H && !H.dono) H.v241 = 1; } catch (e) { } return r; }, 210);
/* usar o martelo: abre o modo construção no cliente */
if (typeof useItem === 'function' && typeof Nae !== 'undefined') Nae.gancho('useItem', 'herdade7.usar', function (next, p, k) { if (k === 'martelo') { Net.toOne(p.id, { t: 'hdmartelo' }); return; } return next(p, k); }, 35863);
/* desmontar uma obra (as máquinas já tinham o mqtira): devolve metade do material */
function hd7Tira(p, m, H) { const i = m.i | 0, ob = H.obras.find(o => o.i === i); if (!ob) return true; const D = HD2.obras[ob.o]; if (dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 2.8) { tell(p, 'Chegue mais perto para desmontar.'); return true; }
  if ((ob.o === 'galinheiro' || ob.o === 'curral' || ob.o === 'chiqueiro') && (H.anim || []).some(an => HD3A.esp[an.k] && hdAbr(H, an.k) === ob.o)) { tell(p, 'Ainda há animais que dependem desse abrigo: venda ou leve os animais antes.'); return true; }
  if (ob.o === 'carroca') { const E = typeof hd6Rec === 'function' ? hd6Rec() : null; if (E && (E.puxa || hd6Tot(E.carga))) { tell(p, 'Esvazie e estacione a carroça antes de desmontar.'); return true; } }
  if (ob.o === 'compost' && H.comp && H.comp[i] && (H.comp[i].n || H.comp[i].pronto)) { tell(p, 'Tire o adubo e os restos da composteira antes.'); return true; }
  hdObra(p, 1800, 'chop', () => { const k = H.obras.indexOf(ob); if (k < 0) return; H.obras.splice(k, 1); for (const t of hdObraTiles(ob.o, i)) hdTira(t); if (H.colm) delete H.colm[i]; if (H.comp) delete H.comp[i];
    const volta = {}; for (const [q, n] of Object.entries((D && D.need) || {})) volta[q] = Math.ceil(n * HD7.volta); hdDar(p, volta); sendStat(p); hdApply(); hdSalva(); hdInfo(p); tell(p, '🔨 ' + (D ? D.n : 'Obra') + ' desmontad' + (/a$/.test(D ? D.n : '') ? 'a' : 'o') + ': voltou metade do material.'); }); return true; }
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade7.tira', function (next, p, m, H) { if (m && m.a === 'obratira') { if (!hdMembro(p, H)) return true; return hd7Tira(p, m, H); } return next(p, m, H); }, 350);

/* ================= CLIENTE ================= */
function hd7Itens() { const L = []; const need = N => Object.entries(N || {}).map(([k, n]) => n + ' ' + ((LOOT[k] && LOOT[k].name) || k).toLowerCase()).join(', ');
  L.push({ id: 'cant', tipo: 'arar', n: 'Canteiro', aba: 'lav', custo: 'enxada', spr: ['hdcant', 0], dica: HD7.dica.cant });
  for (const [o, D] of Object.entries(typeof HD2 !== 'undefined' ? HD2.obras : {})) L.push({ id: o, tipo: 'obra', n: D.n, aba: HD7.aba[o] || 'lav', custo: need(D.need) + (D.ouro ? ' + ' + D.ouro + ' de ouro' : ''), need: D.need, ouro: D.ouro, spr: HD7.spr[o] ? [HD7.spr[o], 0] : null, obj: o === 'poco' ? O.WELL : null, dica: HD7.dica[o] || '', max: D.max });
  for (const [t, D] of Object.entries(typeof HD4 !== 'undefined' ? HD4.pecas : {})) L.push({ id: t, tipo: 'peca', n: D.n, aba: 'maq', custo: need(D.need), need: D.need, spr: [D.mod, 0], gira: 1, agua: D.agua, areia: D.areia, liv: D.liv, dica: D.fonte ? 'Fonte de força.' : D.forca ? 'Máquina: pede ' + D.forca + ' de força.' : D.lenha ? 'Máquina a lenha.' : '' });
  return L; }
const hd7Tem = N => Object.entries(N || {}).every(([k, n]) => ((G.me.inv || {})[k] || 0) >= n);
function hd7Tiles(it, i) { return it.tipo === 'obra' && typeof hdObraTiles === 'function' ? hdObraTiles(it.id, i) : [i]; }
function hd7Cabe(it, i) { if (!it) return false; if (it.tipo === 'peca' && typeof hd9TetoFalta === 'function') { if (hd9TetoFalta(it.id, i)) return false; if (typeof hdMaqBi === 'function' && hdMaqBi(WORLD.bld[i])) return WORLD.obj[i] === O.NONE && !HD_FOTO[i]; }   /* v1.250: máquinas dentro da Casa das Máquinas */ const livre = t => { const x = t % MAP_W, y = Math.floor(t / MAP_W); return !(typeof hdReservado === 'function' && hdReservado(t)) && hdDentro(x, y) && WORLD.obj[t] === O.NONE && WORLD.bld[t] < 0 && !HD_FOTO[t]; };
  const riacho = t => typeof hd4NoRiacho === 'function' && hd4NoRiacho(t);
  if (it.agua) return riacho(i) && !HD_FOTO[i]; if (it.areia) return livre(i) && WORLD.ground[i] === T.SAND;
  return hd7Tiles(it, i).every(t => livre(t) && [T.GRASS, T.DIRT, T.FOREST].concat(it.tipo === 'arar' ? [] : [T.SAND]).includes(WORLD.ground[t]) && !riacho(t)); }
function hd7Sprite(it, d) { if (!it) return null; if (it.obj != null && typeof objSprite === 'function') return objSprite(it.obj, 0, 0); if (!it.spr || typeof natureSprite !== 'function') return null; return natureSprite(it.spr[0], it.gira ? (d & 3) * 10 : it.spr[1]); }
function hd7Msg(it, i, d) { return it.tipo === 'arar' ? { t: 'hd', a: 'arar', i } : it.tipo === 'obra' ? { t: 'hd', a: 'obra', o: it.id, i } : { t: 'hd', a: 'mqfaz', pc: it.id, i, d: d & 3 }; }
function hd7Ir(msg, i) { const me = G.me, x = (i % MAP_W) + 0.5, y = Math.floor(i / MAP_W) + 0.5; G.hdSemPainel = performance.now() + 20000;   /* lista 26: obra pelo martelo não abre o painel da Herdade */ if (Math.hypot(me.x - x, me.y - y) <= HD7.alcance) { Net.send(msg); return; } G.path = typeof findPath === 'function' ? findPath(me.x, me.y, x, y, me.z || 0, 1) : null; G.hd7Pend = { msg, x, y, t: performance.now() }; }
function hd7Sair() { if (!G.hdB) return; G.hdB.on = false; G.hdB.sel = null; const b = document.getElementById('hd7bar'); if (b) b.remove(); const m = document.getElementById('hd7menu'); if (m) m.remove(); }
function hd7Abrir() { if (typeof hdOk !== 'function' || !hdOk() || !G.me) return; if (!(G.hd && G.hd.eu)) { if (typeof showToast === 'function') showToast('O martelo constrói na Herdade da Baía, para o dono e os sócios.'); return; } if (!hdDentro(G.me.x, G.me.y)) { if (typeof showToast === 'function') showToast('Entre na cerca da Herdade para construir.'); return; }
  G.hdB = G.hdB || { aba: 'lav', d: 0 }; G.hdB.on = true; G.hdB.sel = null; hd7Barra(); }
function hd7Barra() { let b = document.getElementById('hd7bar'); const B = G.hdB; if (!B || !B.on) { if (b) b.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'hd7bar'; document.body.appendChild(b);
    b.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:55;background:rgba(24,19,13,.92);border:1px solid #6a5434;border-radius:12px;padding:8px 10px;color:#efe6d6;font:14px Alegreya Sans,sans-serif;max-width:min(96vw,900px);box-shadow:0 6px 24px rgba(0,0,0,.5)';
    b.addEventListener('mousedown', ev => ev.stopPropagation()); b.addEventListener('click', ev => { const t = ev.target.closest('[data-aba],[data-it],[data-x]'); if (!t) return; if (t.dataset.x) { hd7Sair(); return; } if (t.dataset.aba) { B.aba = t.dataset.aba; B.sel = null; hd7Barra(); return; } const it = hd7Itens().find(q => q.id === t.dataset.it); B.sel = B.sel && B.sel.id === it.id ? null : it; hd7Barra(); }); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), L = hd7Itens().filter(q => q.aba === B.aba), sel = B.sel;
  let h = '<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><b style="margin-right:6px">🔨 Construir</b>' + HD7.abas.map(([k, n]) => '<button data-aba="' + k + '" style="font:inherit;padding:3px 10px;border-radius:8px;border:1px solid #6a5434;cursor:pointer;background:' + (k === B.aba ? '#e8b84a;color:#1c1812' : '#2e261a;color:#efe6d6') + '">' + n + '</button>').join('') + '<span style="flex:1"></span><button data-x="1" style="font:inherit;padding:3px 10px;border-radius:8px;border:1px solid #6a5434;background:#2e261a;color:#efe6d6;cursor:pointer">Sair (Esc)</button></div>';
  h += '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin;scrollbar-color:#6a5434 #2a2218">' + L.map(it => { const falta = it.need && !hd7Tem(it.need); return '<button data-it="' + it.id + '" title="' + esc(it.dica) + '" style="font:inherit;flex:0 0 auto;width:104px;padding:5px 4px;border-radius:10px;cursor:pointer;text-align:center;border:2px solid ' + (sel && sel.id === it.id ? '#e8b84a' : '#4a3c28') + ';background:#2a2218;color:' + (falta ? '#a89a84' : '#efe6d6') + '"><canvas data-cv="' + it.id + '" width="92" height="64" style="display:block;margin:0 auto 2px;width:92px;height:64px"></canvas><b style="display:block;font-size:13px;line-height:1.15">' + esc(it.n) + '</b><small style="display:block;font-size:11px;line-height:1.2;color:' + (falta ? '#e08a6a' : '#c8b890') + '">' + esc(it.liv ? 'planta: ' + it.liv : it.custo) + '</small></button>'; }).join('') + '</div>';
  h += '<div style="margin-top:6px;font-size:12px;color:#c8b890">' + (sel ? '<b style="color:#efe6d6">' + esc(sel.n) + '</b>: ' + esc(sel.dica) + ' · mova o mouse e clique para construir' + (sel.gira ? ' · <b>R</b> gira' : '') + ' · clique direito solta a peça' : 'Escolha uma peça. Clique direito numa peça pronta: desmontar.') + '</div>';
  b.innerHTML = h; hd7Fichas(); }
/* miniaturas: a foto do próprio modelo, desenhada quando fica pronta */
function hd7Fichas() { const b = document.getElementById('hd7bar'); if (!b) return; let falta = false; for (const cv of b.querySelectorAll('canvas[data-cv]')) { if (cv._ok) continue; const it = hd7Itens().find(q => q.id === cv.dataset.cv); let s = null; try { if (typeof R3 !== 'undefined') R3.canWait = true; if (typeof S3 !== 'undefined') S3.budget = Math.max(S3.budget || 0, 2); s = hd7Sprite(it, 0); } catch (e) { }
    const x = cv.getContext('2d'); x.clearRect(0, 0, 92, 64); if (s && s.c && s.c.width > 1) { const k = Math.min(88 / s.c.width, 60 / s.c.height, 1.6); x.imageSmoothingEnabled = true; x.drawImage(s.c, (92 - s.c.width * k) / 2, (64 - s.c.height * k) / 2, s.c.width * k, s.c.height * k); cv._ok = 1; } else { falta = true; x.fillStyle = '#6a5434'; x.font = '26px serif'; x.textAlign = 'center'; x.fillText('🔨', 46, 42); } }
  if (falta) setTimeout(hd7Fichas, 600); }
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade7.progEvent', function (next, m, now) { if (m.t === 'hdmartelo') { if (G.hdB && G.hdB.on) hd7Sair(); else hd7Abrir(); return true; } return next(m, now); }, 35863);
/* a planta fantasma entra na lista de desenho */
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'herdade7.planta', function (next, items, ox, oy) { next(items, ox, oy); try { const B = G.hdB; if (!B || !B.on || !B.sel || B.mi == null) return; const i = B.mi, x = i % MAP_W, y = Math.floor(i / MAP_W), ok = hd7Cabe(B.sel, i) && (!B.sel.need || hd7Tem(B.sel.need)), p = iso(x, y), s = hd7Sprite(B.sel, B.d);
    items.push({ d: x + y + 0.02, k: 0, o: O.HDPROTO, x, y, sx: p.sx + ox, sy: p.sy + oy, spr: s || undefined, inside: !!(typeof hdCasaBi === 'function' && G.me && !(G.me.fl || 0) && hdCasaBi(WORLD.bld[i]) && hdCasaBi(bldAt(G.me.rx, G.me.ry))),   /* lista 26: a planta aparece dentro da casa */ ghost: ok ? 1 : 2, tiles: hd7Tiles(B.sel, i).map(t => [t % MAP_W, Math.floor(t / MAP_W)]) }); } catch (e) { } }, 35863);
/* painel da Herdade: botão do modo construção */
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function') Nae.gancho('hdPainel', 'herdade7.painel', function (next, m) { next(m); try { const d = document.getElementById('hdp'); if (!d || !m.eu || (m.passo | 0) < 5 || d.querySelector('[data-hd7]')) return; const box = document.createElement('div'); box.className = 'gp-note'; box.innerHTML = '<button class="gp-btn" data-hd7="1">🔨 Modo construção (martelo)</button> <small>escolha a peça, veja a planta no chão e clique para construir</small>'; const ref = d.querySelector('.est-cost'); if (ref) d.insertBefore(box, ref); else d.appendChild(box); box.querySelector('[data-hd7]').onclick = () => { d.remove(); hd7Abrir(); }; } catch (e) { } }, 450);
/* mouse e teclado do modo construção */
if (typeof document !== 'undefined' && typeof G !== 'undefined') {
  setTimeout(() => { try { const cv = document.getElementById('game') || document.querySelector('canvas'); if (!cv) return;
    cv.addEventListener('mousemove', e => { const B = G.hdB; if (!B || !B.on || typeof screenToWorld !== 'function') return; const w = screenToWorld(e.clientX, e.clientY); B.mi = Math.floor(w.y) * MAP_W + Math.floor(w.x); });
    cv.addEventListener('mousedown', e => { const B = G.hdB; if (!B || !B.on || !G.me) return; if (e.button !== 0 && e.button !== 2) return; e.preventDefault(); e.stopImmediatePropagation(); const w = screenToWorld(e.clientX, e.clientY), i = Math.floor(w.y) * MAP_W + Math.floor(w.x); B.mi = i;
      if (e.button === 2) { if (B.sel) { B.sel = null; hd7Barra(); return; } hd7Menu(e, i); return; }
      if (!B.sel) { if (typeof showToast === 'function') showToast('Escolha uma peça na barra de baixo.'); return; }
      if (B.sel.need && !hd7Tem(B.sel.need)) { if (typeof showToast === 'function') showToast(B.sel.n + ' precisa de ' + B.sel.custo + '.'); return; }
      if (!hd7Cabe(B.sel, i)) { if (typeof showToast === 'function') showToast(B.sel.agua ? 'A roda d\'água vai no riacho.' : B.sel.areia ? 'A salina vai na areia da praia.' : 'Aqui não cabe: precisa de chão limpo dentro da cerca.'); return; }
      hd7Ir(hd7Msg(B.sel, i, B.d), i); setTimeout(hd7Barra, 2500); }, true); } catch (er) { } }, 0);
  window.addEventListener('keydown', e => { const B = G.hdB; if (!B || !B.on) return; const k = (e.key || '').toLowerCase(), t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (k === 'escape') { e.stopImmediatePropagation(); e.preventDefault(); if (B.sel) { B.sel = null; hd7Barra(); } else hd7Sair(); return; }
    if (k === 'r' && B.sel && B.sel.gira) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) B.d = ((B.d | 0) + 1) & 3; } }, true);
  setInterval(() => { try { const B = G.hdB; if (B && B.on && G.me && typeof hdDentro === 'function' && !hdDentro(G.me.x, G.me.y) && !G.hd7Pend) hd7Sair(); const P = G.hd7Pend; if (!P || !G.me) return; if (performance.now() - P.t > 15000) { G.hd7Pend = null; return; } if (Math.hypot(G.me.x - P.x, G.me.y - P.y) <= HD7.alcance) { G.hd7Pend = null; G.path = null; Net.send(P.msg); } } catch (er) { } }, 200); }
/* clique direito numa peça pronta: o que dá para fazer com ela (desmontar; as melhorias entram aqui) */
function hd7Acoes(i) { const F = HD_FOTO[i], L = []; if (!F && WORLD.obj[i] === O.WELL && hdDentro(i % MAP_W, Math.floor(i / MAP_W))) L.push(['obratira', '🔨 Desmontar o poço (volta metade)']);
  if (F) { const k = F[0]; if (k === 'hdcant') L.push(['desfazer', '🔨 Desfazer o canteiro (só vazio)']); else if (/^hdm_/.test(k)) L.push(['mqtira', '🔨 Desmontar a máquina (volta metade)']); else if (Object.values(HD7.spr).includes(k)) L.push(['obratira', '🔨 Desmontar (volta metade)']); }
  return L; }
function hd7Menu(e, i) { let d = document.getElementById('hd7menu'); if (d) d.remove(); let L = hd7Acoes(i), alvo = i; if (!L.length) for (const t of [i - 1, i + 1, i - MAP_W, i - MAP_W - 1, i - MAP_W + 1]) { L = hd7Acoes(t); if (L.length) { alvo = t; break; } } if (!L.length) return;
  d = document.createElement('div'); d.id = 'hd7menu'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:' + Math.min(innerWidth - 280, e.clientX + 8) + 'px;top:' + Math.min(innerHeight - 220, e.clientY + 8) + 'px;min-width:240px;padding:6px;z-index:60';
  d.innerHTML = L.map(([a, t]) => '<button class="gp-btn sm" style="display:block;width:100%;margin:3px 0;text-align:left" data-a="' + a + '">' + t + '</button>').join(''); d.addEventListener('mousedown', ev => ev.stopPropagation());
  d.onclick = ev => { const b = ev.target.closest('[data-a]'); d.remove(); if (b) hd7Ir({ t: 'hd', a: b.dataset.a, i: alvo }, alvo); };
  document.body.appendChild(d); setTimeout(() => { const fora = ev => { if (!d.contains(ev.target)) { d.remove(); document.removeEventListener('mousedown', fora, true); } }; document.addEventListener('mousedown', fora, true); }, 0); }

// ============================================================
//  CERCAS E ANIMAIS (v1.242.0, lista 21): portões que abrem sozinhos nas duas saídas; a cerca vira muralha de pedra com
//  hera (melhoria, com o martelo); cercas e porteiras para fazer cercados (gente passa pela porteira, bicho não atravessa
//  cerca, muralha nem porteira); galinheiro grande (melhoria: 14 galinhas); chiqueiro com cercadinho e lama (até 8 porcos).
// ============================================================
Object.assign(HD7, { muro: { ore: 40 }, galinheiro2: { log: 10, palha: 6 }, obj: { poco: () => O.WELL, cerquinha: () => O.FENCE, porteira: () => O.PORTEIRA } });
Object.assign(HD7.spr, { chiqueiro: 'hdchiqueiro' }); Object.assign(HD7.aba, { cerquinha: 'ani', porteira: 'ani', chiqueiro: 'ani' });
Object.assign(HD7.dica, { cerquinha: 'Um lance de cerca: faça cercados para os animais (eles não atravessam).', porteira: 'Entrada do cercado: você passa, os animais não.', chiqueiro: 'Casinha, cercadinho e lama: abrigo de até 8 porcos.' });
if (typeof HD2 !== 'undefined') Object.assign(HD2.obras, { cerquinha: { n: 'Cerca', need: { log: 1 }, max: 80 }, porteira: { n: 'Porteira', need: { log: 2 }, max: 8 }, chiqueiro: { n: 'Chiqueiro', need: { log: 12, palha: 4 }, max: 1 } });
let HD7_PERIM = null; function hd7Perim() { if (!HD7_PERIM && typeof hdCercaTiles === 'function' && typeof hdOk === 'function' && hdOk()) HD7_PERIM = new Set(hdCercaTiles().map(([x, y]) => y * MAP_W + x)); return HD7_PERIM || new Set(); }
function hdMuroHera(i) { if (typeof hash2 !== 'function' || !hd7Perim().has(i)) return false; return hash2(i % MAP_W, Math.floor(i / MAP_W), 7741) < 0.6; }
/* servidor: melhorias com o martelo */
function hd7Melhora(p, m, H) { const i = m.i | 0, ob = H.obras.find(o => o.i === i); if (dist(p.x, p.y, (i % MAP_W) + 0.5, Math.floor(i / MAP_W) + 0.5) > 3) { tell(p, 'Chegue mais perto para melhorar.'); return true; }
  const falta = N => { tell(p, 'Precisa de ' + Object.entries(N).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + '. Faltam: ' + hdFalta(p, N) + '.'); };
  if (ob && ob.o === 'galinheiro') { if (ob.nv >= 2) { tell(p, 'O galinheiro já é o grande.'); return true; } if (!hdTem(p, HD7.galinheiro2)) { falta(HD7.galinheiro2); return true; }
    hdObra(p, 4000, 'chop', () => { if (ob.nv >= 2 || !hdTem(p, HD7.galinheiro2)) return; hdGasta(p, HD7.galinheiro2); ob.nv = 2; sendStat(p); hdApply(); hdSalva(); hdInfo(p); tell(p, '🔨 Galinheiro grande pronto: cabem 14 galinhas.'); }); return true; }
  if (hd7Perim().has(i)) { if (H.passo < 4) return true; if (H.muro) { tell(p, 'A muralha já está de pé.'); return true; } if (!hdTem(p, HD7.muro)) { falta(HD7.muro); return true; }
    hdObra(p, 6000, 'chop', () => { if (H.muro || !hdTem(p, HD7.muro)) return; hdGasta(p, HD7.muro); H.muro = 1; sendStat(p); hdApply(); hdSalva(); hdInfo(p); tell(p, '🧱 A cerca virou muralha de pedra, com hera subindo pelos panos e portões de pilar.'); if (typeof hdNews === 'function') hdNews('A Herdade da Baía ergueu uma muralha de pedra.'); }); return true; }
  return true; }
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade7.melhora', function (next, p, m, H) { if (m && m.a === 'melhora') { if (!hdMembro(p, H)) return true; return hd7Melhora(p, m, H); } return next(p, m, H); }, 351);
/* cliente: os portões (abrem quando alguém chega perto) */
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'herdade7.portoes', function (next, items, ox, oy) { next(items, ox, oy); try { if (!G.hd || (G.hd.passo | 0) < 4 || !hdOk() || typeof natureSprite !== 'function' || !G.me) return;
    const pedra = WORLD.obj[(HD.gate[0] - 1) * MAP_W + HD.box[0]] === O.LOWWALL ? 4 : 0, gente = [G.me].concat(Object.values(G.players || {}));
    for (const [x, y, aoY] of [[HD.box[0], HD.gate[0] + 1, 2], [HD.gateSul[0] + 1, HD.box[2], 0]]) { if (Math.abs(x - G.me.x) > 40 || Math.abs(y - G.me.y) > 40) continue; const aberto = gente.some(e => e && !(e.fl || 0) && Math.hypot((e.rx ?? e.x) - x - 0.5, (e.ry ?? e.y) - y - 0.5) < 3.4) ? 1 : 0;
      const s = natureSprite('hdportao', aberto + aoY + pedra) || natureSprite('hdportao', aoY + pedra); if (!s) continue; const p = iso(x, y); items.push({ d: x + y + 0.01, k: 0, o: O.HDPROTO, x, y, sx: p.sx + ox, sy: p.sy + oy, spr: s }); } } catch (e) { } }, 35864);
/* cliente: peças novas no menu e ações do clique direito */
{ const _it = hd7Itens; hd7Itens = function () { const L = _it(); for (const it of L) if (it.tipo === 'obra' && HD7.obj[it.id]) it.obj = HD7.obj[it.id](); return L; };
  const _ac = hd7Acoes; hd7Acoes = function (i) { const L = _ac(i), o = WORLD.obj[i], F = typeof HD_FOTO !== 'undefined' ? HD_FOTO[i] : null, per = hd7Perim().has(i);
    if (per && o === O.FENCE) L.push(['melhora', '🧱 Melhorar a cerca: muralha de pedra com hera (40 minério)']);
    if (!per && (o === O.FENCE || o === O.PORTEIRA) && hdDentro(i % MAP_W, Math.floor(i / MAP_W))) L.push(['obratira', '🔨 Desmontar ' + (o === O.FENCE ? 'a cerca' : 'a porteira') + ' (volta metade)']);
    if (F && F[0] === 'hdgalinheiro' && !F[1]) L.unshift(['melhora', '🐔 Melhorar: galinheiro grande, 14 galinhas (10 toras, 6 palhas)']);
    if (F && F[0] === 'hdchiqueiro' && !L.some(q => q[0] === 'obratira')) L.push(['obratira', '🔨 Desmontar (volta metade)']);
    return L; }; }
