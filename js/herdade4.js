// ============================================================
//  HERDADE DA BAÍA, ETAPA 4 (03/12): força e máquinas básicas. Um riacho desce da nascente no canto noroeste da cerca
//  até o mar. Fontes de força: roda d'água no riacho (10), moinho de vento (4 a 12, conforme o vento), roda de tração
//  com um burro (6; o burro come 2 por dia). A força passa por eixos de madeira: tudo que encosta num eixo, numa fonte
//  ou numa máquina ligada faz parte da mesma rede. Máquinas (cadernos de planta do tio): debulhadora (trigo → grão e
//  palha; 3), mó (grão → farinha; 4), forno (farinha → pão, batata → assada; a lenha) e serra d'água (tora → 2 tábuas; 5).
//  Logística: esteira de roletes (leva um item por casa), divisor (reparte para frente, esquerda e direita), baú de
//  entrada (põe na esteira) e baú de saída (recolhe). Teto de 12 máquinas (fontes contam), 60 esteiras, 40 eixos.
//  Os itens andam na esteira à vista de quem está perto; longe, a conta continua igual. Tudo salvo em S.estate.hd.mq.
// ============================================================
const HD4 = { itemAlt: 11, riacho: { y: 622, x0: 622 }, tick: 500, passo: 1000, maxMaq: 20, maxEst: 100, maxEixo: 40, maxBau: 10, maxDiv: 10, buf: 10, lenhaPor: 4,
  pecas: {
    roda: { n: "Roda d'água", fonte: 10, need: { log: 8, ore: 4 }, maq: 1, mod: 'hdm_roda', agua: 1 },
    moinho: { n: 'Moinho de vento', fonte: 'vento', need: { log: 10, flaxraw: 2 }, maq: 1, mod: 'hdm_moinho' },
    tracao: { n: 'Roda de tração', fonte: 6, need: { log: 8 }, maq: 1, mod: 'hdm_tracao', burro: 1 },
    debulha: { n: 'Debulhadora', forca: 3, need: { log: 6, ore: 2 }, maq: 1, mod: 'hdm_debulha', rec: { wheat: { grao: 1, palha: 1 } }, ms: 6000 },
    mo: { n: 'Mó', forca: 4, need: { log: 4, ore: 8 }, maq: 1, mod: 'hdm_mo', rec: { grao: { farinha: 1 } }, ms: 7000 },
    forno: { n: 'Forno', lenha: 1, need: { ore: 10, log: 4 }, maq: 1, mod: 'hdm_forno', rec: { farinha: { bread: 1 }, batata: { batata_assada: 1 } }, ms: 8000 },
    serra: { n: "Serra d'água", forca: 5, need: { log: 6, ore: 4 }, maq: 1, mod: 'hdm_serra', rec: { log: { tabua: 2 } }, ms: 7000 },
    esteira: { n: 'Esteira', need: { log: 2 }, mod: 'hdm_esteira', max: 'maxEst' },
    eixo: { n: 'Eixo', need: { log: 1 }, mod: 'hdm_eixo', max: 'maxEixo' },
    divisor: { n: 'Divisor', need: { log: 3 }, mod: 'hdm_divisor', max: 'maxDiv' },
    entrada: { n: 'Baú de entrada', need: { log: 4 }, mod: 'hdm_entrada', max: 'maxBau' },
    saida: { n: 'Baú de saída', need: { log: 4 }, mod: 'hdm_saida', max: 'maxBau' } },
  burro: { preco: 50, come: 2 } };
const HD4_DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];   /* 0 leste, 1 sul, 2 oeste, 3 norte */
const HD4_ITEM = { wheat: 0, grao: 1, farinha: 2, bread: 3, tabua: 4, log: 5, palha: 6, batata: 7, batata_assada: 3 };

/* ---- terreno: o riacho (igual para todos) ---- */
function hd4Riacho() { if (typeof WORLD === 'undefined' || !WORLD.ground || typeof hdOk !== 'function' || !hdOk()) return; const R = HD4.riacho, y = R.y, c = hdCosta(y);
  for (let x = R.x0; x < c; x++) { const i = y * MAP_W + x; if (WORLD.bld[i] >= 0) continue; WORLD.ground[i] = T.SHALLOW; WORLD.obj[i] = O.NONE; }
  for (const [x, yy, o] of [[R.x0 - 1, y, O.ROCK], [R.x0 - 1, y + 1, O.FERN], [R.x0, y + 1, O.BOULDER]]) { const i = yy * MAP_W + x; if (WORLD.bld[i] < 0) WORLD.obj[i] = o; } }
hd4Riacho();
const hd4NoRiacho = i => Math.floor(i / MAP_W) === HD4.riacho.y && (i % MAP_W) >= HD4.riacho.x0 && WORLD.ground[i] === T.SHALLOW;

