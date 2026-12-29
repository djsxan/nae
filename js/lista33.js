// ============================================================
//  LISTA 33 (v1.320.0, 12/12)
//  1. Ninguém fica "arrastado" por um lobo morto: quem era arrastado, agarrado ou carregado por quem já não existe é solto.
//     (Antes o servidor ignorava os passos desse jogador, e todo morador respondia "chegue mais perto".)
//  2. Dormir: a cama vale pelo lugar dela, não pelo número na lista (a ordem mudava conforme as alas eram construídas).
//  3. Soltar itens no chão: ficam num saquinho que qualquer um pega (B ou F); dura enquanto o mundo existir.
//  4. Histórico do baú da Herdade: quem pôs, quem tirou e o que os trabalhadores e as obras gastaram.
//  5. Mãe Candeia e Ti Benta curam como a Irmã Lúmina.
//  6. Segurança não usa mochila própria, mas pode carregar a sua.
//  7. Cores: um botão com a cor de agora; a grade só aparece quando se clica nele (js/cor.js).
// ============================================================
const L33 = { baulog: 40, soltoR: 1.6, cura: { oc_refugio: { nome: 'Candeia', b: 'Ela passa cinza morna nas suas feridas e elas se fecham. — Quem trata dos mortos aprende o que segura um vivo de pé. Vai, que ainda não é a sua hora.', s: 'Inteiro. Nem um dedo a menos. Volte quando perder algum.', r: 'Ossos velhos, linha preta e um nome que você não vai repetir. Pronto: o que foi arrancado voltou.' },
  tv_benta: { nome: 'Ti Benta', b: 'Arruda, cachaça e reza forte. Pronto, filho: ferida fechada. Agora vá com calma, que eu não gosto de costurar o mesmo marujo duas vezes.', s: 'Mas você está inteirinho, filho! Deus conserve.', r: 'Fecha os olhos e morde este pano... Pronto. Braço e perna no lugar, como a sua mãe fez.' } } };

/* ================= SERVIDOR ================= */
function l33Livra(p) { if (!p) return; const tinha = p.dragBy || p.gripBy || p.grabbed, d = p.dragBy;
  for (const id in S.monsters || {}) { const m = S.monsters[id]; if (m.dragging === p.id) m.dragging = null; if (m.leadP === p.id) m.leadP = null; if (m.carrying === p.id) m.carrying = null; }
  for (const q of Object.values(S.players || {})) if (q.drag && q.drag.k === 'p' && q.drag.id === p.id) { try { stopDrag(q); } catch (e) { q.drag = null; } }
  p.dragBy = null; p.dragBy2 = null; p.dragMode = null; p.gripBy = null; p.grabbed = null; if (tinha) near(p.x, p.y, { t: 'drag', by: d || 0, k: 'p', id: p.id, mode: null }); }
/* criaturas que agarram e cuidam sozinhas de soltar (cada arquivo tem a sua conferência a cada passo); v1.420: draugr, ghūl, lobisomem, troll e harpia */
const L33_GAR = new Set(['tecela', 'kappa', 'estepe', 'draugr', 'ghul', 'lobis', 'trollm', 'harpia', 'fatuo', 'kishi', 'mapinguari', 'rakshasa', 'jiangshi']);
/* quem segura este jogador ainda existe e ainda o segura? */
function l33Segura(tag, p, campo) { tag = String(tag); if (tag[0] === 'w' && tag[1] === ':') { const m = S.monsters[tag.slice(2)]; return !!m && m.dragging === p.id; }
  if (tag[0] === 'm' && tag[1] === ':') { const m = S.monsters[tag.slice(2)]; return !!m && (m[campo] === p.id || !!(p.gar && p.gar.m === m.id && (L33_GAR.has(p.gar.k) || typeof PRESA !== 'undefined' && !!PRESA[p.gar.k] /* v1.421: todo agarrão de js/presa.js, chefes incluídos */ /* v1.419: preso pela tecelã (js/tecela.js) ou pelo kappa (js/kappa.js) */ || m.gp && m.gp.f === 3) /* v1.418: preso no garrote de um salteador (js/salteadores.js) */)); }
  if (tag[0] === 'n' && tag[1] === ':') { const n = S.npcs[tag.slice(2)]; return !!n && !n.dead && (campo !== 'carrying' || n.carrying === p.id); }
  const q = S.players[tag]; return !!q && (campo === 'carrying' ? q.carrying === p.id : !!q.drag && q.drag.id === p.id); }
