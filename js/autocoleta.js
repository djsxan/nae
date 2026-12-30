// ============================================================
//  AUTO COLETA (lista 23, 05/12): na roda de emojis (T), "Coleta automática" abre a escolha do recurso. O personagem
//  procura o ponto mais perto (até 30 casas), anda até ele, coleta como na coleta manual e passa ao próximo.
//  Para quando você anda (teclas ou clique), quando a mochila enche, quando acaba o recurso por perto, ao montar ou
//  cair. Se um bicho o ataca, ele saca a arma, luta até matar o bicho e volta a coletar. Cansado, espera e continua.
//  Tudo no cliente: usa a mesma coleta da tecla F (G.gath → mensagens 'gathering'/'gather'), que o anfitrião valida.
// ============================================================
/* v1.253.1 (05/12): a auto coleta nunca arranca toco (o toco é o que faz a árvore rebrotar); "Mato da Herdade" limpa
   capim, moitas e flores dentro da cerca pelo mesmo pedido do F ('hd' limpar), e conta na missão de limpar o mato. */
const AC = { raio: 30, matoMs: [1100, 2500], esperaMs: 2600, lutaR: 3.4, golpeMs: 650,
  recursos: [{ k: 'mato', n: 'Mato da Herdade (limpar)', i: '🍃', hd: 1 }, { k: 'log', n: 'Toras (árvores, sem os tocos)', i: '🪵', tool: 'axe', item: 'log' },
    { k: 'hardwood', n: 'Madeira de lei (carvalho)', i: '🌳', tool: 'axe', item: 'hardwood' },
    { k: 'ore', n: 'Minério (pedras e rochas)', i: '⛏', tool: 'pickaxe', item: 'ore' },
    { k: 'flaxraw', n: 'Linho e plantas', i: '🌿', tool: 'sickle', item: 'flaxraw' },
    { k: 'plantas', n: 'Todas as plantas (linho, trigo, ervas, frutas, cogumelos e canteiros maduros)', i: '🌾', todas: 1 }] };   /* v1.279 */
/* v1.279: "Todas as plantas" — o que se colhe com a foice (linho, trigo, samambaia), frutas e ervas do mato (F, sem ferramenta)
   e, na Herdade, os canteiros maduros. Sem foice, pula o que pede foice e colhe o resto. */
const AC_CANT_VERDE = [0, 1, 6, 11, 13];
function acServeTodas(i) { const me = G.me; if (!me || WORLD.bld[i] >= 0) return null; const o = WORLD.obj[i];
  if (o === O.BERRY || o === O.HERB || (typeof colheQue === 'function' && !N2_AMORA.has(i) && colheQue(i))) return { modo: 'harvest' };
  const F = typeof HD_FOTO !== 'undefined' ? HD_FOTO[i] : null; if (F) { if (F[0] === 'hdcant' && !AC_CANT_VERDE.includes(F[1]) && G.hd && G.hd.eu) return { modo: 'cant' }; return null; }
  const G0 = typeof gatherOf === 'function' ? gatherOf(o) : null; if (!G0 || G0.toco || G0.tool !== 'sickle' || !(me.inv && me.inv.sickle)) return null; const lv = typeof profLv === 'function' ? profLv((me.prof || {})[G0.prof]) : 1; return lv >= G0.min ? Object.assign({ modo: 'gath' }, G0) : null; }
if (typeof G !== 'undefined') G.acol = null;
const acRec = k => AC.recursos.find(r => r.k === k);
function acServe(i, R) { if (R.todas) return acServeTodas(i); if (R.hd) { const x = i % MAP_W, y = Math.floor(i / MAP_W); return typeof HD_MATO === 'function' && typeof hdDentro === 'function' && hdDentro(x, y) && WORLD.bld[i] < 0 && HD_MATO().includes(WORLD.obj[i]) ? { hd: 1 } : null; }
  const G0 = typeof gatherOf === 'function' ? gatherOf(WORLD.obj[i]) : null; if (!G0 || G0.toco || G0.item !== R.item || G0.tool !== R.tool || WORLD.bld[i] >= 0) return null; const lv = typeof profLv === 'function' ? profLv(((G.me && G.me.prof) || {})[G0.prof]) : 1; return lv >= G0.min ? G0 : null; }