/* ---- itens ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  grao: { name: 'Grão de Trigo', price: 2, icon: '🌾', color: '#d8b450', kg: 0.3, desc: 'Trigo debulhado. Na mó vira farinha; também alimenta os animais.' },
  farinha: { name: 'Farinha', price: 4, icon: '🥡', color: '#f4f0e6', kg: 0.5, desc: 'Da mó. No forno vira pão; a padaria compra.' },
  tabua: { name: 'Tábua', price: 3, icon: '🪵', color: '#c8a070', kg: 1, desc: 'Madeira serrada. Para obras e máquinas novas; a carpintaria compra.' } });
if (typeof TRADE !== 'undefined') { if (TRADE.st_bakery && Array.isArray(TRADE.st_bakery.buys)) TRADE.st_bakery.buys.push('farinha', 'grao'); }
if (typeof HD3A !== 'undefined') { HD3A.comida.push('grao'); HD3A.esp.burro = { n: 'Burro', max: 1, preco: HD4.burro.preco, abrigo: 'curral', prod: {}, cada: 0, mod: 'hdburrov', cores: 1, come: 2 }; }
if (typeof HD_TEXTOS !== 'undefined') HD_TEXTOS.hd_plantas = '<p><i>Folhas dobradas, cheias de setas e rodas.</i></p><p>Roda d\'água no riacho; moinho onde venta; um burro na roda quando faltar o resto. Eixos levam a força: o que encosta, gira. Debulhadora, mó, forno e serra. Esteiras levam o trigo de uma máquina à outra; um baú põe, outro recolhe.</p>';

/* ================= SERVIDOR ================= */
function hd4Rec() { const H = hdRec(); if (!H) return null; if (!H.mq) H.mq = { p: [], seq: 0 }; return H.mq; }
const hd4Pos = i => [i % MAP_W, Math.floor(i / MAP_W)];
const hd4Em = (Q, i) => Q.p.find(q => q.i === i);
const hd4Recs = D => D.rc || Object.entries(D.rec || {}).map(([k, o]) => ({ need: { [k]: 1 }, out: o }));
const hd4Gira = t => !!(HD4.pecas[t] && (HD4.pecas[t].fonte || HD4.pecas[t].rec || HD4.pecas[t].rc || HD4.pecas[t].esp));
const hd4Usa = D => [...new Set(hd4Recs(D).flatMap(r => Object.keys(r.need)))];
function hd4Vento() { const t = gameNow() / (ESTATE_DAY_MS / 6); const a = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 0.37 + 2) * 0.5; return Math.round(8 + a * 4); }   /* 4 a 12 */
function hd4Burro(H) { return H.anim.find(a => a.k === 'burro' && !(a.fome > 0)); }
/* v1.250: a rede fica presa à peça como propriedade NÃO enumerável. Antes ela era comum, e como a rede lista as peças, o mundo salvo tinha uma referência circular: com qualquer máquina ligada a uma fonte, estateSave falhava e nada mais era gravado (desde a v1.228). A rede é recalculada a cada ciclo, não precisa ir para o arquivo. */
function hd4PoeRede(a, R) { Object.defineProperty(a, 'rede', { value: R, writable: true, configurable: true, enumerable: false }); }
/* v1.276 eixo-mestre: a Casa das Máquinas tem um eixo no teto. Tudo o que está montado dentro dela já está ligado a ele, e a
   força chega por qualquer eixo ou fonte encostado, por fora, numa parede da casa da Herdade (qualquer ala de pé). */
function hd4Mestre(Q, liga) { const M = new Set(); if (typeof hdMaqBi !== 'function' || typeof BUILDINGS === 'undefined' || !BUILDINGS.some((b, bi) => hdMaqBi(bi))) return M;
  const casa = bi => { const b = bi >= 0 ? BUILDINGS[bi] : null; return !!b && !b.lot && (!!b.hdAla || !!b.hd); };
  for (const q of Q.p) { if (!liga(q)) continue; const bi = WORLD.bld[q.i]; if (hdMaqBi(bi)) { M.add(q.i); continue; } if (bi >= 0) continue; const D = HD4.pecas[q.t]; if (D.fonte) { M.add(q.i); continue; }   /* v1.278: qualquer fonte de força da Herdade gira o eixo-mestre, sem precisar encostar na parede */ if (q.t !== 'eixo') continue; const [x, y] = hd4Pos(q.i); if (HD4_DIR.some(([dx, dy]) => casa(WORLD.bld[(y + dy) * MAP_W + x + dx]))) M.add(q.i); }
  return M; }
/* redes: componentes ligados de fontes, eixos e máquinas */
function hd4Redes() { const Q = hd4Rec(), H = hdRec(), by = {}, redes = []; for (const q of Q.p) { if (Object.prototype.propertyIsEnumerable.call(q, 'rede')) delete q.rede; by[q.i] = q; } const seen = new Set(), liga = q => { const D = HD4.pecas[q.t]; return D.fonte || D.forca || q.t === 'eixo' || D.lenha; }, MS = hd4Mestre(Q, liga);
  for (const q of Q.p) { if (seen.has(q.i) || !liga(q)) continue; const R = { pecas: [], forca: 0, gasto: 0 }, fila = [q]; seen.add(q.i);
    while (fila.length) { const a = fila.pop(); R.pecas.push(a); const [x, y] = hd4Pos(a.i); for (const [dx, dy] of HD4_DIR) { const b = by[(y + dy) * MAP_W + x + dx]; if (b && !seen.has(b.i) && liga(b) && (a.t === 'eixo' || b.t === 'eixo' || HD4.pecas[a.t].fonte || HD4.pecas[b.t].fonte)) { seen.add(b.i); fila.push(b); } }
      if (MS.has(a.i)) { R.mestre = 1; for (const j of MS) if (!seen.has(j)) { seen.add(j); fila.push(by[j]); } } }
    for (const a of R.pecas) { const D = HD4.pecas[a.t]; if (D.fonte === 'vento') R.forca += hd4Vento(); else if (D.burro) R.forca += hd4Burro(H) ? D.fonte : 0; else if (D.agua) R.forca += hd4NoRiacho(a.i) ? D.fonte : 0; else if (D.fonte) R.forca += D.fonte;
      if (D.forca && a.ativa) R.gasto += D.forca; }
    R.k = R.gasto ? Math.min(1, R.forca / R.gasto) : (R.forca > 0 ? 1 : 0); for (const a of R.pecas) hd4PoeRede(a, R); redes.push(R); }
  return redes; }
