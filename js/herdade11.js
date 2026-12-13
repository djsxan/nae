// ============================================================
//  HERDADE DA BAÍA — MOVER, GIRAR E ENTENDER AS MÁQUINAS (v1.274.0, lista de 08/12)
//  Mover e girar na tela do jogo: com o martelo aberto, clicar numa peça pronta (obra, cerca, porteira, poço ou máquina)
//  pega a peça; a planta segue o mouse, R gira, o clique põe no lugar novo, sem custo. R com o mouse em cima de uma peça
//  gira no lugar. Fora do modo martelo, o clique direito numa peça abre o martelo já com as opções dela. As obras
//  (galinheiro, curral, chiqueiro, estufa, composteira, espantalho, colmeia) agora giram de 90 em 90 graus.
//  Máquinas: cada ficha diz o que a peça faz, o que pede e o que entrega; o botão "Como funciona" (aba Máquinas) abre o
//  passo a passo ilustrado, com a lista do que já está feito na herdade.
// ============================================================
const HD11 = { moveMs: 1200, giraMs: 500, obrasGira: ['hdcompost', 'hdespant', 'hdestufa', 'hdgalinheiro', 'hdcurral', 'hdcolmeia', 'hdchiqueiro'] };

/* os modelos das obras passam a girar: variante = (nível) + 10 x direção */
if (typeof NATURE !== 'undefined' && typeof grp === 'function') for (const k of HD11.obrasGira) if (NATURE[k]) { const f = NATURE[k][0]; NATURE[k] = [function (v) { v = v | 0; const d = Math.floor(v / 10) & 3; const g = f(v % 10); if (!d) return g; g.rotation.y = -d * Math.PI / 2; return grp(g); }, NATURE[k][1]]; }

/* ================= SERVIDOR ================= */
function hd11Mover(p, m, H) { const i = m.i | 0, j = m.j | 0, d = (m.d | 0) & 3, jx = j % MAP_W, jy = Math.floor(j / MAP_W);
  if (H.passo < 5) { tell(p, 'Primeiro termine de reerguer a herdade.'); return true; }
  if (dist(p.x, p.y, jx + 0.5, jy + 0.5) > 3.4) { tell(p, 'Chegue mais perto do lugar novo.'); return true; }
  const Q = typeof hd4Rec === 'function' ? hd4Rec() : null, q = Q && Q.p.find(a => a.i === i);
  if (q) {   /* máquina, eixo, esteira, baú */
    const D = HD4.pecas[q.t], cabe = () => { if (j === i) return ''; const f = typeof hd9TetoFalta === 'function' ? hd9TetoFalta(q.t, j) : ''; if (f) return f; const ok = D.areia ? (hdDentro(jx, jy) && WORLD.ground[j] === T.SAND && WORLD.obj[j] === O.NONE && !hd4Em(Q, j)) : D.agua ? (hd4NoRiacho(j) && !hd4Em(Q, j)) : (hdObraOk(H, 'mq', j) && !hd4NoRiacho(j));
      return ok ? '' : D.areia ? 'A salina vai na areia da praia, dentro da cerca.' : D.agua ? 'A roda d\'água vai no riacho.' : 'Aí não cabe: precisa de um lugar limpo.'; };
    const f = cabe(); if (f) { tell(p, f); return true; }
    hdObra(p, j === i ? HD11.giraMs : HD11.moveMs, 'chop', () => { if (!Q.p.includes(q) || cabe()) return; if (j !== i) { hdTira(q.i); q.i = j; } q.d = d; hd4Apply(); hdSalva(); }); return true; }
  const ob = H.obras.find(o => hdObraTiles(o.o, o.i, o.d).includes(i)); if (!ob) { tell(p, 'Não há nada para mover aí.'); return true; }
  if (ob.o === 'carroca') { tell(p, 'A carroça se leva puxando (roda de emojis, perto dela).'); return true; }
  const o = ob.o, cabe = () => { const t0 = hdObraTiles(o, ob.i, ob.d), salvo = t0.map(t => WORLD.obj[t]); for (const t of t0) WORLD.obj[t] = O.NONE; try { return hdObraOk(H, o, j, d); } finally { t0.forEach((t, k) => { WORLD.obj[t] = salvo[k]; }); } };
  if (!cabe()) { tell(p, 'Aí não cabe: precisa de chão limpo dentro da cerca' + (hdObraTiles(o, j, d).length > 1 ? ' (3 por 2 casas)' : '') + '.'); return true; }
  hdObra(p, j === ob.i ? HD11.giraMs : HD11.moveMs, 'chop', () => { if (!H.obras.includes(ob) || !cabe()) return; const de = ob.i; for (const t of hdObraTiles(o, ob.i, ob.d)) hdTira(t);
    if (j !== de) for (const K of ['colm', 'comp']) if (H[K] && H[K][de]) { H[K][j] = H[K][de]; delete H[K][de]; }
    ob.i = j; if (d) ob.d = d; else delete ob.d; hdApply(); hdSalva(); }); return true; }
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade11.mover', function (next, p, m, H) { if (m && m.a === 'mover') { if (!hdMembro(p, H)) return true; return hd11Mover(p, m, H); } return next(p, m, H); }, 355);

