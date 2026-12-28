// ============================================================
//  TRILHA DOS PRIMEIROS 30 MINUTOS (aprovada em 29/11): leva o plebeu recém-chegado da primeira moeda até a vocação,
//  a primeira luta e um objetivo de médio prazo, usando só sistemas que já existem.
//  Passos: 1 chegar (ler o quadro) · 2 primeira moeda · 3 comer, beber e alugar um quarto · 4 primeira luta (ratazanas,
//  com os punhos) · 5 juntar para a vocação · 6 vocação · 7 escolher um rumo (casa, negócio ou política).
//  Cada passo se conclui pelo ESTADO do personagem (não por botão): ouro dado por um amigo pula passos, e a luta em grupo
//  conclui o passo de todos que participaram (a missão já é creditada a quem está perto). Recompensas pagas pelo tesouro
//  da Coroa. Personagens que já têm vocação nunca veem a trilha; o botão "Já conheço o jogo" dispensa; reabre na Jornada.
//  Fica salva no personagem (feats.tr). Também: avisos de fome e frio para todos (antes derrubavam sem aviso).
// ============================================================
const TRILHA = {
  premio: { 2: 10, 3: 15, 4: 20 },   /* ouro ao concluir o passo (45 no total), do tesouro da Coroa */
  pocoes: 3,                          /* poções de vida ao entrar numa guilda */
  matricula: +(globalThis.__TRM ?? 150),   /* matrícula para quem está na trilha (a normal é GUILD.fee, 250): com 250 a vocação saía aos 17 min; meta ~15 */
  passos: [null,
    { n: 'Chegar a Nae', d: 'Leia o quadro de avisos na praça do mercado (F perto dele).' },
    { n: 'Primeira moeda', d: 'Faça um biscate do quadro, um turno numa oficina ou venda o que coletar.' },
    { n: 'Comer, beber e um quarto', d: 'Coma algo (Padaria da Praça), beba do cantil (tecla 0) e alugue um quarto na Pousada do Javali Magro.' },
    { n: 'Primeira luta e o butim', d: 'Praga nos Celeiros: 8 ratazanas nos campos, com os punhos (G ergue os punhos e abre a barra Corpo a corpo; clique na ratazana e use 1 a 4). Olho no fôlego; em grupo vale para todos. Fora dos muros, javali e urso revidam quando atacados, e os redutos nas bordas do mapa são perigosos; à noite faz frio, as ratazanas da peste saem em enxame (fogo e água as espantam) e os salteadores armam emboscada na estrada: prefira lutar de dia, com as soltas. Bolhas na beira da água são um kappa: beba dos poços. Depois, venda o butim (os rabos de rato) a um comerciante: o Borin, no Empório da praça, compra quase tudo (F nele, Comerciar).' },
    { n: 'Juntar para a vocação', d: 'Arma da vocação (150) e matrícula. Turnos nas oficinas rendem bem.' },
    { n: 'Vocação', d: 'Compre a arma e pague a matrícula a um mestre: Quartel da Guarda, Pavilhão dos Arqueiros ou Escola de Magia.' },
    { n: 'Escolher um rumo', d: 'Casa, negócio ou política: escolha um objetivo para os próximos dias.' }] };