/* lista 34: receita com dois ingredientes (peixe e sal): o que entra em todas fica com 4 lugares e o resto com 6, senão um enchia a máquina e o outro nunca entrava */
function hd4Comum(D) { if (D._com === undefined) { const R = hd4Recs(D); D._com = R.some(r => Object.keys(r.need).length > 1) ? Object.keys(R[0].need).find(k => R.every(r => r.need[k])) || null : null; } return D._com; }
function hd4Aceita(q, k) { const D = HD4.pecas[q.t]; if (D.rec || D.rc) { if (!hd4Usa(D).includes(k)) return D.lenha && (k === 'firewood' || k === 'log') ? true : false; const I = q.in || {}, tot = Object.values(I).reduce((s, n) => s + n, 0), c = hd4Comum(D); return c ? (k === c ? (I[c] || 0) < 4 : tot - (I[c] || 0) < HD4.buf - 4) : tot < HD4.buf; } if (q.t === 'saida') return true; if (D.lenha && k === 'firewood') return true; return false; }
function hd4Poe(q, k) { if (q.t === 'saida') { q.bau = q.bau || {}; q.bau[k] = (q.bau[k] || 0) + 1; return; } if (HD4.pecas[q.t].lenha && (k === 'firewood' || k === 'log')) { q.lenha = (q.lenha || 0) + HD4.lenhaPor * (k === 'log' && typeof LENHA !== 'undefined' ? LENHA.porTora : 1); return; }   /* 13/12: a tora queima direto e vale por 2 lenhas (js/lenha.js) */ q.in = q.in || {}; q.in[k] = (q.in[k] || 0) + 1; }
/* o passo: máquinas trabalham, esteiras andam, baús põem e recolhem */
function hd4Passo(dt) { const Q = hd4Rec(); if (!Q || !Q.p.length) return; const by = {}; for (const q of Q.p) by[q.i] = q; hd4Redes();
  const frente = (q, d) => { const [x, y] = hd4Pos(q.i), [dx, dy] = HD4_DIR[(d == null ? q.d : d) & 3]; return by[(y + dy) * MAP_W + x + dx]; };
  const entrega = (de, k, d) => { const b = frente(de, d); if (!b) return false; if (b.t === 'esteira' || b.t === 'divisor') { if (b.it) return false; b.it = k; b.t0 = 0; return true; } if (hd4Aceita(b, k)) { hd4Poe(b, k); return true; } return false; };
  /* máquinas */
  for (const q of Q.p) { const D = HD4.pecas[q.t]; if (D.esp) try { D.esp(q, dt, { entrega, frente, by }); } catch (e) { } if (!D.rec && !D.rc) continue; q.out = q.out || {}; const RC = hd4Recs(D); const temOut = Object.values(q.out).reduce((s, n) => s + n, 0);
    for (const k in q.out) if (q.out[k] > 0 && entrega(q, k)) { q.out[k]--; if (!q.out[k]) delete q.out[k]; break; }
    if (q.sub && (frente(q) || {}).t === 'saida') for (const k in q.sub) if (q.sub[k] > 0 && entrega(q, k)) { q.sub[k]--; if (!q.sub[k]) delete q.sub[k]; break; }   /* lista 34: com o baú de saída colado, a palha e o queijo também saem */
    const rc = RC.find(r => Object.entries(r.need).every(([kk, n]) => ((q.in || {})[kk] || 0) >= n)), k = rc; const pode = D.lenha ? (q.lenha || 0) > 0 : (q.rede && q.rede.forca > 0);
    const temSub = Object.values(q.sub || {}).reduce((s, n) => s + n, 0); q.ativa = !!k && temOut < HD4.buf && temSub < HD4.buf * 2; if (!q.ativa || !pode) { q.on = 0; continue; } q.on = 1;
    q.pr = (q.pr || 0) + dt * (D.lenha ? 1 : q.rede.k) / D.ms; if (q.pr >= 1) { q.pr = 0; for (const [kk, n] of Object.entries(rc.need)) { q.in[kk] -= n; if (!q.in[kk]) delete q.in[kk]; } if (D.lenha) q.lenha--; Object.entries(rc.out).forEach(([o, n], j) => { const B = j ? (q.sub = q.sub || {}) : q.out; B[o] = (B[o] || 0) + n; }); q.feitos = (q.feitos || 0) + 1; } }
  /* fontes: giram quando têm força */
  const trabalha = Q.p.some(m => { const Dm = HD4.pecas[m.t]; return !Dm.fonte && m.on && (Dm.rec || Dm.rc || Dm.esp); });   /* lista 31: a fonte só gira quando alguma máquina está trabalhando */
  for (const q of Q.p) { const D = HD4.pecas[q.t]; if (D.fonte) q.on = q.rede && q.rede.forca > 0 && trabalha ? 1 : 0; }
  /* esteiras e divisores: de trás para a frente, um passo por segundo */
  for (const q of Q.p) { if (!(q.t === 'esteira' || q.t === 'divisor') || !q.it) continue; q.t0 = (q.t0 || 0) + dt / HD4.passo; if (q.t0 < 1) continue;
    if (q.t === 'divisor') { const ord = [q.d, (q.d + 3) & 3, (q.d + 1) & 3]; q.vez = ((q.vez || 0) + 1) % 3; let foi = false; for (let k = 0; k < 3 && !foi; k++) { const d = ord[(q.vez + k) % 3]; if (entrega(q, q.it, d)) foi = true; } if (foi) { q.it = null; q.t0 = 0; } else q.t0 = 1; continue; }
    if (entrega(q, q.it)) { q.it = null; q.t0 = 0; } else q.t0 = 1; }
  /* baús de entrada: um item por segundo na esteira da frente */
  for (const q of Q.p) { if (q.t !== 'entrada') continue; q.t0 = (q.t0 || 0) + dt / HD4.passo; if (q.t0 < 1) continue; q.t0 = 0; const ks = Object.keys(q.bau || {}).filter(kk => q.bau[kk] > 0), v0 = ks.indexOf(q.uk) + 1; for (let j = 0; j < ks.length; j++) { const k = ks[(v0 + j) % ks.length]; if (!entrega(q, k)) continue; q.uk = k; q.bau[k]--; if (!q.bau[k]) delete q.bau[k]; break; } } }   /* lista 34: com mais de um tipo no baú, alterna e pula o que a frente não aceita agora */
