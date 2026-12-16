// ============================================================
//  LIVROS E INTELIGÊNCIA (lista 42, 16/12)
//  · Inteligência: habilidade nova do grupo Magias. Sobe lendo. No 100: +15% no dano de todas as magias e na persuasão
//    (reputação ganha, chance de um lorde ceder a uma chantagem; metade disso como desconto nas compras).
//  · Estante: o móvel "Estante de livros" do catálogo de decoração começa vazio. O dono enche com livros comprados,
//    achados ou ganhos; o móvel aparece mais cheio conforme a coleção. A coleção é do dono e vale em todas as estantes dele.
//  · Ler: emoji 📖 na roda, perto de uma estante. Cada livro dá um salto na primeira leitura; reler rende bem pouco.
//    As estantes públicas (Biblioteca da Escola, Clube, torre…) também servem, e rendem menos.
// ============================================================
const LIV = { perto: 1.9, lerMs: 20000, reler: 15000, ganho: [20, 45, 90], relerG: 0.5, pubG: 0.25, pubPrim: 6, chefe: [0.35, 0.06], persua: 1,
  L: {
    lv_elementos: ['Os Cinco Elementos', 0, 60, 'Fogo consome, Ar leva, Terra guarda, Luz revela e Água devolve.', '#b8402c'],
    lv_ervas: ['Ervas e Raízes', 0, 45, 'Onde nasce cada planta, e qual delas mata.', '#4f7a36'],
    lv_bestiario: ['Bestiário das Colinas', 0, 55, 'Lobos, javalis e trolls, desenhados por quem correu deles.', '#7a5a2c'],
    lv_mares: ['Roteiro dos Mares do Sul', 0, 50, 'Ventos, barras e bancos de areia até a Baía da Caveira.', '#2f6a8a'],
    lv_receitas: ['A Mesa de Dona Ilsa', 0, 40, 'Tortas, caldos e o segredo do pão que não endurece.', '#c08a3a'],
    lv_contos: ['Contos do Ronco do Dragão', 0, 40, 'Histórias de taverna. Metade é mentira; ninguém sabe qual.', '#8a3a5a'],
    lv_leis: ['Leis e Costumes de Nae', 0, 70, 'O que dá cadeia, o que dá multa e o que depende do juiz.', '#4a4a6a'],
    lv_contas: ['O Livro das Contas', 0, 65, 'Juros, estoques e a arte de vender caro sem parecer.', '#5a6a3a'],
    lv_retorica: ['A Língua de Prata', 1, 260, 'Como pedir, como calar e como fazer o outro achar que a ideia foi dele.', '#a8b0c0'],
    lv_duelista: ['Manual do Duelista', 1, 240, 'O feitiço que se anuncia já está meio desviado.', '#6a2a2a'],
    lv_estrelas: ['Tábuas das Estrelas', 1, 280, 'O céu de Nae, casa por casa, com notas à margem.', '#2a2f6a'],
    lv_casas: ['As Cinco Casas', 1, 250, 'Linhagens, rancores e casamentos que quase foram guerras.', '#7a1f3a'],
    lv_maquinas: ['Engenhos de Sxan', 1, 300, 'Desenhos de máquinas. Algumas até funcionam.', '#a86a2a'],
    lv_candeia: ['Memórias da Candeia', 2, 0, 'Escrito à luz de uma vela que nunca termina. Fala da gruta e de quem a guarda.', '#e8c050'],
    lv_dragao: ['Diário do Caçador de Dragões', 2, 0, 'As últimas páginas estão chamuscadas.', '#d0582a'],
    lv_circulo: ['O Sexto Elemento', 2, 0, 'O Círculo jura que este livro não existe.', '#7a4ab0'] } };
