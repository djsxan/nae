// ============================================================
//  MOCHILA (02/12, aprovada na página "Mochilas de Nae"): o inventário é a mochila nas costas. Ela é um objeto à parte:
//  qualquer personagem (jogador ou NPC) usa qualquer mochila, inclusive a dos outros. Sem mochila, ficam os 4 bolsos.
//  B tira e põe (perto de mesa, vai para a mesa); B perto da mochila de outro, segurando, pega (na cidade, a guarda vendo,
//  é furto); I abre a mochila largada perto. Sair do jogo com a mochila no chão: ela volta às costas.
//  Peso: tudo o que se carrega pesa; acima de 50/80/100% da carga máxima o herói fica mais lento.
//  Modelos e estilos em js/mochila3d.js.
// ============================================================
const PACK = { poc: 4, grabMs: 1500, animMs: 1500, dropAt: 1350, near: 1.6, abandon: 180000 };
const PACK_INFO = { cinto: { slots: 16, kg: 0.5, price: 30 }, saco: { slots: 24, kg: 0.5, price: 20 }, couro: { slots: 36, kg: 1.5, price: 90 }, viajante: { slots: 48, kg: 2.5, price: 160 }, armacao: { slots: 64, kg: 5, price: 260, carry: 10 } };
const LOAD_BANDS = [{ n: 'leve', sp: 1, run: 1 }, { n: 'carregado', sp: 0.9, run: 1.25 }, { n: 'pesado', sp: 0.75, run: 1.6 }, { n: 'sobrecarregado', sp: 0.5, run: 9 }];
/* mochilas dobradas (item do inventário, à venda): usar põe nas costas ou troca pela que está nas costas */
if (typeof LOOT !== 'undefined' && typeof PACK_SIZES !== 'undefined') for (const sz in PACK_INFO) for (const sk in PACK_STYLES) {
  const I = PACK_INFO[sz], rus = sk === 'rustico'; LOOT['pk_' + sz + '_' + sk] = { name: PACK_SIZES[sz].n + (rus ? '' : ' ' + PACK_STYLES[sk].n.toLowerCase()), price: Math.round(I.price * (rus ? 1 : 1.2)), icon: '🎒', color: PACK_STYLES[sk].main,
    desc: 'Mochila dobrada: ' + I.slots + ' espaços, pesa ' + String(I.kg).replace('.', ',') + ' kg' + (I.carry ? ', aguenta ' + I.carry + ' kg a mais de carga' : '') + '. Use para pôr nas costas (o que está na mochila de agora passa para ela).', pack: { sz, sk }, kg: I.kg }; }
/* peso de cada coisa (kg) */
const ITEM_KG = { wp_dagger: 0.5, wp_sword: 1.5, wp_staff: 2, wp_halberd: 3.5, axe: 1.5, pickaxe: 1.5, sickle: 1.5, ore: 2, stone: 2, coal: 1, log: 3, firewood: 3, hardwood: 3, plank: 2, pelt: 1, leather: 1, flaxraw: 0.5, cloth: 0.5, wheat: 0.5, venison: 0.8, pork: 0.8, cookedmeat: 0.5, fish: 0.5, stew: 0.6, pie: 0.4, bread: 0.3, apple: 0.2, berries: 0.2, herb: 0.1, silverleaf: 0.1, gem: 0.1, rope: 0.5, lockpick: 0.1, map: 0.1 };
/* armas de qualidade (02/12): cada qualidade é um item à parte, com o mesmo peso e uso */
if (typeof LOOT !== 'undefined' && typeof WEAPONS !== 'undefined' && typeof WPN_Q !== 'undefined') for (const w in WEAPONS) { const b = LOOT[WEAPONS[w].k]; if (!b) continue; for (let q = 1; q <= 3; q++) LOOT[wpnItem(w, q)] = Object.assign({}, b, { name: b.name + ' ' + WPN_Q[q].n, price: Math.round(b.price * WPN_Q[q].price), desc: b.desc.replace(/ Use para empunhar.*$/, '') + ' Qualidade ' + WPN_Q[q].n + ': +' + Math.round(WPN_Q[q].dmg * 100) + '% de dano.' + (q >= 2 ? ' Só sai da forja de um ferreiro.' : ''), q }); }
const WPN_KG = { dagger: 0.5, sword: 1.5, staff: 2, halberd: 3.5, waraxe: 2, mace: 2.5, spear: 2.5, greatsword: 3.5 };
Object.assign(ITEM_KG, { wp_waraxe: 2, wp_mace: 2.5, wp_spear: 2.5, wp_greatsword: 3.5 });
function itemKg(k) { const qm = /^(wp_[a-z]+)_q\d$/.exec(k); if (qm) k = qm[1]; const L = typeof LOOT !== 'undefined' && LOOT[k]; if (L && L.kg != null) return L.kg; if (ITEM_KG[k] != null) return ITEM_KG[k]; if (L && L.tool) return 1.5; if (/wand/.test(k)) return 0.3; return 0.4; }
const pocKeys = p => ((p && p.poc) || []).filter(k => p.inv && p.inv[k] > 0).slice(0, PACK.poc);
const invCap = p => (p && p.pk && PACK_INFO[p.pk.sz] ? PACK_INFO[p.pk.sz].slots : 0) + PACK.poc + (p && p._pkBuy ? 1 : 0) + (typeof ivOcupa === 'function' && p ? ivOcupa(p) : 0);   /* inventário (06/12): o que está equipado (ferramentas, cinto, joias, escondido) não ocupa a mochila */
function loadOf(p) { if (!p) return 0; let kg = 0; for (const k in p.inv || {}) kg += itemKg(k) * (p.inv[k] || 0); if (p.pk && PACK_INFO[p.pk.sz]) kg += PACK_INFO[p.pk.sz].kg;
  if (p.voc !== 0 && typeof wpnKey === 'function') { const w = wpnKey(p); if (WEAPONS[w] && !(p.inv && p.inv[WEAPONS[w].k] > 0)) kg += WPN_KG[w] || 1; } return kg; }