function hd4Envia() { const Q = hd4Rec(); if (!Q || !Q.p.length) return; const L = [], E = [];
  for (const q of Q.p) { const [x, y] = hd4Pos(q.i); if ((q.t === 'esteira' || q.t === 'divisor') && q.it) { const [dx, dy] = HD4_DIR[q.d & 3], t = Math.min(1, q.t0 || 0) - 0.5; L.push([Math.round((x + dx * t) * 20), Math.round((y + dy * t) * 20), typeof l31Idx === 'function' ? l31Idx(q.it) : HD4_ITEM[q.it] ?? 7, q.d & 3, (q.t0 || 0) < 1 ? 1 : 0, q.i, Math.round(Math.min(1, q.t0 || 0) * 100)]); } }   /* v1.278: no centro da casa (número inteiro), em vigésimos, com o rumo para o cliente alisar o passo */
  for (const p of Object.values(S.players)) if (!(p.fl || 0) && Math.abs(p.x - 628) < 40 && Math.abs(p.y - 636) < 40) Net.toOne(p.id, { t: 'hdbelt', l: L }); }
/* lista 31: baú de entrada e de saída mostram o volume (nível 0–4) e o item que mais tem: principal*10000 + nível*1000 (múltiplos de 40: não mexem no giro, que é (v/10)&3) */
function hd4BauV(q) { if ((q.t !== 'entrada' && q.t !== 'saida') || typeof l31Nivel !== 'function') return 0; const B = q.bau || {}; let n = 0, pk = null, pn = 0; for (const k in B) { n += B[k] || 0; if ((B[k] || 0) > pn) { pn = B[k]; pk = k; } } const nv = l31Nivel(n); return nv ? l31Idx(pk) * 10000 + nv * 1000 : 0; }
/* coloca no mundo o que está salvo (e marca as que giram) */
function hd4Apply() { const Q = hd4Rec(); if (!Q) return; for (const q of Q.p) { const D = HD4.pecas[q.t], v = (q.d & 3) * 10 + (q.on && hd4Gira(q.t) ? 1 : 0) + hd4BauV(q); hdPut(q.i, D.mod, v); } }
let hd4OnAntes = '';
function hd4Tick(now) { const Q = hd4Rec(); if (!Q || !Q.p.length) return; if (S.hd4T && now - S.hd4T < HD4.tick) return; const dt = S.hd4T ? Math.min(2000, now - S.hd4T) : HD4.tick; S.hd4T = now;
  hd4Passo(dt); const on = Q.p.map(q => (q.on ? 1 : 0) + ':' + hd4BauV(q)).join(''); if (on !== hd4OnAntes) { hd4OnAntes = on; hd4Apply(); } hd4Envia(); }
