// ============================================================
//  TORRES DA PASSARELA (lista 40): a vida dos dois prédios (as plantas ficam em js/torres_int.js; o desenho em scene3d).
//   · Passarela: no 2º andar, quem chega ao fim do corredor atravessa para a outra torre.
//   · Suíte duplex (3º e 4º da Torre Leste): à venda por 12 mil na Imobiliária; comprada, o elevador só leva o dono e
//     quem ele chamar (sócios e visitas da casa). Sem dono, dá para visitar.
//   · Moradia: as camas dos apartamentos entram na conta da cidade (casais novos, filhos que crescem e famílias que chegam
//     vêm para cá); quem foi despejado ganha um apartamento. Cada morador dorme na sua cama, no andar dele.
//   · Zelador Bento Prumo (portaria, Torre Oeste) e Dona Zefa da Caneca (taverninha, Torre Leste).
// ============================================================
const TORRE = { ponteU: [9.3, 0.7], ponteV: [3, 4], chegaU: [8.4, 1.6] };
const torresBi = () => { const L = []; if (typeof BUILDINGS !== 'undefined') BUILDINGS.forEach((b, i) => { if (b.torre != null) L[b.torre] = i; }); return L; };
const torreEh = bi => typeof BUILDINGS !== 'undefined' && BUILDINGS[bi] && BUILDINGS[bi].torre != null;
/* andares de moradia de cada torre (a suíte e a laje não contam) */
const TORRE_FLS = [[0, 1, 2, 3, 4], [1, 2]];

/* ---------- moradores fixos ---------- */
if (typeof NPC_LOOKS !== 'undefined') { NPC_LOOKS.tp_zelador = () => NPC_LOOKS.gardener ? NPC_LOOKS.gardener() : NPC_LOOKS.merchant(); NPC_LOOKS.tp_tav = () => NPC_LOOKS.tavmaid ? NPC_LOOKS.tavmaid() : NPC_LOOKS.merchant(); }
if (typeof FEM_KINDS !== 'undefined') FEM_KINDS.add('tp_tav');
if (typeof NPCS !== 'undefined' && typeof BUILDINGS !== 'undefined' && typeof npcIn === 'function') { const T = torresBi();
  if (T[0] != null) { const b = BUILDINGS[T[0]], [x, y] = localToWorld(b, 1.5, 6.5); NPCS.push({ id: 'tp_zelador', name: 'Bento Prumo, o Zelador', kind: 'tp_zelador', ...npcIn(b, { x, y }) }); }
  if (T[1] != null) { const b = BUILDINGS[T[1]], [x, y] = localToWorld(b, 1.5, 3.5); NPCS.push({ id: 'tp_tav', name: 'Dona Zefa, a Taverneira', kind: 'tp_tav', ...npcIn(b, { x, y }) }); } }
if (typeof NPC_DIALOG !== 'undefined') {
  NPC_DIALOG.tp_zelador = { greet: 'Bem-vindo às Torres da Passarela! Eu cuido de tudo aqui: chave, telhado, vazamento e briga de vizinho.', opts: [['Quem mora aqui?', { a: 'tpmora' }], ['Tem apartamento livre?', { a: 'tplivre' }], ['E a suíte lá de cima?', { local: 'A Suíte Duplex, nos dois últimos andares da Torre Leste. Tem escada em espiral, terraço com ofurô e vista do rio inteiro. Está à venda na Imobiliária do Mestre Anselmo.' }]] };
  NPC_DIALOG.tp_tav = { greet: 'Entra, entra! A Caneca da Passarela é pequena, mas a sopa é grande. O que vai ser?', opts: [['Como é morar nas torres?', { local: 'Barulhento de manhã, quieto de noite e com a melhor vista de Nae lá da laje. Os vizinhos se conhecem pelo cheiro do almoço.' }]] }; }
if (typeof TRADE !== 'undefined') TRADE.tp_tav = { sell: { ale: 20, tea: 10, bread: 15, stew: 8, coffee: 8 }, buys: ['bread', 'apple', 'berries', 'herb', 'cookedmeat'] };
if (typeof TRADE_KINDS !== 'undefined') TRADE_KINDS.add('tp_tav');
if (typeof CV2_OF !== 'undefined') CV2_OF.unshift([/tp_zelador/, ['Prédio alto é igual barco: sempre tem uma goteira em algum lugar.', 'Conheço cada degrau, cada fechadura e cada morador. E cada fofoca.', 'O elevador é manha: se puxar a manivela com raiva, ele empaca.'], 'Se vir algo quebrado, me avise. Isso já ajuda muito.']);