function l33Vigia() { let n = 0; for (const p of Object.values(S.players || {})) { let solta = false;
    if (p.dragBy && !l33Segura(p.dragBy, p, 'leadP')) { near(p.x, p.y, { t: 'drag', by: p.dragBy, k: 'p', id: p.id, mode: null }); p.dragBy = null; p.dragMode = null; solta = true; }
    if (p.gripBy && !l33Segura(p.gripBy, p, 'drag')) { p.gripBy = null; p.esc = 0; p.choked = false; solta = true; }
    if (p.carriedBy && !l33Segura(p.carriedBy, p, 'carrying')) { near(p.x, p.y, { t: 'carry', by: p.carriedBy, id: null }); p.carriedBy = null; solta = true; }
    if (p.grabbed && !S.monsters[p.grabbed]) { p.grabbed = null; solta = true; }
    if (solta) { n++; p.lastMv = now_(); sendStat(p); Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: p.z || 0, fl: p.fl || 0, fb: p.fb ?? -1 }); } }
  return n; }

/* 3. itens no chão: um monte que não é de ninguém (o desenho de cada item fica em js/chaoitens.js) */
const l33Guarda = () => { if (!S.estate) return; S.estate.solto = Object.values(packsS()); estateSave(); };   /* lista 38: também as mochilas largadas, não só os saquinhos */
function l33Volta() { if (!S.estate || S.l33E === S.estate) return; S.l33E = S.estate; for (const P of S.estate.solto || []) { if (!P || !P.inv || !PACK_INFO[P.sz] || (P.solta && !Object.keys(P.inv).length)) continue; S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN; packsS()[id] = Object.assign({}, P, { id, t: now_() }); } }
function l33Solta(p, k, q) { k = String(k || ''); q = Math.max(1, Math.min(9999, q | 0)); if (!LOOT[k] || !(p.inv[k] > 0) || p.downed || p.bound) return; if (k === 'hd_carta' || (typeof CV_KEEP !== 'undefined' && CV_KEEP.includes(k))) { tell(p, 'Isso é importante demais para largar no chão.'); return; }
  const t = Math.min(q, p.inv[k]), max = PACK_INFO.saco.slots; let P = Object.values(packsS()).find(o => o.solta && !o.arr /* o dardo caído some em 60 s e levava junto o que se soltasse perto */ && (o.fl || 0) === (p.fl || 0) && Math.abs((o.z || 0) - (p.z || 0)) < 0.6 && dist(o.x, o.y, p.x, p.y) <= L33.soltoR && (o.inv[k] || Object.keys(o.inv).length < max));
  if (!P) { const a = isFinite(p.fa) ? p.fa : 0; let x = p.x + Math.cos(a) * 0.5, y = p.y + Math.sin(a) * 0.5; if (!canStandZ(x, y, p.z || 0, 0.15, p.fl || 0, p.fb ?? -1)) { x = p.x; y = p.y; } S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN;
    P = packsS()[id] = { id, sz: 'saco', sk: 'rustico', inv: {}, x, y, z: p.z || 0, fl: p.fl || 0, fb: p.fb ?? -1, own: '', ownName: 'ninguém', t: now_(), table: false, priv: false, solta: 1 }; }
  p.inv[k] -= t; if (!p.inv[k]) { delete p.inv[k]; if (Array.isArray(p.poc)) p.poc = p.poc.filter(x => x !== k); } P.inv[k] = (P.inv[k] || 0) + t; P.t = now_(); anim('p', p, 'kneelput', p.x, p.y, { ms: 900 });
  sendStat(p); l33Guarda(); tell(p, 'Você deixou ' + (t > 1 ? t + ' × ' : '') + LOOT[k].name + ' no chão. F perto dele pega de volta.'); }