/* ---- construir, girar, desmontar, encher e esvaziar ---- */
function hd4Conta(Q, t) { const D = HD4.pecas[t]; return D.maq ? Q.p.filter(q => HD4.pecas[q.t].maq).length : Q.p.filter(q => HD4.pecas[q.t].max === D.max).length; }
function hd4Msg(p, m, H) { const a = m.a; if (!/^mq/.test(a || '')) return false; const Q = hd4Rec();
  if (H.passo < 5) { tell(p, 'Primeiro termine de reerguer a herdade.'); return true; }
  if (a === 'mqfaz') { const t = String(m.pc || ''), D = HD4.pecas[t], i = m.i | 0, d = (m.d | 0) & 3; if (!D) return true; { const f = typeof hd9TetoFalta === 'function' ? hd9TetoFalta(t, i) : ''; if (f) { tell(p, f); return true; } }   /* v1.250: máquinas só na Casa das Máquinas; fontes de força só ao ar livre */ const lim = D.maq ? HD4.maxMaq : HD4[D.max];
    if (hd4Conta(Q, t) >= lim) { tell(p, D.maq ? 'Já há ' + HD4.maxMaq + ' máquinas (as fontes de força contam).' : 'No máximo ' + lim + ' de ' + D.n.toLowerCase() + '.'); return true; }
    if (D.liv && !(Q.liv && Q.liv[t])) { tell(p, D.n + ': falta a planta (' + D.liv + ').'); return true; }
    const [x, y] = hd4Pos(i); const okAgua = D.areia ? (hdDentro(x, y) && WORLD.ground[i] === T.SAND && WORLD.obj[i] === O.NONE && !hd4Em(Q, i)) : D.agua ? hd4NoRiacho(i) && !hd4Em(Q, i) : (hdObraOk(H, 'mq', i) && !hd4NoRiacho(i));
    if (!okAgua || dist(p.x, p.y, x + 0.5, y + 0.5) > 2.6) { tell(p, D.areia ? "A salina vai na areia da praia, dentro da cerca." : D.agua ? 'A roda d\'água vai no riacho: fique de frente para a água dele.' : 'Fique de frente para um lugar limpo dentro da cerca (fora do riacho).'); return true; }
    if (!hdTem(p, D.need)) { tell(p, D.n + ' precisa de ' + Object.entries(D.need).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + '. Faltam: ' + hdFalta(p, D.need) + '.'); return true; }
    hdObra(p, D.maq ? 4000 : 900, 'chop', () => { if (hd4Em(Q, i) || !hdTem(p, D.need)) return; hdGasta(p, D.need); Q.p.push({ id: ++Q.seq, t, i, d }); sendStat(p); hd4Apply(); hdSalva(); hdInfo(p); }); return true; }
  const alvo = Q.p.find(q => q.i === (m.i | 0)); if (!alvo) { tell(p, 'Não há peça aí: fique de frente para ela.'); return true; } const [ax, ay] = hd4Pos(alvo.i); if (dist(p.x, p.y, ax + 0.5, ay + 0.5) > 2.6) return true; const D = HD4.pecas[alvo.t];
  if (a === 'mqgira') { alvo.d = (alvo.d + 1) & 3; hd4Apply(); hdSalva(); return true; }
  if (a === 'mqtira') { Q.p = Q.p.filter(q => q !== alvo); hdTira(alvo.i); const volta = {}; for (const [k, n] of Object.entries(D.need)) volta[k] = Math.ceil(n / 2); for (const B of [alvo.in, alvo.out, alvo.bau, alvo.sub]) for (const [k, n] of Object.entries(B || {})) volta[k] = (volta[k] || 0) + n; if (alvo.it) volta[alvo.it] = (volta[alvo.it] || 0) + 1;
    hdDar(p, volta); sendStat(p); hdSalva(); hdInfo(p); tell(p, D.n + ' desmontado (volta a metade do material e o que tinha dentro).'); return true; }
  if (a === 'mqusa') {   /* F na peça: baú de entrada recebe o que serve, baú de saída e máquinas entregam o que fizeram, forno recebe lenha */
    if (alvo.t === 'saida' || D.rec || D.rc || D.esp) { const g = {}; for (const B of [alvo.bau, alvo.out, alvo.sub]) for (const [k, n] of Object.entries(B || {})) if (n > 0) g[k] = (g[k] || 0) + n; alvo.bau = {}; alvo.out = {}; alvo.sub = {};
      if (D.rec || D.rc) { let n = 0; const trouxe = (p.inv.firewood || 0) > 0; for (const k of hd4Usa(D).concat(D.lenha ? ['firewood'] : [])) { const q = p.inv[k] || 0; if (!q) continue; for (let j = 0; j < q && (k === 'firewood' || Object.values(alvo.in || {}).reduce((s, x) => s + x, 0) < HD4.buf); j++) { hd4Poe(alvo, k); p.inv[k]--; n++; } if (!p.inv[k]) delete p.inv[k]; } if (D.lenha && !trouxe && typeof LENHA !== 'undefined') { while ((alvo.lenha || 0) < LENHA.fMax && (p.inv.log || 0) > 0) { hd4Poe(alvo, 'log'); p.inv.log--; n++; } if (p.inv.log === 0) delete p.inv.log; } if (n) tell(p, 'Você pôs ' + n + ' na ' + D.n.toLowerCase() + '.'); }
      if (Object.keys(g).length) { hdDar(p, g); tell(p, 'Recolheu: ' + Object.entries(g).map(([k, n]) => n + ' ' + hdNomeK(k).toLowerCase()).join(', ') + '.'); }
      else if (alvo.t === 'saida') tell(p, 'O baú de saída está vazio.');
      else tell(p, D.n + ': ' + (alvo.on ? 'trabalhando' : D.lenha ? ((alvo.lenha || 0) ? 'parado (sem nada para assar)' : 'sem lenha: traga toras (cortando árvore) ou lenha e aperte F') : (alvo.rede && alvo.rede.forca > 0 ? 'parada (nada para fazer)' : (typeof hdMaqBi === 'function' && hdMaqBi(WORLD.bld[alvo.i]) ? 'sem força: monte uma fonte ao ar livre, em qualquer lugar da Herdade (roda d’água no riacho, moinho de vento ou roda de tração com burro)' : 'sem força: ligue a um eixo de uma roda ou moinho'))) + (D.lenha ? ' · lenha para ' + (alvo.lenha || 0) : '') + ' · feitos ' + (alvo.feitos || 0) + '.');
      sendStat(p); hdSalva(); return true; }
    if (alvo.t === 'entrada') { let n = 0; for (const k of Object.keys(HD4_ITEM).concat(['firewood'])) { const q = p.inv[k] || 0; if (!q) continue; alvo.bau = alvo.bau || {}; alvo.bau[k] = (alvo.bau[k] || 0) + q; delete p.inv[k]; n += q; }
      tell(p, n ? 'Você pôs ' + n + ' itens no baú de entrada: eles saem um por segundo na esteira da frente.' : 'Baú de entrada: ' + Object.entries(alvo.bau || {}).map(([k, q]) => q + ' ' + hdNomeK(k).toLowerCase()).join(', ') + ' (traga trigo, grão, farinha, toras ou batatas).'); sendStat(p); hdSalva(); return true; }
    if (D.fonte) { const R = alvo.rede; tell(p, D.n + ': ' + (R ? 'rede com ' + R.forca + ' de força, gasto ' + R.gasto + (R.k < 1 ? ' (falta força: as máquinas andam mais devagar)' : '') : 'sem nada ligado') + (D.fonte === 'vento' ? ' · vento agora ' + hd4Vento() : '') + (D.burro && !hd4Burro(H) ? ' · sem burro (ou o burro está com fome)' : '') + (D.agua && !hd4NoRiacho(alvo.i) ? ' · fora do riacho' : '') + '.'); return true; }
    if ((alvo.t === 'esteira' || alvo.t === 'divisor') && alvo.it) { const k = alvo.it; alvo.it = null; alvo.t0 = 0; hdDar(p, { [k]: 1 }); sendStat(p); hdSalva(); tell(p, 'Você tirou ' + hdNomeK(k).toLowerCase() + ' da ' + D.n.toLowerCase() + '.'); return true; }
    tell(p, D.n + ' vazia.'); return true; }
  return true; }