/* ================= CLIENTE: pegar, mover e girar ================= */
function hd11ObraDe(k) { if (typeof HD7 === 'undefined') return null; for (const [o, s] of Object.entries(HD7.spr)) if (s === k) return o; return null; }
/* a peça pronta que ocupa a casa i: { i (casa de apoio), tipo, id, d, v, tiles } */
function hd11Peca(i) { if (typeof HD_FOTO === 'undefined' || typeof hdDentro !== 'function') return null;
  const um = a => { const F = HD_FOTO[a], x = a % MAP_W, y = Math.floor(a / MAP_W);
    if (F) { if (/^hdm_/.test(F[0])) { const t = typeof HD4 !== 'undefined' ? Object.keys(HD4.pecas).find(k => HD4.pecas[k].mod === F[0]) : null; return t ? { i: a, tipo: 'peca', id: t, d: Math.floor(F[1] / 10) & 3, v: 0, tiles: [a] } : null; }
      const o = hd11ObraDe(F[0]); if (o && o !== 'carroca') { const d = Math.floor(F[1] / 10) & 3; return { i: a, tipo: 'obra', id: o, d, v: F[1] % 10, tiles: hdObraTiles(o, a, d) }; } return null; }
    if (!hdDentro(x, y)) return null; const ob = WORLD.obj[a]; if (ob === O.WELL) return { i: a, tipo: 'obra', id: 'poco', d: 0, v: 0, tiles: [a] };
    if ((ob === O.FENCE || ob === O.PORTEIRA) && typeof hd7Perim === 'function' && !hd7Perim().has(a)) return { i: a, tipo: 'obra', id: ob === O.FENCE ? 'cerquinha' : 'porteira', d: 0, v: 0, tiles: [a] }; return null; };
  const P = um(i); if (P) return P;
  /* v1.278: clique no corpo de uma máquina alta cai na casa de trás; se ela está vazia, vale a peça logo à frente na tela */
  if (typeof HD_FOTO !== 'undefined' && !HD_FOTO[i] && typeof WORLD !== 'undefined' && WORLD.obj[i] === O.NONE) { const Fr = um(i + MAP_W + 1); if (Fr && Fr.tipo === 'peca' && !['esteira', 'eixo', 'divisor'].includes(Fr.id)) return Fr; }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const Q = um(i + dy * MAP_W + dx); if (Q && Q.tiles.length > 1 && Q.tiles.includes(i)) return Q; }
  return null; }
function hd11Ficha(P) { const it = typeof hd7Itens === 'function' ? hd7Itens().find(q => q.id === P.id && q.tipo === P.tipo) : null; return it ? Object.assign({}, it, { need: null, custo: '', spr: it.spr ? [it.spr[0], P.v || 0] : it.spr }) : null; }
function hd11Pega(i) { const B = G.hdB, P = hd11Peca(i); if (!B || !B.on || !P) return false; const it = hd11Ficha(P); if (!it) return false;
  B.sel = it; B.mov = P; B.d = P.d; if (typeof hd7Barra === 'function') hd7Barra(); if (typeof showToast === 'function') showToast(it.n + ' na mão: clique no lugar novo' + (it.gira ? ' (R gira)' : '') + '. Clique direito solta.'); return true; }
