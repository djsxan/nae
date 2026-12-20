// ============================================================
//  ARCOS E FLECHAS (v1.365.0, etapa 2 do equipamento histórico, entrega 1: a Base). Resumo do dono de 18/12.
//    · Toda flecha acaba. A aljava leva até 60. Comum, ponta larga (sangra ×1,5) e perfurante (fura 30% da armadura).
//    · O Arqueiro (novo ou antigo) recebe 60 flechas comuns uma vez. A Mestra Ilsa, da Guilda, dá 20 por dia do jogo a quem tem
//      menos de 20. O treino no alvo de palha usa as flechas da casa.
//    · Flecha que erra fica 60 s no chão: o Arqueiro a recolhe ao passar por cima.
//    · Flechas se compram em feixes de 20. O feixe se abre sozinho quando cabe na aljava; senão fica guardado na mochila.
//    · O arco é um item: cada povo pode ter o seu (ARCOS). O de hoje é o Arco longo inglês, que vem com a vocação.
// ============================================================
const FLECHA = { max: 60, dia: 20, min: 20, chaoMs: 60000, perto: 0.9,
  tipos: { flecha: { n: 'comum' }, flecha_larga: { n: 'ponta larga', sangra: 1.5 }, flecha_perf: { n: 'perfurante', fura: 0.3 } },
  feixe: { feixe_comum: 'flecha', feixe_larga: 'flecha_larga', feixe_perf: 'flecha_perf' }, porFeixe: 20,
  gasta: { double: 2, pierce: 1, rain: 5 },   /* habilidades: quantas flechas cada uma usa */
  faz: { flecha: { need: { log: 1, ore: 1 }, prof: 'artesao', nv: 1, com: 'gd_archer' }, flecha_larga: { need: { log: 1, ore: 2 }, prof: 'ferreiro', nv: 2, com: 'smith' }, flecha_perf: { need: { log: 1, ore: 3 }, prof: 'ferreiro', nv: 2, com: 'smith' } } };
/* alcance em casas, tempo de puxar em ms, dano ×. Os arcos dos povos entram com cada entrega (item wp_… com arco: 'id') */
const ARCOS = { longo: { n: 'Arco longo inglês', alc: BOW.maxRange, puxa: BOW.draw, dano: 1 } };
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  flecha: { name: 'Flecha', price: 0, icon: '➵', color: '#c8a468', kg: 0.03, desc: 'Flecha comum, de haste de freixo e ponta de aço. Cada tiro de arco gasta uma. A aljava leva até 60 flechas.' },
  flecha_larga: { name: 'Flecha de ponta larga', price: 0, icon: '➳', color: '#b8bcc4', kg: 0.04, desc: 'Ponta larga de caça: a ferida sangra ×1,5. Clique para usar esta flecha no arco.' },
  flecha_perf: { name: 'Flecha perfurante', price: 0, icon: '➸', color: '#8a9099', kg: 0.04, desc: 'Ponta fina e comprida: fura 30% da armadura. Clique para usar esta flecha no arco.' },
  feixe_comum: { name: 'Feixe de 20 flechas', price: 20, icon: '🏹', color: '#c8a468', kg: 0.6, desc: 'Vinte flechas comuns amarradas. Com lugar na aljava do Arqueiro, o feixe se abre sozinho.' },
  feixe_larga: { name: 'Feixe de 20 flechas de ponta larga', price: 40, icon: '🏹', color: '#b8bcc4', kg: 0.8, desc: 'Vinte flechas de ponta larga, que sangram ×1,5. Com lugar na aljava do Arqueiro, o feixe se abre sozinho.' },
  feixe_perf: { name: 'Feixe de 20 flechas perfurantes', price: 60, icon: '🏹', color: '#8a9099', kg: 0.8, desc: 'Vinte flechas perfurantes, que furam 30% da armadura. Com lugar na aljava do Arqueiro, o feixe se abre sozinho.' } });