// ---------------- SERVIDOR ----------------
const trOn = p => !!(p && p.feats && p.feats.tr && !p.feats.tr.off && p.feats.tr.s <= 7);
function trFee() { return Math.min(GUILD.fee, TRILHA.matricula); }
function trNeed(p) { return (GUILD.g && Object.values(GUILD.g).some(g => p.inv[g.item] > 0) ? 0 : GUILD.arm) + trFee(); }
function trHave(p) { const A = typeof bankLoad === 'function' && S.estate ? (bankLoad().acc[estOwner(p)] || {}) : {}; return Math.floor((p.gold || 0) + (A.g || 0)); }
function trBase(p, T) { const F = p.feats || {}; T.v = F.vend || 0; T.g = p.gold || 0; T.b = (F.jobs || 0) + (F.shifts || 0); T.f = p.food ?? 100; T.w = p.water ?? 100; T.ate = 0; T.drank = 0; T.st0 = Date.now(); }
function trStart(p) { p.feats = p.feats || {}; const T = p.feats.tr = { s: 1, t: [], st: Date.now() }; trBase(p, T); }
function trAlvo(p, T) {   /* aonde o marcador aponta no passo atual */
  const npc = id => { const n = S.npcs && S.npcs[id]; return n && !n.dead ? [Math.round(n.x * 10) / 10, Math.round(n.y * 10) / 10] : null; };
  if (T.s === 1 || T.s === 2) return NOTICE.x >= 0 ? [NOTICE.x, NOTICE.y] : null;
  if (T.s === 3) { if (!T.ate) return npc('st_bakery'); const room = typeof hotelRoomOf === 'function' && hotelRoomOf(p) >= 0; return room ? null : npc('hotelkeeper'); }
  if (T.s === 4 && p.qdone && p.qdone.q_rat) return npc('merchant');   /* ratazanas feitas: o marcador leva ao Borin para vender o butim */
  if (T.s === 4) { let best = null, bd = 1e9; const enx = typeof bdEnx === 'function' ? bdEnx : () => null, bravos = Object.values(S.monsters || {}).filter(o => o.hp > 0 && (MON[o.type] || {}).aggro > 0 && (o.type !== 'rat' || enx(o))); for (const m of Object.values(S.monsters || {})) { if (m.type !== 'rat' || m.hp <= 0) continue; const d = dist(p.x, p.y, m.x, m.y) + (bravos.some(o => dist(o.x, o.y, m.x, m.y) < 12) ? 1000 : 0) + (enx(m) ? 3000 : 0) /* v1.418: a missão é com as ratazanas soltas; o enxame da noite fica por último */; if (d < bd) { bd = d; best = m; } }   /* evita ratazanas perto de bichos que atacam sozinhos (bandidos à noite, lobos) */ return best ? [Math.round(best.x * 10) / 10, Math.round(best.y * 10) / 10] : null; }
  if (T.s === 5 || T.s === 6) { if (!Object.values(GUILD.g).some(g => p.inv[g.item] > 0)) return npc('smith'); let best = null, bd = 1e9; for (const g of Object.values(GUILD.g)) { const a = npc(g.id); if (a && dist(p.x, p.y, a[0], a[1]) < bd) { bd = dist(p.x, p.y, a[0], a[1]); best = a; } } return best; }
  return null; }
function trView(p) { const T = p.feats && p.feats.tr; if (!T) return null;
  const v = { s: T.s, off: T.off ? 1 : 0, t: T.t, rumo: T.rumo || null, alvo: trOn(p) ? trAlvo(p, T) : null, fee: trFee() };
  if (T.s === 3) v.sub = [T.ate ? 1 : 0, T.drank || (p.water ?? 100) >= 90 ? 1 : 0, (typeof hotelRoomOf === 'function' && hotelRoomOf(p) >= 0) || (typeof rentalOf === 'function' && rentalOf(p)) ? 1 : 0];
  if (T.s === 4) v.sub = [p.qdone && p.qdone.q_rat ? 8 : (p.quests && p.quests.q_rat) || 0, 8, trVendeu(p, T) ? 1 : 0];
  if (T.s === 5) v.sub = [Math.min(trHave(p), trNeed(p)), trNeed(p)];
  return v; }
function trSend(p) { const v = trView(p); const k = JSON.stringify(v); if (k === p._trK) return; p._trK = k; Net.toOne(p.id, { t: 'trilha', tr: v }); }
function trVendeu(p, T) { const F = p.feats || {}; if (T.v == null) T.v = F.vend || 0; return (F.vend || 0) > T.v; }
function trNext(p) { const T = p.feats.tr, s = T.s, pr = TRILHA.premio[s] || 0;
  T.t[s] = Math.round((Date.now() - T.st) / 1000); let got = 0;
  if (pr) { got = typeof coroaPay === 'function' ? coroaPay(pr) : pr; p.gold = (p.gold || 0) + got; }
  if (s === 6) { p.pots = p.pots || {}; p.pots.hp = (p.pots.hp || 0) + TRILHA.pocoes; }
  T.s = s + 1; trBase(p, T);
  tell(p, '📜 Primeiros passos: ' + TRILHA.passos[s].n + ' ✔' + (got ? ' (+' + got + ' de ouro)' : '') + (s === 6 ? ' (+' + TRILHA.pocoes + ' poções de vida)' : '') + (T.s <= 7 ? ' · Agora: ' + TRILHA.passos[T.s].n + '.' : ''));
  if (T.s === 4 && p.quests && p.quests.q_rat == null && !(p.qdone && p.qdone.q_rat)) { if (Object.keys(p.quests).length < MAX_ACTIVE_QUESTS) { p.quests.q_rat = 0; tell(p, 'Contrato aceito: Praga nos Celeiros (8 ratazanas nos campos, ' + QUESTS.find(q => q.id === 'q_rat').gold + ' de ouro). Lute com os punhos: elas revidam.'); } }
  sendStat(p); trSend(p); }