const carryMax = p => (25 + 0.5 * ((p && p.lvl) || 1)) * (p && p.cls === 'knight' && p.voc !== 0 ? 1.2 : 1) + (p && p.pk && PACK_INFO[p.pk.sz] ? PACK_INFO[p.pk.sz].carry || 0 : 0);
function loadBand(p) { const r = loadOf(p) / Math.max(1, carryMax(p)); return r > 1 ? 3 : r > 0.8 ? 2 : r > 0.5 ? 1 : 0; }
const packRunK = p => LOAD_BANDS[loadBand(p)].run;
/* quanto a mochila nas costas está cheia (0..4), para a aparência */
function packFill(p) { if (!p || !p.pk || !PACK_INFO[p.pk.sz]) return 0; const pc = pocKeys(p), n = Object.keys(p.inv || {}).filter(k => p.inv[k] > 0 && !pc.includes(k)).length, r = n / PACK_INFO[p.pk.sz].slots; return r < 0.2 ? 0 : r < 0.4 ? 1 : r < 0.6 ? 2 : r < 0.85 ? 3 : 4; }
const packCodeOf = p => p && p.pk && typeof packCode === 'function' ? packCode(p.pk.sz, p.pk.sk, packFill(p)) : 0;

// ---------------- SERVIDOR ----------------
const packsS = () => (S.packs || (S.packs = {}));
const packGrava = () => { if (typeof l33Guarda === 'function') l33Guarda(); };   /* as mochilas no chão vão para o mundo salvo */
if (typeof CRIME_MS !== 'undefined') { CRIME_MS.theft = 120000; CRIME_TXT.theft = 'furto de mochila'; }
/* mochila de quem acabou de entrar: a guardada; herói antigo (sem o campo) ganha a de viajante, a de hoje; herói novo, o saco */
function packFromHello(m) { const v = m && m.pk; if (v && PACK_INFO[v.sz]) return { sz: v.sz, sk: PACK_STYLES[v.sk] ? v.sk : 'rustico' }; if (v === undefined) return m && m.lvl > 1 ? { sz: 'viajante', sk: 'rustico' } : { sz: 'saco', sk: 'rustico' }; return null; }
function packMine(p, P) { return !!(p && P && P.own === estOwner(p)); }
function packNear(p, r) { let best = null, bd = r; for (const P of Object.values(packsS())) { if ((P.fl || 0) !== (p.fl || 0) || Math.abs((P.z || 0) - (p.z || 0)) > 0.6) continue; const d = dist(P.x, P.y, p.x, p.y); if (d <= bd) { bd = d; best = P; } } return best; }
/* v1.336: com duas mochilas no chão, a sua vem primeiro; antes valia a mais perto, e dava para levar a do amigo sem querer */
function packNearMinha(p, r) { let best = null, bd = r; for (const P of Object.values(packsS())) { if (P.solta || !packMine(p, P) || (P.fl || 0) !== (p.fl || 0) || Math.abs((P.z || 0) - (p.z || 0)) > 0.6) continue; const d = dist(P.x, P.y, p.x, p.y); if (d <= bd) { bd = d; best = P; } } return best || packNear(p, r); }
function packPrivate(p, x, y) { const bi = WORLD.bld[tileAt(x, y)]; if (!(bi >= 0) || !S.estate) return false;
  try { const pids = (typeof recsOf === 'function' ? recsOf(p) : []).concat(typeof rentalOf === 'function' && rentalOf(p) ? [rentalOf(p)] : []); if (pids.some(pid => PROPS_BY[pid] && PROPS_BY[pid].bi === bi)) return true;
    if (BUILDINGS[bi] && BUILDINGS[bi].kind === 'hotel' && typeof hotelRoomOf === 'function' && hotelRoomOf(p) >= 0) return true; } catch (e) { } return false; }