const FL_TIPOS = Object.keys(FLECHA.tipos), flArq = p => !!(p && p.cls === 'archer' && p.voc !== 0), flTotal = p => FL_TIPOS.reduce((s, k) => s + (((p && p.inv) || {})[k] || 0), 0);
/* a flecha escolhida, se ainda tem; senão a primeira que tem */
const flUsa = p => { const inv = (p && p.inv) || {}, e = p && p.feats && p.feats.flt; return inv[e] > 0 && FLECHA.tipos[e] ? e : FL_TIPOS.find(k => inv[k] > 0) || null; };
const arcoItem = p => { const k = flArq(p) && p.feats && p.feats.arco, L = k && (p.inv || {})[k] > 0 && typeof LOOT !== 'undefined' && LOOT[k]; return L && ARCOS[L.arco] ? k : null; };   /* o arco comprado que está na mão; null = o da vocação */
const arcoDe = p => { const k = arcoItem(p); return k ? ARCOS[LOOT[k].arco] : ARCOS.longo; }, arcoQ = p => { const k = arcoItem(p); return k ? LOOT[k].q || 0 : 0; };
/* roda fn com os números do arco de p (o resto do jogo lê BOW) */
const comArco = (p, fn) => { const A = arcoDe(p), r0 = BOW.maxRange, d0 = BOW.draw; BOW.maxRange = A.alc + ((FLECHA.tipos[flUsa(p)] || {}).alc || 0);   /* v1.376: a pyeonjeon voa mais longe */ BOW.draw = A.puxa * (typeof arcoPuxaK === 'function' ? arcoPuxaK(p) : 1); try { return fn(); } finally { BOW.maxRange = r0; BOW.draw = d0; } };

/* ---------- anfitrião ---------- */
function flSomaTira(p, n) { for (const k of [flUsa(p)].concat(FL_TIPOS)) { while (n > 0 && k && p.inv[k] > 0) { p.inv[k]--; n--; } if (k && p.inv[k] <= 0) delete p.inv[k]; } }
function flMigra(p) { if (!flArq(p) || (p.voc == null && !(p.lvl > 1))) return false; const F = p.feats = p.feats || {}; if (F.flx) return false; F.flx = 1; p.inv = p.inv || {}; const n = Math.max(0, FLECHA.max - flTotal(p)); if (n) p.inv.flecha = (p.inv.flecha || 0) + n;
  tell(p, '🏹 A aljava agora tem conta: você recebeu ' + n + ' flechas. Cada tiro gasta uma; as que erram podem ser recolhidas do chão. A Mestra Ilsa, no Pavilhão dos Arqueiros, vende mais.'); sendStat(p); return true; }