function trCheck(p) { const T = p.feats.tr, F = p.feats;
  if ((p.food ?? 100) > T.f + 4) T.ate = 1; if ((p.water ?? 100) > T.w + 4) T.drank = 1; T.f = p.food ?? 100; T.w = p.water ?? 100;
  switch (T.s) {
    case 1: if (p.jobOffers) trNext(p); break;
    case 2: if ((F.jobs || 0) + (F.shifts || 0) > T.b || (p.gold || 0) >= T.g + 10) trNext(p); break;
    case 3: if (T.ate && (T.drank || (p.water ?? 100) >= 90) && ((typeof hotelRoomOf === 'function' && hotelRoomOf(p) >= 0) || (typeof rentalOf === 'function' && rentalOf(p)))) trNext(p); break;
    case 4: if (p.qdone && p.qdone.q_rat && trVendeu(p, T)) trNext(p); else if (p.qdone && p.qdone.q_rat) { if (!T.avisoV) { T.avisoV = 1; tell(p, '📜 Ratazanas vencidas! Agora venda o butim: o Borin, no Empório da praça, compra os rabos de rato (F nele, Comerciar). O marcador mostra o caminho.'); } } else if (p.quests && p.quests.q_rat == null && Object.keys(p.quests).length < MAX_ACTIVE_QUESTS) { p.quests.q_rat = 0; sendStat(p); } break;
    case 5: if (p.voc === 1 || trHave(p) >= trNeed(p)) trNext(p); break;
    case 6: if (p.voc === 1) trNext(p); break;
  } }
/* avisos de fome, sede e frio (para todos): uma vez por estado, com o que fazer. O cantil bebe sozinho abaixo de 25 fora da luta,
   então a sede só aperta numa luta longa: o aviso é abaixo de 15. */
function trAvisos(p) { if (p.dev || p.downed) return; const A = p._sv || (p._sv = {}), f = p.food ?? 100, c = p.cold || 0, w = p.water ?? 100;
  const av = (k, on, txt) => { if (on && !A[k]) { A[k] = 1; tell(p, txt); } else if (!on) A[k] = 0; };
  av('f30', f < 30 && f > 0, '🍞 Você está com fome: o fôlego volta mais devagar. Coma algo (Padaria da Praça, taverna, fruteira).');
  av('f0', f <= 0, '🍞 Você está faminto e perdendo vida. Coma alguma coisa agora.');
  av('w15', w < 15 && w > 0, '💧 Você está com sede: no meio da luta o cantil não bebe sozinho. Afaste-se um pouco ou beba agora (tecla 0).');
  av('w0', w <= 0, '💧 Você está desidratado e perdendo vida. Beba do cantil (tecla 0) ou numa fonte.');
  av('c50', c > 50 && c < 100, '❄ Você está com frio: o fôlego volta mais devagar. Procure uma fogueira, uma casa ou volte para a cidade.');
  av('c100', c >= 100, '❄ Você está congelando e perdendo vida. Entre numa casa, chegue perto do fogo ou volte para a cidade.'); }
if (typeof affTick === 'function' && typeof S !== 'undefined') { Nae.gancho('affTick', 'trilha.passos', function (next, now) { next(now);
  if (now - (S.trT || 0) < 1000) return; S.trT = now;
  for (const p of Object.values(S.players)) { try { trAvisos(p); if (trOn(p)) { trCheck(p); if (trOn(p)) trSend(p); } } catch (e) { console.warn('trilha', e); } } }, 9310); }
if (typeof hostOnClient === 'function' && typeof S !== 'undefined') { const _hoTr = hostOnClient; hostOnClient = function (from, m) {
  if (m && m.t === 'trilha') { const p = S.players[from]; if (!p) return; const T = p.feats && p.feats.tr;
    if (m.a === 'pular' && T && T.s <= 7) { T.off = 1; tell(p, 'Trilha dispensada. Dá para reabrir na Jornada (J).'); }
    else if (m.a === 'reabrir' && T && T.s <= 7) { T.off = 0; trBase(p, T); }
    else if (m.a === 'rumo' && T && T.s === 7 && ['casa', 'negocio', 'politica'].includes(m.k)) { T.rumo = m.k; T.t[7] = Math.round((Date.now() - T.st) / 1000); T.s = 8; tell(p, '📜 Primeiros passos concluídos. O seu objetivo (' + ({ casa: 'uma casa', negocio: 'um negócio', politica: 'a política' })[m.k] + ') fica na Jornada (J).'); }
    p._trK = null; trSend(p); return; }
  const r = _hoTr.apply(this, arguments);
  if (m && m.t === 'hello') { const p = S.players[from]; if (p) { p.feats = p.feats || {};
    const t0 = m.feats && m.feats.tr; if (t0 && typeof t0 === 'object' && isFinite(t0.s)) { p.feats.tr = { s: clamp(t0.s | 0, 1, 8), off: t0.off ? 1 : 0, t: Array.isArray(t0.t) ? t0.t.slice(0, 8).map(x => +x || 0) : [], st: Date.now() - (Array.isArray(t0.t) ? Math.max(0, ...t0.t.map(x => +x || 0)) : 0) * 1000, rumo: ['casa', 'negocio', 'politica'].includes(t0.rumo) ? t0.rumo : undefined }; trBase(p, p.feats.tr); }
    else if (p.voc === 0) trStart(p);   /* personagem novo (plebeu): começa a trilha; quem já tem vocação não vê */
    setTimeout(() => { const q = S.players[from]; if (q) { q._trK = null; trSend(q); } }, 1500); } }
  return r; }; }