function packTable(p, x, y) { if ((p.fl || 0) !== 0) return null; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const tx = Math.floor(x) + dx, ty = Math.floor(y) + dy; if (WORLD.obj[ty * MAP_W + tx] === O.TABLE && dist(tx + 0.5, ty + 0.5, p.x, p.y) < 1.7) return [tx + 0.5, ty + 0.5]; } return null; }
function packStat(p) { const own = estOwner(p), T = Object.values(packsS()).filter(P => P.own === own && !P.solta), D = T[0];
  return { pk: p.pk || null, poc: pocKeys(p), cap: invCap(p), kg: Math.round(loadOf(p) * 10) / 10, kgx: Math.round(carryMax(p) * 10) / 10, lb: loadBand(p), pkd: D ? { sz: D.sz, sk: D.sk, inv: D.inv } : null, pkds: T.map(P => ({ u: P.u || P.id, sz: P.sz, sk: P.sk, inv: P.inv })) }; }
function packMsg(p) { const now = now_(); if (!p || p.downed || p.bound || p.lifted || p.carrying || p.sleep != null || p.dev && false || now < (p.pkBusy || 0)) return;
  if (p.pk) { p.pkBusy = now + PACK.animMs; p.pkGrab = null; anim('p', p, 'packoff', p.x, p.y, { ms: PACK.animMs }); setTimeout(() => packDrop(p), PACK.dropAt); return; }
  const P = packNearMinha(p, PACK.near); if (!P) { tell(p, 'Você está sem mochila: só os bolsos (' + PACK.poc + '). Chegue perto de uma mochila e aperte B.'); return; }
  if (packMine(p, P)) { packWear(p, P); return; }
  if (P.priv) { tell(p, 'Essa mochila está na casa de ' + P.ownName + ': só o dono mexe nela.'); return; }
  { const o = Object.values(S.players).find(q => estOwner(q) === P.own); if (o && typeof tvOn === 'function' && tvOn(o)) { tell(p, 'Essa mochila é de ' + P.ownName + ', que acabou de chegar. Na Baía, recém-chegado é sagrado.'); return; } }
  p.pkGrab = { id: P.id, t0: now }; tell(p, 'Pegando a mochila de ' + P.ownName + '… (fique perto)'); }
function packDrop(p) { if (!p || !S.players[p.id] || !p.pk) return; const now = now_(), a = isFinite(p.fa) ? p.fa : 0; let x = p.x + Math.cos(a) * 0.55, y = p.y + Math.sin(a) * 0.55;
  const tb = packTable(p, x, y); if (tb) [x, y] = tb; else if (typeof canStand === 'function' && !canStand(x, y, p.z || 0, 0.15)) { x = p.x; y = p.y + 0.2; }
  const keep = pocKeys(p), inv = {}, corpo = typeof vsReserva === 'function' ? vsReserva(p) : {}; for (const k of Object.keys(p.inv)) if (!keep.includes(k)) { const n = p.inv[k] - (corpo[k] || 0); if (n <= 0) continue; inv[k] = n; p.inv[k] -= n; if (!(p.inv[k] > 0)) delete p.inv[k]; }   /* lista 34: o que está no corpo fica no corpo */
  S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN; packsS()[id] = { id, sz: p.pk.sz, sk: p.pk.sk, u: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), inv, x, y, z: p.z || 0, fl: p.fl || 0, fb: p.fb ?? -1, own: estOwner(p), ownName: p.name, t: now, table: !!tb, priv: packPrivate(p, x, y) };
  p.pk = null; if (typeof tvPackEvt === 'function') tvPackEvt(p, 'off'); tell(p, 'Mochila ' + (tb ? 'na mesa' : 'no chão') + '. Ficam os bolsos (' + keep.length + ' de ' + PACK.poc + '). B perto dela para pôr de volta; I para abrir. Ela fica aí mesmo se você sair do jogo.'); sendStat(p); packGrava(); }
function packWear(p, P) { const now = now_(); if (p.pk) { packOpen(p, P); return; } if (!packsS()[P.id]) return;
  const stolen = !packMine(p, P); delete packsS()[P.id]; p.pkGrab = null; p.pk = { sz: P.sz, sk: P.sk }; for (const k in P.inv) p.inv[k] = (p.inv[k] || 0) + P.inv[k];
  p.pkBusy = now + PACK.animMs; anim('p', p, 'packon', p.x, p.y, { ms: PACK.animMs });
  if (stolen) { if (typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'theft'); tell(p, 'Você pôs nas costas a mochila de ' + P.ownName + '.'); const o = Object.values(S.players).find(q => estOwner(q) === P.own); if (o) { tell(o, '⚠ ' + p.name + ' levou a sua mochila!'); sendStat(o); } }
  else if (typeof tvPackEvt === 'function') tvPackEvt(p, 'on');
  if (stolen && P.u) packFoi(P.u); sendStat(p); packGrava(); }
function packOpen(p, P) { if (!P) P = packNearMinha(p, PACK.near); if (!P) return; if (P.priv && !packMine(p, P)) { tell(p, 'Essa mochila está na casa de ' + P.ownName + ': só o dono mexe nela.'); return; }
  Net.toOne(p.id, { t: 'pkinv', id: P.id, sz: P.sz, sk: P.sk, inv: P.inv, own: P.ownName, mine: packMine(p, P) }); }