function flSem(p) { const now = now_(); p.drawT = null; if (p.autoAtk) { p.autoAtk = 0; Net.toOne(p.id, { t: 'autoatk', on: 0 }); } Net.toOne(p.id, { t: 'bowrelax' }); if (now > (p._flSem || 0)) { p._flSem = now + 5000; tell(p, 'Sem flechas. A Mestra Ilsa, no Pavilhão dos Arqueiros, vende feixes e dá 20 por dia a quem está sem.'); } }
/* feixes: abrem enquanto couberem na aljava */
function flAbre(p) { if (!flArq(p) || !p.inv) return false; let abriu = false; for (const f in FLECHA.feixe) while (p.inv[f] > 0 && flTotal(p) + FLECHA.porFeixe <= FLECHA.max) { const k = FLECHA.feixe[f]; p.inv[f]--; if (!p.inv[f]) delete p.inv[f]; p.inv[k] = (p.inv[k] || 0) + FLECHA.porFeixe; abriu = true; } if (abriu) flCinto(p); return abriu; }
/* com mais de um tipo de flecha, os tipos vão para os espaços livres do cinto: Alt + 1 a 4 troca a flecha do arco */
function flCinto(p) { const E = p.eq, T = FL_TIPOS.filter(k => p.inv[k] > 0); if (!E || !Array.isArray(E.cinto) || T.length < 2) return; let n = 0; for (const k of T) if (!E.cinto.includes(k) && E.cinto.length < IVE.cinto) { E.cinto.push(k); n++; } if (n && typeof ivManda === 'function') ivManda(p); }
if (typeof Nae !== 'undefined' && typeof ivCinto === 'function') Nae.gancho('ivCinto', 'arcos.cinto', function (next, k) { return !!FLECHA.tipos[k] || next(k); }, 43750);
function flFaz(p, k, diz) { const R = FLECHA.faz[k]; if (!R) return; const f = Object.keys(FLECHA.feixe).find(q => FLECHA.feixe[q] === k), lv = profLv((p.prof || {})[R.prof]);
  if (lv < R.nv) { diz('Para isso você precisa de ' + PROFS[R.prof] + ' nível ' + R.nv + '. Você está no ' + lv + '.'); return; }
  const falta = Object.entries(R.need).filter(([q, n]) => !((p.inv || {})[q] >= n)).map(([q, n]) => (n - ((p.inv || {})[q] || 0)) + ' ' + LOOT[q].name.toLowerCase()); if (falta.length) { diz('Falta: ' + falta.join(' e ') + '.'); return; }
  for (const q in R.need) { p.inv[q] -= R.need[q]; if (!p.inv[q]) delete p.inv[q]; }
  if (!p.inv[f] && Object.keys(p.inv).length >= invCapOf(p)) { for (const q in R.need) p.inv[q] = (p.inv[q] || 0) + R.need[q]; diz('Sua mochila está cheia.'); return; }
  p.inv[f] = (p.inv[f] || 0) + 1; profGain(p, R.prof, 10 + R.nv * 3); flAbre(p); sendStat(p); diz('Prontas: 20 flechas' + (k === 'flecha' ? '' : k === 'flecha_larga' ? ' de ponta larga' : k === 'flecha_perf' ? ' perfurantes' : ' ' + FLECHA.tipos[k].n) + '.'); }
/* arco feito com a Mestra Ilsa: a qualidade sai pelo nível de Artesão, com as mesmas chances da bigorna */
function arcoFaz(p, id, diz) { const A = ARCOS[id], R = A && A.faz; if (!R) return; const lv = profLv((p.prof || {}).artesao); if (lv < R.nv) { diz('Para o ' + A.n.toLowerCase() + ' você precisa de Artesão nível ' + R.nv + '. Você está no ' + lv + '.'); return; }
  const falta = Object.entries(R.need).filter(([q, n]) => !((p.inv || {})[q] >= n)).map(([q, n]) => (n - ((p.inv || {})[q] || 0)) + ' ' + LOOT[q].name.toLowerCase()); if (falta.length) { diz('Falta: ' + falta.join(' e ') + '.'); return; }
  const ch = forjaQ(lv), r = Math.random() * 100, q = r < ch[3] ? 3 : r < ch[3] + ch[2] ? 2 : r < ch[3] + ch[2] + ch[1] ? 1 : 0, k = 'arco_' + id + (q ? '_q' + q : ''); if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { diz('Sua mochila está cheia.'); return; }
  for (const g in R.need) { p.inv[g] -= R.need[g]; if (!p.inv[g]) delete p.inv[g]; } p.inv[k] = (p.inv[k] || 0) + 1; profGain(p, 'artesao', 10 + R.nv * 6); sendStat(p); diz('Aqui está: ' + LOOT[k].name + (q >= 2 ? '. Uma peça de respeito!' : '.')); }