function hd4Info(H) { const Q = hd4Rec(); hd4Redes(); const cnt = {}; for (const q of Q.p) cnt[q.t] = (cnt[q.t] || 0) + 1;
  return { maq: Q.p.filter(q => HD4.pecas[q.t].maq).length, maxMaq: HD4.maxMaq, vento: hd4Vento(), redes: [...new Set(Q.p.map(q => q.rede).filter(Boolean))].map(R => ({ f: R.forca, g: R.gasto })),
    pecas: Object.entries(HD4.pecas).filter(([k, D]) => !D.liv || (Q.liv && Q.liv[k])).map(([k, D]) => ({ k, n: D.n, tem: cnt[k] || 0, custo: Object.entries(D.need).map(([kk, n]) => n + ' ' + hdNomeK(kk).toLowerCase()).join(', '), info: D.fonte ? 'força ' + (D.fonte === 'vento' ? '4–12' : D.fonte) : D.forca ? 'usa ' + D.forca : D.lenha ? 'a lenha' : '' })),
    feitos: Q.p.filter(q => q.feitos).map(q => HD4.pecas[q.t].n + ' ' + q.feitos).join(' · ') }; }
/* ganchos na herdade */
if (typeof Nae !== 'undefined' && typeof hdLavMsg === 'function') Nae.gancho('hdLavMsg', 'herdade4.maquinas', function (next, p, m, H) { if (m && /^mq/.test(m.a || '')) return hd4Msg(p, m, H); return next(p, m, H); }, 100);
if (typeof Nae !== 'undefined' && typeof hdLavInfo === 'function') Nae.gancho('hdLavInfo', 'herdade4.info', function (next, p) { const r = next(p); try { r.mq = hd4Info(hdRec()); } catch (e) { } return r; }, 100);
if (typeof Nae !== 'undefined' && typeof hdApply === 'function') Nae.gancho('hdApply', 'herdade4.aplica', function (next) { const r = next(); try { if (hdRec() && hdOk()) { const Q = hd4Rec(); hdRec().cant = hdRec().cant.filter(c => { if (hd4NoRiacho(c.i)) { hdTira(c.i); return false; } return true; }); hd4Apply(); } } catch (e) { console.warn('herdade4', e); } return r; }, 100);
if (typeof Nae !== 'undefined' && typeof hdTick === 'function') Nae.gancho('hdTick', 'herdade4.tick', function (next, now) { const r = next(now); try { hd4Tick(now); } catch (e) { console.warn('herdade4', e); } return r; }, 100);
/* o burro come 2 por dia: a segunda porção sai do cocho junto com a do dia */
if (typeof Nae !== 'undefined' && typeof hdAnimDia === 'function') Nae.gancho('hdAnimDia', 'herdade4.burro', function (next, d) { const H = hdRec(), b = H.anim.find(a => a.k === 'burro'); if (b) { let ok = false; for (const k of HD3A.comida) if ((H.racao[k] || 0) > 0) { H.racao[k]--; if (!H.racao[k]) delete H.racao[k]; ok = true; break; } if (!ok) b.fome = (b.fome || 0) + 1; } return next(d); }, 100);