/* pega tudo o que couber */
function l33Pega(p, P) { let n = 0, fica = 0; for (const k of Object.keys(P.inv)) { if (!p.inv[k] && Object.keys(p.inv).length >= invCap(p)) { fica++; continue; } p.inv[k] = (p.inv[k] || 0) + P.inv[k]; n += P.inv[k]; delete P.inv[k]; }
  if (!Object.keys(P.inv).length) delete packsS()[P.id]; if (n) anim('p', p, 'kneelput', p.x, p.y, { ms: 900 }); sendStat(p); l33Guarda(); tell(p, fica ? (n ? 'Você pegou o que coube; ' : 'Sem espaço: ') + fica + ' tipo' + (fica > 1 ? 's' : '') + ' de item ' + (fica > 1 ? 'ficaram' : 'ficou') + ' no chão.' : 'Você pegou tudo do chão.'); }

/* 4. histórico do baú da Herdade */
function l33Foto() { const H = typeof hdRec === 'function' ? hdRec() : null; return H && H.bau ? Object.assign({}, H.bau) : null; }
function l33Conta(antes, quem) { const H = typeof hdRec === 'function' ? hdRec() : null; if (!H || !H.bau || !antes) return; const mais = [], menos = []; for (const k of new Set([...Object.keys(antes), ...Object.keys(H.bau)])) { const d = (H.bau[k] || 0) - (antes[k] || 0); if (d > 0) mais.push([k, d]); else if (d < 0) menos.push([k, -d]); }
  if (!mais.length && !menos.length) return; const L = H.bauLog = H.bauLog || [], u = L[L.length - 1], dia = estDay(), h = Math.floor(empHour()), soma = (A, B) => { for (const [k, n] of B) { const q = A.find(z => z[0] === k); if (q) q[1] += n; else A.push([k, n]); } };
  if (u && u.q === quem && u.d === dia && u.h === h) { soma(u.p, mais); soma(u.t, menos); } else L.push({ d: dia, h, q: quem, p: mais, t: menos }); while (L.length > L33.baulog) L.shift(); S.l33B = l33Foto(); }
/* o que mudou sem passar pelos ganchos (obra pronta, plantio, doméstica, barco) */
function l33BauVigia() { const H = typeof hdRec === 'function' ? hdRec() : null; if (!H || !H.dono) { S.l33B = null; return; } if (S.l33BH !== H) { S.l33BH = H; S.l33B = l33Foto(); return; } if (S.l33B) l33Conta(S.l33B, 'Obras, plantio e serviços da casa'); S.l33B = l33Foto(); }