/* matrícula da trilha: se for menor que a normal, vale para quem está na trilha */
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naTr = npcAction; npcAction = function (p, m) {
  if (m && m.a === 'gdjoin' && trOn(p) && trFee() < GUILD.fee) { const f0 = GUILD.fee; GUILD.fee = trFee(); try { return _naTr.apply(this, arguments); } finally { GUILD.fee = f0; } }
  return _naTr.apply(this, arguments); }; }

// ---------------- CLIENTE ----------------
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  G.trilha = null;
  /* as tarefas do passo, uma por linha, com a caixinha desenhada no CSS (Travessia e Primeiros passos) */
  globalThis.trTarefas = (nomes, feitas) => '<ul class="tr-tar">' + nomes.map((n, k) => '<li class="' + (feitas[k] ? 'ok' : '') + '">' + n + '</li>').join('') + '</ul>';
  const trEl = () => { let d = document.getElementById('trilha'); if (!d) { d = document.createElement('div'); d.id = 'trilha'; document.body.appendChild(d);
    d.addEventListener('click', ev => { const b = ev.target.closest('[data-tr]'); if (!b) return; const a = b.dataset.tr; if (a === 'min') { G.trMin = !G.trMin; trRender(); return; } Net.send(a.startsWith('rumo:') ? { t: 'trilha', a: 'rumo', k: a.slice(5) } : { t: 'trilha', a }); }); } return d; };
  const fmt = s => s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s';
  globalThis.trRender = function () { const d = trEl(), T = G.trilha; if (!T || T.off || T.s > 7) { d.classList.add('hidden'); return; } d.classList.remove('hidden');
    if (G.trMin) { d.innerHTML = '<button class="tr-mini" data-tr="min">📜 Primeiros passos · ' + T.s + ' de 7</button>'; return; }
    const P = TRILHA.passos; let h = '<div class="tr-head"><b>📜 Primeiros passos</b><span>' + T.s + ' de 7</span><button data-tr="min" title="Recolher">–</button></div><ol>';
    for (let i = 1; i <= 7; i++) { const st = i < T.s ? 'ok' : i === T.s ? 'cur' : ''; h += '<li class="' + st + '">' + P[i].n + (i === 5 ? ' (' + (150 + (T.fee || 250)) + ' de ouro)' : '');
      if (i === T.s) { let d2 = P[i].d; if (i === 5 || i === 6) d2 = d2.replace('e matrícula', 'e matrícula (' + (T.fee || 250) + ')');
        h += '<div class="tr-d">' + d2 + '</div>';
        if (T.sub && i === 3) h += trTarefas(['Comer', 'Beber', 'Quarto'], T.sub);
        if (T.sub && i === 4) h += trTarefas(['Ratazanas: ' + T.sub[0] + ' de ' + T.sub[1], 'Vender o butim'], [T.sub[0] >= T.sub[1], T.sub[2]]);
        if (T.sub && i === 5) h += '<div class="tr-bar"><i style="width:' + Math.round(100 * T.sub[0] / Math.max(1, T.sub[1])) + '%"></i><span>' + T.sub[0] + ' / ' + T.sub[1] + '</span></div>';
        if (TRILHA.premio[i]) h += '<div class="tr-pr">Recompensa: ' + TRILHA.premio[i] + ' de ouro</div>';
        if (i === 7) h += '<div class="tr-rumo"><button data-tr="rumo:casa"><b>🏠 Casa</b><br>aluguel semanal agora; comprar uma por cerca de 7.000</button><button data-tr="rumo:negocio"><b>⚒ Negócio</b><br>os mais baratos custam 780 a 1.140 e se pagam em cerca de uma semana</button><button data-tr="rumo:politica"><b>⚜ Política</b><br>as cinco casas, favor da coroa e cargos (menu Casas)</button></div>'; }
      h += '</li>'; }
    d.innerHTML = h + '</ol><button class="tr-skip" data-tr="pular">Já conheço o jogo</button>'; };
  if (typeof clientOnServer === 'function') { const _coTr = clientOnServer; clientOnServer = function (m) {
    if (m && m.t === 'trilha') { G.trilha = m.tr; if (G.me) { G.me.feats = G.me.feats || {}; if (m.tr) { const o = G.me.feats.tr || (G.me.feats.tr = {}); o.s = m.tr.s; o.off = m.tr.off; o.t = m.tr.t; o.rumo = m.tr.rumo || undefined; } /* 30/11: atualiza no lugar; no anfitrião este é o MESMO objeto do servidor, e trocá-lo apagava as marcas do passo (biscates/ouro no início) e travava a trilha no passo 2 */ } trRender(); if (typeof updateQuests === 'function') try { updateQuests(); } catch (e) { } return; }
    return _coTr.apply(this, arguments); }; }
  /* v1.414: o marcador de missão e de trabalho (Travessia, Primeiros passos, quadro de avisos, campanhas, Diário), no lugar do anel verde e da setinha: no chão, uma rosa dos
     ventos de latão que gira devagar atrás dos pés; por cima, um ponteiro de bússola; com o alvo fora da tela, uma bússola
     na borda aponta o caminho e diz a distância. Some de leve quando você já está em cima do alvo. */
  const MM = { x: null, y: null, ouro: '#e8c45a', claro: '#fff0c0', escuro: '#3a2616', teal: '#8fe0cc' };
  function mmAlvo() { const T = G.trilha, me = G.me, J = G.mmJob, A = !me ? null : J ? [J.x, J.y] : T && !T.off && T.s <= 7 && T.alvo && !(me.fl || 0) ? T.alvo : null; if (!A) { MM.x = null; return null; }   /* um trabalho em curso vale mais que a trilha */
    if (MM.x == null || Math.hypot(A[0] - MM.x, A[1] - MM.y) > 4) { MM.x = A[0]; MM.y = A[1]; } else { MM.x += (A[0] - MM.x) * 0.12; MM.y += (A[1] - MM.y) * 0.12; }   /* o alvo que anda (NPC) desliza em vez de pular */
    const d = Math.hypot(MM.x - me.rx, MM.y - me.ry); return { x: MM.x, y: MM.y, d, a: Math.max(0.35, Math.min(1, (d - 0.6) / 1.6)) }; }
  function mmRosa(c, r, giro) { for (let k = 0; k < 8; k++) { const g = k % 2, R = g ? r * 0.56 : r, a = giro + k * Math.PI / 4, w = g ? 0.3 : 0.24, p = (an, ra) => [Math.cos(an) * ra, Math.sin(an) * ra], A = p(a, R), B = p(a + w * 1.6, r * 0.26), D = p(a - w * 1.6, r * 0.26);
      c.fillStyle = MM.claro; c.beginPath(); c.moveTo(0, 0); c.lineTo(B[0], B[1]); c.lineTo(A[0], A[1]); c.fill(); c.fillStyle = '#a87a28'; c.beginPath(); c.moveTo(0, 0); c.lineTo(D[0], D[1]); c.lineTo(A[0], A[1]); c.fill(); } }
  /* o ponteiro: losango comprido de duas faces, como agulha de bússola, com a ponta para baixo em (0, 0) */
  function mmAgulha(c, h, w) { const m = -h * 0.62; c.lineJoin = 'round'; c.strokeStyle = MM.escuro; c.lineWidth = w * 0.42; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w, m); c.lineTo(0, -h); c.lineTo(w, m); c.closePath(); c.stroke();
    c.fillStyle = MM.claro; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w, m); c.lineTo(0, -h); c.fill(); c.fillStyle = '#c08c30'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, m); c.lineTo(0, -h); c.fill(); c.fillStyle = MM.teal; c.beginPath(); c.arc(0, m, w * 0.36, 0, 7); c.fill(); }
  if (typeof estSignItems === 'function') Nae.gancho('estSignItems', 'trilha.rosa', function (next, items, ox, oy) { next(items, ox, oy); const q = G.mmQ; if (!q) return; const p = iso(q.x, q.y), x = p.sx + ox, y = p.sy + oy;
    items.push({ k: 0, d: q.x + q.y - 0.45, fig(ctx) { const t = performance.now(), onda = (t / 2200) % 1; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5); ctx.globalAlpha = q.a;
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 17); g.addColorStop(0, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(-17, -17, 34, 34);
        ctx.strokeStyle = MM.escuro; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.stroke(); ctx.strokeStyle = MM.ouro; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.stroke();
        ctx.lineWidth = 0.9; ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + t / 9000; ctx.moveTo(Math.cos(a) * 9.3, Math.sin(a) * 9.3); ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); } ctx.stroke(); mmRosa(ctx, 8.6, t / 9000);
        ctx.globalAlpha = q.a * (1 - onda) * 0.6; ctx.strokeStyle = MM.claro; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 0, 11 + onda * 7, 0, 7); ctx.stroke(); ctx.restore(); } }); }, 35903);
  /* a bússola da borda é um elemento por cima do jogo: desenhada no cenário, a luz da noite e a sombra dos cantos a apagavam */
  function mmBussola(on) { let d = document.getElementById('mm-bussola'); if (!on) { if (d) d.style.display = 'none'; return null; } if (!d) { d = document.createElement('canvas'); d.id = 'mm-bussola'; d.width = d.height = 240; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;left:-60px;top:-60px;width:120px;height:120px;z-index:24;pointer-events:none'; document.body.appendChild(d); } d.style.display = ''; return d; }
  addEventListener('load', () => { if (typeof drawJobsOverlay !== 'function') return; const _djTr = drawJobsOverlay; drawJobsOverlay = function (ctx, now) { const r = _djTr.apply(this, arguments);
    try { const q = G.mmQ = mmAlvo(); if (q) { const p = iso(q.x, q.y), sx = p.sx + G.view.ox, sy = p.sy + G.view.oy, vw = innerWidth, vh = innerHeight, X = sx * SCALE, Y = sy * SCALE;
      const pn = document.getElementById('trilha'), pr = pn && !pn.classList.contains('hidden') ? pn.getBoundingClientRect() : null, m = vw < 700 ? 54 : 78, L = m + 34, Rr = vw - m, jt = document.getElementById('jobtrack'), Tt = jt ? Math.max(86, jt.getBoundingClientRect().bottom + 38) : 86, B = vh - 150, tapado = pr && X > pr.left - 12 && Y < pr.bottom + 12 && X < pr.right + 12 && Y > pr.top - 12, dentro = !tapado && X > 24 && X < vw - 24 && Y > 60 && Y < vh - 24;   /* atrás do painel da missão conta como fora da vista */
      ctx.save();
      if (dentro) { mmBussola(false); ctx.globalAlpha = q.a; ctx.translate(sx, sy - 47 + Math.sin(now / 420) * 1.8); mmAgulha(ctx, 13, 3.6); }
      else { /* a bússola na borda: na linha entre o centro da tela e o alvo, sem entrar no painel da missão */
        const cx = vw / 2, cy = vh / 2, dx = X - cx, dy = Y - cy, k = Math.min(1, dx > 0 ? (Rr - cx) / dx : dx < 0 ? (L - cx) / dx : 1e9, dy > 0 ? (B - cy) / dy : dy < 0 ? (Tt - cy) / dy : 1e9); let bx = cx + dx * k, by = cy + dy * k; if (pr && bx > pr.left - 34 && by < pr.bottom + 34) { if (dx > 0 && Math.abs(dy) < Math.abs(dx)) bx = pr.left - 40; else by = pr.bottom + 44; if (by > B) { by = B; bx = pr.left - 40; } }
        const a = Math.atan2(Y - by, X - bx), Rb = 23; const el = mmBussola(true); el.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)'; ctx.restore(); ctx = el.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 120, 120); ctx.save(); ctx.translate(60, 60);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(0, 3, Rb + 3, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(-6, -8, 3, 0, 0, Rb + 4); g.addColorStop(0, '#4a3420'); g.addColorStop(1, '#1a110a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, Rb, 0, 7); ctx.fill();
        ctx.strokeStyle = '#6a4818'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, Rb, 0, 7); ctx.stroke(); ctx.strokeStyle = MM.ouro; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, Rb, 0, 7); ctx.stroke();
        ctx.lineWidth = 1.2; ctx.globalAlpha = 0.7; ctx.beginPath(); for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; ctx.moveTo(Math.cos(an) * (Rb - 6), Math.sin(an) * (Rb - 6)); ctx.lineTo(Math.cos(an) * (Rb - 3), Math.sin(an) * (Rb - 3)); } ctx.stroke(); ctx.globalAlpha = 1;
        ctx.save(); ctx.rotate(a - Math.PI / 2 + Math.sin(now / 500) * 0.05); ctx.translate(0, 15); mmAgulha(ctx, 30, 5.5); ctx.restore();
        const bico = Rb + 6 + Math.sin(now / 300) * 1.5; ctx.save(); ctx.rotate(a); ctx.fillStyle = MM.ouro; ctx.strokeStyle = MM.escuro; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bico + 8, 0); ctx.lineTo(bico, -7); ctx.lineTo(bico + 2, 0); ctx.lineTo(bico, 7); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
        const txt = Math.round(q.d) + ' passos'; ctx.font = '700 14px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; const ty = Math.sin(a) > 0.45 ? -Rb - 14 : Rb + 21; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(16,10,6,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(txt, 0, ty); ctx.fillStyle = '#f4e4b8'; ctx.fillText(txt, 0, ty); }
      ctx.restore(); } else mmBussola(false); } catch (e) { if (!MM.aviso) { MM.aviso = 1; console.warn('marcador da missão', e); } }
    return r; }; });
}
/* comer e beber contam pelo ato (no começo o novato ainda está quase saciado, e a barra quase não sobe) */
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiTr = useItem; useItem = function (p, k) { const n0 = p && p.inv ? p.inv[k] || 0 : 0, w0 = p ? p.water ?? 100 : 100, r = _uiTr.apply(this, arguments);
  try { const T = p && p.feats && p.feats.tr; if (T && T.s === 3) { if (FOOD[k] && (p.inv[k] || 0) < n0) T.ate = 1; if ((k === 'water' || k === 'tea' || k === 'ale') && ((p.water ?? 100) > w0 || (p.inv[k] || 0) < n0)) T.drank = 1; } } catch (e) { }
  return r; }; }

