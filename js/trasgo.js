/* ============================================================
   TRASGO (v1.418.0) — redesenho dos monstros, Anel 1 (última criatura).
   Lenda galega, asturiana e portuguesa: pequeno, gorro vermelho, manco de uma perna. Não luta de frente: é um CHAMARIZ.
   Só à noite, sozinho, nos Campos de Nae e nos Olivais e Vinhas; raro (TRASGO.nasce: no máximo 1 perto de cada jogador e 3
   no mundo). Nada de aviso no chão nem texto sobre ele: o jogador lê tudo pelo corpo.
   · RONDA: nasce ao lado de casa, celeiro, meda de feno, carroça ou poço dos arredores, quando há um por perto (tgCasa), e
     ronda mancando em volta. Enquanto o herói para quem nasceu estiver por ali (fora da cidade, com o que furtar), vai
     mancando ao encontro dele (tgProcura); sem ninguém, fica na ronda. Bagunçar as casas por dentro fica para depois.
   · FURTO: percebe um herói a TRASGO.ve casas (nunca um novato), dá a volta e chega esgueirando pelas costas (fase 1).
     Colado nas costas de quem está parado, lutando, coletando ou andando (não correndo), mete a mão na mochila por 0,8 s
     (fase 2): quem se vira, esquiva ou se afasta nesse tempo evita. Leva UM item da mochila (ou do alforje, com o herói
     montado). Nunca leva: o que está equipado ou nos bolsos, ouro, chaves, cartas, passes, troféus de chefe, prêmios,
     armas, armaduras, ferramentas, mochilas dobradas (tgPode). Prefere o que vale de 8 a 150 de ouro.
   · FUGA PARA O PERIGO: com o item abraçado ao peito (fase 3) corre para a alcateia ou o pelotão de salteadores mais
     perto (até 40 casas), para a 6 casas deles e fica rindo e sacudindo a trouxa (fase 4), sempre com o bando entre ele e
     o herói. Sem bando por perto, foge para longe. Espera o herói quando ele fica para trás. Se o herói desiste (mais de
     25 casas por 20 s), o trasgo some com o item.
   · O ITEM NUNCA SE PERDE: o furto fica anotado em S.estate.tgDeve (salvo com o mundo). Matar o trasgo põe o item no corpo
     dele, junto com o gorro. Se o trasgo sumiu (desistência, amanhecer), ou se o corpo sumiu com o item dentro, o item
     volta ao dono quando amanhecer: na mochila, ou num saquinho aos pés dele se não couber.
   · TORNOZELO (fase 5, não mortal): quem passa correndo a até 2,4 casas dele: encolhe 0,5 s e mergulha rasteiro; acertou,
     o herói cai de cara por 1,2 s. Esquiva evita. O trasgo fica 0,9 s estirado no chão depois do mergulho.
   · MORDIDA NA MÃO (fase 6, não mortal): ferido ou encurralado de perto, encolhe 0,35 s e salta na mão da arma: dano 3
     (×4) na mão e a arma voa para o chão a 1–2 casas. O herói fica de mãos livres até andar até ela (ou 45 s: a arma
     nunca se perde; por dentro ela está "guardada na mochila", como em js/lista41.js). Plebeu (sem guilda) só leva o dano.
   · FRAQUEZA: grãos derramados. Usar Trigo da mochila ao ar livre derrama um punhado no chão (30 s). O trasgo que passa
     a até 3 casas para tudo, agacha e conta os grãos um a um por 6 s (fase 7), sem fugir nem reagir. Cada punhado vale uma vez.
   · AMANHECER: foge de quem está perto e some; o item que levava volta ao dono.
   Fases na linha de estado (m.gp.f, 3 bits; ver gpBits em js/golpes.js):
     1 esgueirando   2 mão na mochila   3 fugindo com o item   4 rindo   5 tornozelo   6 mordida na mão   7 contando grãos
   Modelo e poses próprios (tgRig, tgPose): não é goblin nem humano reduzido. Números em TRASGO.
   ============================================================ */
const TRASGO = {
  tique: 500, ve: 8, dia: 0 /* 1: não some de dia (fotos e testes) */,
  nasce: { cada: 20000, chance: 0.3, perto: 70, porJogador: 1, total: 3, dist: [22, 40], longe: 20, novato: 45, descanso: 120000, vai: 0.8, zonas: ['Campos de Nae', 'Olivais e Vinhas'] },
  some: { longe: 22, corre: [5000, 9000] },
  casa: { raio: 26, tenta: 80, longe: 16 },
  esg: { vel: 0.55, velAnda: 1.12, tras: 0.42, trasCav: 1.3, chega: 0.4, raio: 2.2, passo: 0.6, larga: 14, max: 30000, cd: [9000, 14000] },
  furto: { prep: 800, alcance: 1.45, cdFalha: [6000, 9000], escapa: 3000 },
  fuga: { vel: 1.3, bando: 40, para: 6, espera: 10, volta: 7, foge: 4.5, desiste: 25, desisteMs: 20000, escapa: 5000 },
  torn: { cd: [6000, 8000], prep: 500, trava: 150, raio: 2.4, salto: 250, dist: 2.2, alcance: 0.9, cai: 1200, chao: 900 },
  mord: { cd: [6000, 8000], prep: 350, pula: 350, raio: 1.6, alcance: 1.6, dano: 3, voa: [1, 2], arma: 45000, pega: 0.9 },
  grao: { item: 'wheat', dura: 30000, ve: 3, conta: 6000, max: 3, chega: 0.6 },
};
if (typeof ITEM_KG !== 'undefined') ITEM_KG.gorro_trasgo = 0.1;
if (typeof INV_TOYS !== 'undefined') INV_TOYS.wheat = 1;   /* o trigo passa a ser clicável na mochila: derrama um punhado no chão (tgDerrama) */
if (typeof LOOT !== 'undefined' && LOOT.wheat && !/punhado/.test(LOOT.wheat.desc)) LOOT.wheat.desc += ' Clique para derramar um punhado no chão: dizem que há criatura que não resiste a contar os grãos.';
const tgRnd = a => a[0] + Math.random() * (a[1] - a[0]);
const tgNoite = () => !!TRASGO.dia || (typeof bdNoite === 'function' ? bdNoite() : true);
function tgFrente(p, x, y) { if (typeof dfFrente === 'function') return dfFrente(p, x, y); const [fx, fy] = dirVec(p.dir), dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy) || 1; return (fx * dx + fy * dy) / l >= -0.2; }
function tgNovato(p) { return typeof bdNovato === 'function' ? bdNovato(p) : (p.lvl || 1) <= 2; }
/* correndo de verdade: a marca de corrida do herói e o corpo andando (a velocidade medida em tgHost) */
function tgCorrendo(p) { const v = p._tgV; return !!(p.walking && p.running && (!v || Math.hypot(v[0], v[1]) > 1.5)); }
function tgAlvoVale(p, now) { return !!(p && S.players[p.id] === p && !p.dev && !p.devHidden && !p.gpMorto && !p.downed && (p.z || 0) < 0.5 && !(p.fl || 0) && !p.carriedBy && !p.gar && !p.bound && p.sleep == null && !inSafe(p.x, p.y) && !(p.buffs && ((p.buffs.smoke || 0) > now || (p.buffs.iluInv || 0) > now))); }

/* ---------- o que ele pode levar ---------- */
function tgTrofeus() { if (!TRASGO._trof) { TRASGO._trof = new Set(); for (const k in MON) if (MON[k].trophy) TRASGO._trof.add(MON[k].trophy); } return TRASGO._trof; }
function tgPode(k) {
  const L = LOOT[k]; if (!L || !(L.price > 0) || L.pack || L.premio || L.tool || L.wpn || L.arco || L.peca) return false;
  if (k === TRASGO.grao.item || k === 'gorro_trasgo' || tgTrofeus().has(k)) return false;
  if ((typeof CV_KEEP !== 'undefined' && CV_KEEP.includes(k)) || (typeof MV_IT !== 'undefined' && MV_IT[k])) return false;
  return !/^(tv_|hd_|voc_|est_|pl_|x_|o_|wp_)|wand|key|chave|carta|passe|proof|contrat|escrit|diario|lacre/.test(k);
}
function tgPeso(k) { const v = LOOT[k].price; return v < 3 ? 0.4 : v < 8 ? 1 : v <= 150 ? 3 : 0.6; }
function tgCavalo(p) { try { const h = p.cav && cvRec().h[p.cav]; return h && h.alfInv ? h : null; } catch (e) { return null; } }
/* lista do que dá para furtar deste herói: do alforje (montado) ou da mochila (o que não está no corpo nem nos bolsos) */
function tgItens(p) {
  const L = [], h = tgCavalo(p);
  if (h) for (const k in h.alfInv) if (h.alfInv[k] > 0 && tgPode(k)) L.push({ k, de: 'alforje' });
  if (L.length || !p.pk) return L;
  const livre = typeof vsLivre === 'function' ? vsLivre(p) : p.inv || {}, bolso = typeof pocKeys === 'function' ? pocKeys(p) : [];
  for (const k in livre) if (livre[k] > 0 && !bolso.includes(k) && tgPode(k)) L.push({ k, de: 'mochila' });
  return L;
}
function tgEscolhe(p) { const L = tgItens(p); if (!L.length) return null; let tot = 0; for (const q of L) tot += (q.w = tgPeso(q.k)); let r = Math.random() * tot; for (const q of L) if ((r -= q.w) <= 0) return q; return L[L.length - 1]; }

/* ---------- a dívida: o item furtado, salvo com o mundo ---------- */
function tgDeve() { const E = S.estate; if (!E) return (S.tgDeveSolto = S.tgDeveSolto || []); if (!Array.isArray(E.tgDeve)) E.tgDeve = []; return E.tgDeve; }
function tgGrava() { try { if (S.estate && typeof estateSave === 'function') estateSave(); } catch (e) { } }
function tgDono(own) { for (const id in S.players) if (estOwner(S.players[id]) === own) return S.players[id]; return null; }
function tgQuita(d) { const L = tgDeve(), i = L.indexOf(d); if (i >= 0) { L.splice(i, 1); tgGrava(); } }
/* devolve o item ao dono: na mochila, ou num saquinho aos pés dele */
function tgEntrega(d, p) {
  const k = d.k, n = d.n || 1; if (!LOOT[k]) { tgQuita(d); return; }
  let chao = false;
  if (p.inv[k] || Object.keys(p.inv).length < (typeof invCap === 'function' ? invCap(p) : 99)) p.inv[k] = Math.min(9999, (p.inv[k] || 0) + n);
  else if (typeof packsS === 'function') { chao = true; S.pkN = (S.pkN || 0) + 1; const id = 'pk' + S.pkN; packsS()[id] = { id, sz: 'saco', sk: 'rustico', inv: { [k]: n }, x: p.x + 0.35, y: p.y + 0.3, z: p.z || 0, fl: p.fl || 0, fb: p.fb ?? -1, own: '', ownName: 'ninguém', t: now_(), table: false, priv: false, solta: 1 }; if (typeof l33Guarda === 'function') l33Guarda(); }
  else p.inv[k] = (p.inv[k] || 0) + n;
  tgQuita(d);
  tell(p, '🧢 Você acha ' + LOOT[k].name + ' largado no caminho: o trasgo cansou da brincadeira.' + (chao ? ' A mochila está cheia: ficou num saquinho aos seus pés.' : '')); sendStat(p);
}
function tgDividas(now) {
  const L = tgDeve(); if (!L.length) return; const dia = typeof bdNoite === 'function' ? !bdNoite() : true;
  for (const d of L.slice()) {
    if (d.m != null) { const m = S.monsters[d.m]; if (!m || m.type !== 'trasgo' || !m.tg || m.tg.item !== d) d.m = null; else continue; }
    if (d.c != null) { const c = S.corpses && S.corpses[d.c]; if (c && c.items && c.items.includes(d.k)) continue; if (c) { tgQuita(d); continue; } d.c = null; }   /* alguém saqueou: quitado. O corpo sumiu com o item dentro: volta ao dono */
    if (!dia) continue;
    const p = tgDono(d.own); if (p && !p.downed && !p.gpMorto && !p.dev) tgEntrega(d, p);
  }
}