/* 5. cura da Candeia e da Benta */
function l33Cura(p, id, a) { const C = L33.cura[id], n = S.npcs && S.npcs[id]; if (!C || !n) return; const say = text => Net.toOne(p.id, { t: 'npc', n: id, text });
  if (n.dead || n.downed) { tell(p, n.name + ' não pode ajudar agora.'); return; } if ((n.fl || 0) !== (p.fl || 0) || dist(p.x, p.y, n.x, n.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; }
  if (a === 'l33membros') { if (!((p.lost || 0) & 30)) { say(C.s); return; } if (!p.freeLimb) p.freeLimb = true; else if (!canPay(p, RITUAL_PRICE)) { say('Isso custa ' + RITUAL_PRICE + ' de ouro, e você não tem.'); return; } else debit(estOwner(p), p, RITUAL_PRICE);
    p.lost = 0; p.pro = 0; for (const k of BODY_PARTS) { p.body[k] = 100; p.bleed[k] = 0; } aoe('heal', p.x, p.y, { id: p.id }); sendStat(p); say(C.r); return; }
  p.hp = p.maxHp; p.mp = p.maxMp; p.buffs.bless = now_() + 180000; if (p.body) for (const k of BODY_PARTS) { if ((p.lost || 0) & (LOST[k] || 0)) continue; p.body[k] = 100; p.bleed[k] = 0; } p.infect = 0; p.infT = 0; p.cold = 0;
  aoe('heal', p.x, p.y, { id: p.id }); near(n.x, n.y, { t: 'anim', w: 'n', id, a: 'talk', txt: '✨', ms: 1 }); sendStat(p); say(C.b + ((p.lost || 0) & 30 ? ' O que foi arrancado eu também devolvo: é só pedir.' : '')); }

/* 6. o segurança leva a mochila do patrão */
const l33SegPack = id => Object.values(packsS()).find(P => P.seg === id);
function l33SegMochila(p, m) { const r = segList(estOwner(p)).find(x => segNid(x) === m.id), n = r && S.npcs[segNid(r)]; if (!r || !n) return; if (n.dead || n.downed || r.jail || r.flee) { tell(p, r.n + ' não pode agora.'); return; } if ((n.fl || 0) !== (p.fl || 0) || dist(n.x, n.y, p.x, p.y) > 3.5) { tell(p, 'Chegue mais perto de ' + r.n + '.'); return; }
  const P = l33SegPack(n.id); if (m.a === 'segmoabre') { if (P) packOpen(p, P); return; }
  if (m.a === 'segmodevolve') { if (!P) return; if (p.pk) { tell(p, 'Você já está com uma mochila nas costas. Tire a sua primeiro (B).'); return; } P.seg = null; n.pk = null; packWear(p, P); empSay(n, 'Aqui está, sem faltar nada.'); segSend(estOwner(p)); return; }
  if (P) { tell(p, r.n + ' já leva uma mochila.'); return; } if (!p.pk) { tell(p, 'Você está sem mochila nas costas.'); return; } if (p.downed || p.bound || p.lifted || p.carrying || p.sleep != null) return;
  const antes = new Set(Object.keys(packsS())); packDrop(p); const N = Object.values(packsS()).find(o => !antes.has(o.id)); if (!N) return; N.seg = n.id; N.priv = false; N.table = false; Object.assign(N, { x: n.x, y: n.y, z: n.z || 0, fl: n.fl || 0, fb: n.fb ?? -1 }); l33SegVisual(n, N);
  empSay(n, 'Deixa comigo.'); tell(p, r.n + ' leva a sua mochila. Perto dele, I abre e B põe de volta nas suas costas.'); sendStat(p); segSend(estOwner(p)); }
function l33SegVisual(n, P) { const q = Object.keys(P.inv).length, fb = Math.min(4, Math.floor(q / Math.max(1, PACK_INFO[P.sz].slots) * 5)); if (!n.pk || n.pk.sz !== P.sz || n.pk.sk !== P.sk || n.pk.fb !== fb) n.pk = { sz: P.sz, sk: P.sk, fb }; }
function l33SegAnda() { for (const P of Object.values(packsS())) { if (!P.seg) continue; const n = S.npcs[P.seg]; if (!n || n.dead) { const o = Object.values(S.players).find(q => estOwner(q) === P.own); P.seg = null; if (n) n.pk = null; P.t = now_(); if (o) tell(o, '⚠ A sua mochila ficou no chão onde o segurança estava.'); continue; } Object.assign(P, { x: n.x, y: n.y, z: n.z || 0, fl: n.fl || 0, fb: n.fb ?? -1, t: now_() }); l33SegVisual(n, P); } }

if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof hostOnClient === 'function') {
  Nae.gancho('hostOnClient', 'lista33.msgs', function (next, from, m) { const p = S.players && S.players[from]; if (!p || !m) return next(from, m);
    if (m.t === 'solta') { l33Solta(p, m.k, m.q); return; }
    if (m.t === 'pegachao') { const P = packNear(p, PACK.near); if (P && P.solta) l33Pega(p, P); return; }
    if (m.t === 'emp' && /^segmo/.test(String(m.a || ''))) { l33SegMochila(p, m); return; }
    if (m.t === 'npc' && /^l33/.test(String(m.a || ''))) { l33Cura(p, String(m.n || ''), m.a); return; }
    if (m.t === 'sleep' && m.on && isFinite(m.bx)) { const c = B => B && (B.fl || 0) === (m.bf | 0) && Math.hypot(B.x - m.bx, B.y - m.by) < 0.06; if (!c(BEDS[m.b | 0])) { const k = BEDS.findIndex(c); if (k >= 0) m = Object.assign({}, m, { b: k }); } }
    if (m.t === 'hd' && m.a !== 'info') { const antes = l33Foto(); l33BauVigia(); const r = next(from, m); l33Conta(antes, p.name); return r; }
    return next(from, m); }, 42010);
  Nae.gancho('estateTick', 'lista33.vigia', function (next, now) { const r = next(now); try { l33Volta(); l33SegAnda(); if (now - (S.l33T || 0) >= 1000 || now < S.l33T) { S.l33T = now; l33Vigia(); l33BauVigia(); } } catch (e) { console.warn('lista33', e); } return r; }, 35910);
  if (typeof empNpcTick === 'function') { const _en33 = empNpcTick; empNpcTick = function (n) { if (n.hdDom == null) return _en33.apply(this, arguments); const antes = l33Foto(), r = _en33.apply(this, arguments); try { l33Conta(antes, String(n.name || 'Trabalhador').split(',')[0]); } catch (e) { } return r; }; }
  if (typeof packMine === 'function') { const _pm33 = packMine; packMine = function (p, P) { return !!(P && P.solta) || _pm33(p, P); }; }
  if (typeof packWear === 'function') { const _pw33 = packWear; packWear = function (p, P) { if (P && P.solta) { l33Pega(p, P); return; } if (P && P.seg) { const n = S.npcs[P.seg]; P.seg = null; if (n) n.pk = null; } return _pw33.apply(this, arguments); }; }
  if (typeof packXfer === 'function') { const _px33 = packXfer; packXfer = function (p, m) { const P = packsS()[m && m.id], r = _px33.apply(this, arguments); if (P && P.solta) { if (!Object.keys(P.inv).length) delete packsS()[P.id]; l33Guarda(); } return r; }; }
  if (typeof packRows === 'function') { const _pr33 = packRows; packRows = function (r) { return _pr33.apply(this, arguments).map(c => { const P = packsS()[c[0]]; if (P && (P.solta || P.seg)) c[9] = P.seg ? P.seg : 1; return c; }); }; }
  if (typeof npcPackOf === 'function') { const _np33 = npcPackOf; npcPackOf = function (n) { if (n && n.seg && n.pk === undefined) n.pk = null; return _np33.apply(this, arguments); }; }   /* segurança não usa mochila própria */
  if (typeof l24BauManda === 'function') { l24BauManda = function (p, H) { Net.toOne(p.id, { t: 'hdbau', bau: H.bau || {}, max: typeof hdBauMax === 'function' ? hdBauMax(H) : HD.bau, log: (H.bauLog || []).slice(-L33.baulog), dia: estDay() }); }; }
}