function packXfer(p, m) { const P = packsS()[m.id], k = String(m.k || ''); if (!P || !LOOT[k] || dist(P.x, P.y, p.x, p.y) > PACK.near + 0.4 || (P.fl || 0) !== (p.fl || 0)) return; if (P.priv && !packMine(p, P)) return;
  if (m.dir === 'take') { const n = Math.min(P.inv[k] || 0, Math.max(1, m.n | 0)); if (!n) return; if (!p.inv[k] && Object.keys(p.inv).length >= invCap(p)) { tell(p, 'Sem espaço: ' + invCap(p) + ' de ' + invCap(p) + '.'); return; }
    P.inv[k] -= n; if (P.inv[k] <= 0) delete P.inv[k]; p.inv[k] = (p.inv[k] || 0) + n; if (!packMine(p, P) && typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'theft'); }
  else { const n = Math.min(p.inv[k] || 0, Math.max(1, m.n | 0)); if (!n) return; if (!P.inv[k] && Object.keys(P.inv).length >= PACK_INFO[P.sz].slots) { tell(p, 'A mochila está cheia (' + PACK_INFO[P.sz].slots + ').'); return; }
    p.inv[k] -= n; if (p.inv[k] <= 0) delete p.inv[k]; P.inv[k] = (P.inv[k] || 0) + n; }
  packOpen(p, P); sendStat(p); packGrava(); }
function packPoc(p, m) { const k = String(m.k || ''); if (!p.inv[k]) return; p.poc = (p.poc || []).filter(x => p.inv[x] > 0); const i = p.poc.indexOf(k);
  if (i >= 0) p.poc.splice(i, 1); else { if (p.poc.length >= PACK.poc) { tell(p, 'Os ' + PACK.poc + ' bolsos estão cheios.'); return; } p.poc.push(k); } sendStat(p); }
/* usar a mochila dobrada: põe nas costas, ou troca (o conteúdo passa para a nova, se couber; a velha volta dobrada) */
function packUseFolded(p, k) { const D = LOOT[k] && LOOT[k].pack; if (!D || !p.inv[k]) return; const take = () => { if (--p.inv[k] <= 0) delete p.inv[k]; };
  if (!p.pk) { take(); p.pk = { sz: D.sz, sk: D.sk }; anim('p', p, 'packon', p.x, p.y, { ms: PACK.animMs }); tell(p, '🎒 ' + LOOT[k].name + ' nas costas: ' + invCap(p) + ' espaços com os bolsos.'); sendStat(p); return; }
  if (p.pk.sz === D.sz && p.pk.sk === D.sk) { tell(p, 'Você já está com uma igual nas costas.'); return; }
  const old0 = 'pk_' + p.pk.sz + '_' + p.pk.sk, nv = new Set(Object.keys(p.inv).filter(x => p.inv[x] > 0)), cabe = invCap(Object.assign({}, p, { pk: { sz: D.sz, sk: D.sk } })); if (p.inv[k] === 1) nv.delete(k); nv.add(old0); const inside = nv.size;
  if (inside > cabe) { tell(p, 'Não cabe: com a ' + LOOT[k].name + ' você leva ' + cabe + ' tipos de coisa, e tem ' + inside + ' (contando a velha, que vai dobrada). Guarde ' + (inside - cabe) + ' num baú e tente de novo.'); return; }
  const old = 'pk_' + p.pk.sz + '_' + p.pk.sk; take(); p.inv[old] = (p.inv[old] || 0) + 1; p.pk = { sz: D.sz, sk: D.sk }; anim('p', p, 'packon', p.x, p.y, { ms: PACK.animMs }); tell(p, '🎒 Trocou de mochila: ' + LOOT[k].name + '. A velha está dobrada dentro dela: dá para guardar num baú ou vender no Empório do Borin.'); sendStat(p); }