const LIV_N = {};   /* prédio → livros na estante do dono (para desenhar) */
let LIV_CUR = null, LIV_P = null;
if (typeof LOOT !== 'undefined') for (const k in LIV.L) { const [n, r, pr, d, c] = LIV.L[k]; LOOT[k] = { name: n, price: pr || 900, icon: '📕', color: c, kg: 0.8, desc: 'Livro. ' + d + ' Guarde numa estante sua e leia perto dela (emoji 📖).' }; if (typeof RARO_ITEM !== 'undefined') RARO_ITEM[k] = [0, 2, 4][r]; }
if (typeof USE !== 'undefined') { USE.magic.cat = 'Magias'; USE.intel = { name: 'Inteligência', cat: 'Magias', K: 300, desc: 'Sobe lendo: emoji 📖 perto de uma estante de livros. Mais dano em todas as magias e mais persuasão (reputação, preços e conversas difíceis). A primeira leitura de cada livro é a que mais rende.' }; }
if (typeof TRADE !== 'undefined') { if (TRADE.st_scroll) { Object.assign(TRADE.st_scroll.sell, { lv_contos: 1, lv_receitas: 1, lv_mares: 1, lv_leis: 1, lv_contas: 1, lv_bestiario: 1, lv_casas: 1, lv_retorica: 1 }); TRADE.st_scroll.buys = (TRADE.st_scroll.buys || []).concat(Object.keys(LIV.L)); } if (TRADE.st_arcane) Object.assign(TRADE.st_arcane.sell, { lv_elementos: 1, lv_estrelas: 1 }); if (TRADE.st_apoth) Object.assign(TRADE.st_apoth.sell, { lv_ervas: 1 }); }

/* a estante mais perto: { bi, fl, i, j } (móvel bookwall, ou as estantes de parede bookcase dos prédios públicos) */
function livPerto(p) { if (!p || (p.z || 0) >= 0.5) return null; const fl = p.fl || 0, bi = fl ? p.fb : WORLD.bld[tileAt(p.x, p.y)], b = BUILDINGS[bi]; if (!b) return null; let best = null, bd = LIV.perto;
  for (const f of interiorLayout(b, fl).F) { if (f.t !== 'bookwall' && f.t !== 'bookcase') continue; for (let i = 0; i < (f.w || 1); i++) for (let j = 0; j < (f.h || 1); j++) { const [x, y] = bLocal(b, f.i + i, f.j + j), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = { bi, fl, x, y, t: f.t }; } } }
  return best; }

/* ================= SERVIDOR ================= */
function livRec(k) { const E = S.estate; if (!E) return {}; E.livros = E.livros || {}; return E.livros[k] = E.livros[k] || {}; }
function livMinha(p, E) { const k = estOwner(p), b = BUILDINGS[E.bi]; if (E.t !== 'bookwall') return false;
  if (b.hd || b.hdAla) { const H = typeof hdRec === 'function' && hdRec(); return !!(H && (H.dono === k || (typeof hdMembro === 'function' && hdMembro(p, H)))); }
  for (const pid in (S.estate && S.estate.r) || {}) if (S.estate.r[pid].owner === k && PROPS_BY[pid] && PROPS_BY[pid].bi === E.bi) return true; return false; }