/* ================= CLIENTE ================= */
if (typeof NPC_DIALOG !== 'undefined') for (const id in L33.cura) if (NPC_DIALOG[id]) { const o = NPC_DIALOG[id].opts, i = o.findIndex(q => q[1] && (q[1].a === 'tvtalk')); o.splice(i + 1, 0, ['✨ Tratar as feridas (grátis)', { a: 'l33cura' }], ['Devolver os membros perdidos — ' + RITUAL_PRICE + ' ouro (o primeiro é de graça)', { a: 'l33membros' }]); }
if (typeof document !== 'undefined' && typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  { const st = document.createElement('style'); st.textContent = '.l33log{max-height:150px;overflow:auto;margin:0 12px 8px;font-size:12.5px;line-height:1.45}.l33log div{padding:3px 0;border-top:1px solid rgba(255,255,255,.08)}.l33log .m{color:#a8d48a}.l33log .t{color:#e8a080}'; document.head.appendChild(st); }
  const fecha = corFecha, perto = corPerto;
  /* 3. menu do item na mochila (botão direito; no celular, segurar o dedo) */
  function menuItem(k, x, y) { const L = LOOT[k], n = (typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv || {})[k] | 0; if (!L || !n) return; fecha(); const d = document.createElement('div'); d.className = 'l33m'; d.innerHTML = '<b>' + L.icon + ' ' + esc(L.name) + (n > 1 ? ' ×' + n : '') + '</b>'; const op = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { fecha(); fn(); setTimeout(updateInv, 300); }; d.appendChild(b); }, solta = q => Net.send({ t: 'solta', k, q });
    if (k === 'log') { op('🪓 Rachar 1 em lenha (dá 2)', () => Net.send({ t: 'racha', q: 1 })); if (n > 1) op('🪓 Rachar todas (dá ' + n * 2 + ' lenhas)', () => Net.send({ t: 'racha', q: n })); }   /* js/lenha.js */ if (typeof vsEspaco === 'function' && vsEspaco(G.me, k)) op('Equipar', () => vsEquipa(k)); op(((G.me.poc || []).includes(k)) ? 'Tirar do bolso' : 'Pôr no bolso', () => Net.send({ t: 'poc', k })); op(n > 1 ? 'Soltar 1 no chão' : 'Soltar no chão', () => solta(1)); if (n > 2) op('Soltar metade (' + Math.floor(n / 2) + ')', () => solta(Math.floor(n / 2))); if (n > 1) op('Soltar tudo (' + n + ')', () => solta(n));
    op('Jogar fora de vez', () => { const go = () => { Net.send({ t: 'descarta', k, q: n }); setTimeout(updateInv, 300); }; if (typeof gameAsk === 'function') gameAsk('Jogar fora ' + (n > 1 ? n + ' × ' : '') + L.name + '? Some de vez.', { yes: 'Jogar fora', no: 'Não' }).then(ok => { if (ok) go(); }); else go(); }); perto(d, x, y); }
  window.l33MenuItem = menuItem;

  /* saquinho no chão: F pega */
  const chao = () => { const P = typeof packNearClient === 'function' ? packNearClient(PACK.near) : null; return P && P.tipo === 1 ? P : null; };
  if (typeof hdF === 'function') Nae.gancho('hdF', 'lista33.chao', function (next) { try { if (G.me && !G.me.downed && chao()) { Net.send({ t: 'pegachao' }); return true; } } catch (e) { } return next(); }, 540);
  if (typeof jobsPrompt === 'function') Nae.gancho('jobsPrompt', 'lista33.chao', function (next) { try { if (chao()) { const c = chao(), n = typeof chaoNome === 'function' ? chaoNome(c) : 'no chão'; return 'F: pegar ' + (n === 'no chão' ? 'o que está no chão' : n) + ' · I: escolher'; }; } catch (e) { } return next(); }, 540);

  /* 4. histórico no painel do baú */
  if (typeof l24BauPainel === 'function') { const _bp33 = l24BauPainel; l24BauPainel = function (m) { const r = _bp33.apply(this, arguments); try { const d = document.getElementById('hdbau'); if (!d || !m.log) return r; const nome = k => (LOOT[k] ? LOOT[k].name.toLowerCase() : k), L = m.log.slice().reverse(), b = document.createElement('div'); b.className = 'gp-note'; b.innerHTML = '<button type="button" class="est-btn" style="font-size:12.5px;padding:4px 10px">' + (G.l33log ? 'Esconder o histórico' : '📜 Quem mexeu neste baú') + '</button>'; b.firstChild.onclick = () => { G.l33log = !G.l33log; l24BauPainel(m); }; d.appendChild(b);
        if (G.l33log) { const h = document.createElement('div'); h.className = 'l33log'; h.innerHTML = L.map(e => '<div><b>' + esc(e.q) + '</b> · ' + (e.d === m.dia ? 'hoje' : e.d === m.dia - 1 ? 'ontem' : 'há ' + (m.dia - e.d) + ' dias') + ', ' + e.h + 'h<br>' + (e.p.length ? '<span class="m">+ ' + e.p.map(([k, n]) => n + ' ' + esc(nome(k))).join(', ') + '</span> ' : '') + (e.t.length ? '<span class="t">− ' + e.t.map(([k, n]) => n + ' ' + esc(nome(k))).join(', ') + '</span>' : '') + '</div>').join('') || '<div>Nada registrado ainda.</div>'; d.appendChild(h); } } catch (e) { } return r; }; }

  /* 6. botões no menu do segurança */
  if (typeof segMenu === 'function') { const _sm33 = segMenu; segMenu = function (id) { const r = _sm33.apply(this, arguments); try { const d = document.getElementById('segmenu'), ls = d && d.querySelector('.lift-list'); if (!ls) return r; const leva = (G.packs || []).find(P => P.tipo === id);
        const opt = (a, ic, t, sub) => '<button class="lift-btn" data-l33="' + a + '"><span class="lift-n">' + ic + '</span><span><b>' + t + '</b><br><small>' + sub + '</small></span></button>'; ls.insertAdjacentHTML('beforeend', leva ? (leva.mine ? opt('segmoabre', '🎒', 'Abrir a minha mochila', 'Pegar ou guardar itens enquanto ele carrega.') + opt('segmodevolve', '🎒', 'Devolva a minha mochila', 'Ela volta para as suas costas.') : '') : G.me.pk ? opt('segmoleva', '🎒', 'Leve a minha mochila', 'Você anda sem o peso dela. Fica só com os bolsos; se ele cair, ela fica no chão.') : '');
        ls.querySelectorAll('[data-l33]').forEach(b => b.onclick = () => { Net.send({ t: 'emp', a: b.dataset.l33, id }); d.remove(); }); } catch (e) { } return r; }; }
}