/* lista 38: tirar e dobrar a que está nas costas; trocar pela que está no chão; dobrar uma vazia do chão */
function packTroca(p, m) { const a = String(m.a || ''), now = now_(); if (!p || p.downed || p.bound || p.lifted || p.carrying || p.sleep != null || now < (p.pkBusy || 0)) return;
  if (a === 'veste') { packUseFolded(p, String(m.k || '')); return; }
  if (a === 'dobra') { if (!p.pk) return; const it = 'pk_' + p.pk.sz + '_' + p.pk.sk, nv = new Set(Object.keys(p.inv).filter(x => p.inv[x] > 0)); nv.add(it); const cabe = invCap(Object.assign({}, p, { pk: null }));
    if (nv.size > cabe) { tell(p, 'Para dobrar, ela precisa estar quase vazia: sem mochila cabem só ' + cabe + ' tipos de coisa, e você tem ' + nv.size + ' (contando ela dobrada). Guarde num baú, troque direto por outra, ou largue-a no chão com tudo dentro (B).'); return; }
    p.pk = null; p.inv[it] = (p.inv[it] || 0) + 1; p.pkBusy = now + PACK.animMs; anim('p', p, 'packoff', p.x, p.y, { ms: PACK.animMs }); tell(p, '🎒 Mochila tirada e dobrada: está com você, pronta para guardar ou vender.'); sendStat(p); return; }
  const P = packsS()[String(m.id || '')]; if (!P || P.solta || P.seg || (P.fl || 0) !== (p.fl || 0) || dist(P.x, P.y, p.x, p.y) > PACK.near + 0.4) { tell(p, 'Chegue perto da mochila.'); return; } if (!packMine(p, P)) { tell(p, 'Essa mochila é de ' + P.ownName + '.'); return; }
  if (a === 'troca') { if (p.pk) packDrop(p); if (!p.pk) packWear(p, P); tell(p, '🎒 Agora você está com a ' + PACK_SIZES[P.sz].n + '. A outra ficou no chão, com o que tinha dentro.'); return; }
  if (a === 'dobrachao') { if (Object.keys(P.inv).length) { tell(p, 'Esvazie essa mochila antes de dobrar.'); return; } const it = 'pk_' + P.sz + '_' + P.sk; if (!p.inv[it] && Object.keys(p.inv).length >= invCap(p)) { tell(p, 'Sem espaço para levá-la dobrada.'); return; } delete packsS()[P.id]; p.inv[it] = (p.inv[it] || 0) + 1; tell(p, '🎒 ' + PACK_SIZES[P.sz].n + ' dobrada e guardada com você.'); sendStat(p); packGrava(); } }
/* lista 38 (v1.329.1): quem sai do jogo deixa a mochila largada onde ela está, salva com o mundo. Antes ela era apagada na
   saída e só voltava se o herói salvo lembrasse dela; alguém sem mochila na Travessia ganhava um saco novo no lugar.
   O herói guarda a lista do que deixou no chão (pkds). Ao voltar: está no mundo, fica lá; foi roubada, perdeu; é outro
   reino ou o mundo não salvou a tempo, volta com ele. Se ele já a recuperou em outro reino, a daqui some (não duplica). */
function packFoi(u) { if (!S.estate || !u) return; const L = S.estate.pkFoi = S.estate.pkFoi || []; L.push(u); if (L.length > 200) L.splice(0, L.length - 200); }
const packMinhas = p => { const own = estOwner(p); return Object.values(packsS()).filter(P => P.own === own && !P.solta); };
function packVolta(p, L) { if (!S.estate) return; const sabe = Array.isArray(L);   /* sem a lista (herói salvo antes desta versão), o que está no mundo fica onde está */ if (typeof l33Volta === 'function') l33Volta(); L = Array.isArray(L) ? L.filter(d => d && d.u && PACK_INFO[d.sz]).slice(0, 12) : []; const nome = new Set(L.map(d => String(d.u))), aqui = packMinhas(p); let mudou = 0;
  for (const P of aqui) { if (!sabe || nome.has(String(P.u || P.id))) P.t = now_(); else { if (P.seg && S.npcs && S.npcs[P.seg]) S.npcs[P.seg].pk = null; delete packsS()[P.id]; mudou = 1; } }
  const ha = new Set(aqui.map(P => String(P.u || P.id))), foi = new Set((S.estate.pkFoi || []).map(String)); let chao = 0, roubo = 0;
  for (const d of L) { if (ha.has(String(d.u))) { chao++; continue; } if (foi.has(String(d.u))) { roubo++; continue; } for (const k in d.inv || {}) if (LOOT[k] && d.inv[k] > 0) p.inv[k] = clamp((p.inv[k] || 0) + (d.inv[k] | 0), 0, 9999); const sk = PACK_STYLES[d.sk] ? d.sk : 'rustico'; if (!p.pk) p.pk = { sz: d.sz, sk }; else { const k = 'pk_' + d.sz + '_' + sk; p.inv[k] = (p.inv[k] || 0) + 1; } }
  if (mudou) packGrava(); if (chao || roubo) setTimeout(() => { if (!S.players[p.id]) return; if (chao) tell(p, '🎒 ' + (chao > 1 ? 'As suas mochilas estão' : 'A sua mochila está') + ' no chão, onde você deixou.'); if (roubo) tell(p, '⚠ Alguém levou a mochila que você tinha deixado no chão.'); }, 3500); }
function packLeave(p) { if (p && packMinhas(p).length) packGrava(); }
/* mochilas dos NPCs: viajantes e mensageiros andam com uma; quem passa por uma mochila largada há muito tempo leva */
const NPC_PACK_KINDS = { courier: 'saco', messenger: 'saco', farmer: 'saco', hunter: 'couro', merchant: 'viajante', peddler: 'armacao' };
function npcPackOf(n) { if (n.pk !== undefined) return n.pk; if (/^oc_/.test(String(n.kind || ''))) return null;   /* v1.302: Dorvina, Baltasar e Candeia não andam de mochila */ let h = 0; for (const ch of String(n.id)) h = (h * 31 + ch.charCodeAt(0)) | 0; h = Math.abs(h); const sz = NPC_PACK_KINDS[n.kind] || (n.transient && h % 10 < 6 ? PACK_SZ_K[1 + h % 4] : null);
  n.pk = sz ? { sz, sk: PACK_SK_K[(h >> 3) % PACK_SK_K.length], fb: 1 + h % 4 } : null; return n.pk; }