function livMapa() { const m = {}; for (const pid in (S.estate && S.estate.r) || {}) { const P = PROPS_BY[pid], r = S.estate.r[pid]; if (P && r.owner) m[P.bi] = Math.max(m[P.bi] || 0, Object.keys(((S.estate.livros || {})[r.owner]) || {}).length); } return m; }
function livLidos(p) { p.feats = p.feats || {}; return p.feats.liv = p.feats.liv || {}; }
function livManda(p) { const E = livPerto(p); if (!E) return; const meu = livMinha(p, E); Net.toOne(p.id, { t: 'livro', a: 'painel', meu, est: meu ? livRec(estOwner(p)) : null, lidos: livLidos(p), lendo: p.lendo ? p.lendo.k || 1 : 0, lv: useLvl(p, 'intel') }); }
function livPara(p, txt) { if (!p.lendo) return; p.lendo = null; near(p.x, p.y, { t: 'livro', a: 'anim', id: p.id, on: 0 }); if (txt) tell(p, txt); }
function livLe(p, k0) { if (p.downed || p.carriedBy || p.bound || p.atk) return; if (p.lendo) { livPara(p, '📖 Você fecha o livro.'); return; }
  const E = livPerto(p); if (!E) { tell(p, '📖 Para ler, fique perto de uma estante de livros.'); return; }
  const meu = livMinha(p, E), lid = livLidos(p), now = now_(); let k = null, novo = false;
  if (meu) { const L = Object.keys(livRec(estOwner(p))).filter(q => LIV.L[q]); if (!L.length) { tell(p, '📖 A sua estante está vazia. Compre livros em Pergaminhos & Mapas, ou ache por aí, e guarde aqui (F).'); return; }
    k = k0 && L.includes(k0) ? k0 : L.filter(q => !lid[q]).sort((a, b) => LIV.L[b][1] - LIV.L[a][1])[0] || L[Math.floor(Math.random() * L.length)]; novo = !lid[k]; }
  else { const pk = '@' + E.bi; novo = !lid[pk]; k = pk; }
  p.sit = null; p.lendo = { k, novo, meu, t0: now, ate: now + (novo ? LIV.lerMs : LIV.reler), x: p.x, y: p.y };
  near(p.x, p.y, { t: 'livro', a: 'anim', id: p.id, on: 1, d: Math.atan2(E.y - p.y, E.x - p.x) });
  tell(p, meu ? '📖 Você abre "' + LIV.L[k][0] + '"' + (novo ? ' pela primeira vez.' : ' mais uma vez.') + ' Fique parado até terminar.' : '📖 Você pega um volume da estante pública. Fique parado até terminar.'); }
function livTick(now) { for (const p of Object.values(S.players)) { const R = p.lendo; if (!R) continue;
    if (p.downed || Math.hypot(p.x - R.x, p.y - R.y) > 0.35 || (p.lastCombat || 0) > R.t0 || p.atk) { livPara(p, '📖 Leitura interrompida.'); continue; } if (now < R.ate) continue;
    const l0 = useLvl(p, 'intel'), lid = livLidos(p), g = R.novo ? (R.meu ? LIV.ganho[LIV.L[R.k][1]] : LIV.pubPrim) : R.meu ? LIV.relerG : LIV.pubG; lid[R.k] = Math.min(999, (lid[R.k] || 0) + 1); useGain(p, 'intel', g); const l1 = useLvl(p, 'intel');
    if (R.novo) { if (R.meu) gainXp(p, 20 + 30 * LIV.L[R.k][1]); tell(p, '📖 ' + (R.meu ? '"' + LIV.L[R.k][0] + '" terminado' : 'Você leu o que esta estante tinha de melhor') + '. Inteligência ' + l0 + ' → ' + l1 + '.'); livPara(p); } else { R.novo = false; R.t0 = now; R.ate = now + LIV.reler; if (l1 > l0) tell(p, '📖 Inteligência ' + l1 + '.'); }
    sendStat(p); livManda(p); } }
function livMsg(p, m) { if (m.a === 'ler') { livLe(p, m.k); livManda(p); return; } if (m.a === 'ver') { livManda(p); return; }
  const E = livPerto(p), k = String(m.k || ''); if (!E || !LIV.L[k] || p.downed) return; if (!livMinha(p, E)) { tell(p, 'Esta estante é pública: só dá para ler.'); return; } const R = livRec(estOwner(p));
  if (m.a === 'poe') { if (!(p.inv[k] > 0)) return; if (R[k]) { tell(p, 'Esse livro já está na sua estante.'); return; } p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; R[k] = 1; tell(p, '📚 "' + LIV.L[k][0] + '" na estante (' + Object.keys(R).length + ' de ' + Object.keys(LIV.L).length + ').'); }
  else if (m.a === 'tira') { if (!R[k]) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; } delete R[k]; p.inv[k] = (p.inv[k] || 0) + 1; if (p.lendo && p.lendo.k === k) livPara(p); } else return;
  if (typeof estateSave === 'function') estateSave(); sendStat(p); livManda(p); Net.toAll({ t: 'livro', a: 'n', m: livMapa() }); }