/* as versões bom, fino e obra-prima de cada arco */
function arcoQualItens() { for (const id in ARCOS) { const b = LOOT['arco_' + id]; if (!b) continue; for (let q = 1; q <= 3; q++) LOOT['arco_' + id + '_q' + q] = Object.assign({}, b, { name: b.name + ' ' + ['', 'bom', 'fino', 'obra-prima'][q], price: Math.round(b.price * WPN_Q[q].price), q, desc: b.desc.replace(/ Clique para pôr na mão ou guardar\./, '') + ' Qualidade ' + WPN_Q[q].n + ': +' + Math.round(WPN_Q[q].dmg * 100) + '% de dano. Só sai das mãos de um artesão. Clique para pôr na mão ou guardar.' }); } }
if (typeof Nae !== 'undefined' && Nae.depois) Nae.depois(() => { arcoQualItens(); if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.gd_archer) for (const id in ARCOS) { const R = ARCOS[id].faz; if (R) NPC_DIALOG.gd_archer.opts.splice(-1, 0, ['🔨 Fazer um ' + ARCOS[id].n.toLowerCase() + ' — ' + Object.entries(R.need).map(([g, n]) => n + ' ' + LOOT[g].name.toLowerCase()).join(' e ') + ' (Artesão ' + R.nv + ')', { a: 'arfaz', k: id }]); } });
/* a flecha que erra fica no chão; some em 60 s */
function flCai(A) { if (!A.ft || A.hitou || !inBounds(Math.round(A.x), Math.round(A.y)) || now_() - A.t0 > 5000) return; const v = Math.hypot(A.vx, A.vy) || 1, L = S.flChao = S.flChao || []; L.push({ id: A.id, k: A.ft, x: A.x - A.vx / v * 0.4, y: A.y - A.vy / v * 0.4, fl: A.fl || 0, fb: A.fb ?? -1, ate: now_() + FLECHA.chaoMs }); if (L.length > 300) L.shift(); }
function flRecolhe(now) { const L = S.flChao; if (!L || !L.length || now - (S.flChaoT || 0) < 250) return; S.flChaoT = now; S.flChao = L.filter(f => f.ate > now); if (!S.flChao.length) return;
  for (const p of Object.values(S.players)) { if (!flArq(p) || p.downed || p.dev) continue; const ids = []; let cabe = FLECHA.max - flTotal(p); if (cabe <= 0) continue;
    for (const f of S.flChao) { if (cabe <= 0) break; if (f.pego || f.fl !== (p.fl || 0) || (f.fl && f.fb !== p.fb) || dist(p.x, p.y, f.x, f.y) > FLECHA.perto) continue; f.pego = 1; cabe--; ids.push(f.id); p.inv[f.k] = (p.inv[f.k] || 0) + 1; }
    if (ids.length) { S.flChao = S.flChao.filter(f => !f.pego); near(p.x, p.y, { t: 'flpega', ids, de: p.id }, VIEW_RADIUS + 10); sendStat(p); } } }