/* ---------- servidor ---------- */
if (typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  /* a passarela: no fim do corredor do 2º andar, atravessa */
  if (typeof handleMove === 'function') Nae.gancho('handleMove', 'torres.ponte', function (next, p, m) { const r = next(p, m); try { if (!p || (p.fl || 0) !== TORRES.ponteFl || !torreEh(p.fb)) return r; const b = BUILDINGS[p.fb], [u, v] = worldToLocal(b, p.x, p.y);
      if (v < TORRE.ponteV[0] || v > TORRE.ponteV[1]) return r; const T = torresBi(), vaiL = b.torre === 0 && u >= TORRE.ponteU[0], vaiO = b.torre === 1 && u <= TORRE.ponteU[1]; if (!vaiL && !vaiO) return r;
      const nb = vaiL ? T[1] : T[0], B = BUILDINGS[nb], [x, y] = localToWorld(B, vaiL ? TORRE.chegaU[1] : TORRE.chegaU[0], (TORRE.ponteV[0] + TORRE.ponteV[1]) / 2); Object.assign(p, { x, y, fb: nb, fl: TORRES.ponteFl, lastMv: now_() });
      Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: p.fl, fb: nb }); if (now_() - (p.tpPonteT || 0) > 60000) { p.tpPonteT = now_(); tell(p, 'Você atravessa a passarela, por cima da rua, até a ' + B.name + '.'); } } catch (e) { } return r; }, 41050);
  /* a suíte: só o dono (e quem ele chama) entra; sem dono, dá para visitar */
  if (typeof towerFloorDenied === 'function') Nae.gancho('towerFloorDenied', 'torres.suite', function (next, p, b, to) { if (b && b.torre === 1 && to >= 3) { const R = S.estate && S.estate.r && S.estate.r.apTPS, k = typeof estOwner === 'function' ? estOwner(p) : null;
      if (!R || !R.owner || R.owner === k || (R.socios || []).includes(k) || (typeof aptGuestOk === 'function' && aptGuestOk(p, 'TPS'))) return false; tell(p, 'O ascensorista balança a cabeça: — A suíte tem dono. Só sobe quem ele chamar.'); return true; } return next(p, b, to); }, 500);
  /* moradia: as camas das torres entram na conta da cidade */
  if (typeof popCasas === 'function') Nae.gancho('popCasas', 'torres.camas', function (next) { const L = next().slice(); try { torresBi().forEach((bi, k) => { if (bi == null) return; let beds = 0; for (const fl of TORRE_FLS[k]) beds += dormSlots(bi, fl).filter(s => fl > 0 || !s.zelador).length; if (k === 0) beds -= 1; L.push({ bi, beds }); }); } catch (e) { } return L; }, 500);
  /* cada morador das torres tem a sua cama, num andar */
  function torreCama(n) { const bi = n.home; if (!torreEh(bi)) return null; const k = BUILDINGS[bi].torre, L = []; for (const fl of TORRE_FLS[k]) if (fl > 0) for (const s of dormSlots(bi, fl)) L.push({ ...s, bi, fl });
    const mates = Object.values(S.npcs).filter(o => o.home === bi && !o.dead && o.id !== 'tp_zelador' && o.id !== 'tp_tav').map(o => o.id).sort(), i = mates.indexOf(n.id); return i >= 0 && i < L.length ? L[i] : null; }
  if (typeof dormSlotOf === 'function') Nae.gancho('dormSlotOf', 'torres.cama', function (next, id) { const r = next(id); if (r) return r; try { const n = S.npcs[id]; if (n && torreEh(n.home)) return torreCama(n); } catch (e) { } return r; }, 500);
  if (typeof dormSlotOf === 'function' && typeof dormPlan === 'function') Nae.gancho('dormPlan', 'torres.plano', function (next) { const P = next(); try { const T = torresBi(); if (T[0] != null && !P.tp_zelador) { const s = dormSlots(T[0], 0); if (s.length) P.tp_zelador = { bi: T[0], fl: 0, only: false, k: 0 }; } } catch (e) { } return P; }, 500);
  /* quem foi despejado ganha um apartamento */
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'torres.despejados', function (next, now) { const r = next(now); try { if (now - (S.tpT || 0) < 20000 || !S.npcs) return r; S.tpT = now; const T = torresBi(); if (T[0] == null) return r;
      for (const n of Object.values(S.npcs)) { if (!n.homeless || n.dead || n.transient) continue; let alvo = null; for (const bi of T) { if (bi == null) continue; const k = BUILDINGS[bi].torre; let cap = 0; for (const fl of TORRE_FLS[k]) if (fl > 0) cap += dormSlots(bi, fl).length; if (Object.values(S.npcs).filter(o => o.home === bi && !o.dead).length < cap) { alvo = bi; break; } } if (alvo == null) break;
        n.home = alvo; n.homeless = false; if (typeof hNews === 'function') hNews(String(n.name || 'Um morador').split(',')[0] + ' ganhou um apartamento nas Torres da Passarela, depois de dormir semanas na taverna.'); } } catch (e) { console.warn('torres', e && e.message, e && e.stack && e.stack.split('\n')[1]); } return r; }, 35907);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'torres.npc', function (next, from, m) { const p = S.players && S.players[from]; if (!p || !m || m.t !== 'npc' || !/^tp(mora|livre)$/.test(m.a || '')) return next(from, m);
    const T = torresBi(), say = text => Net.toOne(p.id, { t: 'npc', n: 'tp_zelador', text }); let mor = [], livre = 0;
    T.forEach(bi => { if (bi == null) return; const k = BUILDINGS[bi].torre; let cap = 0; for (const fl of TORRE_FLS[k]) if (fl > 0) cap += dormSlots(bi, fl).length; const L = Object.values(S.npcs).filter(o => o.home === bi && !o.dead && !/^tp_/.test(o.id)); mor = mor.concat(L); livre += Math.max(0, cap - L.length); });
    if (m.a === 'tpmora') say(mor.length ? 'Moram aqui ' + mor.length + ' pessoas. ' + mor.slice(0, 6).map(o => String(o.name).split(',')[0]).join(', ') + (mor.length > 6 ? ', e mais gente.' : '.') : 'Ainda ninguém! As torres acabaram de ficar prontas. Logo enche.');
    else say(livre ? 'Tem ' + livre + ' camas livres. Os apartamentos são para os moradores da cidade que precisam de teto; quem chega de fora entra na fila comigo.' : 'Está tudo cheio! Se o rei mandar erguer mais um prédio, eu cuido dele também.'); }, 42120);
}
/* ---------- cliente: os moradores das torres entram na lista do navegador (montada antes deste arquivo) ---------- */
if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && typeof NPCS !== 'undefined') for (const n of NPCS) if (/^tp_/.test(n.id) && !G.npcs[n.id]) G.npcs[n.id] = mkEnt({ ...n, isNpc: true, visible: true, dir: 0 });
/* a passarela é desenhada como peça própria (o desenho de cada prédio é recortado no tamanho do terreno, e ela fica sobre a rua) */
if (typeof THREE !== 'undefined' && typeof smat === 'function' && typeof NATURE !== 'undefined' && typeof wbox === 'function') {
  const mPonte = () => { const g = new THREE.Group(), y0 = TORRES.ponteFl * 2.4, L = 4, W2 = 0.75, dark = smat('wood', '#9a6838', { bump: 1.1 }), tab = smat('oldplank', '#c8945a', { bump: 1.2 }), cap = smat('kawara', '#5a6a8a', { bump: 1.2 }), shoji = smat('shoji', '#ffffff', { bump: 0.4 }), ferro = smat(null, '#1a1816', { metal: 0.7, rough: 0.45 });
    g.add(wbox(L, 0.18, W2 * 2, 0, y0, 0, tab, 1)); g.add(wbox(L + 0.3, 0.1, W2 * 2 + 0.5, 0, y0 + 2.05, 0, cap, 1)); g.add(wbox(L + 0.1, 0.12, W2 * 2 + 0.1, 0, y0 + 1.95, 0, dark, 1));
    for (const z of [-W2, W2]) { g.add(wbox(L, 0.45, 0.08, 0, y0 + 0.3, z, dark, 1)); for (let k = 0; k < 4; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.2), shoji); p.position.set(-1.5 + k, y0 + 1.15, z + (z < 0 ? -0.045 : 0.045)); if (z < 0) p.rotation.y = Math.PI; g.add(p); } for (let x = -L / 2; x <= L / 2 + 0.01; x += 1) g.add(wbox(0.1, 1.9, 0.1, x, y0 + 0.95, z, dark, 1)); }
    for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) for (const z of [-W2, W2]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), ferro); v.position.set(x + (x < 0 ? -0.2 : 0.2), y0 - 0.35, z); v.rotation.z = x < 0 ? 0.6 : -0.6; g.add(v); }
    for (const x of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 12), smat(null, '#b8261c', { emissive: '#ff7a40', ei: 0.4 })); l.position.set(x, y0 - 0.3, W2 + 0.25); g.add(l); }
    return g; };
  NATURE.tpponte = [mPonte, 1]; }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'torres.ponte', function (next, items, ox, oy) { next(items, ox, oy); try { const me = G.me, T = torresBi(); if (!me || T[0] == null || (me.fl || 0) < 0) return; const b = BUILDINGS[T[0]], x = b.x - 0.5 + TORRES.A + 2, y = b.y - 0.5 + 3.5; if (Math.abs(me.rx - x) > 40 || Math.abs(me.ry - y) > 40) return;
    if ((me.fl || 0) > 0 && torreEh(me.fb)) return; const s = typeof natureSprite === 'function' && natureSprite('tpponte', 0); if (!s) return; const p = iso(x, y); items.push({ d: b.x + b.w - 1 + b.y + b.h - 1 + 0.9,   /* depois da Torre Oeste (que ficaria por cima) e antes da Leste */ k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s });
    const day = typeof dayInfo === 'function' ? dayInfo() : {}; if (day.night || day.dusk > 0.3) G.lights.push({ x: p.sx + ox, y: p.sy + oy - 70, r: 70, c: '255,170,110', a: 0.8, flick: 1 }); } catch (e) { } }, 35908);