const npcPackCode = n => { const k = npcPackOf(n); return k && typeof packCode === 'function' ? packCode(k.sz, k.sk, k.fb) : 0; };
function packTick(now) { if (!S.packs && !Object.values(S.players).some(p => p.pkGrab)) return;
  for (const p of Object.values(S.players)) { const G0 = p.pkGrab; if (!G0) continue; const P = packsS()[G0.id]; if (!P || p.downed || dist(P.x, P.y, p.x, p.y) > PACK.near + 0.3 || (P.fl || 0) !== (p.fl || 0)) { p.pkGrab = null; tell(p, 'Você largou a mochila.'); continue; } if (now - G0.t0 >= PACK.grabMs) packWear(p, P); }
  if (now - (S._pkT || 0) < 2000) return; S._pkT = now;
  for (const P of Object.values(packsS())) { if (P.priv || now - P.t < PACK.abandon || (P.own && !P.solta && !Object.values(S.players).some(q => estOwner(q) === P.own)) || (typeof hdDentro === 'function' && hdDentro(P.x, P.y)) || Object.values(S.players).some(q => q.fl === P.fl && dist(q.x, q.y, P.x, P.y) < 8)) continue;
    const n = Object.values(S.npcs || {}).find(q => !q.dead && !q.downed && !q.pkInv && (q.fl || 0) === (P.fl || 0) && q.kind !== 'guard' && !q.role && dist(q.x, q.y, P.x, P.y) < 1.3);
    if (n && Math.random() < 0.3) { n.pk = { sz: P.sz, sk: P.sk, fb: 2 }; n.pkInv = P.inv; n.pkOwn = P.own; n.pkOwnName = P.ownName; if (P.u) packFoi(P.u); delete packsS()[P.id]; packGrava(); if (typeof sfx === 'function') sfx(n.x, n.y, 'Uma mochila largada? Agora é minha.', '#e8d8a0', 0); const o = Object.values(S.players).find(q => estOwner(q) === P.own); if (o) sendStat(o); } }
  for (const n of Object.values(S.npcs || {})) if (n.pkInv && (n.downed || n.dead)) { S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN; packsS()[id] = { id, sz: n.pk.sz, sk: n.pk.sk, inv: n.pkInv, x: n.x + 0.3, y: n.y, z: 0, fl: n.fl || 0, fb: n.fb ?? -1, own: n.pkOwn, ownName: n.pkOwnName || 'alguém', t: now, table: false, priv: false }; n.pk = null; n.pkInv = null; }
}
function packRows(r) { const rows = []; for (const P of Object.values(S.packs || {})) { if (Math.abs(P.x - r.x) > VIEW_RADIUS || Math.abs(P.y - r.y) > VIEW_RADIUS) continue; const n = Object.keys(P.inv).length, fb = Math.min(4, Math.floor(n / Math.max(1, PACK_INFO[P.sz].slots) * 5));
  rows.push([P.id, Math.round(P.x * 100), Math.round(P.y * 100), Math.round((P.z || 0) * 100), P.fl || 0, packCode(P.sz, P.sk, fb), packMine(r, P) ? 1 : 0, P.table ? 1 : 0, P.ownName]); } return rows; }

// ---------------- CLIENTE ----------------
function packMergeInv(a, b) { const o = Object.assign({}, a || {}); for (const k in b || {}) o[k] = (o[k] || 0) + b[k]; return o; }
function packPanel(m) { if (typeof document === 'undefined') return; let d = document.getElementById('pkpanel'); if (!d) { d = document.createElement('div'); d.id = 'pkpanel'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;right:18px;top:90px;width:300px;max-height:70vh;overflow:auto;z-index:40;padding:12px'; document.body.appendChild(d); }
  G.pkOpen = m; const me = G.me, row = (k, n, dir) => { const it = LOOT[k] || { name: k, icon: '?' }; return '<div style="display:flex;gap:8px;align-items:center;padding:3px 0"><span style="width:22px">' + it.icon + '</span><span style="flex:1">' + it.name + ' ×' + n + '</span><button data-k="' + k + '" data-d="' + dir + '">' + (dir === 'take' ? 'Pegar' : 'Guardar') + '</button></div>'; };
  const inP = Object.keys(m.inv || {}).map(k => row(k, m.inv[k], 'take')).join('') || '<div class="gp-note">Vazia.</div>';
  const liv = me ? (typeof vsLivre === 'function' ? vsLivre(me) : me.inv || {}) : {}, mine = Object.keys(liv).filter(k => liv[k] > 0).map(k => row(k, liv[k], 'put')).join('') || '<div class="gp-note">Nada com você.</div>';
  d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><b>🎒 ' + (PACK_SIZES[m.sz] || {}).n + ' ' + (m.mine ? '(sua)' : 'de ' + m.own) + '</b><button id="pkx">✕</button></div>' + (m.mine ? '' : '<div class="gp-note" style="color:#e0805a">Mexer na mochila dos outros na cidade, com a guarda vendo, é furto.</div>') + '<div class="gp-note" style="margin-top:6px">Na mochila (' + Object.keys(m.inv || {}).length + ' de ' + PACK_INFO[m.sz].slots + ')</div>' + inP + '<div class="gp-note" style="margin-top:8px">Com você (' + Object.keys((me && me.inv) || {}).length + ' de ' + ((me && me.cap) || PACK.poc) + ')</div>' + mine;
  d.hidden = false; d.querySelector('#pkx').onclick = () => { d.hidden = true; G.pkOpen = null; }; d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => Net.send({ t: 'pkx', id: m.id, k: b.dataset.k, dir: b.dataset.d, n: 1 })); }