if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof hostOnClient === 'function') {
  Nae.gancho('bowDraw', 'arcos.puxa', function (next, p, on) { if (on && flArq(p)) { flMigra(p); if (!flUsa(p)) { flSem(p); return; } } return next(p, on); }, 43750);
  Nae.gancho('bowLoose', 'arcos.solta', function (next, p, m) { if (!flArq(p)) return next(p, m); flMigra(p); const k = flUsa(p); if (!k) { flSem(p); return; }
    const id0 = _arrowId, r = comArco(p, () => next(p, m)); const A = _arrowId > id0 && (S.arrows || []).find(q => q.id === id0); if (A) { A.ft = k; A.arcoK = arcoDe(p).dano * (FLECHA.tipos[k].dano || 1) * (1 + WPN_Q[arcoQ(p)].dmg); p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; sendStat(p); } return r; }, 43750);
  Nae.gancho('bowTick', 'arcos.segura', function (next, p, ...r) { return comArco(p, () => next(p, ...r)); }, 43750);
  Nae.gancho('useSkill', 'arcos.habilidade', function (next, p, i, msg) { const sk = flArq(p) && (SKILLS.archer || [])[i], n = sk && FLECHA.gasta[sk.id]; if (!n) return next(p, i, msg); flMigra(p); if (flTotal(p) < n) { if (!flTotal(p)) flSem(p); else if (now_() > (p._flSem || 0)) { p._flSem = now_() + 3000; tell(p, sk.name + ' usa ' + n + ' flechas, e você tem ' + flTotal(p) + '.'); } return; }
    const c0 = p.cds[i] || 0, r = next(p, i, msg); if ((p.cds[i] || 0) > c0) { flSomaTira(p, n); sendStat(p); } return r; }, 43750);
  Nae.gancho('basicAttack', 'arcos.ataque', function (next, p, m, now) { if (!flArq(p)) return next(p, m, now); flMigra(p); if (!flTotal(p)) { flSem(p); p.nextAtk = now + 1000; return; } const r = next(p, m, now); flSomaTira(p, 1); sendStat(p); return r; }, 43750);
  Nae.gancho('arrowHit', 'arcos.acerto', function (next, A, p, q, k, ...r) { if (!A.ft) return next(A, p, q, k, ...r); A.hitou = 1; const T = FLECHA.tipos[A.ft], ap = q && q._armPen, n0 = k === 'm' && q ? q.arrows || 0 : 0; if (T.fura && q) q._armPen = T.fura; A._k = A.arcoK || 1; S._flA = A;
    try { return next(A, p, q, k, ...r); } finally { S._flA = null; if (T.fura && q) q._armPen = ap || 0;
      if (T.sangra && q) { if (k === 'm') { if ((q.arrows || 0) > n0 && (q._flL = (q._flL || 0) + 1) % 2 === 0) q.arrows++; } else if (k === 'p' && S.players[q.id] && q.bleed && r[0] !== 'head' && q.bleed[r[0]] > 0) { q.bleed[r[0]] = Math.max(q.bleed[r[0]], 0.6 * T.sangra); sendStat(q); } } } }, 43750);
  Nae.gancho('roll', 'arcos.dano', function (next, p, mult, ...r) { const A = S._flA; return next(p, A && p && A.by === p.id && A._k !== 1 ? mult * A._k : mult, ...r); }, 43750);
  if (typeof cvFlecha === 'function') Nae.gancho('cvFlecha', 'arcos.acerto', function (next, A, ...r) { A.hitou = 1; return next(A, ...r); }, 43750);
  Nae.gancho('arrowTick', 'arcos.chao', function (next, now, dt) { const antes = (S.arrows || []).filter(A => A.ft), r = next(now, dt); if (antes.length) { const vivas = new Set(S.arrows || []); for (const A of antes) if (!vivas.has(A)) flCai(A); } flRecolhe(now); return r; }, 43750);
  Nae.gancho('useItem', 'arcos.escolhe', function (next, p, k) { if (LOOT[k] && LOOT[k].arco) { if (!flArq(p)) { tell(p, 'Só o Arqueiro usa arco.'); return; } if (p.inv[k] > 0) { const F = p.feats = p.feats || {}; F.arco = F.arco === k ? null : k; p.drawT = null; tell(p, F.arco ? 'Na mão: ' + LOOT[k].name + '.' : 'Você voltou ao ' + ARCOS.longo.n + '.'); sendStat(p); } return; } if (FLECHA.tipos[k]) { if (!flArq(p)) { tell(p, 'Só o Arqueiro usa flechas.'); return; } if (p.inv[k] > 0) { (p.feats = p.feats || {}).flt = k; sendStat(p); tell(p, 'Flecha no arco: ' + LOOT[k].name.toLowerCase() + '.'); } return; }
    if (FLECHA.feixe[k]) { tell(p, !flArq(p) ? 'Só o Arqueiro abre o feixe.' : flAbre(p) ? 'Feixe aberto: ' + flTotal(p) + ' flechas na aljava.' : 'A aljava leva até 60 flechas, e você tem ' + flTotal(p) + '. O feixe se abre quando couber.'); sendStat(p); return; } return next(p, k); }, 43750);
  /* o arco na mão vai na ficha pública: todos veem qual é e a cor da qualidade */
  if (typeof pinfo === 'function') Nae.gancho('pinfo', 'arcos.ficha', function (next, p) { const o = next(p); try { const k = arcoItem(p); o.arc = k ? LOOT[k].arco : ''; o.arq = arcoQ(p); } catch (e) { } return o; }, 43751);
  Nae.gancho('sendStat', 'arcos.ficha', function (next, p, ...r) { const x = next(p, ...r); try { if (p && S.players[p.id] === p && flArq(p)) { const v = arcoItem(p) || ''; if (p._fichaA !== v) { const antes = p._fichaA; p._fichaA = v; if (antes != null || v) Net.toAll({ t: 'pinfo', p: pinfo(p) }); } } } catch (e) { } return x; }, 43751);
  /* as flechas vão na aljava: não ocupam lugar na mochila do Arqueiro */
  if (typeof ivOcupa === 'function') Nae.gancho('ivOcupa', 'arcos.aljava', function (next, p) { return next(p) + (flArq(p) ? FL_TIPOS.filter(k => ((p.inv) || {})[k] > 0 && !(p.eq && p.eq.cinto || []).includes(k)).length : 0); }, 43750);
  Nae.gancho('hostOnClient', 'arcos.feixes', function (next, from, m) { const r = next(from, m), p = S.players[from]; if (p && m && p.inv) { if (m.t === 'hello') { const F = m.feats || {}; p.feats = p.feats || {}; if (F.flx) p.feats.flx = 1; if (FLECHA.tipos[F.flt]) p.feats.flt = F.flt; if (isFinite(F.fld)) p.feats.fld = +F.fld; if (typeof F.arco === 'string' && LOOT[F.arco] && LOOT[F.arco].arco) p.feats.arco = F.arco; setTimeout(() => { try { const q = S.players[from]; if (q) flMigra(q); } catch (e) { } }, 1600); } else if (Object.keys(FLECHA.feixe).some(f => p.inv[f])) { if (flAbre(p)) sendStat(p); } } return r; }, 43750);
  if (typeof npcAction === 'function') Nae.gancho('npcAction', 'arcos.guilda', function (next, p, m) { if (!m || (m.a !== 'fldia' && m.a !== 'flfaz' && m.a !== 'arfaz')) { const r = next(p, m); if (m && m.a === 'gdjoin') flMigra(p); return r; }
    const n = S.npcs && S.npcs[m.n]; if (!n || n.dead || n.downed || dist(p.x, p.y, n.x, n.y) > 3.6) { tell(p, 'Chegue mais perto para conversar.'); return; } const diz = text => Net.toOne(p.id, { t: 'npc', n: m.n, text });
    if (m.a === 'flfaz') { const R = FLECHA.faz[m.k]; if (R && (n.kind === R.com || n.id === R.com)) flFaz(p, m.k, diz); return; }
    if (n.id !== 'gd_archer') return; if (m.a === 'arfaz') { arcoFaz(p, String(m.k || ''), diz); return; } if (!flArq(p)) { diz('As flechas da casa são para os arqueiros da Guilda.'); return; } flMigra(p); const d = calDia().cd, t = flTotal(p), F = p.feats; if (t >= FLECHA.min) { diz('Você ainda tem ' + t + ' flechas. A ajuda da casa é para quem tem menos de ' + FLECHA.min + '.'); return; }
    if (F.fld === d) { diz('Já dei as suas de hoje. Volte amanhã, ou leve um feixe por 20 de ouro.'); return; } F.fld = d; p.inv.flecha = (p.inv.flecha || 0) + FLECHA.dia; sendStat(p); diz('Tome 20 flechas da casa. Recolha as que errar: flecha não dá em árvore. Quer dizer, dá, mas demora.'); }, 43750);
}
/* quantas armas de arremesso se leva: vale na compra e ao pegar do chão (antes era só texto). Quem já tem mais não perde nada */
const ARR_LEVA = { wp_pilo: 3, wp_dardo: 5 };
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof tradeMsg === 'function') Nae.gancho('tradeMsg', 'arcos.leva', function (next, p, m) { const L = m && m.a === 'buy' && ARR_LEVA[m.k]; if (L) { const cabe = L - (p.inv[m.k] || 0); if (cabe <= 0) { tell(p, 'Você já leva ' + L + ': é o máximo de ' + LOOT[m.k].name.toLowerCase() + 's.'); return; } m = Object.assign({}, m, { n: Math.min(cabe, m.n | 0 || 1) }); } return next(p, m); }, 43750);
  if (typeof l33Pega === 'function') Nae.gancho('l33Pega', 'arcos.leva', function (next, p, P) { const ks = P && P.inv ? Object.keys(P.inv) : [], k = ks.length === 1 && ARR_LEVA[ks[0]] ? ks[0] : null; if (k && (p.inv[k] || 0) >= ARR_LEVA[k]) { tell(p, 'Você já leva ' + ARR_LEVA[k] + ': é o máximo de ' + LOOT[k].name.toLowerCase() + 's.'); return; } return next(p, P); }, 43750);
}
/* lojas */
if (typeof TRADE !== 'undefined') { TRADE.gd_archer = TRADE.gd_archer || { sell: {}, buys: [] }; TRADE.gd_archer.sell.feixe_comum = 30; if (TRADE.smith) Object.assign(TRADE.smith.sell, { feixe_larga: 10, feixe_perf: 10 }); }
if (typeof TRADE_KINDS !== 'undefined' && TRADE_KINDS.add) TRADE_KINDS.add('gd_archer');