function acConta(R) { const me = G.me; if (!me) return 0; let n = 0; const px = Math.round(me.x), py = Math.round(me.y); for (let y = py - AC.raio; y <= py + AC.raio; y++) for (let x = px - AC.raio; x <= px + AC.raio; x++) { if (!inBounds(x, y)) continue; if (acServe(y * MAP_W + x, R)) n++; } return n; }
function acPara(txt) { const A = G.acol; if (!A) return; G.acol = null; if (G.path && G.path === A.path) { G.path = null; G.pathGoal = null; } if (A.ligouAuto) { G.autoAtk = false; try { Net.send({ t: 'auto', on: 0 }); } catch (e) { } } if (txt && typeof showToast === 'function') showToast(txt); }
const acTemFerr = (me, R) => !R.tool || !!(me.inv && me.inv[R.tool]);
function acComeca(k) { const R = acRec(k), me = G.me; if (!R || !me) return; if (!acTemFerr(me, R)) { if (typeof showToast === 'function') showToast('Precisa de ' + ((LOOT[R.tool] && LOOT[R.tool].name) || R.tool).toLowerCase() + ' (Ferramentaria do Zé Bigorna ou Empório do Borin).'); return; }
  G.acol = { k, fase: 'busca', ruins: new Set(), hp: me.hp ?? 100, t: 0, path: null, alvo: -1 }; if (typeof showToast === 'function') showToast(R.i + ' Coleta automática: ' + R.n.toLowerCase() + '. Ande para parar.'); }
/* o próximo ponto: o mais perto que tenha caminho até a beira dele */
function acProximo(A, R) { const me = G.me, px = Math.round(me.x), py = Math.round(me.y), C = [];
  for (let y = py - AC.raio; y <= py + AC.raio; y++) for (let x = px - AC.raio; x <= px + AC.raio; x++) { if (!inBounds(x, y)) continue; const i = y * MAP_W + x; if (A.ruins.has(i) || !acServe(i, R)) continue; C.push([Math.hypot(x - me.x, y - me.y), i, x, y]); }
  C.sort((a, b) => a[0] - b[0]); for (const [d, i, x, y] of C.slice(0, 8)) { if (d <= 1.4) return { i, path: null }; const path = findPath(me.x, me.y, x, y, me.z, 1); if (path && path.length) return { i, path }; A.ruins.add(i); } return C.length ? { falhou: 1 } : null; }