function packNearClient(r) { const me = G.me; if (!me || !G.packs) return null; let best = null, bd = r; for (const P of G.packs) { if ((P.fl || 0) !== (me.fl || 0)) continue; const d = Math.hypot(P.x - me.x, P.y - me.y); if (d < bd) { bd = d; best = P; } } return best; }
if (typeof document !== 'undefined') setInterval(() => { try { const me = G && G.me; if (!G.started || !me) return; let el = document.getElementById('loadico'); if (!el) { el = document.createElement('div'); el.id = 'loadico'; el.style.cssText = 'position:fixed;left:14px;bottom:150px;font:600 13px Georgia,serif;padding:3px 8px;border-radius:7px;background:rgba(20,14,8,.62);pointer-events:none;z-index:30'; document.body.appendChild(el); }
  const lb = me.lb | 0; el.textContent = (me.pk ? '🎒 ' : '👝 ') + String(me.kg ?? 0).replace('.', ',') + ' / ' + String(me.kgx ?? 25).replace('.', ',') + ' kg' + (lb ? ' · ' + LOAD_BANDS[lb].n : ''); el.style.color = ['#d8e8c0', '#f0d880', '#f0a060', '#f06050'][lb];
  if (G.pkOpen && (!packNearClient(PACK.near + 0.6) || !G.packs.some(P => P.id === G.pkOpen.id))) { const d = document.getElementById('pkpanel'); if (d) d.hidden = true; G.pkOpen = null; } } catch (e) { } }, 500);

/* lista 38: a janela Mochila — o que está nas costas, as dobradas que você carrega e as suas que estão no chão aqui perto */
function packJanela() { if (typeof document === 'undefined') return; const me = G.me; if (!me) return; let d = document.getElementById('pktroca'); if (!d) { d = document.createElement('div'); d.id = 'pktroca'; d.className = 'gpanel'; d.style.width = 'min(470px, 94vw)'; document.body.appendChild(d); }
  const nome = (sz, sk) => (LOOT['pk_' + sz + '_' + sk] || { name: (PACK_SIZES[sz] || {}).n }).name, bt = (a, v, x) => '<button class="gp-btn sm" data-a="' + a + '"' + (x || '') + '>' + v + '</button>', lin = (t, s, b) => '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.1)"><span style="flex:1;min-width:0"><b>' + t + '</b><br><small>' + s + '</small></span><span style="display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end">' + b + '</span></div>';
  const inv = me.inv || {}, usa = Object.keys(inv).filter(k => inv[k] > 0).length, dob = Object.keys(inv).filter(k => inv[k] > 0 && LOOT[k] && LOOT[k].pack), chao = (G.packs || []).filter(P => P.mine && !P.tipo && (P.fl || 0) === (me.fl || 0) && Math.hypot(P.x - me.x, P.y - me.y) < PACK.near + 0.3);
  let h = '<div class="gp-head"><span>🎒 Mochila</span><button class="gp-x" title="Fechar (Esc)">✕</button></div><div class="gp-note" style="font-size:14px">';
  h += '<div style="padding-bottom:4px;color:#e8c870">Nas costas</div>' + (me.pk ? lin(nome(me.pk.sz, me.pk.sk), PACK_INFO[me.pk.sz].slots + ' espaços · você leva ' + usa + ' tipos de coisa, de ' + (me.cap || 0), bt('dobra', 'Tirar e dobrar') + bt('larga', 'Pôr no chão')) : lin('Nenhuma', 'Só os ' + PACK.poc + ' bolsos.', ''));
  h += '<div style="padding:12px 0 4px;color:#e8c870">Dobradas, com você</div>' + (dob.length ? dob.map(k => lin(LOOT[k].name + (inv[k] > 1 ? ' ×' + inv[k] : ''), PACK_INFO[LOOT[k].pack.sz].slots + ' espaços · vale ' + LOOT[k].price + ' de ouro', bt('veste', me.pk ? 'Trocar por esta' : 'Pôr nas costas', ' data-k="' + k + '"'))).join('') : '<small>Nenhuma. Compre no Empório do Borin ou na Alfaiataria.</small>');
  h += '<div style="padding:12px 0 4px;color:#e8c870">Suas, no chão aqui perto</div>' + (chao.length ? chao.map(P => { const c = typeof packDecode === 'function' ? packDecode(P.code) : null; return lin(c ? nome(c.sz, c.sk) : 'Mochila', 'Com o que você deixou dentro.', bt('troca', me.pk ? 'Trocar por esta' : 'Pôr nas costas', ' data-id="' + P.id + '"') + bt('abre', 'Abrir') + bt('dobrachao', 'Dobrar vazia', ' data-id="' + P.id + '"')); }).join('') : '<small>Nenhuma.</small>');
  h += '<div style="padding-top:12px"><small>Trocar passa tudo para a nova, e a velha vai dobrada dentro dela. Dobrada, ela se guarda num baú ou se vende no Empório do Borin.</small></div></div>';
  d.innerHTML = h; d.querySelector('.gp-x').onclick = () => d.remove(); d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; Net.send(a === 'larga' ? { t: 'pack' } : a === 'abre' ? { t: 'pkopen' } : { t: 'pkt', a, k: b.dataset.k, id: b.dataset.id }); if (a === 'abre') d.remove(); }); }