/* desenho: o arco da ficha entra no código da aparência (~a + nome) */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined') {
  if (typeof heroPoseFor === 'function') Nae.gancho('heroPoseFor', 'arcos.mao', function (next, e, now) { const P = next(e, now); try { if (e && !e.isNpc && e.cls === 'archer' && e.arc && !P.uni) { P.arc = e.arc; if (!P.wpn && e.arq) P.wq = e.arq; } } catch (er) { } return P; }, 43752);
  if (typeof heroSprite3D === 'function') Nae.gancho('heroSprite3D', 'arcos.mao', function (next, cls, skin, color, P) { if (P && P.arc && !P.uni) skin = String(skin) + '~a' + P.arc; return next(cls, skin, color, P); }, 43752);
  if (typeof heroLook === 'function') Nae.gancho('heroLook', 'arcos.mao', function (next, cls, skinId, accentHex) { const L = next(cls, skinId, accentHex); const t = /~a([a-z]+)(~|$)/.exec(String(skinId || '')); if (t && ARCOS[t[1]] && /bow$/.test(String(L.weapon || ''))) L.weapon = t[1]; return L; }, 43752);
  if (typeof invqEstado === 'function') Nae.gancho('invqEstado', 'arcos.tela', function (next, me) { const E = next(me); try { const k = me && me.cls === 'archer' && /Arco/.test((E.principal || {}).t || '') && arcoItem(me); if (k) E.principal.t = '🏹 ' + LOOT[k].name + (me.shea ? ' (guardado)' : ' (na mão)'); } catch (e) { } return E; }, 43752);
}