/* ---------------- 2ª ETAPA: AMIGOS POR PERTO (16/12) ----------------
   Quem chega perto (14 casas, mesmo andar) de um jogador que está na trilha vê em que passo ele está e como ajudar;
   quem está na trilha vê os amigos por perto no próprio painel (novatos com o passo, veteranos com a vocação).
   Só jogadores de verdade (o Tecelão não aparece). Mandado só quando muda. */
const TR_AMG = { r: 14,
  dica: [null, 'acabou de chegar: mostre o quadro de avisos da praça', 'procura a primeira moeda: chame para um biscate ou um turno junto', 'precisa comer, beber e alugar um quarto', 'caça ratazanas nos Celeiros: lutem juntos, vale para os dois', 'junta ouro para a vocação: dar ouro adianta o passo (F nele, Dar)', 'vai escolher a vocação: leve até uma guilda', 'escolhe um rumo: casa, negócio ou política'],
  dicaTv: [null, 'acabou de acordar no porão do Bom Ganho, no píer da Baía', 'procura comida e água: a Ti Benta ajuda', 'colhe linho com a foice', 'corta lenha e tira minério para o Defumadouro', 'vende o que juntou na Feira do Butim', 'vai comprar a adaga', 'enfrenta as ratazanas do casco na carenagem: a primeira luta', 'vai à corte da Capitã Rubra', 'atravessa a Ponte da Guarda', 'chegou ao portão de Nae: daqui começam os Primeiros passos'] };