function hd11GiraAqui(i) { const P = hd11Peca(i); if (!P) return false; const it = hd11Ficha(P); if (!it) return false;
  if (!it.gira) { if (typeof showToast === 'function') showToast(it.n + ' não tem lado: não gira.'); return true; }
  const d = (P.d + 1) & 3; if (!hd7Cabe(it, P.i, d, P.tiles)) { if (typeof showToast === 'function') showToast('Girada não cabe aqui: pegue a peça e leve para um lugar com mais espaço.'); return true; }
  hd7Ir({ t: 'hd', a: 'mover', i: P.i, j: P.i, d }, P.i); return true; }
/* opções do clique direito */
if (typeof hd7Acoes === 'function') { const _ac = hd7Acoes; hd7Acoes = function (i) { const L = _ac(i), P = hd11Peca(i); if (P && P.tiles.includes(i)) { const it = hd11Ficha(P); if (it) { if (it.gira) L.unshift(['hd11gira', '⟳ Girar (ou R com o mouse em cima)']); L.unshift(['hd11pega', '↔ Mover: pegar e pôr em outro lugar']); } } return L; }; }
/* fora do modo martelo: clique direito numa peça abre o martelo com as opções dela */
if (typeof document !== 'undefined' && typeof G !== 'undefined') setTimeout(() => { try { const cv = document.getElementById('game') || document.querySelector('canvas'); if (!cv) return;
  cv.addEventListener('mousedown', e => { try { if (e.button !== 2 || (G.hdB && G.hdB.on) || !G.started || !G.me || (G.me.fl || 0) || typeof hdOk !== 'function' || !hdOk() || !(G.hd && G.hd.eu) || (G.hd.passo | 0) < 5 || typeof screenToWorld !== 'function') return;
    const w = screenToWorld(e.clientX, e.clientY), x = Math.round(w.x), y = Math.round(w.y), i = y * MAP_W + x; if (!hdDentro(G.me.x, G.me.y) || !hd11Peca(i)) return;
    e.preventDefault(); e.stopImmediatePropagation(); hd7Abrir(); if (G.hdB && G.hdB.on) hd7Menu(e, i); } catch (er) { } }, true); } catch (er) { } }, 50);

/* ================= MÁQUINAS: o que cada uma faz ================= */
function hd11Nome(k) { return ((typeof LOOT !== 'undefined' && LOOT[k] && LOOT[k].name) || k).toLowerCase(); }
function hd11Receitas(D) { const L = []; if (D.rec) for (const [k, out] of Object.entries(D.rec)) L.push(hd11Nome(k) + ' → ' + Object.entries(out).map(([q, n]) => (n > 1 ? n + ' ' : '') + hd11Nome(q)).join(' e '));
  if (D.rc) { const vis = {}; for (const r of D.rc) { const out = Object.entries(r.out).map(([q, n]) => (n > 1 ? n + ' ' : '') + hd11Nome(q)).join(' e '), inn = Object.entries(r.need).map(([q, n]) => (n > 1 ? n + ' ' : '') + hd11Nome(q)).join(' + '); if (/^px_/.test(Object.keys(r.need)[0])) { if (vis[out]) continue; vis[out] = 1; L.push('peixe' + (r.need.sal ? ' + sal' : '') + ' → ' + out.replace(/^2 /, '')); } else L.push(inn + ' → ' + out); } }
  return L; }