if (typeof document !== 'undefined' && typeof setInterval === 'function') setInterval(() => { try { const d = document.getElementById('pktroca'), me = G.me; if (!d || !me) return; const c = JSON.stringify([me.pk, Object.keys(me.inv || {}).filter(k => LOOT[k] && LOOT[k].pack).map(k => k + me.inv[k]), Object.keys(me.inv || {}).length, (G.packs || []).filter(P => P.mine && Math.hypot(P.x - me.x, P.y - me.y) < PACK.near + 0.3).map(P => P.id)]); if (d.dataset.c !== c) { packJanela(); document.getElementById('pktroca').dataset.c = c; } } catch (e) { } }, 250);
if (typeof emoteList === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') { Nae.gancho('emoteList', 'mochila.roda', function (next) { const L = next().slice(); try { if (G.me && !G.me.downed && (G.me.pk || Object.keys(G.me.inv || {}).some(k => LOOT[k] && LOOT[k].pack))) L.push({ k: 'pktroca', n: 'Trocar de mochila', i: '🎒' }); } catch (e) { } return L; }, 3805);
  if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'mochila.roda', function (next, fire) { const wl = G.wheel, it = fire && wl && wl.sel >= 0 ? emoteList()[wl.sel] : null; if (!it || it.k !== 'pktroca') return next(fire); G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); packJanela(); }, 3805); }

/* forja do jogador (02/12): painel com as receitas, o nível de Ferreiro e a chance de cada qualidade */
function forjaUI(m) { if (typeof document === 'undefined') return; let d = document.getElementById('forjap'); if (!d) { d = document.createElement('div'); d.id = 'forjap'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:80px;transform:translateX(-50%);width:min(420px,92vw);max-height:76vh;overflow:auto;z-index:41;padding:12px'; document.body.appendChild(d); }
  const nm = g => (LOOT[g] || { name: g }).name.toLowerCase(), q = (m.ch || []).map((c, i) => WPN_Q[i].n + ' ' + c + '%').join(' · ');
  d.innerHTML = '<div style="display:flex;justify-content:space-between"><b>⚒ Forja · Ferreiro nível ' + m.lv + '</b><button id="fjx">✕</button></div><div class="gp-note">Chance de qualidade: ' + q + '. Fina e obra-prima só saem daqui; cada peça forjada ensina o ofício.</div>' +
    (m.list || []).map(r => '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid rgba(255,255,255,.08)"><span style="flex:1"><b>' + r.n + '</b><br><span class="gp-note">' + Object.keys(r.need).map(g => r.need[g] + 'x ' + nm(g)).join(', ') + '</span></span><button data-fk="' + r.k + '"' + (r.tem ? '' : ' disabled') + '>Forjar</button></div>').join('');
  d.hidden = false; d.querySelector('#fjx').onclick = () => { d.hidden = true; }; d.querySelectorAll('[data-fk]').forEach(b => b.onclick = () => Net.send({ t: 'forjar', k: b.dataset.fk })); }

/* lista 20: comprar mochila na loja já veste a nova (a velha vai dobrada para dentro); compra mesmo com a mochila cheia */
if (typeof tradeMsg === 'function' && typeof S !== 'undefined') { const _tmPk = tradeMsg; tradeMsg = function (p, m) { const k = m && String(m.k || ''); if (!(p && m && m.a === 'buy' && LOOT[k] && LOOT[k].pack)) return _tmPk.apply(this, arguments);
  const n0 = p.inv[k] || 0; p._pkBuy = 1; let r; try { r = _tmPk.apply(this, arguments); } finally { p._pkBuy = 0; } if ((p.inv[k] || 0) > n0) { p._pkBuy = 1; try { packUseFolded(p, k); } finally { p._pkBuy = 0; } } return r; }; }