/* ---------- coisas no chão: punhados de grãos e a arma que voou ---------- */
function tgChao() { return S.tgChao || (S.tgChao = {}); }
function tgChaoManda(c, ms, novo) { near(c.x, c.y, { t: 'tgchao', id: c.id, k: c.k, x: c.x, y: c.y, ms, fx: novo ? c.fx : undefined, fy: novo ? c.fy : undefined, w: c.w }, VIEW_RADIUS + 8); }
function tgChaoTira(c) { delete tgChao()[c.id]; tgChaoManda(c, 0); }
/* usar o trigo: derrama um punhado aos pés */
function tgDerrama(p, now) {
  const G0 = TRASGO.grao; if ((p.fl || 0) || (p.z || 0) >= 0.5 || WORLD.bld[tileAt(p.x, p.y)] >= 0) { tell(p, 'Derrame os grãos ao ar livre, no chão.'); return; }
  const a = isFinite(p.fa) ? p.fa : 0; let x = p.x + Math.cos(a) * 0.6, y = p.y + Math.sin(a) * 0.6; if (!canStand(x, y, 0, 0.15)) { x = p.x; y = p.y; }
  if (--p.inv[G0.item] <= 0) delete p.inv[G0.item];
  const C = tgChao(), meus = Object.values(C).filter(c => c.k === 'g' && c.por === p.id).sort((a, b) => a.ate - b.ate); while (meus.length >= G0.max) tgChaoTira(meus.shift());
  S.tgN = (S.tgN || 0) + 1; const c = C['g' + S.tgN] = { id: 'g' + S.tgN, k: 'g', x, y, ate: now + G0.dura, por: p.id, fx: p.x, fy: p.y };
  anim('p', p, 'kneelput', x, y, { ms: 700 }); tgChaoManda(c, G0.dura, 1);
  tell(p, '🌾 Você derrama um punhado de trigo no chão.'); sendStat(p);
}
/* a arma sai da mão (como em "guardar na mochila", js/lista41.js) e fica caída a 1–2 casas; o herói a pega andando até ela */
function tgDesarma(p, m, now) {
  const C = TRASGO.mord; if (!p || p.voc === 0 || p.sheathed || p.tgArma || (typeof maoVazia === 'function' && maoVazia(p)) || typeof mvMao !== 'function') return false;
  let q = null; try { q = mvMao(p); } catch (e) { } if (!q || !q.k || !LOOT[q.k]) return false;
  const w0 = wpnKey(p); let x = p.x, y = p.y;
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = tgRnd(C.voa), nx = p.x + Math.cos(a) * r, ny = p.y + Math.sin(a) * r; if (canStand(nx, ny, 0, 0.25) && WORLD.bld[tileAt(nx, ny)] < 0) { x = nx; y = ny; break; } }
  if (!p.inv[q.k]) p.inv[q.k] = 1; (p.feats = p.feats || {}).mao0 = 1; p.wpn = WPN_DEF[p.cls]; p.sheathed = true; p.autoShea = false; p.drawT = 0; p.parry = null; p.atk = null; p.atkQ = null;
  S.tgN = (S.tgN || 0) + 1; const c = tgChao()['a' + S.tgN] = { id: 'a' + S.tgN, k: 'a', x, y, ate: now + C.arma, dono: p.id, w: w0, fx: p.x, fy: p.y };
  p.tgArma = { id: c.id, w: w0, n: q.n };
  tgChaoManda(c, C.arma, 1); tell(p, '🧢 O trasgo mordeu a sua mão e ' + q.n + ' voou longe! Vá até ela para pegar de volta.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p);
  return true;
}
function tgArmaVolta(p, como) {
  const A = p.tgArma; if (!A) return; p.tgArma = null; const c = tgChao()[A.id]; if (c) tgChaoTira(c);
  if (typeof mvVolta === 'function') mvVolta(p); if (A.w && WEAPONS[A.w] && wpnHas(p, A.w)) p.wpn = A.w; p.sheathed = como !== 'pegou'; p.sheT = 0;
  if (como === 'pegou') anim('p', p, 'kneelput', p.x, p.y, { ms: 500 });
  if (como) tell(p, como === 'pegou' ? '🧢 Você pegou ' + A.n + ' do chão.' : '🧢 Você recupera ' + A.n + '.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p);
}
function tgChaoTique(now) {
  const C = tgChao(), manda = now >= (S.tgChaoT || 0); if (manda) S.tgChaoT = now + 2000;
  for (const id in C) { const c = C[id];
    if (c.k === 'a') { const p = S.players[c.dono]; if (!p || !p.tgArma || p.tgArma.id !== c.id) { tgChaoTira(c); continue; }
      if (now >= c.ate) { tgArmaVolta(p, 'tempo'); continue; }
      if (!p.downed && !p.gpMorto && now >= (p.knockUntil || 0) && !(p.fl || 0) && dist(p.x, p.y, c.x, c.y) <= TRASGO.mord.pega) { tgArmaVolta(p, 'pegou'); continue; } }
    else if (now >= c.ate) { tgChaoTira(c); continue; }
    if (manda) tgChaoManda(c, c.ate - now); }
  for (const id in S.players) { const p = S.players[id]; if (p.tgArma && !C[p.tgArma.id]) tgArmaVolta(p, 'tempo'); }
}

/* ---------- nascimento ---------- */
function tgCasaSet() { return TRASGO._casa || (TRASGO._casa = new Set([O.FARMHOUSE, O.HAY, O.CART, O.WELL, O.BARREL, O.CRATE, O.TENT, O.STALL].filter(v => v != null))); }
/* um lugar para rondar: ao lado de casa, celeiro, meda de feno, carroça ou poço fora da muralha, a até TRASGO.casa.raio casas */
function tgCasa(x0, y0) {
  const K = TRASGO.casa, C = tgCasaSet();
  for (let q = 0; q < K.tenta; q++) { const x = Math.round(x0 + (Math.random() * 2 - 1) * K.raio), y = Math.round(y0 + (Math.random() * 2 - 1) * K.raio); if (x < 4 || y < 4 || x > MAP_W - 5 || y > MAP_H - 5) continue;
    const t = y * MAP_W + x; if (!(WORLD.bld[t] >= 0 || C.has(WORLD.obj[t])) || inSafe(x, y)) continue;
    for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const cx = x + dx, cy = y + dy; if (inSafe(cx, cy) || WORLD.bld[cy * MAP_W + cx] >= 0 || !REACH[cy * MAP_W + cx] || !monStand(cx, cy, null)) continue;
      let perto = false; for (const id in S.players) if (dist(cx, cy, S.players[id].x, S.players[id].y) < K.longe) { perto = true; break; } if (!perto) return [cx, cy]; } }
  return null;
}
function tgLugar(x, y, longe, novatoR) {
  if (x < 2 || y < 2 || x > MAP_W - 3 || y > MAP_H - 3) return false; const z = ZONES[zoneAt(x, y)];
  if (!z || !TRASGO.nasce.zonas.includes(z.name) || !REACH[y * MAP_W + x] || !monStand(x, y, null)) return false;
  for (const id in S.players) { const q = S.players[id], dd = dist(x, y, q.x, q.y); if (dd < longe || (novatoR && dd < novatoR && tgNovato(q))) return false; }
  return true;
}
function tgCria(x, y) { const c = tgCasa(x, y), id = c ? spawnAt('trasgo', c[0], c[1]) : spawnAt('trasgo', x, y), m = S.monsters[id]; m.tg = { st: 'ronda', hp0: m.hp, cd: now_() + 1500, tornCd: 0, mordCd: 0, casa: c ? 1 : 0 }; return m; }
/* sem ninguém à vista: vai mancando ao encontro do herói para quem nasceu (se ele ainda está por ali, fora da cidade, com o que furtar) */
function tgProcura(m, T, d, now, dt) {
  const N = TRASGO.nasce, p = S.players[T.isca]; if (!tgAlvoVale(p, now) || tgNovato(p) || now < (T.cd || 0)) return false;
  const dd = dist(m.x, m.y, p.x, p.y); if (dd > N.perto || dd <= TRASGO.ve) return false;
  if (now >= (T.iscaT || 0)) { T.iscaT = now + 3000; T.iscaOk = tgItens(p).length > 0; } if (!T.iscaOk) return false;
  m.ac = 0; m.wander = null; tgVai(m, T, p.x, p.y, bdVel(m, d, now) * dt * N.vai, now); return true;
}
function tgNasce(players, now) {
  const N = TRASGO.nasce; S.tgNasT = now + N.cada; if (!tgNoite()) return;
  const V = []; for (const id in S.monsters) { const m = S.monsters[id]; if (m.type === 'trasgo' && m.hp > 0) V.push(m); }
  if (V.length >= N.total) return; S.tgCd = S.tgCd || {};
  for (const p of players) { if (p.dev || p.devHidden || (p.fl || 0) || tgNovato(p) || inSafe(p.x, p.y) || now < (S.tgCd[p.id] || 0) || Math.random() > N.chance) continue;
    let n = 0; for (const m of V) if (dist(m.x, m.y, p.x, p.y) < N.perto) n++; if (n >= N.porJogador) continue;
    for (let q = 0; q < 16; q++) { const a = Math.random() * 6.283, r = tgRnd(N.dist), x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r); if (!tgLugar(x, y, N.longe, N.novato)) continue;
      const m = tgCria(x, y); m.tg.isca = p.id; V.push(m); break; }
    if (V.length >= N.total) break; }
}
/* some no mato (sem corpo): se levava um item, a dívida fica para o amanhecer */
function tgSome(m, now) {
  const T = m.tg; if (T && T.item) { T.item.m = null; S.tgCd = S.tgCd || {}; if (T.pid) S.tgCd[T.pid] = now + TRASGO.nasce.descanso; }
  if (T && T.pilha) { const c = tgChao()[T.pilha]; if (c) c.de = null; }
  m.gp = null; delete S.monsters[m.id]; near(m.x, m.y, { t: 'mdie', id: m.id, d: 0 });
}

/* ---------- bando mais perto: alcateia ou pelotão de salteadores ---------- */
function tgBando(m) {
  let best = null, bd = TRASGO.fuga.bando;
  for (const id in S.bandos || {}) { const B = S.bandos[id]; if (B.k !== 'alcateia' && !B.salt) continue; if (B.salt && B.caiu) continue;
    let L = B.lider != null ? S.monsters[B.lider] : null; if (!L || !(L.hp > 0)) { L = null; for (const i of B.ids) { const o = S.monsters[i]; if (o && o.hp > 0) { L = o; break; } } } if (!L || L.stR) continue;
    const dd = dist(m.x, m.y, L.x, L.y); if (dd < bd) { bd = dd; best = { x: L.x, y: L.y, id: B.id }; } }
  return best;
}