const HD11_TXT = { roda: 'Fonte de força (10). Vai no riacho, ao ar livre. Em qualquer ponto do riacho, já move tudo dentro da Casa das Máquinas pelo eixo-mestre do teto.', moinho: 'Fonte de força pelo vento (4 a 12, muda ao longo do dia). Fica ao ar livre, em qualquer lugar da Herdade: já move a Casa das Máquinas.', tracao: 'Fonte de força (6), ao ar livre. Só gira com um burro (50 de ouro no painel; come 2 por dia).',
  eixo: 'Leva a força ao ar livre. Serve para máquinas montadas fora da Casa das Máquinas: encoste um eixo numa fonte e siga com eixos até a máquina. Dentro da Casa das Máquinas não precisa de eixo: qualquer fonte da Herdade já gira o eixo-mestre do teto.', esteira: 'Leva um item por segundo para o lado da seta (R gira). Liga baús e máquinas afastadas. Se a peça que a alimenta estiver do lado, ela vira curva sozinha; com uma atrás e outra do lado, junta as duas.', divisor: 'Reparte os itens da esteira: frente, esquerda e direita.',
  entrada: 'Baú de entrada: F põe os seus itens; eles saem um por segundo pela frente. Com mais de um tipo dentro, alterna (peixe e sal, por exemplo); toras e lenha também podem ir aqui quando a máquina da frente é a que queima.', saida: 'Baú de saída: recolhe o que chega pela esteira. F pega tudo.',
  salina: 'Na areia da praia, ao ar livre: faz 1 sal por hora do jogo, sozinha. F recolhe.', regador: 'Ao ar livre: rega sozinho os canteiros a até 4 casas. Pede 2 de força.', ceifadeira: 'Ao ar livre: colhe sozinha os canteiros maduros a até 3 casas. Pede 6 de força.' };
function hd11Desc(t) { const D = typeof HD4 !== 'undefined' ? HD4.pecas[t] : null; if (!D) return ''; if (HD11_TXT[t]) return HD11_TXT[t];
  const rc = hd11Receitas(D), onde = typeof hd9SoDentro === 'function' && hd9SoDentro(t) ? 'Só dentro da Casa das Máquinas. ' : '';
  const pede = D.forca ? 'Pede ' + D.forca + ' de força' + (onde ? ': dentro da Casa das Máquinas já está ligada ao eixo-mestre do teto; basta uma fonte de força ao ar livre, em qualquer lugar da Herdade (roda d' : ': encoste num eixo ligado a uma fonte (roda d') + '\'água, moinho ou roda de tração).' : D.lenha ? 'Queima toras ou lenha (F com elas na mochila), sem eixo. 1 tora vale 2 lenhas.' : D.maos ? 'Funciona à mão, sem força nem lenha.' : '';
  return (rc.length ? 'Faz: ' + rc.join('; ') + '. ' : '') + onde + pede + ' F na máquina põe o que ela usa e recolhe o que ficou pronto.'; }
if (typeof hd7Itens === 'function') { const _it = hd7Itens; hd7Itens = function () { const L = _it(); for (const it of L) if (it.tipo === 'peca') { const d = hd11Desc(it.id); if (d) it.dica = d + (it.liv ? ' Planta: ' + it.liv + '.' : ''); } return L; }; }

/* ---- passo a passo ilustrado ---- */
function hd11Feito() { const F = typeof HD_FOTO !== 'undefined' ? Object.values(HD_FOTO) : [], P = typeof HD4 !== 'undefined' ? HD4.pecas : {}, de = k => Object.keys(P).find(t => P[t].mod === k), tem = f => F.some(q => { const t = de(q[0]); return t && f(P[t], q, t); });
  return [!!(G.hdAlas && G.hdAlas.maq), tem(D => !!D.fonte), tem((D, q, t) => !!D.forca && q[1] % 10 === 1) || tem((D, q, t) => t === 'eixo'), tem(D => !!(D.forca || D.lenha || D.maos) && !D.fonte), tem((D, q) => !!D.forca && q[1] % 10 === 1)]; }