function trAmg(p) { const l = [];
  for (const q of Object.values(S.players)) { if (q === p || q.dev || q.devPowers || (q.fl || 0) !== (p.fl || 0) || dist(p.x, p.y, q.x, q.y) > TR_AMG.r) continue;
    const tv = typeof tvOn === 'function' && tvOn(q), on = !tv && trOn(q) && !q.feats.tr.off, T = on ? q.feats.tr : null, eu = (typeof tvOn === 'function' && tvOn(p)) || trOn(p);
    if (!on && !tv && !eu) continue;   /* veterano só aparece para quem está na Travessia ou na trilha */
    const o = { id: q.id, n: String(q.name || '').slice(0, 20), s: on ? T.s : 0, c: q.cls || '', v: q.voc || 0 };
    if (tv) o.tv = q.feats.trav.s;
    if (on && T.s === 4) o.r = q.qdone && q.qdone.q_rat ? 8 : (q.quests && q.quests.q_rat) || 0;
    if (on && T.s === 5) o.f = Math.max(0, trNeed(q) - trHave(q));
    l.push(o); }
  const nv = o => o.s > 0 || o.tv ? 1 : 0; l.sort((a, b) => nv(b) - nv(a) || a.n.localeCompare(b.n)); return l.slice(0, 6); }
