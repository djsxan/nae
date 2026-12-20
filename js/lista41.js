// ============================================================
//  LISTA 41 (15/12): guardar a arma da mão na mochila.
//  A arma da mão ficava sempre reservada no corpo: não dava para arrastá-la para a mochila (o dono reclamou da
//  adaga do Oren). Agora a mão principal se arrasta para a grade (ou botão "Guardar na mochila"):
//   - plebeu com a Adaga Velha do Oren: ela vira 'tv_adaga_m' (a mesma adaga, dentro do saco) e o plebeu fica de
//     punhos; clicar nela (ou arrastar para a mão) empunha de novo;
//   - quem tem vocação (v1.376.1): qualquer arma sai da mão, até a da vocação. Ela vira um item na mochila (voc_*, só um
//     sinal: some quando você empunha qualquer arma), e as mãos ficam livres (p.feats.mao0, salvo com o herói).
// ============================================================
if (typeof LOOT !== 'undefined' && LOOT.tv_adaga) LOOT.tv_adaga_m = Object.assign({}, LOOT.tv_adaga, { desc: 'A adaga do Oren, guardada no saco. Clique para empunhar de novo (ou arraste para a mão principal).' });
if (typeof CV_KEEP !== 'undefined' && !CV_KEEP.includes('tv_adaga_m')) CV_KEEP.push('tv_adaga_m');
if (typeof PC5 !== 'undefined' && PC5.apreende && !PC5.apreende.includes('tv_adaga_m')) PC5.apreende.push('tv_adaga_m');
/* v1.376.1: a arma da vocação dentro da mochila */
const MV_IT = { voc_sword: ['sword', 'Espada da guilda', '⚔️', 1.5], voc_halberd: ['halberd', 'Alabarda da guilda', '🔱', 3.5], voc_dagger: ['dagger', 'Adaga da guilda', '🗡️', 0.5], voc_staff: ['staff', 'Cajado da guilda', '🪄', 2], voc_bow: ['dagger', 'Arco da guilda', '🏹', 1] };
if (typeof LOOT !== 'undefined') for (const k in MV_IT) { LOOT[k] = { name: MV_IT[k][1], price: 0, icon: MV_IT[k][2], color: '#a07a4a', kg: MV_IT[k][3], desc: 'A arma da sua vocação, fora da mão. Clique para empunhar de novo. É da guilda: não se vende nem se larga.' }; if (typeof CV_KEEP !== 'undefined') CV_KEEP.push(k); if (typeof PC5 !== 'undefined' && PC5.apreende) PC5.apreende.push(k); }
if (typeof MINI_POS !== 'undefined') for (const [k, m] of [['voc_sword', 'wp_sword'], ['voc_halberd', 'wp_halberd'], ['voc_dagger', 'wp_dagger'], ['voc_staff', 'wp_staff'], ['voc_bow', 'arm_bow']]) if (MINI_POS[m] != null) MINI_POS[k] = MINI_POS[m];
if (typeof vsArmaDe === 'function') { const _vmv = vsArmaDe; vsArmaDe = function (k) { return MV_IT[k] ? MV_IT[k][0] : _vmv(k); }; }
if (typeof vsArmaDe === 'function') { const _vad = vsArmaDe; vsArmaDe = function (k) { return k === 'tv_adaga_m' ? 'dagger' : _vad(k); }; }
if (typeof tvAdaga === 'function') { const _tva = tvAdaga; tvAdaga = function (p) { if (p && p.inv && p.inv.tv_adaga_m > 0) return false; return _tva(p); }; }   /* quem guardou a adaga não ganha outra */