function hd11Tutorial() { if (typeof document === 'undefined') return; let d = document.getElementById('hd11tut'); if (d) { d.remove(); return; } const ok = hd11Feito(), P = typeof HD4 !== 'undefined' ? HD4.pecas : {};
  d = document.createElement('div'); d.id = 'hd11tut'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:70;width:min(94vw,760px);max-height:86vh;overflow:auto;padding:0 0 10px';
  const fig = (k, v) => '<canvas data-f="' + k + '|' + (v | 0) + '" width="92" height="72" style="flex:0 0 92px;background:#1a140d;border:1px solid #4a3a24;border-radius:8px"></canvas>';
  const passo = (n, feito, t, txt, figs) => '<div style="display:flex;gap:10px;align-items:flex-start;margin:8px 12px;padding:8px 10px;border:1px solid ' + (feito ? '#5a8a4a' : '#6a5434') + ';border-radius:10px;background:#2a2218"><div style="flex:0 0 30px;height:30px;border-radius:50%;background:' + (feito ? '#5a8a4a' : '#6a5434') + ';color:#fff;font-weight:bold;display:flex;align-items:center;justify-content:center">' + (feito ? '✓' : n) + '</div><div style="flex:1;min-width:0;color:#e6dcc6;font-size:14px;line-height:1.45"><b style="color:#f4e8c8">' + t + '</b><br>' + txt + '</div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:200px">' + (figs || []).map(f => fig(f[0], f[1])).join('') + '</div></div>';
  let h = '<div class="gp-head"><span>⚙ Como funcionam as máquinas</span><button class="gp-x">✕</button></div>';
  h += '<div class="est-cost" style="margin:8px 12px">Resposta curta: <b>basta uma fonte de força em qualquer lugar da Herdade</b>; as máquinas ficam onde você quiser dentro da Casa das Máquinas, até no meio da sala. No teto dela corre um <b>eixo-mestre</b> que já liga todas as máquinas lá de dentro, sem eixo no chão. A soma do que as máquinas pedem não pode passar do que a fonte dá (se passar, todas andam mais devagar). Forno, alambique e defumador usam <b>lenha</b>; a salgadeira é à mão.</div>';
  h += passo(1, ok[0], 'Erga a Casa das Máquinas', 'No quadro ao lado da porta da casa, em <b>Alas da casa</b>. As máquinas só se montam lá dentro, a salvo da chuva.');
  h += passo(2, ok[1], 'Monte uma fonte de força, ao ar livre', '<b>Roda d\'água</b> no riacho (10 de força, sempre), <b>moinho de vento</b> (4 a 12, conforme o vento) ou <b>roda de tração</b> com um burro (6). Pode ficar em qualquer lugar da Herdade, longe da casa.', [['hdm_roda', 0], ['hdm_moinho', 0]]);
  h += passo(3, ok[2], 'A força chega sozinha', 'Toda fonte de força da Herdade gira o <b>eixo-mestre</b> do teto da Casa das Máquinas, de onde estiver: não precisa encostar na parede nem puxar eixos. Os <b>eixos</b> só servem para máquinas montadas fora da casa.', [['hdm_eixo', 0]]);
  h += passo(4, ok[3], 'Monte as máquinas onde couber', 'Em qualquer lugar livre <b>dentro</b> da Casa das Máquinas, sem eixo ao lado. Comece pela <b>debulhadora</b> (pede 3). Uma roda d\'água (10) toca, por exemplo, debulhadora (3) + mó (4) + prensa... até somar 10.', [['hdm_debulha', 0], ['hdm_mo', 0]]);
  h += passo(5, ok[4], 'Abasteça e recolha com F', 'Chegue na máquina com o que ela usa na mochila (trigo, para a debulhadora) e aperte <b>F</b>: ela recebe até 10 de cada vez e trabalha sozinha. <b>F</b> de novo recolhe o que ficou pronto.');
  h += passo(6, false, 'Depois: deixe tudo andando sozinho', '<b>Baú de entrada</b> → <b>esteiras</b> → máquina → esteiras → <b>baú de saída</b>. Você enche o primeiro baú e esvazia o último. O <b>divisor</b> reparte uma esteira em três. Para virar, gire a esteira seguinte: a <b>curva</b> se faz sozinha. Em <b>📋 Linhas prontas</b> há 35 sequências para montar com um clique.', [['hdm_entrada', 0], ['hdm_esteira', 0], ['hdm_saida', 0]]).replace('>6<', '>★<');
  h += '<div style="margin:10px 12px 4px;color:#f4e8c8"><b>O que cada máquina faz</b></div><table style="margin:0 12px;border-collapse:collapse;font-size:13px;color:#e6dcc6;width:calc(100% - 24px)">';
  for (const [t, D] of Object.entries(P)) { if (!(D.rec || D.rc || D.esp || D.fonte)) continue; const rc = hd11Receitas(D);
    h += '<tr style="border-top:1px solid #4a3a24"><td style="padding:5px 6px;white-space:nowrap"><b>' + D.n + '</b></td><td style="padding:5px 6px">' + (D.fonte ? HD11_TXT[t] : rc.length ? rc.join('<br>') : HD11_TXT[t] || '') + '</td><td style="padding:5px 6px;white-space:nowrap;text-align:right;color:#c8b890">' + (D.fonte ? (D.fonte === 'vento' ? 'dá 4–12' : 'dá ' + D.fonte) : D.forca ? 'pede ' + D.forca : D.lenha ? 'lenha' : D.maos ? 'à mão' : 'sozinha') + '</td></tr>'; }
  h += '</table><div class="gp-note" style="margin:10px 12px 0">Teto: 20 máquinas (as fontes contam), 100 esteiras e 40 eixos. Mover e girar: com o martelo aberto, clique na peça pronta para pegar, <b>R</b> gira, clique de novo para pôr.</div>';
  d.innerHTML = h; d.addEventListener('mousedown', ev => ev.stopPropagation()); d.querySelector('.gp-x').onclick = () => d.remove(); document.body.appendChild(d); hd11Figs(); }