if (typeof affTick === 'function' && typeof S !== 'undefined') { Nae.gancho('affTick', 'trilha.amigos', function (next, now) { next(now);
  if (now - (S.trAT || 0) < 1000) return; S.trAT = now;
  for (const p of Object.values(S.players)) { try { const l = trAmg(p), k = JSON.stringify(l); if (k === p._trAK) continue; p._trAK = k; Net.toOne(p.id, { t: 'tramg', l }); } catch (e) { console.warn('trilha.amigos', e); } } }, 9311); }
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  G.trAmg = [];
  const VOCN = { knight: 'Cavaleiro', archer: 'Arqueiro', mage: 'Mago' }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const linha = (o, dica) => { if (o.tv && typeof TRAV !== 'undefined') return '<div class="ta-l"><b>' + esc(o.n) + '</b> · Travessia, passo ' + o.tv + ' de ' + TRAV.N + ': ' + TRAV.passos[o.tv].n + (dica ? '<div class="ta-d">' + TR_AMG.dicaTv[o.tv] + '</div>' : '') + '</div>';
    if (!o.s) return '<div class="ta-l"><b>' + esc(o.n) + '</b> · ' + (o.v ? VOCN[o.c] || 'vocação' : 'plebeu') + ', já conhece o caminho</div>';
    let ex = o.s === 4 && o.r != null ? ' (ratazanas ' + o.r + ' de 8)' : o.s === 5 && o.f != null ? (o.f > 0 ? ' (faltam ' + o.f + ' de ouro)' : ' (já tem o ouro)') : '';
    return '<div class="ta-l"><b>' + esc(o.n) + '</b> · passo ' + o.s + ' de 7: ' + TRILHA.passos[o.s].n + ex + (dica ? '<div class="ta-d">' + TR_AMG.dica[o.s] + '</div>' : '') + '</div>'; };
  globalThis.trAmgHtml = function () { const l = G.trAmg || []; if (!l.length) return ''; const T = G.trilha;
    const mesmo = T && !T.trav && l.some(o => o.s === T.s && T.s === 4);
    return '<div class="tr-amg"><div class="ta-h">🤝 Amigos por perto</div>' + l.map(o => linha(o, false)).join('') + (mesmo ? '<div class="ta-d">Vocês estão no mesmo passo: lutem juntos, a luta vale para todos.</div>' : '') + '</div>'; };
  const cardEl = () => { let d = document.getElementById('tr-amg'); if (!d) { d = document.createElement('div'); d.id = 'tr-amg'; d.className = 'hidden'; document.body.appendChild(d);
    d.addEventListener('click', ev => { if (ev.target.closest('[data-ta]')) { G.trAmgMin = !G.trAmgMin; trAmgRender(); } }); } return d; };
  globalThis.trAmgRender = function () { const d = cardEl(), T = G.trilha, noPainel = T && !T.off && T.s <= 7, nov = (G.trAmg || []).filter(o => o.s > 0 || o.tv);
    if (noPainel || !nov.length) { d.classList.add('hidden'); return; } d.classList.remove('hidden');
    if (G.trAmgMin) { d.innerHTML = '<button class="tr-mini" data-ta="min">🤝 Novatos por perto · ' + nov.length + '</button>'; return; }
    d.innerHTML = '<div class="tr-head"><b>🤝 Novatos por perto</b><button data-ta="min" title="Recolher">–</button></div>' + nov.map(o => linha(o, true)).join('') + '<div class="ta-p">Estão começando o jogo. Ajudar não tira nada deles: o passo se conclui do mesmo jeito.</div>'; };
  if (typeof clientOnServer === 'function') { const _coTa = clientOnServer; clientOnServer = function (m) {
    if (m && m.t === 'tramg') { G.trAmg = Array.isArray(m.l) ? m.l : []; try { trRender(); } catch (e) { } trAmgRender(); return; }
    const r = _coTa.apply(this, arguments); if (m && m.t === 'trilha') trAmgRender(); return r; }; }
  /* a seção entra no fim do painel da trilha, antes do "Já conheço o jogo" */
  /* embrulha depois de tudo carregado: a Travessia (js/travessia.js) também desenha neste painel */
  const embr = () => { if (globalThis.trRender && !globalThis.trRender._amg) { const _trR = globalThis.trRender; globalThis.trRender = function () { _trR.apply(this, arguments);
    try { const d = document.getElementById('trilha'), T = G.trilha; if (!d || !T || T.off || G.trMin || d.classList.contains('hidden')) return; const h = trAmgHtml(); if (!h) return; const sk = d.querySelector('.tr-skip'); if (sk) sk.insertAdjacentHTML('beforebegin', h); else d.insertAdjacentHTML('beforeend', h); } catch (e) { } }; globalThis.trRender._amg = 1; } };
  if (document.readyState === 'complete') embr(); else addEventListener('load', embr);
}