/* ---------- cliente ---------- */
if (typeof G !== 'undefined' && typeof document !== 'undefined' && typeof Nae !== 'undefined') {
  if (typeof NPC_DIALOG !== 'undefined') { const op = k => ['🔨 Fazer 20 ' + (k === 'flecha' ? 'flechas comuns' : k === 'flecha_larga' ? 'flechas de ponta larga' : 'flechas perfurantes') + ' — 1 tora e ' + FLECHA.faz[k].need.ore + ' minério' + (FLECHA.faz[k].need.ore > 1 ? 's' : '') + ' (' + (FLECHA.faz[k].prof === 'artesao' ? 'Artesão' : 'Ferreiro') + ' ' + FLECHA.faz[k].nv + ')', { a: 'flfaz', k }];
    if (NPC_DIALOG.gd_archer) NPC_DIALOG.gd_archer.opts.splice(1, 0, ['➵ Pegar as 20 flechas do dia', { a: 'fldia' }], op('flecha')); if (NPC_DIALOG.smith) NPC_DIALOG.smith.opts.splice(-1, 0, op('flecha_larga'), op('flecha_perf')); }
  const eu = () => flArq(G.me) && !(typeof tiroNaMao === 'function' && tiroNaMao(G.me)) && !(typeof arrNaMao === 'function' && arrNaMao(G.me));
  const quemArco = () => Object.assign({}, G.me, { eq: (typeof ivEu === 'function' && ivEu()) || G.eq || {} });
  Nae.gancho('bowPress', 'arcos.cliente', function (next) { if (eu() && G.me.feats && G.me.feats.flx && !flTotal(G.me)) { if (performance.now() > (G._flAviso || 0)) { G._flAviso = performance.now() + 3000; showToast('Sem flechas: a Mestra Ilsa, no Pavilhão dos Arqueiros, vende e dá 20 por dia.'); } return; } return next(); }, 43750);
  for (const f of ['bowRelease', 'bowPow', 'bowSway', 'bowPose', 'arrowAim', 'arrowPath']) if (typeof globalThis[f] === 'function') Nae.gancho(f, 'arcos.cliente', function (next, ...a) { return f === 'bowPose' && a[0] !== G.me ? next(...a) : comArco(quemArco(), () => next(...a)); }, 43750);
  Nae.gancho('bowEvent', 'arcos.recolhe', function (next, m, now) { if (m.t !== 'flpega') return next(m, now); const s = new Set(m.ids); G.gArrows = G.gArrows.filter(a => !s.has(a.id)); if (m.de === (G.me && G.me.id)) showToast('➵ ' + (m.ids.length > 1 ? m.ids.length + ' flechas recolhidas' : 'Flecha recolhida')); return true; }, 43750);
  if (typeof barAcoes === 'function') Nae.gancho('barAcoes', 'arcos.barra', function (next, b) { const L = next(b); if (b !== 1 || !eu() || G.me.shea) return L; const i = L.findIndex(a => a.n === 'Atirar'); if (i < 0) return L; const k = flUsa(G.me), n = flTotal(G.me); L[i].d += ' Flecha: ' + (k ? FLECHA.tipos[k].n + '. Restam ' + (G.me.inv[k] || 0) + (n > G.me.inv[k] ? ' desta e ' + n + ' no total' : '') : 'nenhuma') + '. Para trocar de flecha, use o cinto (Alt + 1 a 4) ou clique nela no inventário.'; return L; }, 43750);
  if (typeof barMotivo === 'function') Nae.gancho('barMotivo', 'arcos.motivo', function (next, a, b) { if (a && a.n === 'Atirar' && b === 1 && eu() && G.me.feats && G.me.feats.flx && !flTotal(G.me)) return 'Sem flechas: a Mestra Ilsa, no Pavilhão dos Arqueiros, vende e dá 20 por dia.'; return next(a, b); }, 43750);
  if (typeof BAR2 !== 'undefined' && BAR2.curto) BAR2.curto.unshift([/^Sem flechas/, 'sem flechas']);
  /* quantas restam, no canto do botão */
  if (typeof barEstado === 'function') Nae.gancho('barEstado', 'arcos.conta', function (next) { const r = next(); const x = document.querySelector('#barra .bar-x[data-n="Atirar"]'); if (x) { let u = x.querySelector('.fl-n'); const n = eu() ? flTotal(G.me) : null; if (n == null) { if (u) u.remove(); } else { if (!u) { u = document.createElement('u'); u.className = 'fl-n'; x.appendChild(u); } if (u.textContent !== String(n)) u.textContent = n; u.classList.toggle('pouca', n <= 10); const k = flUsa(G.me), sm = x.querySelector('small'); if (sm && sm.textContent === 'Atirar' && k && k !== 'flecha') sm.textContent = k === 'flecha_larga' ? 'Ponta larga' : FLECHA.tipos[k].curto || 'Perfurante'; } } return r; }, 43750);
  const st = document.createElement('style'); st.textContent = '.bar-x{position:relative}.bar-x .fl-n{position:absolute;left:calc(50% + 11px);top:-4px;min-width:17px;padding:0 3px;border-radius:8px;background:#16110ce0;color:#f0e2bc;font:700 11px/16px system-ui,sans-serif;text-align:center;text-decoration:none;pointer-events:none;z-index:2}.bar-x .fl-n.pouca{color:#ff9a7a}'; document.head.appendChild(st);
}