/* ---------- estados ---------- */
function tgFase(m, f, now, a, id) { if (!m.gp || m.gp.f !== f) m.gp = { f, t0: now, a: a != null ? a : (m.gp ? m.gp.a : 0), id, d: 0 }; else if (a != null) m.gp.a = a; }
function tgLarga(m, T, now, cd) { m.gp = null; m.path = null; T.st = T.item ? 'foge' : 'ronda'; T.pid = T.item ? T.pid : null; T.cd = now + (cd ? tgRnd(cd) : 3000); }
function tgEscapa(m, T, p, now, ms, cd) { m.gp = null; m.path = null; T.st = 'escapa'; T.de = p ? p.id : null; T.ate = now + ms; T.cd = now + ms + tgRnd(cd || TRASGO.esg.cd); }
function tgAnda(m, x, y, step, now) { const x0 = m.x, y0 = m.y, l = Math.hypot(x - m.x, y - m.y); if (l <= step || !moveToward(m, x, y, step)) { if (l <= step && canStand(x, y, 0, 0.3) && !monsterAtPos(x, y, m)) { m.x = x; m.y = y; } else chase(m, x, y, step, now); } return Math.hypot(m.x - x0, m.y - y0); }
/* anda até um ponto longe; preso atrás de mato, cerca ou pedra por uns passos, tenta um desvio pelo lado */
function tgVai(m, T, x, y, step, now) {
  const D = T.desvio; let andou;
  if (D && now < D.ate) { andou = tgAnda(m, D.x, D.y, step, now); if (dist(m.x, m.y, D.x, D.y) < 0.5 || andou < 0.01) T.desvio = null; return Math.max(andou, 0.02); }
  T.desvio = null; andou = tgAnda(m, x, y, step, now);
  if (andou < 0.02 && Math.hypot(x - m.x, y - m.y) > 1) { T.travou = (T.travou || 0) + 1;
    if (T.travou >= 4) { T.travou = 0; const a0 = Math.atan2(y - m.y, x - m.x); for (let i = 0; i < 12; i++) { const a = a0 + (Math.random() < 0.5 ? 1 : -1) * (0.7 + Math.random() * 1.7), r = 2.5 + Math.random() * 4, dx = m.x + Math.cos(a) * r, dy = m.y + Math.sin(a) * r; if (canStand(dx, dy, 0, 0.3) && clearLine(m.x, m.y, dx, dy)) { T.desvio = { x: dx, y: dy, ate: now + 3500 }; break; } } } }
  else T.travou = 0;
  return andou;
}
/* chega esgueirando pelas costas do herói */
function tgEsgueira(m, T, d, now, dt) {
  const E = TRASGO.esg, p = S.players[T.pid]; if (!tgAlvoVale(p, now) || now - T.t0 > E.max) { tgLarga(m, T, now, E.cd); return; }
  const dd = dist(m.x, m.y, p.x, p.y); if (dd > E.larga || !tgItens(p).length) { tgLarga(m, T, now, E.cd); return; }
  const corre = tgCorrendo(p), alc = p.cav ? E.trasCav : E.tras, [fx, fy] = dirVec(p.dir), tx = p.x - fx * alc, ty = p.y - fy * alc;
  const am = Math.atan2(m.y - p.y, m.x - p.x), da = bdAng(Math.atan2(-fy, -fx) - am), ad = Math.abs(da), step = bdVel(m, d, now) * dt * (p.walking ? E.velAnda : dd > 4 ? 0.9 : E.vel);
  tgFase(m, 1, now, Math.atan2(p.y - m.y, p.x - m.x), p.id); m.ac = 0; m.wander = null;
  if (ad < 0.4 && Math.hypot(m.x - tx, m.y - ty) <= E.chega) { if (!corre && !tgFrente(p, m.x, m.y)) { T.st = 'furta'; m.gp = { f: 2, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; m.path = null; } return; }
  let x = tx, y = ty;
  if (ad >= 0.35) { const longe = dd > E.raio + 1.2, ang = longe ? am : am + Math.sign(da) * Math.min(ad, E.passo), r = longe ? E.raio : ad > 0.9 ? E.raio : alc + (E.raio - alc) * ad / 0.9; x = p.x + Math.cos(ang) * r; y = p.y + Math.sin(ang) * r;
    if (!canStand(x, y, 0, 0.3)) { x = p.x + Math.cos(ang) * alc * 1.4; y = p.y + Math.sin(ang) * alc * 1.4; if (!canStand(x, y, 0, 0.3)) { tgLarga(m, T, now, E.cd); return; } } }
  else if (!canStand(tx, ty, 0, 0.3)) { tgLarga(m, T, now, E.cd); return; }   /* herói de costas para a parede */
  tgAnda(m, x, y, step, now);
}
function tgLeva(m, T, p, it, now) {
  const k = it.k; let de = 'mochila';
  if (it.de === 'alforje') { const h = tgCavalo(p); if (!h || !(h.alfInv[k] > 0)) return false; if (--h.alfInv[k] <= 0) delete h.alfInv[k]; de = 'alforje'; }
  else { if (!(p.inv[k] > 0)) return false; if (--p.inv[k] <= 0) { delete p.inv[k]; if (Array.isArray(p.poc)) p.poc = p.poc.filter(x => x !== k); } }
  const D = { own: estOwner(p), k, n: 1, m: m.id, c: null }; tgDeve().push(D); tgGrava();
  T.item = D; T.pid = p.id; T.st = 'foge'; T.longeT = 0; T.bT = 0; T.t0 = now; m.gp = { f: 3, t0: now, a: Math.atan2(m.y - p.y, m.x - p.x), id: p.id, d: 0 };
  tell(p, '🧢 Um trasgo meteu a mão ' + (de === 'alforje' ? 'no seu alforje' : 'na sua mochila') + ' e levou ' + LOOT[k].name + '!'); sendStat(p);
  return true;
}
function tgFurta(m, T, now, dt) {
  const F = TRASGO.furto, g = m.gp, p = S.players[T.pid]; m.ac = 0; m.wander = null;
  if (!tgAlvoVale(p, now)) { tgLarga(m, T, now, F.cdFalha); return; }
  const dd = dist(m.x, m.y, p.x, p.y); g.a = Math.atan2(p.y - m.y, p.x - m.x);
  if (tgFrente(p, m.x, m.y) || dd > F.alcance + (p.cav ? 0.7 : 0) || now < (p.dodgeUntil || 0)) { tgEscapa(m, T, p, now, F.escapa, F.cdFalha); return; }   /* o herói virou, esquivou ou se afastou */
  if (now - g.t0 >= F.prep) { const it = tgEscolhe(p); if (!it || !tgLeva(m, T, p, it, now)) tgLarga(m, T, now, TRASGO.esg.cd); return; }
  { const E = TRASGO.esg, alc = p.cav ? E.trasCav : E.tras, [fx, fy] = dirVec(p.dir), tx = p.x - fx * alc, ty = p.y - fy * alc, l = Math.hypot(tx - m.x, ty - m.y), s = Math.min(l, bdVel(m, MON[m.type], now) * dt * (p.walking ? E.velAnda : E.vel));   /* cola nas costas; se o herói anda devagar, vai atrás com a mão ainda na mochila */
    if (l > 0.03) { const nx = m.x + (tx - m.x) / l * s, ny = m.y + (ty - m.y) / l * s; if (canStand(nx, ny, 0, 0.25)) { m.x = nx; m.y = ny; } } }
}
/* com o item: corre para o bando mais perto, para a 6 casas e ri; sem bando, foge para longe e espera */
function tgFoge(m, T, d, now, dt) {
  const F = TRASGO.fuga, p = S.players[T.pid], vale = tgAlvoVale(p, now), dd = vale ? dist(m.x, m.y, p.x, p.y) : 99; m.ac = 0; m.wander = null;
  if (!vale || dd > F.desiste) { T.longeT = T.longeT || now; if (now - T.longeT >= F.desisteMs) { tgSome(m, now); return; } } else T.longeT = 0;
  if (now >= (T.bT || 0)) { T.bT = now + 1500; T.b = tgBando(m); }
  const B = T.b, db = B ? dist(m.x, m.y, B.x, B.y) : 0, aH = vale ? Math.atan2(p.y - m.y, p.x - m.x) : (m.gp ? m.gp.a : 0);
  const ri = () => { T.st = 'ri'; tgFase(m, 4, now, aH, T.pid); m.path = null; };
  let x, y;
  if (B && db > F.para + 0.6) {   /* a caminho do bando */
    if (T.st === 'ri') { if (vale && dd > F.volta) { tgFase(m, 4, now, aH, T.pid); return; } }
    else if (vale && dd > F.espera) { ri(); return; }   /* o herói ficou para trás: espera rindo */
    if (!vale) { ri(); return; }
    const a = Math.atan2(m.y - B.y, m.x - B.x); x = B.x + Math.cos(a) * F.para; y = B.y + Math.sin(a) * F.para;
  } else if (B) {   /* chegou: fica com o bando entre ele e o herói */
    const am = Math.atan2(m.y - B.y, m.x - B.x), da = vale ? bdAng(Math.atan2(B.y - p.y, B.x - p.x) - am) : 0, ad = Math.abs(da);
    if (!vale || (T.st === 'ri' ? dd >= F.foge : dd >= F.volta || (ad < 0.3 && dd >= 2.5))) { ri(); return; }   /* rindo, só sai do lugar com o herói a menos de 4,5 casas; correndo em volta, para quando o herói fica a 7 ou o bando fica bem no meio */
    const sg = Math.sign(da || 1), pa = Math.min(Math.max(ad, 0.3), 0.6); x = null;
    for (const [s, r] of [[sg, 0], [sg, 1.5], [sg, -1.5], [-sg, 0], [-sg, 1.5], [sg * 2, 0]]) { const ang = am + s * pa, cx = B.x + Math.cos(ang) * (F.para + r), cy = B.y + Math.sin(ang) * (F.para + r); if (canStand(cx, cy, 0, 0.3)) { x = cx; y = cy; break; } }   /* mato ou pedra no caminho: tenta mais por fora, mais por dentro, pelo outro lado */
    if (x == null) { ri(); return; }
  } else {   /* sem bando: para longe do herói */
    if (!vale || dd >= (T.st === 'ri' ? F.volta : F.espera)) { ri(); return; }
    x = m.x + (m.x - p.x) / (dd || 1) * 2.5; y = m.y + (m.y - p.y) / (dd || 1) * 2.5;
    if (!canStand(x, y, 0, 0.3)) { const s = (m.id % 2 ? 1 : -1), a = Math.atan2(m.y - p.y, m.x - p.x) + s * 1.1; x = m.x + Math.cos(a) * 2.5; y = m.y + Math.sin(a) * 2.5; }
  }
  T.st = 'foge'; const andou = tgVai(m, T, x, y, bdVel(m, d, now) * dt * F.vel, now);
  tgFase(m, 3, now, Math.atan2(y - m.y, x - m.x), T.pid); T.preso = andou < 0.02 ? (T.preso || 0) + 1 : 0;
}
function tgCorre(m, T, d, now, dt) {   /* sem item: foge de quem o espantou */
  const p = S.players[T.de]; m.ac = 0; m.wander = null; if (m.gp) m.gp = null;
  if (now >= T.ate || !p) { T.st = 'ronda'; T.pid = null; return; }
  const dd = dist(m.x, m.y, p.x, p.y) || 1; let x = m.x + (m.x - p.x) / dd * 2.5, y = m.y + (m.y - p.y) / dd * 2.5;
  if (!canStand(x, y, 0, 0.3)) { const a = Math.atan2(m.y - p.y, m.x - p.x) + (m.id % 2 ? 1.1 : -1.1); x = m.x + Math.cos(a) * 2.5; y = m.y + Math.sin(a) * 2.5; }
  const andou = tgVai(m, T, x, y, bdVel(m, d, now) * dt * TRASGO.fuga.vel, now); T.preso = andou < 0.02 ? (T.preso || 0) + 1 : 0;
}
/* tornozelo: encolhe, mergulha rasteiro e derruba quem corre */
function tgDerruba(p, m, now) {
  const ms = TRASGO.torn.cai; if (p.dev || (typeof buffOn === 'function' && buffOn(p, 'iron'))) return false;
  try { if (p.carrying && typeof dropCarried === 'function') dropCarried(p); } catch (e) { }
  const [fx, fy] = dirVec(p.dir); p.knockUntil = now + ms; p.stunUntil = now + ms; p.parry = null; p.atk = null; p.atkQ = null; p.sit = null; p.walking = false; p.running = false;
  near(p.x, p.y, { t: 'knock', k: 'p', id: p.id, ax: p.x - fx, ay: p.y - fy, ms }); sendStat(p);   /* o empurrão vem de trás: cai para a frente, de cara */
  tell(p, '🧢 Um trasgo agarrou o seu tornozelo e você caiu de cara no chão!'); return true;
}
function tgVolta(m, T, now) { m.gp = null; m.path = null; if (T.item) { T.st = 'foge'; } else if (T.st0 === 'esgueira' && tgAlvoVale(S.players[T.pid], now)) { T.st = 'esgueira'; } else { T.st = 'ronda'; T.cd = Math.max(T.cd || 0, now + 2500); } }
function tgTorn(m, T, now) {
  const C = TRASGO.torn, g = m.gp, p = S.players[g.id], t = now - g.t0; m.ac = 0; m.wander = null;
  if (T.sub === 0) {
    if (!p || !gpAlvoOk(p, now) || p.cav) { T.tornCd = now + 2000; tgVolta(m, T, now); return; }
    if (t < C.prep - C.trava) { const v = p._tgV || [0, 0], s = (C.trava + C.salto) / 1000; g.px = p.x + v[0] * s; g.py = p.y + v[1] * s; g.a = Math.atan2(g.py - m.y, g.px - m.x); }   /* mira onde o herói vai estar; nos últimos instantes o rumo trava (parar ou mudar de rumo aí também livra) */
    if (t >= C.prep) { const dd = Math.hypot((g.px ?? p.x) - m.x, (g.py ?? p.y) - m.y), k = Math.min(C.dist, Math.max(0, dd - 0.25)); T.sub = 1; g.sx = m.x; g.sy = m.y; g.tx = m.x + Math.cos(g.a) * k; g.ty = m.y + Math.sin(g.a) * k; }
    return; }
  if (T.sub === 1) { const k = Math.min(1, (t - C.prep) / C.salto), nx = g.sx + (g.tx - g.sx) * k, ny = g.sy + (g.ty - g.sy) * k; if (canStand(nx, ny, 0, 0.25)) { m.x = nx; m.y = ny; }
    if (k >= 1) { T.sub = 2; T.tornCd = now + tgRnd(C.cd);
      if (p && gpAlvoOk(p, now) && !p.cav && now >= (p.dodgeUntil || 0) && dist(m.x, m.y, p.x, p.y) <= C.alcance) T.tornOk = tgDerruba(p, m, now) ? now : 0; else { T.tornOk = 0; if (p) near(p.x, p.y, { t: 'whiff', id: p.id }); } }
    return; }
  if (t >= C.prep + C.salto + C.chao) tgVolta(m, T, now);
}
/* mordida na mão: salto curto; a arma voa */
function tgMorde(m, T, now) {
  const C = TRASGO.mord, g = m.gp, p = S.players[g.id], t = now - g.t0; m.ac = 0; m.wander = null;
  if (T.sub === 0) { if (p) g.a = Math.atan2(p.y - m.y, p.x - m.x);
    if (t >= C.prep) { T.sub = 1; T.mordCd = now + tgRnd(C.cd);
      if (p && gpAlvoOk(p, now) && !p.cav && now >= (p.dodgeUntil || 0) && dist(m.x, m.y, p.x, p.y) <= C.alcance) {
        const dd = dist(m.x, m.y, p.x, p.y) || 1, k = Math.max(0, dd - 0.6) / dd, nx = m.x + (p.x - m.x) * k, ny = m.y + (p.y - m.y) * k; if (canStand(nx, ny, 0, 0.25)) { m.x = nx; m.y = ny; }
        damagePlayer(p, Math.round(C.dano * MON_DMG_K), m, 0, 'arms', 'handA'); T.mordOk = now;
        if (S.players[p.id] === p && !p.downed && !p.gpMorto) tgDesarma(p, m, now);
      } else { T.mordOk = 0; if (p) near(p.x, p.y, { t: 'whiff', id: p.id }); } }
    return; }
  if (t >= C.prep + C.pula) { m.gp = null; if (T.item) T.st = 'foge'; else tgEscapa(m, T, p, now, TRASGO.fuga.escapa); }
}
function tgComeca(m, T, st, f, p, now) { T.st0 = T.st; T.st = st; T.sub = 0; m.gp = { f, t0: now, a: Math.atan2(p.y - m.y, p.x - m.x), id: p.id, d: 0 }; m.path = null; m.atk = null; }
/* grãos: vai até o punhado, agacha e conta */
function tgConta(m, T, d, now, dt) {
  const G0 = TRASGO.grao, c = tgChao()[T.pilha]; m.ac = 0; m.wander = null;
  if (!c) { T.pilha = null; m.gp = null; T.st = T.item ? 'foge' : 'ronda'; T.cd = Math.max(T.cd || 0, now + 2500); return; }
  c.de = m.id;
  if (T.sub === 0) { const dd = dist(m.x, m.y, c.x, c.y);
    if (dd > G0.chega) { const a = Math.atan2(c.y - m.y, c.x - m.x); if (T.item) tgFase(m, 3, now, a, T.pid); else if (m.gp) m.gp = null; const andou = tgAnda(m, c.x - Math.cos(a) * 0.45, c.y - Math.sin(a) * 0.45, bdVel(m, d, now) * dt, now); T.preso = andou < 0.02 ? (T.preso || 0) + 1 : 0; if (T.preso < 12) return; }
    T.sub = 1; T.ate = now + G0.conta; c.ate = Math.max(c.ate, T.ate + 500); m.gp = { f: 7, t0: now, a: Math.atan2(c.y - m.y, c.x - m.x), id: null, d: 0 }; m.path = null; return; }
  if (now >= T.ate) { tgChaoTira(c); T.pilha = null; T.contou = now; m.gp = null; T.st = T.item ? 'foge' : 'ronda'; T.cd = Math.max(T.cd || 0, now + 2500); T.hp0 = m.hp; }
}
function tgAmanhece(m, T, d, players, now, dt) {
  let perto = null, pd = 1e9; for (const p of players) { if (p.dev || (p.fl || 0)) continue; const dd = dist(m.x, m.y, p.x, p.y); if (dd < pd) { pd = dd; perto = p; } }
  if (!perto || pd > TRASGO.some.longe || now >= T.ate) { tgSome(m, now); return; }
  m.ac = 0; m.wander = null; let x = m.x + (m.x - perto.x) / (pd || 1) * 2.5, y = m.y + (m.y - perto.y) / (pd || 1) * 2.5;
  if (!canStand(x, y, 0, 0.3)) { const a = Math.atan2(m.y - perto.y, m.x - perto.x) + (m.id % 2 ? 1.1 : -1.1); x = m.x + Math.cos(a) * 2.5; y = m.y + Math.sin(a) * 2.5; }
  if (T.item) tgFase(m, 3, now, Math.atan2(y - m.y, x - m.x), T.pid); else if (m.gp) m.gp = null;
  tgAnda(m, x, y, bdVel(m, d, now) * dt * TRASGO.fuga.vel, now);
}
/* devolve true quando cuidou do trasgo neste passo */
function tgPensa(m, players, now, dt) {
  if (m.type !== 'trasgo' || !(m.hp > 0)) return false;
  const d = MON[m.type], T = m.tg || (m.tg = { st: 'ronda', hp0: m.hp, cd: now + 1500, tornCd: 0, mordCd: 0 });
  const ferido = m.hp < T.hp0, agr = ferido && m.aggro ? S.players[m.aggro] : null; T.hp0 = m.hp;
  m.bFer = null; m.socAl = null; m.aggro = null; m.returning = false; m.flee = null; m.taunt = null;
  if (now < (m.stunUntil || 0) || m.gripBy || m.atk) {   /* atordoado ou agarrado: o que estava fazendo morre */
    if (T.st === 'torn' || T.st === 'morde' || T.st === 'furta' || T.st === 'esgueira') { m.gp = null; if (T.item) T.st = 'foge'; else tgEscapa(m, T, agr, now, 2500); }
    else if (T.st === 'conta' && m.gripBy) { m.gp = null; }
    return false; }
  if (T.st === 'torn') { tgTorn(m, T, now); return true; }
  if (T.st === 'morde') { tgMorde(m, T, now); return true; }
  if (!tgNoite() && T.st !== 'some') { if (T.pilha) { const c = tgChao()[T.pilha]; if (c) c.de = null; T.pilha = null; } T.st = 'some'; T.ate = now + tgRnd(TRASGO.some.corre); m.gp = null; m.path = null; }
  if (T.st === 'some') { tgAmanhece(m, T, d, players, now, dt); return true; }
  if (T.st === 'conta') { tgConta(m, T, d, now, dt); return true; }
  /* ferido: morde a mão de quem está colado; senão foge */
  if (ferido) {
    if (agr && !agr.cav && now >= (T.mordCd || 0) && gpAlvoOk(agr, now) && dist(m.x, m.y, agr.x, agr.y) <= TRASGO.mord.raio) { tgComeca(m, T, 'morde', 6, agr, now); return true; }
    if (!T.item) tgEscapa(m, T, agr, now, TRASGO.fuga.escapa); else if (T.st === 'ri') T.st = 'foge'; }
  /* encurralado: não consegue andar e o herói está colado */
  if ((T.st === 'foge' || T.st === 'escapa') && (T.preso || 0) >= 3 && now >= (T.mordCd || 0)) { const q = S.players[T.st === 'foge' ? T.pid : T.de]; if (q && !q.cav && gpAlvoOk(q, now) && dist(m.x, m.y, q.x, q.y) <= TRASGO.mord.raio) { T.preso = 0; tgComeca(m, T, 'morde', 6, q, now); return true; } }
  if (T.st !== 'furta') {
    /* grãos no chão: para tudo e vai contar */
    const C = tgChao(); let pil = null, bd = TRASGO.grao.ve; for (const id in C) { const c = C[id]; if (c.k !== 'g' || (c.de != null && c.de !== m.id && S.monsters[c.de]) || c.ate - now < 800) continue; const dd = dist(m.x, m.y, c.x, c.y); if (dd <= bd) { bd = dd; pil = c; } }
    if (pil) { T.st = 'conta'; T.sub = 0; T.pilha = pil.id; T.preso = 0; pil.de = m.id; m.path = null; tgConta(m, T, d, now, dt); return true; }
    /* alguém passa correndo: o tornozelo */
    if (now >= (T.tornCd || 0)) for (const q of players) { if (!tgCorrendo(q) || q.cav || !tgAlvoVale(q, now) || !gpAlvoOk(q, now) || tgNovato(q)) continue; if (dist(m.x, m.y, q.x, q.y) > TRASGO.torn.raio) continue; tgComeca(m, T, 'torn', 5, q, now); return true; }
  }
  if (T.st === 'esgueira') { tgEsgueira(m, T, d, now, dt); return true; }
  if (T.st === 'furta') { tgFurta(m, T, now, dt); return true; }
  if (T.st === 'foge' || T.st === 'ri') { tgFoge(m, T, d, now, dt); return true; }
  if (T.st === 'escapa') { tgCorre(m, T, d, now, dt); return true; }
  /* ronda: procura um herói distraído; sem ninguém, o passeio de sempre (em volta da casa onde nasceu) */
  if (m.gp) m.gp = null;
  if (now >= (T.cd || 0) && now >= (T.olhaT || 0)) { T.olhaT = now + TRASGO.tique; let best = null, bd = TRASGO.ve;
    for (const p of players) { if (!tgAlvoVale(p, now) || tgNovato(p)) continue; const dd = dist(m.x, m.y, p.x, p.y); if (dd > bd || !tgItens(p).length) continue;
      let outro = false; for (const id in S.monsters) { const o = S.monsters[id]; if (o !== m && o.type === 'trasgo' && o.tg && o.tg.pid === p.id) { outro = true; break; } } if (outro) continue; bd = dd; best = p; }
    if (best) { T.st = 'esgueira'; T.pid = best.id; T.t0 = now; m.path = null; tgEsgueira(m, T, d, now, dt); return true; } }
  if (T.isca && tgProcura(m, T, d, now, dt)) return true;
  return false;
}
function tgHost(now) {
  if (S.tgE !== S.estate) { S.tgE = S.estate; for (const d of tgDeve()) { d.m = null; d.c = null; } }   /* mundo recém-carregado: os trasgos de antes não existem mais */
  tgChaoTique(now);
  { const dt = Math.min(0.5, Math.max(0.02, (now - (S.tgVT || now - 100)) / 1000)); S.tgVT = now; for (const id in S.players) { const p = S.players[id], vx = p._tgX != null ? (p.x - p._tgX) / dt : 0, vy = p._tgY != null ? (p.y - p._tgY) / dt : 0; p._tgV = Math.hypot(vx, vy) > 7 ? [0, 0] : [vx, vy]; p._tgX = p.x; p._tgY = p.y; } }
  if (now >= (S.tgDivT || 0)) { S.tgDivT = now + 1000; tgDividas(now); }
  if (now >= (S.tgNasT || 0)) tgNasce(Object.values(S.players || {}), now);
}
if (typeof monsterThink === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  /* por fora de tudo (bandos 46168, golpes 46170, salteadores 46179): o trasgo decide sozinho */
  Nae.gancho('monsterThink', 'trasgo.pensa', function (next, m, players, now, dt) {
    let feito = false; try { feito = tgPensa(m, players, now, dt); } catch (e) { m.gp = null; if (m.tg) m.tg.st = m.tg.item ? 'foge' : 'ronda'; console.warn('trasgo', e); }
    if (feito) return; return next(m, players, now, dt); }, 46185);
  /* morto: o item furtado vai para o corpo, junto com o gorro */
  if (typeof killMonster === 'function') Nae.gancho('killMonster', 'trasgo.saque', function (next, m, p, delay) { const r = next(m, p, delay);
    try { if (m && m.type === 'trasgo' && m.tg) { const T = m.tg, D = T.item, c = S.corpses && S.corpses[m.id]; if (T.pilha) { const g = tgChao()[T.pilha]; if (g) g.de = null; }
        if (D) { if (c) { c.items.push(D.k); c.looted = false; D.c = m.id; D.m = null; } else D.m = null; T.item = null; tgGrava(); }
        S.tgCd = S.tgCd || {}; if (T.pid) S.tgCd[T.pid] = now_() + TRASGO.nasce.descanso; } } catch (e) { console.warn('trasgo', e); } return r; }, 46186);
  if (typeof lootCorpse === 'function') Nae.gancho('lootCorpse', 'trasgo.saqueado', function (next, p, c, auto) { const r = next(p, c, auto);
    try { if (c && c.type === 'trasgo') for (const d of tgDeve().slice()) if (d.c === c.id && !(c.items || []).includes(d.k)) tgQuita(d); } catch (e) { } return r; }, 46187);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'trasgo.tique', function (next, ...a) { const r = next(...a); try { tgHost(now_()); } catch (e) { S.tgNasT = now_() + 10000; console.warn('trasgo', e); } return r; }, 46188);
  /* o trigo: derramar no chão. E a arma caída não volta à mão por um clique: é preciso ir até ela */
  if (typeof useItem === 'function') Nae.gancho('useItem', 'trasgo.graos', function (next, p, k) {
    try { if (p && k === TRASGO.grao.item && p.inv && p.inv[k] > 0 && !p.downed) { const now = now_(); if (now < (p.useT || 0)) return; p.useT = now + 600; tgDerrama(p, now); return; }
      if (p && p.tgArma && LOOT[k] && (LOOT[k].wpn || LOOT[k].arco || (typeof MV_IT !== 'undefined' && MV_IT[k]))) { tell(p, '🧢 A sua arma está caída no chão, ali adiante: vá até ela.'); return; } } catch (e) { console.warn('trasgo', e); }
    return next(p, k); }, 146185);
  if (typeof wpnSwap === 'function') Nae.gancho('wpnSwap', 'trasgo.arma', function (next, p, k) { if (p && p.tgArma) { tell(p, '🧢 A sua arma está caída no chão, ali adiante: vá até ela.'); return; } return next(p, k); }, 146186);
  if (typeof sheatheToggle === 'function') Nae.gancho('sheatheToggle', 'trasgo.arma', function (next, p, force, quiet) { if (p && p.tgArma && (force != null ? !force : p.sheathed)) { if (force == null) tell(p, '🧢 A sua arma está caída no chão, ali adiante: vá até ela.'); return; } return next(p, force, quiet); }, 146187);
}