function acMonstroPerto(r) { const me = G.me; let best = null, bd = r; for (const id in (G.monsters || {})) { const m = G.monsters[id]; if (!m || m.hp <= 0 || m.dead) continue; const d = Math.hypot((m.rx ?? m.x) - me.x, (m.ry ?? m.y) - me.y); if (d < bd) { bd = d; best = m; } } return best; }
function acTick(now) { const A = G.acol, me = G.me; if (!A || !me) return; const R = acRec(A.k); if (!R) { G.acol = null; return; }
  if (me.downed || (me.fl || 0) || (G.cav && G.cav.id) || G.riding) { acPara('Coleta automática parada.'); return; }
  if (typeof myInput === 'function' && myInput()) { acPara('Você andou: coleta automática parada.'); return; }
  if (G.path && G.path !== A.path) { acPara('Coleta automática parada.'); return; }
  if (!acTemFerr(me, R)) { acPara('Sem ' + ((LOOT[R.tool] && LOOT[R.tool].name) || R.tool).toLowerCase() + ': coleta automática parada.'); return; }
  if (R.item && !(me.inv && me.inv[R.item]) && Object.keys(me.inv || {}).length >= (typeof invCapOf === 'function' ? invCapOf(me) : 24)) { acPara('🎒 Mochila cheia: coleta automática parada.'); return; }
  /* bicho atacou (a vida caiu com um monstro perto): luta até ele morrer */
  const hp = me.hp ?? 100; if (A.fase !== 'luta' && hp < A.hp - 0.5) { const m = acMonstroPerto(AC.lutaR); if (m) { A.fase = 'luta'; A.mid = m.id; A.t = 0; G.gath = null; if (me.shea) { if (typeof brigaSet === 'function') brigaSet(false); Net.send({ t: 'sheathe' }); } if ((me.cls === 'archer' || me.cls === 'mage') && !G.autoAtk) { G.autoAtk = true; A.ligouAuto = 1; Net.send({ t: 'auto', on: 1, slots: me.cls === 'mage' && typeof autoSlots === 'function' ? autoSlots() : undefined }); } if (typeof showToast === 'function') showToast('⚔ Um bicho atacou: lutando antes de voltar a coletar.'); } } A.hp = hp;
  if (A.fase === 'luta') { const m = G.monsters && G.monsters[A.mid]; if (!m || m.hp <= 0 || m.dead || Math.hypot((m.rx ?? m.x) - me.x, (m.ry ?? m.y) - me.y) > 12) { if (A.ligouAuto) { G.autoAtk = false; Net.send({ t: 'auto', on: 0 }); A.ligouAuto = 0; } if (G.briga && typeof brigaSet === 'function') brigaSet(false, 1); A.tentou = 0; A.fase = 'busca'; A.t = now + 700; if (G.path === A.path) G.path = null; A.path = null; return; }
    const mx = m.rx ?? m.x, my = m.ry ?? m.y, d = Math.hypot(mx - me.x, my - me.y); me.fa = Math.atan2(my - me.y, mx - me.x); G.gath = null;
    const punhos = me.voc === 0 || (A.tentou || 0) >= 2; if (me.shea && !punhos && now > (A.saca || 0)) { A.saca = now + 1300; A.tentou = (A.tentou || 0) + 1; if (typeof brigaSet === 'function') brigaSet(false); Net.send({ t: 'sheathe' }); }   /* saca a arma (repete: o gesto de coletar guarda a arma) */
    if (me.shea && punhos && !G.briga && typeof brigaSet === 'function') brigaSet(true, 1);   /* plebeu (ou quem não conseguiu sacar): luta de punhos */
    if (me.cls === 'knight' || !G.autoAtk) { if (d > 1.15) { if (now > A.t) { A.t = now + 450; const p = findPath(me.x, me.y, mx, my, me.z, 1); A.path = p && p.length ? p : null; G.path = A.path; } } else { if (G.path === A.path) G.path = null; A.path = null; if (now > (A.golpe || 0) && (!me.shea || G.briga)) { A.golpe = now + AC.golpeMs; A.lado = !A.lado; if (typeof strike === 'function') strike(A.lado ? 'slashR' : 'slashL'); } } }
    return; }
  if (now < A.t) return;
  if (A.fase === 'busca') { const P = acProximo(A, R); if (!P) { acPara(R.i + ' Nenhum ponto de ' + R.n.toLowerCase() + ' a até ' + AC.raio + ' casas: coleta automática parada.'); return; } if (P.falhou) { acPara('Não achei caminho até o recurso: coleta automática parada.'); return; }
    A.alvo = P.i; A.path = P.path; G.path = P.path; G.pathGoal = P.path ? { x: P.i % MAP_W, y: Math.floor(P.i / MAP_W) } : null; A.fase = 'anda'; A.tAnda = now; return; }
  if (A.fase === 'anda') { const x = A.alvo % MAP_W, y = Math.floor(A.alvo / MAP_W), d = Math.hypot(x - me.x, y - me.y); if (!acServe(A.alvo, R)) { A.fase = 'busca'; if (G.path === A.path) G.path = null; A.path = null; return; }
    if (G.path && G.path === A.path && now - A.tAnda < 30000) return; if (G.path === A.path) G.path = null; A.path = null;
    if (d > 1.75) { A.ruins.add(A.alvo); A.fase = 'busca'; return; }
    if (R.hd) { me.walking = false; me.dir = dirFromVec(x - me.x, y - me.y, me.dir); Net.send({ t: 'hd', a: 'limpar', i: A.alvo }); A.fase = 'limpa'; A.t = now + AC.matoMs[me.inv && me.inv.sickle ? 0 : 1] + 600; G.faceLock = { x, y, until: A.t }; A.tent = (A.tent || 0) + 1; return; }
    const G0 = acServe(A.alvo, R);
    if (R.todas && G0 && G0.modo !== 'gath') { me.walking = false; me.dir = dirFromVec(x - me.x, y - me.y, me.dir); Net.send(G0.modo === 'cant' ? { t: 'hd', a: 'cant', i: A.alvo } : { t: 'harvest', i: A.alvo }); A.fase = 'limpa'; A.t = now + (G0.modo === 'cant' ? 2100 : 900); G.faceLock = { x, y, until: A.t }; A.tent = (A.tent || 0) + 1; return; } me.walking = false; me.dir = dirFromVec(x - me.x, y - me.y, me.dir); G.gath = { i: A.alvo, t0: now, ms: typeof gatherMs === 'function' ? gatherMs(G0) : 2600, G0, animT: 0, x: me.x, y: me.y }; A.fase = 'coleta'; return; }
  if (A.fase === 'limpa') { if (!acServe(A.alvo, R)) { A.tent = 0; A.fase = 'busca'; return; } if (A.tent >= 3) { A.tent = 0; A.ruins.add(A.alvo); A.fase = 'busca'; return; } A.fase = 'anda'; A.path = null; return; }   /* não saiu: tenta de novo (o anfitrião pode estar ocupado), depois desiste deste */
  if (A.fase === 'coleta') { if (G.gath) return; if (acServe(A.alvo, R) && Math.hypot((A.alvo % MAP_W) - me.x, Math.floor(A.alvo / MAP_W) - me.y) <= 1.75) { A.fase = 'anda'; A.path = null; A.t = now + AC.esperaMs; return; } A.fase = 'busca'; A.t = now + 300; } }