/* um livro de presente ou achado: primeiro os que a pessoa ainda não leu nem tem */
function livDa(p, raro, txt) { const R = livRec(estOwner(p)), lid = livLidos(p), L = Object.keys(LIV.L).filter(k => LIV.L[k][1] === raro), falta = L.filter(k => !R[k] && !lid[k] && !(p.inv[k] > 0)), k = (falta.length ? falta : L)[Math.floor(Math.random() * (falta.length || L.length))];
  if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Havia um livro, mas a sua mochila está cheia.'); return null; } p.inv[k] = (p.inv[k] || 0) + 1; Net.toOne(p.id, { t: 'loot', k }); tell(p, '📕 ' + txt + ': "' + LIV.L[k][0] + '".'); sendStat(p); return k; }
if (typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('hostOnClient', 'livros.msgs', function (next, from, m) { const p0 = S.players[from]; if (m && m.t === 'livro') { if (p0) livMsg(p0, m); return; }
    const bau = m && m.t === 'open' && p0 && S.chests && S.chests[m.id], ja = bau && bau.opened.has(from), qd = p0 && p0.qdone ? Object.keys(p0.qdone).length : 0; LIV_P = p0 || null; let r; try { r = next(from, m); } finally { LIV_P = null; } const p = S.players[from];
    if (bau && !ja && bau.opened.has(from) && p) { const x = Math.random(); if (x < LIV.chefe[1]) livDa(p, 2, 'No fundo do baú do chefe, um livro raríssimo'); else if (x < LIV.chefe[0]) livDa(p, 1, 'No fundo do baú do chefe, um livro'); }
    if (m && m.t === 'hello' && p) { const L = m.feats && m.feats.liv, o = {}; if (L && typeof L === 'object') for (const k in L) if (LIV.L[k] || /^@\d+$/.test(k)) o[k] = clamp(L[k] | 0, 0, 999); p.feats = p.feats || {}; p.feats.liv = o; setTimeout(() => { if (S.players[from]) Net.toOne(from, { t: 'livro', a: 'n', m: livMapa() }); }, 2500); }
    return r; }, 42200);
  Nae.gancho('hostTick', 'livros.tick', function (next, ...a) { const r = next(...a); try { livTick(now_()); } catch (e) { console.warn('livros', e); } return r; }, 510);
  Nae.gancho('questCredit', 'livros.contrato', function (next, p, type) { const antes = Object.assign({}, p.qdone); const r = next(p, type); try { for (const id in p.qdone || {}) if (!antes[id]) livDa(p, 0, 'De agradecimento pelo contrato, um livro'); } catch (e) { } return r; }, 510);   /* a primeira vez de cada contrato */
  /* Inteligência: magias mais fortes… */
  Nae.gancho('roll', 'livros.intel', function (next, p, mult, tgt) { const r = next(p, mult, tgt); if (p && p.use && p.use.intel && !p._melee && (p.cls === 'mage' || p._el)) r.dmg = Math.max(1, Math.round(r.dmg * (1 + useBonus(p, 'intel')))); return r; }, 510);
  /* …e persuasão: reputação ganha, preços e a chance de um lorde ceder */
  Nae.gancho('repAdd', 'livros.persuasao', function (next, p, g, amt, why) { return next(p, g, amt > 0 && p && p.use ? amt * (1 + useBonus(p, 'intel')) : amt, why); }, 510);
  Nae.gancho('opPriceMul', 'livros.persuasao', function (next, n, p) { const v = next(n, p); return v && p && p.use ? v * (1 - useBonus(p, 'intel') / 2) : v; }, 42200);
  if (typeof bmAccept === 'function') Nae.gancho('bmAccept', 'livros.persuasao', function (next, w, f) { const v = next(w, f), p = LIV_P; return p && p.use ? Math.min(0.97, v + useBonus(p, 'intel')) : v; }, 510);
}

/* ================= CLIENTE ================= */
if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof Nae !== 'undefined') {
  G.lendo = {}; let livD = null;
  function livPainel(m) { let d = document.getElementById('livp'); const novo = !d; if (novo && !m.abre && !G.livAbre) return; G.livAbre = 0; if (!d) { d = document.createElement('div'); d.id = 'livp'; d.className = 'gpanel bau'; document.body.appendChild(d); } livD = m;
    const inv = (typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv) || {}, est = m.est || {}, N = Object.keys(LIV.L).length, capa = (k, lado) => { const L = LIV.L[k], li = m.lidos && m.lidos[k]; return '<div class="lv-it r' + L[1] + '" data-lv="' + k + '" data-ld="' + lado + '" title="' + L[3].replace(/"/g, '&quot;') + '">' + (typeof miniTem === 'function' && miniTem(k) ? miniHTML(k) : '<i class="lv-capa" style="background:' + L[4] + '"></i>') + '<span><b>' + L[0] + '</b><small>' + ['Comum', 'Raro', 'Lendário'][L[1]] + ' · ' + (li ? 'já lido' + (li > 1 ? ' ' + li + ' vezes' : '') : 'ainda não lido') + '</small></span>' + (lado === 'bau' ? '<button class="b-q" data-ler="' + k + '">' + (li ? 'Reler' : 'Ler') + '</button>' : '') + '<button class="b-q" data-mv="' + k + '">' + (lado === 'bau' ? 'Levar' : 'Guardar') + '</button></div>'; };
    const E = Object.keys(est).filter(k => LIV.L[k]), I = Object.keys(inv).filter(k => LIV.L[k] && inv[k] > 0), ord = (a, b) => LIV.L[b][1] - LIV.L[a][1] || LIV.L[a][0].localeCompare(LIV.L[b][0]);
    d.innerHTML = '<div class="gp-head"><span>📚 ' + (m.meu ? 'Minha estante' : 'Estante pública') + '</span><button class="gp-x" title="Fechar (Esc)">✕</button></div><div class="lv-int">📖 Inteligência <b>' + m.lv + '</b><div class="hb-b"><i style="width:' + m.lv + '%"></i></div><small>+' + String(Math.round(m.lv * 1.5) / 10).replace('.', ',') + '% em magias e persuasão</small></div>' +
      (m.meu ? '<div class="b-corpo"><div class="b-lado"><div class="b-tit"><span>Na estante</span><small>' + E.length + ' de ' + N + ' livros</small></div><div class="b-esq lv-l">' + (E.sort(ord).map(k => capa(k, 'bau')).join('') || '<div class="b-vaz">Vazia. Guarde aqui os livros que comprar, achar ou ganhar.</div>') + '</div></div><div class="b-lado"><div class="b-tit"><span>🎒 Na mochila</span></div><div class="b-inv lv-l">' + (I.sort(ord).map(k => capa(k, 'mochila')).join('') || '<div class="b-vaz">Nenhum livro. Pergaminhos & Mapas vende alguns; baús de chefes e contratos dão outros.</div>') + '</div></div></div>'
        : '<div class="gp-note">Aqui você só lê: rende menos que uma estante sua. A primeira leitura em cada lugar vale mais. Para ter a sua, compre a Estante de livros no catálogo de decoração da sua casa.</div><div style="padding:6px 12px 12px"><button class="est-btn" data-ler="">📖 ' + (m.lendo ? 'Parar de ler' : 'Ler') + '</button></div>');
    d.querySelector('.gp-x').onclick = () => d.remove(); d.querySelectorAll('[data-ler]').forEach(b => b.onclick = () => Net.send({ t: 'livro', a: 'ler', k: b.dataset.ler })); d.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => Net.send({ t: 'livro', a: b.closest('[data-ld]').dataset.ld === 'bau' ? 'tira' : 'poe', k: b.dataset.mv })); }
  { const s = document.createElement('style'); s.textContent = '#livp{width:min(820px,94vw)}.lv-int{display:flex;align-items:center;gap:10px;margin:4px 0 8px}.lv-int .hb-b{flex:1;max-width:260px}.lv-int small{color:#b8a888}.lv-l{display:flex;flex-direction:column;gap:5px;max-height:46vh;overflow:auto;min-height:120px}.lv-it{display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:6px;border:1px solid #a8743a;background:#1c150e}.lv-it.r1{border-color:#3f8ee8}.lv-it.r2{border-color:#f0c93a}.lv-it span{flex:1;min-width:0}.lv-it small{display:block;color:#b8a888;font-size:12px}.lv-capa{width:24px;height:32px;border-radius:2px 4px 4px 2px;border-left:4px solid rgba(0,0,0,.35);box-shadow:inset -3px 0 0 #efe6cc;flex:none}'; document.head.appendChild(s); }
  Nae.gancho('progEvent', 'livros.msgs', function (next, m, now) { if (!m || m.t !== 'livro') return next(m, now);
    if (m.a === 'painel') livPainel(m); else if (m.a === 'anim') { if (m.on) { G.lendo[m.id] = performance.now(); const e = G.players[m.id]; if (e && m.d != null) e.dir = dirFromVecS(Math.cos(m.d), Math.sin(m.d)); } else delete G.lendo[m.id]; } else if (m.a === 'n') { for (const k in LIV_N) delete LIV_N[k]; Object.assign(LIV_N, m.m); } return true; }, 42200);
  /* a pose: livro aberto nas mãos */
  Nae.gancho('heroPoseFor', 'livros.pose', function (next, e, now) { const P = next(e, now), t = e && !e.isNpc && G.lendo[e.id]; if (t && !e.walking && !P.act) { P.idle = { k: 'read', f: 5 + Math.floor((now - t) / 900) % 2 }; P.hold = 'book'; } return P; }, 42200);
  Nae.gancho('emoteList', 'livros.ler', function (next) { const L = next(); return (G.me && G.me.bathing) || L.some(e => e.k === 'ler') ? L : L.concat([{ k: 'ler', n: G.lendo[G.myId] ? 'Parar de ler' : 'Ler', i: '📖' }]); }, 42200);
  Nae.gancho('closeEmoteWheel', 'livros.ler', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && it.k === 'ler') { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); Net.send({ t: 'livro', a: 'ler' }); return; } } return next(fire); }, 42200);
  const aqui = () => { const me = G.me; return me && !me.downed && G.started ? livPerto(me) : null; };
  Nae.gancho('prazInPool', 'livros.f', function (next) { return next() || !!aqui(); }, 42200);
  Nae.gancho('prazPoolMenu', 'livros.f', function (next) { if (!aqui()) return next(); const d = document.getElementById('livp'); if (d) { d.remove(); return; } G.livAbre = 1; Net.send({ t: 'livro', a: 'ver' }); }, 42200);
  Nae.gancho('jobsPrompt', 'livros.f', function (next) { return aqui() ? 'F: estante de livros · 📖 na roda de emojis: ler' : next(); }, 42200);
  setInterval(() => { const d = document.getElementById('livp'); if (d && !aqui()) d.remove(); }, 400);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const d = document.getElementById('livp'); if (d) { d.remove(); e.stopImmediatePropagation(); } } }, true);
  /* desenho: a estante do dono aparece conforme a coleção */
  if (typeof decoKey === 'function') Nae.gancho('decoKey', 'livros.cheia', function (next, b, fl) { const n = LIV_N[BUILDINGS.indexOf(b)]; return next(b, fl) + (n == null ? '' : '|lv' + n); }, 42200);
  if (typeof mInterior === 'function') { const _mi = mInterior; mInterior = function (b, fl) { const n = LIV_N[decoBi(b)]; LIV_CUR = n == null ? null : n / Object.keys(LIV.L).length; try { return _mi.apply(this, arguments); } finally { LIV_CUR = null; } }; }
  /* arrastar (js/arrastabau.js) */
  if (typeof ARB !== 'undefined') ARB.janelas.unshift({ sel: '#livp', item: el => { const b = el.closest('[data-lv]'); return b ? { lado: b.dataset.ld, k: b.dataset.lv, el: b } : null; }, zona: (d, t) => { const l = t.closest('.b-lado'); return l ? (l.querySelector('.b-inv') ? 'mochila' : 'bau') : null; }, passa: info => Net.send({ t: 'livro', a: info.lado === 'bau' ? 'tira' : 'poe', k: info.k }), guarda: (d, k) => { if (!LIV.L[k] || !livD || !livD.meu) return false; Net.send({ t: 'livro', a: 'poe', k }); return true; } });
}