/* ================= CLIENTE ================= */
if (typeof GOLPE !== 'undefined') GOLPE.trasgo = { k: 'trasgo' };   /* só para as fases irem na linha de estado; quem pensa é tgPensa */
if (typeof GP_POSE_T !== 'undefined') GP_POSE_T.trasgo = { 1: ['tg_esgueira', 800, 12, 1], 2: ['tg_furta', 800, 12, 0], 3: ['tg_foge', 420, 12, 1], 4: ['tg_ri', 720, 12, 1], 5: ['tg_tornozelo', 1650, 12, 0], 6: ['tg_morde', 700, 12, 0], 7: ['tg_conta', 2000, 12, 1] };

/* ---------- o modelo: criatura própria, com esqueleto próprio (os nomes das juntas seguem os do humanoide para o ragdoll servir) ---------- */
function tgRig() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pele = mat('#8e5c36', 'skin'), peleE = mat('#684224', 'skin'), nariz = mat('#b4503a', 'skin'), trapo = mat('#513822', 'cloth'), trapoE = mat('#362414', 'cloth'), trapoC = mat('#7a5a34', 'cloth'), remendo = mat('#6a7240', 'cloth'),
    verm = mat('#c8201a', 'cloth'), vermE = mat('#8e1410', 'cloth'), olho = mat('#ffd81e', 'gem', { emissive: '#ffb400', emissiveIntensity: 1.25 }), pupila = mat('#140c04', 'leather'), dente = mat('#ece4c4', 'bone'), barba = mat('#d2cbb6', 'hair'), boca = mat('#3a1210', 'leather'),
    corda = mat('#b8965a', 'cloth'), unha = mat('#3e2e1c', 'bone'), saco = mat('#9a7c4c', 'cloth'), sacoE = mat('#6e5632', 'cloth'), ouro = mat('#d9a441', 'gold');
  const osso = (p, v, r, m) => { const len = v.length(), o = mesh(capG(r, Math.max(0.01, +(len - r).toFixed(3))), m, v.x / 2, v.y / 2, v.z / 2); o.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize()); p.add(o); return o; };
  const add = (p, o, sx, sy, sz, rx, ry, rz) => { if (sx != null) o.scale.set(sx, sy, sz); if (rx != null) o.rotation.set(rx, ry || 0, rz || 0); p.add(o); return o; };
  const root = new THREE.Group(), pv = joint(root, 0, 0, 0), hips = joint(pv, 0, 0.4, 0), spine = joint(hips, 0, 0.03, 0), chest = joint(spine, 0, 0.16, 0);
  /* quadril e saiote de trapos */
  add(hips, mesh(sphG(0.085), trapoE, 0, 0, 0), 1.15, 0.8, 0.95);
  add(hips, mesh(cylG(0.098, 0.132, 0.13, 12), trapo, 0, -0.045, 0), 1.08, 1, 0.92);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, h = 0.06 + ((i * 7) % 5) * 0.016, t = mesh(boxG(0.05, h, 0.008), i % 3 ? trapo : trapoC, Math.sin(a) * 0.132, -0.11 - h / 2 + 0.012, Math.cos(a) * 0.118); t.rotation.set(0, a, 0); t.rotateX(-0.22); t.rotateZ(((i * 5) % 3 - 1) * 0.14); hips.add(t); }
  /* tronco magro, barriguinha, corcunda */
  add(spine, mesh(sphG(0.092), trapo, 0, 0.045, 0.014), 1.04, 1.02, 0.95);
  add(chest, mesh(capG(0.082, 0.05), trapo, 0, 0.025, 0), 1.16, 1, 0.9);
  add(chest, mesh(sphG(0.088), trapoE, 0, 0.068, -0.068), 1.18, 0.9, 0.92);   /* a corcunda */
  add(chest, mesh(sphG(0.05), trapo, 0.03, 0.105, -0.085), 1.2, 0.8, 1);
  { const cd = mesh(torG(0.098, 0.011), corda, 0, -0.012, 0.004); cd.rotation.x = Math.PI / 2; cd.scale.set(1.05, 0.95, 1); spine.add(cd); const pt = mesh(capG(0.009, 0.07), corda, 0.05, -0.06, 0.092); pt.rotation.z = 0.25; spine.add(pt); spine.add(mesh(sphG(0.016), corda, 0.04, -0.014, 0.098)); }
  add(spine, mesh(boxG(0.062, 0.056, 0.008), remendo, -0.035, 0.05, 0.1), null, null, null, -0.1, -0.3, 0.22);   /* remendo */
  for (let i = 0; i < 3; i++) add(spine, mesh(boxG(0.004, 0.02, 0.004), trapoE, -0.064 + i * 0.002, 0.03 + i * 0.02, 0.094), null, null, null, 0, 0, 1.2);
  add(chest, mesh(boxG(0.05, 0.045, 0.008), trapoC, 0.045, -0.005, 0.082), null, null, null, 0.1, 0.4, -0.3);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = mesh(coneG(0.03, 0.07, 4), i % 2 ? trapoC : trapoE, Math.sin(a) * 0.075, 0.1, Math.cos(a) * 0.06 + 0.012); c.rotation.set(Math.PI, a, 0); c.rotateX(0.5); chest.add(c); }   /* gola rasgada */
  /* pescoço e cabeça */
  const neckJ = joint(chest, 0, 0.115, 0.035); neckJ.add(mesh(cylG(0.03, 0.036, 0.07, 10), pele, 0, 0.03, 0));
  const head = joint(neckJ, 0, 0.075, 0.012);
  add(head, mesh(sphG(0.132), pele, 0, 0.055, 0), 1.1, 0.98, 1.02);
  for (const s of [-1, 1]) add(head, mesh(sphG(0.05), pele, s * 0.072, 0.0, 0.082), 1, 0.9, 0.9);   /* bochechas */
  add(head, mesh(sphG(0.05), boca, 0, -0.03, 0.088), 1.35, 0.5, 0.62);   /* o fundo da boca: o sorriso largo */
  for (let i = 0; i < 4; i++) head.add(mesh(boxG(0.017, 0.022, 0.01), dente, -0.03 + i * 0.02, -0.018, 0.128 - Math.abs(i - 1.5) * 0.006));
  for (const s of [-1, 1]) { const c = mesh(coneG(0.009, 0.03, 5), dente, s * 0.046, -0.026, 0.116); c.rotation.x = Math.PI; head.add(c); }
  /* olhos grandes e amarelos, pupila em fenda, sobrancelha grossa */
  for (const s of [-1, 1]) {
    add(head, mesh(sphG(0.056), peleE, s * 0.06, 0.068, 0.094), 1.05, 1.1, 0.7);
    add(head, mesh(sphG(0.051), olho, s * 0.06, 0.066, 0.106), 1, 1.08, 0.72);
    add(head, mesh(sphG(0.017), pupila, s * 0.055, 0.064, 0.141), 0.55, 1.5, 0.45);
    add(head, mesh(sphG(0.007), mat('#fff8e0', 'gem', { emissive: '#fff0c0', emissiveIntensity: 1 }), s * 0.055 - 0.014, 0.084, 0.143));
    add(head, mesh(capG(0.015, 0.07), barba, s * 0.064, 0.13, 0.104), null, null, null, 0.25, 0, Math.PI / 2 + s * 0.5);
  }
  /* nariz comprido, de ponta vermelha, com verruga */
  { const n = mesh(coneG(0.042, 0.2, 10), pele, 0, 0.012, 0.2); n.rotation.x = Math.PI / 2 + 0.28; head.add(n); add(head, mesh(sphG(0.031), nariz, 0, -0.014, 0.29), 1, 0.95, 1.1); head.add(mesh(sphG(0.009), peleE, 0.02, 0.012, 0.245));
    for (const s of [-1, 1]) add(head, mesh(sphG(0.02), pele, s * 0.026, 0.0, 0.132), 1, 0.8, 1); }
  /* orelhas grandes e pontudas, com um brinco */
  const ears = [];
  for (const s of [-1, 1]) { const e = joint(head, s * 0.122, 0.055, -0.005); e.rotation.set(0, s * -0.35, s * -1.08); const o = mesh(coneG(0.062, 0.27, 8), pele, 0, 0.115, 0); o.scale.set(1, 1, 0.3); e.add(o); const i = mesh(coneG(0.04, 0.19, 8), peleE, 0, 0.095, 0.01); i.scale.set(1, 1, 0.25); e.add(i); ears.push(e);
    if (s > 0) { const b = mesh(torG(0.018, 0.005), ouro, 0, 0.04, 0.0); b.rotation.y = Math.PI / 2; b.position.set(0.035, 0.035, 0); e.add(b); } }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = mesh(coneG(0.016, 0.07, 5), barba, s * (0.105 - i * 0.012), 0.0 - i * 0.004, -0.06 - i * 0.022); c.rotation.set(-2.2, 0, s * -0.5); head.add(c); }   /* tufos atrás das orelhas */
  /* queixo pontudo e barba rala (junta: a boca abre) */
  const jaw = joint(head, 0, -0.012, 0.03);
  add(jaw, mesh(sphG(0.046), pele, 0, -0.046, 0.058), 1.1, 0.85, 1); add(jaw, mesh(coneG(0.03, 0.06, 7), pele, 0, -0.082, 0.07), null, null, null, Math.PI - 0.5, 0, 0);
  for (const s of [-1, 1]) { const c = mesh(coneG(0.008, 0.024, 5), dente, s * 0.022, -0.022, 0.092); jaw.add(c); }
  [[0, -0.1, 0.08, 0.14, 0.45, 2], [-0.024, -0.095, 0.064, 0.085, 0.25], [0.024, -0.095, 0.064, 0.09, 0.25], [-0.045, -0.07, 0.04, 0.06, 0.0], [0.045, -0.07, 0.04, 0.065, 0.0], [0.01, -0.1, 0.05, 0.07, 0.1]].forEach(([x, y, z, h, rx, g], i) => { const c = mesh(coneG(0.011 * (g || 1), h, 5), barba, x, y - h / 2 + 0.02, z); c.rotation.set(Math.PI + rx, 0, x * 5); jaw.add(c); });
  /* o gorro vermelho, pontudo e caído para o lado (três juntas) */
  { const b = mesh(torG(0.128, 0.024), vermE, 0, 0.108, -0.006); b.rotation.x = Math.PI / 2 - 0.16; b.scale.set(1.08, 1, 1); head.add(b); }
  const h1 = joint(head, 0, 0.112, -0.012); add(h1, mesh(cylG(0.082, 0.134, 0.13, 14), verm, 0, 0.06, 0), 1.06, 1, 1); h1.add(mesh(sphG(0.082), verm, 0, 0.124, 0));
  const h2 = joint(h1, 0, 0.125, 0); h2.add(mesh(cylG(0.05, 0.082, 0.13, 12), verm, 0, 0.062, 0)); h2.add(mesh(sphG(0.05), verm, 0, 0.126, 0));
  const h3 = joint(h2, 0, 0.126, 0); h3.add(mesh(coneG(0.05, 0.16, 10), verm, 0, 0.078, 0)); h3.add(mesh(sphG(0.02), vermE, 0, 0.158, 0));   /* ponta do gorro: sem pompom branco (lembrava Papai Noel) */
  add(h1, mesh(boxG(0.05, 0.04, 0.006), vermE, -0.06, 0.05, 0.098), null, null, null, -0.3, -0.5, 0.3);   /* remendo no gorro */
  /* braços compridos, mãos grandes */
  const arm = s => {
    const sh = joint(chest, s * 0.105, 0.075, 0); add(sh, mesh(sphG(0.046), trapoC, 0, -0.005, 0), 1, 1.05, 1);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.5, c = mesh(coneG(0.022, 0.055, 4), i % 2 ? trapo : trapoC, Math.sin(a) * 0.03, -0.055, Math.cos(a) * 0.03); c.rotation.x = Math.PI; sh.add(c); }
    osso(sh, V(0, -0.23, 0), 0.031, pele);
    const el = joint(sh, 0, -0.23, 0); el.add(mesh(sphG(0.035), peleE, 0, 0, 0)); osso(el, V(0, -0.23, 0), 0.028, pele);
    add(el, mesh(cylG(0.035, 0.033, 0.045, 8), trapoC, 0, -0.185, 0));   /* tira de trapo no pulso */
    const hand = joint(el, 0, -0.23, 0); add(hand, mesh(sphG(0.056), pele, 0, -0.03, 0), 0.95, 1.1, 0.6);
    const dedos = joint(hand, 0, -0.07, 0);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.022, f = osso(dedos, V(x * 0.35, -0.066 - (i === 1 || i === 2 ? 0.012 : 0), 0.004), 0.0135, pele); dedos.add(mesh(coneG(0.008, 0.022, 4), unha, x * 1.35, -0.078 - (i === 1 || i === 2 ? 0.012 : 0), 0.004)).rotation.x = Math.PI; f.position.x += x; }
    { const t = osso(hand, V(-s * 0.03, -0.045, 0.02), 0.012, pele); t.position.x += -s * 0.036; t.position.y -= 0.012; }
    return { sh, el, hand, dedos };
  };
  const A = arm(-1), B = arm(1);
  /* pernas: a direita inteira; a esquerda curta e torta, de joelho enfaixado e pé virado para dentro */
  const pe = (ft, k, ry) => { const g = new THREE.Group(); g.rotation.y = ry; ft.add(g); add(g, mesh(sphG(0.05), pele, 0, -0.012, 0.045), 0.85 * k, 0.46, 1.75 * k); add(g, mesh(sphG(0.03), peleE, 0, -0.008, -0.025), 1, 0.7, 1);
    for (let i = 0; i < 3; i++) { add(g, mesh(sphG(0.021 * k), pele, (i - 1) * 0.028 * k, -0.014, 0.128 * k - Math.abs(i - 1) * 0.012), 1, 0.75, 1.15); add(g, mesh(coneG(0.008, 0.02, 4), unha, (i - 1) * 0.03 * k, -0.012, 0.152 * k - Math.abs(i - 1) * 0.012), null, null, null, Math.PI / 2, 0, 0); } };
  const LA = (() => { const hp = joint(hips, -0.065, -0.02, 0); osso(hp, V(0, -0.18, 0), 0.046, trapoE); add(hp, mesh(cylG(0.052, 0.056, 0.04, 8), trapo, 0, -0.13, 0));
    const kn = joint(hp, 0, -0.18, 0); kn.add(mesh(sphG(0.042), peleE, 0, 0, 0.006)); osso(kn, V(0, -0.18, 0), 0.033, pele);
    const ft = joint(kn, 0, -0.18, 0); pe(ft, 1, 0.12); return { hp, kn, ft }; })();
  const LB = (() => { const hp = joint(hips, 0.065, -0.02, 0); osso(hp, V(0.03, -0.135, 0.005), 0.044, trapoE);
    const kn = joint(hp, 0.03, -0.135, 0.005); kn.add(mesh(sphG(0.045), peleE, 0, 0, 0.004));
    for (let i = 0; i < 3; i++) { const t = mesh(torG(0.043 - i * 0.004, 0.011), trapoC, 0, 0.012 - i * 0.02, 0.002); t.rotation.set(Math.PI / 2 + (i - 1) * 0.18, 0, 0); kn.add(t); }   /* joelho enfaixado */
    osso(kn, V(-0.045, -0.125, 0.012), 0.03, pele);
    const ft = joint(kn, -0.045, -0.125, 0.012); pe(ft, 0.82, -0.75); return { hp, kn, ft }; })();
  /* a trouxa com o que ele furtou: abraçada ao peito, ou erguida na mão para provocar */
  const trouxa = () => { const g = new THREE.Group(); add(g, mesh(sphG(0.085), saco, 0, 0, 0), 1.05, 1.1, 0.95); add(g, mesh(sphG(0.05), sacoE, 0.03, -0.03, 0.05), 1.2, 1, 0.8); const n = mesh(coneG(0.04, 0.07, 7), saco, 0, 0.115, 0); n.rotation.x = Math.PI; g.add(n); const c = mesh(torG(0.03, 0.009), corda, 0, 0.082, 0); c.rotation.x = Math.PI / 2; g.add(c);
    g.add(mesh(sphG(0.02), ouro, 0.02, 0.118, 0.012)); add(g, mesh(cylG(0.02, 0.02, 0.006, 10), ouro, -0.022, 0.112, 0.018), null, null, null, 0.9, 0, 0.4); g.visible = false; return g; };
  const tp = trouxa(); tp.position.set(0, -0.02, 0.15); chest.add(tp);
  const tm = trouxa(); tm.position.set(0, -0.11, 0.02); tm.rotation.x = Math.PI; B.hand.add(tm);
  return { root, pv, hips, spine, chest, neckJ, head, jaw, ears, h1, h2, h3, A, B, LA, LB, tp, tm, trasgo: 1 };
}
/* as poses. f: quadro do andar (0–7, -1 parado); atk: quadro da pose (0–11); ak: nome da pose */
function tgPose(R, f, atk, ak) {
  const { pv, hips, spine, chest, neckJ, head, jaw, ears, h1, h2, h3, A, B, LA, LB } = R, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, mx = Math.max, mn = Math.min;
  for (const j of [pv, hips, spine, chest, neckJ, head, jaw, h1, h2, h3, A.sh, A.el, A.hand, A.dedos, B.sh, B.el, B.hand, B.dedos, LA.hp, LA.kn, LA.ft, LB.hp, LB.kn, LB.ft]) j.rotation.set(0, 0, 0);
  pv.position.set(0, 0, 0); R.tp.visible = false; R.tm.visible = false; R.lift = 0;
  ears[0].rotation.set(0, 0.35, 1.08); ears[1].rotation.set(0, -0.35, -1.08);
  const perna = (L, coxa, joelho, pe) => { L.hp.rotation.x = -coxa; L.kn.rotation.x = joelho; L.ft.rotation.x = coxa - joelho + (pe || 0); };
  const braco = (K, frente, abre, cotovelo, s) => { K.sh.rotation.set(-frente, 0, s * abre, 'XZY'); K.el.rotation.x = -cotovelo; };
  const gorro = (lado, tras, bal) => { h1.rotation.set(-0.22 - tras * 0.5, 0, -0.18 * lado); h2.rotation.set(-tras * 0.6, 0, -0.75 * lado + (bal || 0)); h3.rotation.set(-tras * 0.3, 0, -0.95 * lado + (bal || 0) * 1.5); };
  const orelha = (v, w) => { ears[0].rotation.set(0, 0.35 + v, 1.08 + (w || 0)); ears[1].rotation.set(0, -0.35 - v, -1.08 - (w || 0)); };
  const garra = (K, v) => { K.dedos.rotation.x = -v; };
  const t12 = mx(0, atk) / 12 * TAU;
  /* base: parado, espreitando. Peso na perna boa, a curta só encosta; corcunda; cabeça de lado */
  const base = () => { hips.rotation.z = -0.13; spine.rotation.set(0.5, 0, 0.1); chest.rotation.x = 0.28; neckJ.rotation.x = -0.62; head.rotation.set(-0.05, 0.3, 0.36);
    perna(LA, 0.62, 1.05); LA.hp.rotation.z = 0.1; perna(LB, 0.3, 0.42); LB.hp.rotation.z = 0.13;
    braco(A, 0.78, 0.1, 0.35, -1); braco(B, 0.9, 0.16, 0.55, 1); garra(A, 0.5); garra(B, 0.7); gorro(1, 0, 0); };
  if (ak === 'tg_esgueira') {   /* agachado, nas pontas dos pés, as mãos encolhidas na frente do peito */
    const anda = f >= 0, ph = anda ? f / 8 * TAU : 0, s = anda ? sin(ph) : 0, c = anda ? cos(ph) : 0;
    hips.rotation.set(0, 0.1 * s, -0.1 - 0.06 * mx(0, s)); spine.rotation.set(0.95, 0, 0.06 - 0.08 * s); chest.rotation.x = 0.3; neckJ.rotation.x = -1.05; head.rotation.set(-0.1, anda ? 0.12 * s : 0.25, 0.12);
    perna(LA, 1.15 + 0.34 * s, 1.75 + 0.4 * mx(0, c), -0.35); perna(LB, 0.95 - 0.28 * s, 1.25 + 0.3 * mx(0, -c), -0.3); LA.hp.rotation.z = 0.12; LB.hp.rotation.z = 0.1;
    braco(A, 1.5 + 0.08 * s, 0.25, 1.75, -1); braco(B, 1.5 - 0.08 * s, 0.25, 1.75, 1); A.hand.rotation.x = 0.9; B.hand.rotation.x = 0.9; garra(A, 0.9); garra(B, 0.9); gorro(1, 0.1, 0.1 * s); orelha(0.2, 0);
  } else if (ak === 'tg_furta') {   /* estica-se todo nas pontas dos pés e mete a mão na mochila, remexendo */
    const t = mx(0, atk) / 11, k = sin(mn(1, t * 2.6) * PI / 2), rem = t > 0.38 ? sin((t - 0.38) * 20) : 0;
    hips.rotation.z = -0.1 * (1 - k); spine.rotation.set(0.9 - 0.82 * k, 0.12 * k, 0.08); chest.rotation.x = 0.28 - 0.28 * k; neckJ.rotation.x = -1.0 + 0.25 * k; head.rotation.set(-0.3 * k, -0.25 * k, 0.2);
    perna(LA, 1.1 - 0.95 * k, 1.7 - 1.5 * k, 0.55 * k); perna(LB, 0.9 - 0.8 * k, 1.2 - 1.05 * k, 0.5 * k);
    braco(A, 1.5 + 1.15 * k + 0.07 * rem, 0.1, 1.7 - 1.35 * k + 0.22 * rem, -1); A.hand.rotation.x = -0.5 * k + 0.3 * rem; garra(A, 0.5 + 0.4 * rem);
    braco(B, 1.4 - 0.5 * k, 0.3 + 0.5 * k, 1.6 - 0.6 * k, 1); garra(B, 0.3); jaw.rotation.x = 0.22 * k; gorro(1, 0.05, 0.05 * rem); orelha(0.1 + 0.25 * k, 0.1 * rem);
  } else if (ak === 'tg_foge') {   /* corre manco, aos pulos, a trouxa abraçada ao peito, olhando para trás */
    const anda = f >= 0, ph = t12, s = anda ? sin(ph) : 0, c = anda ? cos(ph) : 0; R.tp.visible = true;
    hips.rotation.set(0, 0.2 * s, -0.12 - 0.2 * mx(0, s)); spine.rotation.set(anda ? 0.82 : 0.5, -0.1 * s, 0.06 - 0.16 * mx(0, s)); chest.rotation.x = 0.2; neckJ.rotation.x = anda ? -0.85 : -0.6; head.rotation.set(0, anda ? 0.55 + 0.1 * s : -0.45, anda ? 0.15 * s : 0.25);
    if (anda) { perna(LA, 0.55 + 0.95 * s, 0.85 + 0.75 * mx(0, c), 0.25 * mx(0, -s)); perna(LB, 0.3 - 0.55 * s, 0.45 + 0.4 * mx(0, -c)); R.lift = 0.045 * Math.abs(sin(ph + 0.5)) + 0.03 * mx(0, -s); }
    else { perna(LA, 0.62, 1.05); perna(LB, 0.3, 0.42); }
    LA.hp.rotation.z = 0.1; LB.hp.rotation.z = 0.16;
    braco(A, 0.95, -0.5, 2.05, -1); braco(B, 0.85, -0.5, 2.0, 1); garra(A, 1.0); garra(B, 1.0); jaw.rotation.x = anda ? 0.18 : 0.1; gorro(1, anda ? 0.9 : 0, anda ? 0.2 * s : 0); orelha(anda ? 0.55 : 0, anda ? 0.1 * s : 0);
  } else if (ak === 'tg_ri') {   /* provoca: pula de um pé para o outro, a trouxa erguida, a cabeça para trás às gargalhadas */
    const ph = t12, s = sin(ph), s2 = sin(ph * 2); R.tm.visible = true; R.lift = 0.05 * Math.abs(s);
    hips.rotation.set(0, 0.15 * s, -0.1 + 0.24 * s); spine.rotation.set(0.12, 0, 0.05 - 0.2 * s); chest.rotation.x = -0.1; neckJ.rotation.x = -0.55 - 0.12 * Math.abs(s2); head.rotation.set(-0.18, 0, 0.25 * s);
    perna(LA, 0.4 + 0.5 * mx(0, s), 0.6 + 0.9 * mx(0, s)); perna(LB, 0.25 + 0.45 * mx(0, -s), 0.35 + 0.8 * mx(0, -s)); LA.hp.rotation.z = 0.2; LB.hp.rotation.z = 0.05;
    braco(B, 2.75 + 0.12 * s2, 0.3, 0.3 + 0.2 * s2, 1); B.hand.rotation.x = 0.3 * s2; garra(B, 1.0);
    braco(A, 1.35 + 0.1 * s2, 0.2, 0.15, -1); garra(A, 0.1); A.dedos.rotation.z = 0.2;   /* aponta para o herói */
    jaw.rotation.x = 0.5 + 0.22 * s2; gorro(1, -0.1, 0.25 * s); orelha(-0.1, 0.18 * s2);
  } else if (ak === 'tg_tornozelo') {   /* encolhe (0,5 s), mergulha rasteiro (0,25 s) e fica estirado, as mãos fechadas no tornozelo */
    const t = mx(0, atk) / 11 * 1650;
    if (t < 500) { const k = sin(mn(1, t / 380) * PI / 2);
      hips.rotation.z = -0.1; spine.rotation.set(0.5 + 0.6 * k, 0, 0.08); chest.rotation.x = 0.28 + 0.1 * k; neckJ.rotation.x = -0.62 - 0.6 * k; head.rotation.set(0, 0.3 * (1 - k), 0.36 * (1 - k));
      perna(LA, 0.62 + 0.75 * k, 1.05 + 1.0 * k, -0.3 * k); perna(LB, 0.3 + 0.75 * k, 0.42 + 0.95 * k, -0.3 * k); LA.hp.rotation.z = 0.1; LB.hp.rotation.z = 0.13;
      braco(A, 0.78 - 1.5 * k, 0.25 * k, 0.35 + 0.6 * k, -1); braco(B, 0.9 - 1.6 * k, 0.25 * k, 0.55 + 0.4 * k, 1); garra(A, 0.3); garra(B, 0.3); gorro(1, -0.2 * k, 0); orelha(0.5 * k, 0); jaw.rotation.x = 0.1 * k; }
    else { const v = mn(1, (t - 500) / 250), ch = mn(1, mx(0, (t - 750) / 200)), ar = sin(v * PI) * (1 - ch);
      pv.rotation.x = 1.0 + 0.48 * v; R.lift = 0.1 * ar; hips.rotation.z = 0; spine.rotation.set(0.08, 0, 0.05 * sin(t / 90) * ch); chest.rotation.x = -0.1; neckJ.rotation.x = -0.95; head.rotation.set(-0.25, 0, 0.1);
      perna(LA, -0.25 + 0.15 * ch, 0.15 + 0.5 * ch * Math.abs(sin(t / 140)), 0.9); perna(LB, -0.1, 0.3 + 0.5 * ch * Math.abs(cos(t / 140)), 0.9); LA.hp.rotation.z = 0.16; LB.hp.rotation.z = -0.1;
      braco(A, 2.95, -0.1 - 0.16 * ch, 0.1 + 0.25 * ch, -1); braco(B, 2.95, -0.1 - 0.16 * ch, 0.1 + 0.25 * ch, 1); garra(A, 0.2 + 1.1 * ch); garra(B, 0.2 + 1.1 * ch); jaw.rotation.x = 0.45 - 0.25 * ch; gorro(1, 0.7 * (1 - ch) + 0.15, 0); orelha(0.6, 0); }
  } else if (ak === 'tg_morde') {   /* encolhe (0,35 s), salta e fica pendurado na mão, os dentes cravados */
    const t = mx(0, atk) / 11 * 700;
    if (t < 350) { const k = sin(mn(1, t / 260) * PI / 2);
      hips.rotation.z = -0.1; spine.rotation.set(0.5 + 0.5 * k, 0, 0.08); chest.rotation.x = 0.28; neckJ.rotation.x = -0.62 - 0.5 * k; head.rotation.set(0, 0.3 * (1 - k), 0.36 * (1 - k));
      perna(LA, 0.62 + 0.7 * k, 1.05 + 0.95 * k, -0.3 * k); perna(LB, 0.3 + 0.7 * k, 0.42 + 0.9 * k, -0.3 * k); LA.hp.rotation.z = 0.1; LB.hp.rotation.z = 0.13;
      braco(A, 0.78 - 0.5 * k, 0.4 * k, 0.35 + 1.0 * k, -1); braco(B, 0.9 - 0.6 * k, 0.4 * k, 0.55 + 0.9 * k, 1); garra(A, 0.2); garra(B, 0.2); jaw.rotation.x = 0.35 * k; gorro(1, -0.15 * k, 0); orelha(0.5 * k, 0); }
    else { const v = mn(1, (t - 350) / 150), sac = sin(t / 38);
      R.lift = 0.42 * sin(v * PI / 2); pv.rotation.x = -0.12 * v; hips.rotation.z = 0.12 * sac; spine.rotation.set(0.05, 0.1 * sac, 0); chest.rotation.x = -0.1; neckJ.rotation.x = -0.5; head.rotation.set(0.1, 0.22 * sac, 0.3 * sac);
      perna(LA, 0.5 + 0.35 * sac, 1.1 - 0.3 * sac, 0.5); perna(LB, 0.4 - 0.35 * sac, 0.8 + 0.3 * sac, 0.5); LA.hp.rotation.z = 0.2; LB.hp.rotation.z = 0.2;
      braco(A, 2.05, -0.25, 0.95, -1); braco(B, 2.05, -0.25, 0.95, 1); garra(A, 1.2); garra(B, 1.2); jaw.rotation.x = v < 0.6 ? 0.75 : 0.22; gorro(1, 0.3, 0.3 * sac); orelha(0.55, 0.1 * sac); }
  } else if (ak === 'tg_conta') {   /* de cócoras, o dedo apontando os grãos um a um, a outra mão contando nos dedos */
    const q = mx(0, atk), i = q % 4, lado = (Math.floor(q / 4) % 3) - 1, bate = i === 1 ? 1 : i === 2 ? 0.4 : 0;
    hips.rotation.z = -0.06; spine.rotation.set(1.02, 0.12 * lado, 0.04); chest.rotation.x = 0.3; neckJ.rotation.x = -0.3; head.rotation.set(0.28 + 0.06 * bate, -0.22 * lado, 0.12);
    perna(LA, 1.75, 2.45, -0.25); perna(LB, 1.6, 2.1, -0.2); LA.hp.rotation.z = 0.42; LB.hp.rotation.z = -0.3;
    braco(A, 1.5 + 0.14 * bate, 0.05 - 0.3 * lado, 1.25 - 0.3 * bate, -1); A.hand.rotation.x = 0.35; A.dedos.rotation.x = -0.1;
    braco(B, 1.3, -0.3, 2.2, 1); B.hand.rotation.x = -0.4; garra(B, 0.35 + 0.3 * ((q >> 1) % 2)); jaw.rotation.x = q % 2 ? 0.2 : 0.05; gorro(1, -0.35, 0.04 * lado); orelha(0.05, 0.05 * bate);
  } else if (ak === 'getup') {   /* levantando depois de derrubado */
    const k = mn(1, mx(0, atk) / 11); base(); pv.rotation.x = 1.45 * (1 - k); spine.rotation.x = 0.1 + 0.4 * k; braco(A, 2.6 - 1.8 * k, 0.2, 0.4, -1); braco(B, 2.6 - 1.7 * k, 0.2, 0.5, 1); perna(LA, 0.62 * k, 1.05 * k, 0.8 * (1 - k)); perna(LB, 0.3 * k, 0.42 * k, 0.8 * (1 - k));
  } else if (f >= 0) {   /* o andar manco: a perna boa dá o passo largo, a curta arrasta dura e o corpo todo cai para o lado dela */
    const ph = f / 8 * TAU, s = sin(ph), c = cos(ph), cai = mx(0, s);   /* s > 0: a perna boa no ar, o peso na curta */
    hips.rotation.set(0, 0.16 * s, -0.08 - 0.22 * cai); spine.rotation.set(0.52 + 0.08 * cai, -0.1 * s, 0.04 - 0.2 * cai); chest.rotation.x = 0.28; neckJ.rotation.x = -0.66; head.rotation.set(0, 0.12, 0.1 + 0.26 * cai);
    perna(LA, 0.5 + 0.6 * s, 0.8 + 0.7 * mx(0, c)); LA.hp.rotation.z = 0.1; perna(LB, 0.22 - 0.3 * s, 0.3 + 0.16 * mx(0, -c)); LB.hp.rotation.z = 0.12 + 0.12 * cai;
    braco(A, 0.8 - 0.4 * s, 0.1, 0.35 + 0.15 * mx(0, -s), -1); braco(B, 0.9 + 0.5 * s, 0.14 + 0.34 * cai, 0.5 + 0.2 * mx(0, s), 1); garra(A, 0.5); garra(B, 0.6);
    gorro(1, 0.05, 0.16 * s); orelha(0, 0.06 * s);
  } else base();
}
/* a foto: gira, apoia o ponto mais baixo no chão (mais o pulo da pose) e fotografa */
function tgFoto(R, dir) {
  const { renderer, scene, cam, W, H } = R3, a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a));
  R.root.rotation.set(0, yaw, 0); R.root.position.set(0, 0, 0); R.root.quaternion.setFromEuler(R.root.rotation); R.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(R.root, true); R.root.position.y = -bb.min.y + 0.012 + (R.lift || 0);
  scene.add(R.root); R.root.updateMatrixWorld(true); renderer.render(scene, cam); scene.remove(R.root);
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  R.pv.rotation.set(0, 0, 0); R.pv.position.set(0, 0, 0);   /* o ragdoll usa o mesmo esqueleto e não mexe nesta junta */
  return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true };
}
function tgSprite(f, atk, dir, ak) {
  /* cada pose só guarda os quadros que usa */
  if (ak === 'tg_esgueira') atk = 0; else if (ak === 'tg_foge') { if (f < 0) atk = 0; f = f < 0 ? -1 : 0; } else if (ak && /^tg_|^getup$/.test(ak)) f = -1; else { ak = null; atk = -1; }
  if (atk < 0 && ak) atk = 0;
  return cache3('m3|trasgo|' + f + '|' + atk + '|' + dir + '|' + (ak || ''), () => {
    let R = _rigs.get('crt:trasgo'); if (!R || !R.trasgo) { R = tgRig(); _rigs.set('crt:trasgo', R); }
    tgPose(R, f, atk, ak); return tgFoto(R, dir);
  }, 'm|trasgo' + dir);
}
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof monSprite3D === 'function') Nae.gancho('monSprite3D', 'trasgo.modelo', function (next, type, f, atk, dir, hurt, ak, lost) {
    if (type !== 'trasgo') return next(type, f, atk, dir, hurt, ak, lost);
    return tgSprite(f, atk, dir, ak); }, 46190);
  /* cai em ragdoll, como gente (o esqueleto tem as mesmas juntas) */
  if (typeof startFall === 'function') Nae.gancho('startFall', 'trasgo.queda', function (next, o) {
    if (o && o.type === 'trasgo' && !o.hero && !o.mode) { try { const R = _rigs.get('crt:trasgo'); if (R && R.trasgo) { tgPose(R, -1, -1, null); R.pv.rotation.set(0, 0, 0); R.tp.visible = false; R.tm.visible = false; } } catch (e) { } o = Object.assign({}, o, { mode: 'rag' }); }
    return next(o); }, 46189);
  /* no escuro da noite os olhos amarelos se veem de longe: um brilho pequeno na altura da cabeça */
  if (typeof drawMonsterEntity === 'function') Nae.gancho('drawMonsterEntity', 'trasgo.olhos', function (next, ctx, e, sx, sy, now) {
    if (e && e.type === 'trasgo' && G.lights && e.visible && !e.dieAt && !FALLS['m' + e.id] && e.hp > 0) G.lights.push({ x: sx, y: sy - (e.gf === 7 || e.gf === 1 ? 14 : e.gf === 5 ? 6 : 24), r: 7, c: '255,205,60', a: 0.6 });
    return next(ctx, e, sx, sy, now); }, 46194);
  G.tgChao = {};
  if (typeof progEvent === 'function') Nae.gancho('progEvent', 'trasgo.progEvent', function (next, m, now) {
    if (m.t === 'tgchao') { if (!(m.ms > 0)) delete G.tgChao[m.id]; else { const c = G.tgChao[m.id]; if (c) c.ate = now + m.ms; else G.tgChao[m.id] = { id: m.id, k: m.k, x: m.x, y: m.y, w: m.w, t0: now, ate: now + m.ms, fx: m.fx, fy: m.fy, voo: m.fx != null ? (m.k === 'a' ? 520 : 380) : 0, seed: (m.x * 131 + m.y * 71) % 1 + 0.137 }; } return true; }
    return next(m, now); }, 46193);
  /* no chão, por baixo de todos: os grãos derramados e a arma caída */
  const tgArmaDes = (ctx, x, y, w, rot, k) => { const W0 = (typeof WEAPONS !== 'undefined' && WEAPONS[w]) || {}, base = W0.base || w, pau = /staff|cajado|bastao/.test(w + base), longa = /halberd|spear|pique|lanca/.test(w + base) || W0.two, L = (pau || longa ? 12 : 8) * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
    if (pau) { ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1.8 * k; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 1.1 * k; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.fillStyle = '#7ad0ff'; ctx.beginPath(); ctx.arc(L, 0, 1.4 * k, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#1c1c20'; ctx.lineWidth = 1.9 * k; ctx.beginPath(); ctx.moveTo(-L * 0.25, 0); ctx.lineTo(L, 0); ctx.stroke(); ctx.strokeStyle = '#d4dae2'; ctx.lineWidth = 1.1 * k; ctx.beginPath(); ctx.moveTo(-L * 0.25, 0); ctx.lineTo(L, 0); ctx.stroke();
      ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.moveTo(-L * (longa ? 1 : 0.62), 0); ctx.lineTo(-L * 0.25, 0); ctx.stroke(); ctx.strokeStyle = '#b08a3a'; ctx.lineWidth = 1.1 * k; ctx.beginPath(); ctx.moveTo(-L * 0.25, -1.7 * k); ctx.lineTo(-L * 0.25, 1.7 * k); ctx.stroke(); }
    ctx.restore(); };
  if (typeof drawHerdade === 'function') Nae.gancho('drawHerdade', 'trasgo.chao', function (next, ctx, P, now) { const r = next(ctx, P, now);
    try { for (const id in G.tgChao) { const c = G.tgChao[id]; if (now > c.ate) { delete G.tgChao[id]; continue; } if (now - c.t0 < c.voo || (c.k !== 'g' && c.k !== 'a')) continue; const [x, y] = P(c.x, c.y, 0), some = Math.min(1, (c.ate - now) / 1200);
        if (c.k === 'g') { let s = c.seed * 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; ctx.save(); ctx.globalAlpha = some;
          for (let i = 0; i < 80; i++) { const a = rnd() * 6.283, r = Math.pow(rnd(), 0.7) * 13, gx = x + Math.cos(a) * r, gy = y + Math.sin(a) * r * 0.5, rot = rnd() * 3.14; ctx.fillStyle = 'rgba(50,34,8,0.5)'; ctx.beginPath(); ctx.ellipse(gx + 0.25, gy + 0.35, 1.0, 0.6, rot, 0, 7); ctx.fill(); ctx.fillStyle = ['#f0d070', '#e2b84c', '#f8e49a', '#d8a83c'][i % 4]; ctx.beginPath(); ctx.ellipse(gx, gy, 0.9, 0.5, rot, 0, 7); ctx.fill(); }
          ctx.restore(); }
        else { ctx.save(); ctx.globalAlpha = some; ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + 0.8, 7, 2.2, 0, 0, 7); ctx.fill(); tgArmaDes(ctx, x, y, c.w, -0.35 + c.seed * 0.9, 1); ctx.restore(); } } } catch (e) { }
    return r; }, 46191);
  /* no ar: a arma girando da mão até o chão; os grãos caindo da mão */
  if (typeof drawParticles === 'function') Nae.gancho('drawParticles', 'trasgo.voo', function (next, ctx, ox, oy, now, dt) { const r = next(ctx, ox, oy, now, dt);
    try { for (const id in G.tgChao) { const c = G.tgChao[id]; if (!c.voo || now - c.t0 >= c.voo || (c.k !== 'g' && c.k !== 'a')) continue; const k = (now - c.t0) / c.voo, a = iso(c.fx, c.fy), b = iso(c.x, c.y), x = a.sx + (b.sx - a.sx) * k + ox, y0 = a.sy + (b.sy - a.sy) * k + oy;
        if (c.k === 'a') { const y = y0 - 26 * (1 - k) - 22 * Math.sin(Math.PI * k); tgArmaDes(ctx, x, y, c.w, k * 15, 1.1); }
        else { let s = c.seed * 233280; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 20; i++) { const gx = x + (rnd() - 0.5) * 22 * k, gy = y0 - 18 * (1 - k) * (0.6 + rnd() * 0.6) + (rnd() - 0.5) * 6 * k; ctx.fillStyle = ['#f0d070', '#e2b84c', '#f8e49a'][i % 3]; ctx.beginPath(); ctx.ellipse(gx, gy, 0.9, 0.55, rnd() * 3, 0, 7); ctx.fill(); } } } } catch (e) { }
    return r; }, 46192);
}