function hd11Figs() { const d = document.getElementById('hd11tut'); if (!d) return; let falta = false; for (const cv of d.querySelectorAll('canvas[data-f]')) { if (cv._ok) continue; const [k, v] = cv.dataset.f.split('|'); let s = null; try { if (typeof S3 !== 'undefined') S3.budget = Math.max(S3.budget || 0, 2); s = natureSprite(k, +v); } catch (e) { }
    const x = cv.getContext('2d'); x.clearRect(0, 0, 92, 72); if (s && s.c && s.c.width > 1) { const q = Math.min(88 / s.c.width, 68 / s.c.height, 1.6); x.imageSmoothingEnabled = true; x.drawImage(s.c, (92 - s.c.width * q) / 2, (72 - s.c.height * q) / 2, s.c.width * q, s.c.height * q); cv._ok = 1; } else falta = true; }
  if (falta) setTimeout(hd11Figs, 600); }
/* botão na barra do martelo (aba Máquinas) e abertura sozinha na primeira vez */
if (typeof hd7Barra === 'function' && typeof document !== 'undefined') { const _br = hd7Barra; hd7Barra = function () { _br(); try { const b = document.getElementById('hd7bar'), B = G.hdB; if (!b || !B || !B.on || B.aba !== 'maq' || b.querySelector('[data-hd11]')) return;
    const bt = document.createElement('button'); bt.dataset.hd11 = '1'; bt.textContent = '❓ Como funciona'; bt.style.cssText = 'font:inherit;padding:3px 10px;border-radius:8px;border:1px solid #e8b84a;cursor:pointer;background:#3a2e1a;color:#f4e8c8;margin-left:6px'; bt.onclick = ev => { ev.stopPropagation(); hd11Tutorial(); };
    const ref = b.querySelector('[data-aba="esc"]'); if (ref && ref.parentNode) ref.parentNode.insertBefore(bt, ref.nextSibling); else b.appendChild(bt);
    let visto = 1; try { visto = localStorage.getItem('nae-hd11-tut'); } catch (e) { } if (!visto) { try { localStorage.setItem('nae-hd11-tut', '1'); } catch (e) { } if (!document.getElementById('hd11tut')) hd11Tutorial(); } } catch (e) { } }; }