/* menu da escolha do recurso */
function acMenu() { const me = G.me; if (!me) return; let d = document.getElementById('acmenu'); if (d) d.remove(); d = document.createElement('div'); d.id = 'acmenu'; d.className = 'gpanel lift-panel';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const op = R => { const tem = acTemFerr(me, R), n = tem ? acConta(R) : 0, sub = !tem ? 'Precisa de ' + esc(((LOOT[R.tool] && LOOT[R.tool].name) || R.tool).toLowerCase()) : n ? n + ' ponto' + (n > 1 ? 's' : '') + ' a até ' + AC.raio + ' casas' : 'nenhum por perto'; return '<button class="lift-btn' + (!tem || !n ? ' here' : '') + '" data-k="' + R.k + '"' + (!tem || !n ? ' disabled' : '') + '><span class="lift-n">' + R.i + '</span><span><b>' + esc(R.n) + '</b><br><small>' + sub + '</small></span></button>'; };
  d.innerHTML = '<div class="gp-head"><span>Coleta automática</span><button class="gp-x" data-x>✕</button></div><div class="lift-note">Ele vai de ponto em ponto até você andar ou a mochila encher. Se um bicho atacar, ele luta e volta a coletar.</div><div class="lift-list" style="padding-top:6px">' + AC.recursos.map(op).join('') + '</div>';
  document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.remove(); d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { d.remove(); acComeca(b.dataset.k); }); }
if (typeof document !== 'undefined') document.addEventListener('keydown', e => { if (e.key === 'Escape') { const d = document.getElementById('acmenu'); if (d) d.remove(); } });
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  /* o anfitrião é quem decide: se ele disser que a mochila está cheia (ou que falta a ferramenta), para */
  if (typeof showToast === 'function') Nae.gancho('showToast', 'autocoleta.avisos', function (next, t) { try { if (G.acol && /mochila está cheia|precisa de|Precisa de/.test(String(t || '')) && !/Coleta automática/.test(String(t || ''))) { const A = G.acol; G.acol = null; if (G.path && G.path === A.path) G.path = null; if (A.ligouAuto) { G.autoAtk = false; Net.send({ t: 'auto', on: 0 }); } return next('🎒 ' + t + ' Coleta automática parada.'); } } catch (e) { } return next(t); }, 500);
  if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'autocoleta.tick', function (next, now) { const r = next(now); try { acTick(now); } catch (e) { console.warn('auto coleta', e); acPara(); } return r; }, 500);
  if (typeof emoteList === 'function') Nae.gancho('emoteList', 'autocoleta.roda', function (next) { const L = next().slice(); try { const me = G.me; if (me && !me.bathing && !(me.fl || 0) && !(G.cav && G.cav.id)) L.push(G.acol ? { k: 'acolpara', n: 'Parar a coleta automática', i: '✋' } : { k: 'acol', n: 'Coleta automática', i: '⛏' }); } catch (e) { } return L; }, 8340);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'autocoleta.roda', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && (it.k === 'acol' || it.k === 'acolpara')) { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); if (it.k === 'acol') acMenu(); else acPara('Coleta automática parada.'); return; } } return next(fire); }, 8340); }