/* servidor: tirar a arma da mão */
function l41Guarda(p) { if (!p || !p.inv || p.downed || p.bound || p.atk) return;
  if (p.voc === 0) { if (!(p.inv.tv_adaga > 0)) { const W0 = p.wpn && wpnHas(p, p.wpn) && WEAPONS[p.wpn]; tell(p, W0 ? W0.icon + ' Para guardar ' + W0.n.toLowerCase() + ', empunhe outra arma antes (tecla O ou clique nela na mochila).' : 'Você está de punhos: não há arma na mão.'); return; }
    if (p.wpn && p.wpn !== 'dagger' && wpnHas(p, p.wpn)) { p.wpn = 'dagger'; p.sheathed = true; tell(p, 'A arma voltou para a mochila; na mão ficou a adaga do Oren.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); return; }
    p.inv.tv_adaga_m = (p.inv.tv_adaga_m || 0) + p.inv.tv_adaga; delete p.inv.tv_adaga; p.sheathed = true; p.autoShea = false;
    tell(p, '🔪 A adaga do Oren foi para a mochila. Clique nela para empunhar de novo.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); return; }
  if (maoVazia(p)) { tell(p, 'Suas mãos já estão livres.'); return; }
  const q = mvMao(p), tem = !!p.inv[q.k]; if (!tem && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return; }
  if (!tem) p.inv[q.k] = 1; (p.feats = p.feats || {}).mao0 = 1; p.wpn = WPN_DEF[p.cls]; p.sheathed = true; p.autoShea = false; p.drawT = 0; p.parry = null;
  tell(p, q.ic + ' ' + q.n + ': na mochila. Suas mãos estão livres. Para empunhar de novo, clique na arma na mochila.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); }
/* o que está na mão agora: { k: item, n: nome, ic }. Arma da vocação não é item: vira voc_* */
function mvMao(p) { const w = wpnKey(p); if (p.cls === 'archer' && !(typeof TIRO !== 'undefined' && TIRO[w] && p.wpn === w)) { const a = typeof arcoItem === 'function' && arcoItem(p), k = a || 'voc_bow'; return { k, n: LOOT[k].name, ic: LOOT[k].icon }; }
  const k = (typeof vsArmaItem === 'function' && vsArmaItem(p, w)) || 'voc_' + w; return { k, n: LOOT[k].name, ic: LOOT[k].icon }; }
function mvVolta(p) { if (!p) return; if (p.feats) delete p.feats.mao0; for (const k in p.inv || {}) if (MV_IT[k]) delete p.inv[k]; }
function l41Empunha(p) { if (!p || !p.inv || p.voc !== 0 || !(p.inv.tv_adaga_m > 0)) return false; p.inv.tv_adaga = (p.inv.tv_adaga || 0) + p.inv.tv_adaga_m; delete p.inv.tv_adaga_m; p.wpn = 'dagger'; p.sheathed = true; p.sheT = 0; return true; }

if (typeof Nae !== 'undefined') {
  if (typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'lista41.mao', function (next, from, m) { const p = S.players[from];
    if (p && m && m.t === 'eq' && m.a === 'tira' && m.s === 'principal') { try { l41Guarda(p); } catch (e) { console.warn('lista41', e); } return; }
    if (p && m && m.t === 'use' && m.k === 'tv_adaga_m') { try { if (l41Empunha(p)) { tell(p, '🔪 A adaga do Oren está de volta na mão (G saca).'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); } } catch (e) { } return; }
    return next(from, m); }, 41105);
  if (typeof wpnSwap === 'function' && typeof S !== 'undefined') Nae.gancho('wpnSwap', 'lista41.empunha', function (next, p, k) { try { if (p && p.voc === 0 && p.inv && p.inv.tv_adaga_m > 0 && (!k || k === 'dagger') && !(p.inv.tv_adaga > 0)) { l41Empunha(p); tell(p, '🔪 A adaga do Oren está de volta na mão (G saca).'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); return; } } catch (e) { } return next(p, k); }, 41110);

  /* ---- v1.376.1: mãos livres ---- */
  if (typeof S !== 'undefined') {
    if (typeof wpnSwap === 'function') Nae.gancho('wpnSwap', 'lista41.volta', function (next, p, k) { if (!maoVazia(p) || p.atk || p.downed) return next(p, k); mvVolta(p); next(p, k || wpnKey(p)); if (typeof ivManda === 'function') ivManda(p); }, 90040);
    if (typeof sheatheToggle === 'function') Nae.gancho('sheatheToggle', 'lista41.livres', function (next, p, force, quiet) { if (maoVazia(p) && (force != null ? !force : p.sheathed)) { if (force == null) tell(p, 'Sua arma está na mochila: abra o inventário (TAB) e clique nela para empunhar.'); return; } return next(p, force, quiet); }, 90040);
    if (typeof bowDraw === 'function') Nae.gancho('bowDraw', 'lista41.livres', function (next, p, on) { if (on && maoVazia(p)) return; return next(p, on); }, 90040);
    /* arco comprado: clicar nele com as mãos livres empunha (sem isto, o mesmo clique o tiraria) */
    if (typeof useItem === 'function') Nae.gancho('useItem', 'lista41.volta', function (next, p, k) { if (maoVazia(p) && p.inv[k] > 0 && LOOT[k] && LOOT[k].arco && p.cls === 'archer') { mvVolta(p); if (p.feats) p.feats.arco = null; } if (maoVazia(p) && p.inv[k] > 0 && MV_IT[k]) { wpnSwap(p, MV_IT[k][0]); return; } return next(p, k); }, 90040);
    /* a arma da guilda não se larga, não se vende e não vai para baú: some da conta enquanto o pedido roda */
    if (typeof hostOnClient === 'function' && typeof vsMexe === 'function') Nae.gancho('hostOnClient', 'lista41.guilda', function (next, from, m) { const p = S.players[from], T = p && p.inv && vsMexe(m) ? Object.keys(MV_IT).filter(k => p.inv[k] > 0) : []; if (!T.length) return next(from, m); if (Object.values(m).some(v => MV_IT[v])) { tell(p, 'A arma é da sua guilda: ela fica com você.'); return; } for (const k of T) delete p.inv[k]; try { return next(from, m); } finally { if (S.players[from] === p) { for (const k of T) p.inv[k] = 1; sendStat(p); } } }, 90040); }
  if (typeof invqEstado === 'function') Nae.gancho('invqEstado', 'lista41.livres', function (next, me) { const E = next(me); if (maoVazia(me)) { E.principal = { t: 'Mãos livres', vazio: 1, on: 1, faz: typeof l29EscolheArma === 'function' ? l29EscolheArma : () => Net.send({ t: 'wpn' }), dica: 'Sua arma está na mochila. Clique aqui, ou nela, para empunhar.' }; if (me.cls === 'archer') E.secundaria = Object.assign({}, E.secundaria, { t: 'Livre', vazio: 1, on: 0 }); } return E; }, 90040);

  /* cliente: arrastar a mão principal para a mochila e o botão */
  if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof invqTela === 'function') Nae.gancho('invqTela', 'lista41.mao', function (next, f) { const r = next(f); try {
    const me = G.me, el = document.querySelector('#inv-eq button[data-iq="principal"]'), arma = me && typeof invqArmaAtual === 'function' && invqArmaAtual(me);
    if (el && arma) { el.draggable = true; el.ondragstart = ev => { ev.stopPropagation(); G.pc5Drag = null; G.vsDrag = { s: 'principal', i: 0 }; try { ev.dataTransfer.setData('text/plain', 'nae-eq:principal'); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { } }; el.ondragend = () => { G.vsDrag = null; };
      const sac = document.querySelector('#inv-eq [data-iq="sacar"]'); if (sac && !document.getElementById('l41guarda')) { const b = document.createElement('button'); b.id = 'l41guarda'; b.className = 'iq-btn'; b.textContent = '🎒 Guardar na mochila'; b.title = 'Tira a arma da mão e põe na mochila (também dá para arrastar a mão principal para a grade).'; b.onclick = () => { Net.send({ t: 'eq', a: 'tira', s: 'principal', i: 0 }); setTimeout(() => { try { updateInv(); } catch (e) { } }, 400); }; sac.insertAdjacentElement('afterend', b); } }
  } catch (e) { } return r; }, 90030);
}

/* lista 41: clicar no corpo da pessoa (não só no círculo do pé). O clique virava um ponto do chão, então só o pé contava;
   agora cada pessoa visível vira um retângulo na tela, do pé até a cabeça, e vale a que estiver mais à frente. */
function l41Corpo(cx, cy) { if (typeof G === 'undefined' || !G.view || typeof iso !== 'function' || typeof HV === 'undefined') return null;
  let z = G.me ? (G.me.z || 0) * FLOOR_PX : 0; { const me = G.me, b = me && me.fl && BUILDINGS[me.fb]; if (b && typeof bldDims === 'function') z += me.fl * (bldDims(b).H / floorsOf(b)) * HV; }
  const alto = 1.75 * HV * SCALE, larg = 0.3 * HTW * SCALE; let best = null, bf = -1e9;
  const testa = (e, k, id, name) => { const q = iso(e.rx, e.ry), fx = (q.sx + G.view.ox) * SCALE, fy = (q.sy + G.view.oy - z) * SCALE;
    if (Math.abs(cx - fx) > larg || cy > fy + 0.15 * alto || cy < fy - alto) return; if (q.sy > bf) { bf = q.sy; best = { k, id, name }; } };
  for (const id in G.players) { const e = G.players[id]; if (e === G.me || !e.visible) continue; testa(e, 'p', id, e.name); }
  for (const id in G.npcs) { const e = G.npcs[id]; if (!e.visible || e.dead || (e.kind && e.kind.startsWith('ent_'))) continue; testa(e, 'n', id, e.name || 'morador'); }
  return best; }
if (typeof Nae !== 'undefined' && typeof personUnderMouse === 'function') Nae.gancho('personUnderMouse', 'lista41.corpo', function (next, cx, cy, raio) { try { const c = l41Corpo(cx, cy); if (c) return c; } catch (e) { } return next(cx, cy, raio); }, 41120);

/* lista 41: o plebeu não tem vocação — sem aba Vocação, sem os espaços de habilidade e o anfitrião recusa as habilidades.
   (antes ele herdava a barra do Cavaleiro, a classe de base, e as habilidades funcionavam) */
if (typeof Nae !== 'undefined') {
  if (typeof hostOnClient === 'function' && typeof S !== 'undefined') Nae.gancho('hostOnClient', 'lista41.plebeu', function (next, from, m) { const p = S.players[from];
    if (p && p.voc === 0 && m && (m.t === 'skill' || m.t === 'tskill' || m.t === 'pskill')) { if (!p._l41sk || Date.now() - p._l41sk > 4000) { p._l41sk = Date.now(); tell(p, 'Plebeu não tem habilidades de vocação: elas chegam com a matrícula numa guilda. Use as barras Arma e Corpo a corpo.'); } return; }
    return next(from, m); }, 41106);
  if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof barPinta === 'function') {
    try { const st = document.createElement('style'); st.textContent = 'body.l41pleb #slot0,body.l41pleb #slot1,body.l41pleb #slot2,body.l41pleb #slot3,body.l41pleb #slot4,body.l41pleb #barra [data-b="0"]{display:none!important}'; document.head.appendChild(st); } catch (e) { }
    Nae.gancho('barPinta', 'lista41.plebeu', function (next) { const pl = !!(G.me && G.me.voc === 0); try { document.body.classList.toggle('l41pleb', pl); if (pl && G.barra === 0) { barTroca(1, true); return; } } catch (e) { } return next(); }, 41130); }
}

/* lista 41: o plebeu não tem escudo (herdava o do Cavaleiro, a classe de base). O escudo só aparece com a vocação de Cavaleiro. */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'lista41.escudo', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.voc === 0) P.semEsc = 1; } catch (er) { } return P; }, 41140);
  if (typeof heroSprite3D === 'function') Nae.gancho('heroSprite3D', 'lista41.escudo', function (next, cls, skin, color, P) { if (P && P.semEsc && !P.uni) skin = String(skin) + '~s0'; return next(cls, skin, color, P); }, 41140);
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'lista41.escudo', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); try { if (String(skinId || '').split('~').includes('s0')) L.shield = null; } catch (e) { } return L; }, 41140);
}

/* lista 41: o Hrodgar (e as armarias) compram de volta as armas, ferramentas e armaduras que vendem */
if (typeof Nae !== 'undefined' && typeof TRADE !== 'undefined') Nae.depois(() => { try { for (const tk of Object.keys(TRADE)) { const T0 = TRADE[tk]; if (!T0 || !T0.sell || !(tk === 'smith' || /arm/.test(tk))) continue; if (!Array.isArray(T0.buys)) T0.buys = []; for (const k of Object.keys(T0.sell)) if (LOOT[k] && !T0.buys.includes(k)) T0.buys.push(k); } } catch (e) { } });
