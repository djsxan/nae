// ============================================================
//  RUA DOS PRAZERES (2): Clube do Cervo de Prata e Casa de Veludo
//  Clube: taxa de sócio por dia (grátis com título), aposta rápida nos dados (20 a 300);
//         o lorde que perde paga com um segredo.
//  Casa de Veludo: só mulheres. Dama Ysolde Verane no balcão da escadaria (compra e vende segredos),
//         show das dançarinas à noite, taça no balcão, companhia a portas fechadas (a tela escurece).
//  Segredos: guardados por jogador em S.estate.vel.sec (até 12).
// ============================================================
const CLUB_FEE = 30, CLUB_BETS = [20, 50, 100, 200, 300], CLUB_MAXDAY = 12, CLUB_HOURS = [19, 21];
const VL_WINE = 15, VL_COMPANY = 60, VL_SECRET = 80, VL_SELL = 40, VL_SHOW = [20, 24], VL_HOURS = [21, 24], VL_OPEN = [18, 12], VL_SHOW_SECS = 20, SEC_MAX = 12;
const CLUB_SPOTS = [[4.5, 3.5], [2.5, 3.5], [5.5, 5.5], [4.5, 6.5], [6.5, 3.5]], VL_SPOTS = [[1.5, 3.0], [1.5, 6.0], [10.5, 3.0], [10.5, 6.0], [2.5, 6.5]];
const VEL_STAFF = [
  { id: 'cl_anselmo', b: 'club', kind: 'butler', name: 'Anselmo, o Mordomo do Clube', at: [2.5, 6.6], menu: 'club' },
  { id: 'cl_hugo', b: 'club', kind: 'dealer', name: 'Mestre Hugo, da Mesa dos Dados', at: [3.5, 4.6], menu: 'bet' },
  { id: 'vl_ysolde', b: 'velvet', kind: 'ysolde', name: 'Dama Ysolde Verane', at: [6, 0.75], menu: 'ysolde' },
  { id: 'vl_mirela', b: 'velvet', kind: 'vl_host', name: 'Mirela, a Anfitriã', at: [7.4, 9.5], menu: 'host' },
  { id: 'vl_jade', b: 'velvet', kind: 'vl_barmaid', name: 'Jade, do Balcão', at: [1.5, 7.2], menu: 'bar' },
  { id: 'vl_lis', b: 'velvet', kind: 'vl_comp1', name: 'Lis', at: [1.5, 4.5], menu: 'comp' },
  { id: 'vl_dalia', b: 'velvet', kind: 'vl_comp2', name: 'Dália', at: [10.5, 7.5], menu: 'comp' },
  { id: 'vl_d1', b: 'velvet', kind: 'vl_dancer1', name: 'Safira, dançarina', at: [8.9, 8.7], show: 1 },
  { id: 'vl_d2', b: 'velvet', kind: 'vl_dancer2', name: 'Ambar, dançarina', at: [10.1, 9.2], show: 1 },
];

// ---------------- SERVIDOR ----------------
function velB(k) { return BUILDINGS.find(b => b.kind === k); }
function velRec() { const E = S.estate; E.vel = E.vel || { pass: {}, bets: {}, sec: {}, skill: {}, show: {} }; return E.vel; }
function velFree(p) { return !!p.dev || (typeof crownRec === 'function' && (crownRec().title[crownKey(p)] | 0) >= 1); }
function clubPass(p) { return velFree(p) || (typeof bizOwnsBi === 'function' && bizOwnsBi(p, BUILDINGS.findIndex(b => b.kind === 'club'))) || velRec().pass[estOwner(p)] === estDay(); }
function velIn(p, k) { const b = velB(k); if (!b || (p.fl || 0) !== 0) return false; return p.x >= b.x - 0.5 && p.x < b.x + b.w - 0.5 && p.y >= b.y - 0.5 && p.y < b.y + b.h - 0.5; }
const CLUB_WIN = 0.3, CLUB_PAY = 3;   /* mesa dos dados: 30% de vitória, a vitória paga o triplo da aposta */
function clubVisiting(hid) { const k = HOUSES.findIndex(h => h.id === hid), h = empHour(); return k >= 0 && h >= CLUB_HOURS[0] && h < CLUB_HOURS[1] && (estDay() + k) % 2 === 0; }
function velVisiting(hid) { const k = HOUSES.findIndex(h => h.id === hid), h = empHour(); return k >= 0 && h >= VL_HOURS[0] && h < VL_HOURS[1] && (estDay() + k) % 3 === 1; }
function velNoblePost(n) {   /* o lorde no Clube das 19h às 21h; na Casa de Veludo das 21h à meia-noite */
  if (n.hrole !== 'lord') return null; const k = HOUSES.findIndex(h => h.id === n.house), club = clubVisiting(n.house), vel = !club && velVisiting(n.house); if (!club && !vel) return null;
  const b = velB(club ? 'club' : 'velvet'); if (!b) return null; const sp = (club ? CLUB_SPOTS : VL_SPOTS)[k % 5], [x, y] = localToWorld(b, sp[0], sp[1]); return { x, y, fl: 0, out: 1 }; }
if (typeof thNoblePost === 'function') { Nae.gancho('thNoblePost', 'veludo.thNoblePost', function (next, n) { return next(n) || velNoblePost(n); }, 3600); }
function velNoblesIn(k) { const b = velB(k); return Object.values(S.npcs).filter(n => n.court === 'house' && n.hrole === 'lord' && !n.dead && !n.downed && (k === 'club' ? clubVisiting(n.house) : velVisiting(n.house)) && b && n.x >= b.x - 0.5 && n.x < b.x + b.w && n.y >= b.y - 0.5 && n.y < b.y + b.h); }
/* ---- segredos ---- */
function secList(p) { const R = velRec(), k = estOwner(p); return R.sec[k] || (R.sec[k] = []); }
function secText(hid, k) { const h = HOUSE_BY[hid], s = hRec().st[hid];
  if (k === 'visit') return h.lord + ' frequenta a Casa de Veludo à noite, às escondidas da família.';
  if (k === 'bet') return h.lord + ' perde alto nas mesas do Clube do Cervo de Prata.';
  if (k === 'gold') return 'Os cofres da ' + h.n + ' estão em ' + s.gold + ' de 100' + (s.gold < 35 ? ': a casa está endividada.' : s.gold > 65 ? ': a casa nada em ouro.' : '.');
  if (k === 'power') return 'A ' + h.n + ' tem ' + s.power + ' de 100 em homens de armas.';
  if (k === 'crown') return 'A lealdade verdadeira da ' + h.n + ' à coroa é ' + s.crown + ' (de -100 a 100).';
  if (k === 'rel') { const o = HOUSES.filter(x => x.id !== hid).sort((a, b) => ((s.rel || {})[a.id] || 0) - ((s.rel || {})[b.id] || 0))[0]; return 'A ' + h.n + ' trama em segredo contra a ' + o.n + '.'; }
  return 'O plano da ' + h.n + ': ' + h.plan; }
function secGive(p, hid, k, how) { const L = secList(p); if (L.some(s => s.h === hid && s.k === k)) k = ['plan', 'gold', 'power', 'crown', 'rel'].find(q => !L.some(s => s.h === hid && s.k === q)) || k;
  const s = { h: hid, k, d: estDay(), t: secText(hid, k) }; L.unshift(s); L.length = Math.min(L.length, SEC_MAX); if (typeof estateSave === 'function') estateSave(); tell(p, 'Segredo (' + how + '): ' + s.t + ' Fica guardado; a Dama Ysolde compra segredos.'); return s; }
function secRandom(p, pref) { const L = secList(p), all = []; for (const h of HOUSES) for (const k of ['plan', 'gold', 'power', 'crown', 'rel']) if (!L.some(s => s.h === h.id && s.k === k)) all.push([h.id, k]);
  if (pref && !L.some(s => s.h === pref[0] && s.k === pref[1])) return pref; return all.length ? all[Math.floor(Math.random() * all.length)] : null; }
/* ---- funcionárias e funcionários ---- */
function velSpawn() { const h = empHour(), show = h >= VL_SHOW[0] && h < VL_SHOW[1];
  for (const T of VEL_STAFF) { const b = velB(T.b), n = S.npcs[T.id], on = !T.show || show; if (!b) continue;
    if (on && !n) { const [x, y] = localToWorld(b, T.at[0], T.at[1]), v = { id: T.id, kind: T.kind, name: T.name, transient: true, court: 'praz', x, y, z: 0, fl: 0, fb: -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: 0 }; S.npcs[v.id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    else if (!on && n && !n.colAt) visGone(n); } return show; }
function velTick(now) {
  if (!S.estate || now - (S.velT || 0) < 500) return; S.velT = now; const show = velSpawn(), R = velRec(), day = estDay();
  if (show && now - (S.velDance || 0) > 3000) { S.velDance = now; for (const id of ['vl_d1', 'vl_d2']) { const n = S.npcs[id]; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id, a: 'dance', ms: 3200 }); } }
  for (const p of Object.values(S.players)) {
    if (p.vlRest && now >= p.vlRest.until) { const C = p.vlRest; p.vlRest = null; if (p.sit === 'g') p.sit = null; p.buffs.rested = now + 600000; p.cst = cstMaxOf(p); p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.3));
      tell(p, 'Você se levanta leve e descansado: Bem descansado por 10 minutos, fôlego cheio e 30% da vida de volta.'); if (typeof tatVelSeen === 'function') tatVelSeen(p, C.who);
      const vis = HOUSES.filter(h => velVisiting(h.id)); if (Math.random() < (vis.length ? 0.5 : 0.25)) { const pick = secRandom(p, vis.length ? [vis[0].id, 'visit'] : null); if (pick) secGive(p, pick[0], pick[1], C.who + ' contou baixinho'); } sendStat(p); }
    if (show && velIn(p, 'velvet') && !p.vlRest && R.show[estOwner(p)] !== day) { p.vlShow = (p.vlShow || 0) + 0.5;
      if (p.vlShow >= VL_SHOW_SECS) { p.vlShow = 0; R.show[estOwner(p)] = day; p.buffs.cheer = now + 600000; tell(p, 'O show das dançarinas levanta o ânimo: Animado por 10 minutos (+8% de experiência).'); sendStat(p); } }
    else if (!show || !velIn(p, 'velvet')) p.vlShow = 0;
  }
}
function velStaffNear(p, id) { const n = S.npcs[id]; return n && (p.fl || 0) === (n.fl || 0) && dist(p.x, p.y, n.x, n.y) <= 4 ? n : null; }
function velMenu(p, T, n) { const R = velRec(), k = estOwner(p), now = empHour();
  if (T.menu === 'club') Net.toOne(p.id, { t: 'velmenu', k: 'club', fee: CLUB_FEE, pass: clubPass(p), free: velFree(p), nob: velNoblesIn('club').map(x => HOUSE_BY[x.house].lord), today: HOUSES.filter(h => (estDay() + HOUSES.indexOf(h)) % 2 === 0).map(h => h.lord), h: CLUB_HOURS });
  else if (T.menu === 'bet') { if (!clubPass(p)) { empSay(n, 'As mesas são para os sócios. Fale com o Anselmo, na entrada.'); return; }
    Net.toOne(p.id, { t: 'velmenu', k: 'bet', bets: CLUB_BETS, left: CLUB_MAXDAY - ((R.bets[k] || [0, 0])[0] === estDay() ? R.bets[k][1] : 0), skill: Math.min(3, Math.floor((R.skill[k] || 0) / 8)), n: R.skill[k] || 0, nob: velNoblesIn('club').map(x => [x.house, HOUSE_BY[x.house].lord]), gold: p.gold | 0 }); }
  else if (T.menu === 'ysolde') Net.toOne(p.id, { t: 'velmenu', k: 'ysolde', sec: secList(p).map(s => ({ h: s.h, t: s.t, d: s.d })), buy: VL_SECRET, sell: VL_SELL, gold: p.gold | 0, day: estDay() });
  else if (T.menu === 'host') Net.toOne(p.id, { t: 'velmenu', k: 'host', show: VL_SHOW, on: now >= VL_SHOW[0] && now < VL_SHOW[1], wine: VL_WINE, comp: VL_COMPANY, seen: R.show[k] === estDay() });
  else if (T.menu === 'bar') Net.toOne(p.id, { t: 'velmenu', k: 'bar', wine: VL_WINE });
  else if (T.menu === 'comp') Net.toOne(p.id, { t: 'velmenu', k: 'comp', id: T.id, name: T.name, cost: VL_COMPANY }); }
function velMsg(p, m) {
  const now = now_(), R = velRec(), k = estOwner(p); if (p.downed || p.vlRest) return;
  if (m.a === 'talk') { const T = VEL_STAFF.find(t => t.id === m.id && t.menu), n = T && velStaffNear(p, T.id); if (n) velMenu(p, T, n); return; }
  if (m.a === 'pay') { const n = velStaffNear(p, 'cl_anselmo'); if (!n) return; if (clubPass(p)) { tell(p, 'Você já é sócio por hoje.'); return; }
    if ((p.gold || 0) < CLUB_FEE) { empSay(n, 'A taxa de sócio é de ' + CLUB_FEE + ' de ouro por dia, senhor.'); return; }
    p.gold -= CLUB_FEE; if (typeof bizEarnBi === 'function') bizEarnBi(BUILDINGS.findIndex(b => b.kind === 'club'), CLUB_FEE, p.name + ' pagou a entrada do clube (' + CLUB_FEE + ' ouro).'); R.pass[k] = estDay(); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Bem-vindo ao Cervo de Prata. As mesas de dados ficam à esquerda; o Mestre Hugo cuida das apostas.'); sendStat(p); velMenu(p, VEL_STAFF[0], n); return; }
  if (m.a === 'bet') { const n = velStaffNear(p, 'cl_hugo'), amt = m.amt | 0; if (!n || p.vlBet || !CLUB_BETS.includes(amt)) return; if (!clubPass(p)) { empSay(n, 'As mesas são para os sócios.'); return; }
    const B = R.bets[k] && R.bets[k][0] === estDay() ? R.bets[k] : (R.bets[k] = [estDay(), 0]); if (B[1] >= CLUB_MAXDAY) { empSay(n, 'Chega por hoje. A casa não gosta de ver ninguém sair sem as botas.'); return; }
    if ((p.gold || 0) < amt) { empSay(n, 'Aqui se aposta o que se tem na bolsa.'); return; }
    const lord = m.vs ? velNoblesIn('club').find(x => x.house === m.vs) : null; if (m.vs && !lord) { empSay(n, 'O lorde não está à mesa agora.'); return; }
    const d = () => 1 + Math.floor(Math.random() * 6), sk = Math.min(3, Math.floor((R.skill[k] || 0) / 8)), ob = lord ? 2 : 1; let a = [d(), d()], b = [d(), d()], guard = 0;
    const win = Math.random() < CLUB_WIN; while ((a[0] + a[1] + sk > b[0] + b[1] + ob) !== win || a[0] + a[1] + sk === b[0] + b[1] + ob) { if (guard++ > 200) break; a = [d(), d()]; b = [d(), d()]; }   /* 30% de vitória; os dados mostram um resultado coerente */ B[1]++; R.skill[k] = (R.skill[k] || 0) + 1; p.vlBet = 1; p.gold -= amt; sendStat(p);   /* a aposta vai para a mesa */
    Net.toOne(p.id, { t: 'velfx', k: 'dice', a, b, sk, ob, win, amt, vs: lord ? HOUSE_BY[lord.house].lord : 'a mesa', ms: 2600 }); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: 'Dados na mesa!', ms: 1 });
    setTimeout(() => { p.vlBet = 0; if (!S.players[p.id]) return;
      if (win) { p.gold += amt * CLUB_PAY; tell(p, 'Você ganhou nos dados (' + (a[0] + a[1] + sk) + ' contra ' + (b[0] + b[1] + ob) + '): recebeu ' + (amt * CLUB_PAY) + ' de ouro (' + CLUB_PAY + ' vezes a aposta de ' + amt + ').');
        if (lord && Math.random() < 0.3) { const s = secRandom(p, [lord.house, 'bet']); if (s) secGive(p, s[0], s[1], HOUSE_BY[lord.house].lord + ' perdeu, bebeu demais e falou'); } }   /* contra o lorde: paga em ouro e, às vezes, solta um segredo */
      else { tell(p, 'Você perdeu ' + amt + ' de ouro nos dados (' + (a[0] + a[1] + sk) + ' contra ' + (b[0] + b[1] + ob) + ').'); if (lord) hFavor(p, lord.house, 2, 'o lorde gosta de ganhar'); }
      if (typeof estateSave === 'function') estateSave(); sendStat(p); }, 2600); return; }
  if (m.a === 'wine') { const n = velStaffNear(p, 'vl_jade'); if (!n) return; if ((p.gold || 0) < VL_WINE) { empSay(n, 'A taça custa ' + VL_WINE + ' de ouro, querido.'); return; }
    p.gold -= VL_WINE; p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst ?? 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, now) + 30000; p.buffs.warm = Math.max(p.buffs.warm || 0, now + 180000); empSay(n, 'Vinho doce de Solmire, com cravo e mel. Devagar, que ele engana.'); tell(p, 'Uma taça de vinho doce: sede aliviada, fôlego de volta e um calor bom.'); sendStat(p); return; }
  if (m.a === 'company') { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (!n) return; if ((p.gold || 0) < VL_COMPANY) { empSay(n, 'Outra noite, então. São ' + VL_COMPANY + ' de ouro.'); return; }
    p.gold -= VL_COMPANY; p.vlRest = { until: now + 6000, who: T.name }; p.walking = false; if (p.atk) p.atk = null; empSay(n, 'Venha. Lá em cima ninguém nos incomoda.'); Net.toOne(p.id, { t: 'velfx', k: 'fade', who: T.name, ms: 6000 }); sendStat(p); return; }
  if (m.a === 'buy') { const n = velStaffNear(p, 'vl_ysolde'); if (!n) return; if ((p.gold || 0) < VL_SECRET) { empSay(n, 'Segredo bom custa ' + VL_SECRET + ' de ouro. Os ruins eu dou de graça, e não valem nada.'); return; }
    const vis = HOUSES.filter(h => velVisiting(h.id) || (estDay() + HOUSES.indexOf(h)) % 3 === 1), pick = secRandom(p, vis.length ? [vis[0].id, 'visit'] : null); if (!pick) { empSay(n, 'Você já sabe tudo o que eu sei. Por enquanto.'); return; }
    p.gold -= VL_SECRET; secGive(p, pick[0], pick[1], 'comprado da Dama Ysolde'); empSay(n, 'Guarde bem. Um segredo vale mais na mão do que na boca.'); sendStat(p); velMenu(p, VEL_STAFF[2], n); return; }
  if (m.a === 'sell') { const n = velStaffNear(p, 'vl_ysolde'), L = secList(p), i = m.i | 0; if (!n || !L[i]) return; L.splice(i, 1); p.gold += VL_SELL; if (typeof estateSave === 'function') estateSave(); empSay(n, 'Esse eu ainda não tinha. Foi um prazer.'); sendStat(p); velMenu(p, VEL_STAFF[2], n); return; }
}

// ---------------- CLIENTE ----------------
if (typeof BUFF_NAMES !== 'undefined') BUFF_NAMES.cheer = 'Animado (+8% de experiência)';
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  const lady = (c1, c2, hair, skin, o) => () => Object.assign(heroLook('mage', 'adept', c1), { armor: 'robe', body: tone(c1), body2: tone(c2), accent: tone('#e2b74e'), trim: tone(c2), head: 'none', hairStyle: 'long', hair: tone(hair), skin: tone(skin), weapon: null, cape: false, capeTone: null, shield: null }, o || {});
  NPC_LOOKS.ysolde = lady('#6a1230', '#d8a83a', '#1a1014', '#e8c4a4', { hairStyle: 'bun', hS: 1.04, wS: 0.96, capeTone: tone('#3a0a1c'), cape: true });   /* ex-cortesã que venceu: vinho e ouro */
  NPC_LOOKS.vl_host = lady('#8a2a4a', '#f0d8b0', '#5a2a14', '#d8a880');
  NPC_LOOKS.vl_barmaid = lady('#2a4a3a', '#d8c090', '#2a1a10', '#b8845a', { hairStyle: 'braid' });
  NPC_LOOKS.vl_comp1 = lady('#b03a5a', '#f4e0c8', '#c8903a', '#f0d0b8', { hairStyle: 'curly' });
  NPC_LOOKS.vl_comp2 = lady('#4a2a6a', '#e8c8e0', '#1a1418', '#c8946a');
  NPC_LOOKS.vl_dancer1 = lady('#1a5a8a', '#e2b74e', '#1a1014', '#c8946a', { hairStyle: 'tail', barefoot: true });
  NPC_LOOKS.vl_dancer2 = lady('#c87a1a', '#f0e0a0', '#7a3a14', '#e8c4a4', { hairStyle: 'braid', barefoot: true });
  NPC_LOOKS.butler = () => Object.assign(heroLook('archer', 'scout', '#1e1e24'), { armor: 'vest', body: tone('#1e1e24'), body2: tone('#e8e4da'), accent: tone('#b9c0c8'), legs: tone('#1e1e24'), boots: tone('#121214'), head: 'none', hair: tone('#b8b4ac'), hairStyle: 'short', beard: null, weapon: null, quiver: false, shield: null, cape: false, hS: 1.05, wS: 0.92 });
  NPC_LOOKS.dealer = () => Object.assign(heroLook('archer', 'scout', '#1e5a32'), { armor: 'vest', body: tone('#e8e4da'), body2: tone('#1e5a32'), accent: tone('#c9a24a'), legs: tone('#2a2a30'), boots: tone('#1a1410'), head: 'none', hair: tone('#3a2a1a'), hairStyle: 'short', beard: tone('#3a2a1a'), weapon: null, quiver: false, shield: null, cape: false });
  if (typeof FEM_KINDS !== 'undefined') for (const k of ['ysolde', 'vl_host', 'vl_barmaid', 'vl_comp1', 'vl_comp2', 'vl_dancer1', 'vl_dancer2']) FEM_KINDS.add(k);
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { ysolde: 'mage', vl_host: 'mage', vl_barmaid: 'mage', vl_comp1: 'mage', vl_comp2: 'mage', vl_dancer1: 'mage', vl_dancer2: 'mage', butler: 'archer', dealer: 'archer' }); }
function velNear() { const me = G.me; if (!me || me.downed || (me.fl || 0)) return null; let best = null, bd = 2.4; for (const T of VEL_STAFF) { if (!T.menu) continue; const e = G.npcs[T.id]; if (!e || e.dead) continue; const d = Math.hypot(e.rx - me.x, e.ry - me.y) - (T.id === 'vl_ysolde' ? 1.4 : 0); if (d < bd) { bd = d; best = T; } } return best; }
function velHint() { const T = velNear(); if (!T) return null; return 'F: ' + ({ club: 'falar com o Anselmo (sócios)', bet: 'apostar nos dados', ysolde: 'falar com a Dama Ysolde (segredos)', host: 'falar com a Mirela', bar: 'pedir uma taça', comp: 'falar com ' + T.name }[T.menu]); }
function velPanel(title, html) { let d = $('tequip'); if (d) d.remove(); d = document.createElement('div'); d.id = 'tequip'; d.className = 'gpanel vel-panel'; d.innerHTML = '<div class="gp-head"><span>' + title + '</span><button class="gp-x" data-x>✕</button></div>' + html; document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.remove(); return d; }
function velBtn(d, sel, msg, keep) { d.querySelectorAll(sel).forEach(b => b.onclick = () => { if (!keep) d.remove(); G.path = null; G.pathGoal = null; Net.send(Object.assign({ t: 'vel' }, typeof msg === 'function' ? msg(b) : msg)); }); }
function velShowMenu(m) {
  if (m.k === 'club') { const who = m.nob.length ? 'Agora nas mesas: <b>' + m.nob.join('</b> e <b>') + '</b>.' : m.today.length ? 'Hoje, das ' + m.h[0] + 'h às ' + m.h[1] + 'h, jogam aqui: <b>' + m.today.join('</b>, <b>') + '</b>.' : 'Hoje nenhum lorde marcou mesa.';
    const d = velPanel('Clube do Cervo de Prata', '<div class="est-cost">“Casa aberta a quem paga a taxa do dia. Quem tem título entra por cortesia.”<br><br><b>Mesa dos dados</b>: aposta de 20 a 300 de ouro com o Mestre Hugo, resolvida em segundos. ' + who + ' Contra um lorde, se ele perde, paga com um <b>segredo</b> da casa.</div><div class="tq-btns">' + (m.pass ? '<button class="est-btn on" disabled>' + (m.free ? 'Entrada livre<small>cortesia para quem tem título</small>' : 'Sócio por hoje<small>vale até o fim do dia</small>') + '</button>' : '<button class="est-btn" data-pay>Pagar a taxa de sócio<small>' + m.fee + ' de ouro · vale o dia todo</small></button>') + '</div>'); velBtn(d, '[data-pay]', { a: 'pay' }); }
  else if (m.k === 'bet') { G.velBet = m; const d = velPanel('Mesa dos dados', '<div class="est-cost">Dois dados para cada lado. Você ganha <b>3 em cada 10</b> partidas, e a vitória paga <b>o triplo</b> da aposta. Restam <b>' + m.left + '</b> apostas hoje.</div><div class="vel-sub">Contra quem</div><div class="tq-btns vel-vs"><button class="est-btn on" data-vs="">A mesa<small>ganha ou perde ouro</small></button>' + m.nob.map(([h, n]) => '<button class="est-btn" data-vs="' + h + '">' + n + '<small>paga em ouro; às vezes solta um segredo</small></button>').join('') + '</div><div class="vel-sub">Aposta</div><div class="tq-btns vel-amt">' + m.bets.map(a => '<button class="est-btn" data-amt="' + a + '"' + (a > m.gold || m.left <= 0 ? ' disabled' : '') + '>' + a + '<small>de ouro</small></button>').join('') + '</div>');
    let vs = ''; d.querySelectorAll('[data-vs]').forEach(b => b.onclick = () => { vs = b.dataset.vs; d.querySelectorAll('[data-vs]').forEach(o => o.classList.toggle('on', o === b)); }); velBtn(d, '[data-amt]', b => ({ a: 'bet', amt: +b.dataset.amt, vs: vs || undefined })); }
  else if (m.k === 'ysolde') { const d = velPanel('Dama Ysolde Verane', '<div class="est-cost">“Nesta casa os homens falam demais. Eu só escuto, e cobro.”<br><br>Um segredo novo custa <b>' + m.buy + '</b> de ouro. Os que você trouxer, ela compra por <b>' + m.sell + '</b>.</div><div class="vel-sub">Seus segredos (' + m.sec.length + ' de ' + SEC_MAX + ')</div><div class="vel-secs">' + (m.sec.length ? m.sec.map((s, i) => '<div class="vel-sec"><span><b>' + ((HOUSE_BY[s.h] || {}).ic || '') + ' ' + ((HOUSE_BY[s.h] || {}).n || '') + '</b><br>' + s.t + '</span><button class="est-btn ghost" data-sell="' + i + '">Vender<small>+' + m.sell + '</small></button></div>').join('') : '<div class="est-cost">Você ainda não guarda nenhum segredo.</div>') + '</div><div class="tq-btns"><button class="est-btn" data-buy' + (m.gold < m.buy ? ' disabled' : '') + '>Comprar um segredo<small>' + m.buy + ' de ouro</small></button></div>');
    velBtn(d, '[data-buy]', { a: 'buy' }, true); velBtn(d, '[data-sell]', b => ({ a: 'sell', i: +b.dataset.sell }), true); }
  else if (m.k === 'host') velPanel('Casa de Veludo', '<div class="est-cost">“Seja bem-vindo. Aqui dentro o mundo lá fora não entra.”<br><br><b>Show</b>: as dançarinas sobem ao palco das ' + m.show[0] + 'h à meia-noite' + (m.on ? ' (está acontecendo agora)' : '') + '. Quem assiste por ' + VL_SHOW_SECS + ' s sai <b>Animado</b> por 10 minutos' + (m.seen ? ' (você já assistiu hoje)' : '') + '.<br><b>Balcão</b>: taça de vinho doce com a Jade, ' + m.wine + ' de ouro.<br><b>Companhia</b>: a Lis e a Dália recebem a portas fechadas, ' + m.comp + ' de ouro.<br><b>Dama Ysolde</b>: no balcão da escadaria, compra e vende segredos.</div>');
  else if (m.k === 'bar') { const d = velPanel('Jade, do Balcão', '<div class="est-cost">“Vinho doce de Solmire, com cravo e mel.”<br><br>Mata a sede, devolve fôlego e aquece. Sobe um pouco à cabeça.</div><div class="tq-btns"><button class="est-btn" data-w>Uma taça<small>' + m.wine + ' de ouro</small></button></div>'); velBtn(d, '[data-w]', { a: 'wine' }); }
  else if (m.k === 'comp') { const d = velPanel(m.name, '<div class="est-cost">“Fica um pouco comigo? Lá em cima é mais quieto.”<br><br>A portas fechadas: a tela escurece por alguns segundos. Você volta <b>Bem descansado</b> por 10 minutos, com o fôlego cheio e 30% da vida de volta. Às vezes ela conta um segredo que ouviu.</div><div class="tq-btns"><button class="est-btn" data-c>Subir com ' + m.name + '<small>' + m.cost + ' de ouro</small></button></div>'); velBtn(d, '[data-c]', { a: 'company', id: m.id }); }
}
function velDice(m) {   /* os dados rolam por um instante e param no resultado */
  const d = velPanel('Mesa dos dados', '<div class="vel-dice"><div><small>Você' + (m.sk ? ' (+' + m.sk + ')' : '') + '</small><div class="vel-d" data-a></div></div><div class="vel-x">×</div><div><small>' + m.vs + ' (+' + m.ob + ')</small><div class="vel-d" data-b></div></div></div><div class="est-cost vel-res">Os dados rolam…</div>');
  const A = d.querySelector('[data-a]'), B = d.querySelector('[data-b]'), R = d.querySelector('.vel-res'), face = n => '<span class="vel-die">' + '⚀⚁⚂⚃⚄⚅'[n - 1] + '</span>', rnd = () => 1 + Math.floor(Math.random() * 6), t0 = performance.now();
  const tick = () => { if (!d.isConnected) return; const el = performance.now() - t0; if (el < m.ms - 500) { A.innerHTML = face(rnd()) + face(rnd()); B.innerHTML = face(rnd()) + face(rnd()); setTimeout(tick, 90); return; }
    A.innerHTML = face(m.a[0]) + face(m.a[1]); B.innerHTML = face(m.b[0]) + face(m.b[1]); const sa = m.a[0] + m.a[1] + m.sk, sb = m.b[0] + m.b[1] + m.ob; R.innerHTML = '<b>' + sa + ' contra ' + sb + '</b>: ' + (m.win ? 'você ganhou e recebeu ' + (m.amt * 3) + ' de ouro (o triplo da aposta)' + (m.vs === 'a mesa' ? '.' : '; às vezes o lorde também solta um segredo.') : 'você perdeu ' + m.amt + ' de ouro.'); d.classList.add(m.win ? 'win' : 'lose'); };
  tick(); }
function velFade(m) {   /* a portas fechadas: só a tela escura e uma frase */
  { const d0 = $('tequip'); if (d0) d0.remove(); } let o = $('vel-fade'); if (o) o.remove(); o = document.createElement('div'); o.id = 'vel-fade'; o.innerHTML = '<div>A porta se fecha atrás de vocês.<br><small>' + m.who + ' apaga as velas, uma a uma.</small></div>'; document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
  setTimeout(() => { o.classList.remove('on'); setTimeout(() => o.remove(), 1200); }, Math.max(1500, (m.ms || 6000) - 900)); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent', function (next, m, now) {
  if (m.t === 'velmenu') { if (m.k === 'bet') m.sk_ = m.skill; velShowMenu(m); return true; }
  if (m.t === 'velfx') { if (m.k === 'dice') velDice(m); else if (m.k === 'fade') velFade(m); return true; }
  return next(m, now); }, 3600); }
/* a Dama Ysolde fica no alto da escadaria dupla */
if (typeof G !== 'undefined') setInterval(() => { const e = G.npcs && G.npcs.vl_ysolde; if (e) e.z = VL_YSOLDE_Z; }, 400);
var VL_YSOLDE_Z = 0.2;

// ############################################################
// ### antes js/veludo2.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  CASA DE VELUDO (estética chinesa com toque de Xangai, Prancheta 26/11): fachada, varanda da suíte,
//  móveis do térreo e do porão, paredes de madeira e seda pintada, luzes coloridas por ambiente.
//  Escala dos interiores: 1 casa = 2 m; o personagem tem perto de 1 unidade de altura.
// ============================================================
const VL_BC = ['#ff3a3a', '#3ad8a0', '#ffb020', '#9a5aff', '#ff3a8a', '#ff6a2a'];   /* cor de cada reservado (lanterna, luz no chão e almofadas) */
const VL_BCV = ['#5a0a14', '#14402e', '#5a3a0a', '#2e1450', '#4a0a2a', '#5a2410'];
const VL_RUGC = [['#5a0a14', '#1a2a4a'], ['#14303a', '#6a1612'], ['#5a3a0a', '#1a2a4a'], ['#4a0a2a', '#1a2a4a'], ['#2a1450', '#6a1612'], ['#5a0a14', '#14303a']];
const VL3 = {};
VL3.red = () => smat('wood', '#6a1612', { bump: 0.6, rough: 0.5 }); VL3.blk = () => smat('wood', '#1c100c', { bump: 0.5, rough: 0.45 }); VL3.brass = () => smat(null, '#b08a3a', { metal: 0.85, rough: 0.38 });
VL3.gold = () => smat(null, '#d4a94a', { metal: 0.9, rough: 0.28 }); VL3.wood = () => smat('wood', '#3a1c12', { bump: 0.5, rough: 0.5 }); VL3.tile = () => smat('shingle', '#24423a', { bump: 1 });
VL3.vel = c => smat('cloth', c, { bump: 0.5, rough: 0.8 }); VL3.ceram = c => smat(null, c, { rough: 0.35, metal: 0.05 });
VL3.glow = (c, k = 1) => smat(null, c, { emissive: c, ei: 1.6 * k, transparent: true, opacity: 0.94, rough: 0.5 });
/* lanterna de papel com tampas de latão e borla */
VL3.lantern = (o, x, y, z, c, s = 1, k = 1) => { o.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.2, 1).translate(x, y, z), VL3.glow(c, k), false)); for (const d of [1, -1]) o.add(mk(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 0.035 * s, 10).translate(x, y + d * 0.2 * s, z), VL3.brass())); o.add(wbox(0.012, 0.16 * s, 0.012, x, y - 0.3 * s, z, smat(null, '#c82a1a'))); };
VL3.light = (o, c, i, d, x, y, z) => { const p = new THREE.PointLight(typeof c === 'string' ? new THREE.Color(c).getHex() : c, i, d, 1.5); p.position.set(x, y, z); o.add(p); };
/* papel de seda envelhecido pintado com galhos de ameixeira */
let VL_SILK = null; VL3.silk = () => { if (VL_SILK) return VL_SILK; const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(2611);
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#cdb88c'); g.addColorStop(1, '#b49a6c'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { x.fillStyle = 'rgba(80,50,20,' + (R() * 0.06) + ')'; x.fillRect(R() * S, R() * S, 2, 2); }
  x.strokeStyle = 'rgba(200,150,60,0.35)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { const cx = R() * S, cy = R() * S * 0.5; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * 22, cy, 18 + k * 4, Math.PI, 0); x.stroke(); } }
  const branch = (px, py, a, len, w, d) => { const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; x.strokeStyle = '#2a1a10'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo((px + nx) / 2 + (R() - 0.5) * 30, (py + ny) / 2 + (R() - 0.5) * 30, nx, ny); x.stroke();
    if (d > 0) { branch(nx, ny, a + (R() - 0.3) * 0.9, len * 0.72, w * 0.66, d - 1); if (R() < 0.8) branch(nx, ny, a - (R() * 0.9 + 0.2), len * 0.6, w * 0.6, d - 1); }
    if (d < 2) for (let k = 0; k < 3; k++) { const fx = nx + (R() - 0.5) * 26, fy = ny + (R() - 0.5) * 26; x.fillStyle = R() < 0.5 ? '#c8546a' : '#d87a8a'; for (let p = 0; p < 5; p++) { x.beginPath(); x.arc(fx + Math.cos(p * 1.26) * 4, fy + Math.sin(p * 1.26) * 4, 4, 0, 7); x.fill(); } x.fillStyle = '#f4dca0'; x.beginPath(); x.arc(fx, fy, 2, 0, 7); x.fill(); } };
  branch(-10, S * 0.95, -0.7, 120, 14, 4); branch(S + 10, S * 0.55, -2.6, 100, 11, 4); x.fillStyle = '#a8241c'; x.fillRect(S * 0.82, S * 0.08, 22, 28);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return VL_SILK = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); };
/* tapete chinês: campo, barra com grega dourada, medalhão no centro e leques nos cantos */
const VL_RUGM = {}; VL3.rugMat = (field, border) => { const key = field + border; if (VL_RUGM[key]) return VL_RUGM[key]; const S = 512, gold = '#d4a94a', c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(field.length * 31 + border.charCodeAt(2));
  x.fillStyle = border; x.fillRect(0, 0, S, S); x.fillStyle = gold; x.fillRect(18, 18, S - 36, 6); x.fillRect(18, S - 24, S - 36, 6); x.fillRect(18, 18, 6, S - 36); x.fillRect(S - 24, 18, 6, S - 36);
  x.strokeStyle = gold; x.lineWidth = 4; for (let i = 0; i < 16; i++) { const p = 40 + i * (S - 80) / 16; for (const [a, b] of [[p, 44], [p, S - 60], [44, p], [S - 60, p]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + 14, b); x.lineTo(a + 14, b + 14); x.lineTo(a + 5, b + 14); x.lineTo(a + 5, b + 6); x.stroke(); } }
  x.fillStyle = field; x.fillRect(84, 84, S - 168, S - 168); for (let i = 0; i < 1800; i++) { x.fillStyle = 'rgba(0,0,0,' + R() * 0.08 + ')'; x.fillRect(84 + R() * (S - 168), 84 + R() * (S - 168), 2, 2); }
  x.strokeStyle = gold; x.lineWidth = 6; x.beginPath(); x.arc(S / 2, S / 2, 92, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(S / 2, S / 2, 72, 0, 7); x.stroke(); x.fillStyle = border; x.beginPath(); x.arc(S / 2, S / 2, 52, 0, 7); x.fill();
  x.fillStyle = gold; for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; x.beginPath(); x.ellipse(S / 2 + Math.cos(a) * 30, S / 2 + Math.sin(a) * 30, 14, 7, a, 0, 7); x.fill(); }
  for (const [cx, cy, a] of [[84, 84, 0], [S - 84, 84, Math.PI / 2], [S - 84, S - 84, Math.PI], [84, S - 84, -Math.PI / 2]]) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 60, a, a + Math.PI / 2); x.closePath(); x.fill(); x.fillStyle = field; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 40, a, a + Math.PI / 2); x.closePath(); x.fill(); x.fillStyle = gold; }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return VL_RUGM[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); };
VL3.rug = (o, x, z, w, d, ci, y = 0.075) => { const [f, b] = VL_RUGC[ci % VL_RUGC.length], m = mk(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), VL3.rugMat(f, b), false); m.receiveShadow = true; o.add(m); };
/* mapa das casas nobres com alfinetes e fios vermelhos (escritório da Dama Ysolde) */
let VL_MAP = null; VL3.mapMat = () => { if (VL_MAP) return VL_MAP; const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#c8b080'; x.fillRect(0, 0, 512, 384); x.strokeStyle = '#5a3a1a'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 376);
  const C = [['#6a1230', 120, 120], ['#2a4a8a', 260, 90], ['#2a6a3a', 400, 130], ['#8a6a1a', 150, 260], ['#4a2a6a', 300, 250], ['#8a2a1a', 420, 290]]; C.forEach(([c0, cx, cy]) => { x.fillStyle = c0; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(cx, cy, 70, 50, cx * 0.01, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = '#c82020'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); });
  x.strokeStyle = '#c82020'; x.lineWidth = 2; x.beginPath(); C.forEach(([, cx, cy], i) => i ? x.lineTo(cx, cy) : x.moveTo(cx, cy)); x.lineTo(C[0][1], C[0][2]); x.moveTo(C[1][1], C[1][2]); x.lineTo(C[4][1], C[4][2]); x.stroke();
  x.fillStyle = '#3a2a1a'; x.font = 'bold 26px Georgia'; x.fillText('AS CASAS DE NAE', 150, 40); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return VL_MAP = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
VL3.smoke = (o, x, y, z, n = 3) => { for (let q = 0; q < n; q++) { const p = mk(new THREE.PlaneGeometry(0.3, 0.8), smat(null, '#e8e0f0', { transparent: true, opacity: 0.07, side: THREE.DoubleSide }), false); p.material.depthWrite = false; p.position.set(x + q * 0.05, y + 0.4 + q * 0.35, z); p.rotation.y = q; o.add(p); } };

// ---------- móveis ----------
const VFURN = {
  /* reservado: sofá de veludo em U com base entalhada, mesa redonda com chá, tapete, lanterna da própria cor e cortina de contas nas pontas */
  vbooth(g, f, C) { const c = VL_BC[(f.c | 0) % 6], cv = VL3.vel(VL_BCV[(f.c | 0) % 6]), wd = VL3.wood(), red = VL3.red(), brass = VL3.brass(), blk = VL3.blk();
    VL3.rug(g, 0, 0, 1.95, 1.95, f.c | 0);
    g.add(wbox(1.8, 0.16, 0.32, 0, 0.08, -0.62, wd, 1)); g.add(wbox(1.72, 0.07, 0.3, 0, 0.2, -0.62, cv, 1)); g.add(wbox(1.8, 0.38, 0.09, 0, 0.38, -0.78, cv, 1)); g.add(wbox(1.86, 0.045, 0.12, 0, 0.59, -0.78, wd));
    for (const s of [-1, 1]) { g.add(wbox(0.32, 0.16, 1.0, s * 0.74, 0.08, 0.06, wd, 1)); g.add(wbox(0.3, 0.07, 0.98, s * 0.74, 0.2, 0.06, cv, 1)); g.add(wbox(0.09, 0.32, 1.06, s * 0.88, 0.35, 0.03, cv, 1)); g.add(wbox(0.11, 0.045, 1.1, s * 0.88, 0.52, 0.03, wd)); g.add(wbox(0.13, 0.13, 0.13, s * 0.88, 0.065, 0.6, red));
      for (let q = 0; q < 5; q++) g.add(wbox(0.008, 1.0, 0.008, s * (0.86 - q * 0.035), 1.05, 0.66, smat(null, q % 2 ? '#d4a94a' : c, { metal: 0.6, rough: 0.3 }))); }
    g.add(mk(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 20).translate(0, 0.38, 0.0), blk)); g.add(mk(new THREE.CylinderGeometry(0.05, 0.11, 0.36, 8).translate(0, 0.18, 0.0), wd));
    g.add(mk(new THREE.SphereGeometry(0.04, 10, 8).translate(0.17, 0.432, -0.17), VL3.ceram('#e8e0d0'))); for (const [dx, dz] of [[0.06, -0.24], [0.23, -0.06], [-0.04, -0.25]]) g.add(mk(new THREE.CylinderGeometry(0.018, 0.013, 0.03, 8).translate(dx, 0.413, dz), VL3.ceram('#e8e0d0')));   /* lista 8: bule e xícaras na borda do fundo, o centro fica livre para as bandejas */
    g.add(mk(new THREE.CylinderGeometry(0.03, 0.034, 0.17, 8).translate(-0.17, 0.48, -0.17), smat(null, '#7a1a2a', { transparent: true, opacity: 0.85, rough: 0.1 })));
    g.add(wbox(1.86, 0.04, 0.04, 0, 1.55, 0.66, brass)); g.add(wbox(0.01, 2.3 - 1.62, 0.01, 0, (2.3 + 1.62) / 2, 0, smat(null, '#2a1a10'))); VL3.lantern(g, 0, 1.45, 0, c, 0.62); VL3.light(g, c, 1.4, 2.4, 0, 1.1, 0.1); },
  /* balcão: prateleiras com espelho entalhado, garrafas, potes de vinho de arroz lacrados, passagem para o barman e balcão de madeira entalhada com tampo de latão e gramofone */
  vbar(g, f, C) { const L = Math.max(f.w, f.h), wd = VL3.wood(), red = VL3.red(), brass = VL3.brass(), ranma = smat('ranma', '#ffffff', { bump: 0.6 });
    g.add(wbox(L - 0.1, 0.92, 0.3, 0, 0.46, -0.82, wd, 1)); g.add(wbox(L, 0.03, 0.34, 0, 0.93, -0.82, brass)); g.add(wbox(L - 0.7, 0.72, 0.03, 0, 1.34, -0.95, smat(null, '#b8b0a4', { metal: 1, rough: 0.12 }), 1));
    g.add(wbox(L - 0.6, 0.06, 0.06, 0, 1.72, -0.94, red)); g.add(wbox(L - 0.6, 0.06, 0.06, 0, 0.97, -0.94, red)); for (const s of [-1, 1]) g.add(wbox(0.07, 0.8, 0.06, s * (L - 0.66) / 2, 1.34, -0.94, red));
    for (let q = 0; q < 2; q++) g.add(wbox(L - 0.7, 0.025, 0.13, 0, 1.13 + q * 0.33, -0.9, wd));
    for (let q = 0; q < 18; q++) g.add(mk(new THREE.CylinderGeometry(0.019, 0.023, 0.11, 8).translate(-(L - 0.9) / 2 + (q % 9) * ((L - 0.9) / 8), 1.2 + (q >= 9 ? 0.33 : 0), -0.9), smat(null, ['#c8a040', '#3a8a5a', '#8a2a1a', '#e8d8b0'][q % 4], { transparent: true, opacity: 0.85, rough: 0.1 })));
    for (let q = 0; q < 4; q++) { const jx = -L / 2 + 0.5 + q * (L - 1) / 3; g.add(mk(new THREE.SphereGeometry(0.13, 12, 10).scale(1, 1.15, 1).translate(jx, 0.15, -0.5), VL3.ceram('#6a3a1c'))); g.add(wbox(0.12, 0.05, 0.12, jx, 0.31, -0.5, smat('cloth', '#b8261c'))); }
    g.add(wbox(L, 0.5, 0.2, 0, 0.25, 0.42, wd, 1)); g.add(wbox(L + 0.08, 0.036, 0.3, 0, 0.52, 0.4, brass)); for (let q = 0; q < 7; q++) g.add(wbox(0.3, 0.3, 0.012, -L / 2 + 0.3 + q * (L - 0.6) / 6, 0.26, 0.525, ranma));
    { const gp = grp(); gp.add(wbox(0.24, 0.1, 0.24, 0, 0.05, 0, smat('wood', '#5a2a14', { rough: 0.3 }))); gp.add(mk(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18).translate(0, 0.105, 0), VL3.blk())); gp.add(wbox(0.02, 0.17, 0.02, 0.08, 0.18, 0.08, brass)); const h = mk(new THREE.CylinderGeometry(0.15, 0.01, 0.32, 18, 1, true), brass); h.material.side = THREE.DoubleSide; h.rotation.z = -1.0; h.position.set(0, 0.35, 0.08); gp.add(h); gp.position.set(L / 2 - 0.25, 0.54, 0.4); gp.rotation.y = -0.4; g.add(gp); }
    for (const s of [-0.28, 0.22]) VL3.lantern(g, s * L, 1.62, 0.0, '#ffb040', 0.6); VL3.light(g, '#ffa040', 1.8, 3.2, 0, 1.3, 0.2); },
  vstool(g) { g.add(mk(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 12).translate(0, 0.33, 0), VL3.vel('#6a0a1a'))); g.add(mk(new THREE.CylinderGeometry(0.02, 0.03, 0.31, 6).translate(0, 0.155, 0), VL3.brass())); g.add(mk(new THREE.TorusGeometry(0.08, 0.008, 4, 12).rotateX(Math.PI / 2).translate(0, 0.1, 0), VL3.brass())); },
  /* estrado da banda atrás do palco, com cortinas de veludo no fundo e os instrumentos: erhu, pipa e tambor */
  vband(g, f, C) { const L = Math.max(f.w, f.h), blk = VL3.blk(), brass = VL3.brass(), red = VL3.red(), vel = VL3.vel('#6a0a1a'), wd = VL3.wood();
    g.add(wbox(L - 0.4, 0.14, 1.75, 0, 0.07, 0.05, blk, 1)); for (const s2 of [-1, 1]) g.add(wbox(L - 0.36, 0.03, 0.04, 0, 0.15, 0.05 + s2 * 0.88, brass)); for (const s2 of [-1, 1]) g.add(wbox(0.04, 0.03, 1.79, s2 * (L - 0.4) / 2, 0.15, 0.05, brass));
    for (let q = 0; q < 14; q++) g.add(mk(new THREE.CylinderGeometry(0.07, 0.09, 2.15, 8).translate(-L / 2 + 0.3 + q * (L - 0.6) / 13, 1.13, -0.86), vel)); g.add(wbox(L - 0.2, 0.18, 0.14, 0, 2.18, -0.86, red)); g.add(wbox(L - 0.2, 0.03, 0.15, 0, 2.08, -0.86, brass));
    const by = 0.15; g.add(mk(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 10).rotateX(Math.PI / 2).translate(-1.0, by + 0.28, 0.32), wd)); g.add(wbox(0.012, 0.42, 0.012, -1.0, by + 0.48, 0.32, wd));
    g.add(mk(new THREE.SphereGeometry(0.12, 12, 10).scale(0.8, 1.15, 0.3).translate(0.08, by + 0.44, 0.22), smat('wood', '#9a6a30', { rough: 0.35 }))); g.add(wbox(0.03, 0.2, 0.02, 0.08, by + 0.64, 0.22, wd));
    g.add(mk(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 18).rotateX(Math.PI / 2.6).translate(1.15, by + 0.46, 0.1), red)); g.add(mk(new THREE.CylinderGeometry(0.21, 0.21, 0.27, 18).rotateX(Math.PI / 2.6).translate(1.15, by + 0.46, 0.1), smat('cloth', '#e8d8b0', { bump: 0.2 }))); for (const s of [-1, 1]) g.add(wbox(0.03, 0.34, 0.03, 1.15 + s * 0.17, by + 0.17, 0.1, wd));
    for (const s of [-1, 0, 1]) g.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 10).translate(s * 1.05, by + 0.09, 0.62), VL3.vel('#3a0a10')));
    VL3.light(g, '#ffa050', 1.2, 3, 0, 1.3, 0.3); },
  /* palco redondo de laca preta e vermelha com aro de latão, lamparinas a óleo, a barra de latão e o facho de luz */
  vstage(g, f, C) { const r = 1.15, blk = VL3.blk(), red = VL3.red(), brass = VL3.brass();
    g.add(mk(new THREE.CylinderGeometry(r, r + 0.04, 0.24, 36).translate(0, 0.12, 0), blk)); g.add(mk(new THREE.CylinderGeometry(r + 0.045, r + 0.045, 0.06, 36, 1, true).translate(0, 0.13, 0), red)); g.add(mk(new THREE.TorusGeometry(r, 0.025, 6, 40).rotateX(Math.PI / 2).translate(0, 0.245, 0), brass));
    g.add(mk(new THREE.CylinderGeometry(0.5, 0.55, 0.12, 24, 1, false, -Math.PI / 2, Math.PI).translate(0, 0.06, r), blk));
    for (let q = 0; q < 14; q++) { const a = q / 14 * Math.PI * 2, lx = Math.cos(a) * (r - 0.08), lz = Math.sin(a) * (r - 0.08); g.add(mk(new THREE.CylinderGeometry(0.035, 0.025, 0.04, 8).translate(lx, 0.27, lz), brass)); g.add(mk(new THREE.ConeGeometry(0.016, 0.05, 6).translate(lx, 0.31, lz), VL3.glow('#ffb040', 1.4), false)); }
    g.add(mk(new THREE.CylinderGeometry(0.022, 0.022, 2.05, 10).translate(0, 0.24 + 1.025, 0), brass)); g.add(mk(new THREE.SphereGeometry(0.05, 10, 8).translate(0, 2.3, 0), brass));
    const cone = mk(new THREE.CylinderGeometry(0.2, r, 2.0, 24, 1, true).translate(0, 1.3, 0), smat(null, '#ff3aa0', { emissive: '#ff3aa0', ei: 0.9, transparent: true, opacity: 0.08, side: THREE.DoubleSide }), false); cone.material.depthWrite = false; g.add(cone);
    VL3.light(g, '#ff2a90', 3.2, 4.5, 0, 2.0, 0.3); },
  vrunner(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(0.95, 0.02, L - 0.1, 0, 0.075, 0, smat('cloth', '#7a1418', { bump: 0.4 }), 1)); g.add(wbox(1.0, 0.022, 0.04, 0, 0.076, -L / 2 + 0.07, VL3.brass())); g.add(wbox(0.06, 0.021, L - 0.1, 0.42, 0.077, 0, VL3.gold())); g.add(wbox(0.06, 0.021, L - 0.1, -0.42, 0.077, 0, VL3.gold())); },
  /* coluna laqueada com base de pedra, anéis de latão e mísula no alto */
  vcol(g) { const red = VL3.red(), brass = VL3.brass(); g.add(mk(new THREE.CylinderGeometry(0.12, 0.13, 2.3, 14).translate(0, 1.15, 0), red)); g.add(mk(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14).translate(0, 0.06, 0), smat('rock', '#5a5248')));
    for (const y of [0.5, 1.9]) g.add(mk(new THREE.CylinderGeometry(0.135, 0.135, 0.04, 14).translate(0, y, 0), brass)); g.add(wbox(0.34, 0.08, 0.34, 0, 2.22, 0, red)); g.add(wbox(0.24, 0.06, 0.24, 0, 2.15, 0, brass)); },
  /* elevador na parede leste: poço com grade de latão, gaiola com porta sanfonada e mostrador do andar */
  vlift(g, f) { const brass = VL3.brass(), blk = VL3.blk(), x0 = -0.6, x1 = 0.6, z0 = -0.7, z1 = 0.7;
    for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) g.add(wbox(0.08, 2.3, 0.08, px, 1.15, pz, blk));
    for (let q = 1; q < 9; q++) { const zz = z0 + q * (z1 - z0) / 9; if (q > 2 && q < 7) continue; g.add(wbox(0.015, 1.2, 0.015, x0, 0.6, zz, brass)); } for (let q = 1; q < 8; q++) g.add(wbox(0.015, 1.2, 0.015, x0 + q * (x1 - x0) / 8, 0.6, z1, brass));
    for (let q = 1; q < 8; q++) g.add(wbox(0.012, 1.0, 0.012, x0 + q * (x1 - x0) / 8, 1.8, z1, brass)); g.add(wbox(x1 - x0, 0.05, 0.05, 0, 1.25, z1, brass)); g.add(wbox(0.05, 0.05, z1 - z0, x0, 1.25, 0, brass));
    g.add(mk(new THREE.CircleGeometry(0.13, 16, 0, Math.PI).rotateY(-Math.PI / 2).translate(x0 - 0.05, 1.42, 0), brass)); g.add(wbox(0.02, 0.1, 0.012, x0 - 0.06, 1.45, 0.03, blk));
    const cg = grp(); cg.add(wbox(1.0, 0.05, 1.2, 0, 0.05, 0, smat('oldplank', '#5a3820', { bump: 0.7 }), 1)); cg.add(wbox(1.0, 0.05, 1.2, 0, 1.2, 0, brass)); cg.add(mk(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.4, 0.6, 1.6).translate(0, 1.22, 0), brass));
    for (let q = 0; q < 7; q++) { cg.add(wbox(0.014, 1.12, 0.014, 0.5, 0.62, -0.55 + q * 0.18, brass)); cg.add(wbox(0.014, 1.12, 0.014, -0.45 + q * 0.15, 0.62, 0.6, brass)); }
    for (let q = 0; q < 5; q++) for (const s of [-1, 1]) { const b = wbox(0.012, 1.1, 0.012, 0, 0, 0, brass); b.position.set(-0.5, 0.62, -0.4 + q * 0.2); b.rotation.x = s * 0.35; cg.add(b); }
    cg.add(mk(new THREE.TorusGeometry(0.1, 0.015, 6, 16).translate(0.35, 0.65, -0.4), brass)); g.add(cg); VL3.lantern(g, 0, 1.0, 0, '#ffd060', 0.45); VL3.light(g, '#ffd070', 0.9, 2.2, -0.9, 1.4, 0); },
  vrug(g, f) { VL3.rug(g, 0, 0, f.w - 0.1, f.h - 0.1, f.c | 0); },
  varm(g) { const wd = VL3.wood(), v = VL3.vel('#5a0a14'); g.add(wbox(0.5, 0.2, 0.45, 0, 0.1, 0, wd, 1)); g.add(wbox(0.46, 0.06, 0.42, 0, 0.23, 0.01, v, 1)); g.add(wbox(0.5, 0.36, 0.08, 0, 0.42, -0.2, v, 1)); for (const s of [-1, 1]) g.add(wbox(0.06, 0.16, 0.42, s * 0.23, 0.34, 0, wd)); },
  vplant(g) { g.add(mk(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12).translate(0, 0.14, 0), VL3.ceram('#2a5a4a'))); for (let q = 0; q < 6; q++) g.add(wbox(0.025, 0.9 + q * 0.08, 0.025, -0.05 + (q % 3) * 0.05, 0.6 + q * 0.04, -0.03 + (q >> 1) * 0.03, smat('wood', '#4a7a2a')));
    for (let q = 0; q < 9; q++) { const a = q * 0.8, l = mk(new THREE.SphereGeometry(0.09, 8, 6).scale(1, 0.3, 2.2), smat('cloth', '#3a6a2a')); l.position.set(Math.cos(a) * 0.12, 0.7 + (q % 4) * 0.18, Math.sin(a) * 0.12); l.rotation.y = a; l.rotation.x = 0.5; g.add(l); } },
  /* incensário de bronze de três pés, com brasa e fumaça */
  vding(g) { const b = smat(null, '#5a4a2a', { metal: 0.7, rough: 0.5 }); g.add(mk(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(0, 0.34, 0), b)); for (let q = 0; q < 3; q++) { const a = q * 2.1; g.add(wbox(0.03, 0.2, 0.03, Math.cos(a) * 0.1, 0.12, Math.sin(a) * 0.1, b)); }
    for (const s of [-1, 1]) g.add(mk(new THREE.TorusGeometry(0.05, 0.012, 6, 12).translate(s * 0.16, 0.38, 0), b)); g.add(mk(new THREE.CircleGeometry(0.15, 14).rotateX(-Math.PI / 2).translate(0, 0.345, 0), VL3.glow('#ff6a1a', 0.7), false)); VL3.smoke(g, 0, 0.4, 0); },
  vvase(g) { const c = '#1a3a6a'; g.add(mk(new THREE.SphereGeometry(0.2, 14, 10).scale(1, 1.5, 1).translate(0, 0.3, 0), VL3.ceram(c))); g.add(mk(new THREE.CylinderGeometry(0.08, 0.12, 0.16, 12).translate(0, 0.64, 0), VL3.ceram(c))); g.add(mk(new THREE.TorusGeometry(0.15, 0.015, 6, 16).rotateX(Math.PI / 2).translate(0, 0.35, 0), VL3.ceram('#e8e0d0'))); },
  /* ---- porão ---- */
  vfiles(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.1, 1.2, 0.36, 0, 0.6, -0.3, smat('drawers', '#ffffff', { bump: 0.5 }), 1)); g.add(wbox(L - 0.06, 0.04, 0.4, 0, 1.22, -0.3, VL3.brass()));
    if (f.v === 1) { const m = mk(new THREE.PlaneGeometry(1.6, 1.1), VL3.mapMat()); m.position.set(0, 1.85, -0.46); g.add(m); g.add(wbox(1.7, 1.2, 0.03, 0, 1.85, -0.48, VL3.wood())); } },
  vsafe(g) { const iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); g.add(wbox(0.62, 0.78, 0.56, 0, 0.39, -0.1, iron, 1)); g.add(mk(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16).rotateX(Math.PI / 2).translate(0, 0.46, 0.19), VL3.brass())); g.add(wbox(0.04, 0.12, 0.02, -0.17, 0.26, 0.19, VL3.brass())); },
  vdesk(g, f) { const L = Math.max(f.w, f.h), wd = VL3.wood(), brass = VL3.brass(); g.add(wbox(L - 0.1, 0.42, 0.85, 0, 0.21, 0, wd, 1)); g.add(wbox(L - 0.04, 0.04, 0.9, 0, 0.44, 0, smat('cloth', '#2a4a2a', { bump: 0.2 })));
    for (let q = 0; q < 6; q++) g.add(wbox(0.18, 0.005, 0.24, -0.5 + q * 0.12, 0.465 + q * 0.002, 0.1 + (q % 2) * 0.1, smat(null, '#e8dcc0')));
    g.add(mk(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 8).translate(0.6, 0.54, -0.2), brass)); g.add(mk(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 14, 1, true, 0, Math.PI).rotateX(Math.PI / 2).translate(0.6, 0.64, -0.2), VL3.glow('#3ac860', 0.8), false)); VL3.light(g, '#60e080', 0.7, 2, 0.6, 0.8, -0.1); },
  vchairhi(g) { const wd = VL3.wood(), v = VL3.vel('#6a0a1a'); g.add(wbox(0.6, 0.25, 0.5, 0, 0.12, 0, wd, 1)); g.add(wbox(0.56, 0.06, 0.46, 0, 0.27, 0, v, 1)); g.add(wbox(0.6, 0.85, 0.1, 0, 0.55, -0.25, v, 1)); g.add(wbox(0.66, 0.06, 0.14, 0, 1.0, -0.25, VL3.brass())); },
  vchair(g) { const wd = VL3.wood(), v = VL3.vel('#3a1a2a'); g.add(wbox(0.4, 0.22, 0.4, 0, 0.11, 0, wd, 1)); g.add(wbox(0.38, 0.06, 0.38, 0, 0.24, 0, v, 1)); g.add(wbox(0.38, 0.3, 0.06, 0, 0.42, -0.18, wd, 1)); },
  vincense(g) { g.add(wbox(0.4, 0.38, 0.4, 0, 0.19, 0, VL3.wood(), 1)); g.add(mk(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 10).translate(0, 0.44, 0), smat(null, '#5a4a2a', { metal: 0.7 }))); VL3.smoke(g, 0, 0.5, 0, 2); },
  /* estante que esconde a passagem para a adega, meio aberta (encostada na borda do lado da parede) */
  vbookdoor(g) { const sh = grp(), wd = VL3.wood(); sh.add(wbox(0.12, 1.3, 1.0, 0, 0.65, 0, wd, 1)); for (let q = 0; q < 4; q++) { sh.add(wbox(0.3, 0.03, 0.95, 0.12, 0.2 + q * 0.33, 0, wd)); for (let k = 0; k < 7; k++) sh.add(wbox(0.18, 0.24, 0.07, 0.12, 0.33 + q * 0.33, -0.4 + k * 0.13, smat('cloth', ['#6a1418', '#2a3a5a', '#3a5a2a', '#6a4a1a'][(q + k) % 4]))); }
    sh.position.set(0.1, 0, -0.42); sh.rotation.y = 0.9; g.add(sh); },
  vjar(g) { g.add(mk(new THREE.SphereGeometry(0.28, 14, 10).scale(1, 1.25, 1).translate(0, 0.38, -0.05), VL3.ceram('#6a3a1c'))); g.add(mk(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12).translate(0, 0.74, -0.05), VL3.ceram('#5a3418'))); g.add(wbox(0.24, 0.05, 0.24, 0, 0.8, -0.05, smat('cloth', '#b8261c'))); },
  vjars(g) { for (const [x, z, s] of [[-0.2, -0.15, 1], [0.18, -0.1, 0.85], [0, 0.2, 0.9]]) g.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.2, 1).translate(x, 0.2 * s, z), VL3.ceram('#7a4a24'))); },
  vbarrels(g, f) { const L = Math.max(f.w, f.h), iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }), wd = VL3.wood(); g.add(wbox(L - 0.1, 1.2, 0.1, 0, 0.6, -0.42, wd));
    for (let r = 0; r < 2; r++) for (let q = 0; q < L; q++) { const bx = -L / 2 + 0.5 + q, by = 0.28 + r * 0.55; g.add(mk(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 14).rotateX(Math.PI / 2).translate(bx, by, -0.08), smat('wood', '#6a4422', { bump: 0.7 }))); for (const s of [-0.2, 0.2]) g.add(mk(new THREE.TorusGeometry(0.265, 0.02, 6, 16).translate(bx, by, -0.08 + s), iron)); } },
  vtable(g, f) { const wd = VL3.wood(); if (f.w > 1 || f.h > 1) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.3, 0.05, 0.8, 0, 0.42, 0, wd, 1)); for (const [x, z] of [[-L / 2 + 0.3, -0.3], [L / 2 - 0.3, -0.3], [-L / 2 + 0.3, 0.3], [L / 2 - 0.3, 0.3]]) g.add(wbox(0.06, 0.4, 0.06, x, 0.2, z, wd));
      for (let q = 0; q < 3; q++) g.add(wbox(0.05, 0.05, 0.05, -0.1 + q * 0.09, 0.47, (q % 2) * 0.08, smat(null, '#e8e0d0'))); for (let q = 0; q < 6; q++) g.add(mk(new THREE.CylinderGeometry(0.04, 0.04, 0.015, 10).translate(0.3, 0.452 + q * 0.016, 0.15), smat(null, '#d4a94a', { metal: 0.8 }))); VL3.lantern(g, 0, 1.35, 0, '#ff8a2a', 0.6); VL3.light(g, '#ff8030', 1.1, 3.2, 0, 1.1, 0); return; }
    g.add(mk(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16).translate(0, 0.42, 0), wd)); g.add(mk(new THREE.CylinderGeometry(0.06, 0.12, 0.4, 8).translate(0, 0.2, 0), wd)); for (let q = 0; q < 3; q++) g.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8).translate(-0.13 + q * 0.13, 0.48, -0.05), smat(null, '#8a2a1a', { transparent: true, opacity: 0.8 })));
    VL3.lantern(g, 0.4, 1.35, 0.2, '#ffb040', 0.6); VL3.light(g, '#ffa040', 1.3, 4, 0.4, 1.1, 0.2); },
  /* porta pesada de madeira com ferragens, na borda do lado da parede */
  vdoor(g) { const wd = smat('wood', '#4a2a16', { bump: 0.8 }), iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); g.add(wbox(0.9, 1.45, 0.08, 0, 0.73, -0.46, wd, 1)); for (const y of [0.3, 0.75, 1.2]) g.add(wbox(0.92, 0.06, 0.09, 0, y, -0.45, iron)); g.add(mk(new THREE.TorusGeometry(0.06, 0.015, 6, 12).translate(0.3, 0.75, -0.41), iron));
    for (const s of [-1, 1]) g.add(wbox(0.08, 1.55, 0.14, s * 0.49, 0.78, -0.46, VL3.wood())); g.add(wbox(1.06, 0.1, 0.14, 0, 1.52, -0.46, VL3.wood())); g.add(wbox(0.16, 0.12, 0.02, 0, 1.18, -0.41, iron)); },
  vstraw(g, f) { g.add(wbox(f.w - 0.2, 0.05, f.h - 0.3, 0, 0.09, 0, smat('thatch', '#c8a860', { bump: 0.8 }), 0.8)); const iron = smat(null, '#2a2a2c', { metal: 0.8, rough: 0.5 }); for (let q = 0; q < 7; q++) g.add(mk(new THREE.TorusGeometry(0.04, 0.012, 5, 8).rotateY(q % 2 ? Math.PI / 2 : 0).translate(f.w / 2 - 0.12, 0.95 - q * 0.08, 0.3), iron)); VL3.light(g, '#8aa0ff', 0.8, 3.5, 0, 1.2, -0.4); },
};
if (typeof furnX === 'function') { Nae.gancho('furnX', 'veludo.furnX-veludo2', function (next, g, f, C) { const B = VFURN[f.t]; if (!B) return next(g, f, C); const sub = grp(); B(sub, f, C); sub.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][f.v | 0]; g.add(sub); }, 7500); }

// ---------- paredes, piso de pedra no vão, céu de lanternas e luzes de cada ambiente ----------
function velvetInterior(o, b, fl, P) { const { w, h, hw, t } = P;
  if (fl === 0) { const wood = VL3.wood(), brass = VL3.brass(), red = VL3.red(), silk = VL3.silk(), ranma = smat('ranma', '#ffffff', { bump: 0.6 });
    const band = (len, put) => { put(len / 2, 0.25, 0.5, wood, 0.05); put(len / 2, 0.52, 0.04, brass, 0.06); put(len / 2, (0.56 + hw - 0.28) / 2, hw - 0.28 - 0.56, silk, 0.03); put(len / 2, hw - 0.14, 0.26, ranma, 0.05); };
    band(w, (c, y, hh, m, d) => o.add(wbox(w, hh, d, c, y, t + d / 2, m, 0.45))); band(h, (c, y, hh, m, d) => o.add(wbox(d, hh, h, t + d / 2, y, c, m, 0.45)));
    for (let q = 0; q <= 5; q++) o.add(wbox(0.16, hw, 0.1, Math.min(Math.max(q * w / 5, 0.25), w - 0.1), hw / 2, t + 0.05, red, 0.6)); for (let q = 1; q <= 4; q++) o.add(wbox(0.1, hw, 0.16, t + 0.05, hw / 2, Math.min(q * h / 4, h - 0.1), red, 0.6));
    o.add(wbox(7.4, 0.012, 8.2, 6.5, 0.066, 7.0, smat('stoneblock', '#7a6a58', { bump: 0.6, rough: 0.8 }), 0.7));   /* lajes de pedra no vão */
    const cols = ['#ff2a1a', '#ff2a1a', '#ffb020', '#3ad8a0', '#ff3a8a', '#9a5aff'];   /* lanternas penduradas no vão, cada uma de uma cor */
    for (let q = 0; q < 9; q++) { const x = 3.4 + (q * 1.93) % 6.2, z = 6.3 + (q * 1.17) % 2.6, len = 0.25 + (q * 0.37) % 0.55; o.add(wbox(0.01, len, 0.01, x, hw - len / 2, z, smat(null, '#2a1a10'))); VL3.lantern(o, x, hw - len - 0.22, z, cols[q % 6], 1.0); }
    for (const [x, z] of [[2.95, 6.5], [10.05, 6.5]]) { o.add(wbox(0.01, hw - 1.62, 0.01, x, (hw + 1.62) / 2, z, brass)); const bm = brass; for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2; o.add(wbox(0.008, 0.3, 0.008, x + Math.cos(a) * 0.11, 1.32 + 0.15, z + Math.sin(a) * 0.11, bm)); } o.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14).translate(x, 1.32, z), bm)); o.add(mk(new THREE.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 1.62, z), bm)); o.add(mk(new THREE.SphereGeometry(0.035, 8, 6).translate(x, 1.44, z), smat(null, '#e8c020'))); }   /* gaiolas de passarinho */
    for (let q = 0; q < 3; q++) { const p = mk(new THREE.PlaneGeometry(3.2, 1.2), smat(null, '#ffd8e8', { transparent: true, opacity: 0.04, side: THREE.DoubleSide }), false); p.material.depthWrite = false; p.position.set(6.1 + q * 0.4, 0.9 + q * 0.45, 6.4 + q * 0.3); p.rotation.y = 0.6 + q * 0.5; o.add(p); }   /* fumaça de incenso */
    VL3.lantern(o, 5.3, 1.35, 10.5, '#ff3a3a', 0.7); VL3.lantern(o, 7.7, 1.35, 10.5, '#ff3a3a', 0.7);
    VL3.light(o, '#ff2a1a', 1.6, 6, 6.5, 1.4, 7.6); VL3.light(o, '#ff3a2a', 1.0, 4, 3.5, 1.3, 3.6); return; }
  if (fl === -1) { const wd = VL3.wood(), brick = smat('brick', '#6a4a3a', { bump: 0.8 }), HH = 0.95;   /* paredes internas cortadas a meia altura, para ver dentro */
    for (const [u0, v0, u1, v1] of VL_CELLAR_WALLS) { const ww = Math.max(0.16, u1 - u0), dd = Math.max(0.16, v1 - v0); o.add(wbox(ww, HH, dd, (u0 + u1) / 2, HH / 2, (v0 + v1) / 2, brick, 0.6)); o.add(wbox(ww + 0.04, 0.06, dd + 0.04, (u0 + u1) / 2, HH + 0.03, (v0 + v1) / 2, wd)); } for (let x = 2.2; x < w; x += 2.2) o.add(wbox(0.18, hw, 0.18, x, hw / 2, t + 0.1, wd)); for (let z = 2.2; z < h; z += 2.2) o.add(wbox(0.18, hw, 0.18, t + 0.1, hw / 2, z, wd));
    VL3.lantern(o, 1.6, 1.3, 4.6, '#ff3a3a', 0.6); VL3.light(o, '#ff4a3a', 1.2, 3.5, 3.0, 1.1, 3.4); VL3.lantern(o, 1.6, 1.3, 8.5, '#ff8a2a', 0.55); VL3.light(o, '#ff8030', 0.9, 3, 1.4, 1.0, 9.2);
    o.add(mk(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8).translate(8.45, 1.2, 9.6), wd)); o.add(mk(new THREE.ConeGeometry(0.07, 0.18, 8).translate(8.45, 1.42, 9.6), VL3.glow('#ffb040', 1.2), false)); VL3.light(o, '#ffa040', 0.7, 2, 8.3, 1.3, 9.6); }
}

// ---------- fachada: 4 andares laqueados, beirais curvos de telha verde, varandas de treliça, lanternas, letreiro vertical, portão com leões e a varanda da suíte ----------
VL3.eave = (o, x0, z0, w, d, y, over, rise, m, tipM) => { const r = Math.SQRT2 / 2, g = new THREE.CylinderGeometry(1, 1.45, 1, 4, 1, true).rotateY(Math.PI / 4), e = mk(g, m); e.scale.set((w + over) / (2 * r) / 1.45, rise, (d + over) / (2 * r) / 1.45); e.position.set(x0 + w / 2, y + rise / 2, z0 + d / 2); e.material.side = THREE.DoubleSide; o.add(e);
  for (const [cx, cz] of [[x0 - over / 2, z0 - over / 2], [x0 + w + over / 2, z0 - over / 2], [x0 - over / 2, z0 + d + over / 2], [x0 + w + over / 2, z0 + d + over / 2]]) { const tp = mk(new THREE.ConeGeometry(0.12, 0.6, 6), tipM); tp.position.set(cx, y + 0.18, cz); tp.rotation.z = (cx > x0 + w / 2 ? -1 : 1) * 0.9; tp.rotation.x = (cz > z0 + d / 2 ? 1 : -1) * 0.9; o.add(tp); } };
VL3.vsign = (txt, night) => { const c = document.createElement('canvas'); c.width = 160; c.height = 1280; const x = c.getContext('2d'); x.fillStyle = '#5a0a0e'; x.fillRect(0, 0, 160, 1280); x.strokeStyle = '#d4a94a'; x.lineWidth = 10; x.strokeRect(8, 8, 144, 1264); x.font = 'bold 92px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffd27a'; x.shadowBlur = 22; x.fillStyle = '#ffd98a';
  const L = txt.split(''); L.forEach((ch, i) => x.fillText(ch, 80, 70 + i * (1140 / (L.length - 1 || 1)))); const t = new THREE.CanvasTexture(c); return mk(new THREE.PlaneGeometry(0.75, 6.0), new THREE.MeshStandardMaterial({ map: t, emissive: new THREE.Color('#ffc870'), emissiveMap: t, emissiveIntensity: night ? 1.8 : 0.5, roughness: 0.6, side: THREE.DoubleSide })); };
VL3.lion = (o, x, z) => { const st = smat('rock', '#9a9488', { bump: 1 }), g = grp(); g.add(wbox(0.7, 0.5, 0.7, 0, 0.25, 0, st, 1)); g.add(wbox(0.42, 0.42, 0.6, 0, 0.71, 0, st, 1)); g.add(mk(new THREE.SphereGeometry(0.26, 12, 10).translate(0, 1.12, 0.12), st)); g.add(mk(new THREE.TorusGeometry(0.24, 0.09, 8, 14).translate(0, 1.1, 0.06), st)); g.add(mk(new THREE.SphereGeometry(0.11, 10, 8).translate(0.12, 0.98, 0.3), st)); g.position.set(x, 0, z); o.add(g); };
VL3.flantern = (o, x, y, z, c, night, s) => { const gm = smat(null, c, { emissive: c, ei: night ? 2.2 : 0.6, transparent: true, opacity: 0.94, rough: 0.5 }); o.add(mk(new THREE.SphereGeometry(0.16 * s, 12, 10).scale(1, 1.25, 1).translate(x, y, z), gm)); o.add(mk(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.04, 10).translate(x, y + 0.21 * s, z), VL3.gold())); o.add(mk(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.04, 10).translate(x, y - 0.21 * s, z), VL3.gold())); o.add(wbox(0.012, 0.18 * s, 0.012, x, y - 0.33 * s, z, smat(null, '#c82a1a'))); };
function mVelvetCN(b, night) { const w = b.w, h = b.h, o = grp(), dX = doorCol(b) + 0.5, FH = 2.05, red = smat('wood', '#7a1814', { bump: 0.6, rough: 0.35 }), blk = smat('wood', '#1a0e0c', { bump: 0.5, rough: 0.3 }), gold = VL3.gold(), tile = VL3.tile(), lat = NB.glow(night, '#7a3a1a', '#ffb060'), L = VL3.flantern;
  o.add(wbox(w + 0.5, 0.35, h + 0.5, w / 2, 0.17, h / 2, smat('rock', '#5a5450', { bump: 1 }), 1));
  for (let k = 0; k < 4; k++) { const ins = k * 0.3, x0 = ins, z0 = ins, ww = w - 2 * ins, dd = h - 2 * ins, y = 0.35 + k * FH;
    NB.shell({ add: m => { m.position.y += y; o.add(m); } }, ww, dd, FH, k ? red : blk); o.children.slice(-4).forEach(m => { m.position.x += x0; m.position.z += z0; });
    for (let u = 0.6; u < ww; u += 1.3) o.add(wbox(0.16, FH, 0.16, x0 + u, y + FH / 2, z0 + dd + 0.02, blk, 1)); for (let u = 0.6; u < dd; u += 1.3) o.add(wbox(0.16, FH, 0.16, x0 + ww + 0.02, y + FH / 2, z0 + u, blk, 1));
    for (let u = 1.25; u < ww - 0.4; u += 1.3) { if (!k && Math.abs(x0 + u - dX) < 1.4) continue; o.add(mk(new THREE.PlaneGeometry(0.8, 1.0).translate(x0 + u, y + 1.05, z0 + dd + 0.04), lat)); for (let q = -2; q <= 2; q++) { o.add(wbox(0.02, 1.0, 0.02, x0 + u + q * 0.16, y + 1.05, z0 + dd + 0.06, blk)); o.add(wbox(0.8, 0.02, 0.02, x0 + u, y + 1.05 + q * 0.2, z0 + dd + 0.06, blk)); } }
    for (let u = 1.25; u < dd - 0.4; u += 1.3) { o.add(mk(new THREE.PlaneGeometry(0.8, 1.0).rotateY(Math.PI / 2).translate(x0 + ww + 0.04, y + 1.05, z0 + u), lat)); for (let q = -2; q <= 2; q++) { o.add(wbox(0.02, 1.0, 0.02, x0 + ww + 0.06, y + 1.05, z0 + u + q * 0.16, blk)); o.add(wbox(0.02, 0.02, 0.8, x0 + ww + 0.06, y + 1.05 + q * 0.2, z0 + u, blk)); } }
    if (k) { o.add(wbox(ww + 0.9, 0.1, 0.55, x0 + ww / 2, y + 0.05, z0 + dd + 0.3, blk, 1)); o.add(wbox(0.55, 0.1, dd + 0.4, x0 + ww + 0.3, y + 0.05, z0 + dd / 2, blk, 1));
      for (let u = 0; u <= ww + 0.4; u += 0.25) o.add(wbox(0.03, 0.5, 0.03, x0 - 0.2 + u, y + 0.35, z0 + dd + 0.55, red)); o.add(wbox(ww + 0.9, 0.06, 0.06, x0 + ww / 2, y + 0.62, z0 + dd + 0.55, gold, 1));
      for (let u = 0; u <= dd; u += 0.25) o.add(wbox(0.03, 0.5, 0.03, x0 + ww + 0.55, y + 0.35, z0 + u, red)); o.add(wbox(0.06, 0.06, dd + 0.4, x0 + ww + 0.55, y + 0.62, z0 + dd / 2, gold, 1)); }
    VL3.eave(o, x0, z0, ww, dd, y + FH - 0.05, 1.3, 0.45, tile, gold);
    for (let u = 0.7; u < ww + 0.5; u += 1.05) L(o, x0 + u - 0.2, y + FH - 0.35, z0 + dd + 0.75, k % 2 ? '#ff3a2a' : '#ff5a1a', night, 0.8);
    for (let u = 0.7; u < dd + 0.5; u += 1.05) L(o, x0 + ww + 0.75, y + FH - 0.35, z0 + u - 0.2, k === 2 ? '#3ad8a0' : '#ff3a2a', night, 0.8); }
  const yT = 0.35 + 4 * FH, iT = 0.9; NB.hip(o, w - 2 * iT, h - 2 * iT, yT, 1.6, tile, 0.6); o.children[o.children.length - 1].position.x = w / 2; o.children[o.children.length - 1].position.z = h / 2;
  o.add(mk(new THREE.SphereGeometry(0.22, 12, 10).translate(w / 2, yT + 1.75, h / 2), gold)); o.add(mk(new THREE.ConeGeometry(0.1, 0.6, 8).translate(w / 2, yT + 2.1, h / 2), gold));
  { const s = VL3.vsign('CASADEVELUDO', night); s.position.set(w + 0.45, 4.6, h + 0.45); s.rotation.y = Math.PI / 4; o.add(s); o.add(wbox(0.08, 6.3, 0.08, w + 0.05, 4.6, h + 0.05, gold)); }
  const pz = h + 1.1; for (const s of [-1, 1]) o.add(wbox(0.28, 2.6, 0.28, dX + s * 1.05, 1.65, pz, red, 1)); o.add(wbox(2.7, 0.3, 0.4, dX, 2.95, pz, blk, 1)); VL3.eave(o, dX - 1.3, h + 0.3, 2.6, 1.0, 3.05, 0.6, 0.3, tile, gold);
  o.add(wbox(1.5, 2.3, 0.1, dX, 1.5, h + 0.04, smat('wood', '#8a1a14', { rough: 0.3 }), 1)); for (let r = 0; r < 5; r++) for (let q = -2; q <= 2; q++) o.add(mk(new THREE.SphereGeometry(0.025, 6, 5).translate(dX + q * 0.14 + (q > 0 ? 0.08 : q < 0 ? -0.08 : 0), 0.7 + r * 0.38, h + 0.1), gold));
  VL3.lion(o, dX - 1.8, h + 1.2); VL3.lion(o, dX + 1.8, h + 1.2); L(o, dX - 1.05, 2.5, pz + 0.25, '#ff2a1a', night, 1.3); L(o, dX + 1.05, 2.5, pz + 0.25, '#ff2a1a', night, 1.3);
  /* varanda da suíte master no 4º pavimento, por cima do pórtico: piso de tábua sobre mísulas, balaustrada, postes com lanterna, cadeiras, plantas e a porta de treliça acesa */
  { const y = 0.35 + 3 * FH + 0.5, z0 = h - 0.9, z1 = h + 1.6, x0 = dX - 2, x1 = dX + 2, plank = smat('oldplank', '#5a3820', { bump: 0.7 });
    o.add(wbox(x1 - x0, 0.14, z1 - z0, dX, y, (z0 + z1) / 2, plank, 1)); o.add(wbox(x1 - x0 + 0.1, 0.1, z1 - z0 + 0.05, dX, y - 0.11, (z0 + z1) / 2, red, 1));
    for (let q = 0; q < 4; q++) { const m = wbox(0.14, 0.14, 1.6, 0, 0, 0, red); m.position.set(x0 + 0.35 + q * 1.1, y - 0.55, h + 0.4); m.rotation.x = 0.55; o.add(m); }
    for (const [a0, b0, a1, b1] of [[x0, z1, x1, z1], [x0, z0 + 0.6, x0, z1], [x1, z0 + 0.6, x1, z1]]) { const len = Math.hypot(a1 - a0, b1 - b0), n = Math.round(len / 0.22); for (let q = 0; q <= n; q++) o.add(wbox(0.035, 0.55, 0.035, a0 + (a1 - a0) * q / n, y + 0.35, b0 + (b1 - b0) * q / n, red)); o.add(wbox(Math.abs(a1 - a0) + 0.07, 0.06, Math.abs(b1 - b0) + 0.07, (a0 + a1) / 2, y + 0.65, (b0 + b1) / 2, gold, 1)); }
    for (const px of [x0, x1]) { o.add(wbox(0.12, 1.4, 0.12, px, y + 0.7, z1, red)); L(o, px, y + 1.55, z1, '#ff2a1a', night, 1.0); }
    for (const s of [-1, 1]) { o.add(wbox(0.5, 0.25, 0.5, dX + s * 0.75, y + 0.2, h + 0.6, VL3.wood(), 1)); o.add(wbox(0.1, 0.4, 0.5, dX + s * 1.0, y + 0.45, h + 0.6, VL3.wood(), 1)); }
    o.add(mk(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16).translate(dX, y + 0.38, h + 0.6), blk)); for (const px of [x0 + 0.4, x1 - 0.4]) { const pg = grp(); VFURN.vplant(pg); pg.position.set(px, y + 0.07, z1 - 0.4); o.add(pg); }
    o.add(mk(new THREE.PlaneGeometry(1.8, 1.4).translate(dX, y + 0.8, z0 + 0.02), lat)); for (let q = -4; q <= 4; q++) o.add(wbox(0.025, 1.4, 0.03, dX + q * 0.2, y + 0.8, z0 + 0.05, blk)); }
  return o; }
if (typeof mNoble === 'function') { Nae.gancho('mNoble', 'veludo.mNoble-veludo2', function (next, b, night) { return b.deco === 'velvet' ? mVelvetCN(b, night) : next(b, night); }, 7500); }
/* à noite, as lanternas da fachada e o letreiro iluminam a rua */
Nae.depois(() => { if (typeof luzMapDraw === 'function') { Nae.gancho('luzMapDraw', 'veludo.luzMapDraw-veludo2', function (next, ctx, vw, vh, day, now) { try { const b = typeof velB === 'function' ? velB('velvet') : null; if (b && day.dark > 0.2 && G.view && Math.abs(G.me.x - b.x) < 40 && Math.abs(G.me.y - b.y) < 40) { const ox = G.view.ox, oy = G.view.oy, dX = b.x + doorCol(b) + 0.5, fy = b.y + b.h, ex = b.x + b.w, L = (x, y, z, rt, c) => { const p = iso(x - 0.5, y - 0.5); G.lights.push({ x: p.sx + ox, y: p.sy + oy - z, rt, c, a: 0.85, flick: 1 }); };
  L(dX, fy + 1.4, 60, 3.5, '255,60,40'); L(ex + 0.6, fy + 0.6, 150, 3.8, '255,200,110'); L(dX, fy + 0.8, 290, 3.0, '255,70,40'); for (let x = b.x + 1; x < ex; x += 2.2) L(x, fy + 0.8, 70, 2.0, '255,70,40'); for (let y = b.y + 1; y < fy; y += 2.2) L(ex + 0.8, y, 70, 2.0, y % 3 ? '255,70,40' : '60,220,160'); } } catch (e) { } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 7500); } });   /* depende de arquivo carregado depois do veludo.js */

// ---------- andares dos quartos (1º e 2º): poço do vão, cama de dossel, biombo, chá, bancos, paredes de seda e cortinas ----------
const VL_FLC = { 1: ['#5a0a14', '#9a5aff', '#c8a040'], 2: ['#14402e', '#3ad8a0', '#c8a040'], 3: ['#5a3a0a', '#ffb020', '#c8a040'] };   /* cor do veludo, da luz e dos véus em cada andar */
let VL_PIT = null; VL3.pitMat = () => { if (VL_PIT) return VL_PIT; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 150); g.addColorStop(0, '#4a0c2a'); g.addColorStop(0.45, '#1e0612'); g.addColorStop(1, '#050203'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = 'rgba(255,90,170,0.22)'; x.beginPath(); x.ellipse(128, 118, 46, 34, 0, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return VL_PIT = new THREE.MeshBasicMaterial({ map: t }); };
VL3.rail = (g, x0, z0, x1, z1) => { const red = VL3.red(), brass = VL3.brass(), len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 0.75)), hz = Math.abs(z1 - z0) > Math.abs(x1 - x0);
  for (let q = 0; q <= n; q++) g.add(wbox(0.06, 0.52, 0.06, x0 + (x1 - x0) * q / n, 0.32, z0 + (z1 - z0) * q / n, red));
  g.add(wbox(hz ? 0.07 : len + 0.06, 0.04, hz ? len + 0.06 : 0.07, (x0 + x1) / 2, 0.6, (z0 + z1) / 2, brass)); g.add(wbox(hz ? 0.03 : len, 0.03, hz ? len : 0.03, (x0 + x1) / 2, 0.14, (z0 + z1) / 2, red));
  for (let q = 0; q < n; q++) for (let r = 0; r < 3; r++) { const t0 = (q + 0.5) / n, l = len / n - 0.1; g.add(wbox(hz ? 0.015 : l * (r === 1 ? 0.4 : 0.9), 0.015, hz ? l * (r === 1 ? 0.4 : 0.9) : 0.015, x0 + (x1 - x0) * t0, 0.24 + r * 0.12, z0 + (z1 - z0) * t0, red)); } };
Object.assign(VFURN, {
  /* o vão visto de cima: poço escuro com o brilho do palco lá embaixo, beirada de madeira e balaustrada de treliça em volta */
  vvoid(g, f) { const W = f.w, D = f.h; if (typeof vlHoleRing !== 'function') g.add(mk(new THREE.PlaneGeometry(W - 0.16, D - 0.16).rotateX(-Math.PI / 2).translate(0, 0.075, 0), VL3.pitMat(), false));   /* com o vão aberto (scene3d), o térreo aparece lá embaixo no lugar do poço */
    for (const [x, z, ww, dd] of [[0, -D / 2 + 0.06, W, 0.12], [0, D / 2 - 0.06, W, 0.12], [-W / 2 + 0.06, 0, 0.12, D], [W / 2 - 0.06, 0, 0.12, D]]) g.add(wbox(ww, 0.1, dd, x, 0.07, z, VL3.red()));
    VL3.rail(g, -W / 2 + 0.06, -D / 2 + 0.06, W / 2 - 0.06, -D / 2 + 0.06); VL3.rail(g, -W / 2 + 0.06, D / 2 - 0.06, W / 2 - 0.06, D / 2 - 0.06); VL3.rail(g, -W / 2 + 0.06, -D / 2 + 0.06, -W / 2 + 0.06, D / 2 - 0.06); VL3.rail(g, W / 2 - 0.06, -D / 2 + 0.06, W / 2 - 0.06, D / 2 - 0.06);
    VL3.light(g, '#ff3aa0', 1.6, 4.5, 0, -0.4, 0); },
  /* cama com dossel laqueado, véus da cor do andar, colchão de veludo e almofadas */
  vbed(g, f) { const [vc, , veil] = VL_FLC[f.c] || VL_FLC[1], wd = VL3.wood(), red = VL3.red(), gold = VL3.gold();
    g.add(wbox(1.55, 0.24, 1.8, 0, 0.12, -0.05, wd, 1)); g.add(wbox(1.48, 0.1, 1.74, 0, 0.29, -0.05, VL3.vel(vc), 1)); g.add(wbox(1.5, 0.03, 0.9, 0, 0.35, 0.35, VL3.vel(vc)));
    for (const s of [-0.38, 0.38]) g.add(wbox(0.55, 0.1, 0.28, s, 0.4, -0.72, VL3.vel('#e8d8c0'), 1));
    /* dossel aberto: sem armação no alto (quem deita não fica "por cima" do dossel); colunas com remate, painel da cabeceira e véus baixos nos lados */
    for (const [dx, dz, hh] of [[-0.75, -0.92, 1.25], [0.75, -0.92, 1.25], [-0.75, 0.82, 0.62], [0.75, 0.82, 0.62]]) { g.add(wbox(0.06, hh, 0.06, dx, hh / 2, dz, red)); g.add(mk(new THREE.SphereGeometry(0.045, 10, 8).translate(dx, hh + 0.03, dz), gold)); }
    g.add(wbox(1.6, 0.1, 0.08, 0, 1.28, -0.92, red)); g.add(wbox(1.62, 0.025, 0.1, 0, 1.345, -0.92, gold));
    g.add(wbox(1.5, 0.95, 0.04, 0, 0.72, -0.95, smat('ranma', '#ffffff', { bump: 0.5 })));
    for (const s of [-1, 1]) g.add(wbox(0.03, 0.5, 0.7, s * 0.77, 0.62, -0.5, smat('cloth', veil, { transparent: true, opacity: 0.4 }))); },
  vtea(g, f) { const wd = VL3.wood(); g.add(mk(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16).translate(0, 0.34, 0), VL3.blk())); g.add(mk(new THREE.CylinderGeometry(0.04, 0.08, 0.32, 8).translate(0, 0.16, 0), wd));
    g.add(mk(new THREE.SphereGeometry(0.05, 10, 8).translate(0.05, 0.4, 0), VL3.ceram('#e8e0d0'))); for (const [dx, dz] of [[-0.1, 0.08], [0.12, -0.08]]) g.add(mk(new THREE.CylinderGeometry(0.02, 0.015, 0.03, 8).translate(dx, 0.37, dz), VL3.ceram('#e8e0d0')));
    VL3.lantern(g, -0.1, 0.48, -0.1, (VL_FLC[f.c] || VL_FLC[1])[1], 0.35); },
  vscreen(g) { const red = VL3.red(), silk = VL3.silk(); for (let p = 0; p < 3; p++) { const pg = grp(); pg.add(wbox(0.32, 0.95, 0.03, 0, 0.5, 0, silk)); pg.add(wbox(0.36, 0.04, 0.04, 0, 0.99, 0, red)); pg.add(wbox(0.36, 0.04, 0.04, 0, 0.04, 0, red)); for (const s of [-1, 1]) pg.add(wbox(0.03, 0.99, 0.04, s * 0.17, 0.5, 0, red)); pg.position.set(-0.3 + p * 0.3, 0, -0.25 + (p % 2) * 0.1); pg.rotation.y = p % 2 ? 0.45 : -0.45; g.add(pg); } },
  vbench(g, f) { const L = Math.max(f.w, f.h), wd = VL3.wood(); g.add(wbox(L - 0.3, 0.2, 0.42, 0, 0.1, -0.2, wd, 1)); g.add(wbox(L - 0.34, 0.06, 0.4, 0, 0.23, -0.2, VL3.vel('#5a0a14'), 1)); g.add(wbox(L - 0.3, 0.3, 0.07, 0, 0.4, -0.38, wd, 1)); },
});
function velvetUpper(o, b, fl, P) { const { w, h, hw, t } = P, wood = VL3.wood(), brass = VL3.brass(), red = VL3.red(), silk = VL3.silk(), ranma = smat('ranma', '#ffffff', { bump: 0.6 }), [vc, lc] = VL_FLC[fl] || VL_FLC[1];
  const band = (len, put) => { put(len / 2, 0.25, 0.5, wood, 0.05); put(len / 2, 0.52, 0.04, brass, 0.06); put(len / 2, (0.56 + hw - 0.28) / 2, hw - 0.28 - 0.56, silk, 0.03); put(len / 2, hw - 0.14, 0.26, ranma, 0.05); };
  band(w, (c, y, hh, m, d) => o.add(wbox(w, hh, d, c, y, t + d / 2, m, 0.45))); band(h, (c, y, hh, m, d) => o.add(wbox(d, hh, h, t + d / 2, y, c, m, 0.45)));
  const HH = 1.45; for (const [u0, v0, u1, v1] of fl < 3 ? VL_UPPER_WALLS : []) { const ww = Math.max(0.12, u1 - u0), dd = Math.max(0.12, v1 - v0), cx = (u0 + u1) / 2, cz = (v0 + v1) / 2; o.add(wbox(ww, HH, dd, cx, HH / 2, cz, wood, 0.6)); o.add(wbox(ww + 0.03, 0.06, dd + 0.03, cx, HH + 0.03, cz, brass));
    if (ww > 0.9) o.add(wbox(ww - 0.2, HH - 0.55, 0.13, cx, 0.35 + (HH - 0.55) / 2, cz, silk, 0.45)); else if (dd > 0.9) o.add(wbox(0.13, HH - 0.55, dd - 0.2, cx, 0.35 + (HH - 0.55) / 2, cz, silk, 0.45)); }
  if (fl < 3) for (const [u0, u1] of [[1, 3], [5, 8], [9, 11]]) { const cx = (u0 + u1) / 2, L = u1 - u0; o.add(wbox(L + 0.1, 0.16, 0.12, cx, HH - 0.02, 2, red)); o.add(wbox(L - 0.1, 0.22, 0.04, cx, HH - 0.22, 2.04, ranma));   /* entrada do quarto: friso entalhado e cortinas de veludo presas dos lados */
    for (const s of [-1, 1]) o.add(mk(new THREE.CylinderGeometry(0.07, 0.15, HH - 0.25, 8).translate(cx + s * (L / 2 - 0.16), (HH - 0.25) / 2 + 0.03, 2.08), VL3.vel(vc))); }
  for (const [x, z] of [[3, 3], [10, 3], [3, 9], [10, 9], [3, 6], [10, 6]]) { o.add(mk(new THREE.CylinderGeometry(0.12, 0.13, hw, 14).translate(x, hw / 2, z), red)); o.add(mk(new THREE.CylinderGeometry(0.145, 0.145, 0.04, 14).translate(x, hw - 0.4, z), brass)); }
  const cols = ['#ff2a1a', '#ffb020', '#3ad8a0', '#ff3a8a', '#9a5aff'];   /* lanternas penduradas no vão */
  for (let q = 0; q < 7; q++) { const x = 4.0 + (q * 1.93) % 5.2, z = 4.0 + (q * 1.37) % 4.2, len = 0.3 + (q * 0.41) % 1.0; o.add(wbox(0.01, len, 0.01, x, hw - len / 2, z, smat(null, '#2a1a10'))); VL3.lantern(o, x, hw - len - 0.22, z, cols[q % 5], 1.0); }
  for (const x of [2, 6.5, 11]) VL3.light(o, lc, 1.3, 3.2, x, 1.1, 1.1); VL3.light(o, '#3ad8a0', 0.9, 3.5, 1.5, 1.2, 7); VL3.light(o, '#ffb050', 0.8, 3.5, 11.5, 1.2, 7.5);
  VL3.lantern(o, 1.5, hw - 0.5, 5.5, '#3ad8a0', 0.55); VL3.lantern(o, 1.5, hw - 0.5, 9, '#3ad8a0', 0.55); VL3.lantern(o, 11.5, hw - 0.5, 8.5, '#ffb040', 0.55); }
{ Nae.gancho('velvetInterior', 'veludo.velvetInterior-veludo2', function (next, o, b, fl, P) { if (fl > 0) return velvetUpper(o, b, fl, P); return next(o, b, fl, P); }, 7500); }

// ---------- suíte master (3º andar): cama de lua, guarda-roupa, penteadeira, divã, sofá, gramofone, banheira de cobre, lavatório, aparadores e a varanda ----------
Object.assign(VFURN, {
  vmoonbed(g) { const wd = VL3.wood(), red = VL3.red(), gold = VL3.gold(), ranma = smat('ranma', '#ffffff', { bump: 0.5 }), sg = smat('cloth', '#7a5a1a', { bump: 0.4 });
    g.add(wbox(2.2, 0.24, 1.6, 0, 0.12, -0.1, wd, 1)); g.add(wbox(2.1, 0.03, 1.5, 0, 0.25, -0.1, gold)); g.add(wbox(2.0, 0.12, 1.4, 0, 0.32, -0.1, sg, 1)); for (const s of [-0.5, 0.5]) g.add(wbox(0.5, 0.1, 0.25, s * 1.4, 0.43, -0.6, VL3.vel('#8a1418'), 1));
    for (const [dx, dz] of [[-1.05, -0.85], [1.05, -0.85], [-1.05, 0.65], [1.05, 0.65]]) g.add(wbox(0.08, 1.25, 0.08, dx, 0.86, dz, red));
    for (const z of [-0.85, 0.65]) { g.add(wbox(2.2, 0.12, 0.08, 0, 1.5, z, red)); g.add(wbox(2.22, 0.03, 0.1, 0, 1.57, z, gold)); } for (const x of [-1.05, 1.05]) { g.add(wbox(0.08, 0.12, 1.5, x, 1.5, -0.1, red)); g.add(wbox(0.1, 0.03, 1.52, x, 1.57, -0.1, gold)); }
    g.add(mk(new THREE.TorusGeometry(0.62, 0.07, 8, 32, Math.PI).translate(0, 0.86, 0.68), red)); for (const s of [-1, 1]) g.add(wbox(0.38, 1.25, 0.05, s * 0.86, 0.86, 0.68, ranma)); g.add(wbox(2.1, 0.24, 0.05, 0, 1.36, 0.68, ranma)); g.add(wbox(2.1, 1.0, 0.05, 0, 0.75, -0.9, ranma));
    for (const s of [-1, 1]) g.add(wbox(0.03, 1.1, 1.4, s * 1.08, 0.86, -0.1, smat('cloth', '#c8a040', { transparent: true, opacity: 0.45 }))); VL3.light(g, '#ffa040', 1.6, 4, 0, 1.0, 0.8); },
  vnight(g) { g.add(wbox(0.42, 0.4, 0.36, 0, 0.2, -0.25, VL3.wood(), 1)); VL3.lantern(g, 0, 0.56, -0.25, '#ffb040', 0.45); },
  vwardrobe(g, f) { const L = Math.max(f.w, f.h); g.add(wbox(L - 0.1, 1.25, 0.45, 0, 0.63, -0.25, smat('drawers', '#ffffff', { bump: 0.4 }), 1)); g.add(wbox(L - 0.06, 0.05, 0.49, 0, 1.27, -0.25, VL3.brass())); },
  vvanity(g) { g.add(wbox(0.8, 0.4, 0.38, 0, 0.2, -0.28, VL3.wood(), 1)); g.add(mk(new THREE.CircleGeometry(0.3, 24).translate(0, 0.85, -0.45), smat(null, '#c8c0b4', { metal: 1, rough: 0.1 }))); g.add(mk(new THREE.TorusGeometry(0.3, 0.03, 6, 24).translate(0, 0.85, -0.44), VL3.gold()));
    g.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 12).translate(0, 0.12, 0.2), VL3.vel('#8a1418'))); g.add(mk(new THREE.SphereGeometry(0.06, 10, 8).scale(1, 1.4, 1).translate(-0.25, 0.48, -0.28), VL3.ceram('#e8e0d0'))); },
  vdivan(g, f) { const L = Math.max(f.w, f.h), v = VL3.vel('#8a1418'); g.add(wbox(L - 0.3, 0.2, 0.45, 0, 0.1, -0.1, VL3.wood(), 1)); g.add(wbox(L - 0.34, 0.06, 0.42, 0, 0.23, -0.1, v, 1)); g.add(wbox(0.12, 0.35, 0.45, L / 2 - 0.2, 0.4, -0.1, v, 1)); },
  vsofa(g, f) { const L = Math.max(f.w, f.h), v = VL3.vel('#14402e'); g.add(wbox(L - 0.3, 0.2, 0.45, 0, 0.1, -0.2, VL3.wood(), 1)); g.add(wbox(L - 0.34, 0.06, 0.42, 0, 0.23, -0.2, v, 1)); g.add(wbox(L - 0.3, 0.35, 0.1, 0, 0.4, -0.4, v, 1)); for (const s of [-1, 1]) g.add(wbox(0.1, 0.25, 0.45, s * (L / 2 - 0.2), 0.35, -0.2, v, 1)); },
  vgramo(g) { g.add(wbox(0.45, 0.45, 0.5, 0, 0.22, -0.2, VL3.wood(), 1)); const gp = grp(); gp.add(wbox(0.24, 0.1, 0.24, 0, 0.05, 0, smat('wood', '#5a2a14', { rough: 0.3 }))); gp.add(mk(new THREE.CylinderGeometry(0.09, 0.09, 0.01, 18).translate(0, 0.105, 0), VL3.blk())); const h = mk(new THREE.CylinderGeometry(0.15, 0.01, 0.32, 18, 1, true), VL3.brass()); h.material.side = THREE.DoubleSide; h.rotation.z = -1.0; h.position.set(0, 0.35, 0.08); gp.add(h); gp.position.set(0, 0.45, -0.2); g.add(gp);
    const bc = grp(), b = VL3.brass(); for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2; bc.add(wbox(0.008, 0.3, 0.008, Math.cos(a) * 0.11, 0.15, Math.sin(a) * 0.11, b)); } bc.add(mk(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 14), b)); bc.add(mk(new THREE.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.3, 0), b)); bc.add(mk(new THREE.SphereGeometry(0.035, 8, 6).translate(0, 0.12, 0), smat(null, '#e8c020'))); bc.position.set(0.3, 1.45, 0.2); g.add(bc); g.add(wbox(0.01, 0.8, 0.01, 0.3, 2.2, 0.2, b)); },
  vtub(g) { const cu = smat(null, '#b8643a', { metal: 0.9, rough: 0.3 }), tb = mk(new THREE.CylinderGeometry(0.42, 0.36, 0.42, 32, 1, true).scale(3.0, 1, 2.45), cu); tb.material.side = THREE.DoubleSide; tb.position.set(0, 0.27, 0); g.add(tb);   /* banheira grande: cabem quatro */
    g.add(mk(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 32).scale(3.0, 1, 2.45).translate(0, 0.38, 0), smat(null, '#7ab8c8', { transparent: true, opacity: 0.7, rough: 0.05 }))); g.add(mk(new THREE.TorusGeometry(0.42, 0.03, 6, 40).rotateX(Math.PI / 2).scale(3.0, 1, 2.45).translate(0, 0.48, 0), cu));
    for (const [dx, dz] of [[-0.95, -0.6], [0.95, -0.6], [-0.95, 0.6], [0.95, 0.6], [0, -0.95], [0, 0.95]]) g.add(mk(new THREE.SphereGeometry(0.06, 8, 6).translate(dx, 0.06, dz), VL3.gold())); VL3.rug(g, 0, 0, 2.9, 2.9, 2); VL3.lantern(g, 0, 1.35, 0, '#ffb040', 0.65); VL3.light(g, '#ffb050', 1.2, 4, 0, 1.1, 0); },
  vwash(g) { g.add(wbox(0.5, 0.5, 0.35, 0, 0.25, -0.25, VL3.wood(), 1)); g.add(mk(new THREE.CylinderGeometry(0.15, 0.1, 0.08, 16).translate(0, 0.54, -0.25), VL3.ceram('#e8e0d0'))); },
  vside(g) { g.add(wbox(0.9, 0.45, 0.35, 0, 0.22, 0.25, VL3.wood(), 1)); g.add(mk(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 1.5, 1).translate(0, 0.6, 0.25), VL3.ceram('#7a1418'))); },
});
/* a suíte por dentro: sem divisórias; porta de treliça no meio da parede sul e a varanda de 2,5 casas para a rua */
function velvetSuite(o, b, P) { const { w, h, hw } = P, red = VL3.red(), gold = VL3.gold(), blk = VL3.blk(), brass = VL3.brass(), plank = smat('oldplank', '#5a3820', { bump: 0.7 });
  const x0 = 4.5, x1 = 8.5, z0 = h, z1 = h + 2.5; o.add(wbox(x1 - x0, 0.1, z1 - z0, 6.5, 0.0, (z0 + z1) / 2, plank, 0.8)); o.add(wbox(x1 - x0 + 0.1, 0.08, z1 - z0 + 0.05, 6.5, -0.09, (z0 + z1) / 2, red, 0.8));
  VL3.rail(o, x0, z1, x1, z1); VL3.rail(o, x0, z0 + 0.1, x0, z1); VL3.rail(o, x1, z0 + 0.1, x1, z1);
  for (const px of [x0, x1]) { o.add(wbox(0.1, 1.2, 0.1, px, 0.6, z1, red)); VL3.lantern(o, px, 1.4, z1, '#ff2a1a', 0.8); }
  for (const s of [-1, 1]) { const cx = 6.5 + s * 0.65; o.add(wbox(0.42, 0.2, 0.42, cx, 0.1, z0 + 1.3, VL3.wood(), 1)); o.add(wbox(0.4, 0.06, 0.4, cx, 0.23, z0 + 1.3, VL3.vel('#8a1418'), 1)); o.add(wbox(0.08, 0.32, 0.42, cx + s * 0.19, 0.4, z0 + 1.3, VL3.wood(), 1)); }
  o.add(mk(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16).translate(6.5, 0.32, z0 + 1.3), blk)); o.add(mk(new THREE.CylinderGeometry(0.04, 0.07, 0.3, 8).translate(6.5, 0.16, z0 + 1.3), VL3.wood()));
  for (const px of [x0 + 0.35, x1 - 0.35]) { const pg = grp(); VFURN.vplant(pg); pg.position.set(px, 0, z1 - 0.35); o.add(pg); }
  for (const s of [-1, 1]) { o.add(wbox(0.12, 1.5, 0.14, 6.5 + s * 1.0, 0.75, z0, red)); const d = wbox(0.85, 1.3, 0.05, 0, 0, 0, smat('cloth', '#d8c8a0', { transparent: true, opacity: 0.6 })); d.position.set(6.5 + s * 1.2, 0.68, z0 + 0.35); d.rotation.y = -s * 1.2; o.add(d); }
  o.add(wbox(2.2, 0.2, 0.16, 6.5, 1.5, z0, smat('ranma', '#ffffff', { bump: 0.5 }))); VL3.light(o, '#ff4a2a', 1.4, 3.5, 6.5, 1.0, z0 + 1.4);
  VL3.rug(o, 2.0, 1.6, 3.2, 2.0, 0); VL3.lantern(o, 3.5, hw - 0.6, 1.2, '#ff3a3a', 0.6); VL3.lantern(o, 9.5, hw - 0.6, 1.2, '#ff3a3a', 0.6); VL3.light(o, '#3ad8a0', 0.9, 3, 1.4, 1.0, 6.4); }
{ Nae.gancho('velvetUpper', 'veludo.velvetUpper-veludo2', function (next, o, b, fl, P) { next(o, b, fl, P); if (fl === 3) velvetSuite(o, b, P); }, 7500); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo2.js (antes vinha o veludo3d.js); juntados sem mudar nada ===== */
// ============================================================
//  CASA DE VELUDO (2): a casa nova (Prancheta 26/11, estética chinesa com toque de Xangai)
//  Moradores nos lugares novos (térreo e porão), a banda no estrado e os capangas da Dama Ysolde.
//  Reservados pagos: a Mirela leva até a mesa (frente do palco 80, fundo 40, com garrafa de vinho doce).
//  Casa fechada: um lorde aluga a casa algumas noites (só entra quem tem título ou favor com a casa dele);
//  quem tem título pode pagar para fechar uma noite para os amigos.
//  Capangas: leais só à Ysolde e às meninas. Arma sacada, briga, importunar as meninas ou entrar onde não
//  pode: aviso e depois posto para fora; quem bate em alguém é banido da casa por alguns dias.
//  A Dama fica no escritório do porão e sobe ao salão uma hora por noite; fora disso, só descendo com o capanga.
// ============================================================
const VL2 = { booths: [{ n: 'Vermelho', p: 80 }, { n: 'Jade', p: 80 }, { n: 'Âmbar', p: 80 }, { n: 'Violeta', p: 40 }, { n: 'Rosa', p: 40 }, { n: 'Laranja', p: 40 }], close: 1500, ban: 3, ysUp: [22, 23], fav: 30, guests: 8 };
const VL_BSEAT = [[0.45, 3.6], [0.45, 5.6], [12.55, 5.6], [12.55, 7.6], [2.6, 10.55], [9.6, 10.55]];
for (let i = 0; i < VL_SPOTS.length; i++) VL_SPOTS[i] = VL_BSEAT[i];   /* os lordes sentam nos reservados */
{ for (let i = VEL_STAFF.length - 1; i >= 0; i--) if (VEL_STAFF[i].b === 'velvet') VEL_STAFF.splice(i, 1);
  VEL_STAFF.push(
    { id: 'vl_ysolde', b: 'velvet', kind: 'ysolde', name: 'Dama Ysolde Verane', at: [3.5, 1.5], fl: -1, sit: 1, dir: 7, menu: 'ysolde' },
    { id: 'vl_mirela', b: 'velvet', kind: 'vl_host', name: 'Mirela, a Anfitriã', at: [5.2, 9.3], dir: 3, menu: 'host' },
    { id: 'vl_jade', b: 'velvet', kind: 'vl_barmaid', name: 'Jade, do Balcão', at: [2.0, 0.8], dir: 7, menu: 'bar' },
    { id: 'vl_lis', b: 'velvet', kind: 'vl_comp1', name: 'Lis', at: [3.6, 7.4], dir: 1, menu: 'comp' },
    { id: 'vl_dalia', b: 'velvet', kind: 'vl_comp2', name: 'Dália', at: [9.4, 7.2], dir: 5, menu: 'comp' },
    { id: 'vl_d1', b: 'velvet', kind: 'vl_dancer1', name: 'Safira, dançarina', at: [6.5, 4.35], z: 0.054, dir: 7, show: 1 },
    { id: 'vl_d2', b: 'velvet', kind: 'vl_dancer2', name: 'Âmbar, dançarina', at: [5.85, 4.9], z: 0.054, dir: 7, show: 1 },
    { id: 'vl_m1', b: 'velvet', kind: 'vl_mus1', name: 'Wen, do erhu', at: [5.45, 1.25], z: 0.032, sit: 1, dir: 7, show: 1 },
    { id: 'vl_m2', b: 'velvet', kind: 'vl_mus2', name: 'Mei, da pipa', at: [6.55, 1.05], z: 0.032, sit: 1, dir: 7, show: 1 },
    { id: 'vl_m3', b: 'velvet', kind: 'vl_mus3', name: 'Bao, do tambor', at: [7.65, 0.55], z: 0.032, dir: 7, show: 1 },
    { id: 'vl_c1', b: 'velvet', kind: 'vl_cap', name: 'Tao, capanga da escada', at: [1.5, 9.45], dir: 1, menu: 'cap', cap: 1 },
    { id: 'vl_c2', b: 'velvet', kind: 'vl_cap', name: 'Long, capanga do salão', at: [8.3, 7.7], dir: 5, cap: 1 },
    { id: 'vl_c3', b: 'velvet', kind: 'vl_cap', name: 'Shen, capanga da cela', at: [8.4, 8.3], fl: -1, dir: 1, cap: 1 },
    { id: 'vl_c4', b: 'velvet', kind: 'vl_cap', name: 'Hu, capanga do escritório', at: [3.5, 6.65], fl: -1, dir: 7, cap: 1 },
    { id: 'vl_c5', b: 'velvet', kind: 'vl_cap', name: 'Kang, capanga de folga', at: [3.7, 8.5], fl: -1, sit: 1, dir: 1, cap: 1 },
    { id: 'vl_c6', b: 'velvet', kind: 'vl_cap', name: 'Zhu, capanga de folga', at: [6.3, 8.5], fl: -1, sit: 1, dir: 5, cap: 1 },
    { id: 'vl_pr', b: 'velvet', kind: 'k_prisoner', name: 'Devedor da casa (preso)', at: [11.6, 9.9], fl: -1, sit: 1, dir: 3 }); }
const vlYsUp = () => { const h = empHour(); return h >= VL2.ysUp[0] && h < VL2.ysUp[1]; };
const vlOpen = () => { const h = empHour(); if (VL_HOURS[1] - VL_HOURS[0] >= 24) return true; return VL_OPEN[0] < VL_OPEN[1] ? h >= VL_OPEN[0] && h < VL_OPEN[1] : h >= VL_OPEN[0] || h < VL_OPEN[1]; };   /* a casa abre às 18h e vai até o meio-dia */
const vlHash = (d, s) => { let x = (d * 374761393 + s * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
function vlPost(T) { if (T.id === 'vl_ysolde' && vlYsUp()) return { at: [4.6, 2.6], fl: 0, sit: 0, dir: 7 }; return T; }

// ---------------- SERVIDOR ----------------
function vlBi() { const b = velB('velvet'); return b ? BUILDINGS.indexOf(b) : -1; }
function vlInside(p) { const b = velB('velvet'); if (!b) return false; const fl = p.fl || 0; if (fl !== 0 && !(fl === -1 && p.fb === vlBi())) return false; return p.x >= b.x - 0.5 && p.x < b.x + b.w - 0.5 && p.y >= b.y - 0.5 && p.y < b.y + b.h - 0.5; }
{ const W = function () { const h = empHour(), show = h >= VL_SHOW[0] && h < VL_SHOW[1];
  for (const T of VEL_STAFF) { if (T.serp || T.crier) continue; const b = velB(T.b); if (!b) continue; const bi = BUILDINGS.indexOf(b), n = S.npcs[T.id], on = !T.show || show, P = vlPost(T), fl = P.fl || 0, [x, y] = localToWorld(b, P.at[0], P.at[1]);
    if (on && !n) { const v = { id: T.id, kind: T.kind, name: T.name, transient: true, court: 'praz', x, y, z: 0, fl, fb: fl ? bi : -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: P.dir || 0, sitting: P.sit ? 1 : 0, vlCap: T.cap ? 1 : 0 }; S.npcs[v.id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    else if (on && n && !n.downed && !n.dead && !n.dragBy && !n.colAt && ((n.fl || 0) !== fl || Math.abs(n.x - x) > 0.05 || Math.abs(n.y - y) > 0.05)) { n.x = x; n.y = y; n.fl = fl; n.fb = fl ? bi : -1; n.sitting = P.sit ? 1 : 0; }
    else if (!on && n) visGone(n); }
  vlGuestsSpawn(); return show; }; Nae.gancho('velSpawn', 'veludo.velSpawn-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
{ const W = function (p, id) { const n = S.npcs[id]; if (!n || n.downed || n.dead) return null; if ((p.fl || 0) !== (n.fl || 0) || ((n.fl || 0) && p.fb !== n.fb)) return null; return dist(p.x, p.y, n.x, n.y) <= 4 ? n : null; }; Nae.gancho('velStaffNear', 'veludo.velStaffNear-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
/* ---- reservados ---- */
function vlBooths() { const R = velRec(), d = estDay(); if (!R.booth || R.booth.d !== d) R.booth = { d, own: {} }; return R.booth; }
function vlLordBooth() { const m = {}; HOUSES.forEach((h, k) => { if (velVisiting(h.id)) m[k % VL_SPOTS.length] = h.id; }); return m; }
function vlGuestBooths() { const d = estDay(), B = vlBooths(), L = vlLordBooth(), out = []; for (let c = 0; c < 6; c++) if (!B.own[c] && !L[c] && vlHash(d, 40 + c) < 0.3) out.push(c); return out; }
function vlBoothSt(c, p) { const B = vlBooths(), L = vlLordBooth(); if (B.own[c]) return p && B.own[c] === estOwner(p) ? 'seu' : 'ocupado'; if (L[c]) return 'lorde'; if (vlGuestBooths().includes(c)) return 'ocupado'; return 'livre'; }
function vlMine(p) { const B = vlBooths(), k = estOwner(p); for (const c in B.own) if (B.own[c] === k) return +c; return null; }
function vlSeatOf(c, k) { const bi = vlBi(); let n = 0; for (let i = 0; i < WORLD.seats.length; i++) { const s = WORLD.seats[i]; if (s.bi === bi && s.vb === c && !(s.fl || 0)) { if (n === k) return i; n++; } } return -1; }
/* clientes nos reservados ocupados (só nas horas da casa) */
const VL_GKINDS = ['dealer', 'butler', 'v_segm', 'dealer'];
function vlGuestsSpawn() { const want = {}; if (vlOpen()) for (const c of vlGuestBooths()) for (const k of [0, 2]) { const si = vlSeatOf(c, k); if (si < 0) continue; const s = WORLD.seats[si], id = 'vl_g' + c + k; want[id] = 1;
    if (!S.npcs[id]) { const v = { id, kind: VL_GKINDS[(c + k + estDay()) % VL_GKINDS.length], name: 'Cliente da casa', transient: true, court: 'praz', x: s.x, y: s.y, z: 0, fl: 0, fb: -1, hp: 150, maxHp: 150, downed: null, dead: false, dir: s.dir, sitting: 1 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); } }
  for (const id in S.npcs) if (id.startsWith('vl_g') && !want[id]) visGone(S.npcs[id]); }
/* ---- casa fechada ---- */
function vlClosed() { const R = velRec(), d = estDay(); if (R.close && R.close.d === d) return { by: 'p', key: R.close.k, name: R.close.n, guests: R.close.g || [] };
  if (vlHash(d, 91) < 1 / 6) { const h = HOUSES[Math.floor(vlHash(d, 92) * HOUSES.length)]; if (h && (!hRec().st[h.id] || !hRec().st[h.id].extinct)) return { by: 'l', hid: h.id, name: h.lord }; } return null; }
function vlAllowed(p, C) { if (!C || p.dev) return true; if (C.by === 'p') return estOwner(p) === C.key || C.guests.includes(String(p.name || '').trim().toLowerCase());
  const fav = ((hRec().favor || {})[estOwner(p)] || {})[C.hid] || 0; return velFree(p) || fav >= VL2.fav; }
/* ---- capangas ---- */
function vlCapNear(p) { let best = null, bd = 1e9; for (const T of VEL_STAFF) { if (!T.cap) continue; const n = S.npcs[T.id]; if (!n || n.downed || n.dead) continue; const d = dist(p.x, p.y, n.x, n.y) + ((n.fl || 0) === (p.fl || 0) ? 0 : 50); if (d < bd) { bd = d; best = n; } } return best; }
function vlSay(p, txt) { const n = vlCapNear(p); if (n && (n.fl || 0) === (p.fl || 0)) empSay(n, txt); tell(p, (n ? n.name.split(',')[0] : 'O capanga') + ': “' + txt + '”'); }
function vlEject(p, txt, ban) { const b = velB('velvet'); if (!b) return; const [x, y] = localToWorld(b, doorCol(b) + 0.5, b.h + 0.9); vlSay(p, txt); p.sit = null; p.walking = false; if (p.atk) p.atk = null; p.x = x; p.y = y; p.fl = 0; p.fb = -1; p.vlDown = 0; p.vlW = null;
  Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 }); if (ban) { velRec().ban = velRec().ban || {}; velRec().ban[estOwner(p)] = estDay() + VL2.ban; tell(p, 'Você foi banido da Casa de Veludo por ' + VL2.ban + ' dias.'); } if (typeof estateSave === 'function') estateSave(); }
function vlWarn(p, k, now, lines, txtOut) { const W = p.vlW && p.vlW.k === k && now - p.vlW.t < 20000 ? p.vlW : (p.vlW = { k, n: 0, t: now, next: 0 }); if (now < W.next) return; W.t = now;
  if (W.n >= lines.length) { vlEject(p, txtOut); return; } vlSay(p, lines[W.n]); W.n++; W.next = now + 4000; }
function vlZone(p) { const b = velB('velvet'), [u, v] = worldToLocal(b, p.x, p.y); if (u < 7 && v < 6) return 'office'; if (v >= 6 && u < 9) return 'guard'; return 'off'; }
const VL_LINES = { weapon: ['Guarde essa arma. Aqui dentro ninguém anda armado.', 'Último aviso: guarde a arma ou sai pela porta.'], down: ['Ei! Ninguém desce sem ser chamado.', 'Volte para o salão. Agora.'], off: ['Aí você não pode ficar. Volte.', 'Estou mandando: fora daí.'], girls: ['Deixe a moça em paz.', 'Mais uma e você sai pela porta.'] };
function vlGuard(now) { const b = velB('velvet'); if (!b) return; const R = velRec(), d = estDay(), C = vlOpen() ? vlClosed() : null, hitT = S.vlHitT || 0; S.vlHitT = now;
  /* quem bate em alguém dentro da casa é posto para fora e banido */
  const hurt = []; for (const q of Object.values(S.players)) if (vlInside(q)) hurt.push(q); for (const n of Object.values(S.npcs)) if (n.id.startsWith('vl_') && !n.dead) hurt.push(n);
  for (const q of hurt) { const H = q._hitBy; if (H && H.k === 'p' && H.t > hitT) { const a = S.players[H.id]; if (a && !a.dev && vlInside(a)) vlEject(a, 'Aqui ninguém levanta a mão para ninguém. Fora, e não volte.', 1); } }
  for (const p of Object.values(S.players)) { if (!vlInside(p) || p.downed || p.dev) { if (p.vlW && !vlInside(p)) p.vlW = null; continue; }
    if (R.ban && R.ban[estOwner(p)] > d) { vlEject(p, 'Você não é bem-vindo nesta casa. Ordem da Dama.'); continue; }
    if (C && !vlAllowed(p, C)) { vlEject(p, C.by === 'l' ? 'Esta noite a casa é d' + (C.name.startsWith('Lady') || C.name.startsWith('Dama') ? 'a ' : 'o ') + C.name + '. Só entra convidado.' : 'Esta noite a casa está fechada para os convidados de ' + C.name + '.'); continue; }
    if (!p.sheathed && !p.sheT) { vlWarn(p, 'weapon', now, VL_LINES.weapon, 'Avisei. Lá fora você brinca com a sua arma.'); continue; }
    if ((p.fl || 0) === -1) { const z = vlZone(p); if (!(now < (p.vlDown || 0)) && z !== 'guard') { vlWarn(p, 'down', now, VL_LINES.down, 'Quem desce sem ser chamado sai pela porta da frente.'); continue; }
      if (z === 'off') { vlWarn(p, 'off', now, VL_LINES.off, 'Curioso demais. Fora.'); continue; }
      if (!(now < (p.vlDown || 0)) && z === 'guard' && dist(p.x, p.y, ...localToWorld(b, 0.5, 7.5)) > 2.2) { vlWarn(p, 'down', now, VL_LINES.down, 'Quem desce sem ser chamado sai pela porta da frente.'); continue; } }
    if (p.vlW && p.vlW.k !== 'girls' && now - p.vlW.t > 6000) p.vlW = null; } }
/* ---- reservado: garrafa, sentar e levantar quem sentou no reservado dos outros ---- */
function vlBoothTick(now) { const bi = vlBi(), B = vlBooths(); for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) continue; const s = WORLD.seats.find(q => q.bi === bi && q.vb != null && Math.abs(q.x - p.x) < 0.05 && Math.abs(q.y - p.y) < 0.05); if (!s) continue;
    if ((typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))) { if (now - (p.vlBT || 0) > 2000) { p.vlBT = now; p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 6); } continue; }
    if (now - (p.vlSitW || 0) < 6000) continue; p.vlSitW = now; const m = S.npcs.vl_mirela; if (m) empSay(m, 'Esse reservado é pago, querido. Fale comigo na entrada.'); tell(p, 'Mirela: “Os reservados são pagos. Fale comigo na entrada.”'); p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.seguranca-e-reservado', function (next, now) { const run = S.estate && now - (S.velT || 0) >= 500; next(now); if (!run) return; try { vlGuard(now); vlBoothTick(now); } catch (e) { console.warn('veludo2', e); } }, 7500); }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.anfitria-capanga', function (next, p, T, n) {
  if (T.menu === 'host') { const R = velRec(), k = estOwner(p), C = vlClosed(), B = VL2.booths.map((q, c) => ({ c, n: q.n, p: q.p, st: vlBoothSt(c, p) }));
    Net.toOne(p.id, { t: 'velmenu', k: 'host2', show: VL_SHOW, on: empHour() >= VL_SHOW[0] && empHour() < VL_SHOW[1], open: vlOpen(), hours: VL_HOURS, wine: VL_WINE, comp: VL_COMPANY, seen: R.show[k] === estDay(), booths: B, full: B.every(x => x.st !== 'livre' && x.st !== 'seu'), mine: vlMine(p), closed: C ? { by: C.by, name: C.name, mine: C.by === 'p' && C.key === k, guests: C.by === 'p' && C.key === k ? C.guests : undefined } : null, canClose: velFree(p) && !C, closeCost: VL2.close, gold: p.gold | 0, ys: vlYsUp(), ysH: VL2.ysUp }); return; }
  if (T.menu === 'cap') { Net.toOne(p.id, { t: 'velmenu', k: 'cap', name: T.name, up: vlYsUp(), ok: Date.now() < (p.vlDown || 0), ysH: VL2.ysUp }); return; }
  return next(p, T, n); }, 7300); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.reservado-e-seguranca', function (next, p, m) { const now = Date.now(), R = velRec(), k = estOwner(p); if (p.downed || p.vlRest) return;
  if (m.a === 'booth') { const n = velStaffNear(p, 'vl_mirela'), c = m.c | 0, Q = VL2.booths[c]; if (!n || !Q) return; if (!vlOpen()) { empSay(n, 'Os reservados abrem às ' + VL_OPEN[0] + 'h, querido.'); return; }
    { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, C.by === 'l' ? 'Esta noite a casa é de ' + C.name + ', querido. Só para convidados.' : 'Esta noite a casa está fechada para os convidados de ' + C.name + '.'); return; } }
    if (vlMine(p) != null) { empSay(n, 'O reservado ' + VL2.booths[vlMine(p)].n + ' já é seu esta noite.'); return; } if (vlBoothSt(c, p) !== 'livre') { empSay(n, 'Esse já está tomado esta noite.'); return; }
    if ((p.gold || 0) < Q.p) { empSay(n, 'O reservado ' + Q.n + ' custa ' + Q.p + ' de ouro, com a garrafa.'); return; }
    p.gold -= Q.p; vlBooths().own[c] = k; p.water = Math.min(100, (p.water ?? 100) + 30); p.cst = Math.min(cstMaxOf(p), (p.cst ?? 0) + 60); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, now) + 60000; p.buffs.warm = Math.max(p.buffs.warm || 0, now + 300000);
    if (typeof estateSave === 'function') estateSave(); empSay(n, 'Por aqui, por favor. O reservado ' + Q.n + ' é seu esta noite, com a garrafa da casa.');
    const si = vlSeatOf(c, 0); if (si >= 0) { const s = WORLD.seats[si]; p.x = s.x; p.y = s.y; p.fl = 0; p.fb = -1; p.walking = false; Net.toOne(p.id, { t: 'tp', x: s.x, y: s.y, z: 0, fl: 0, fb: -1 }); Net.toOne(p.id, { t: 'velfx', k: 'sit', s: si }); }
    tell(p, 'Mirela leva você ao reservado ' + Q.n + ' (' + Q.p + ' de ouro). Na mesa, uma garrafa de vinho doce: mata a sede, aquece e devolve fôlego; sentado no seu reservado, o fôlego volta mais rápido.'); sendStat(p); return; }
  if (m.a === 'close') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; if (!velFree(p)) { empSay(n, 'Fechar a casa é só para quem tem título, querido.'); return; } if (vlClosed()) { empSay(n, 'Esta noite a casa já está fechada.'); return; }
    if ((p.gold || 0) < VL2.close) { empSay(n, 'Fechar a casa por uma noite custa ' + VL2.close + ' de ouro.'); return; }
    const g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL2.guests); p.gold -= VL2.close; R.close = { d: estDay(), k, n: p.name, g };
    if (typeof estateSave === 'function') estateSave(); empSay(n, 'Está feito. Esta noite a Casa de Veludo é sua e dos seus convidados.'); tell(p, 'Você fechou a Casa de Veludo esta noite (' + VL2.close + ' de ouro). Entram só você' + (g.length ? ' e: ' + g.join(', ') : '') + '.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'guests') { const n = velStaffNear(p, 'vl_mirela'); if (!n || !R.close || R.close.d !== estDay() || R.close.k !== k) return; R.close.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL2.guests); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Anotado. Os capangas já sabem quem entra.'); return; }
  if (m.a === 'down') { const n = velStaffNear(p, 'vl_c1'); if (!n) return; if (vlYsUp()) { empSay(n, 'A Dama está no salão agora. Procure por ela perto do balcão.'); return; }
    p.vlDown = now + 600000; empSay(n, 'Vou avisar a Dama. Pode descer, e não se perca pelo caminho.'); tell(p, 'O capanga deixa você descer ao escritório da Dama Ysolde (pela escada do canto sudoeste) pelos próximos 10 minutos. Só o escritório.'); return; }
  if ((m.a === 'company' || m.a === 'talk') && /^vl_(lis|dalia)$/.test(m.id || '')) { const L = (p.vlGirl || []).filter(t => now - t < 60000); L.push(now); p.vlGirl = L;
    if (m.a === 'company' && (p.gold || 0) < VL_COMPANY) L.push(now); if (L.length >= 9) { vlEject(p, 'A moça já disse o que tinha para dizer. Fora.'); p.vlGirl = []; return; } if (L.length >= 6) vlSay(p, VL_LINES.girls[L.length >= 7 ? 1 : 0]); }
  return next(p, m); }, 7500); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_cap = () => Object.assign(heroLook('archer', 'scout', '#14141a'), { armor: 'vest', body: tone('#14141a'), body2: tone('#5a0a14'), accent: tone('#b08a3a'), trim: tone('#b08a3a'), legs: tone('#14141a'), boots: tone('#0e0e10'), head: 'none', hair: tone('#121212'), hairStyle: 'short', beard: null, weapon: null, quiver: false, shield: null, cape: false, capeTone: null, wS: 1.08 });
  NPC_LOOKS.vl_mus1 = () => Object.assign(heroLook('mage', 'adept', '#1a2a5a'), { armor: 'robe', body: tone('#1a2a5a'), body2: tone('#c8a040'), accent: tone('#c8a040'), trim: tone('#c8a040'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: tone('#1a1414'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_mus2 = () => Object.assign(heroLook('mage', 'adept', '#1e5a4a'), { armor: 'robe', body: tone('#1e5a4a'), body2: tone('#e8d0a0'), accent: tone('#e2b74e'), trim: tone('#e8d0a0'), head: 'none', hair: tone('#121010'), hairStyle: 'bun', skin: tone('#e8c4a4'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_mus3 = () => Object.assign(heroLook('archer', 'scout', '#7a1a14'), { armor: 'vest', body: tone('#7a1a14'), body2: tone('#e8d0a0'), accent: tone('#c8a040'), legs: tone('#1a1414'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: null, weapon: null, quiver: false, shield: null });
  if (typeof FEM_KINDS !== 'undefined') FEM_KINDS.add('vl_mus2');
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_cap: 'archer', vl_mus1: 'mage', vl_mus2: 'mage', vl_mus3: 'archer' }); }
{ const W = function () { const me = G.me; if (!me || me.downed) return null; const mf = me.fl || 0; let best = null, bd = 2.4;
  for (const T of VEL_STAFF) { if (!T.menu) continue; const e = G.npcs[T.id]; if (!e || e.dead || e.npDead || e.npDown) continue; if ((e.fl || 0) !== mf || (mf && e.fb !== me.fb)) continue; const d = Math.hypot(e.rx - me.x, e.ry - me.y); if (d < bd) { bd = d; best = T; } } return best; }; Nae.gancho('velNear', 'veludo.velNear-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
{ const W = function () { const T = velNear(); if (!T) return null; return 'F: ' + ({ club: 'falar com o Anselmo (sócios)', bet: 'apostar nos dados', ysolde: 'falar com a Dama Ysolde (segredos)', host: 'falar com a Mirela (reservados)', bar: 'pedir uma taça', comp: 'falar com ' + T.name, cap: 'falar com o capanga (ver a Dama)' }[T.menu]); }; Nae.gancho('velHint', 'veludo.velHint-veludo2', function (next, ...a) { return W.apply(this, a); }, 7500); }
/* altura e direção de quem fica parado (palco, estrado da banda, reservados) */
if (typeof G !== 'undefined') setInterval(() => { if (!G.npcs) return; for (const T of VEL_STAFF) { if (T.b !== 'velvet') continue; const e = G.npcs[T.id]; if (!e) continue; if (T.z) e.z = T.z; if (T.dir != null && !e.npWalk) e.dir = T.id === 'vl_ysolde' && (e.fl || 0) === 0 ? 7 : T.dir; } }, 400);
VL_YSOLDE_Z = 0;
function vlHostMenu(m) { const st = { livre: 'livre', seu: '<b>seu</b>', ocupado: 'ocupado', lorde: 'de um lorde' };
  const rows = m.booths.map(q => '<button class="est-btn" data-bo="' + q.c + '"' + (q.st !== 'livre' || !m.open || m.mine != null ? ' disabled' : '') + '><span style="color:' + VL_BC[q.c] + '">●</span> ' + q.n + ' (' + (q.c < 3 ? 'frente do palco' : 'fundo') + ')<small>' + q.p + ' de ouro · ' + st[q.st] + '</small></button>').join('');
  const cl = m.closed ? (m.closed.by === 'l' ? '<div class="est-cost"><b>Esta noite a casa é de ' + m.closed.name + '.</b> Só entra quem tem título ou é bem-visto pela casa dele.</div>' : '<div class="est-cost"><b>Esta noite a casa está fechada para os convidados de ' + m.closed.name + '.</b></div>') : '';
  const own = m.closed && m.closed.mine ? '<div class="vel-sub">Seus convidados (nomes separados por vírgula)</div><input id="vl-g" class="vel-in" maxlength="160" value="' + (m.closed.guests || []).join(', ').replace(/"/g, '') + '"><div class="tq-btns"><button class="est-btn" data-gs>Atualizar a lista</button></div>' : '';
  const close = m.canClose ? '<div class="vel-sub">Fechar a casa esta noite</div><div class="est-cost">Com título, a casa pode ser sua por uma noite: só entram você e os convidados.</div><input id="vl-g" class="vel-in" maxlength="160" placeholder="Convidados: nomes separados por vírgula"><div class="tq-btns"><button class="est-btn" data-cl>Fechar a casa<small>' + m.closeCost + ' de ouro</small></button></div>' : '';
  const d = velPanel('Casa de Veludo', '<div class="est-cost">“Seja bem-vindo. Aqui dentro o mundo lá fora não entra.”<br><br>A casa recebe das ' + VL_OPEN[0] + 'h ao meio-dia (fecha das 12h às 18h; os lordes chegam às ' + m.hours[0] + 'h e alguns varam a madrugada). <b>Show</b> das dançarinas das ' + m.show[0] + 'h à meia-noite' + (m.on ? ' (agora)' : '') + ': quem assiste ' + VL_SHOW_SECS + ' s sai <b>Animado</b>' + (m.seen ? ' (você já viu hoje)' : '') + '. A Dama Ysolde sobe ao salão das ' + m.ysH[0] + 'h às ' + m.ysH[1] + 'h' + (m.ys ? ' (está aqui agora)' : '') + '; nos outros horários, fale com o capanga da escada. Taça no balcão: ' + m.wine + ' de ouro; companhia: ' + m.comp + '.</div>' + cl +
    '<div class="vel-sub">Reservados' + (m.full ? ' (casa cheia)' : '') + (m.open ? '' : ' (abrem às ' + VL_OPEN[0] + 'h)') + '</div><div class="tq-btns vel-booths">' + rows + '</div>' + own + close);
  velBtn(d, '[data-bo]', b => ({ a: 'booth', c: +b.dataset.bo })); velBtn(d, '[data-cl]', () => ({ a: 'close', g: ($('vl-g') || {}).value || '' })); velBtn(d, '[data-gs]', () => ({ a: 'guests', g: ($('vl-g') || {}).value || '' })); }
function vlCapMenu(m) { const d = velPanel(m.name, '<div class="est-cost">“A Dama não recebe qualquer um.”<br><br>' + (m.up ? 'A Dama Ysolde está no salão agora (das ' + m.ysH[0] + 'h às ' + m.ysH[1] + 'h).' : m.ok ? 'Você já tem licença para descer ao escritório.' : 'O escritório da Dama fica no porão. O capanga pode avisá-la e deixar você descer (só o escritório, por 10 minutos).') + '</div>' + (m.up || m.ok ? '' : '<div class="tq-btns"><button class="est-btn" data-dn>Pedir para ver a Dama</button></div>')); velBtn(d, '[data-dn]', { a: 'down' }); }
if (typeof velShowMenu === 'function') { Nae.gancho('velShowMenu', 'veludo.velShowMenu-veludo2', function (next, m) { if (m.k === 'host2') return vlHostMenu(m); if (m.k === 'cap') return vlCapMenu(m); return next(m); }, 7500); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2', function (next, m, now) {
  if (m.t === 'velfx' && m.k === 'sit') { setTimeout(() => { if (typeof sitDown === 'function' && WORLD.seats[m.s]) sitDown(m.s); }, 250); return true; }
  if (m.t === 'velfx' && m.k === 'stand') { if (typeof standUp === 'function' && G.me && G.me.sit) standUp(); return true; }
  return next(m, now); }, 7500); }

// ============================================================
//  CASA DE VELUDO (versão 2): os quartos do 1º e do 2º andar e o elevador
//  Sobe-se pelo elevador de latão (a ascensorista leva ao andar). A subida é livre, mas quem é pego num andar
//  sem motivo (sem quarto ali, sem companhia) arruma problema com o capanga do andar.
//  Quarto por noite (100, com a Mirela): cama para dormir (descanso de pousada) e chá ou vinho servidos pela criada.
//  Companhia: Lis ou Dália sobem com o cliente e entram num quarto livre; com os 6 ocupados, ela pede para esperar.
// ============================================================
const VL_ROOM = { price: 100, tea: 10, wine: 15, visit: 900000, girlAway: 60000 };
const VL_RSPOT = { 1: { p: [2.5, 1.5], g: [2.5, 0.55], u: [0, 4] }, 2: { p: [6.5, 1.5], g: [7.5, 0.55], u: [4, 9] }, 3: { p: [9.5, 1.5], g: [10.5, 1.5], u: [9, 13] } };   /* onde o cliente e a moça ficam em cada quarto (1 a 3, da esquerda para a direita) */
VEL_STAFF.push(
  { id: 'vl_lift', b: 'velvet', kind: 'vl_liftg', name: 'Lan, a ascensorista', at: [9.6, 2.5], dir: 1 },
  { id: 'vl_c7', b: 'velvet', kind: 'vl_cap', name: 'Fei, capanga do 1º andar', at: [1.5, 8.6], fl: 1, dir: 1, cap: 1 },
  { id: 'vl_c8', b: 'velvet', kind: 'vl_cap', name: 'Lei, capanga do 2º andar', at: [11.5, 9.2], fl: 2, dir: 5, cap: 1 });
{ Nae.gancho('vlPost', 'veludo.vlPost-veludo2', function (next, T) { const A = typeof S !== 'undefined' && S.vlAway && S.vlAway[T.id]; if (A && Date.now() < A.until) return A; return next(T); }, 7500); }

// ---------------- SERVIDOR ----------------
function vlRooms() { const bi = vlBi(), out = []; BEDS.forEach((b, i) => { if (b.vlRoom && b.vlRoom !== 'suite' && b.bi === bi) out.push({ k: b.vlRoom, fl: b.fl, n: +b.vlRoom % 100, bed: i }); }); return out; }
function vlRoomRec() { const R = velRec(), d = estDay(); if (!R.rooms || R.rooms.d !== d) R.rooms = { d, own: {} }; return R.rooms; }
function vlRoomOf(p) { const O = vlRoomRec().own, k = estOwner(p); for (const r in O) if (O[r] === k) return r; return null; }
function vlRoomFree(k) { return !vlRoomRec().own[k] && !(S.vlUse && Date.now() < (S.vlUse[k] || 0)); }
function vlRoomAt(p) { const fl = p.fl || 0; if (fl < 1 || p.fb !== vlBi()) return null; const b = velB('velvet'), [u, v] = worldToLocal(b, p.x, p.y); if (v > 2) return null; for (const n of [1, 2, 3]) { const R = VL_RSPOT[n].u; if (u >= R[0] && u < R[1]) return String(fl * 100 + n); } return null; }
function vlVisitOk(p, k) { return !!p.vlVisit && Date.now() < p.vlVisit.until && (k == null || p.vlVisit.k === k); }
function vlBedOk(p, bed) { return !!p.dev || bed.vlRoom === vlRoomOf(p) || vlVisitOk(p, bed.vlRoom); }
function vlBedRest(p) { const b = BEDS[p.sleep]; return !!b && !!b.vlRoom && vlBedOk(p, b); }
function vlToRoom(p, k) { const b = velB('velvet'), bi = vlBi(), fl = +k[0], S0 = VL_RSPOT[+k % 100], [x, y] = localToWorld(b, S0.p[0], S0.p[1]); p.x = x; p.y = y; p.fl = fl; p.fb = bi; p.sit = null; p.walking = false; if (p.atk) p.atk = null; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl, fb: bi }); }
/* andares de cima: quem não tem motivo arruma problema com o capanga do andar */
const VL_LINES2 = { up: ['Ei, você. Este andar é só para quem tem quarto aqui.', 'Desça agora, ou eu desço você.'], room: ['Esse quarto não é seu.', 'Fora do quarto alheio. Já.'] };
function vlUpGuard(p, now) { const fl = p.fl || 0; if (fl < 1 || p.dev) return false; const b = velB('velvet'), mine = vlRoomOf(p), vis = vlVisitOk(p) ? p.vlVisit.k : null, here = vlRoomAt(p);
  if (here && here !== mine && here !== vis) { vlWarn(p, 'room', now, VL_LINES2.room, 'Quem entra no quarto dos outros sai pela porta da frente.'); return true; }
  const reason = (mine && +mine[0] === fl) || (vis && +vis[0] === fl); if (reason) return false;
  const [ax, ay] = localToWorld(b, 10.5, 3.5); if (dist(p.x, p.y, ax, ay) < 1.6) return false;   /* saindo do elevador: ainda dá para voltar */
  vlWarn(p, 'up', now, VL_LINES2.up, 'Curioso demais. Lá fora você passeia.'); return true; }
{ Nae.gancho('vlGuard', 'veludo.vlGuard-veludo2', function (next, now) { next(now); for (const p of Object.values(S.players)) if (vlInside2(p) && !p.downed) vlUpGuard(p, now); }, 7500); }
function vlInside2(p) { const b = velB('velvet'); return !!b && (p.fl || 0) > 0 && p.fb === vlBi() && p.x >= b.x - 0.5 && p.x < b.x + b.w - 0.5 && p.y >= b.y - 0.5 && p.y < b.y + b.h - 0.5; }
{ Nae.gancho('vlInside', 'veludo.vlInside-veludo2', function (next, p) { return next(p) || vlInside2(p); }, 7500); }
/* a moça volta ao salão depois de um tempo */
function vlAwayTick(now) { if (!S.vlAway) return; for (const id in S.vlAway) if (now >= S.vlAway[id].until) delete S.vlAway[id]; }
{ Nae.gancho('velTick', 'veludo.mocas-voltam', function (next, now) { next(now); try { vlAwayTick(now); } catch (e) { } }, 7510); }
{ Nae.gancho('velMenu', 'veludo.quartos', function (next, p, T, n) { if (T.menu !== 'host') return next(p, T, n); next(p, T, n);
  const mine = vlRoomOf(p); Net.toOne(p.id, { t: 'velrooms', price: VL_ROOM.price, mine, rooms: vlRooms().map(r => ({ k: r.k, fl: r.fl, st: r.k === mine ? 'seu' : vlRoomFree(r.k) ? 'livre' : 'ocupado' })) }); }, 7310); }
{ Nae.gancho('velMsg', 'veludo.quartos', function (next, p, m) { const now = Date.now(); if (p.downed || p.vlRest) return;
  if (m.a === 'room') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, 'Esta noite a casa é de ' + C.name + '. Só para convidados.'); return; } }
    if (vlRoomOf(p)) { empSay(n, 'O quarto ' + vlRoomOf(p) + ' já é seu até o meio-dia.'); return; } const r = vlRooms().find(q => (m.k ? q.k === m.k : true) && vlRoomFree(q.k)); if (!r) { empSay(n, 'Os quartos estão todos ocupados esta noite.'); return; }
    if ((p.gold || 0) < VL_ROOM.price) { empSay(n, 'O quarto custa ' + VL_ROOM.price + ' de ouro por noite.'); return; }
    p.gold -= VL_ROOM.price; vlRoomRec().own[r.k] = estOwner(p); if (typeof estateSave === 'function') estateSave(); empSay(n, 'O quarto ' + r.k + ' é seu até o meio-dia. A Lan leva você no elevador; peça chá ou vinho na mesinha do quarto.');
    tell(p, 'Quarto ' + r.k + ' (' + r.fl + 'º andar) alugado por ' + VL_ROOM.price + ' de ouro, até o meio-dia. Suba pelo elevador de latão, na parede leste. Dormir na cama dá Bem descansado, como na pousada.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'company') { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (!n) return;
    const L = (p.vlGirl || []).filter(t => now - t < 60000); if (L.length >= 9) return next(p, m);
    if ((p.gold || 0) < VL_COMPANY) return next(p, m);
    const own = vlRoomOf(p), r = own ? vlRooms().find(q => q.k === own) : vlRooms().find(q => vlRoomFree(q.k)); if (!r) { empSay(n, 'Os quartos estão todos ocupados. Espere um pouco comigo, querido.'); return; }
    p.gold -= VL_COMPANY; S.vlUse = S.vlUse || {}; S.vlUse[r.k] = now + 90000; p.vlVisit = { k: r.k, until: now + VL_ROOM.visit };
    const b = velB('velvet'), S0 = VL_RSPOT[r.n]; S.vlAway = S.vlAway || {}; S.vlAway[T.id] = { at: S0.g, fl: r.fl, sit: 0, dir: 7, until: now + VL_ROOM.girlAway };
    { const [gx, gy] = localToWorld(b, S0.g[0], S0.g[1]); n.x = gx; n.y = gy; n.fl = r.fl; n.fb = vlBi(); n.sitting = 0; }
    vlToRoom(p, r.k); p.vlRest = { until: now + 6000, who: T.name }; empSay(n, 'Venha. O quarto ' + r.k + ' está livre, lá em cima ninguém nos incomoda.');
    Net.toOne(p.id, { t: 'velfx', k: 'fade', who: T.name, ms: 6000 }); sendStat(p); return; }
  if (m.a === 'talk' && m.id === 'vl_tea') { const k = vlRoomAt(p); if (!k || (k !== vlRoomOf(p) && !vlVisitOk(p, k))) { tell(p, 'Só quem está no próprio quarto pode pedir à criada.'); return; } Net.toOne(p.id, { t: 'velmenu', k: 'tea', room: k, tea: VL_ROOM.tea, wine: VL_ROOM.wine }); return; }
  if (m.a === 'tea') { const k = vlRoomAt(p), w = m.w === 'wine' ? 'wine' : 'tea', cost = VL_ROOM[w]; if (!k || (k !== vlRoomOf(p) && !vlVisitOk(p, k)) || p.vlTeaT > now) return; if ((p.gold || 0) < cost) { tell(p, 'A bandeja custa ' + cost + ' de ouro.'); return; }
    p.gold -= cost; p.vlTeaT = now + 9000; const b = velB('velvet'), S0 = VL_RSPOT[+k % 100], [mx, my] = localToWorld(b, S0.p[0] + 0.6, 2.6), id = 'vl_maid' + k;
    if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: +k[0], fb: vlBi(), hp: 100, maxHp: 100, downed: null, dead: false, dir: 3 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, w === 'tea' ? 'Chá de jasmim, bem quente. Com licença.' : 'Vinho de arroz da adega da Dama. Com licença.'); if (S.players[p.id]) { if (w === 'tea') { p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 60); p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.1)); p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, 'A criada serve o chá de jasmim: fôlego e um pouco de vida de volta, e o corpo aquecido.'); }
      else { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 30000; p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, 'A criada serve o vinho de arroz: mata a sede, devolve fôlego e sobe um pouco à cabeça.'); } sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); tell(p, 'Você toca a sineta. A criada já sobe com a bandeja (' + cost + ' de ouro).'); sendStat(p); return; }
  return next(p, m); }, 7510); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_liftg = () => Object.assign(heroLook('mage', 'adept', '#8a1418'), { armor: 'robe', body: tone('#8a1418'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), trim: tone('#d4a94a'), head: 'none', hair: tone('#121010'), hairStyle: 'bun', skin: tone('#e8c4a4'), weapon: null, cape: false, capeTone: null, shield: null });
  NPC_LOOKS.vl_maid = () => Object.assign(heroLook('mage', 'adept', '#1a1a1e'), { armor: 'robe', body: tone('#1a1a1e'), body2: tone('#f0ece4'), accent: tone('#f0ece4'), trim: tone('#f0ece4'), head: 'none', hair: tone('#1a1414'), hairStyle: 'braid', skin: tone('#d8a880'), weapon: null, cape: false, capeTone: null, shield: null });
  if (typeof FEM_KINDS !== 'undefined') { FEM_KINDS.add('vl_liftg'); FEM_KINDS.add('vl_maid'); } if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_liftg: 'mage', vl_maid: 'mage' }); }
{ Nae.gancho('velNear', 'veludo.velNear-veludo2-2', function (next) { const T = next(); if (T) return T; const me = G.me; if (!me || me.downed || !(me.fl > 0)) return null; const b = BUILDINGS[me.fb]; if (!b || b.deco !== 'velvet') return null;
  for (const f of interiorLayout(b, me.fl).F) if (f.t === 'vtea') { const [x, y] = localToWorld(b, f.i + 0.5, f.j + 0.5); if (Math.hypot(x - me.x, y - me.y) < 1.4) return { id: 'vl_tea', menu: 'tea', name: 'a sineta' }; } return null; }, 7510); }
{ Nae.gancho('velHint', 'veludo.velHint-veludo2-2', function (next) { const T = velNear(); if (T && T.menu === 'tea') return 'F: tocar a sineta (chá ou vinho)'; return next(); }, 7510); }
if (typeof liftFloorName === 'function') { Nae.gancho('liftFloorName', 'veludo.liftFloorName-veludo2', function (next, b, f) { if (b.deco === 'velvet') return f === 0 ? 'Térreo — salão, palco e saída' : f + 'º andar — quartos ' + (f * 100 + 1) + ' a ' + (f * 100 + 3); return next(b, f); }, 7500); }
function vlTeaMenu(m) { const d = velPanel('Quarto ' + m.room, '<div class="est-cost">Uma sineta de latão na mesinha chama a criada.</div><div class="tq-btns"><button class="est-btn" data-tw="tea">Chá de jasmim<small>' + m.tea + ' de ouro · fôlego, um pouco de vida, aquece</small></button><button class="est-btn" data-tw="wine">Vinho de arroz<small>' + m.wine + ' de ouro · mata a sede, fôlego, sobe à cabeça</small></button></div>'); velBtn(d, '[data-tw]', b => ({ a: 'tea', w: b.dataset.tw })); }
function vlRoomsBox(m) { const d = $('tequip'); if (!d || !d.classList.contains('vel-panel')) return; let box = d.querySelector('.vel-rooms'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-rooms';
  const st = { livre: 'livre', seu: '<b>seu</b>', ocupado: 'ocupado' };
  box.innerHTML = '<div class="vel-sub">Quartos (até o meio-dia)</div><div class="est-cost">Cama para dormir (Bem descansado, como na pousada) e chá ou vinho servidos no quarto. Suba pelo elevador. As companhias também usam os quartos.</div><div class="tq-btns vel-booths">' + m.rooms.map(r => '<button class="est-btn" data-rm="' + r.k + '"' + (r.st !== 'livre' || m.mine ? ' disabled' : '') + '>Quarto ' + r.k + ' (' + r.fl + 'º andar)<small>' + m.price + ' de ouro · ' + st[r.st] + '</small></button>').join('') + '</div>';
  d.appendChild(box); velBtn(d, '[data-rm]', b => ({ a: 'room', k: b.dataset.rm })); }
if (typeof velShowMenu === 'function') { Nae.gancho('velShowMenu', 'veludo.velShowMenu-veludo2-2', function (next, m) { if (m.k === 'tea') return vlTeaMenu(m); return next(m); }, 7510); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2-2', function (next, m, now) { if (m.t === 'velrooms') { vlRoomsBox(m); return true; } return next(m, now); }, 7510); }

// ============================================================
//  CASA DE VELUDO (versão 3): a suíte master, o número da serpente e o pregoeiro
//  Suíte (3º andar inteiro, 800 por noite com a Mirela): cama de lua (Bem descansado de 30 min), companhia inclusa,
//  prestígio com a nobreza e a cidade inteira fica sabendo; até 3 convidados; varanda para a rua. Algumas noites é de um lorde.
//  Número da serpente (23h à meia-noite): a Jin Ling dança com a píton, Safira e Âmbar viram coro, luz verde no palco;
//  quem assiste 15 s sai Hipnotizado (+12% de experiência e mais sorte por 20 min), uma vez por noite.
//  Pregoeiro (19h à meia-noite) na rua, em frente ao portão: chama quem passa e anuncia a noite.
// ============================================================
const VL_SUITE = { price: 800, guests: 3, rest: 1800000, rep: 3, spotP: [6.5, 2.5], spotG: [7.6, 2.5] }, VL_SERP = [23, 24], VL_SERP_SECS = 15;
VEL_STAFF.push(
  { id: 'vl_c9', b: 'velvet', kind: 'vl_cap', name: 'Bai, capanga da suíte', at: [10.5, 9.5], fl: 3, dir: 5, cap: 1 },
  { id: 'vl_serp', b: 'velvet', kind: 'vl_serpd', name: 'Jin Ling, a Dança da Serpente', at: [6.5, 4.4], z: 0.054, dir: 7, serp: 1 },
  { id: 'vl_crier', b: 'velvet', kind: 'vl_crier', name: 'Wu, o pregoeiro', at: [4.4, 11.9], dir: 7, crier: 1 });
const vlSerpOn = () => { const h = empHour(); return h >= VL_SERP[0] && h < VL_SERP[1]; };
const vlCrierOn = () => { const h = empHour(); return h >= 19 && h < 24; };
{ Nae.gancho('vlPost', 'veludo.vlPost-veludo2-2', function (next, T) { if (vlSerpOn() && (T.id === 'vl_d1' || T.id === 'vl_d2')) return { at: T.id === 'vl_d1' ? [5.55, 4.0] : [7.45, 4.0], fl: 0, sit: 0, dir: 7 }; return next(T); }, 7510); }   /* no número da serpente as duas viram coro */
/* staff que só aparece em certas horas (a atração à meia-noite, o pregoeiro à noite) */
{ Nae.gancho('velSpawn', 'veludo.velSpawn-veludo2-2', function (next) { const show = next(); const b = velB('velvet'); if (!b) return show; const bi = vlBi();
  for (const T of VEL_STAFF) { if (!T.serp && !T.crier) continue; const on = T.serp ? vlSerpOn() : vlCrierOn(), n = S.npcs[T.id];
    if (!on && n) visGone(n); else if (on && !n) { const [x, y] = localToWorld(b, T.at[0], T.at[1]), v = { id: T.id, kind: T.kind, name: T.name, transient: true, court: 'praz', x, y, z: 0, fl: 0, fb: -1, hp: 300, maxHp: 300, downed: null, dead: false, dir: T.dir || 0 }; S.npcs[v.id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); } }
  return show; }, 7510); }

// ---------------- SERVIDOR ----------------
function vlSuiteLord() { const d = estDay(); if (vlHash(d, 77) >= 0.2) return null; const h = HOUSES[Math.floor(vlHash(d, 78) * HOUSES.length)]; return h && (!hRec().st[h.id] || !hRec().st[h.id].extinct) ? h : null; }
function vlSuiteRec() { const R = velRec(), d = estDay(); if (!R.suite || R.suite.d !== d) R.suite = { d, own: null, n: '', g: [] }; return R.suite; }
const vlSuiteOwn = p => vlSuiteRec().own === estOwner(p);
const vlSuiteGuest = p => vlSuiteRec().own && vlSuiteRec().g.includes(String(p.name || '').trim().toLowerCase());
{ Nae.gancho('vlBedOk', 'veludo.vlBedOk-veludo2', function (next, p, bed) { if (bed.vlRoom === 'suite') return !!p.dev || vlSuiteOwn(p) || vlVisitOk(p, 'suite'); return next(p, bed); }, 7500); }
{ Nae.gancho('vlRoomAt', 'veludo.vlRoomAt-veludo2', function (next, p) { if ((p.fl || 0) >= 3) return null; return next(p); }, 7500); }
/* 3º andar: só o hóspede, os convidados dele e quem sobe com a companhia */
{ Nae.gancho('vlUpGuard', 'veludo.vlUpGuard-veludo2', function (next, p, now) { if ((p.fl || 0) !== 3) return next(p, now); if (p.dev || vlSuiteOwn(p) || vlSuiteGuest(p) || vlVisitOk(p, 'suite')) return false;
  const b = velB('velvet'), [ax, ay] = localToWorld(b, 10.5, 3.5); if (dist(p.x, p.y, ax, ay) < 1.6) return false; vlWarn(p, 'up', now, ['A suíte tem dono esta noite. Volte para o elevador.', 'Última vez: desça.'], 'Penetra na suíte sai pela porta da frente.'); return true; }, 7500); }
/* número da serpente e descanso da suíte */
function vlSerpTick(now) { const R = velRec(), day = estDay(), on = vlSerpOn(); R.hypno = R.hypno || {};
  if (on && now - (S.vlSerpA || 0) > 3000) { S.vlSerpA = now; const n = S.npcs.vl_serp; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'dance', ms: 3200 }); }
  for (const p of Object.values(S.players)) {
    if (on && velIn(p, 'velvet') && !p.vlRest && R.hypno[estOwner(p)] !== day) { p.vlSerp = (p.vlSerp || 0) + 0.5; if (p.vlSerp >= VL_SERP_SECS) { p.vlSerp = 0; R.hypno[estOwner(p)] = day; p.buffs.hypno = now + 1200000; tell(p, 'A Jin Ling e a píton dançam como uma coisa só. Você sai Hipnotizado por 20 minutos (+12% de experiência e um pouco mais de sorte).'); sendStat(p); } }
    else if (!on || !velIn(p, 'velvet')) p.vlSerp = 0;
    if (p.sleep != null && BEDS[p.sleep] && BEDS[p.sleep].vlRoom === 'suite' && vlBedOk(p, BEDS[p.sleep])) { p.vlSuiteZ = (p.vlSuiteZ || 0) + 0.5; if (p.vlSuiteZ >= 20 && !(p.buffs.rested > now + VL_SUITE.rest - 120000)) { p.buffs.rested = now + VL_SUITE.rest; tell(p, 'Você dorme na cama de lua da suíte: Bem descansado por 30 minutos.'); sendStat(p); } } else p.vlSuiteZ = 0; } }
/* pregoeiro: chama quem passa, com o que acontece na casa esta noite */
function vlCrierLine() { const h = empHour(), C = vlClosed(), B = [0, 1, 2, 3, 4, 5].filter(c => vlBoothSt(c, null) === 'livre').length, L = vlSuiteLord(), su = vlSuiteRec().own;
  const o = ['Casa de Veludo! Vinho doce, música e as moças mais bonitas de Nae!', 'Entre, senhor, entre! Aqui dentro o mundo lá fora não entra!'];
  if (C) o.push(C.by === 'l' ? 'Esta noite a casa é d' + (/^(Lady|Dama)/.test(C.name) ? 'a ' : 'o ') + C.name + '! Só para convidados!' : 'Casa fechada esta noite: festa particular de ' + C.name + '!');
  else { if (h < VL_SHOW[0]) o.push('Às ' + VL_SHOW[0] + 'h as dançarinas sobem ao palco!'); else o.push('As dançarinas já estão no palco! Venha ver!'); o.push('À meia-noite, a Dança da Serpente! Uma vez por noite, e ninguém esquece!'); o.push(B ? 'Ainda temos ' + B + (B > 1 ? ' reservados livres' : ' reservado livre') + ', com garrafa da casa!' : 'Casa cheia esta noite! Mas sempre cabe mais um no balcão!'); o.push(L ? 'A suíte esta noite é d' + (/^(Lady|Dama)/.test(L.lord) ? 'a ' : 'o ') + L.lord + '!' : su ? 'A suíte já tem hóspede esta noite. Quem será?' : 'A suíte com varanda está livre! Para quem pode!'); }
  return o[Math.floor(Math.random() * o.length)]; }
function vlCrierTick(now) { const n = S.npcs.vl_crier; if (!n || now - (S.vlCrierT || 0) < 14000) return; S.vlCrierT = now; empSay(n, vlCrierLine()); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'talk', txt: '', ms: 1 }); }
{ Nae.gancho('velTick', 'veludo.serpente-e-pregoeiro', function (next, now) { const run = S.estate && now - (S.velT || 0) >= 500; next(now); if (!run) return; try { vlSerpTick(now); vlCrierTick(now); } catch (e) { console.warn('veludo3', e); } }, 7520); }
/* menu da Mirela: a suíte junto dos quartos */
{ Nae.gancho('velMenu', 'veludo.suite', function (next, p, T, n) { next(p, T, n); if (T.menu !== 'host') return; const S0 = vlSuiteRec(), L = vlSuiteLord(), mine = vlSuiteOwn(p);
  Net.toOne(p.id, { t: 'velsuite', price: VL_SUITE.price, st: mine ? 'seu' : L ? 'lorde' : S0.own ? 'ocupado' : 'livre', lord: L ? L.lord : null, guests: mine ? S0.g : undefined, max: VL_SUITE.guests }); }, 7320); }
{ Nae.gancho('velMsg', 'veludo.suite', function (next, p, m) { const now = Date.now(); if (p.downed || p.vlRest) return;
  if (m.a === 'suite') { const n = velStaffNear(p, 'vl_mirela'); if (!n) return; { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, 'Esta noite a casa é de ' + C.name + '. Só para convidados.'); return; } }
    const S0 = vlSuiteRec(), L = vlSuiteLord(); if (L) { empSay(n, 'Esta noite a suíte é d' + (/^(Lady|Dama)/.test(L.lord) ? 'a ' : 'o ') + L.lord + '.'); return; } if (S0.own) { empSay(n, S0.own === estOwner(p) ? 'A suíte já é sua, querido.' : 'A suíte já tem hóspede esta noite.'); return; }
    if ((p.gold || 0) < VL_SUITE.price) { empSay(n, 'A suíte custa ' + VL_SUITE.price + ' de ouro por noite. Com companhia, varanda e o melhor da casa.'); return; }
    p.gold -= VL_SUITE.price; S0.own = estOwner(p); S0.n = p.name; S0.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL_SUITE.guests); if (typeof estateSave === 'function') estateSave();
    empSay(n, 'A suíte é sua até o meio-dia. A Lan leva você ao 3º andar. Quando quiser companhia, é só chamar uma das meninas: está incluída.');
    tell(p, 'Suíte master alugada por ' + VL_SUITE.price + ' de ouro, até o meio-dia: 3º andar inteiro, cama de lua (Bem descansado de 30 min), banheira, sala, varanda para a rua e companhia incluída.' + (S0.g.length ? ' Convidados: ' + S0.g.join(', ') + '.' : ''));
    if (typeof repAdd === 'function') { repAdd(p, 'nobres', VL_SUITE.rep, 'alugou a suíte da Casa de Veludo'); }
    for (const q of Object.values(S.players)) if (q.id !== p.id) tell(q, 'Corre na cidade: ' + p.name + ' alugou a suíte da Casa de Veludo esta noite. Gente de muito ouro.'); sendStat(p); velMenu(p, VEL_STAFF.find(t => t.id === 'vl_mirela'), n); return; }
  if (m.a === 'sguests') { const n = velStaffNear(p, 'vl_mirela'), S0 = vlSuiteRec(); if (!n || S0.own !== estOwner(p)) return; S0.g = String(m.g || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).slice(0, VL_SUITE.guests); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Anotado. O Bai deixa subir os seus convidados.'); return; }
  if (m.a === 'company' && vlSuiteOwn(p)) { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (!n) return; const b = velB('velvet');
    p.vlVisit = { k: 'suite', until: now + VL_ROOM.visit }; S.vlAway = S.vlAway || {}; S.vlAway[T.id] = { at: VL_SUITE.spotG, fl: 3, sit: 0, dir: 7, until: now + VL_ROOM.girlAway };
    { const [gx, gy] = localToWorld(b, VL_SUITE.spotG[0], VL_SUITE.spotG[1]); n.x = gx; n.y = gy; n.fl = 3; n.fb = vlBi(); n.sitting = 0; }
    const [x, y] = localToWorld(b, VL_SUITE.spotP[0], VL_SUITE.spotP[1]); p.x = x; p.y = y; p.fl = 3; p.fb = vlBi(); p.sit = null; p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 3, fb: vlBi() });
    p.vlRest = { until: now + 6000, who: T.name }; empSay(n, 'A suíte? Que honra. Venha, querido.'); Net.toOne(p.id, { t: 'velfx', k: 'fade', who: T.name, ms: 6000 }); tell(p, 'A companhia está incluída na suíte.'); return; }
  if (m.a === 'talk' && m.id === 'vl_tea' && (p.fl || 0) === 3) { if (!vlSuiteOwn(p) && !vlSuiteGuest(p) && !vlVisitOk(p, 'suite')) return; Net.toOne(p.id, { t: 'velmenu', k: 'tea', room: 'suíte', tea: VL_ROOM.tea, wine: VL_ROOM.wine }); return; }
  if (m.a === 'tea' && (p.fl || 0) === 3) { const w = m.w === 'wine' ? 'wine' : 'tea', cost = VL_ROOM[w]; if ((!vlSuiteOwn(p) && !vlSuiteGuest(p) && !vlVisitOk(p, 'suite')) || p.vlTeaT > now) return; if ((p.gold || 0) < cost) { tell(p, 'A bandeja custa ' + cost + ' de ouro.'); return; }
    p.gold -= cost; p.vlTeaT = now + 9000; const b = velB('velvet'), [mx, my] = localToWorld(b, 2.3, 6.6), id = 'vl_maidS';
    if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: 3, fb: vlBi(), hp: 100, maxHp: 100, downed: null, dead: false, dir: 5 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, 'Para a suíte, o melhor da adega. Com licença.'); if (S.players[p.id]) { if (w === 'tea') { p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 60); p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.1)); } else { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 30000; } p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 180000); tell(p, w === 'tea' ? 'A criada serve o chá de jasmim na sala da suíte.' : 'A criada serve o vinho de arroz na sala da suíte.'); sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); tell(p, 'Você toca a sineta. A criada já sobe com a bandeja (' + cost + ' de ouro).'); sendStat(p); return; }
  return next(p, m); }, 7520); }

// ---------------- CLIENTE ----------------
if (typeof BUFF_NAMES !== 'undefined') BUFF_NAMES.hypno = 'Hipnotizado (+12% de experiência, mais sorte)';
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  NPC_LOOKS.vl_serpd = () => Object.assign(heroLook('mage', 'adept', '#1e5a32'), { armor: 'robe', body: tone('#1e5a32'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), trim: tone('#e2c060'), head: 'none', hair: tone('#0e0c0c'), hairStyle: 'long', skin: tone('#e0b890'), weapon: null, cape: false, capeTone: null, shield: null, barefoot: true });
  NPC_LOOKS.vl_crier = () => Object.assign(heroLook('archer', 'scout', '#8a1418'), { armor: 'vest', body: tone('#8a1418'), body2: tone('#d4a94a'), accent: tone('#d4a94a'), legs: tone('#1a1414'), head: 'none', hair: tone('#1a1414'), hairStyle: 'short', beard: tone('#1a1414'), weapon: null, quiver: false, shield: null });
  if (typeof FEM_KINDS !== 'undefined') FEM_KINDS.add('vl_serpd'); if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_serpd: 'mage', vl_crier: 'archer' }); }
/* a píton nos ombros da Jin Ling: um corpo de escamas verde e ouro que ondula em volta dela */
function vlDrawSerpent(ctx) { if (!G.npcs || !G.view) return; const e = G.npcs.vl_serp; if (!e || (G.me && (G.me.fl || 0) !== 0)) return; const p = iso(e.rx, e.ry), sx = p.sx + G.view.ox, sy = p.sy + G.view.oy - (e.z || 0) * FLOOR_PX - 26, t = performance.now() / 600;
  const pts = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 2.4 + t * 0.4, r = 7 + Math.sin(k * 0.5 + t) * 1.5; pts.push([sx + Math.cos(a) * r * 1.3, sy - 3 + Math.sin(a) * r * 0.45 + k * 0.35 + Math.sin(k * 0.7 + t * 2) * 1.2]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1e4a20'; ctx.lineWidth = 5.5; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
  ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.setLineDash([2, 3]); ctx.strokeStyle = '#d4b04a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
  const h = pts[pts.length - 1], hh = pts[pts.length - 2], ang = Math.atan2(h[1] - hh[1], h[0] - hh[0]); ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.fillStyle = '#2a5a2a'; ctx.beginPath(); ctx.ellipse(2, 0, 4.2, 2.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.arc(3.2, -1.2, 0.7, 0, 7); ctx.fill(); ctx.strokeStyle = '#c82020'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(8.5, 0.6); ctx.stroke(); ctx.restore(); }
/* luz verde no palco durante o número */
if (typeof luzMapDraw === 'function') { Nae.gancho('luzMapDraw', 'veludo.luzMapDraw-veludo2-2', function (next, ctx, vw, vh, day, now) { try { const e = G.npcs && G.npcs.vl_serp; if (e && G.view && G.me && !(G.me.fl || 0)) { const p = iso(e.rx, e.ry); G.lights.push({ x: p.sx + G.view.ox, y: p.sy + G.view.oy - 40, r: 90, rt: 3.5, c: '80,255,140', a: 0.85, flick: 0 }); } } catch (er) { } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 7510); }
function vlSuiteBox(m) { const d = $('tequip'); if (!d || !d.classList.contains('vel-panel')) return; let box = d.querySelector('.vel-suite'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-suite';
  const st = { livre: 'livre', seu: '<b>sua esta noite</b>', ocupado: 'já tem hóspede', lorde: 'de ' + (m.lord || 'um lorde') + ' esta noite' };
  box.innerHTML = '<div class="vel-sub">Suíte master (3º andar)</div><div class="est-cost">O andar inteiro: cama de lua (Bem descansado de 30 min), banheira de cobre, sala de estar, varanda para a rua e <b>companhia incluída</b>. Até ' + m.max + ' convidados. A cidade inteira fica sabendo. Agora: ' + st[m.st] + '.</div>' +
    (m.st === 'livre' ? '<input id="vl-sg" class="vel-in" maxlength="120" placeholder="Convidados (até ' + m.max + '): nomes separados por vírgula"><div class="tq-btns"><button class="est-btn" data-su>Alugar a suíte<small>' + m.price + ' de ouro, até o meio-dia</small></button></div>' : m.st === 'seu' ? '<input id="vl-sg" class="vel-in" maxlength="120" value="' + (m.guests || []).join(', ').replace(/"/g, '') + '"><div class="tq-btns"><button class="est-btn" data-sg>Atualizar convidados</button></div>' : '');
  d.appendChild(box); velBtn(d, '[data-su]', () => ({ a: 'suite', g: ($('vl-sg') || {}).value || '' })); velBtn(d, '[data-sg]', () => ({ a: 'sguests', g: ($('vl-sg') || {}).value || '' })); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo2-3', function (next, m, now) { if (m.t === 'velsuite') { vlSuiteBox(m); return true; } return next(m, now); }, 7520); }
{ Nae.gancho('velNear', 'veludo.velNear-veludo2-3', function (next) { const T = next(); if (T) return T; const me = G.me; if (!me || me.downed || (me.fl || 0) !== 3) return null; const b = BUILDINGS[me.fb]; if (!b || b.deco !== 'velvet') return null; const [x, y] = localToWorld(b, 1.5, 6.5); return Math.hypot(x - me.x, y - me.y) < 1.4 ? { id: 'vl_tea', menu: 'tea', name: 'a sineta' } : null; }, 7520); }
if (typeof liftFloorName === 'function') { Nae.gancho('liftFloorName', 'veludo.liftFloorName-veludo2-2', function (next, b, f) { if (b.deco === 'velvet' && f === 3) return '3º andar — Suíte master'; return next(b, f); }, 7510); }

// ############################################################
// ### antes js/veludo4.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  NOITES NO VELUDO (pedido de 26/11): mesas reservadas e ocupadas antes das 21h; as moças vêm às mesas
//  oferecer companhia (o cliente paga uma bebida para ela) e, aceitando, sentam e fazem sozinhas os gestos
//  de afeto (cabeça no ombro, abraçados, beijo no rosto, beijo, colo e beijo no colo). Também com os
//  clientes NPC dos reservados. Subir ao quarto sem tela escura: ela leva pela mão até o elevador, sobe
//  com a Lan e leva ao quarto; lá deitam abraçados, e ao levantar o cliente ganha o descanso.
// ============================================================
const VL4 = { drink: 20, drinkMs: 180000, rotMs: 20000, gapMs: 40000, talkN: 3, arrive: [60000, 120000], offerMs: 20000, declMs: 180000, speed: 1.8, guestUp: 0.25, guestUpMs: 180000, layMs: 15000, waitMs: 90000 };
const VL4_ROT = ['sLean', 'sHug', 'sKissF2', 'sLap', 'sKiss', 'sLapK'];
const VL4_LINES = { offer: ['Me paga uma bebida, querido?', 'Posso sentar com você? Uma bebida e eu fico.', 'Que mesa bonita. Me oferece uma taça?'], renew: ['Minha taça acabou… mais uma?', 'Mais uma bebida e eu fico mais um pouco.'], yes: ['Saúde, querido.', 'Hum, que gentil.', 'Assim eu gosto.'], no: ['Fica para outra hora.', 'Quem sabe mais tarde.', 'Tudo bem, querido.'] };
const vl4Pick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
const vl4Girls = () => VEL_STAFF.filter(T => T.menu === 'comp' && T.b === 'velvet');
function vl4Busy(id) { return (S.vlTable && S.vlTable[id]) || (S.vlEsc && S.vlEsc[id]) || (S.vlOffer && S.vlOffer[id]) || (S.vlAway && S.vlAway[id] && Date.now() < S.vlAway[id].until); }
function vl4BoothSeat(e) { const bi = vlBi(); return WORLD.seats.find(q => q.bi === bi && q.vb != null && !(q.fl || 0) && Math.abs(q.x - e.x) < 0.06 && Math.abs(q.y - e.y) < 0.06) || null; }
/* lugar livre no mesmo reservado, o mais perto de quem está sentado */
function vl4FreeSeat(e, c) { let best = -1, bd = 1e9; for (let k = 0; k < 8; k++) { const i = vlSeatOf(c, k); if (i < 0) break; const s = WORLD.seats[i], d = dist(s.x, s.y, e.x, e.y); if (d < 0.1 || d >= bd) continue;
  if (Object.values(S.players).some(o => dist(o.x, o.y, s.x, s.y) < 0.25)) continue; if (Object.values(S.npcs).some(n => !n.dead && n !== e && dist(n.x, n.y, s.x, s.y) < 0.25)) continue; if (Object.values(S.vlTable || {}).some(T => T.seat === i)) continue; bd = d; best = i; } return best; }
const vl4Loc = (x, y) => worldToLocal(velB('velvet'), x, y);
/* a moça fica onde o roteiro manda (oferecendo, sentada na mesa ou andando) */
if (typeof vlPost === 'function') { Nae.gancho('vlPost', 'veludo.vlPost-veludo4', function (next, T) { if (typeof S === 'undefined') return next(T); const n = S.npcs && S.npcs[T.id];
  if (S.vlEsc && S.vlEsc[T.id] && n) return { at: vl4Loc(n.x, n.y), fl: n.fl || 0, sit: 0, dir: n.dir || 0 };
  const Tb = S.vlTable && S.vlTable[T.id]; if (Tb && Tb.seat != null && WORLD.seats[Tb.seat]) { const s = WORLD.seats[Tb.seat], w = S.players[Tb.who] || S.npcs[Tb.who]; return { at: vl4Loc(s.x, s.y), fl: 0, sit: 1, dir: w ? dirFromVecS(w.x - s.x, w.y - s.y) : s.dir }; }   /* sentada virada para quem ela acompanha */
  const O = S.vlOffer && S.vlOffer[T.id]; if (O) return { at: O.at, fl: 0, sit: 0, dir: O.dir || 0 };
  return next(T); }, 8600); }
/* mesas antes das 21h: a Mirela aluga a qualquer hora em que estiver na entrada */
function vl4Early(fn) { const o = [VL_HOURS[0], VL_HOURS[1]]; VL_HOURS[0] = 0; VL_HOURS[1] = 24; try { return fn(); } finally { VL_HOURS[0] = o[0]; VL_HOURS[1] = o[1]; } }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.mesas-cedo', function (next, p, T, n) { if (T && T.menu === 'host') return vl4Early(() => next(p, T, n)); return next(p, T, n); }, 8400); }
/* NPC com NPC (moça com cliente da casa): a lista vai para os clientes desenharem o par */
function vl4NN() { const l = []; for (const g in S.vlTable || {}) { const T = S.vlTable[g]; if (T.npc && T.k && Date.now() < (T.kUntil || 0)) l.push([T.who, g, T.k, 'seat']); }
  for (const g in S.vlEsc || {}) { const E = S.vlEsc[g]; if (E.npc && E.hand) l.push([E.who, g, 'hand', 'stand']); } return l; }
function vl4SendNN(force) { const l = vl4NN(), key = JSON.stringify(l); if (!force && key === S._vl4NN) return; S._vl4NN = key; Net.toAll({ t: 'affnn', l }); }
/* fim da companhia na mesa */
/* o clima avança: conversa, mãos dadas, ombro, abraço, beijo no rosto, beijo e por fim o colo; entre um e outro, conversa */
const VL4_STEPS = ['talk', 'sHand', 'sLean', 'sHug', 'sKissF2', 'sKiss', 'sLap', 'sLapK'], VL4_LATE = ['sLean', 'sKiss', 'sLap', 'sLapK', 'sHug'];
const VL4_TALK = ['E então, de onde você é?', 'Faz tempo que não vejo alguém tão bem-vestido aqui.', 'Conta uma história, querido.', 'Você vem sempre à Casa?', 'A banda está bonita hoje, não acha?', 'Gosto de quem sabe ouvir.', 'Hum… e o que mais?', 'Você tem um sorriso perigoso.'];
function vl4Step(T) { if (T.after) { T.after = 0; return 'talk'; } if (T.stage < VL4_STEPS.length) return VL4_STEPS[T.stage]; return VL4_LATE[(T.stage++) % VL4_LATE.length]; }
function vl4EndTable(g, say) { const T = S.vlTable && S.vlTable[g]; if (!T) return; delete S.vlTable[g]; const n = S.npcs[g], p = S.players[T.who]; if (p && p.aff && p.aff.w === g) affEnd(p); if (n) { n.aff = null; if (say) empSay(n, say); } }
/* subir ao quarto de mãos dadas */
function vl4Path0(n) { const [u, v] = vl4Loc(n.x, n.y), iu = u < 1.5 ? u + 1.3 : u > 11.5 ? u - 1.3 : u, iv = v > 9.8 ? v - 1.2 : v; return [[iu, iv], [iu, 9.2], [9.4, 9.2], [9.4, 3.3], [10, 3]].map(([a, b]) => localToWorld(velB('velvet'), a, b)); }
function vl4PathUp(k) { const b = velB('velvet'); if (k === 'suite') { const B = BEDS.find(q => q.vlRoom === 'suite'); return [localToWorld(b, 9, 3.5), [B.x, B.y]]; } const S0 = VL_RSPOT[+k % 100], B = BEDS.find(q => q.vlRoom === k); return [localToWorld(b, S0.p[0], 3), localToWorld(b, S0.p[0], 1.5), [B.x, B.y]]; }
function vl4Hand(p, n) { const now = now_(); p.aff = { k: 'hand', w: n.id, lead: 0, side: 1, ctx: 'stand', t0: now, until: 0 }; n.aff = { k: 'hand', w: p.id, lead: 1, walk: 1, side: -1, t0: now, ax: n.x, ay: n.y }; affSendX(p); }
function vl4Escort(p, n, k) { if (!S.vlEsc) S.vlEsc = {}; const T = S.vlTable && S.vlTable[n.id]; if (T) delete S.vlTable[n.id]; affEnd(p); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); }
  if (S.vlAway) delete S.vlAway[n.id]; n.fl = p.fl || 0; n.fb = -1; n.sitting = 0; const [ox, oy] = [p.x + AFF_SR[0] * 0.45, p.y + AFF_SR[1] * 0.45]; n.x = ox; n.y = oy;
  S.vlEsc[n.id] = { who: p.id, k, pts: vl4Path0(n), i: 0, stage: 'walk', t: now_(), hand: 1 }; vl4Hand(p, n); }
/* o NPC cliente também sobe com ela */
function vl4EscortNpc(c, n) { if (!S.vlEsc) S.vlEsc = {}; delete S.vlTable[n.id]; S.vlEsc[n.id] = { who: c.id, npc: 1, k: '101', pts: vl4Path0(n), i: 0, stage: 'walk', t: now_(), hand: 1 }; c.vlUp = 1; }
function vl4Move(e, pts, i, dt) { if (i >= pts.length) return i; const [tx, ty] = pts[i], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), st = VL4.speed * dt; if (d <= st) { e.x = tx; e.y = ty; return i + 1; } e.x += dx / d * st; e.y += dy / d * st; e.dir = dirFromVecS(dx, dy); e.walking = true; return i; }
function vl4EscTick(now, dt) { const b = velB('velvet'), bi = vlBi(); if (!b) return;
  for (const g in S.vlEsc || {}) { const E = S.vlEsc[g], n = S.npcs[g]; if (!n) { delete S.vlEsc[g]; continue; }
    if (E.npc) { const c = S.npcs[E.who]; if (!c) { delete S.vlEsc[g]; continue; } const i0 = E.i; E.i = vl4Move(n, E.pts, E.i, dt); c.x = n.x - AFF_SR[0] * 0.45; c.y = n.y - AFF_SR[1] * 0.45; c.dir = n.dir; c.walking = true; c.sitting = 0;
      if (E.i >= E.pts.length) { delete S.vlEsc[g]; c.walking = n.walking = false; S.vlAway = S.vlAway || {}; S.vlAway[g] = { at: VL_RSPOT[1].g, fl: 1, sit: 0, dir: 7, until: now + VL4.guestUpMs }; S.vlGuestUp = S.vlGuestUp || {}; S.vlGuestUp[c.id] = now + VL4.guestUpMs; c.fl = 1; c.fb = bi; const [cx, cy] = localToWorld(b, VL_RSPOT[1].p[0], VL_RSPOT[1].p[1]); c.x = cx; c.y = cy; } continue; }
    const p = S.players[E.who]; if (!p || !vlVisitOk(p)) { delete S.vlEsc[g]; if (p && p.aff && p.aff.w === g) affEnd(p); n.aff = null; continue; }
    const holding = p.aff && p.aff.w === g && p.aff.k === 'hand';
    if (E.stage === 'walk' || E.stage === 'up') { if (!holding && E.hand) { E.hand = 0; E.waitT = now; empSay(n, 'Estou esperando no elevador, querido.'); }
      if (!holding && dist(p.x, p.y, n.x, n.y) < 1.3 && (p.fl || 0) === (n.fl || 0) && !p.sit && p.sleep == null) { E.hand = 1; vl4Hand(p, n); }
      if (!E.hand && now - (E.waitT || now) > VL4.waitMs) { delete S.vlEsc[g]; n.aff = null; empSay(n, 'Fica para outra vez.'); continue; }
      if (E.hand || E.i < E.pts.length - 1) E.i = vl4Move(n, E.pts, E.i, dt); if (n.aff) { n.aff.ax = n.x; n.aff.ay = n.y; }
      if (E.i >= E.pts.length) { n.walking = false;
        if (E.stage === 'walk' && E.hand && dist(p.x, p.y, n.x, n.y) < 1.8) { const fl = E.k === 'suite' ? 3 : +E.k[0], [ax, ay] = localToWorld(b, 10, 3); n.fl = fl; n.fb = bi; n.x = ax + AFF_SR[0] * 0.45; n.y = ay + AFF_SR[1] * 0.45;
          p.fl = fl; p.fb = bi; p.x = ax; p.y = ay; Net.toOne(p.id, { t: 'tp', x: ax, y: ay, z: 0, fl, fb: bi }); const L = S.npcs.vl_lift; if (L) empSay(L, fl === 3 ? 'Suíte, terceiro andar.' : fl + 'º andar.'); E.stage = 'up'; E.pts = vl4PathUp(E.k); E.i = 0; }
        else if (E.stage === 'up') { const bed = BEDS.findIndex(q => q.vlRoom === E.k); if (p.aff && p.aff.w === g) { p.aff = null; affSendX(p); } n.aff = null; E.stage = 'bed'; E.bed = bed; E.t = now; empSay(n, 'Deite comigo.'); Net.toOne(p.id, { t: 'vlbed', b: bed }); } } }
    else if (E.stage === 'bed') { if (p.sleep === E.bed) { if (!E.lay) E.lay = now; const want = (Math.floor((now - E.lay) / 25000) % 3 === 2) ? 'bKiss' : 'bHold'; if (!p.aff || (p.aff.k !== want && !(p.aff.k === 'bKiss' && p.aff.until > now))) affStart(p, n, want); }
      else if (E.lay) { const ok = now - E.lay >= VL4.layMs; delete S.vlEsc[g]; n.aff = null; const S0 = E.k === 'suite' ? VL_SUITE.spotG : VL_RSPOT[+E.k % 100].g; S.vlAway = S.vlAway || {}; S.vlAway[g] = { at: S0, fl: E.k === 'suite' ? 3 : +E.k[0], sit: 0, dir: 7, until: p.vlVisit.until, who: p.id };
        if (ok) p.vlRest = { until: now, who: n.name }; }
      else if (now - E.t > 60000) { delete S.vlEsc[g]; n.aff = null; } } } }
/* clientes NPC que subiram somem do reservado por um tempo */
if (typeof vlGuestsSpawn === 'function') { Nae.gancho('vlGuestsSpawn', 'veludo.vlGuestsSpawn-veludo4', function (next) { const U = S.vlGuestUp || {}, now = Date.now(); for (const id in U) if (now >= U[id]) { delete U[id]; if (S.npcs[id] && typeof visGone === 'function') visGone(S.npcs[id]); } next(); }, 8600); }   /* quem subiu volta ao reservado depois */
/* as moças oferecem companhia às mesas; com ela na mesa, os gestos se alternam */
function vl4Tick(now) { if (!S.vlTable) S.vlTable = {}; if (!S.vlOffer) S.vlOffer = {}; const B = vlBooths();
  for (const g in S.vlOffer) { const O = S.vlOffer[g]; if (now - O.t > VL4.offerMs) { const p = S.players[O.who]; delete S.vlOffer[g]; if (p) { p.vlOffer = null; p.vlDecl = p.vlDecl || {}; p.vlDecl[g] = now + VL4.declMs; Net.toOne(p.id, { t: 'vloffer', off: 1 }); } if (O.renew) vl4EndTable(g, vl4Pick(VL4_LINES.no)); } }
  for (const g in S.vlTable) { const T = S.vlTable[g], n = S.npcs[g];
    if (T.npc) { const c = S.npcs[T.who]; if (!c || !n || c.vlUp) { delete S.vlTable[g]; continue; } if (now >= T.next) { if (T.k && now < T.kUntil) continue; if (T.k) { T.k = null; T.next = now + VL4.gapMs; continue; }
        if (now > T.until) { if (Math.random() < VL4.guestUp) { vl4EscortNpc(c, n); continue; } if (Math.random() < 0.5) { delete S.vlTable[g]; continue; } T.until = now + VL4.drinkMs; }
        if (T.after) { T.after = 0; T.next = now + VL4.gapMs; continue; } const st = vl4Step(T); if (st === 'talk') { T.stage = (T.stage || 0) + 1; T.next = now + 30000; continue; } T.k = st; T.kUntil = now + (AFX.dur[T.k] || VL4.rotMs); T.after = 1; } continue; }
    if (n && T.seat != null) n.sitting = 1;   /* sentada no reservado entre um carinho e outro */
    const p = S.players[T.who], s = p && vl4BoothSeat(p); if (!p || !n || !p.sit || !s || !(typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))) { vl4EndTable(g, 'Volto para o salão, então.'); continue; }
    if (now > T.until && !S.vlOffer[g]) { S.vlOffer[g] = { who: p.id, t: now, renew: 1, at: vl4Loc(n.x, n.y), dir: n.dir }; empSay(n, vl4Pick(VL4_LINES.renew)); Net.toOne(p.id, { t: 'vloffer', id: g, name: n.name, cost: VL4.drink, renew: 1 }); continue; }
    if (S.vlOffer[g]) continue;
    if (p.aff && p.aff.w !== g) { if (now >= T.next) { T.next = now + 12000 + Math.random() * 8000; near(n.x, n.y, { t: 'anim', w: 'n', id: g, a: 'talk', txt: vl4Pick(VL4_TALK), ms: 2800 }); } continue; }   /* outra moça está no carinho: esta conversa */
    const A = p.aff && p.aff.w === g ? p.aff : null; if (A && A.until && now < A.until) continue;
    if (now >= T.next && affFree(p)) { const st = vl4Step(T); if (st === 'talk') { empSay(n, vl4Pick(VL4_TALK)); near(n.x, n.y, { t: 'anim', w: 'n', id: g, a: 'talk', ms: 3000 }); T.next = now + 12000 + Math.random() * 6000; T.talkN = (T.talkN || 0) + 1; if (T.talkN >= VL4.talkN) { T.talkN = 0; T.stage++; } continue; }
      affStart(p, n, st); if (p.aff && p.aff.w === g) { if (!p.aff.until) p.aff.until = now + VL4.rotMs; if (n.aff) n.aff.until = p.aff.until; T.next = p.aff.until + VL4.gapMs; T.talkN = 0; T.stage++; T.after = 1; } else T.next = now + 5000; } }
  /* moças livres vão às mesas */
  for (const T of vl4Girls()) { const n = S.npcs[T.id]; if (!n || n.dead || n.downed || (n.fl || 0) || vl4Busy(T.id)) continue;
    let cand = null; for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || p.vlOffer || p.aff) { if (!p.sit) p._vlSitAt = 0; continue; } const s = vl4BoothSeat(p); if (!s || !(typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p))) continue; if (!p._vlSitAt) { p._vlSitAt = now; p._vlWait = VL4.arrive[0] + Math.random() * (VL4.arrive[1] - VL4.arrive[0]); } if (now - p._vlSitAt < p._vlWait) continue; if (Object.values(S.vlTable).filter(X => X.who === p.id).length >= (typeof AF4 !== 'undefined' ? AF4.girls : 1) || (p._af4Next && now < p._af4Next)) continue;   /* até 3 moças; a próxima vem depois de um tempo */ if (p.vlDecl && p.vlDecl[T.id] > now) continue; const fs = vl4FreeSeat(p, s.vb); if (fs < 0) continue; cand = { p, fs }; break; }
    if (cand) { const s = WORLD.seats[cand.fs]; S.vlOffer[T.id] = { who: cand.p.id, t: now, seat: cand.fs, at: vl4Loc(s.x, s.y), dir: s.dir }; cand.p.vlOffer = T.id; empSay(n, vl4Pick(VL4_LINES.offer)); Net.toOne(cand.p.id, { t: 'vloffer', id: T.id, name: T.name, cost: VL4.drink }); continue; }
    if (!vlOpen()) continue; for (const c of Object.values(S.npcs)) { if (!/^vl_g/.test(c.id) || c.vlUp || (c.fl || 0)) continue; if (Object.values(S.vlTable).some(X => X.who === c.id) || now < (c.vlDecl || 0)) continue; const s = vl4BoothSeat(c); if (!s) continue; const fs = vl4FreeSeat(c, s.vb); if (fs < 0) continue;
      if (Math.random() < 0.7) S.vlTable[T.id] = { who: c.id, npc: 1, seat: fs, until: now + VL4.drinkMs, next: now + 20000, gi: 0, stage: 0 }; else c.vlDecl = now + VL4.declMs; break; } }
  vl4SendNN(false); }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.companhia-nas-mesas', function (next, now) { const run = S.estate && now - (S.vl4T || 0) >= 1000; next(now); if (!run) return; S.vl4T = now; try { vl4Tick(now); } catch (e) { console.warn('veludo4', e); } }, 8600); }
Nae.depois(() => { if (typeof affTick === 'function') { Nae.gancho('affTick', 'veludo.escolta', function (next, now) { next(now); try { const dt = Math.min(0.5, (now - (S.vl4E || now)) / 1000); S.vl4E = now; if (dt > 0) vl4EscTick(now, dt); } catch (e) { console.warn('veludo4 esc', e); } }, 8500); } });   /* depende de arquivo carregado depois do veludo.js */
/* respostas do cliente: bebida e companhia (agora sem tela escura) */
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.mesas-e-bebida', function (next, p, m) { const now = Date.now();
  if (m && m.a === 'booth') return vl4Early(() => next(p, m));
  if (m && m.a === 'drink') { const O = S.vlOffer && S.vlOffer[m.id], n = S.npcs[m.id]; if (!O || O.who !== p.id || !n) return; delete S.vlOffer[m.id]; p.vlOffer = null;
    if (!m.ok) { p.vlDecl = p.vlDecl || {}; p.vlDecl[m.id] = now + VL4.declMs; if (O.renew) vl4EndTable(m.id, vl4Pick(VL4_LINES.no)); else empSay(n, vl4Pick(VL4_LINES.no)); return; }
    if ((p.gold || 0) < VL4.drink) { empSay(n, 'Sem bebida, sem companhia, querido.'); if (O.renew) vl4EndTable(m.id); return; } p.gold -= VL4.drink; sendStat(p);
    if (O.renew && S.vlTable[m.id]) { const T0 = S.vlTable[m.id]; T0.until = now + VL4.drinkMs; T0.stage = Math.max(T0.stage || 0, 1) + 1; T0.talkN = 0; } else S.vlTable[m.id] = { who: p.id, seat: O.seat, until: now + VL4.drinkMs, next: now + 4000, gi: 0, stage: 0, talkN: 0 };
    empSay(n, vl4Pick(VL4_LINES.yes)); tell(p, n.name + ' senta com você. Fale com ela para subir ao quarto (' + VL_COMPANY + ' de ouro).'); return; }
  if (m && m.a === 'company') { if (p.downed || p.vlRest) return; const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && S.npcs[T.id]; if (!n || naeLonge(p, dist(p.x, p.y, n.x, n.y) > 4, n) || (p.fl || 0) !== (n.fl || 0)) return;
    if (S.vlEsc && S.vlEsc[T.id]) { empSay(n, 'Agora não, querido, estou acompanhando alguém.'); return; }
    { const C = vlClosed(); if (C && !vlAllowed(p, C)) { empSay(n, 'Esta noite a casa é de ' + C.name + '.'); return; } }
    const suite = typeof vlSuiteOwn === 'function' && vlSuiteOwn(p); let k = 'suite';
    if (!suite) { const own = vlRoomOf(p), r = own ? vlRooms().find(q => q.k === own) : vlRooms().find(q => vlRoomFree(q.k)); if (!r) { empSay(n, 'Os quartos estão todos ocupados. Espere um pouco comigo, querido.'); return; }
      if ((p.gold || 0) < VL_COMPANY) { empSay(n, 'São ' + VL_COMPANY + ' de ouro, querido.'); return; } p.gold -= VL_COMPANY; S.vlUse = S.vlUse || {}; S.vlUse[r.k] = now + VL_ROOM.visit; k = r.k; }
    p.vlVisit = { k, until: now + VL_ROOM.visit }; vl4Escort(p, n, k); empSay(n, suite ? 'A suíte? Que honra. Venha, querido, eu levo você.' : 'Venha. O quarto ' + k + ' está livre; eu levo você.');
    tell(p, n.name + ' pega você pela mão e leva até o elevador. Andar por conta própria solta a mão (ela espera no elevador).' + (suite ? ' A companhia está incluída na suíte.' : '')); sendStat(p); return; }
  return next(p, m); }, 8600); }

// ---------------- CLIENTE ----------------
if (typeof progEvent === 'function') { Nae.gancho('progEvent', 'veludo.progEvent-veludo4', function (next, m, now) {
  if (m.t === 'vloffer') { const old = document.getElementById('vl-offer'); if (old) old.remove(); if (m.off) return true;
    const d = document.createElement('div'); d.id = 'vl-offer'; d.className = 'aff-box ask'; d.innerHTML = '<div class="aff-h">🍷 ' + escAff(m.name) + (m.renew ? ': “Minha taça acabou… mais uma?”' : ': “Me paga uma bebida?”') + '</div><div class="aff-row"><button type="button" class="ok" data-a="1">Pagar a bebida (' + m.cost + ')</button><button type="button" data-a="0">' + (m.renew ? 'Chega por hoje' : 'Recusar') + '</button></div><div class="aff-ft">Com ela na mesa, ela faz carinho sozinha enquanto a bebida dura.</div>';
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'vel', a: 'drink', id: m.id, ok: +b.dataset.a }); d.remove(); }); document.body.appendChild(d); setTimeout(() => d.remove(), VL4.offerMs); return true; }
  if (m.t === 'vlbed') { if (typeof lieDown === 'function' && BEDS[m.b]) lieDown(m.b); return true; }
  if (m.t === 'affnn') { const M = {}; for (const [a, b, k, c] of m.l || []) { M[a] = { w: b, k, ctx: c, lead: 1 }; M[b] = { w: a, k, ctx: c, lead: 0 }; } G._affNN = M; return true; }
  return next(m, now); }, 8600); }
/* NPC com NPC: quem conduz desenha o par; de mãos dadas, cada um no seu desenho */
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'veludo.drawHeroEntity-veludo4', function (next, ctx, e, sx, sy, now) { const A = e && e.isNpc && G._affNN && G._affNN[e.id];
  if (A && A.k !== 'hand' && R3.ok) { if (!A.lead) { e._spr = null; return; } const o = G.npcs[A.w]; if (o && typeof affPairSprite2 === 'function') { const s = affPairSprite2(e, o, A); if (s) { ctx.imageSmoothingEnabled = true; pblit(ctx, s, sx, sy); e._spr = s; e._sx = sx; e._sy = sy; e._drawT = now; return; } } }
  return next(ctx, e, sx, sy, now); }, 8600); }
if (typeof heroPoseFor === 'function') { Nae.gancho('heroPoseFor', 'veludo.heroPoseFor-veludo4', function (next, e, now) { const P = next(e, now); if (!e || !e.isNpc || P.sit || P.act) return P;
  let o = null; const A = G._affNN && G._affNN[e.id]; if (A && A.k === 'hand') o = G.npcs[A.w]; else for (const id in G.players) { const q = G.players[id]; if (q.aff && q.aff.k === 'hand' && q.aff.w === e.id) { o = q; break; } }
  if (o && o.rx != null) { const d = (e.dir || 0) * Math.PI / 4, sxv = Math.sin(d), syv = Math.cos(d), fx = syv + sxv / 2, fy = syv - sxv / 2; P.hand = ((o.rx - e.rx) * -fy + (o.ry - e.ry) * fx) > 0 ? 'A' : 'B'; } return P; }, 8600); }

// ############################################################
// ### antes js/veludo5.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  CASA VIVA (pedido de 26/11): a Casa de Veludo deixa de ser um quadro parado.
//  · As moças circulam: vão ao balcão, dançam na frente do palco, passam pelas mesas e sentam com os clientes da casa.
//  · Mesmo depois de uma recusa, de 3 a 5 minutos depois outra moça vem até a sua mesa, dança na sua frente e oferece a bebida.
//  · No show, as dançarinas descem do palco de vez em quando para dançar na frente de uma mesa.
//  · A Jade leva bebidas às mesas, a Mirela cumprimenta os reservados, o Long patrulha o salão, o Fei e o Lei rondam
//    as galerias, e o Tao (ou o Long) sai pela porta para fumar.
//  · Com a suíte alugada, o Bai, capanga da suíte, desce e fica de guarda junto ao elevador no térreo.
//  · Duas moças novas na casa: Íris e Yan (agora dá para ter três moças na mesa de verdade).
//  Todos andam por rotas que desviam dos móveis (grade de passos de 25 cm em cada andar da casa).
// ============================================================
const VL5 = { offerCd: [180000, 300000], firstWait: [40000, 80000], nextAfterYes: [60000, 120000], speed: 1.4, capSpeed: 1.2, danceShow: [150000, 260000], danceMs: 20000,
  smoke: [360000, 600000], smokeMs: 36000, jade: [150000, 260000], mirela: [220000, 360000], step: 0.25 };
VEL_STAFF.push(
  { id: 'vl_iris', b: 'velvet', kind: 'vl_comp3', name: 'Íris', at: [4.2, 7.6], dir: 1, menu: 'comp' },
  { id: 'vl_yan', b: 'velvet', kind: 'vl_comp4', name: 'Yan', at: [8.7, 7.6], dir: 5, menu: 'comp' });
const VL5_LINES = { hi: ['Oi, querido! Gostou da música?', 'Olha quem está aqui sozinho…', 'Essa mesa merece companhia.', 'Dança comigo daqui?'], bar: ['Jade, me serve um chá?', 'Hoje a casa está cheia!', 'Ouviu a banda? Que noite.'],
  table: ['Boa noite, senhores.', 'Precisando de alguma coisa?', 'Que mesa animada!'], dance: ['Essa é a minha música!', 'Olha só!', 'Uhu!'], mirela: ['Tudo do seu agrado?', 'Bem-vindos à Casa de Veludo.', 'Qualquer coisa, é só chamar.'],
  jade: ['Mais uma rodada para a mesa.', 'Com licença, a bebida.', 'Saúde, senhores!'], back: ['Fumar lá fora faz bem para a cabeça.', 'Já volto, fiquem de olho.'] };
const vl5Pick = L => L[Math.floor(Math.random() * L.length)], vl5Spot = (L, id) => { const T = (typeof S !== 'undefined' && S.vl5Tgt) || {}, ok = L.filter(P => !Object.keys(T).some(k => k !== id && Math.hypot(T[k][0] - P[0], T[k][1] - P[1]) < 0.8)); const P = vl5Pick(ok.length ? ok : L); if (typeof S !== 'undefined') { S.vl5Tgt = S.vl5Tgt || {}; S.vl5Tgt[id] = P; } return P; }, vl5R = ([a, b]) => a + Math.random() * (b - a);

// ---------------- SERVIDOR ----------------
/* grade de passos de cada andar (móveis e paredes da casa); guardada porque a mobília não muda */
const VL5G = {}, VL5_PASS = new Set(['vrug', 'vrunner', 'vlift', 'lift', 'lifttop', 'vstool', 'stairdown', 'stairup']);
function vl5Grid(fl) { if (VL5G[fl]) return VL5G[fl]; const b = velB('velvet'), bi = vlBi(); if (!b) return null; const st = VL5.step, W = Math.round((b.w - 1) / st) + 1, H = Math.round((b.h - 1) / st) + 1, ok = new Uint8Array(W * H);
  /* os móveis da casa quase não têm colisão para o jogador; para os NPCs andarem com naturalidade, só tapete, banqueta e elevador deixam passar */
  const occ = new Set(); for (const f of interiorLayout(b, fl).F) { if (VL5_PASS.has(f.t)) continue; for (let a = 0; a < (f.w || 1); a++) for (let c = 0; c < (f.h || 1); c++) occ.add((f.i + a) + ',' + (f.j + c)); }
  const furn = (u, v) => { for (const [du, dv] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) if (occ.has(Math.round(u + du) + ',' + Math.round(v + dv))) return true; return false; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const [x, y] = localToWorld(b, i * st, j * st); ok[j * W + i] = canStandFloor(x, y, bi, fl, 0.2) && !furn(i * st, j * st) ? 1 : 0; }
  return (VL5G[fl] = { W, H, ok }); }
function vl5Cell(Gd, u, v) { const st = VL5.step, i0 = Math.round(u / st), j0 = Math.round(v / st); for (let r = 0; r < 10; r++) { let best = -1, bd = 1e9; for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= Gd.W || j >= Gd.H || !Gd.ok[j * Gd.W + i]) continue; const d = (i - u / st) ** 2 + (j - v / st) ** 2; if (d < bd) { bd = d; best = j * Gd.W + i; } } if (best >= 0) return best; } return -1; }
function vl5Los(Gd, a, c) { const ax = a % Gd.W, ay = (a / Gd.W) | 0, cx = c % Gd.W, cy = (c / Gd.W) | 0, n = Math.ceil(Math.hypot(cx - ax, cy - ay) * 2); for (let k = 1; k < n; k++) { const i = Math.round(ax + (cx - ax) * k / n), j = Math.round(ay + (cy - ay) * k / n); if (!Gd.ok[j * Gd.W + i]) return false; } return true; }
/* rota em coordenadas do mundo, do NPC até o ponto (u, v) da casa, no andar fl */
function vl5Path(n, u, v, fl) { const b = velB('velvet'); if (!b) return null; fl = fl == null ? (n.fl || 0) : fl; const Gd = vl5Grid(fl); if (!Gd) return null; const [su, sv] = worldToLocal(b, n.x, n.y), s = vl5Cell(Gd, su, sv), g = vl5Cell(Gd, u, v); if (s < 0 || g < 0) return null;
  const prev = new Int32Array(Gd.W * Gd.H).fill(-1), Q = [s]; prev[s] = s; let found = s === g;
  for (let qi = 0; qi < Q.length && !found; qi++) { const c = Q[qi], ci = c % Gd.W, cj = (c / Gd.W) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= Gd.W || j >= Gd.H) continue; const k = j * Gd.W + i; if (prev[k] >= 0 || !Gd.ok[k]) continue; if (di && dj && (!Gd.ok[cj * Gd.W + i] || !Gd.ok[j * Gd.W + ci])) continue; prev[k] = c; if (k === g) { found = true; break; } Q.push(k); } }
  if (!found) return null; const raw = []; for (let c = g; ; c = prev[c]) { raw.push(c); if (c === s) break; } raw.reverse();
  const keep = [raw[0]]; for (let k = 1; k < raw.length; k++) if (k === raw.length - 1 || !vl5Los(Gd, keep[keep.length - 1], raw[k + 1])) keep.push(raw[k]);
  const st = VL5.step; return keep.slice(1).map(c => localToWorld(b, (c % Gd.W) * st, ((c / Gd.W) | 0) * st)); }
function vl5Move(n, pts, i, dt, sp) { if (!pts || i >= pts.length) return i; const [tx, ty] = pts[i], dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy), s = (sp || VL5.speed) * dt; if (d <= s) { n.x = tx; n.y = ty; return i + 1; } n.x += dx / d * s; n.y += dy / d * s; n.dir = dirFromVecS(dx, dy); n.walk = true; n.walking = true; return i; }
/* quem está no roteiro da casa fica onde está (o laço da casa recolocava todos no posto a cada meio segundo) */
function vl5Hold(n, now) { const b = velB('velvet'); S.vlAway = S.vlAway || {}; const A = S.vlAway[n.id]; if (A && !A.vl5 && now < A.until) return false; S.vlAway[n.id] = { at: worldToLocal(b, n.x, n.y), fl: n.fl || 0, sit: 0, dir: n.dir || 0, until: now + 4000, vl5: 1 }; return true; }
function vl5Free(id, now) { const A = S.vlAway && S.vlAway[id]; return !(S.vlTable && S.vlTable[id]) && !(S.vlEsc && S.vlEsc[id]) && !(S.vlOffer && S.vlOffer[id]) && !(A && !A.vl5 && now < A.until) && !(id === 'vl_jade' && S.vlTrayRun); }
function vl5Drop(id, keep) { if (S.vl5) delete S.vl5[id]; if (!keep && S.vlAway && S.vlAway[id] && S.vlAway[id].vl5) delete S.vlAway[id]; const n = S.npcs[id]; if (n) { n.walk = false; n.walking = false; } }
function vl5Face(n, x, y) { n.dir = dirFromVecS(x - n.x, y - n.y); }
function vl5Anim(n, a, ms, txt) { near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a, ms, txt }); }
/* frente de cada reservado (onde quem passa para) e outros pontos do salão */
const VL5_BFRONT = [[2.15, 4.0], [2.15, 6.0], [10.35, 6.0], [10.35, 8.0], [3.0, 8.4], [10.0, 8.4]];
const VL5_SPOTS = { bar: [[0.9, 2.75], [1.9, 2.75], [2.9, 2.75], [3.6, 2.4]], stage: [[4.9, 6.4], [5.9, 6.6], [7.0, 6.6], [8.0, 6.4], [4.6, 4.3], [8.4, 4.3]], open: [[6.5, 8.6], [4.6, 9.4], [8.4, 9.4], [3.6, 2.9], [9.2, 3.3], [4.0, 8.2], [8.9, 8.2]] };
const VL5_PATROL = { 0: [[8.3, 7.7], [8.8, 3.4], [6.5, 2.7], [3.8, 2.9], [3.4, 7.4], [6.5, 8.8]], 1: [[1.5, 8.6], [1.6, 3.6], [6.5, 2.4], [10.6, 4.6], [11.4, 9.2], [6.5, 9.7]], 2: [[11.5, 9.2], [10.6, 4.6], [6.5, 2.4], [1.6, 3.6], [1.5, 8.6], [6.5, 9.7]] };
function vl5BoothPt(c, id) { const B = VL5_BFRONT[c]; if (!B) return VL5_SPOTS.open[0]; const ax = c < 4 ? [0, 1] : [1, 0]; return vl5Spot([B, [B[0] + ax[0] * 0.7, B[1] + ax[1] * 0.7], [B[0] - ax[0] * 0.7, B[1] - ax[1] * 0.7]], id); }
/* mesas com gente agora: reservados com jogador, lorde ou clientes da casa */
function vl5Tables() { const now = Date.now(); if (S._vl5Tab && now - S._vl5Tab.t < 900) return S._vl5Tab.l; const out = [], bi = vlBi(), b = velB('velvet'), inB = n => !(n.fl || 0) && b && n.x >= b.x - 0.5 && n.x < b.x + b.w - 0.5 && n.y >= b.y - 0.5 && n.y < b.y + b.h - 0.5, NN = Object.values(S.npcs).filter(n => !n.dead && inB(n) && (/^vl_g/.test(n.id) || (n.court === 'house' && n.hrole === 'lord'))).map(n => [n, vl4BoothSeat(n)]).filter(q => q[1]); for (let c = 0; c < 6; c++) { let who = null;
    for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) continue; const s = WORLD.seats.find(q => q.bi === bi && q.vb === c && Math.abs(q.x - p.x) < 0.06 && Math.abs(q.y - p.y) < 0.06); if (s) { who = p; break; } }
    const guests = NN.filter(q => /^vl_g/.test(q[0].id) && q[1].vb === c).map(q => q[0]), lord = (NN.find(q => q[0].court === 'house' && q[1].vb === c) || [])[0];
    if (who || guests.length || lord) out.push({ c, who, guests, lord }); } S._vl5Tab = { t: now, l: out }; return out; }
/* ---- oferta à mesa do jogador ---- */
function vl5OfferFor(g, now) { const B = vlBooths(); S.vl5Claim = S.vl5Claim || {};
  for (const p of Object.values(S.players)) { if (!p.sit || (p.fl || 0) || !vlInside(p)) { p._vl5Sit = 0; continue; } const s = vl4BoothSeat(p); if (!s || !vl5MyTable(p, s.vb)) { p._vl5Sit = 0; continue; }
    if (!p._vl5Sit) { p._vl5Sit = now; p._vl5Next = Math.max(p._vl5Next || 0, now + vl5R(VL5.firstWait)); }
    if (p.vlOffer || p.aff || p.vlRest || now < (p._vl5Next || 0) || now < (p._af4Next || 0)) continue;
    if (Object.values(S.vlTable || {}).filter(X => X.who === p.id).length >= (typeof AF4 !== 'undefined' ? AF4.girls : 1)) continue;
    if (p.vlDecl && p.vlDecl[g] > now) continue; if (S.vl5Claim[p.id] && S.vl5Claim[p.id] !== g && S.vl5 && S.vl5[S.vl5Claim[p.id]]) continue; const fs = vl4FreeSeat(p, s.vb); if (fs < 0) continue; return { p, c: s.vb, fs }; } return null; }
/* a mesa é do jogador (ou ele foi convidado para ela: a versão da mesa dividida estende esta função) */
function vl5MyTable(p, c) { return typeof vlBoothMine === 'function' ? vlBoothMine(p, c) : vlBooths().own[c] === estOwner(p); }
/* ---- rotina de cada moça ---- */
function vl5GirlNext(n, T, now) { const L = { id: n.id, ph: 'go', t: now };
  const O = vl5OfferFor(n.id, now); if (O) { S.vl5Claim[O.p.id] = n.id; const [u, v] = vl5BoothPt(O.c, n.id); return Object.assign(L, { a: 'offer', pid: O.p.id, c: O.c, pts: vl5Path(n, u, v), i: 0, dur: 5500 }); }
  const tabs = vl5Tables(), r = Math.random(), show = empHour() >= VL_SHOW[0] && empHour() < VL_SHOW[1];
  if (tabs.length && r < 0.32) { const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return Object.assign(L, { a: 'table', c: T0.c, pts: vl5Path(n, u, v), i: 0, dur: 7000 + Math.random() * 5000 }); }
  if (r < (show ? 0.62 : 0.5)) { const P = vl5Spot(VL5_SPOTS.stage, n.id); return Object.assign(L, { a: 'stage', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 14000 + Math.random() * 10000 }); }
  if (r < 0.82) { const P = vl5Spot(VL5_SPOTS.bar, n.id); return Object.assign(L, { a: 'bar', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 15000 + Math.random() * 15000 }); }
  const P = vl5Spot(VL5_SPOTS.open, n.id); return Object.assign(L, { a: 'idle', pts: vl5Path(n, P[0], P[1]), i: 0, dur: 6000 + Math.random() * 8000 }); }
function vl5GirlDo(n, L, now) { const b = velB('velvet');
  if (L.a === 'offer') { const p = S.players[L.pid], s = p && vl4BoothSeat(p); if (!p || !s || !p.sit || p.vlOffer || p.aff) return true; vl5Face(n, p.x, p.y);
    if (!L.danced) { L.danced = 1; empSay(n, vl5Pick(VL5_LINES.hi)); vl5Anim(n, 'dance', 3200); return false; } if (now - L.t0 < L.dur) { if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); } return false; }
    const fs = vl4FreeSeat(p, s.vb); if (fs < 0) return true; const S0 = WORLD.seats[fs]; S.vlOffer = S.vlOffer || {}; S.vlOffer[n.id] = { who: p.id, t: now, seat: fs, at: worldToLocal(b, n.x, n.y), dir: n.dir }; p.vlOffer = n.id;
    S.vl5Off = S.vl5Off || {}; S.vl5Off[n.id] = { who: p.id }; empSay(n, vl4Pick(VL4_LINES.offer)); Net.toOne(p.id, { t: 'vloffer', id: n.id, name: n.name, cost: VL4.drink }); return 'keep'; }
  if (L.a === 'table') { const T0 = vl5Tables().find(x => x.c === L.c); if (!T0) return true; const f = T0.who || T0.lord || T0.guests[0]; if (f) vl5Face(n, f.x, f.y);
    if (!L.said) { L.said = 1; if (Math.random() < 0.5) { empSay(n, vl5Pick(VL5_LINES.dance)); vl5Anim(n, 'dance', 3200); } else empSay(n, vl5Pick(VL5_LINES.table)); }
    if (now - L.t0 >= L.dur) { const c = T0.guests.find(q => !Object.values(S.vlTable || {}).some(X => X.who === q.id) && !(now < (q.vlDecl || 0)) && !q.vlUp); if (c && vlOpen() && Math.random() < 0.55) { const s = vl4BoothSeat(c), fs = s ? vl4FreeSeat(c, s.vb) : -1; if (fs >= 0) { S.vlTable = S.vlTable || {}; S.vlTable[n.id] = { who: c.id, npc: 1, seat: fs, until: now + VL4.drinkMs, next: now + 20000, gi: 0, stage: 0 }; return 'keep'; } } else if (c) c.vlDecl = now + VL4.declMs; return true; } return false; }
  if (L.a === 'stage') { vl5Face(n, ...localToWorld(b, 6.5, 4.2)); if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); if (Math.random() < 0.12) empSay(n, vl5Pick(VL5_LINES.dance)); } return now - L.t0 >= L.dur; }
  if (L.a === 'bar') { vl5Face(n, ...localToWorld(b, n.x < b.x ? 1.5 : 1.8, 0.8)); if (!L.said && Math.random() < 0.3) { L.said = 1; vl5Anim(n, 'talk', 2600, vl5Pick(VL5_LINES.bar)); } return now - L.t0 >= L.dur; }
  return now - L.t0 >= L.dur; }
/* ---- dançarina desce do palco para dançar numa mesa ---- */
function vl5DancerNext(n, T, now) { const tabs = vl5Tables().filter(x => x.who || x.lord || x.guests.length); if (!tabs.length) return null; const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return { id: n.id, a: 'tdance', c: T0.c, ph: 'go', t: now, pts: vl5Path(n, u, v), i: 0, dur: VL5.danceMs, home: T.at }; }
/* ---- Jade leva bebida a uma mesa da casa; Mirela cumprimenta os reservados ---- */
function vl5ServeNext(n, T, now, kind) { const tabs = vl5Tables().filter(x => x.guests.length || x.lord || (kind === 'mirela' && x.who)); if (!tabs.length) return null; const T0 = tabs[Math.floor(Math.random() * tabs.length)], [u, v] = vl5BoothPt(T0.c, n.id); return { id: n.id, a: kind, c: T0.c, ph: 'go', t: now, pts: vl5Path(n, u, v), i: 0, dur: kind === 'jade' ? 4000 : 6000, home: T.at }; }
/* ---- capangas ---- */
function vl5CapPatrol(n, T, fl, now) { const W = VL5_PATROL[fl]; const L = S.vl5[n.id]; const k = L && L.k != null ? (L.k + 1) % W.length : Math.floor(Math.random() * W.length); return { id: n.id, a: 'patrol', k, ph: 'go', t: now, pts: vl5Path(n, W[k][0], W[k][1], fl), i: 0, dur: 6000 + Math.random() * 7000 }; }
function vl5SmokeNext(n, T, now) { const b = velB('velvet'), dc = doorCol(b) + 0.5, pin = vl5Path(n, dc, b.h - 1.3, 0); if (!pin) return null; const side = Math.random() < 0.5 ? -1 : 1, out = [localToWorld(b, dc, b.h - 0.5), localToWorld(b, dc, b.h + 0.5), localToWorld(b, dc + side * 1.1, b.h + 0.75)];
  return { id: n.id, a: 'smoke', ph: 'go', t: now, pts: pin.concat(out), i: 0, dur: VL5.smokeMs, home: T.at, side }; }
/* ---- laço da casa viva ---- */
function vl5Tick(now) { const b = velB('velvet'); if (!b) return; S.vl5 = S.vl5 || {}; S.vl5Claim = S.vl5Claim || {}; const dt = Math.min(0.5, (now - (S.vl5T || now)) / 1000); S.vl5T = now; const decide = now - (S.vl5D || 0) >= 900; if (decide) S.vl5D = now;
  /* quem recebeu a oferta: aceitou (próxima moça em 1 a 2 min) ou recusou/deixou passar (outra vem em 3 a 5 min) */
  for (const g in S.vl5Off || {}) { if (S.vlOffer && S.vlOffer[g]) continue; const p = S.players[S.vl5Off[g].who]; if (p) p._vl5Next = now + vl5R(S.vlTable && S.vlTable[g] && S.vlTable[g].who === p.id ? VL5.nextAfterYes : VL5.offerCd); delete S.vl5Off[g]; if (p && S.vl5Claim[p.id] === g) delete S.vl5Claim[p.id]; }
  for (const T of VEL_STAFF) { if (T.b !== 'velvet' || (S.npcs[T.id] && S.npcs[T.id].colAt)) continue; const n = S.npcs[T.id]; let L = S.vl5[T.id];   /* nos jogos do Coliseu: lá */
    if (!n || n.dead || n.downed || n.dragBy) { if (L) vl5Drop(T.id); continue; }
    if (!vl5Free(T.id, now)) { if (L) { delete S.vl5[T.id]; n.walk = false; } continue; }
    const girl = T.menu === 'comp', dancer = T.show && /^vl_d/.test(T.id), cap = T.cap, fl = n.fl || 0;
    if (!L) { if (!decide) continue;
      if (girl && fl === 0) L = vl5GirlNext(n, T, now);
      else if (dancer && !(typeof vlSerpOn === 'function' && vlSerpOn()) && now > (S.vl5DanceT || 0) && !Object.values(S.vl5).some(x => x.a === 'tdance')) { L = vl5DancerNext(n, T, now); S.vl5DanceT = now + (L ? vl5R(VL5.danceShow) : 20000); }
      else if (T.id === 'vl_jade' && now > (S.vl5JadeT || 0)) { L = vl5ServeNext(n, T, now, 'jade'); S.vl5JadeT = now + (L ? vl5R(VL5.jade) : 20000); }
      else if (T.id === 'vl_mirela' && now > (S.vl5MirT || 0) && !Object.values(S.players).some(p => vlInside(p) && dist(p.x, p.y, ...localToWorld(b, T.at[0], T.at[1])) < 2.2)) { L = vl5ServeNext(n, T, now, 'mirela'); S.vl5MirT = now + (L ? vl5R(VL5.mirela) : 20000); }
      else if ((T.id === 'vl_c1' || T.id === 'vl_c2') && fl === 0 && now > (S.vl5SmokeT || 0) && !Object.values(S.vl5).some(x => x.a === 'smoke') && (T.id === 'vl_c1') === !S.vl5SmokeC2) { S.vl5SmokeT = now + vl5R(VL5.smoke); S.vl5SmokeC2 = T.id === 'vl_c1'; L = vl5SmokeNext(n, T, now); }
      else if (T.id === 'vl_c2' || T.id === 'vl_c7' || T.id === 'vl_c8') { if (VL5_PATROL[fl]) L = vl5CapPatrol(n, T, fl, now); }
      if (!L || !L.pts) { if (L && !L.pts) L = null; if (!L) continue; } S.vl5[T.id] = L; }
    if (!vl5Hold(n, now)) { delete S.vl5[T.id]; continue; }
    if (L.ph === 'go') { L.i = vl5Move(n, L.pts, L.i, dt, cap ? VL5.capSpeed : VL5.speed); if (L.i >= L.pts.length) { L.ph = 'do'; L.t0 = now; n.walk = false; n.walking = false; if (L.a === 'smoke') { vl5Face(n, ...localToWorld(b, doorCol(b) + 0.5 + L.side * 3, b.h + 3)); empSmoke(n, VL5.smokeMs); } } continue; }
    if (L.ph === 'back') { L.i = vl5Move(n, L.pts, L.i, dt, cap ? VL5.capSpeed : VL5.speed); if (L.i >= L.pts.length) vl5Drop(T.id, girl); continue; }
    /* no lugar: cada tarefa */
    let done = false;
    if (girl) { const r = vl5GirlDo(n, L, now); if (r === 'keep') { delete S.vl5[T.id]; if (S.vlAway && S.vlAway[T.id] && S.vlAway[T.id].vl5) delete S.vlAway[T.id]; continue; } done = r; }
    else if (L.a === 'tdance') { const T0 = vl5Tables().find(x => x.c === L.c), f = T0 && (T0.who || T0.lord || T0.guests[0]); if (f) vl5Face(n, f.x, f.y); if (now - (L.da || 0) > 3000) { L.da = now; vl5Anim(n, 'dance', 3200); if (!L.said) { L.said = 1; empSay(n, vl5Pick(VL5_LINES.dance)); } } done = !T0 || now - L.t0 >= L.dur; }
    else if (L.a === 'jade' || L.a === 'mirela') { const T0 = vl5Tables().find(x => x.c === L.c), f = T0 && (T0.who || T0.lord || T0.guests[0]); if (f) vl5Face(n, f.x, f.y); if (!L.said) { L.said = 1; empSay(n, vl5Pick(L.a === 'jade' ? VL5_LINES.jade : VL5_LINES.mirela)); vl5Anim(n, L.a === 'jade' ? 'offer' : 'bow', 1200); } done = now - L.t0 >= L.dur; }
    else if (L.a === 'smoke') { done = now - L.t0 >= L.dur + 1500; if (done) { const back = [localToWorld(b, doorCol(b) + 0.5, b.h + 0.5), localToWorld(b, doorCol(b) + 0.5, b.h - 0.5)]; n.x = back[0][0]; n.y = back[0][1]; const rest = vl5Path({ x: back[1][0], y: back[1][1], fl: 0 }, L.home[0], L.home[1], 0) || []; L.ph = 'back'; L.pts = back.concat(rest); L.i = 0; empSmoke(n, 0); continue; } }
    else if (L.a === 'patrol') { if (!L.look && now - L.t0 > 2500) { L.look = 1; n.dir = (n.dir + 2 + Math.floor(Math.random() * 5)) % 8; } done = now - L.t0 >= L.dur; }
    else done = now - L.t0 >= (L.dur || 5000);
    if (done) { if (L.home) { const pts = vl5Path(n, L.home[0], L.home[1], fl); if (pts) { L.ph = 'back'; L.pts = pts; L.i = 0; continue; } } if (L.a === 'patrol') { const NL = vl5CapPatrol(n, T, fl, now); if (NL.pts) { S.vl5[T.id] = NL; continue; } } vl5Drop(T.id, girl); } } }
/* nenhuma moça aparece sozinha na mesa: só quem foi andando até lá oferece (o laço antigo fazia a moça surgir sentada) */
if (typeof vl4Tick === 'function') { Nae.gancho('vl4Tick', 'veludo.vl4Tick-veludo5', function (next, now) { try { const b = velB('velvet'); if (b) for (const T of vl4Girls()) { const n = S.npcs[T.id]; if (n && !n.dead && !n.downed && vl5Free(T.id, now)) vl5Hold(n, now); } } catch (e) { } return next(now); }, 9000); }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.casa-viva', function (next, now) { next(now); if (!S.estate) return; try { vl5Tick(now); } catch (e) { console.warn('veludo5', e); } }, 9000); }
/* com a suíte alugada, o capanga dela desce e fica de guarda junto ao elevador no térreo */
if (typeof vlPost === 'function') { Nae.gancho('vlPost', 'veludo.vlPost-veludo5', function (next, T) { if (T.id === 'vl_c9' && typeof vlSuiteRec === 'function' && typeof S !== 'undefined' && S.estate && (vlSuiteRec().own || (typeof vlSuiteLord === 'function' && vlSuiteLord()))) return { at: [10.3, 4.7], fl: 0, sit: 0, dir: 3 }; return next(T); }, 9000); }
/* recusar a bebida: a próxima moça só vem de 3 a 5 minutos depois */
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.oferta-de-bebida', function (next, p, m) { if (m && m.a === 'drink' && !m.ok) { p._vl5Next = Date.now() + vl5R(VL5.offerCd); } return next(p, m); }, 9000); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  const lady5 = (c1, c2, hair, skin, o) => () => Object.assign(heroLook('mage', 'adept', c1), { armor: 'robe', body: tone(c1), body2: tone(c2), accent: tone('#e2b74e'), trim: tone(c2), head: 'none', hairStyle: 'long', hair: tone(hair), skin: tone(skin), weapon: null, cape: false, capeTone: null, shield: null }, o || {});
  NPC_LOOKS.vl_comp3 = lady5('#1e6a5a', '#f0e6c8', '#0e0c0c', '#e8c8a8', { hairStyle: 'bun', eyes: '#3a6a4a' });     /* Íris: jade e marfim, coque preto */
  NPC_LOOKS.vl_comp4 = lady5('#c8a020', '#3a1a2a', '#6a2a1a', '#9a6a48', { hairStyle: 'tail' });                       /* Yan: ouro e vinho, rabo de cavalo ruivo-escuro */
  if (typeof FEM_KINDS !== 'undefined') { FEM_KINDS.add('vl_comp3'); FEM_KINDS.add('vl_comp4'); } if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_comp3: 'mage', vl_comp4: 'mage' }); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo6.js ===== */
// ============================================================
//  FESTA NA SUÍTE (pedido de 26/11): até 3 moças da mesa sobem com você para a suíte e a noite continua lá em cima.
//  · No menu da moça (F), com moças na mesa e a suíte sua: "Festa na suíte". Preço por moça: 1 = 60, 2 = 150, 3 = 270
//    (a suíte já inclui uma companhia, então desconta 60).
//  · Elas levam você até o elevador e sobem junto; na sala da suíte abre o painel da festa:
//    🍾 rodada de bebidas (a Xiu traz a bandeja, todos brindam), 🎶 música e dança (elas dançam em volta de você),
//    🛁 banheira de cobre (agora bem maior: todos dentro d'água, com carinho se revezando) e 🌙 cama (uma deita abraçada
//    com você e as outras deitam ao lado). Ao levantar da cama, o descanso; elas voltam para o salão.
// ============================================================
const VL6 = { price: [60, 150, 270], round: 40, danceMs: 45000, rot: 22000, layMs: 20000, partyMs: 1800000, waitMs: 120000 };
Nae.depois(() => { if (typeof AF2 !== 'undefined') { AF2.vtub = [11, 7]; AF2.vtubR = 1.9; } });   /* depende de arquivo carregado depois do veludo.js */   /* banheira nova, 3 x 3 casas */
const VL6_LIFT = [[10.1, 3.7], [9.5, 3.9], [9.7, 3.2]], VL6_SALA = [[2.35, 4.7], [2.4, 6.0], [2.35, 7.3]], VL6_TUBP = [10.45, 7.4], VL6_TUBG = [[11.55, 6.65], [11.55, 7.55], [10.75, 6.55]], VL6_BEDG = [[5.35, 0.3], [6.65, 0.3], [6.0, 1.2]];
const VL6_LINES = { up: ['Vem, querido, a festa é lá em cima.', 'Ninguém nos incomoda na suíte.'], round: ['Saúde!', 'À nossa noite!', 'Mais uma!'], dance: ['Aumenta essa música!', 'Dança comigo!', 'Olha como eu giro!'], tub: ['A água está uma delícia.', 'Chega mais perto.', 'Hum, que quentinha.'], bed: ['Agora vem descansar com a gente.', 'Que noite…'] };
const vl6Pick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
const vl6Girls = p => Object.keys(S.vlTable || {}).filter(g => { const T = S.vlTable[g]; return T && !T.npc && T.who === p.id; });
function vl6Cost(n) { return Math.max(0, VL6.price[Math.min(3, n) - 1] - VL_COMPANY); }
const vl6Who = id => S.vlParty && Object.keys(S.vlParty).find(k => S.vlParty[k].girls.includes(id));   /* o afeto confere com quem a moça está */
function vl6Pos(n, u, v, fl, dir, sit) { S.vlAway = S.vlAway || {}; S.vlAway[n.id] = { at: [u, v], fl, sit: sit ? 1 : 0, dir: dir || 0, until: Date.now() + 5000, vl6: 1, who: vl6Who(n.id) }; }
function vl6Hold(n, now) { const b = velB('velvet'); S.vlAway = S.vlAway || {}; S.vlAway[n.id] = { at: worldToLocal(b, n.x, n.y), fl: n.fl || 0, sit: 0, dir: n.dir || 0, until: now + 5000, vl6: 1, who: vl6Who(n.id) }; }
function vl6Bath(e, on, w) { near(e.x, e.y, { t: 'vl6bath', id: e.id, w, on: on ? 1 : 0 }); e._vl6b = on ? 1 : 0; }
function vl6Ui(p, P) { Net.toOne(p.id, { t: 'vl6ui', on: P && P.stage !== 'walk' && P.stage !== 'up' ? 1 : 0, stage: P ? P.stage : '', round: VL6.round, n: P ? P.girls.length : 0 }); }
/* pode fazer a festa? (sentado no seu reservado, com moças na mesa e a suíte sua) */
function vl6Can(p) { const s = typeof vl4BoothSeat === 'function' && p.sit ? vl4BoothSeat(p) : null; if (!s || vlBooths().own[s.vb] !== estOwner(p)) return null; const L = vl6Girls(p); if (!L.length) return null; return { n: L.length, cost: vl6Cost(L.length), suite: vlSuiteOwn(p) }; }
function vl6Start(p) { const now = Date.now(), C = vl6Can(p); if (!C) { tell(p, 'A festa começa no seu reservado, com as moças na mesa.'); return; }
  if (!C.suite) { tell(p, 'A festa particular é na suíte: alugue a suíte com a Mirela (' + VL_SUITE.price + ' de ouro) e chame as moças.'); return; }
  if ((p.gold || 0) < C.cost) { tell(p, 'Com ' + C.n + (C.n > 1 ? ' moças' : ' moça') + ', a festa custa ' + C.cost + ' de ouro (a suíte já inclui uma companhia).'); return; }
  p.gold -= C.cost; sendStat(p); const L = vl6Girls(p); for (const g of L) { if (typeof vl4EndTable === 'function') vl4EndTable(g); }
  if (p.aff && typeof affEnd === 'function') affEnd(p); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); }
  p.vlVisit = { k: 'suite', until: now + VL6.partyMs }; S.vlParty = S.vlParty || {};
  const P = S.vlParty[p.id] = { girls: L, stage: 'walk', t: now, mv: {} };
  L.forEach((g, k) => { const n = S.npcs[g]; if (!n) return; n.sitting = 0; vl6Hold(n, now); P.mv[g] = { pts: vl5Path(n, VL6_LIFT[k][0], VL6_LIFT[k][1], 0), i: 0 }; });
  const n0 = S.npcs[L[0]]; if (n0) empSay(n0, vl6Pick(VL6_LINES.up));
  tell(p, 'Festa na suíte com ' + L.map(g => S.npcs[g] ? S.npcs[g].name : g).join(', ') + ' (' + C.cost + ' de ouro). Siga as moças até o elevador, na parede leste.'); }
function vl6End(pid, why) { const P = S.vlParty && S.vlParty[pid]; if (!P) return; const p = S.players[pid], now = Date.now();
  for (const g of P.girls) { const n = S.npcs[g]; if (!n) continue; if (n._vl6b) vl6Bath(n, 0, 'n'); n.sleeping = false; n.aff = null; if (S.vlAway && S.vlAway[g] && S.vlAway[g].vl6) S.vlAway[g].until = now + 45000; }   /* ficam um pouco e depois voltam ao salão */
  if (p) { if (p._vl6b) vl6Bath(p, 0, 'p'); if (p.aff && typeof affEnd === 'function') affEnd(p); vl6Ui(p, null); if (why) tell(p, why); }
  delete S.vlParty[pid]; }
/* gestos de carinho se revezando entre as moças */
function vl6Rot(p, P, keys, now) { if (now < (P.next || 0) || !affFree(p)) return; const g = P.girls[(P.k = ((P.k || 0) + 1) % P.girls.length)], n = S.npcs[g]; if (!n) return; affStart(p, n, keys[Math.floor(Math.random() * keys.length)]);
  if (p.aff && p.aff.w === g) { if (!p.aff.until) p.aff.until = now + 9000; if (n.aff) n.aff.until = p.aff.until; P.next = p.aff.until + 6000; } else P.next = now + 5000; }
function vl6Tick(now) { if (!S.vlParty) return; const b = velB('velvet'), bi = vlBi(); if (!b) return; const dt = Math.min(0.5, (now - (S.vl6T || now)) / 1000); S.vl6T = now;
  for (const pid in S.vlParty) { const P = S.vlParty[pid], p = S.players[pid]; if (!p || p.downed) { vl6End(pid); continue; } if (now - P.t > VL6.partyMs) { vl6End(pid, 'A noite acabou; as moças descem para o salão.'); continue; }
    const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean); if (!G0.length) { vl6End(pid); continue; }
    if (P.stage === 'walk') { let all = true; for (const n of G0) { const M = P.mv[n.id]; if (M && M.pts) { M.i = vl5Move(n, M.pts, M.i, dt); if (M.i < M.pts.length) all = false; else { n.walk = false; vl5Face(n, p.x, p.y); } } vl6Hold(n, now); }
      const [ex, ey] = localToWorld(b, 10, 3); if ((p.fl || 0) !== 0 || !vlInside(p)) { if (now - P.t > VL6.waitMs) vl6End(pid, 'As moças cansaram de esperar e voltaram ao salão.'); continue; }
      if (all && dist(p.x, p.y, ex, ey) < 2.2) { p.fl = 3; p.fb = bi; p.x = ex; p.y = ey; p.sit = null; Net.toOne(p.id, { t: 'tp', x: ex, y: ey, z: 0, fl: 3, fb: bi }); const Lf = S.npcs.vl_lift; if (Lf) empSay(Lf, 'Suíte, terceiro andar.');
        G0.forEach((n, k) => { const [u, v] = VL6_LIFT[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.fl = 3; n.fb = bi; vl6Hold(n, now); P.mv[n.id] = { pts: vl5Path(n, VL6_SALA[k][0], VL6_SALA[k][1], 3), i: 0 }; }); P.stage = 'up'; P.t1 = now; }
      else if (now - P.t > VL6.waitMs) vl6End(pid, 'As moças cansaram de esperar e voltaram ao salão.'); continue; }
    if ((p.fl || 0) !== 3 || p.fb !== bi) { vl6End(pid, 'Você deixou a suíte; as moças descem para o salão.'); continue; }
    if (P.stage === 'up') { let all = true; for (const n of G0) { const M = P.mv[n.id]; if (M && M.pts) { M.i = vl5Move(n, M.pts, M.i, dt); if (M.i < M.pts.length) all = false; else n.walk = false; } vl6Hold(n, now); }
      if (all || now - P.t1 > 15000) { P.stage = 'party'; P.t2 = now; G0.forEach((n, k) => { const [u, v] = VL6_SALA[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.walk = false; vl6Pos(n, u, v, 3, 2); });
        tell(p, 'Na sala da suíte, o painel da festa: bebidas, música e dança, a banheira de cobre e a cama.'); vl6Ui(p, P); } continue; }
    if (P.stage === 'party') { G0.forEach((n, k) => { const [u, v] = VL6_SALA[k]; vl6Pos(n, u, v, 3, n.dir); if (!(n.aff && n.aff.w === p.id)) vl5Face(n, p.x, p.y); });
      if (P.dance > now) { if (now - (P.da || 0) > 3000) { P.da = now; for (const n of G0) if (!(n.aff && n.aff.w === p.id)) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'dance', ms: 3200 }); if (Math.random() < 0.3) empSay(G0[Math.floor(Math.random() * G0.length)], vl6Pick(VL6_LINES.dance)); } }
      else if (G0.some(n => dist(n.x, n.y, p.x, p.y) < 1.4)) vl6Rot(p, P, ['hug', 'kissF', 'hold'], now);
      continue; }
    if (P.stage === 'tub') { const [cx, cy] = localToWorld(b, AF2.vtub[0], AF2.vtub[1]); if (dist(p.x, p.y, cx, cy) > AF2.vtubR + 0.2) { vl6ToParty(p, P, G0, now); tell(p, 'Você saiu da banheira.'); continue; }
      G0.forEach((n, k) => { if (n.aff && n.aff.w === p.id) { vl6Hold(n, now); return; } const [u, v] = VL6_TUBG[k]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; vl6Pos(n, u, v, 3, 6); vl5Face(n, p.x, p.y); if (!n._vl6b) vl6Bath(n, 1, 'n'); });
      if (!p.aff && !p._vl6b) vl6Bath(p, 1, 'p'); vl6Rot(p, P, ['wHug', 'wKiss', 'wBelly'], now); if (now - (P.say || 0) > 30000) { P.say = now; empSay(G0[Math.floor(Math.random() * G0.length)], vl6Pick(VL6_LINES.tub)); } continue; }
    if (P.stage === 'bed') { const B = BEDS[P.bed], lead = G0[0]; if (!B) { vl6End(pid); continue; }
      G0.forEach((n, k) => { if (k === 0) return; const [u, v] = VL6_BEDG[k - 1]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.sleeping = true; n.walk = false; vl6Pos(n, u, v, 3, B.dir || 0); });
      vl6Hold(lead, now);
      if (p.sleep === P.bed) { if (!P.lay) P.lay = now; const want = (Math.floor((now - P.lay) / 25000) % 3 === 2) ? 'bKiss' : 'bHold'; if (!p.aff || (p.aff.k !== want && !(p.aff.k === 'bKiss' && p.aff.until > now))) affStart(p, lead, want); }
      else if (P.lay) { const ok = now - P.lay >= VL6.layMs; if (ok) { p.vlRest = { until: now, who: G0.map(n => n.name).join(', ') }; } vl6End(pid, ok ? 'A festa termina; descansado, você levanta. As moças descem para o salão.' : 'Você levantou cedo; as moças descem para o salão.'); }
      else if (now - P.t3 > 60000) vl6End(pid, 'Você não deitou; as moças descem para o salão.'); continue; } } }
function vl6ToParty(p, P, G0, now) { if (p._vl6b) vl6Bath(p, 0, 'p'); for (const n of G0) { if (n._vl6b) vl6Bath(n, 0, 'n'); n.sleeping = false; } if (p.aff && typeof affEnd === 'function') affEnd(p); P.stage = 'party'; P.next = now + 8000; vl6Ui(p, P); }
/* botões da festa */
function vl6Msg(p, k) { const P = S.vlParty && S.vlParty[p.id], now = Date.now(), b = velB('velvet'), bi = vlBi(); if (!P || P.stage === 'walk' || P.stage === 'up') return; const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean);
  if (k === 'end') { vl6End(p.id, 'Você encerra a festa; as moças descem para o salão.'); return; }
  if (k === 'round') { if (now < (P.roundT || 0)) { tell(p, 'A Xiu ainda está trazendo a última rodada.'); return; } if ((p.gold || 0) < VL6.round) { tell(p, 'Uma rodada custa ' + VL6.round + ' de ouro.'); return; } p.gold -= VL6.round; P.roundT = now + 12000;
    const id = 'vl_maidS', [mx, my] = localToWorld(b, 2.3, 6.6); if (!S.npcs[id]) { const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: 3, fb: bi, hp: 100, maxHp: 100, downed: null, dead: false, dir: 5 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); }
    setTimeout(() => { const n = S.npcs[id]; if (n) empSay(n, 'Uma rodada da adega da Dama. Com licença.'); for (const g of G0) { if (!g.dead) { near(g.x, g.y, { t: 'anim', w: 'n', id: g.id, a: 'cheer', ms: 1400 }); } } if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.round));
      if (S.players[p.id]) { p.water = Math.min(100, (p.water ?? 100) + 20); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 40); p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, Date.now()) + 40000; p.buffs.warm = Math.max(p.buffs.warm || 0, Date.now() + 240000); tell(p, 'Brinde na suíte: sede, fôlego e o calor do vinho.'); sendStat(p); } }, 2500);
    setTimeout(() => { const n = S.npcs[id]; if (n) visGone(n); }, 9000); sendStat(p); return; }
  if (k === 'dance') { if (P.stage !== 'party') vl6ToParty(p, P, G0, now); P.dance = now + VL6.danceMs; P.da = 0; if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.dance)); tell(p, 'A vitrola toca e as moças dançam em volta de você.'); return; }
  if (k === 'tub') { if (P.stage === 'tub') { vl6ToParty(p, P, G0, now); return; } if (p.aff && typeof affEnd === 'function') affEnd(p); const [x, y] = localToWorld(b, VL6_TUBP[0], VL6_TUBP[1]); p.x = x; p.y = y; p.sit = null; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 3, fb: bi }); P.stage = 'tub'; P.next = now + 6000; P.dance = 0;
    G0.forEach((n, k2) => { const [u, v] = VL6_TUBG[k2]; const [gx, gy] = localToWorld(b, u, v); n.x = gx; n.y = gy; n.sleeping = false; vl6Pos(n, u, v, 3, 6); vl6Bath(n, 1, 'n'); }); vl6Bath(p, 1, 'p'); if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.tub)); tell(p, 'Todos na banheira de cobre. Andar para fora dela sai do banho.'); vl6Ui(p, P); return; }
  if (k === 'bed') { const bed = BEDS.findIndex(q => q.vlRoom === 'suite'); if (bed < 0) return; vl6ToParty(p, P, G0, now); P.stage = 'bed'; P.bed = bed; P.t3 = now; P.lay = 0; const lead = G0[0];
    const B = BEDS[bed]; p.x = B.x; p.y = B.y + 0.6; p.sit = null; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 3, fb: bi }); if (lead) { lead.x = B.x + 0.3; lead.y = B.y; vl6Hold(lead, now); empSay(lead, vl6Pick(VL6_LINES.bed)); } setTimeout(() => { if (S.players[p.id]) Net.toOne(p.id, { t: 'vlbed', b: bed }); }, 400); vl6Ui(p, P); return; } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.gestos-das-mocas', function (next, now) { next(now); if (!S.estate) return; try { vl6Tick(now); } catch (e) { console.warn('veludo6', e); } }, 9010); }
/* o laço das moças não mexe em quem está na festa */
if (typeof vl5Free === 'function') { Nae.gancho('vl5Free', 'veludo.vl5Free-veludo5', function (next, id, now) { if (S.vlParty && Object.values(S.vlParty).some(P => P.girls.includes(id))) return false; return next(id, now); }, 9000); }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.companhia-suite', function (next, p, T, n) { next(p, T, n); if (T && T.menu === 'comp') { const C = vl6Can(p); if (C) Net.toOne(p.id, { t: 'vl6can', n: C.n, cost: C.cost, suite: C.suite ? 1 : 0, price: VL_SUITE.price }); } }, 8800); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.festa', function (next, p, m) { if (m && m.a === 'party') { vl6Start(p); return; } if (m && m.a === 'p6') { vl6Msg(p, String(m.k || '')); return; } return next(p, m); }, 9010); }

// ---------------- CLIENTE ----------------
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo5', function (next, m, now) {
  if (m.t === 'vl6can') { const d = $('tequip'); if (d && d.classList.contains('vel-panel')) { let box = d.querySelector('.vel-party'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-party';
      box.innerHTML = '<div class="vel-sub">Festa na suíte</div><div class="est-cost">Leve as ' + m.n + (m.n > 1 ? ' moças' : ' moça') + ' da mesa para a suíte: bebidas, música e dança, a banheira de cobre e a cama. Por moça: 60, 150 ou 270 (a suíte já inclui uma companhia).' + (m.suite ? '' : ' <b>Precisa da suíte</b> (' + m.price + ' de ouro, com a Mirela).') + '</div><div class="tq-btns"><button class="est-btn" data-pt' + (m.suite ? '' : ' disabled') + '>🌙 Festa na suíte<small>' + m.cost + ' de ouro</small></button></div>';
      d.appendChild(box); velBtn(d, '[data-pt]', () => ({ a: 'party' })); } return true; }
  if (m.t === 'vl6ui') { let d = document.getElementById('vl6-ui'); if (!m.on) { if (d) d.remove(); return true; } if (!d) { d = document.createElement('div'); d.id = 'vl6-ui'; d.className = 'aff-box'; document.body.appendChild(d); }
    const inTub = m.stage === 'tub', inBed = m.stage === 'bed';
    d.innerHTML = '<div class="aff-h">🌙 Festa na suíte</div><div class="aff-row"><button type="button" data-k="round">🍾 Rodada (' + m.round + ')</button><button type="button" data-k="dance">🎶 Música e dança</button></div><div class="aff-row"><button type="button" data-k="tub">' + (inTub ? '🛁 Sair da banheira' : '🛁 Banheira') + '</button><button type="button" data-k="bed"' + (inBed ? ' disabled' : '') + '>🌙 Para a cama</button><button type="button" data-k="end">Encerrar</button></div><div class="aff-ft">' + (inBed ? 'Deitados juntos; levante quando quiser.' : inTub ? 'Na banheira de cobre. Andar para fora sai do banho.' : 'Na sala da suíte. O 💞 Afeto também funciona com elas.') + '</div>';
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => Net.send({ t: 'vel', a: 'p6', k: b.dataset.k })); return true; }
  if (m.t === 'vl6bath') { const e = m.w === 'n' ? G.npcs[m.id] : G.players[m.id]; if (e) e.vl6Bath = m.on ? { t0: now, mode: 'seat' } : null; return true; }
  return next(m, now); }, 9000); }
/* banho na banheira de cobre da suíte: o corpo aparece dentro d'água (fora dos gestos de casal, que já se desenham assim) */
if (typeof drawHeroEntity === 'function') { Nae.gancho('drawHeroEntity', 'veludo.drawHeroEntity-veludo5', function (next, ctx, e, sx, sy, now) {
  if (e && e.vl6Bath && !e._vl6In && typeof drawBath === 'function' && R3.ok) { const inPair = (e.aff && e.aff.w) || (G._affNN && G._affNN[e.id]) || Object.values(G.players).some(q => q.aff && q.aff.w === e.id);
    if (!inPair) { const old = e.bathing; e._vl6In = 1; e.bathing = e.vl6Bath; G._thb = 1; try { drawBath(ctx, e, sx, sy, now); } finally { G._thb = 0; e.bathing = old; e._vl6In = 0; } return; } }
  return next(ctx, e, sx, sy, now); }, 9000); }
;
/* ===== até a v1.197.0 o trecho abaixo era o arquivo veludo7.js ===== */
// ============================================================
//  MESA DIVIDIDA, LORDES E MERCADORES (pedido de 26/11)
//  · Mesinhas abertas perto do palco (sem reserva): os reservados nas paredes ficam mais exclusivos.
//  · Mesa dividida: o dono do reservado convida outro jogador (👥 Mesa) ou o jogador pede à Mirela para sentar com
//    alguém; quem é convidado aceita ou recusa. O convidado senta, recebe as moças, paga as próprias bebidas, pede
//    bandeja e, se o dono der a festa na suíte, é chamado para subir junto.
//  · Lordes e mercadores ricos de outras mesas: convide para a sua mesa. O lorde aceita conforme o seu favor com a casa
//    dele (rival quase sempre recusa). Cada bebida (30) dá favor; depois da segunda ele pode soltar um segredo, mas quanto
//    mais você arranca, mais chance de ele perceber: ofendido, perde favor, levanta e o boato corre a cidade.
//    O mercador (20 por bebida) pode pagar uma comissão em ouro ou contar como andam os cofres de uma casa.
// ============================================================
const VL7 = { lordDrink: 30, mercDrink: 20, favor: 3, drunk: 6, gift: [60, 150], askMs: 30000, declMs: 600000 };
const VL7_MERC = [['Mestre Orlan, da guilda dos tecelões', 'tecelões'], ['Dona Severa, armadora do porto', 'armadores'], ['Mestre Bartolo, mercador de especiarias', 'especiarias'], ['Senhor Quill, cambista da Rua do Ouro', 'cambistas'], ['Dona Isaura, comerciante de sedas', 'sedas'], ['Mestre Hoban, mercador de vinhos', 'vinhos']];
const VL7_L = { lordYes: ['Por que não? Uma taça não ofende ninguém.', 'Aceito. Mas quem paga é você.', 'Vamos ver se a conversa vale o vinho.'], lordNo: ['Não me sento com qualquer um.', 'Esta noite não.', 'Eu sei de que lado você está. Não, obrigado.'],
  mercYes: ['Negócios e vinho combinam.', 'Com prazer, com prazer!'], mercNo: ['Estou fechando um acordo aqui. Outra hora.'], cheers: ['À sua saúde!', 'Bom vinho, este.', 'Hum, você sabe receber.'], angry: ['Você acha que eu não percebo o que está fazendo?', 'Chega. Conheço esse tipo de pergunta.', 'Boa noite. E cuidado com a língua.'] };
const vl7Pick = L => L[Math.floor(Math.random() * L.length)];

// ---------------- SERVIDOR ----------------
/* a mesa é minha: sou o dono ou fui aceito nela esta noite */
function vlBoothMine(p, c) { const B = vlBooths(); if (B.own[c] === estOwner(p)) return true; const Gs = B.guests && B.guests[c]; return !!(B.own[c] && Gs && Gs.includes(estOwner(p))); }
function vl7Guests(c) { const B = vlBooths(); B.guests = B.guests || {}; return B.guests[c] || (B.guests[c] = []); }
function vl7OwnerP(c) { const k = vlBooths().own[c]; return k ? Object.values(S.players).find(q => estOwner(q) === k) : null; }
function vl7SeatAt(p, c) { const fs = vl4FreeSeat(p, c) >= 0 ? vl4FreeSeat(p, c) : (() => { for (let k = 0; k < 4; k++) { const i = vlSeatOf(c, k); if (i >= 0 && !Object.values(S.players).some(o => dist(o.x, o.y, WORLD.seats[i].x, WORLD.seats[i].y) < 0.25)) return i; } return -1; })(); return fs; }
function vl7Sit(q, si) { const s = WORLD.seats[si]; if (!s) return; q.x = s.x; q.y = s.y; q.fl = 0; q.fb = -1; q.walking = false; Net.toOne(q.id, { t: 'tp', x: s.x, y: s.y, z: 0, fl: 0, fb: -1 }); Net.toOne(q.id, { t: 'velfx', k: 'sit', s: si }); }
/* convite (dono → jogador) e pedido (jogador → dono, pela Mirela) */
function vl7Ask(to, from, c, kind) { S.vl7Ask = S.vl7Ask || {}; S.vl7Ask[to.id] = { from: from.id, c, kind, t: Date.now() }; const Q = VL2.booths[c];
  Net.toOne(to.id, { t: 'vl7ask', kind, name: from.name, booth: Q ? Q.n : '', ms: VL7.askMs }); tell(from, kind === 'req' ? 'A Mirela leva o seu pedido a ' + to.name + '.' : 'Você convida ' + to.name + ' para o reservado ' + (Q ? Q.n : '') + '.'); }
function vl7Answer(p, ok) { const A = S.vl7Ask && S.vl7Ask[p.id]; if (!A) return; delete S.vl7Ask[p.id]; if (Date.now() - A.t > VL7.askMs) return; const o = S.players[A.from]; if (!o) return;
  if (A.kind === 'party') { if (!ok) { tell(o, p.name + ' não vai subir.'); return; } const S0 = vlSuiteRec(), nm = String(p.name || '').trim().toLowerCase(); if (!S0.g.includes(nm)) S0.g.push(nm); const P = S.vlParty && S.vlParty[o.id]; if (P) { P.guests = P.guests || []; if (!P.guests.includes(p.id)) P.guests.push(p.id); } tell(p, 'Você vai à festa na suíte de ' + o.name + '. Vá junto até o elevador.'); tell(o, p.name + ' sobe com vocês.'); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); } return; }
  const guest = A.kind === 'inv' ? p : o, host = A.kind === 'inv' ? o : p; if (!ok) { tell(A.kind === 'inv' ? o : o, (A.kind === 'inv' ? p.name + ' recusou o convite.' : p.name + ' preferiu não dividir a mesa.')); return; }
  if (vlBooths().own[A.c] !== estOwner(host)) return; const Gs = vl7Guests(A.c), gk = estOwner(guest); if (!Gs.includes(gk)) Gs.push(gk); if (typeof estateSave === 'function') estateSave();
  const si = vl7SeatAt(host, A.c); if (si >= 0) vl7Sit(guest, si); const Q = VL2.booths[A.c]; tell(guest, 'Você senta no reservado ' + (Q ? Q.n : '') + ' com ' + host.name + '. As moças vêm à mesa, e as bebidas que você aceitar saem do seu bolso.'); tell(host, guest.name + ' senta com você.'); }
/* ---- mercadores ricos nas mesinhas ---- */
function vl7OpenSeats() { const b = velB('velvet'), bi = vlBi(); if (!b) return []; return WORLD.seats.map((s, i) => [s, i]).filter(([s]) => s.bi === bi && s.vb == null && !(s.fl || 0) && (() => { const [u, v] = worldToLocal(b, s.x, s.y); return v > 6.4 && v < 8.1 && u > 2.5 && u < 10.1; })()).map(q => q[1]); }
function vl7MercTonight() { const d = estDay(), n = 2 + (vlHash(d, 61) < 0.5 ? 1 : 0), out = []; for (let k = 0; k < n; k++) out.push((Math.floor(vlHash(d, 62 + k) * VL7_MERC.length) + k * 2) % VL7_MERC.length); return [...new Set(out)]; }
function vl7MercTick(now) { const b = velB('velvet'); if (!b) return; const want = {}; S.vl7At = S.vl7At || {};
  if (vlOpen() && !vlClosed()) { const seats = vl7OpenSeats(); vl7MercTonight().forEach((mi, k) => { const id = 'vl_mc' + mi, si = seats[k]; if (si == null) return; want[id] = 1; const A = S.vl7At[id], s = WORLD.seats[A ? A.seat : si]; if (!s) return;
      let n = S.npcs[id]; if (!n) { n = { id, kind: 'vl_merc' + (mi % 3), name: VL7_MERC[mi][0], transient: true, court: 'praz', merc: VL7_MERC[mi][1], x: s.x, y: s.y, z: 0, fl: 0, fb: -1, hp: 150, maxHp: 150, downed: null, dead: false, dir: s.dir, sitting: 1 }; S.npcs[id] = n; Net.toAll({ t: 'vspawn', v: visPublic(n) }); }
      if (!n.dead && !n.downed && (Math.abs(n.x - s.x) > 0.05 || Math.abs(n.y - s.y) > 0.05)) { n.x = s.x; n.y = s.y; n.dir = s.dir; n.sitting = 1; } }); }
  for (const id in S.npcs) if (/^vl_mc/.test(id) && !want[id]) { delete S.vl7At[id]; visGone(S.npcs[id]); } }
/* ---- lorde convidado senta à sua mesa ---- */
if (typeof velNoblePost === 'function') { Nae.gancho('velNoblePost', 'veludo.velNoblePost-veludo5', function (next, n) { const A = S.vl7At && S.vl7At[n.id]; if (A) { const s = WORLD.seats[A.seat]; if (s) return { x: s.x, y: s.y, fl: 0, out: 1 }; } return next(n); }, 9000); }
/* quem está nas outras mesas (lordes nos reservados, mercadores nas mesinhas) e os jogadores da casa */
function vl7Cands(p) { const s = vl4BoothSeat(p), c = s ? s.vb : null, out = { players: [], npcs: [], mine: [] }; S.vl7At = S.vl7At || {};
  for (const q of Object.values(S.players)) { if (q === p || !vlInside(q) || (q.fl || 0)) continue; const qs = q.sit && vl4BoothSeat(q); if (qs && qs.vb === c) continue; out.players.push({ id: q.id, name: q.name }); }
  for (const n of Object.values(S.npcs)) { if (n.dead || n.downed || (n.fl || 0) || !vlInside(n)) continue; const lord = n.court === 'house' && n.hrole === 'lord', merc = /^vl_mc/.test(n.id); if (!lord && !merc) continue; const A = S.vl7At[n.id];
    if (A && A.pid === p.id) out.mine.push({ id: n.id, name: n.name, cost: lord ? VL7.lordDrink : VL7.mercDrink, drinks: A.drinks }); else if (!A) out.npcs.push({ id: n.id, name: n.name, lord: lord ? 1 : 0 }); }
  return out; }
function vl7InviteNpc(p, id) { const n = S.npcs[id], s = vl4BoothSeat(p), now = Date.now(); if (!n || !s || !vlBoothMine(p, s.vb)) return; S.vl7At = S.vl7At || {}; S.vl7Decl = S.vl7Decl || {}; if (S.vl7At[id]) return;
  if (now < (S.vl7Decl[id + ':' + p.id] || 0)) { tell(p, n.name + ' já recusou esta noite.'); return; }
  const lord = n.court === 'house' && n.hrole === 'lord'; let ch = 0.75;
  if (lord) { const F = ((hRec().favor[estOwner(p)] || {})[n.house]) || 0, vow = typeof infVow === 'function' ? infVow(p) : null, st = hRec().st[n.house], rel = vow && st && st.rel ? (st.rel[vow] || 0) : 0; ch = Math.max(0.08, Math.min(0.92, 0.3 + F / 120)); if (vow && vow !== n.house && rel < -25) ch *= 0.3; }
  if (Math.random() >= ch) { S.vl7Decl[id + ':' + p.id] = now + VL7.declMs; empSay(n, vl7Pick(lord ? VL7_L.lordNo : VL7_L.mercNo)); tell(p, n.name + ' recusa o convite.'); return; }
  const si = vl7SeatAt(p, s.vb); if (si < 0) { tell(p, 'Não há lugar livre no seu reservado.'); return; } S.vl7At[id] = { pid: p.id, c: s.vb, seat: si, drinks: 0, sus: 0, lord: lord ? 1 : 0, t: now };
  if (!lord) { const q = WORLD.seats[si]; n.x = q.x; n.y = q.y; n.dir = q.dir; n.sitting = 1; }
  empSay(n, vl7Pick(lord ? VL7_L.lordYes : VL7_L.mercYes)); tell(p, n.name + ' aceita e senta à sua mesa. Pague bebidas pelo botão 👥 Mesa: ' + (lord ? 'cada uma (' + VL7.lordDrink + ') dá favor com a casa dele, e depois da segunda ele pode soltar um segredo. Cuidado: quanto mais você arranca, mais ele desconfia.' : 'cada uma custa ' + VL7.mercDrink + '; mercador contente às vezes paga uma comissão ou conta como andam os cofres de uma casa.')); }
function vl7Leave(id, say) { const A = S.vl7At && S.vl7At[id], n = S.npcs[id]; if (!A) return; delete S.vl7At[id]; if (n && say) empSay(n, say); if (n && /^vl_mc/.test(id)) n.x += 0.001; }
function vl7Drink(p, id) { const A = S.vl7At && S.vl7At[id], n = S.npcs[id], now = Date.now(); if (!A || A.pid !== p.id || !n) return; const cost = A.lord ? VL7.lordDrink : VL7.mercDrink; if ((p.gold || 0) < cost) { tell(p, 'A bebida custa ' + cost + ' de ouro.'); return; } if (now < (A.next || 0)) { tell(p, n.name + ' ainda está com o copo cheio.'); return; }
  p.gold -= cost; A.drinks++; A.next = now + 8000; sendStat(p); empSay(n, vl7Pick(VL7_L.cheers)); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'cheer', ms: 1400 });
  if (A.lord) { const hid = n.house, H = HOUSE_BY[hid]; hFavor(p, hid, VL7.favor, 'bebida com ' + n.name);
    if (A.drinks >= 2) { const L = secList(p), left = ['plan', 'gold', 'power', 'crown', 'rel'].filter(k => !L.some(s => s.h === hid && s.k === k));
      if (A.sus > 0 && Math.random() < 0.12 * A.sus + 0.04 * (A.drinks - 2)) { hFavor(p, hid, -12, n.name + ' percebeu que você arrancava segredos'); vl7Leave(id, vl7Pick(VL7_L.angry)); if (typeof repAdd === 'function') repAdd(p, 'nobres', -2, 'tentou arrancar segredos de um lorde na Casa de Veludo');
        for (const q of Object.values(S.players)) if (q.id !== p.id) tell(q, 'Corre na cidade: ' + p.name + ' tentou arrancar segredos de ' + n.name + ' na Casa de Veludo.'); return; }
      if (left.length && Math.random() < 0.22 + 0.12 * (A.drinks - 2)) { A.sus++; secGive(p, hid, left[Math.floor(Math.random() * left.length)], 'com o vinho, ' + n.name + ' falou demais'); } }
    if (A.drinks >= VL7.drunk) vl7Leave(id, 'Bebi demais… boa noite.'); return; }
  if (A.drinks >= 2 && !A.gift && Math.random() < 0.45) { A.gift = 1; if (Math.random() < 0.35) { const h = HOUSES[Math.floor(Math.random() * HOUSES.length)]; secGive(p, h.id, 'gold', 'o mercador conta como andam os cofres'); } else { const g = Math.round(VL7.gift[0] + Math.random() * (VL7.gift[1] - VL7.gift[0])); p.gold += g; sendStat(p); tell(p, n.name + ' gostou da conversa e paga uma comissão por um negócio que você indicou: ' + g + ' de ouro.'); } }
  else if (A.drinks >= 3 && Math.random() < 0.08) vl7Leave(id, vl7Pick(VL7_L.angry));
  if (A.drinks >= VL7.drunk) vl7Leave(id, 'Chega por hoje. Boa noite!'); }
/* convidado deixa a mesa: levantou ou saiu da casa (o lorde/mercador volta ao lugar dele) */
function vl7Tick(now) { if (!S.estate) return; vl7MercTick(now); S.vl7At = S.vl7At || {};
  for (const id in S.vl7At) { const A = S.vl7At[id], p = S.players[A.pid], s = p && p.sit ? vl4BoothSeat(p) : null; if (!p || !s || s.vb !== A.c || !vlOpen()) vl7Leave(id, 'Bem, volto para a minha mesa.'); }
  /* botão 👥 Mesa para quem está sentado num reservado seu (dono ou convidado) */
  for (const p of Object.values(S.players)) { const s = p.sit && typeof vl4BoothSeat === 'function' ? vl4BoothSeat(p) : null, on = !!(s && vlBoothMine(p, s.vb)), own = !!(s && vlBooths().own[s.vb] === estOwner(p)); const key = on ? (own ? 2 : 1) : 0; if (key !== (p._vl7Seat | 0)) { p._vl7Seat = key; Net.toOne(p.id, { t: 'vl7seat', on: key ? 1 : 0, own: own ? 1 : 0 }); } } }
if (typeof velTick === 'function') { Nae.gancho('velTick', 'veludo.mesa-dividida', function (next, now) { next(now); if (!S.estate || now - (S.vl7T || 0) < 900) return; S.vl7T = now; try { vl7Tick(now); vl7PartyGuests(now); } catch (e) { console.warn('veludo7', e); } }, 9020); }
/* festa na suíte: os convidados da mesa são chamados e sobem junto */
function vl7PartyGuests(now) { for (const pid in S.vlParty || {}) { const P = S.vlParty[pid], o = S.players[pid]; if (!o) continue;
    if (!P.gAsk) { P.gAsk = 1; const B = vlBooths(); let c = null; for (const k in B.own) if (B.own[k] === estOwner(o)) c = +k; if (c == null) continue; for (const gk of vl7Guests(c)) { const q = Object.values(S.players).find(x => estOwner(x) === gk); if (q && q.id !== o.id && vlInside(q)) vl7Ask(q, o, c, 'party'); } }
    if (P.stage === 'up' && !P.gTp) { P.gTp = 1; const b = velB('velvet'), bi = vlBi(), [ex, ey] = localToWorld(b, 10, 3); for (const qid of P.guests || []) { const q = S.players[qid]; if (!q || (q.fl || 0) !== 0 || dist(q.x, q.y, ex, ey) > 3.2) continue; const [x, y] = localToWorld(b, 10.6, 3.4); q.fl = 3; q.fb = bi; q.x = x; q.y = y; q.sit = null; Net.toOne(q.id, { t: 'tp', x, y, z: 0, fl: 3, fb: bi }); tell(q, 'Você sobe com eles para a suíte.'); } } } }
if (typeof velMenu === 'function') { Nae.gancho('velMenu', 'veludo.mesas-de-outros', function (next, p, T, n) { next(p, T, n); if (T && T.menu === 'host') { const B = vlBooths(), L = []; for (const c in B.own) { const o = vl7OwnerP(+c); if (o && o.id !== p.id && !vlBoothMine(p, +c)) L.push({ c: +c, n: VL2.booths[c].n, who: o.name }); } if (L.length) Net.toOne(p.id, { t: 'vl7booths', l: L }); } }, 8810); }
if (typeof velMsg === 'function') { Nae.gancho('velMsg', 'veludo.mesa-dividida', function (next, p, m) { const now = Date.now();
  if (m && m.a === 'vl7c') { if (p.sit && vl4BoothSeat(p) && vlBoothMine(p, vl4BoothSeat(p).vb)) Net.toOne(p.id, Object.assign({ t: 'vl7cands' }, vl7Cands(p))); return; }
  if (m && m.a === 'vl7p') { const q = S.players[m.id], s = p.sit ? vl4BoothSeat(p) : null; if (!q || !s || vlBooths().own[s.vb] !== estOwner(p) || !vlInside(q)) { tell(p, 'Só o dono do reservado convida jogadores.'); return; } vl7Ask(q, p, s.vb, 'inv'); return; }
  if (m && m.a === 'vl7n') { vl7InviteNpc(p, String(m.id || '')); return; }
  if (m && m.a === 'vl7d') { vl7Drink(p, String(m.id || '')); return; }
  if (m && m.a === 'vl7ans') { vl7Answer(p, !!m.ok); return; }
  if (m && m.a === 'vl7req') { const n = velStaffNear(p, 'vl_mirela'), o = vl7OwnerP(m.c | 0); if (!n || !o) return; empSay(n, 'Vou perguntar, querido. Um momento.'); vl7Ask(o, p, m.c | 0, 'req'); return; }
  /* bandeja pedida pelo convidado: vale como se a mesa fosse dele */
  if (m && m.a === 'tray') { const s = p.sit && vl4BoothSeat(p); if (s && vlBoothMine(p, s.vb) && vlBooths().own[s.vb] !== estOwner(p)) { const B = vlBooths(), o = B.own[s.vb]; B.own[s.vb] = estOwner(p); try { return next(p, m); } finally { B.own[s.vb] = o; } } }
  return next(p, m); }, 9020); }

// ---------------- CLIENTE ----------------
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') {
  const merc = (c1, c2, hair, skin, o) => () => Object.assign(heroLook('mage', 'adept', c1), { armor: 'robe', body: tone(c1), body2: tone(c2), accent: tone('#d4a94a'), trim: tone('#d4a94a'), head: 'none', hairStyle: 'short', hair: tone(hair), skin: tone(skin), weapon: null, cape: false, capeTone: null, shield: null }, o || {});
  NPC_LOOKS.vl_merc0 = merc('#3a2a5a', '#e8d8a8', '#5a4a3a', '#d8a880', { beard: tone('#5a4a3a') }); NPC_LOOKS.vl_merc1 = merc('#1e4a3a', '#f0e0b0', '#2a1a12', '#b8845a'); NPC_LOOKS.vl_merc2 = merc('#6a3a12', '#e8c890', '#b8b0a0', '#e0b890', { beard: tone('#b8b0a0') });
  if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { vl_merc0: 'mage', vl_merc1: 'mage', vl_merc2: 'mage' }); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo5-2', function (next, m, now) {
  if (m.t === 'vl7seat') { let b = document.getElementById('vl7-btn'); if (!m.on) { if (b) b.remove(); const p = document.getElementById('vl7-panel'); if (p) p.remove(); return true; } if (!b) { b = document.createElement('button'); b.id = 'vl7-btn'; b.className = 'vl-tray vl7-btn'; b.textContent = '👥 Mesa'; b.style.bottom = '166px'; b.onclick = () => Net.send({ t: 'vel', a: 'vl7c' }); document.body.appendChild(b); } return true; }
  if (m.t === 'vl7cands') { let d = document.getElementById('vl7-panel'); if (d) d.remove(); d = document.createElement('div'); d.id = 'vl7-panel'; d.className = 'aff-box';
    const row = (lab, a, id, small) => '<button type="button" data-a="' + a + '" data-id="' + id + '">' + lab + (small ? '<small> ' + small + '</small>' : '') + '</button>';
    d.innerHTML = '<div class="aff-h">👥 Sua mesa</div>' + (m.mine.length ? '<div class="aff-ft">À sua mesa:</div><div class="aff-row">' + m.mine.map(q => row('🍷 Bebida para ' + escAff(q.name.split(',')[0]), 'vl7d', q.id, '(' + q.cost + ')')).join('') + '</div>' : '') +
      (m.npcs.length ? '<div class="aff-ft">Nas outras mesas:</div><div class="aff-row">' + m.npcs.map(q => row((q.lord ? '👑 ' : '💰 ') + 'Convidar ' + escAff(q.name.split(',')[0]), 'vl7n', q.id)).join('') + '</div>' : '') +
      (m.players.length ? '<div class="aff-ft">Jogadores na casa:</div><div class="aff-row">' + m.players.map(q => row('Convidar ' + escAff(q.name), 'vl7p', q.id)).join('') + '</div>' : '') +
      (!m.mine.length && !m.npcs.length && !m.players.length ? '<div class="aff-ft">Ninguém para convidar agora.</div>' : '') + '<div class="aff-row"><button type="button" data-x>Fechar</button></div>';
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'vel', a: b.dataset.a, id: b.dataset.id }); if (b.dataset.a !== 'vl7d') d.remove(); else setTimeout(() => Net.send({ t: 'vel', a: 'vl7c' }), 400); }); d.querySelector('[data-x]').onclick = () => d.remove(); document.body.appendChild(d); return true; }
  if (m.t === 'vl7ask') { const old = document.getElementById('vl7-ask'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'vl7-ask'; d.className = 'aff-box ask';
    const txt = m.kind === 'inv' ? escAff(m.name) + ' convida você para o reservado ' + escAff(m.booth) + '.' : m.kind === 'req' ? escAff(m.name) + ' pede para sentar no seu reservado ' + escAff(m.booth) + '.' : escAff(m.name) + ' chama você para a festa na suíte.';
    d.innerHTML = '<div class="aff-h">👥 ' + txt + '</div><div class="aff-row"><button type="button" class="ok" data-a="1">Aceitar</button><button type="button" data-a="0">Recusar</button></div>';
    d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { Net.send({ t: 'vel', a: 'vl7ans', ok: +b.dataset.a }); d.remove(); }); document.body.appendChild(d); setTimeout(() => d.remove(), m.ms || 30000); return true; }
  if (m.t === 'vl7booths') { const d = $('tequip'); if (d && d.classList.contains('vel-panel')) { let box = d.querySelector('.vel-share'); if (box) box.remove(); box = document.createElement('div'); box.className = 'vel-share';
      box.innerHTML = '<div class="vel-sub">Dividir uma mesa</div><div class="est-cost">A Mirela pergunta ao dono se você pode sentar com ele.</div><div class="tq-btns">' + m.l.map(q => '<button class="est-btn" data-rq="' + q.c + '">Sentar com ' + escAff(q.who) + '<small>reservado ' + escAff(q.n) + '</small></button>').join('') + '</div>';
      d.appendChild(box); velBtn(d, '[data-rq]', b => ({ a: 'vl7req', c: +b.dataset.rq })); } return true; }
  return next(m, now); }, 9010); }

// ############################################################
// ### antes js/veludo8.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  CASA DE VELUDO 8 (lista 8, 28/11)
//  · Suíte com até 3 moças: pedir companhia com a suíte alugada leva junto as moças da sua mesa; subir sozinho pelo
//    elevador não deixa ninguém para trás (elas sobem atrás). Lá em cima elas seguem você: sentam perto quando você
//    senta, entram na banheira quando você entra, vão à varanda e fumam com você, deitam todas na cama; o carinho
//    se reveza entre as três e, paradas, elas trocam carinho entre si.
//  · A criada sobe pelo elevador, deixa a bandeja de bebidas na mesinha da sala e volta; no 🍾 Rodada ela vem
//    recolher a bandeja e trazer outra.
//  · Na mesa (reservado): ✋ (Saudar) sentado chama uma moça e a Jade, que anota o pedido e traz; falando com uma
//    moça dá para chamá-la para a sua mesa.
// ============================================================
const VL8 = { trayItems: ['firemead', 'firemead', 'ale', 'ale', 'tea', 'tea'], nnEvery: [25000, 45000], rotBed: 22000, wine: 15, tea: 8 };
const VL8_TEA = [1.5, 6.5], VL8_LIFT3 = [11.6, 3.4], VL8_BALC = [[5.3, 1.3], [6.5, 1.6], [7.7, 1.3]];   /* mesinha da sala, saída do elevador, lugares na varanda (v a partir da fachada) */

// ---------------- SERVIDOR ----------------
function vl8Party(p, girls) {   /* começa a festa (mesmo fluxo da veludo6) com as moças dadas, sem precisar estar sentado no reservado */
  const now = Date.now(), L = girls.filter((g, i) => S.npcs[g] && girls.indexOf(g) === i).slice(0, 3); if (!L.length) return false;
  const cost = vl6Cost(L.length); if ((p.gold || 0) < cost) { tell(p, 'Com ' + L.length + ' moças, a festa custa ' + cost + ' de ouro (a suíte já inclui uma companhia).'); return false; }
  p.gold -= cost; sendStat(p); for (const g of L) { if (S.vlTable && S.vlTable[g] && typeof vl4EndTable === 'function') vl4EndTable(g); if (S.vlOffer) delete S.vlOffer[g]; if (typeof vl5Drop === 'function') vl5Drop(g, true); }
  if (p.aff && typeof affEnd === 'function') affEnd(p); if (p.sit) { p.sit = null; Net.toOne(p.id, { t: 'velfx', k: 'stand' }); }
  p.vlVisit = { k: 'suite', until: now + VL6.partyMs }; S.vlParty = S.vlParty || {};
  const P = S.vlParty[p.id] = { girls: L, stage: 'walk', t: now, mv: {} };
  L.forEach((g, k) => { const n = S.npcs[g]; n.sitting = 0; vl6Hold(n, now); P.mv[g] = { pts: vl5Path(n, VL6_LIFT[k][0], VL6_LIFT[k][1], 0), i: 0 }; });
  empSay(S.npcs[L[0]], vl6Pick(VL6_LINES.up));
  tell(p, 'Para a suíte com ' + L.map(g => S.npcs[g].name).join(', ') + (cost ? ' (' + cost + ' de ouro)' : '') + '. Vá até o elevador, na parede leste: elas sobem com você.'); return true; }
const vl8Tgt = (P, n, u, v, sit, dir) => { const M = P.m8[n.id]; if (M && Math.hypot(M.u - u, M.v - v) < 0.3 && M.sit === sit) return; const b = velB('velvet'), D = bDims(b)[1]; let pts; if (v > D - 0.3) { pts = (vl5Path(n, u, D - 0.6, 3) || []).concat([localToWorld(b, u, D - 0.1), localToWorld(b, u, v)]); } else pts = vl5Path(n, u, v, 3) || [localToWorld(b, u, v)];   /* varanda: fora da grade de passos, vai reto da porta até o lugar */
  P.m8[n.id] = { u, v, sit, dir, pts, i: 0 }; n.sitting = 0; };
function vl8Free(b, bi, u, v) { const [x, y] = localToWorld(b, u, v); return typeof canStandFloor !== 'function' || canStandFloor(x, y, bi, 3, 0.22); }
function vl8OnBalc(b, p) { const [, v] = worldToLocal(b, p.x, p.y); return v > bDims(b)[1] - 0.3; }
function vl8Party3(p, P, G0, now, dt) {
  const b = velB('velvet'), bi = vlBi(), [pu, pv] = worldToLocal(b, p.x, p.y), D = bDims(b)[1]; P.m8 = P.m8 || {};
  /* entrou na banheira ou deitou na cama: as moças vão junto */
  const [tx, ty] = localToWorld(b, AF2.vtub[0], AF2.vtub[1]); if (dist(p.x, p.y, tx, ty) < AF2.vtubR - 0.2 && !p.sit) { vl6Msg(p, 'tub'); return; }
  const bed = BEDS.findIndex(q => q.vlRoom === 'suite'); if (bed >= 0 && p.sleep === bed) { P.stage = 'bed'; P.bed = bed; P.t3 = now; P.lay = now; P.li = 0; P.liT = 0; vl6Ui(p, P); return; }
  /* onde cada uma fica */
  const balc = vl8OnBalc(b, p); p.vl8Balc = balc ? 1 : 0; let spots;
  if (p.sit) { const seats = WORLD.seats.map((q, i) => [q, i]).filter(([q]) => q.bi === bi && (q.fl || 0) === 3 && dist(q.x, q.y, p.x, p.y) > 0.3 && dist(q.x, q.y, p.x, p.y) < 4).sort((a, c) => dist(a[0].x, a[0].y, p.x, p.y) - dist(c[0].x, c[0].y, p.x, p.y));
    spots = G0.map((n, k) => { const s = seats[k]; if (s) { const [u, v] = worldToLocal(b, s[0].x, s[0].y); return [u, v, 1, s[0].dir]; } return null; }); }
  else if (balc) spots = G0.map((n, k) => [VL8_BALC[k][0], D + VL8_BALC[k][1], 0, 2]);
  else { const moved = !P.anc || Math.hypot(P.anc[0] - pu, P.anc[1] - pv) > 1.1; if (moved) P.anc = [pu, pv];
    const off = [[-0.85, 0.55], [0.85, 0.55], [0, 1.05]], [au, av] = P.anc; spots = G0.map((n, k) => { for (const sc of [1, 1.5, 0.7]) { const u = au + off[k][0] * sc, v = av + off[k][1] * sc; if (vl8Free(b, bi, u, v)) return [u, v, 0, null]; } return [VL6_SALA[k][0], VL6_SALA[k][1], 0, null]; }); }
  G0.forEach((n, k) => { if (n.aff && n.aff.w === p.id) { vl6Hold(n, now); return; } if (S.affNP && (S.affNP[n.id] || Object.values(S.affNP).some(X => X.b === n.id))) return;   /* em carinho: fica parada */
    const sp = spots[k] || [VL6_SALA[k][0], VL6_SALA[k][1], 0, null]; vl8Tgt(P, n, sp[0], sp[1], sp[2], sp[3]); const M = P.m8[n.id];
    if (M.i < M.pts.length) { M.i = vl5Move(n, M.pts, M.i, dt); vl6Hold(n, now); }
    else { n.walk = false; vl6Pos(n, M.u, M.v, 3, M.sit && M.dir != null ? M.dir : n.dir, M.sit); if (!M.sit) vl5Face(n, balc ? n.x : p.x, balc ? n.y + 3 : p.y); } });
  /* música e dança, carinho com você (parado perto delas) e entre elas */
  if (P.dance > now) { if (now - (P.da || 0) > 3000) { P.da = now; for (const n of G0) if (!(n.aff && n.aff.w === p.id)) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'dance', ms: 3200 }); if (Math.random() < 0.3) empSay(G0[Math.floor(Math.random() * G0.length)], vl6Pick(VL6_LINES.dance)); } return; }
  const still = !P.lastP || Math.hypot(P.lastP[0] - p.x, P.lastP[1] - p.y) < 0.05; P.lastP = [p.x, p.y];
  if (still && !balc && G0.some(n => dist(n.x, n.y, p.x, p.y) < 1.5)) vl6Rot(p, P, p.sit ? ['sShoulder', 'sLean', 'sKiss', 'sHand'] : ['hug', 'kissF', 'hold'], now);
  if (G0.length >= 2 && still && now > (P.nnT || 0) && typeof af3Start === 'function') { P.nnT = now + VL8.nnEvery[0] + Math.random() * (VL8.nnEvery[1] - VL8.nnEvery[0]);
    const fr = G0.filter(n => !n.aff && !(S.affNP && (S.affNP[n.id] || Object.values(S.affNP).some(X => X.b === n.id))) && P.m8[n.id] && P.m8[n.id].i >= P.m8[n.id].pts.length);
    if (fr.length >= 2) { const [a, c] = fr; const k = p.sit ? 'hand' : ['hug', 'kissF', 'hand'][Math.floor(Math.random() * 3)]; if (af3Start(a, c, k, 9000, 1)) { if (typeof vl4SendNN === 'function') vl4SendNN(true); if (Math.random() < 0.5) empSay(a, ['Você é linda, sabia?', 'Vem cá, querida.', 'Que noite boa.'][Math.floor(Math.random() * 3)]); } } } }
function vl8Bed(p, P, G0, now) {   /* as três deitam com você; o abraço se reveza entre elas */
  const b = velB('velvet'), B = BEDS[P.bed]; if (!B) { vl6End(p.id); return; }
  if (p.sleep !== P.bed) { if (P.lay) { const ok = now - P.lay >= VL6.layMs; if (ok) p.vlRest = { until: now, who: G0.map(n => n.name).join(', ') }; for (const n of G0) n.sleeping = false; vl6ToParty(p, P, G0, now); P.m8 = {}; tell(p, ok ? 'Você levanta descansado; elas levantam com você.' : 'Você levantou; elas levantam com você.'); } return; }
  if (now - (P.liT || 0) > VL8.rotBed || !p.aff) { P.liT = now; P.li = ((P.li == null ? -1 : P.li) + 1) % G0.length; if (p.aff && typeof affEnd === 'function') affEnd(p); const lead = G0[P.li]; if (lead) { lead.sleeping = false; affStart(p, lead, Math.random() < 0.3 ? 'bKiss' : 'bHold'); if (Math.random() < 0.4) empSay(lead, vl6Pick(VL6_LINES.bed)); } }
  let k2 = 0; G0.forEach(n => { if (n.aff && n.aff.w === p.id) { vl6Hold(n, now); return; } const [u, v] = VL6_BEDG[Math.min(k2++, VL6_BEDG.length - 1)]; const [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.sleeping = true; n.walk = false; vl6Pos(n, u, v, 3, B.dir || 0); }); }
/* a criada: sobe pelo elevador, deixa a bandeja na mesinha e volta (recolhe a velha quando traz uma nova) */
function vl8MaidCall(p, P) { if (P.maid) { tell(p, 'A criada já está a caminho.'); return; } const b = velB('velvet'), bi = vlBi(), id = 'vl_maidS', [mx, my] = localToWorld(b, VL8_LIFT3[0], VL8_LIFT3[1]);
  if (S.npcs[id]) visGone(S.npcs[id]); const v = { id, kind: 'vl_maid', name: 'Xiu, a criada', transient: true, court: 'praz', x: mx, y: my, z: 0, fl: 3, fb: bi, hp: 100, maxHp: 100, downed: null, dead: false, dir: 5 }; S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) });
  P.maid = { ph: 'in', pts: vl5Path(v, VL8_TEA[0] + 0.7, VL8_TEA[1] + 0.2, 3) || [], i: 0 }; empSay(v, 'Com licença, a bandeja da suíte.'); }
function vl8MaidTick(p, P, G0, now, dt) { const M = P.maid; if (!M) return; const n = S.npcs.vl_maidS; if (!n) { P.maid = null; return; } const b = velB('velvet'), bi = vlBi(), key = 'vl8|' + bi;
  if (M.ph === 'in' || M.ph === 'out') { M.i = vl5Move(n, M.pts, M.i, dt); if (M.i < M.pts.length) return; n.walk = false;
    if (M.ph === 'out') { visGone(n); P.maid = null; return; }
    M.ph = 'put'; M.t = now; const [tx, ty] = localToWorld(b, VL8_TEA[0], VL8_TEA[1]); n.dir = dirFromVecS(tx - n.x, ty - n.y); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'kneelput', ms: 1600, tx, ty }); return; }
  if (M.ph === 'put' && now - M.t > 1700) { const [tx, ty] = localToWorld(b, VL8_TEA[0], VL8_TEA[1]), old = S.fdTray && S.fdTray[key];
    fdTraySet(key, { items: VL8.trayItems.slice(), n0: VL8.trayItems.length, fl: 3, bi, x: tx, y: ty, low: 1 }); empSay(n, old ? 'Levo a bandeja vazia e deixo uma nova. Bom proveito.' : 'A bandeja fica na mesinha. Bom proveito.');
    for (const g of G0) if (!g.aff) near(g.x, g.y, { t: 'anim', w: 'n', id: g.id, a: 'cheer', ms: 1400 }); if (G0[0]) empSay(G0[0], vl6Pick(VL6_LINES.round));
    M.ph = 'out'; M.pts = vl5Path(n, VL8_LIFT3[0], VL8_LIFT3[1], 3) || []; M.i = 0; } }
if (typeof vl6Tick === 'function' && typeof S !== 'undefined') {
  Nae.gancho('vl6Tick', 'veludo.vl6Tick-veludo8', function (next, now) { if (!S.vlParty) return next(now); const b = velB('velvet'), bi = vlBi(), dt = Math.min(0.5, (now - (S.vl8T || now)) / 1000); S.vl8T = now;
    const hold = {};
    for (const pid in S.vlParty) { const P = S.vlParty[pid], p = S.players[pid]; if (!p || !b) continue;
      /* subiu sozinho pelo elevador: as moças sobem atrás (antes ficavam esperando lá embaixo) */
      if (P.stage === 'walk' && (p.fl || 0) === 3 && p.fb === bi) { P.girls.forEach((g, k) => { const n = S.npcs[g]; if (!n) return; const [u, v] = VL6_LIFT[k], [x, y] = localToWorld(b, u, v); n.x = x; n.y = y; n.fl = 3; n.fb = bi; vl6Hold(n, now); P.mv[g] = { pts: vl5Path(n, VL6_SALA[k][0], VL6_SALA[k][1], 3), i: 0 }; }); P.stage = 'up'; P.t1 = now; tell(p, 'As moças sobem logo atrás de você.'); }
      if (P.stage === 'party' || P.stage === 'bed') { hold[pid] = P.stage; P.stage = 'p8'; } }
    next(now);
    for (const pid in hold) { const P = S.vlParty && S.vlParty[pid]; if (!P) continue; P.stage = hold[pid]; const p = S.players[pid]; if (!p) continue; const G0 = P.girls.map(g => S.npcs[g]).filter(Boolean); if (!G0.length) continue;
      if (P.stage === 'party') { if (!P.tray8) { P.tray8 = 1; vl8MaidCall(p, P); } vl8Party3(p, P, G0, now, dt); } else vl8Bed(p, P, G0, now);
      vl8MaidTick(p, P, G0, now, dt); }
    for (const pid in S.vlParty) { const P = S.vlParty[pid], p = S.players[pid]; if (p && P.stage === 'tub' && P.maid) vl8MaidTick(p, P, P.girls.map(g => S.npcs[g]).filter(Boolean), now, dt); } }, 9300);
}
if (typeof vl6End === 'function' && typeof S !== 'undefined') { Nae.gancho('vl6End', 'veludo.vl6End-veludo8', function (next, pid, why) { const P = S.vlParty && S.vlParty[pid]; if (P && P.maid && S.npcs.vl_maidS) visGone(S.npcs.vl_maidS); const p = S.players[pid]; if (p) p.vl8Balc = 0; return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9300); }
/* 🍾 Rodada: agora a criada sobe com a bandeja (paga a rodada) */
if (typeof vl6Msg === 'function' && typeof S !== 'undefined') { Nae.gancho('vl6Msg', 'veludo.vl6Msg-veludo8', function (next, p, k) { const P = S.vlParty && S.vlParty[p.id];
  if (k === 'round' && P && P.stage !== 'walk' && P.stage !== 'up') { if ((p.gold || 0) < VL6.round) { tell(p, 'Uma rodada custa ' + VL6.round + ' de ouro.'); return; } if (P.maid) { tell(p, 'A criada já está a caminho.'); return; } p.gold -= VL6.round; sendStat(p); vl8MaidCall(p, P); tell(p, 'A criada sobe pelo elevador com uma bandeja nova. Na mesinha da sala, F pega uma bebida.'); return; }
  if (k === 'bed' && P) { const r = next.apply(this, Array.prototype.slice.call(arguments, 1)); if (S.vlParty[p.id]) { S.vlParty[p.id].li = -1; S.vlParty[p.id].liT = 0; } return r; }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9300); }
/* fumar na varanda: as moças por perto fumam junto */
function vl8Smoke(p) { const P = S.vlParty && S.vlParty[p.id]; if (!P || !p.vl8Balc) return; for (const g of P.girls) { const n = S.npcs[g]; if (n && dist(n.x, n.y, p.x, p.y) < 3 && typeof empSmoke === 'function') setTimeout(() => { if (S.npcs[g]) empSmoke(n, 9000); }, 400 + Math.random() * 1500); } }
/* pedir companhia com a suíte alugada: vão todas as da sua mesa (e a que você chamou) */
if (typeof velMsg === 'function' && typeof S !== 'undefined') { Nae.gancho('velMsg', 'veludo.chamar-mocas', function (next, p, m) { const now = Date.now();
  if (m && m.a === 'company' && typeof vlSuiteOwn === 'function' && vlSuiteOwn(p) && !(S.vlParty && S.vlParty[p.id])) { const T = VEL_STAFF.find(t => t.id === m.id && t.menu === 'comp'), n = T && velStaffNear(p, T.id); if (n) { const L = [m.id].concat(vl6Girls(p)); if (vl8Party(p, L)) return; return; } }
  if (m && m.a === 'call8g') { vl8CallGirl(p, String(m.id || ''), now); return; }
  if (m && m.a === 'call8') { vl8Call(p, now); return; }
  if (m && m.a === 'order8') { vl8Order(p, String(m.k || ''), now); return; }
  return next(p, m); }, 9300); }
/* chamar à mesa: falando com a moça (ela vai até o seu reservado) ou com ✋ sentado (a mais perto vem, e a Jade vem anotar o pedido) */
function vl8MyBooth(p) { const B = vlBooths(); for (const c in B.own) if (typeof vl5MyTable === 'function' ? vl5MyTable(p, +c) : B.own[c] === estOwner(p)) return +c; return -1; }
function vl8CallGirl(p, g, now) { const n = S.npcs[g], T = VEL_STAFF.find(t => t.id === g && t.menu === 'comp'); if (!n || !T) return; if (vl8MyBooth(p) < 0) { empSay(n, 'Você não tem mesa, querido. Fale com a Mirela para reservar uma.'); return; }
  if (S.vlTable && S.vlTable[g]) { empSay(n, S.vlTable[g].who === p.id ? 'Já estou com você, querido.' : 'Estou com outro cliente agora. Mais tarde?'); return; }
  p.vl8Want = { g, until: now + 150000 }; p._vl5Next = now; if (p.vlDecl) delete p.vlDecl[g]; if (S.vl5 && S.vl5[g] && S.vl5[g].a !== 'offer') vl5Drop(g, true);
  empSay(n, p.sit ? 'Já vou, querido.' : 'Sente-se no seu reservado, eu já vou.'); }
function vl8Call(p, now) { if (!p.sit || !vlInside(p) || (p.fl || 0)) return; const s = vl4BoothSeat(p); if (!s || !vl5MyTable(p, s.vb)) return;
  if (now - (p.vl8CallT || 0) < 8000) return; p.vl8CallT = now; const mine = Object.values(S.vlTable || {}).filter(X => X.who === p.id).length;
  if (mine < (typeof AF4 !== 'undefined' ? AF4.girls : 3)) { const free = VEL_STAFF.filter(t => t.menu === 'comp' && S.npcs[t.id] && !(S.npcs[t.id].fl || 0) && !(S.vlTable && S.vlTable[t.id]) && !(S.vlOffer && S.vlOffer[t.id]) && !(S.vlEsc && S.vlEsc[t.id]) && !vl6Who(t.id)).map(t => S.npcs[t.id]).sort((a, c) => dist(a.x, a.y, p.x, p.y) - dist(c.x, c.y, p.x, p.y));
    if (free[0]) { p.vl8Want = { g: free[0].id, until: now + 150000 }; p._vl5Next = now; if (p.vlDecl) delete p.vlDecl[free[0].id]; if (S.vl5 && S.vl5[free[0].id] && S.vl5[free[0].id].a !== 'offer') vl5Drop(free[0].id, true); empSay(free[0], 'Estou indo!'); } }
  const J = S.npcs.vl_jade, TJ = VEL_STAFF.find(t => t.id === 'vl_jade'); if (J && TJ && !(S.vl5[TJ.id] && S.vl5[TJ.id].a === 'order8')) { const [u, v] = vl5BoothPt(s.vb, 'vl_jade'), pts = vl5Path(J, u, v); if (pts) { S.vl5.vl_jade = { id: 'vl_jade', a: 'order8', pid: p.id, c: s.vb, ph: 'go', t: now, pts, i: 0, dur: 25000, home: TJ.at }; empSay(J, 'Já vou até a sua mesa!'); } } }
if (typeof vl5OfferFor === 'function' && typeof S !== 'undefined') { Nae.gancho('vl5OfferFor', 'veludo.vl5OfferFor-veludo8', function (next, g, now) {   /* quem foi chamada vai direto até quem chamou */
  for (const p of Object.values(S.players)) { const W = p.vl8Want; if (!W || W.g !== g) continue; if (now > W.until) { p.vl8Want = null; continue; } if (!p.sit || (p.fl || 0) || !vlInside(p) || p.vlOffer) continue; const s = vl4BoothSeat(p); if (!s || !vl5MyTable(p, s.vb)) continue; const fs = vl4FreeSeat(p, s.vb); if (fs < 0) continue; p.vl8Want = null; return { p, c: s.vb, fs }; }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9300); }
const VL8_MENU = [['wine', '🍷 Taça de vinho doce', VL8.wine], ['tea', '🍵 Chá de jasmim', VL8.tea], ['girls', '🥂 Bebida para as moças da mesa', 0], ['tray', '🍾 Bandeja para a mesa', 0]];
function vl8Order(p, k, now) { const J = S.npcs.vl_jade, L = S.vl5 && S.vl5.vl_jade; if (!J || !L || L.a !== 'order8' || L.pid !== p.id) return; L.dur = 0; const it = VL8_MENU.find(x => x[0] === k); if (!it) { empSay(J, 'Qualquer coisa, é só levantar a mão.'); return; }
  if (k === 'tray') { velMsg(p, { a: 'tray' }); return; }
  if (k === 'girls') { const mine = Object.keys(S.vlTable || {}).filter(g => S.vlTable[g].who === p.id); if (!mine.length) { empSay(J, 'Ainda não tem moça na sua mesa.'); return; } const cost = VL4.drink * mine.length; if ((p.gold || 0) < cost) { empSay(J, 'São ' + cost + ' de ouro, querido.'); return; } p.gold -= cost; sendStat(p);
    setTimeout(() => { for (const g of mine) { const T0 = S.vlTable && S.vlTable[g]; if (!T0) continue; T0.until = Date.now() + VL4.drinkMs; T0.stage = Math.max(T0.stage || 0, 1) + 1; T0.talkN = 0; const n = S.npcs[g]; if (n) near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'cheer', ms: 1400 }); } empSay(J, 'Para as moças. Saúde!'); }, 6000); return; }
  if ((p.gold || 0) < it[2]) { empSay(J, 'São ' + it[2] + ' de ouro, querido.'); return; } p.gold -= it[2]; sendStat(p); empSay(J, 'Já trago.');
  setTimeout(() => { if (!S.players[p.id]) return; const t = Date.now(); if (k === 'wine') { p.water = Math.min(100, (p.water ?? 100) + 15); p.buffs.warm = Math.max(p.buffs.warm || 0, t + 180000); if (typeof aleDrink === 'function') aleDrink(p, t, 1); tell(p, 'A Jade traz a taça de vinho doce: sede, calor do vinho.'); }
    else { p.water = Math.min(100, (p.water ?? 100) + 25); p.cst = Math.min(cstMaxOf(p), (p.cst || 0) + 30); near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'drinkb', ms: 1600 }); tell(p, 'A Jade traz o chá de jasmim: sede e fôlego.'); } sendStat(p); if (S.npcs.vl_jade) empSay(S.npcs.vl_jade, vl5Pick(VL5_LINES.jade)); }, 6000); }
if (typeof velTick === 'function' && typeof S !== 'undefined') { Nae.gancho('velTick', 'veludo.pedido-da-jade', function (next, now) { next(now); try { const L = S.vl5 && S.vl5.vl_jade; if (L && L.a === 'order8' && L.ph === 'do' && !L.asked) { L.asked = 1; const J = S.npcs.vl_jade, p = S.players[L.pid]; if (J && p) { vl5Face(J, p.x, p.y); empSay(J, 'O que vai ser, querido?'); vl5Anim(J, 'bow', 1200); Net.toOne(p.id, { t: 'vl8order', l: VL8_MENU.map(x => [x[0], x[1], x[0] === 'girls' ? VL4.drink : x[0] === 'tray' ? (typeof AF4 !== 'undefined' && AF4.tray) || 150 : x[2]]) }); } } } catch (e) { } }, 9300); }

// ---------------- CLIENTE ----------------
/* ✋ sentado no seu reservado: chama sem levantar */
function vl8SeatCall() { if (typeof G === 'undefined' || !G.me || !G.me.sit || (G.me.fl | 0)) return false; const bi = WORLD.bld[tileAt(G.me.x, G.me.y)], b = BUILDINGS[bi]; if (!b || b.deco !== 'velvet') return false; Net.send({ t: 'vel', a: 'call8' }); G.me.emote = { k: 'salute', t0: performance.now() }; return true; }
function vl8BalcNear() { if (typeof G === 'undefined' || !G.me || (G.me.fl | 0) !== 3) return false; const b = BUILDINGS[G.me.fb]; if (!b || b.deco !== 'velvet') return false; const [, v] = worldToLocal(b, G.me.x, G.me.y); return v > bDims(b)[1] - 0.3; }
if (typeof emoteList === 'function' && typeof G !== 'undefined') { Nae.gancho('emoteList', 'veludo.emoteList-veludo8', function (next) { const L = next(); if (vl8BalcNear() && !L.some(e => e.k === 'smoke')) return [{ k: 'smoke', n: 'Fumar', i: '🚬' }].concat(L); return L; }, 9300); }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo8', function (next, m, now) {
  if (m.t === 'vl8order') { let d = document.getElementById('vl8-order'); if (d) d.remove(); d = document.createElement('div'); d.id = 'vl8-order'; d.className = 'aff-box';
    d.innerHTML = '<div class="aff-h">🍶 Pedido para a Jade</div><div class="aff-row">' + m.l.map(([k, nm, c]) => '<button type="button" data-k="' + k + '">' + nm + (c ? ' <small>(' + c + ')</small>' : '') + '</button>').join('') + '</div><div class="aff-row"><button type="button" data-k="none">Nada, obrigado</button></div>';
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { d.remove(); Net.send({ t: 'vel', a: 'order8', k: b.dataset.k }); }); document.body.appendChild(d); setTimeout(() => { if (d.parentNode) d.remove(); }, 25000); return true; }
  const r = next(m, now);
  if (m.t === 'velmenu' && m.k === 'comp') { try { const d = $('tequip'); if (d && d.classList.contains('vel-panel') && !d.querySelector('.vel8-call')) { const box = document.createElement('div'); box.className = 'vel8-call';
      box.innerHTML = '<div class="tq-btns"><button class="est-btn" data-c8>🪑 Venha sentar comigo<small>ela vai até o seu reservado</small></button></div>'; d.appendChild(box); box.querySelector('[data-c8]').onclick = () => { Net.send({ t: 'vel', a: 'call8g', id: m.id }); d.classList.add('hidden'); }; } } catch (e) { } }
  return r; }, 9300); }

// ############################################################
// ### antes js/veludo9.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
/* ============================================================
   CASA DE VELUDO 9 (v1.173.0)
   1. Convite: a moça que você chamou senta direto com você (sem pedir taça antes).
   2. Reserva: o reservado é seu até você sair da casa (não acaba à meia-noite).
   3. Banquinhos perto do palco: sentado neles, ✋ chama a Jade para pedir vinho ou chá.
   4. Clientes a pé: os clientes dos reservados, os mercadores e os artistas do show vêm de casa pelas ruas
      e voltam para casa no fim (ninguém mais aparece ou some do nada).
   5. Pista: durante o show, clientes levantam da mesa para dançar perto do palco (ou em volta de quem dança).
   6. Mais movimento: passantes entram, vão ao balcão, dançam e vão embora.
   7. Comprar a casa: com a Dama Ysolde; ela passa a trabalhar para você, sua parte do que entra na casa
      fica guardada com ela e tudo lá dentro é por conta da casa para você.
   ============================================================ */
const VL9 = { price: 12000, share: 0.4, npcPay: 3, grace: 60000, walkSpd: 1.15, inSpd: 1.2, maxWalk: 240000, passN: 4, floorMax: 3 };
const VL9_PASS_KINDS = ['v_trav1', 'v_trav2', 'v_trav3', 'dealer', 'butler', 'v_segm'];
const VL9_FLOOR = [[5.2, 6.9], [6.5, 7.2], [7.8, 6.9], [4.6, 6.1], [8.4, 6.1], [6.0, 7.9], [7.0, 7.9]];
const VL9_SHOWIDS = /^vl_(d[12]|m[123])$/, VL9_WALKIDS = /^vl_(g\d|mc|w\d|d[12]|m[123])/;

/* ---------------- SERVIDOR ---------------- */
function vl9InBld(q) { const b = typeof velB === 'function' ? velB('velvet') : null; if (!b || !q) return false; return q.x >= b.x - 0.5 && q.x < b.x + b.w - 0.5 && q.y >= b.y - 0.5 && q.y < b.y + b.h - 0.5; }

/* 1. convite: quem foi chamada senta direto (a taça da chegada é por conta dela) */
if (typeof vl5OfferFor === 'function' && typeof S !== 'undefined') { Nae.gancho('vl5OfferFor', 'veludo.vl5OfferFor-veludo9', function (next, g, now) { const r = next.apply(this, Array.prototype.slice.call(arguments, 1)); if (r && r.called) { S.vl9Called = S.vl9Called || {}; S.vl9Called[g] = r.p.id; } return r; }, 9900); }
if (typeof vl5GirlDo === 'function' && typeof S !== 'undefined') { Nae.gancho('vl5GirlDo', 'veludo.vl5GirlDo-veludo9', function (next, n, L, now) { const call = L && L.a === 'offer' && S.vl9Called && S.vl9Called[n.id] === L.pid; if (call) S._vl9Mute = n.id; let r; try { r = next.apply(this, Array.prototype.slice.call(arguments, 1)); } finally { S._vl9Mute = null; }
  try { if (L && L.a === 'offer' && r === 'keep' && S.vl9Called && S.vl9Called[n.id] === L.pid && S.vlOffer && S.vlOffer[n.id] && S.vlOffer[n.id].who === L.pid) { delete S.vl9Called[n.id]; const p = S.players[L.pid];
    if (p) { p.gold = (p.gold || 0) + VL4.drink; S._vl9Mute = n.id; try { velMsg(p, { a: 'drink', id: n.id, ok: 1 }); } finally { S._vl9Mute = null; } Net.toOne(p.id, { t: 'vloffer', off: 1 }); empSay(n, ['Obrigada pelo convite, querido.', 'Você chamou, eu vim.', 'Guardou um lugar para mim?'][Math.floor(Math.random() * 3)]); } } } catch (e) { console.warn('convite', e); }
  return r; }, 9900); }

if (typeof empSay === 'function' && typeof S !== 'undefined') { Nae.gancho('empSay', 'veludo.empSay-veludo9', function (next, n) { if (n && S._vl9Mute && n.id === S._vl9Mute) return; return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9900); }   /* a convidada não pede a taça */
/* 2. reserva até sair da casa */
if (typeof vlBooths === 'function' && typeof S !== 'undefined') { Nae.gancho('vlBooths', 'veludo.vlBooths-veludo9', function (next) { const R = velRec(), d = estDay();
  if (R.booth && R.booth.d !== d) { const keep = {}; for (const c in R.booth.own) { const k = R.booth.own[c]; if (Object.values(S.players).some(q => estOwner(q) === k && vl9InBld(q))) keep[c] = k; } const B = next(); Object.assign(B.own, keep); return B; }
  return next(); }, 9900); }
function vl9BoothTick(now) { const B = vlBooths(); S.vl9Seen = S.vl9Seen || {};
  for (const c in B.own) { const k = B.own[c], p = Object.values(S.players).find(q => estOwner(q) === k); const key = c + '|' + k;
    if (p && vl9InBld(p)) { S.vl9Seen[key] = now; continue; } if (!S.vl9Seen[key]) { S.vl9Seen[key] = now; continue; }
    if (now - S.vl9Seen[key] > VL9.grace) { delete B.own[c]; delete S.vl9Seen[key]; if (typeof estateSave === 'function') estateSave(); if (p) tell(p, 'Você saiu da Casa de Veludo: o reservado ' + ((VL2.booths[c] || {}).n || '') + ' foi liberado.'); } } }
if (typeof velMsg === 'function' && typeof S !== 'undefined') { Nae.gancho('velMsg', 'veludo.reservado-convite', function (next, p, m) { const had = m && m.a === 'booth' ? vlMine(p) : null; const r = next(p, m); if (m && m.a === 'booth' && had == null && vlMine(p) != null) tell(p, 'O reservado é seu até você sair da casa.'); return r; }, 9900); }

/* 3. banquinhos perto do palco: ✋ chama a Jade para anotar (vinho ou chá) */
function vl9Stool(p) { if (!p.sit || (p.fl || 0) || !vlInside(p)) return null; const bi = vlBi(); return WORLD.seats.find(s => s.bi === bi && s.vb == null && !(s.fl || 0) && Math.abs(s.x - p.x) < 0.3 && Math.abs(s.y - p.y) < 0.3) || null; }
if (typeof vl8Call === 'function' && typeof S !== 'undefined') { Nae.gancho('vl8Call', 'veludo.vl8Call-veludo9', function (next, p, now) { const st = vl9Stool(p); if (!st) return next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (now - (p.vl8CallT || 0) < 8000) return; p.vl8CallT = now; const J = S.npcs.vl_jade, TJ = VEL_STAFF.find(t => t.id === 'vl_jade'); if (!J || !TJ) return;
  const L0 = S.vl5 && S.vl5.vl_jade; if (S.vlTrayRun || (L0 && L0.a === 'order8')) { tell(p, 'A Jade está ocupada com outro pedido; já, já ela vem. Levante a mão de novo daqui a pouco.'); return; }
  const b = velB('velvet'), [u, v] = worldToLocal(b, st.x, st.y); let pts = null; for (const [du, dv] of [[0, -0.65], [0, 0.65], [0.65, 0], [-0.65, 0]]) { pts = vl5Path(J, u + du, v + dv); if (pts) break; } if (!pts) return;
  S.vl5.vl_jade = { id: 'vl_jade', a: 'order8', pid: p.id, c: -1, stool: 1, asked: 1, ph: 'go', t: now, pts, i: 0, dur: 25000, home: TJ.at }; empSay(J, 'Já vou aí!'); }, 9900); }
if (typeof velTick === 'function' && typeof S !== 'undefined') { Nae.gancho('velTick', 'veludo.banquinho', function (next, now) { const r = next(now);
  try { const L = S.vl5 && S.vl5.vl_jade; if (L && L.stool && L.a === 'order8' && L.ph === 'do' && !L.stoolAsk) { L.stoolAsk = 1; const J = S.npcs.vl_jade, p = S.players[L.pid]; if (J && p) { vl5Face(J, p.x, p.y); empSay(J, 'O que vai ser?'); vl5Anim(J, 'bow', 1200); Net.toOne(p.id, { t: 'vl8order', l: VL8_MENU.filter(x => x[0] === 'wine' || x[0] === 'tea').map(x => [x[0], x[1], x[2]]) }); } } } catch (e) { }
  return r; }, 9900); }

/* 4–6. clientes, artistas e passantes andando de casa até a casa de Veludo e de volta */
function vl9Homes() { if (S._vl9H) return S._vl9H; const L = [], D = doorTiles(); for (const P of (typeof PROPS !== 'undefined' ? PROPS : [])) { if (P.kind !== 'house' || P.apt) continue; const d = D[P.bi]; if (d) L.push([d.ox, d.oy]); } const [ex, ey] = vl9Entry(); L.sort((a, c) => Math.hypot(a[0] - ex, a[1] - ey) - Math.hypot(c[0] - ex, c[1] - ey)); return (S._vl9H = L.length ? L.filter((h, i) => i < 4 || Math.hypot(h[0] - ex, h[1] - ey) < 80).slice(0, 9) : [[CENTER, CENTER + 6]]); }   /* as casas mais perto (nada do outro lado do rio) */
function vl9Home(id) { const H = vl9Homes(); let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return H[(h + estDay()) % H.length]; }
function vl9Entry() { const b = velB('velvet'); return localToWorld(b, 6.5, bDims(b)[1] - 0.8); }
function vl9Real(n) { S._vl9Real = 1; try { visGone(n); } finally { S._vl9Real = 0; } }
function vl9Go(n, goal, ph) { const W = n.vw || (n.vw = {}); W.ph = ph; W.goal = goal; W.pts = null; W.i = 0; W.door = 0; W.t = Date.now(); n.sitting = 0; if (n.dz && typeof dzSet === 'function') dzSet(n, null); }
function vl9Path(n, u, v) { let p = vl5Path(n, u, v); if (p) return p; const b = velB('velvet'), st = []; if (n.home && n.home.fu != null) st.push(localToWorld(b, n.home.fu, n.home.fv)); const [su, sv] = worldToLocal(b, n.x, n.y); for (const [du, dv] of [[0, -0.6], [0, 0.6], [0.6, 0], [-0.6, 0], [0.6, 0.6], [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6]]) st.push(localToWorld(b, su + du, sv + dv));
  for (const q0 of st) { const q = vl5Path({ x: q0[0], y: q0[1], fl: n.fl || 0 }, u, v); if (q) return [q0].concat(q); } return null; }   /* saindo de dentro de um reservado: primeiro para a frente da mesa */
/* um passo: lá fora pelas ruas (npcWalk, entra pela porta), lá dentro pela grade da casa (vl5Path) */
function vl9Step(n, W, dt) { const b = velB('velvet'), g = W.goal; if (!b || !g) return true;
  if (g.inner) {
    if (!W.door && !vlInside(n)) { const [ex, ey] = vl9Entry(); if (dist(n.x, n.y, ex, ey) < 0.8) { n.x = ex; n.y = ey; W.door = 1; } else { npcWalk(n, ex, ey, VL9.walkSpd, dt); n.walk = true; n.walking = true; return false; } }
    W.door = 1; if (!W.pts) { const [u, v] = worldToLocal(b, g.x, g.y); let pts = vl9Path(n, u, v); if (!pts && g.fu != null) { const q = vl9Path(n, g.fu, g.fv); if (q) pts = q.concat([[g.x, g.y]]); } W.pts = pts || [[g.x, g.y]]; W.i = 0; }
    W.i = vl5Move(n, W.pts, W.i, dt, VL9.inSpd); return W.i >= W.pts.length; }
  if (!W.door && vlInside(n)) { if (!W.pts) { const [ex, ey] = vl9Entry(), [u, v] = worldToLocal(b, ex, ey); W.pts = vl9Path(n, u, v) || [[ex, ey]]; W.i = 0; } W.i = vl5Move(n, W.pts, W.i, dt, VL9.inSpd); if (W.i >= W.pts.length) { W.door = 1; W.pts = null; } return false; }
  W.door = 1; if (dist(n.x, n.y, g.x, g.y) < 0.9) return true; npcWalk(n, g.x, g.y, VL9.walkSpd, dt); n.walk = true; n.walking = true; return false; }
/* recém-criados: vêm de casa até o lugar deles */
function vl9Mark() { S.vl9Back = S.vl9Back || {}; for (const id in S.npcs) { if (!VL9_WALKIDS.test(id)) continue; const n = S.npcs[id]; if (n._v9) continue; n._v9 = 1; if (S.vl9Back[id]) { delete S.vl9Back[id]; continue; } if (n.fl || 0) continue;
  const h = vl9Home(id), seat = { x: n.x, y: n.y, dir: n.dir, sit: n.sitting ? 1 : 0, inner: 1 }, c = /^vl_g(\d)/.exec(id); if (c && typeof vl5BoothPt === 'function') { const fp = vl5BoothPt(+c[1], id); seat.fu = fp[0]; seat.fv = fp[1]; }
  n.home = seat; n.x = h[0]; n.y = h[1]; vl9Go(n, seat, 'in'); } }
/* quem deveria sumir vai embora a pé */
if (typeof visGone === 'function' && typeof S !== 'undefined') { Nae.gancho('visGone', 'veludo.visGone-veludo9', function (next, n) {
  if (n && !S._vl9Real && VL9_WALKIDS.test(n.id || '') && S.npcs[n.id] === n && !n.dead && !n.downed) { if (n.fl || 0) { S.vl9Back = S.vl9Back || {}; S.vl9Back[n.id] = 1; return next.apply(this, Array.prototype.slice.call(arguments, 1)); }
    if (n.vw && n.vw.ph === 'out') return; const h = vl9Home(n.id); if (/^vl_mc/.test(n.id) && S.vl7At) delete S.vl7At[n.id]; vl9Go(n, { x: h[0], y: h[1] }, 'out'); return; }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9900); }
/* os puxões para o lugar (mercadores e artistas) não atrapalham quem está andando */
function vl9Hold(fn) { return function () { const sv = []; for (const id in S.npcs) { const n = S.npcs[id]; if (n.vw && n.vw.ph !== 'sat' && n.home && VL9_WALKIDS.test(id)) { sv.push([n, n.x, n.y, n.sitting, n.dir, n.fl, n.fb]); } }
  try { return fn.apply(this, arguments); } finally { for (const [n, x, y, s, d, fl, fb] of sv) { n.x = x; n.y = y; n.sitting = s; n.dir = d; n.fl = fl; n.fb = fb; } try { vl9Mark(); } catch (e) { } } }; }
if (typeof vl7MercTick === 'function' && typeof S !== 'undefined') Nae.gancho('vl7MercTick', 'veludo.vl7MercTick-veludo9', function (next, ...a) { return vl9Hold(next).apply(this, a); }, 9900);
if (typeof vlGuestsSpawn === 'function' && typeof S !== 'undefined') Nae.gancho('vlGuestsSpawn', 'veludo.vlGuestsSpawn-veludo9', function (next, ...a) { return vl9Hold(next).apply(this, a); }, 9900);
if (typeof velSpawn === 'function' && typeof S !== 'undefined') Nae.gancho('velSpawn', 'veludo.velSpawn-veludo9', function (next, ...a) { return vl9Hold(next).apply(this, a); }, 9900);
/* passantes: entram, vão ao balcão ou à pista, ficam um tempo e vão embora */
function vl9PassTick(now) { S.vl9P = S.vl9P || {}; const open = vlOpen() && !vlClosed();
  for (let k = 0; k < VL9.passN; k++) { const id = 'vl_w' + k, n = S.npcs[id], P = S.vl9P[k] || (S.vl9P[k] = { next: now + 20000 + k * 45000 });
    if (!open) { if (n && !(n.vw && n.vw.ph === 'out')) visGone(n); continue; }
    if (!n && now > P.next) { const h = vl9Home(id + now), b = velB('velvet'), sp = Math.random() < 0.6 ? VL5_SPOTS.bar[(k + Math.floor(now / 60000)) % VL5_SPOTS.bar.length] : VL9_FLOOR[(k * 3 + Math.floor(now / 60000)) % VL9_FLOOR.length], [x, y] = localToWorld(b, sp[0] + (Math.random() - 0.5) * 0.4, sp[1] + (Math.random() - 0.5) * 0.3);
      const v = { id, kind: VL9_PASS_KINDS[(k + Math.floor(now / 90000)) % VL9_PASS_KINDS.length], name: 'Visitante', transient: true, court: 'praz', x: h[0], y: h[1], z: 0, fl: 0, fb: -1, hp: 120, maxHp: 120, downed: null, dead: false, dir: 0, sitting: 0, _v9: 1 };
      S.npcs[id] = v; Net.toAll({ t: 'vspawn', v: visPublic(v) }); v.home = { x, y, dir: 0, sit: 0, inner: 1 }; vl9Go(v, v.home, 'in'); P.stay = now + 180000 + Math.random() * 240000; continue; }
    if (n && n.vw && (n.vw.ph === 'sat' || n.vw.ph === 'dance') && now > (P.stay || 0)) { visGone(n); P.next = now + 60000 + Math.random() * 120000; } } }
/* pista: no show, clientes levantam para dançar perto do palco (ou em volta de quem está dançando) */
function vl9FloorTick(now) { const h = empHour(), show = h >= VL_SHOW[0] && h < VL_SHOW[1] && vlOpen(); const b = velB('velvet'); if (!b) return;
  const all = Object.values(S.npcs).filter(n => n.vw && n.home && VL9_WALKIDS.test(n.id) && !VL9_SHOWIDS.test(n.id) && !n.dead && !n.downed), on = all.filter(n => n.vw.ph === 'floor' || n.vw.ph === 'dance');
  if (!show || on.length >= VL9.floorMax || Math.random() > 0.35) return;
  const busy = id => (S.vlTable && Object.values(S.vlTable).some(T => T.npc === id)) || (S.vl7At && S.vl7At[id]) || (S.vlGuestUp && S.vlGuestUp[id]);
  const cand = all.filter(n => n.vw.ph === 'sat' && now - (n.vw.satT || 0) > 45000 && !busy(n.id)); if (!cand.length) return; const n = cand[Math.floor(Math.random() * cand.length)];
  const p = typeof bjVelDancer === 'function' ? bjVelDancer() : null; let x, y; if (p) { const a = Math.random() * Math.PI * 2; x = p.x + Math.cos(a) * 1.1; y = p.y + Math.sin(a) * 1.1; } else { const sp = VL9_FLOOR[Math.floor(Math.random() * VL9_FLOOR.length)]; [x, y] = localToWorld(b, sp[0] + (Math.random() - 0.5) * 0.4, sp[1] + (Math.random() - 0.5) * 0.4); }
  vl9Go(n, { x, y, inner: 1 }, 'floor'); n.vw.until = 0; }
const VL9_STEPS = ['fk_passinho', 'fk_ombrinho', 'fk_destravada', 'fk_quadradinho', 'fk_maosalto'];
function vl9WalkTick(now, dt) { const b = velB('velvet');
  for (const n of Object.values(S.npcs)) { const W = n.vw; if (!W || !VL9_WALKIDS.test(n.id) || n.dead || n.downed || n.dragBy) continue;
    if (W.ph === 'sat') continue;
    if (W.ph === 'dance') { if (now > W.until) { dzSet(n, null); vl9Go(n, n.home, 'back'); } continue; }
    let done = false; try { done = vl9Step(n, W, dt); } catch (e) { done = true; }
    if (!done && now - W.t > VL9.maxWalk) { if (W.ph === 'out') { vl9Real(n); continue; } n.x = W.goal.x; n.y = W.goal.y; done = true; }   /* caminho travado: chega mesmo assim */
    if (!done) continue; n.walk = false; n.walking = false;
    if (W.ph === 'out') { vl9Real(n); continue; }
    if (W.ph === 'floor') { W.ph = 'dance'; W.until = now + 40000 + Math.random() * 50000; if (b) { const [sx, sy] = localToWorld(b, 6.5, 4.5), p = typeof bjVelDancer === 'function' ? bjVelDancer() : null; n.dir = p && dist(p.x, p.y, n.x, n.y) < 2 ? dirFromVecS(p.x - n.x, p.y - n.y) : dirFromVecS(sx - n.x, sy - n.y); }
      S.dzT0 = S.dzT0 || now; dzSet(n, { step: VL9_STEPS[Math.floor(Math.random() * VL9_STEPS.length)], t0: S.dzT0, mir: Math.random() < 0.5 ? 1 : 0, ph: 0, k: Math.round((0.8 + Math.random() * 0.3) * 100) / 100, j: 1 }); continue; }
    /* chegou ao lugar dele (reservado, banquinho, balcão ou palco) */
    const H = W.goal; n.x = H.x; n.y = H.y; if (H.dir != null) n.dir = H.dir; n.sitting = H.sit ? 1 : 0; W.ph = 'sat'; W.satT = now; } }
if (typeof velTick === 'function' && typeof S !== 'undefined') { Nae.gancho('velTick', 'veludo.casa-cheia', function (next, now) { next(now);
  try { if (!S.estate) return; const dt = Math.min(0.5, Math.max(0, (now - (S.vl9Last || now)) / 1000)); S.vl9Last = now; vl9WalkTick(now, dt);
    if (now - (S.vl9T || 0) > 3000) { S.vl9T = now; vl9Mark(); vl9PassTick(now); vl9FloorTick(now); vl9BoothTick(now); vl9OwnTick(now); } } catch (e) { console.warn('veludo9', e); } }, 9910); }

/* 7. comprar a casa: a Dama Ysolde passa a trabalhar para você */
function vl9Own() { return velRec().own || null; }
function vl9IsOwner(p) { const O = vl9Own(); return !!(O && p && O.k === estOwner(p)); }
function vl9OwnInfo(p) { const O = vl9Own(); return { t: 'vlown', price: VL9.price, share: Math.round(VL9.share * 100), owner: O ? O.name : null, mine: vl9IsOwner(p), bal: O && vl9IsOwner(p) ? O.bal | 0 : 0, tot: O && vl9IsOwner(p) ? O.tot | 0 : 0, today: O && vl9IsOwner(p) && O.day && O.day.d === estDay() ? O.day.v | 0 : 0 }; }
function vl9Earn(v) { const O = vl9Own(); if (!O || v <= 0) return; const s = Math.round(v * VL9.share * 100) / 100; O.bal = (O.bal || 0) + s; O.tot = (O.tot || 0) + s; if (!O.day || O.day.d !== estDay()) O.day = { d: estDay(), v: 0 }; O.day.v += s; S.vl9Dirty = 1; }
/* o que entra: o ouro gasto lá dentro pelos outros jogadores e o movimento dos clientes da casa; para o dono, tudo de graça */
function vl9OwnTick(now) { const O = vl9Own();
  for (const p of Object.values(S.players)) { const inn = vl9InBld(p) && !p.downed; if (!inn) { p._vlG = null; continue; } const g = p.gold || 0;
    if (p._vlG != null && g < p._vlG) { const spent = p._vlG - g; if (spent <= 3000) { if (O && O.k === estOwner(p)) { p.gold += spent; sendStat(p); if (now - (p._vl9FreeT || 0) > 60000) { p._vl9FreeT = now; tell(p, 'Por conta da casa: a Casa de Veludo é sua.'); } } else vl9Earn(spent); } }
    p._vlG = p.gold || 0; }
  if (O && vlOpen() && now - (S.vl9NpcT || 0) > 60000) { S.vl9NpcT = now; const b = velB('velvet'); const k = Object.values(S.npcs).filter(n => !n.dead && vl9InBld(n) && (VL9_WALKIDS.test(n.id) && !VL9_SHOWIDS.test(n.id) || (n.court === 'house' && n.hrole === 'lord'))).length; vl9Earn(k * VL9.npcPay / VL9.share); }
  if (S.vl9Dirty && now - (S.vl9SaveT || 0) > 60000) { S.vl9SaveT = now; S.vl9Dirty = 0; if (typeof estateSave === 'function') estateSave(); } }
if (typeof velMenu === 'function' && typeof S !== 'undefined') { Nae.gancho('velMenu', 'veludo.dona-da-casa', function (next, p, T, n) { const r = next(p, T, n);
  try { if (T && T.menu === 'ysolde') { Net.toOne(p.id, vl9OwnInfo(p)); const Y = S.npcs.vl_ysolde; if (Y && vl9IsOwner(p)) empSay(Y, ['Às suas ordens. A casa vai bem.', 'Bem-vindo de volta. A casa é sua, as moças sabem.', 'O cofre está em dia, como sempre.'][Math.floor(Math.random() * 3)]); } } catch (e) { }
  return r; }, 9700); }
if (typeof velMsg === 'function' && typeof S !== 'undefined') { Nae.gancho('velMsg', 'veludo.comprar-a-casa', function (next, p, m) {
  if (m && m.a === 'vl9buy') { const n = velStaffNear(p, 'vl_ysolde'); if (!n) return; const O = vl9Own(); if (O) { empSay(n, O.k === estOwner(p) ? 'A casa já é sua.' : 'A casa já tem dono, querido.'); return; }
    if ((p.gold || 0) < VL9.price) { empSay(n, 'A Casa de Veludo vale ' + VL9.price + ' de ouro. Nem uma moeda a menos.'); return; }
    p.gold -= VL9.price; p._vlG = p.gold; velRec().own = { k: estOwner(p), name: p.name, since: estDay(), bal: 0, tot: 0, day: { d: estDay(), v: 0 } }; sendStat(p); if (typeof estateSave === 'function') estateSave();
    empSay(n, 'Então está feito. Eu cuido da casa como sempre cuidei, só que agora para você.'); tell(p, '🏮 A Casa de Veludo é sua. A Dama Ysolde cuida dela para você: ' + Math.round(VL9.share * 100) + '% do que entra fica guardado com ela (fale com ela para recolher), e tudo lá dentro é por conta da casa para você.');
    if (typeof sys === 'function') sys('🏮 ' + p.name + ' comprou a Casa de Veludo.'); Net.toOne(p.id, vl9OwnInfo(p)); return; }
  if (m && m.a === 'vl9take') { const n = velStaffNear(p, 'vl_ysolde'); if (!n || !vl9IsOwner(p)) return; const O = vl9Own(), v = Math.floor(O.bal || 0); if (v < 1) { empSay(n, 'Ainda não entrou nada desde a última vez.'); return; }
    O.bal -= v; p.gold = (p.gold || 0) + v; p._vlG = p.gold; sendStat(p); if (typeof estateSave === 'function') estateSave(); empSay(n, 'Aqui está a sua parte: ' + v + ' de ouro. Conte, se quiser.'); Net.toOne(p.id, vl9OwnInfo(p)); return; }
  return next(p, m); }, 9910); }
/* a casa é do dono mesmo nas noites fechadas por uma família */
if (typeof vlAllowed === 'function' && typeof S !== 'undefined') { Nae.gancho('vlAllowed', 'veludo.vlAllowed-veludo9', function (next, p, C) { if (vl9IsOwner(p)) return true; return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 9900); }

/* ---------------- CLIENTE ---------------- */
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo9', function (next, m, now) {
  if (m.t === 'vlown') { const d = typeof $ === 'function' ? $('tequip') : null; if (!d || !d.classList.contains('vel-panel')) return true; let box = d.querySelector('.vl9-own'); if (!box) { box = document.createElement('div'); box.className = 'vl9-own'; d.appendChild(box); }
    if (m.mine) box.innerHTML = '<div class="est-cost">🏮 <b>A casa é sua.</b> Sua parte (' + m.share + '% do que entra) fica com a Dama Ysolde.<br>Hoje: <b>' + m.today + '</b> · desde a compra: <b>' + m.tot + '</b><br>Para recolher agora: <b>' + m.bal + '</b> de ouro.</div><div class="tq-btns"><button class="est-btn" data-v9="take">💰 Recolher a minha parte<small>' + m.bal + ' de ouro</small></button></div>';
    else if (m.owner) box.innerHTML = '<div class="est-cost">🏮 A casa pertence a <b>' + escAff(m.owner) + '</b>.</div>';
    else box.innerHTML = '<div class="tq-btns"><button class="est-btn" data-v9="buy">🏮 Comprar a Casa de Veludo<small>' + m.price + ' de ouro · ' + m.share + '% do que entra é seu e tudo lá dentro é de graça para você</small></button></div>';
    box.querySelectorAll('[data-v9]').forEach(b => b.onclick = () => Net.send({ t: 'vel', a: b.dataset.v9 === 'buy' ? 'vl9buy' : 'vl9take' })); return true; }
  return next(m, now); }, 9900); }

// ############################################################
// ### antes js/veludo10.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  CASA DE VELUDO, lista 12 (27/11)
//  · Moças (e todo NPC) sentam viradas como o assento manda (o jogo virava pela última passada).
//  · A Mirela, nas boas-vindas, vem para o lado de quem está no reservado.
//  · A bandeja da Jade aparece em cima da mesa do reservado.
//  · Com a bandeja na mesa, as moças sentadas bebem com calma: copo na mão, um gole, e de vez em quando se servem.
//  · O botão de ataque automático em pessoas some enquanto você está sentado, deitado ou num gesto de afeto.
// ============================================================
const VL10 = { tab: [[1, 4], [1, 6], [12, 6], [12, 8], [3, 10], [10, 10]], trayH: 0.42, drinkMs: 4000, cyc: 750 };

// ---------------- SERVIDOR ----------------
/* bandeja: no centro da mesa do reservado */
if (typeof velMsg === 'function' && typeof S !== 'undefined') { Nae.gancho('velMsg', 'veludo.bandeja-na-mesa', function (next, p, m) { const r = next(p, m);
  try { if (m && m.a === 'tray' && S.vlTrayRun && S.vlTrayRun.who === p.id && !S.vlTrayRun._v10) { const s = vl4BoothSeat(p), b = velB('velvet'), T = s && VL10.tab[s.vb]; if (T && b) { S.vlTrayRun.at = localToWorld(b, T[0], T[1]); S.vlTrayRun._v10 = 1; S.vlTrayRun.c = s.vb; } } } catch (e) { }
  return r; }, 10100); }
/* boas-vindas: a Mirela para ao lado de quem está sentado no reservado */
function vl10Beside(seat, c) { const b = velB('velvet'), F = VL5_BFRONT[c], T = VL10.tab[c]; if (!b || !F || !T) return null; const [su, sv] = worldToLocal(b, seat.x, seat.y), fu = F[0] - T[0], fv = F[1] - T[1], fl = Math.hypot(fu, fv) || 1, nu = fu / fl, nv = fv / fl;
  const fd = { 1: [1, 0], 3: [0, -1], 5: [-1, 0], 7: [0, 1] }[seat.dir] || [nu, nv], back = fd[0] * nu + fd[1] * nv > 0.7;   /* sofá do fundo (virado para a frente do reservado) ou sofá lateral */
  if (back) { const lu = su - T[0], lv = sv - T[1], side = (lu * -nv + lv * nu) >= 0 ? 1 : -1; return [su + nu * 0.72 + -nv * side * 0.1, sv + nv * 0.72 + nu * side * 0.1]; }
  return [su + nu * 0.8, sv + nv * 0.8]; }
if (typeof vl5ServeNext === 'function' && typeof S !== 'undefined') { Nae.gancho('vl5ServeNext', 'veludo.vl5ServeNext-veludo10', function (next, n, T, now, kind) { const L = next.apply(this, Array.prototype.slice.call(arguments, 1));
  try { if (L && kind === 'mirela') { const T0 = vl5Tables().find(x => x.c === L.c), w = T0 && T0.who; if (w && w.x != null) { const s = vl4BoothSeat(w), pt = s && vl10Beside(s, L.c), pts = pt && vl5Path(n, pt[0], pt[1]); if (pts) { L.pts = pts.concat([localToWorld(velB('velvet'), pt[0], pt[1])]); L.i = 0; L.who = w.id; } } } } catch (e) { }
  return L; }, 10100); }
/* com a bandeja na mesa: as moças do reservado bebem (o cliente anima) */
function vl10DrinkTick(now) { if (!S.vlTray) return; for (const pid in S.vlTray) { const tr = S.vlTray[pid], p = S.players[pid]; if (!p || now > tr.until) continue; const R = S.vlTrayRun, at = tr.at10; if (!at) continue;
  const ids = Object.keys(S.vlTable || {}).filter(g => { const T = S.vlTable[g], n = S.npcs[g]; return T.who === pid && n && n.sitting && !(p.aff && p.aff.w === g) && !(T.dance && now < T.dance); });
  if (ids.length) near(at[0], at[1], { t: 'vldrink', ids, x: at[0], y: at[1], ms: VL10.drinkMs + 1500 }); } }
Nae.depois(() => { if (typeof affTick === 'function' && typeof S !== 'undefined') { Nae.gancho('affTick', 'veludo.mirela-e-bebidas', function (next, now) { next(now);
  try { const R = S.vlTrayRun; if (R && R._v10 && S.vlTray && S.vlTray[R.who] && !S.vlTray[R.who].at10) S.vlTray[R.who].at10 = R.at;
    { const L = S.vl5 && S.vl5.vl_mirela, n = S.npcs.vl_mirela, w = L && L.who && S.players[L.who]; if (L && n && w && L.ph === 'do' && !L._v10f) { L._v10f = now; near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'face', tx: w.x, ty: w.y, ms: 6500 }); near(n.x, n.y, { t: 'anim', w: 'n', id: n.id, a: 'bow', tx: w.x, ty: w.y, ms: 1200 }); } }   /* a Mirela olha para quem está recebendo */
    if (now - (S.vl10T || 0) > VL10.drinkMs) { S.vl10T = now; vl10DrinkTick(now); } } catch (e) { console.warn('veludo10', e); } }, 10000); } });   /* depende de arquivo carregado depois do veludo.js */

// ---------------- CLIENTE ----------------
/* quem senta vira como o assento manda */
if (typeof applyNpcRows === 'function' && typeof G !== 'undefined') { Nae.gancho('applyNpcRows', 'veludo.applyNpcRows-veludo10', function (next, rows, now) { next.apply(this, Array.prototype.slice.call(arguments, 1));
  for (const r of rows || []) { const e = G.npcs[r[0]]; if (!e || !e.custP || !e.custP.sit) { if (e) e._v10s = null; continue; } const k = r[1] + ',' + r[2]; if (e._v10s && e._v10s.k === k) { e.dir = e._v10s.d; continue; }
    const x = r[1] / 100, y = r[2] / 100, fl = e.fl || 0; let best = null, bd = 0.16; for (const s of WORLD.seats) { if ((s.fl || 0) !== fl) continue; const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = s; } }
    e._v10s = { k, d: best ? best.dir : e.dir }; if (best) e.dir = best.dir; } }, 10100); }
/* a bandeja em cima da mesa (na Casa de Veludo) */
function vl10TrayPaint(ctx, x, y, al) { ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1.5, 9, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c9c4b8'; ctx.beginPath(); ctx.ellipse(x, y, 8.5, 3.8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a8478'; ctx.lineWidth = 0.6; ctx.stroke();
  for (const [bx, c] of [[-4.6, '#3a5a2a'], [-1.8, '#7a3a2a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + bx, y - 0.5); ctx.lineTo(x + bx - 0.6, y - 6.5); ctx.lineTo(x + bx + 0.6, y - 8.5); ctx.lineTo(x + bx + 2.2, y - 8.5); ctx.lineTo(x + bx + 3.2, y - 6.5); ctx.lineTo(x + bx + 2.6, y - 0.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2a140c'; ctx.fillRect(x + bx + 0.6, y - 10.2, 1.6, 1.8); }   /* duas garrafas */
  for (const cx2 of [2.2, 4.6, 6.2]) { ctx.fillStyle = 'rgba(230,224,208,0.9)'; ctx.beginPath(); ctx.moveTo(x + cx2 - 1.1, y - 3.6); ctx.lineTo(x + cx2 + 1.1, y - 3.6); ctx.lineTo(x + cx2 + 0.8, y - 0.8); ctx.lineTo(x + cx2 - 0.8, y - 0.8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7a1424'; ctx.fillRect(x + cx2 - 0.8, y - 2.4, 1.6, 1.4); }   /* copinhos */
  ctx.fillStyle = '#6a3a82'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x - 1 + i * 1.2, y + 2.2 - (i % 2) * 0.8, 0.9, 0, 7); ctx.fill(); } ctx.restore(); }
/* 30/11: a bandeja da mesa no mesmo estilo da bandeja da suíte do Dojô (modelada em 3D e fotografada): laca preta com friso dourado,
   duas garrafas de porcelana esmaltada, três copinhos de licor e um cacho de uvas. Sem 3D, fica o desenho antigo. */
let _vlTraySet = null;
function vlTrayRig() { return _vlTraySet || (_vlTraySet = vlTrayBuild()); }
function vlTrayBuild() { const root = new THREE.Group(), lac = mat('#1c1012', 'wood', { roughness: 0.25 }), gold = mat('#d8b058', 'metal', { roughness: 0.3 });
  root.add(mesh(boxG(0.38, 0.014, 0.22), lac, 0, 0.007, 0));
  for (const [x0, z0, w, d] of [[0, 0.104, 0.38, 0.012], [0, -0.104, 0.38, 0.012], [0.184, 0, 0.012, 0.22], [-0.184, 0, 0.012, 0.22]]) { root.add(mesh(boxG(w, 0.026, d), lac, x0, 0.02, z0)); root.add(mesh(boxG(w + 0.002, 0.004, d + 0.002), gold, x0, 0.034, z0)); }   /* bordinha com friso dourado */
  const garrafa = (cor, x, z) => { const pts = [[0, 0], [0.026, 0], [0.036, 0.008], [0.042, 0.03], [0.042, 0.075], [0.034, 0.1], [0.016, 0.12], [0.012, 0.15], [0.016, 0.158], [0.01, 0.16]]; const g = new THREE.Group(); g.add(new THREE.Mesh(lathe(pts), mat(cor, 'gem', { emissiveIntensity: 0, roughness: 0.18 }))); const tp = mesh(cylG(0.011, 0.011, 0.018, 10), mat('#d8b058', 'metal'), 0, 0.166, 0); g.add(tp); g.position.set(x, 0.014, z); root.add(g); };
  garrafa('#7a1424', -0.12, -0.035); garrafa('#1f4a3a', -0.06, 0.045);
  const copo = (x, z) => { const pts = [[0, 0.003], [0.012, 0], [0.015, 0.005], [0.022, 0.03], [0.024, 0.04], [0.021, 0.04], [0.019, 0.032], [0.012, 0.01], [0, 0.009]]; const g = new THREE.Group(); g.add(new THREE.Mesh(lathe(pts, 20), mat('#f2ece0', 'gem', { emissiveIntensity: 0, roughness: 0.1 }))); const lq = new THREE.Mesh(new THREE.CircleGeometry(0.019, 16), mat('#b01830', 'gem', { emissiveIntensity: 0.15, roughness: 0.05 })); lq.rotation.x = -Math.PI / 2; lq.position.y = 0.032; g.add(lq); g.position.set(x, 0.014, z); root.add(g); };
  copo(0.03, -0.05); copo(0.075, -0.02); copo(0.035, 0.01);
  { const uva = mat('#4a2060', 'gem', { emissiveIntensity: 0, roughness: 0.3 }); for (const [x, y, z] of [[0.12, 0.03, 0.04], [0.14, 0.03, 0.05], [0.13, 0.03, 0.065], [0.11, 0.03, 0.06], [0.125, 0.048, 0.052], [0.14, 0.03, 0.03], [0.15, 0.045, 0.045]]) root.add(mesh(sphG(0.014), uva, x, y, z)); root.add(mesh(cylG(0.002, 0.002, 0.03, 4), mat('#5a7a2a', 'wood'), 0.135, 0.07, 0.05)); }
  return root; }
function vlTraySprite() { return cache3('vltray|2', () => { const K = vlTrayRig(), { renderer, scene, cam, W, H } = R3; K.rotation.set(0, 0.5, 0); K.position.set(0, 0, 0); K.scale.setScalar(1.5); K.updateMatrixWorld(true);
    scene.add(K); renderer.render(scene, cam); scene.remove(K); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; }); }
function drawVlTrays(ctx, b, now) { if (!b || b.deco !== 'velvet' || (G.me && (G.me.fl || 0))) return; const now0 = performance.now(), lift = VL10.trayH * HV * (typeof CAMA !== 'undefined' ? CAMA.hk : 0.57);
  for (const t of G.thTrays || []) { const left = t.until - now0; if (left <= 0) continue; if (!(t.x >= b.x - 0.5 && t.x < b.x + b.w - 0.5 && t.y >= b.y - 0.5 && t.y < b.y + b.h - 0.5)) continue; const al = Math.min(1, (now0 - t.t0) / 300) * Math.min(1, left / 800), q = iso(t.x, t.y);
    let sp = null; try { if (typeof R3 !== "undefined" && R3.ok) sp = vlTraySprite(); } catch (e) { sp = null; } if (sp) { ctx.save(); ctx.imageSmoothingEnabled = true; pblit(ctx, sp, q.sx + G.view.ox, q.sy + G.view.oy - lift, al); ctx.restore(); } else vl10TrayPaint(ctx, q.sx + G.view.ox, q.sy + G.view.oy - lift, al); } }
/* moças bebendo */
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo10', function (next, m, now) { if (m.t === 'vldrink') { G.vlDrink = G.vlDrink || {}; const until = performance.now() + (m.ms || 5000); for (const id of m.ids || []) G.vlDrink[id] = { x: m.x, y: m.y, until }; return true; } return next(m, now); }, 10100); }
const VL10_SPR = new Map();
function vl10Cup(R, arm) { if (!R._v10cup) { const g = new THREE.Group(), gl = new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.45, depthWrite: false }), wine = new THREE.MeshStandardMaterial({ color: 0xc01830, roughness: 0.25, emissive: 0x400810 }), rim = new THREE.MeshStandardMaterial({ color: 0xe8c060, metalness: 0.8, roughness: 0.3 });   /* copinho de licor bem visível: vidro claro, bebida vermelha e borda dourada */
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.11, 12), gl); bowl.position.y = 0.055; g.add(bowl); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.075, 12), wine); w.position.y = 0.06; w.scale.set(1.04, 1, 1.04); g.add(w); const r = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 6, 14).rotateX(Math.PI / 2), rim); r.position.y = 0.11; g.add(r); R._v10cup = g; }
  /* o copo fica de pé no mundo, um pouco acima e à frente da mão (dentro da mão sumia no punho) */
  if (R._v10cup.parent !== R.root) R.root.add(R._v10cup); R.root.updateMatrixWorld(true); const hw = R[arm].hand.getWorldPosition(new THREE.Vector3()); hw.y += 0.015; R._v10cup.position.copy(R.root.worldToLocal(hw)); R._v10cup.rotation.set(0, 0, 0); const ws = R.root.getWorldScale(new THREE.Vector3()); R._v10cup.scale.set(1 / ws.x, 1 / ws.y, 1 / ws.z); R._v10cupArm = arm; R._v10cup.visible = true; return R._v10cup; }
/* um ciclo de 12 quadros: copo no colo, leva à boca, um gole, desce; de vez em quando se serve da bandeja */
function vl10DrinkSprite(e, D, now) { const id = String(e.id), h = [...id].reduce((a, c) => a + c.charCodeAt(0), 0), f = (Math.floor(now / VL10.cyc) + h) % 12, serve = ((Math.floor((now / VL10.cyc + h) / 12)) % 2) === 1, dir = e.dir | 0;
  const key = id + '|' + f + '|' + (serve ? 1 : 0) + '|' + dir + '|' + Math.round((D.x - e.rx) * 10) + ',' + Math.round((D.y - e.ry) * 10); let s = VL10_SPR.get(key); if (s) return s; if (R3.budget != null && R3.budget <= 0) return null; if (R3.budget != null) R3.budget--;
  const r = affRigOf('D', e, 'vldrink', false), R = r.R, V = (x, y, z) => new THREE.Vector3(x, y, z), W = j => j.getWorldPosition(V(0, 0, 0)); affPose(R, e, { sit: 'c', dir }); affPut(R, dir, 0, 0);
  const hd = W(R.head), ch = W(R.chest), fw = affWP(R.chest, 0, 0, 1).sub(ch).normalize(), rt = affWP(R.chest, 1, 0, 0).sub(ch).normalize(), mouth = affMouth(R), lap = W(R.hips).add(fw.clone().multiplyScalar(0.2)).add(V(0, 0.06, 0)), arm = 'B', other = 'A';
  const tp = affW2M(D.x - e.rx, D.y - e.ry), tray = V(tp.x, VL10.trayH * (typeof CAMA !== 'undefined' ? CAMA.hk : 0.57) * (typeof camaYM === 'function' ? camaYM() : 1.8) + 0.05, tp.z);
  let hand, lift = 0; const rest = lap.clone().add(rt.clone().multiplyScalar(0.06)).add(V(0, 0.08, 0)), sip = mouth.clone().add(fw.clone().multiplyScalar(0.06)).add(V(0, -0.03, 0));
  if (serve && f >= 8) { hand = f <= 10 ? rest.clone().lerp(tray, f === 9 ? 0.95 : 0.6) : rest; } else if (f >= 4 && f <= 6) { hand = f === 5 ? sip : rest.clone().lerp(sip, 0.6); lift = f === 5 ? 1 : 0.4; } else if (f === 7) hand = rest.clone().lerp(sip, 0.3); else hand = rest;
  ikArm(R, arm, hand, [0.9, -0.3, 0, 1.6]); vl10Cup(R, arm); ikArm(R, other, lap.clone().add(rt.clone().multiplyScalar(-0.08)), [0.5, -0.2, 0, 1.0]);
  if (R.neckJ) R.neckJ.rotation.x -= 0.18 * lift; R.head.rotation.x -= 0.12 * lift; R.root.updateMatrixWorld(true);
  s = typeof camaRender === 'function' ? camaRender([R]) : null; if (R._v10cup) R._v10cup.visible = false; if (s) { VL10_SPR.set(key, s); if (VL10_SPR.size > 80) VL10_SPR.delete(VL10_SPR.keys().next().value); } return s; }
if (typeof drawHeroEntity === 'function' && typeof G !== 'undefined') { Nae.gancho('drawHeroEntity', 'veludo.drawHeroEntity-veludo10', function (next, ctx, e, sx, sy, now) {
  const D = e && e.isNpc && G.vlDrink && G.vlDrink[e.id]; if (D && D.until > performance.now() && e.custP && e.custP.sit && !e.walking && R3.ok && !(G._affHide && G._affHide.has(e.id))) { const s = vl10DrinkSprite(e, D, performance.now()); if (s) { ctx.imageSmoothingEnabled = true; softDab(ctx, sx, sy, 10, '#000000', 0.3); pblit(ctx, s, sx, sy); e._spr = s; e._sx = sx; e._sy = sy; e._drawT = now; return; } }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 10100); }
/* o botão de ataque automático em pessoas some sentado, deitado ou num gesto */
if (typeof document !== 'undefined' && typeof setInterval === 'function' && typeof G !== 'undefined') setInterval(() => { try { const b = document.getElementById('pplbtn'); if (!b || !G.me) return; const busy = !!(G.me.sit || G.me.sleep || G.me.aff || G.me.bathing); b.style.display = busy ? 'none' : ''; } catch (e) { } }, 400);
if (typeof updateNpcMotion === 'function' && typeof G !== 'undefined') { Nae.gancho('updateNpcMotion', 'veludo.updateNpcMotion-veludo10', function (next, now, dt) { next.apply(this, Array.prototype.slice.call(arguments, 1)); for (const id in G.npcs) { const e = G.npcs[id]; if (e._v10s && e.custP && e.custP.sit) e.dir = e._v10s.d; } }, 10100); }

// ############################################################
// ### antes js/veludo11.js (juntado em 29/11; a ordem dos embrulhos vem dos números do registro, js/ganchos.js)
// ############################################################
// ============================================================
//  CASA DE VELUDO, lista 13 (27/11)
//  · Térreo escuro como um salão de noite, a qualquer hora: quem ilumina são as lanternas dos reservados, o palco e o balcão.
// ============================================================
const VL11 = { dark: 0.78, room: 0.14 };
/* dentro do térreo do Veludo o dia vira noite (só no desenho) */
function vlDayFix(day) { try { const me = G.me; if (!me || (me.fl || 0) || !day) return day; const bi = WORLD.bld[tileAt(me.x, me.y)], b = BUILDINGS[bi]; if (!b || b.deco !== 'velvet') return day;
  if (day.dark >= VL11.dark) return day; return Object.assign({}, day, { dark: VL11.dark, night: true }); } catch (e) { return day; } }
Nae.depois(() => { if (typeof LUZ_ROOM !== 'undefined' && LUZ_ROOM.velvet) LUZ_ROOM.velvet = [VL11.room, '200,60,110']; });   /* depende de arquivo carregado depois do veludo.js */   /* a luz geral do salão fica fraca e avermelhada */
Nae.depois(() => { if (typeof LUZ_T !== 'undefined') Object.assign(LUZ_T, { vbooth: 2.6, vbar: 3.4, vstage: 4.6, vtable: 2.6, vding: 1.8 }); });   /* depende de arquivo carregado depois do veludo.js */   /* as lanternas alcançam um pouco mais */
VL11.src = 0.75;
Nae.depois(() => { if (typeof luzInside === 'function') { Nae.gancho('luzInside', 'veludo.luzInside-veludo11', function (next, b, ox, oy, day) { const n0 = (G.lights || []).length, r = next.apply(this, Array.prototype.slice.call(arguments, 1));
  try { if (b && b.deco === 'velvet' && !((G.me && G.me.fl) || 0)) for (let i = n0; i < G.lights.length; i++) { const L = G.lights[i]; L._vl11 = 1; if (L.room) continue; L.a = (L.a == null ? 1 : L.a) * VL11.src; } } catch (e) { }   /* as lanternas são muitas: cada uma ilumina menos, a cor fica */
  return r; }, 10400); } });   /* depende de arquivo carregado depois do veludo.js */
/* dentro do salão: só as luzes de dentro (os postes, as janelas e a fachada iluminada apareciam por cima do salão e estouravam tudo em branco) */
function vl11In() { const me = G.me; if (!me || (me.fl || 0)) return false; const b = BUILDINGS[WORLD.bld[tileAt(me.x, me.y)]]; return !!(b && b.deco === 'velvet'); }
Nae.depois(() => { if (typeof luzMapDraw === 'function') { Nae.gancho('luzMapDraw', 'veludo.luzMapDraw-veludo11', function (next, ctx, vw, vh, day, now) { if (!vl11In()) return next.apply(this, Array.prototype.slice.call(arguments, 1));
  G.lights = (G.lights || []).filter(L => L._vl11); const vb = velB; velB = () => null; try { return next.apply(this, Array.prototype.slice.call(arguments, 1)); } finally { velB = vb; } }, 10400); } });   /* depende de arquivo carregado depois do veludo.js */
// ============================================================
//  · Quem recebeu um "virar" longo (a Mirela nas boas-vindas) fica virado para a pessoa até acabar, mesmo com outros gestos.
//  · Os botões da mesa (bandeja, lap dance, mesa, copinho) ficam no anel de dentro da roda de emojis.
//  · Copinho: com a bandeja na mesa, a Jade vem, serve o seu copo da garrafa e você bebe pela roda (três goles por copo).
// ============================================================
Object.assign(VL11, { pourMs: 4500, sips: 3, sipMs: 3600 });
// ---------------- SERVIDOR ----------------
function vl11Seat(p) { const s = p && p.sit && typeof vl4BoothSeat === 'function' ? vl4BoothSeat(p) : null; if (!s) return null; const mine = typeof vlBoothMine === 'function' ? vlBoothMine(p, s.vb) : vlBooths().own[s.vb] === estOwner(p); return mine ? s : null; }
function vl11CupAt(s) { const b = velB('velvet'), T = VL10.tab[s.vb]; if (!b || !T) return [s.x, s.y]; const [tx, ty] = localToWorld(b, T[0], T[1]); return [s.x + (tx - s.x) * 0.55, s.y + (ty - s.y) * 0.55]; }
function vl11Tray(p) { return S.vlTray && S.vlTray[p.id] && now_() < S.vlTray[p.id].until; }
function vl11CupSend(p, n) { const s = vl11Seat(p), at = s ? vl11CupAt(s) : [p.x, p.y]; near(p.x, p.y, { t: 'vl11cup', pid: p.id, n, cx: at[0], cy: at[1] }); }
if (typeof velMsg === 'function' && typeof S !== 'undefined') { Nae.gancho('velMsg', 'veludo.copinhos', function (next, p, m) {
  if (m && m.a === 'cup11') { const s = vl11Seat(p), j = S.npcs.vl_jade; if (!s || !vl11Tray(p)) { tell(p, 'O copinho vem da bandeja: peça uma bandeja sentado no seu reservado.'); return; } if ((p.vl11Cup || 0) > 0) { tell(p, 'Seu copo ainda tem vinho: 🥂 Beber, na roda de emojis.'); return; }
    if (!j) { tell(p, 'A Jade não está no salão agora.'); return; } if (S.vl11Pour || S.vlTrayRun || (S.vl5 && S.vl5.vl_jade && S.vl5.vl_jade.a === 'order8')) { tell(p, 'A Jade está atendendo. Já, já ela vem servir.'); return; }
    const pt = typeof vl10Beside === 'function' ? vl10Beside(s, s.vb) : null, b = velB('velvet'); if (S.vl5) delete S.vl5.vl_jade; S.vl5JadeT = now_() + 60000; const pts0 = pt && vl5Path(j, pt[0], pt[1]), pts = pts0 ? pts0.concat([localToWorld(b, pt[0], pt[1])]) : [[p.x + 0.6, p.y + 0.3]];
    S.vl11Pour = { pid: p.id, ph: 'go', pts, i: 0, t: now_(), home: [j.x, j.y], cup: vl11CupAt(s) }; empSay(j, ['Um copinho saindo!', 'Deixa que eu sirvo, querido.', 'Vinho da casa, para você.'][Math.floor(Math.random() * 3)]); return; }
  if (m && m.a === 'sip11') { if (!p.sit || !((p.vl11Cup || 0) > 0)) return; if (now_() - (p._vl11S || 0) < VL11.sipMs) return; p._vl11S = now_(); p.vl11Cup--; near(p.x, p.y, { t: 'vl11sip', pid: p.id, ms: VL11.sipMs }); vl11CupSend(p, p.vl11Cup);
    if (!p.vl11Cup) tell(p, '🍷 O copo acabou. Peça outro à Jade pela roda de emojis.'); Net.toOne(p.id, { t: 'vl11st', tray: vl11Tray(p) ? 1 : 0, cup: p.vl11Cup }); return; }
  return next(p, m); }, 10400); }
/* a Jade não é puxada de volta para o balcão enquanto serve */
if (typeof vlPost === 'function' && typeof S !== 'undefined') { Nae.gancho('vlPost', 'veludo.vlPost-veludo11', function (next, T) { if (T && T.id === 'vl_jade' && S.vl11Pour && S.npcs && S.npcs.vl_jade) { const n = S.npcs.vl_jade; return { at: vl4Loc(n.x, n.y), fl: 0, sit: 0, dir: n.dir || 0 }; } return next(T); }, 10400); }
function vl11Tick(now) { const P = S.vl11Pour, j = S.npcs.vl_jade; if (P) { const p = S.players[P.pid]; if (!p || !j || !vl11Seat(p)) { S.vl11Pour = null; if (j) j.walking = false; }
    else { const dt = Math.min(0.5, (now - P.t) / 1000); P.t = now; S.vl5JadeT = Math.max(S.vl5JadeT || 0, now + 20000);
      if (P.ph === 'go' || P.ph === 'back') { P.i = vl5Move(j, P.pts, P.i, dt, 1.4); if (P.i >= P.pts.length) { if (P.ph === 'go') { P.ph = 'pour'; P.t0 = now; j.walking = false; j.walk = false; near(j.x, j.y, { t: 'vl11pour', id: j.id, cx: P.cup[0], cy: P.cup[1], ms: VL11.pourMs }); near(j.x, j.y, { t: 'anim', w: 'n', id: j.id, a: 'face', tx: P.cup[0], ty: P.cup[1], ms: VL11.pourMs }); }
        else { S.vl11Pour = null; j.walking = false; j.walk = false; } } }
      else if (P.ph === 'pour' && now - P.t0 >= VL11.pourMs) { p.vl11Cup = VL11.sips; vl11CupSend(p, p.vl11Cup); Net.toOne(p.id, { t: 'vl11st', tray: 1, cup: p.vl11Cup }); tell(p, '🍷 A Jade serviu o seu copo. 🥂 Beber, na roda de emojis (três goles).'); empSay(j, 'Saúde, querido.'); P.ph = 'back'; P.pts = P.pts.slice().reverse().concat([P.home]); P.i = 0; } } }
  for (const p of Object.values(S.players)) { const s = vl11Seat(p), tr = !!(s && vl11Tray(p)); if (!tr && p.vl11Cup) { p.vl11Cup = 0; vl11CupSend(p, 0); } const k = (tr ? 1 : 0) + ':' + (p.vl11Cup || 0); if (k !== p._vl11k) { p._vl11k = k; Net.toOne(p.id, { t: 'vl11st', tray: tr ? 1 : 0, cup: p.vl11Cup || 0 }); } } }
Nae.depois(() => { if (typeof affTick === 'function' && typeof S !== 'undefined') { Nae.gancho('affTick', 'veludo.jade-serve', function (next, now) { next(now); try { if (now - (S.vl11T || 0) > 200) { S.vl11T = now; vl11Tick(now); } } catch (e) { console.warn('veludo11', e); } }, 10300); } });   /* depende de arquivo carregado depois do veludo.js */

// ---------------- CLIENTE ----------------
/* trava de direção: um "virar" longo vale até acabar */
if (typeof updateNpcMotion === 'function' && typeof G !== 'undefined') { Nae.gancho('updateNpcMotion', 'veludo.updateNpcMotion-veludo11', function (next, now, dt) { next.apply(this, Array.prototype.slice.call(arguments, 1)); const t = performance.now();
  for (const id in G.npcs) { const e = G.npcs[id], A = e.anim; if (A && A.a === 'face' && A.tx != null && (A.ms || 0) > 1000 && (!e._lk || e._lk.t0 !== A.t0)) e._lk = { tx: A.tx, ty: A.ty, until: A.t0 + A.ms, t0: A.t0, s: t }; if (e._lk) { if (t > e._lk.until || (e.walking && t - (e._lk.s || 0) > 1800)) e._lk = null; else if (!e.walking) e.dir = dirFromVec(e._lk.tx - e.rx, e._lk.ty - e.ry, e.dir); } } }, 10400); }
/* botões da mesa → anel de dentro da roda */
if (typeof document !== 'undefined' && typeof G !== 'undefined') { const st = document.createElement('style'); st.textContent = 'button.vl-tray{display:none !important}'; document.head.appendChild(st); }
if (typeof emoteList === 'function' && typeof G !== 'undefined') { Nae.gancho('emoteList', 'veludo.emoteList-veludo11', function (next) { const L = next.apply(this, Array.prototype.slice.call(arguments, 1)); if (typeof document === 'undefined') return L; const extra = [];
  for (const b of document.querySelectorAll('button.vl-tray[id]')) { const t = (b.textContent || '').trim(), sp = t.indexOf(' '), k = 'vlb:' + b.id; if (!EW_INNER.includes(k)) EW_INNER.push(k); extra.push({ k, i: sp > 0 ? t.slice(0, sp) : '•', n: sp > 0 ? t.slice(sp + 1) : t }); }
  return extra.length ? L.concat(extra) : L; }, 10400); }
if (typeof closeEmoteWheel === 'function' && typeof G !== 'undefined') { Nae.gancho('closeEmoteWheel', 'veludo.closeEmoteWheel-veludo11', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && /^vlb:/.test(it.k)) { next.call(this, false); const b = document.getElementById(it.k.slice(4)); if (b) b.click(); return; } } return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 10400); }
/* estado do copinho (só para você) e o botão escondido que a roda usa */
function vl11Btn(on, txt, fn) { let b = document.getElementById('vl11-cup'); if (!on) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'vl11-cup'; b.className = 'vl-tray'; document.body.appendChild(b); } b.textContent = txt; b.onclick = fn; }
if (typeof progEvent === 'function' && typeof G !== 'undefined') { Nae.gancho('progEvent', 'veludo.progEvent-veludo11', function (next, m, now) {
  if (m.t === 'vl11st') { if (!m.tray) vl11Btn(false); else if (m.cup > 0) vl11Btn(true, '🥂 Beber um gole (' + m.cup + ')', () => Net.send({ t: 'vel', a: 'sip11' })); else vl11Btn(true, '🍷 Pedir um copinho à Jade', () => Net.send({ t: 'vel', a: 'cup11' })); return true; }
  if (m.t === 'vl11cup') { G.vl11Cups = G.vl11Cups || {}; if (m.n > 0) G.vl11Cups[m.pid] = { n: m.n, cx: m.cx, cy: m.cy }; else delete G.vl11Cups[m.pid]; return true; }
  if (m.t === 'vl11sip') { G.vl11Sip = G.vl11Sip || {}; G.vl11Sip[m.pid] = { t0: performance.now(), ms: m.ms || 3600 }; return true; }
  if (m.t === 'vl11pour') { G.vl11Pour = { id: m.id, cx: m.cx, cy: m.cy, t0: performance.now(), ms: m.ms || 4500 }; return true; }
  return next(m, now); }, 10400); }
const VL11_SPR = new Map();
function vl11Bottle(R) { if (!R._v11b) { const g = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0x1e3a1e, roughness: 0.25, metalness: 0.1 }), lb = new THREE.MeshStandardMaterial({ color: 0xe8d8b0, roughness: 0.8 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 12), gm); body.position.y = 0.08; g.add(body); const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 12), lb); lab.position.y = 0.08; g.add(lab);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.09, 10), gm); neck.position.y = 0.205; g.add(neck); const mo = new THREE.Object3D(); mo.position.y = 0.25; g.add(mo); g.userData.mo = mo; R.B.hand.add(g); R._v11b = g; } R._v11b.visible = true; return R._v11b; }
const vl11Pr = v => { const t = v.clone().project(R3.cam); return [(t.x + 1) / 2 * FRAME_W, (1 - t.y) / 2 * FRAME_H]; };
const vl11TableY = () => VL10.trayH * (typeof CAMA !== 'undefined' ? CAMA.hk : 0.57) * (typeof camaYM === 'function' ? camaYM() : 1.8);
/* a Jade servindo: em pé, a garrafa inclinada sobre o copo */
function vl11PourSprite(e, P, now) { const u = Math.min(1, (now - P.t0) / P.ms), f = u < 0.15 ? 0 : u < 0.25 ? 1 : u < 0.8 ? 2 : u < 0.9 ? 1 : 0, dir = dirFromVec(P.cx - e.rx, P.cy - e.ry, e.dir | 0), key = 'p|' + e.id + '|' + f + '|' + dir + '|' + Math.round((P.cx - e.rx) * 10) + ',' + Math.round((P.cy - e.ry) * 10);
  let s = VL11_SPR.get(key); if (s) return s; const r = affRigOf('J', e, 'pour11', false), R = r.R, V = (x, y, z) => new THREE.Vector3(x, y, z); affPose(R, e, { dir }); affPut(R, dir, 0, 0);
  const tp = affW2M(P.cx - e.rx, P.cy - e.ry), cup = V(tp.x, vl11TableY() + 0.04, tp.z), to = cup.clone().setY(0).normalize();
  const hand = cup.clone().add(V(0, f === 2 ? 0.2 : 0.28, 0)).sub(to.clone().multiplyScalar(f === 2 ? 0.07 : 0.16)); R.spine.rotation.x = f === 2 ? 0.25 : 0.12; R.root.updateMatrixWorld(true); ikArm(R, 'B', hand, [1.0, -0.3, 0, 0.8]); ikArm(R, 'A', affWP(R.hips, 0.12, 0.08, 0.06), [0.3, -0.3, 0, 1.2]);
  const bt = vl11Bottle(R); bt.rotation.set(f === 2 ? 2.1 : f === 1 ? 1.2 : 0.3, 0, 0); R.root.updateMatrixWorld(true); const mo = bt.userData.mo.getWorldPosition(V(0, 0, 0)); lookAtP(R, cup, 0);
  s = camaRender([R]); bt.visible = false; s.mouth = vl11Pr(mo); s.pour = f === 2; VL11_SPR.set(key, s); if (VL11_SPR.size > 60) VL11_SPR.delete(VL11_SPR.keys().next().value); return s; }
/* você bebendo: pega o copo da mesa, leva à boca, um gole e devolve */
function vl11SipSprite(e, Sp, C, now) { const u = Math.min(0.999, (now - Sp.t0) / Sp.ms), f = Math.floor(u * 8), dir = e.dir | 0, key = 's|' + (e.cls + e.skin + e.color) + '|' + f + '|' + dir + '|' + (C ? Math.round((C.cx - e.rx) * 10) + ',' + Math.round((C.cy - e.ry) * 10) : '');
  let s = VL11_SPR.get(key); if (s) return s; const r = affRigOf('D', e, 'sip11', false), R = r.R, V = (x, y, z) => new THREE.Vector3(x, y, z); affPose(R, e, { sit: 'c', dir }); affPut(R, dir, 0, 0);
  const ch = R.chest.getWorldPosition(V(0, 0, 0)), fw = affWP(R.chest, 0, 0, 1).sub(ch).normalize(), mouth = affMouth(R).add(fw.clone().multiplyScalar(0.06)).add(V(0, -0.03, 0));
  const tp = C ? affW2M(C.cx - e.rx, C.cy - e.ry) : { x: fw.x * 0.35, z: fw.z * 0.35 }, cup = V(tp.x, vl11TableY() + 0.03, tp.z), path = [cup, cup.clone().lerp(mouth, 0.5), mouth, mouth, mouth, cup.clone().lerp(mouth, 0.5), cup, cup];
  const nr = affNear2(R, R.A.sh, R.B.sh, cup) ? 'A' : 'B'; ikArm(R, nr, path[f], [1.0, -0.3, 0, 1.4]); vl10Cup(R, nr); if (f >= 2 && f <= 4) { if (R.neckJ) R.neckJ.rotation.x -= 0.2; R.head.rotation.x -= 0.12; } R.root.updateMatrixWorld(true);
  s = camaRender([R]); if (R._v10cup) R._v10cup.visible = false; VL11_SPR.set(key, s); if (VL11_SPR.size > 60) VL11_SPR.delete(VL11_SPR.keys().next().value); return s; }
function vl11Glass(ctx, x, y, k) { ctx.save(); ctx.fillStyle = 'rgba(232,226,210,0.9)'; ctx.beginPath(); ctx.moveTo(x - 1.2, y - 4); ctx.lineTo(x + 1.2, y - 4); ctx.lineTo(x + 0.9, y - 0.8); ctx.lineTo(x - 0.9, y - 0.8); ctx.closePath(); ctx.fill(); if (k > 0) { ctx.fillStyle = '#7a1424'; ctx.fillRect(x - 0.95, y - 0.8 - 2.4 * k, 1.9, 2.4 * k); } ctx.restore(); }
if (typeof drawHeroEntity === 'function' && typeof G !== 'undefined') { Nae.gancho('drawHeroEntity', 'veludo.drawHeroEntity-veludo11', function (next, ctx, e, sx, sy, now) { const t = performance.now();
  if (e && e.isNpc && G.vl11Pour && G.vl11Pour.id === e.id && t - G.vl11Pour.t0 < G.vl11Pour.ms && !e.walking && R3.ok) { const P = G.vl11Pour, s = vl11PourSprite(e, P, t); if (s) { ctx.imageSmoothingEnabled = true; softDab(ctx, sx, sy, 10, '#000000', 0.3); pblit(ctx, s, sx, sy); e._spr = s; e._sx = sx; e._sy = sy; e._drawT = now;
      if (s.pour) { const ax = sx - s.ax + s.mouth[0], ay = sy - s.ay + s.mouth[1], q0 = iso(P.cx, P.cy), q1 = iso(e.rx, e.ry), lift = VL10.trayH * HV * (typeof CAMA !== 'undefined' ? CAMA.hk : 0.57), bx = sx + q0.sx - q1.sx, by = sy + q0.sy - q1.sy - lift - 3; ctx.save(); ctx.strokeStyle = 'rgba(140,20,40,0.85)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(ax + (bx - ax) * 0.2, ay + (by - ay) * 0.1, bx, by); ctx.stroke(); ctx.restore(); }   /* o fio de vinho até o copo */
      return; } }
  if (e && !e.isNpc && G.vl11Sip && G.vl11Sip[e.id] && t - G.vl11Sip[e.id].t0 < G.vl11Sip[e.id].ms && e.sit && R3.ok && !e.aff) { const s = vl11SipSprite(e, G.vl11Sip[e.id], G.vl11Cups && G.vl11Cups[e.id], t); if (s) { ctx.imageSmoothingEnabled = true; softDab(ctx, sx, sy, 10, '#000000', 0.35); pblit(ctx, s, sx, sy); e._spr = s; e._sx = sx; e._sy = sy; e._drawT = now; return; } }
  return next.apply(this, Array.prototype.slice.call(arguments, 1)); }, 10400); }
/* o copo de cada um em cima da mesa (e o que a Jade está enchendo) */
if (typeof drawVlTrays === 'function' && typeof G !== 'undefined') { Nae.gancho('drawVlTrays', 'veludo.drawVlTrays-veludo11', function (next, ctx, b, now) { next.apply(this, Array.prototype.slice.call(arguments, 1)); if (!b || b.deco !== 'velvet' || (G.me && (G.me.fl || 0))) return; const t = performance.now(), lift = VL10.trayH * HV * (typeof CAMA !== 'undefined' ? CAMA.hk : 0.57);
  for (const pid in G.vl11Cups || {}) { const C = G.vl11Cups[pid], Sp = G.vl11Sip && G.vl11Sip[pid]; if (Sp && t - Sp.t0 < Sp.ms) continue; const q = iso(C.cx, C.cy); vl11Glass(ctx, q.sx + G.view.ox, q.sy + G.view.oy - lift, Math.min(3, C.n) / 3); }
  const P = G.vl11Pour; if (P && t - P.t0 < P.ms) { const q = iso(P.cx, P.cy); vl11Glass(ctx, q.sx + G.view.ox, q.sy + G.view.oy - lift, Math.max(0, Math.min(1, ((t - P.t0) / P.ms - 0.25) / 0.55))); } }, 10400); }