/* ================= CLIENTE ================= */
function hd4Frente() { const me = G.me, a = me.fa || 0, d = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4, [dx, dy] = HD4_DIR[d]; return { i: Math.round(me.y + dy * 0.9) * MAP_W + Math.round(me.x + dx * 0.9), d, ix: Math.round(me.x + dx * 0.9), iy: Math.round(me.y + dy * 0.9) }; }
function hd4PecaPerto() { const me = G.me; let best = -1, bd = 1.5; for (const i in HD_FOTO) { if (!/^hdm_/.test(HD_FOTO[i][0])) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), dd = Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y); if (dd < bd) { bd = dd; best = +i; } } return best; }
if (typeof Nae !== 'undefined' && typeof hdF === 'function') Nae.gancho('hdF', 'herdade4.f', function (next) { const me = G.me; try { if (me && !me.downed && G.hd && G.hd.eu && hdDentro(me.x, me.y)) { const i = hd4PecaPerto(); if (i >= 0) { Net.send({ t: 'hd', a: 'mqusa', i }); return true; } } } catch (e) { } return next(); }, 100);
if (typeof Nae !== 'undefined' && typeof hdPainel === 'function') Nae.gancho('hdPainel', 'herdade4.painel', function (next, m) { next(m); const d = document.getElementById('hdp'); if (!d || !m.lav || !m.lav.mq) return; const Q = m.lav.mq, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const box = document.createElement('div'); box.innerHTML = '<div class="est-cost"><b>Máquinas</b> ' + Q.maq + '/' + Q.maxMaq + ' · vento ' + Q.vento + (Q.redes.length ? ' · redes: ' + Q.redes.map(R => R.f + ' de força, gasto ' + R.g).join('; ') : '') + '</div><div class="gp-note">' + (Q.feitos ? 'Feitos: ' + esc(Q.feitos) + '<br>' : '') + 'A peça vai para a casa à sua frente, virada para onde você olha:<br>' +
    Q.pecas.map(p0 => '<button class="gp-btn sm" data-mq="' + p0.k + '" title="' + esc(p0.custo) + '">' + esc(p0.n) + (p0.tem ? ' (' + p0.tem + ')' : '') + '</button> <small>' + esc(p0.custo) + (p0.info ? ' · ' + esc(p0.info) : '') + '</small>').join('<br>') +
    '<br><button class="gp-btn sm" data-mqa="mqgira">↻ Girar a peça à frente</button> <button class="gp-btn sm" data-mqa="mqtira">Desmontar a peça à frente</button></div>';
  const ref = [...d.querySelectorAll('.est-cost')].find(e => /Baú da casa/.test(e.textContent)); if (ref) d.insertBefore(box, ref); else d.appendChild(box);
  box.querySelectorAll('[data-mq]').forEach(b => b.onclick = () => { const F = hd4Frente(); Net.send({ t: 'hd', a: 'mqfaz', pc: b.dataset.mq, i: F.i, d: F.d }); });
  box.querySelectorAll('[data-mqa]').forEach(b => b.onclick = () => { const F = hd4Frente(), j = hd4PecaPerto(); Net.send({ t: 'hd', a: b.dataset.mqa, i: HD_FOTO[F.i] && /^hdm_/.test(HD_FOTO[F.i][0]) ? F.i : j }); }); }, 100);
/* modelos: peças viradas para 4 lados (v = 10 × lado + quadro; quadro 0 parado, 1 a 4 girando) */
function mHd4Eixo() { const g = grp(), M = HD3.M(); for (const x of [-0.42, 0.42]) { hdBox(g, M.dwood, 0.1, 0.55, 0.1, x, 0.27, 0); hdBox(g, M.dwood, 0.2, 0.06, 0.16, x, 0.55, 0); } hdCyl(g, M.wood, 0.06, 0.06, 1.0, 0, 0.62, 0, 8, 0, Math.PI / 2); for (const x of [-0.25, 0.25]) hdCyl(g, M.iron, 0.075, 0.075, 0.04, x, 0.62, 0, 8, 0, Math.PI / 2); return g; }
function mHd4Divisor() { const g = mHdEsteira(0), M = HD3.M(); for (const z of [-0.3, 0.3]) hdBox(g, M.dwood, 0.06, 0.12, 0.6, -0.1, 0.38, 0); const c = mk(new THREE.ConeGeometry(0.16, 0.22, 3), smat('wood', '#b8903a', { bump: 0.5 })); c.rotation.z = -Math.PI / 2; c.position.set(0.15, 0.45, 0); g.add(c); hdBox(g, smat(null, '#e8c040', { rough: 0.6 }), 0.04, 0.2, 0.04, 0.38, 0.5, 0); return g; }
function mHd4Bau(saida) { const g = mHdBau(); const s = mk(new THREE.ConeGeometry(0.1, 0.18, 3), smat(null, saida ? '#d84a3a' : '#4aa84a', { rough: 0.5 })); s.rotation.z = -Math.PI / 2; s.position.set(0.45, 0.25, 0); g.add(s); return g; }
const HD4_ITEM_COR = ['#d8b450', '#c8a050', '#f4f0e6', '#c8904a', '#c8a070', '#8a6440', '#d8c070', '#b8905a'];
function mHd4Item(v) { const g = grp(), c = smat(v === 2 || v === 1 ? 'cloth' : null, HD4_ITEM_COR[v] || '#a89070', { rough: 0.8 });
  if (v === 1 || v === 2) hdBall(g, c, 0.12, 0, 0.1, 0, 1, 1.25, 1); else if (v === 3) for (let k = 0; k < 2; k++) hdBall(g, c, 0.09, -0.08 + k * 0.16, 0.06, 0, 1.3, 0.7, 0.9); else if (v === 4) for (let k = 0; k < 2; k++) hdBox(g, c, 0.5, 0.04, 0.1, 0, 0.03 + k * 0.045, -0.05 + k * 0.1); else if (v === 5) hdCyl(g, smat('bark', '#7a6248', { bump: 1.2 }), 0.08, 0.08, 0.5, 0, 0.08, 0, 8, 0, Math.PI / 2);
  else for (let k = 0; k < 7; k++) hdBox(g, c, 0.012, 0.28, 0.012, (k - 3) * 0.02, 0.12, (k % 2) * 0.02, 0, 0, (k - 3) * 0.08); return g; }
