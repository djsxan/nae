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
    { n: 'Primeira luta e o butim', d: 'Praga nos Celeiros: 8 ratazanas nos campos, com os punhos (G ergue os punhos e abre a barra Corpo a corpo; clique na ratazana e use 1 a 4). Olho no fôlego; em grupo vale para todos. À noite aparecem bandidos e faz frio fora da cidade: prefira lutar de dia. Depois, venda o butim (os rabos de rato) a um comerciante: o Borin, no Empório da praça, compra quase tudo (F nele, Comerciar).' },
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
  if (T.s === 4) { let best = null, bd = 1e9; const bravos = Object.values(S.monsters || {}).filter(o => o.hp > 0 && (MON[o.type] || {}).aggro > 0); for (const m of Object.values(S.monsters || {})) { if (m.type !== 'rat' || m.hp <= 0) continue; const d = dist(p.x, p.y, m.x, m.y) + (bravos.some(o => dist(o.x, o.y, m.x, m.y) < 12) ? 1000 : 0); if (d < bd) { bd = d; best = m; } }   /* evita ratazanas perto de bichos que atacam sozinhos (bandidos à noite, lobos) */ return best ? [Math.round(best.x * 10) / 10, Math.round(best.y * 10) / 10] : null; }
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
  const trEl = () => { let d = document.getElementById('trilha'); if (!d) { d = document.createElement('div'); d.id = 'trilha'; document.body.appendChild(d);
    d.addEventListener('click', ev => { const b = ev.target.closest('[data-tr]'); if (!b) return; const a = b.dataset.tr; if (a === 'min') { G.trMin = !G.trMin; trRender(); return; } Net.send(a.startsWith('rumo:') ? { t: 'trilha', a: 'rumo', k: a.slice(5) } : { t: 'trilha', a }); }); } return d; };
  const fmt = s => s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s';
  globalThis.trRender = function () { const d = trEl(), T = G.trilha; if (!T || T.off || T.s > 7) { d.classList.add('hidden'); return; } d.classList.remove('hidden');
    if (G.trMin) { d.innerHTML = '<button class="tr-mini" data-tr="min">📜 Primeiros passos · ' + T.s + ' de 7</button>'; return; }
    const P = TRILHA.passos; let h = '<div class="tr-head"><b>📜 Primeiros passos</b><span>' + T.s + ' de 7</span><button data-tr="min" title="Recolher">–</button></div><ol>';
    for (let i = 1; i <= 7; i++) { const st = i < T.s ? 'ok' : i === T.s ? 'cur' : ''; h += '<li class="' + st + '">' + (i < T.s ? '✔ ' : i === T.s ? '▶ ' : '· ') + P[i].n + (i === 5 ? ' (' + (150 + (T.fee || 250)) + ' de ouro)' : '');
      if (i === T.s) { let d2 = P[i].d; if (i === 5 || i === 6) d2 = d2.replace('e matrícula', 'e matrícula (' + (T.fee || 250) + ')');
        h += '<div class="tr-d">' + d2 + '</div>';
        if (T.sub && i === 3) h += '<div class="tr-sub">' + ['Comer', 'Beber', 'Quarto'].map((n, k) => (T.sub[k] ? '✔ ' : '○ ') + n).join(' · ') + '</div>';
        if (T.sub && i === 4) h += '<div class="tr-sub">' + (T.sub[0] >= T.sub[1] ? '✔ ' : '○ ') + 'Ratazanas: ' + T.sub[0] + ' de ' + T.sub[1] + ' · ' + (T.sub[2] ? '✔ ' : '○ ') + 'Vender o butim</div>';
        if (T.sub && i === 5) h += '<div class="tr-bar"><i style="width:' + Math.round(100 * T.sub[0] / Math.max(1, T.sub[1])) + '%"></i><span>' + T.sub[0] + ' / ' + T.sub[1] + '</span></div>';
        if (TRILHA.premio[i]) h += '<div class="tr-pr">Recompensa: ' + TRILHA.premio[i] + ' de ouro</div>';
        if (i === 7) h += '<div class="tr-rumo"><button data-tr="rumo:casa"><b>🏠 Casa</b><br>aluguel semanal agora; comprar uma por cerca de 7.000</button><button data-tr="rumo:negocio"><b>⚒ Negócio</b><br>os mais baratos custam 780 a 1.140 e se pagam em cerca de uma semana</button><button data-tr="rumo:politica"><b>⚜ Política</b><br>as cinco casas, favor da coroa e cargos (menu Casas)</button></div>'; }
      h += '</li>'; }
    d.innerHTML = h + '</ol><button class="tr-skip" data-tr="pular">Já conheço o jogo</button>'; };
  if (typeof clientOnServer === 'function') { const _coTr = clientOnServer; clientOnServer = function (m) {
    if (m && m.t === 'trilha') { G.trilha = m.tr; if (G.me) { G.me.feats = G.me.feats || {}; if (m.tr) { const o = G.me.feats.tr || (G.me.feats.tr = {}); o.s = m.tr.s; o.off = m.tr.off; o.t = m.tr.t; o.rumo = m.tr.rumo || undefined; } /* 30/11: atualiza no lugar; no anfitrião este é o MESMO objeto do servidor, e trocá-lo apagava as marcas do passo (biscates/ouro no início) e travava a trilha no passo 2 */ } trRender(); if (typeof updateQuests === 'function') try { updateQuests(); } catch (e) { } return; }
    return _coTr.apply(this, arguments); }; }
  /* marcador no chão (verde-água) quando não há um trabalho com marcador */
  addEventListener('load', () => { if (typeof drawJobsOverlay !== 'function') return; const _djTr = drawJobsOverlay; drawJobsOverlay = function (ctx, now) { const r = _djTr.apply(this, arguments);
    try { const T = G.trilha; if (T && !T.off && T.s <= 7 && T.alvo && !(G.job && G.job.step) && G.me && !(G.me.fl || 0)) { const ox = G.view.ox, oy = G.view.oy, q = iso(T.alvo[0], T.alvo[1]), sx = q.sx + ox, sy = q.sy + oy, pul = 1 + Math.sin(now / 240) * 0.15, W = ctx.canvas.width / (window.devicePixelRatio || 1) / SCALE, H = ctx.canvas.height / (window.devicePixelRatio || 1) / SCALE;
      ctx.save(); ctx.strokeStyle = 'rgba(110,220,200,0.95)'; ctx.fillStyle = 'rgba(110,220,200,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(sx, sy, 9 * pul, 4.5 * pul, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx, sy - 18); ctx.lineTo(sx - 4, sy - 26 - Math.sin(now / 240) * 2); ctx.lineTo(sx + 4, sy - 26 - Math.sin(now / 240) * 2); ctx.closePath(); ctx.fill();
      if (sx < 10 || sy < 10 || sx > W - 10 || sy > H - 10) { const cx = W / 2, cy = H / 2, a = Math.atan2(sy - cy, sx - cx), rr = Math.min(W, H) / 2 - 30, ax = cx + Math.cos(a) * rr, ay = cy + Math.sin(a) * rr; ctx.translate(ax, ay); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill(); }
      ctx.restore(); } } catch (e) { }
    return r; }; });
  /* Jornada: reabrir a trilha e o objetivo escolhido no fim */
  if (typeof updateQuests === 'function') { const _uqTr = updateQuests; updateQuests = function () { const r = _uqTr.apply(this, arguments);
    try { const T = G.trilha || (G.me && G.me.feats && G.me.feats.tr); let el = document.getElementById('journal-trilha'); if (!el) { el = document.createElement('div'); el.id = 'journal-trilha'; const j = document.getElementById('journal'); j.insertBefore(el, j.querySelector('.gp-sub')); el.addEventListener('click', ev => { const b = ev.target.closest('[data-tr]'); if (b) Net.send({ t: 'trilha', a: b.dataset.tr }); }); }
      let h = ''; if (T && T.s <= 7) h = '<div class="gp-sub">Primeiros passos</div><div class="gp-note">Passo ' + T.s + ' de 7: ' + TRILHA.passos[T.s].n + '.' + (T.off ? ' <button data-tr="reabrir">Reabrir a trilha</button>' : '') + '</div>';
      else if (T && T.rumo && G.me) { const gold = G.me.gold || 0, minB = k => Math.min(...PROPS.filter(P => (k === 'casa' ? P.kind === 'house' : P.kind !== 'house' && P.kind !== 'bank') && P.buy > 0).map(P => P.buy));
        const tx = T.rumo === 'casa' ? 'Comprar uma casa: a mais barata custa ' + minB('casa').toLocaleString('pt-BR') + '; você tem ' + gold.toLocaleString('pt-BR') + ' na bolsa. Até lá, o aluguel semanal garante um teto.' : T.rumo === 'negocio' ? 'Comprar um negócio: o mais barato custa ' + minB('neg').toLocaleString('pt-BR') + '; você tem ' + gold.toLocaleString('pt-BR') + ' na bolsa. Os de extração (horta, mina, serraria) se pagam mais rápido.' : 'Política: ganhe o favor de uma das cinco casas (menu Casas, no TAB) e da coroa (doações e impostos em dia).';
        h = '<div class="gp-sub">Objetivo</div><div class="gp-note">' + tx + '</div>'; }
      el.innerHTML = h; } catch (e) { }
    return r; }; }
}
/* comer e beber contam pelo ato (no começo o novato ainda está quase saciado, e a barra quase não sobe) */
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiTr = useItem; useItem = function (p, k) { const n0 = p && p.inv ? p.inv[k] || 0 : 0, w0 = p ? p.water ?? 100 : 100, r = _uiTr.apply(this, arguments);
  try { const T = p && p.feats && p.feats.tr; if (T && T.s === 3) { if (FOOD[k] && (p.inv[k] || 0) < n0) T.ate = 1; if ((k === 'water' || k === 'tea' || k === 'ale') && ((p.water ?? 100) > w0 || (p.inv[k] || 0) < n0)) T.drank = 1; } } catch (e) { }
  return r; }; }