const hd4Vira = f => v => { v = v | 0; const fr = v % 10, g = f(fr ? fr - 1 : 0, fr > 0); g.rotation.y = -(Math.floor(v / 10) & 3) * Math.PI / 2; return grp(g); };
if (typeof NATURE !== 'undefined' && typeof mHdMoinho === 'function') Object.assign(NATURE, {
  hdm_roda: [hd4Vira((f, on) => mWaterWheel(f * 2)), 1.0], hdm_moinho: [hd4Vira(f => mHdMoinho(f * 2)), 0.85], hdm_tracao: [hd4Vira(f => mHdTracao(f * 3)), 0.8],
  hdm_debulha: [hd4Vira(f => mHdDebulha(f)), 0.85], hdm_mo: [hd4Vira(f => mHdMo(f * 2)), 0.85], hdm_forno: [hd4Vira((f, on) => mHdForno(on ? 1 : 0)), 0.85], hdm_serra: [hd4Vira(f => mHdSerra(f)), 0.85],
  hdm_esteira: [hd4Vira(f => mHdEsteira(f)), 1.0], hdm_eixo: [hd4Vira(() => mHd4Eixo()), 1.0], hdm_divisor: [hd4Vira(() => mHd4Divisor()), 1.0], hdm_entrada: [hd4Vira(() => mHd4Bau(false)), 0.9], hdm_saida: [hd4Vira(() => mHd4Bau(true)), 0.9],
  hditem: [mHd4Item, 1.0], hdburrov: [typeof hdVira === 'function' ? hdVira(() => mHdBurro()) : mHdBurro, 1.0] });
/* as que giram trocam de quadro com o tempo */
if (typeof objSprite === 'function' && typeof O !== 'undefined') { const _osH4 = objSprite; objSprite = function (o, x, y) { if (o === O.HDPROTO && x != null) { const q = HD_FOTO[y * MAP_W + x]; if (q && /^hdm_/.test(q[0]) && q[1] % 10 === 1) return natureSprite(q[0], q[1] - 1 + 1 + Math.floor(performance.now() / 200) % 4);
    if (q && q[0] === 'hdm_esteira' && q[1] % 10 === 0 && G.hdBelt && G.hdBelt.length && performance.now() - (G.hdBeltT || 0) < 3000 && (typeof l31EsteiraTemItem !== 'function' || l31EsteiraTemItem(x, y))) return natureSprite(q[0], q[1] + 1 + Math.floor(performance.now() / 150) % 4) || natureSprite(q[0], q[1]); }   /* v1.278: esteira com carga na linha rola */ return _osH4.apply(this, arguments); }; }
/* itens andando nas esteiras */
function hd4BeltItems(items, ox, oy) { const L = G.hdBelt; if (!L || !G.me || performance.now() - (G.hdBeltT || 0) > 3000) return; const dentro = !!(typeof hdCasaBi === 'function' && !(G.me.fl || 0) && hdCasaBi(bldAt(G.me.rx, G.me.ry))), av = Math.min(0.5, (performance.now() - (G.hdBeltT || 0)) / 1000);
  for (const [x20, y20, c, d, mv] of L) { const [dx, dy] = HD4_DIR[d & 3] || [0, 0], x = x20 / 20 + (mv ? dx * av : 0), y = y20 / 20 + (mv ? dy * av : 0), s = natureSprite('hditem', c); if (!s) continue; const p = iso(x, y), tx = Math.round(x), ty = Math.round(y), casa = typeof hdCasaBi === 'function' && hdCasaBi(WORLD.bld[ty * MAP_W + tx]); if (casa && !dentro) continue;
    items.push({ d: x + y + 0.05, k: 0, o: O.HDPROTO, x: tx, y: ty, sx: p.sx + ox, sy: p.sy + oy - HD4.itemAlt, spr: s, inside: !!casa }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'herdade4.esteira', function (next, items, ox, oy) { next(items, ox, oy); try { hd4BeltItems(items, ox, oy); } catch (e) { } }, 35860);
if (typeof progEvent === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('progEvent', 'herdade4.progEvent', function (next, m, now) { if (m.t === 'hdbelt') { G.hdBelt = m.l; G.hdBeltT = performance.now(); return true; } return next(m, now); }, 35860);
