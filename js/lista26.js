// ============================================================
//  LISTA 26 (06/12): ALFORJE, SELA E CARROÇA PELA RODA DE EMOJIS
//  Carroça: puxar, estacionar (em qualquer lugar), atrelar e soltar cavalos saem do painel da Herdade e vão para a roda
//  de emojis (T) perto da carroça. Cavalo atrelado fica preso à carroça mesmo com o dono a pé ou longe; estacionar não
//  separa mais os dois. Até 2 cavalos: com dois, a carroça chega à disparada e o fôlego gasta como sem carga.
//  Com cavalo atrelado, "Conduzir a carroça" senta o dono na boleia; descer (F ou roda) estaciona ali mesmo.
//  Alforje: bolsa lateral do cavalo, 3 tamanhos (8, 12 e 16 tipos de item); o peso vai no cavalo. O pequeno se compra no
//  Estábulo; o médio e o grande se fabricam na selaria do Estábulo (couro, pano e corda). Com o cavalo solto fora do
//  estábulo, outro jogador pode furtar do alforje (é crime, com testemunha).
//  Sela: enfeite com bônus pequeno de fôlego (monta-se normalmente sem ela). A simples se compra; a trabalhada se fabrica.
// ============================================================
const L26 = { maxCav: 2, perto: 2.6, pertoCav: 5, folDois: 1.0,
  alf: { alforje_p: { n: 'Alforje Pequeno', cap: 8, preco: 60, idx: 1 }, alforje_m: { n: 'Alforje Médio', cap: 12, need: { hide: 3, pano: 3, rope: 1 }, idx: 2 }, alforje_g: { n: 'Alforje Grande', cap: 16, need: { couro: 4, pano: 4, rope: 2 }, idx: 3 } },
  sela: { sela_s: { n: 'Sela Simples', fol: 5, preco: 80, idx: 1 }, sela_t: { n: 'Sela Trabalhada', fol: 12, need: { couro: 4, rope: 1, ore: 2 }, idx: 2 } } };
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  alforje_p: { name: 'Alforje Pequeno', price: 60, icon: '👝', color: '#a8703a', kg: 1, desc: 'Bolsa lateral para o cavalo: 8 tipos de item, e o peso vai nele. Perto do seu cavalo, T → Alforje e sela para pôr.' },
  alforje_m: { name: 'Alforje Médio', price: 110, icon: '👝', color: '#8a5a2a', kg: 1.5, desc: 'Bolsa lateral para o cavalo: 12 tipos de item. Feito na selaria do Estábulo.' },
  alforje_g: { name: 'Alforje Grande', price: 190, icon: '👝', color: '#6a4220', kg: 2, desc: 'Bolsa lateral para o cavalo: 16 tipos de item. Feito na selaria do Estábulo com couro curtido.' },
  sela_s: { name: 'Sela Simples', price: 80, icon: '🏇', color: '#8a5a2a', kg: 3, desc: 'Sela de couro cru: o cavalo cansa um pouco menos (+5 de fôlego). Perto do seu cavalo, T → Alforje e sela para pôr.' },
  sela_t: { name: 'Sela Trabalhada', price: 220, icon: '🏇', color: '#b8903a', kg: 3.5, desc: 'Sela de couro curtido com fivelas: +12 de fôlego. Feita na selaria do Estábulo.' } });
function c26GearCode(h) { return (h.atr ? 100 : 0) + ((L26.sela[h.sela] || {}).idx || 0) * 10 + ((L26.alf[h.alf] || {}).idx || 0); }   /* v1.262: 100 = atrelado à carroça (arreio de tiro no desenho) */
function c26SelaFol(h) { return (h && L26.sela[h.sela] && L26.sela[h.sela].fol) || 0; }

/* ================= SERVIDOR: carroça ================= */
function c26E() { const E = typeof hd6Rec === 'function' ? hd6Rec() : null; if (E && !Array.isArray(E.cav)) E.cav = []; return E; }
function c26Atrelados() { const E = c26E(), L = cvRec(); if (!E || !L) return []; E.cav = E.cav.filter(id => L.h[id] && L.h[id].est === 'solto' && L.h[id].atr); return E.cav.map(id => L.h[id]); }
function c26Fol() { try { return c26Atrelados().length >= 2 ? L26.folDois : CVC.fol; } catch (e) { return CVC.fol; } }
function c26Max() { try { return c26Atrelados().length >= 2 ? 4 : CVC.max; } catch (e) { return CVC.max; } }
function c26Livre(x, y) { const i = tileAt(x, y); return inBounds(Math.round(x), Math.round(y)) && WORLD.bld[i] < 0 && !BLOCKING.has(WORLD.obj[i]) && WORLD.obj[i] !== O.HDPROTO && WORLD.ground[i] !== T.WATER && WORLD.ground[i] !== T.SHALLOW && WORLD.ground[i] !== T.CLIFF && WORLD.ground[i] !== T.BRIDGE; }
function c26Vaga(p) { const px = Math.round(p.x), py = Math.round(p.y); let best = null, bd = 1e9; for (let r = 1; r <= 3 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = px + dx, y = py + dy; if (!c26Livre(x, y) || WORLD.rdir[y * MAP_W + x]) continue; const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = y * MAP_W + x; } }
  if (best == null) for (let r = 1; r <= 3 && best == null; r++) for (let dy = -r; dy <= r && best == null; dy++) for (let dx = -r; dx <= r; dx++) if (c26Livre(px + dx, py + dy) && (dx || dy)) { best = (py + dy) * MAP_W + px + dx; break; } return best; }
/* onde ficam os cavalos atrelados com a carroça parada: na frente dela, lado a lado */
function c26Lugar(ci, k) { const cx = ci % MAP_W, cy = Math.floor(ci / MAP_W); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!c26Livre(cx + dx * 2, cy + dy * 2) && !c26Livre(cx + dx, cy + dy)) continue; return { x: cx + dx * 1.6 + (dy ? (k ? 0.45 : -0.45) : 0), y: cy + dy * 1.6 + (dx ? (k ? 0.45 : -0.45) : 0), dir: dirFromVecS(dx, dy) }; } return { x: cx + 1.6, y: cy + (k ? 0.45 : -0.45), dir: dirFromVecS(1, 0) }; }
function c26Poe(H) { const E = c26E(), cr = hd6Carroca(H); if (!cr || E.puxa) return; c26Atrelados().forEach((h, k) => { const r = cvRt(h), q = c26Lugar(cr.i, k); r.x = h.x = q.x; r.y = h.y = q.y; r.dir = q.dir; r.n = 0; r.alvo = null; r.foge = null; r.susto = 0; h.pasta = 0; }); }
function c26Estaciona(p, H) { const E = c26E(), cr = hd6Carroca(H); if (!cr || E.puxa !== estOwner(p)) return false; const i = c26Vaga(p); if (i == null) { tell(p, 'Não há lugar livre para a carroça aqui: ande um pouco.'); return true; }
  const montado = p.cav && E.cav.includes(p.cav); cr.i = i; E.puxa = null; if (montado) { const r = S.cvR[p.cav]; cvDesmonta(p); const x = (i % MAP_W), y = Math.floor(i / MAP_W); let px = p.x, py = p.y; for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) if (c26Livre(x + dx, y + dy)) { px = x + dx; py = y + dy; break; } p.x = px; p.y = py; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); }
  hdApply(); c26Poe(H); hdSalva(); hd6Sync(); if (typeof hdInfo === 'function' && hdDentro(p.x, p.y)) { } const n = c26Atrelados().length;
  tell(p, '🛒 Carroça estacionada' + (hdDentro(i % MAP_W, Math.floor(i / MAP_W)) ? ' na Herdade' : ' aqui') + (n ? ', com ' + (n > 1 ? 'os cavalos atrelados' : 'o cavalo atrelado') : '') + '. Perto dela, T (roda de emojis) para puxar' + (n ? ', conduzir ou soltar o cavalo.' : ' ou atrelar um cavalo.')); return true; }
function c26Sobe(p, h) { const r = cvRt(h); r.rider = p.id; p.cav = h.id; p.x = r.x; p.y = r.y; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); cvSync(p); near(p.x, p.y, { t: 'cvmonta', pid: p.id, id: h.id }); }
function c26Msg(p, m, H) { const a = m.a, E = c26E(), cr = hd6Carroca(H); if (a !== 'espuxa' && a !== 'esatrela' && a !== 'essolta') return false; if (!hdMembro(p, H)) return true; if (!cr) { tell(p, 'Construa a carroça primeiro (quadro da Herdade).'); return true; }
  const eu = estOwner(p), perto = () => dist(p.x, p.y, cr.i % MAP_W, Math.floor(cr.i / MAP_W)) <= L26.perto + 0.4;
  if (a === 'espuxa') { if (E.puxa) { if (E.puxa !== eu) { tell(p, 'A carroça está com outra pessoa.'); return true; } return c26Estaciona(p, H); }
    if (!perto()) { tell(p, 'Chegue perto da carroça.'); return true; } if (p.downed || (p.fl || 0) || p.sit) return true;
    const at = c26Atrelados(), guia = at.find(h => h.dono === eu) || null; if (at.length && !guia) { tell(p, 'Os cavalos atrelados são de outra pessoa: só ela conduz. Solte-os para puxar a pé.'); return true; }
    if (p.cav && !(guia && guia.id === p.cav)) cvDesmonta(p); E.puxa = eu; hdTira(cr.i); if (guia) c26Sobe(p, guia); hdSalva(); hd6Sync();
    tell(p, guia ? '🐴 Você conduz a carroça (' + hd6Tot(E.carga) + ' itens)' + (at.length > 1 ? ', com dois cavalos: vai até a disparada.' : ': vai até o galope.') + ' Na cidade, F perto de quem compra vende. T → Estacionar (ou descer) para parar.' : '🛒 Você puxa a carroça a pé (' + hd6Tot(E.carga) + ' itens): é lento. Estacione, atrele um cavalo (T perto dela) e conduza.'); return true; }
  if (a === 'esatrela') { if (E.puxa) { tell(p, 'Estacione a carroça para atrelar.'); return true; } if (!perto()) { tell(p, 'Chegue perto da carroça.'); return true; } if (c26Atrelados().length >= L26.maxCav) { tell(p, 'A carroça leva no máximo ' + L26.maxCav + ' cavalos.'); return true; }
    const h = p.cav ? cvRec().h[p.cav] : cvSolto(p); if (!h || h.dono !== eu || h.atr) { tell(p, 'Traga o seu cavalo solto até a carroça.'); return true; } const r = cvRt(h); if (r.st && r.st !== 'ok') { tell(p, h.nome + ' está caído.'); return true; }
    if (dist(r.x, r.y, cr.i % MAP_W, Math.floor(cr.i / MAP_W)) > L26.pertoCav) { tell(p, 'Traga ' + h.nome + ' para mais perto da carroça.'); return true; }
    if (p.cav === h.id) { cvDesmonta(p); p.x = r.x + 0.7; p.y = r.y + 0.3; Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); } else if (r.rider) return true;
    h.atr = 1; E.cav.push(h.id); c26Poe(H); hdSalva(); hd6Sync(); tell(p, '🐴 ' + h.nome + ' está atrelado à carroça' + (E.cav.length > 1 ? ' (dois cavalos: mais rápida e cansa menos).' : '.') + ' Ele fica aqui até você soltar. T → Conduzir a carroça.'); return true; }
  if (a === 'essolta') { if (E.puxa) { tell(p, 'Estacione a carroça para soltar o cavalo.'); return true; } if (!perto()) { tell(p, 'Chegue perto da carroça.'); return true; } const meus = c26Atrelados().filter(h => h.dono === eu); if (!meus.length) { tell(p, 'Não há cavalo seu atrelado.'); return true; }
    if (cvSolto(p)) { tell(p, 'Você já tem ' + cvSolto(p).nome + ' solto: guarde-o no Estábulo (ou atrele) antes de soltar outro.'); return true; } const h = meus[meus.length - 1]; delete h.atr; E.cav = E.cav.filter(id => id !== h.id); const r = cvRt(h); r.x += 0.3; c26Poe(H); hdSalva(); hd6Sync(); tell(p, '🐴 ' + h.nome + ' está solto da carroça.'); return true; }
  return false; }

/* ================= SERVIDOR: alforje e sela ================= */
function a26Cavalo(p, id) { const L = cvRec(); if (!L) return null; let h = id && L.h[id]; if (!h) { let bd = L26.perto + 0.6; for (const q of Object.values(L.h)) { if (q.est !== 'solto') continue; const r = cvRt(q), d = dist(p.x, p.y, r.x, r.y); if (d < bd && (q.dono === estOwner(p) || q.alf)) { bd = d; h = q; } } }
  if (!h || h.est !== 'solto') return null; const r = cvRt(h); return dist(p.x, p.y, r.x, r.y) <= L26.perto + 0.6 || p.cav === h.id ? h : null; }
function a26Manda(p, h) { const meu = h.dono === estOwner(p), A = L26.alf[h.alf]; Net.toOne(p.id, { t: 'a26', id: h.id, nome: h.nome, meu: meu ? 1 : 0, dono: h.nomeDono || '', alf: h.alf || null, cap: A ? A.cap : 0, inv: h.alfInv || {}, sela: meu ? h.sela || null : null }); }
function a26Msg(p, m) { const a = m.a; if (!/^a26/.test(a || '')) return false; const st = cvEstabulo(), noEst = !!st && dist(p.x, p.y, st.x, st.y) < 5;
  if (a === 'a26compra' || a === 'a26faz') { const D = L26.alf[m.k] || L26.sela[m.k]; if (!D || !noEst) { tell(p, 'A selaria fica no Estábulo.'); return true; } if (!p.inv[m.k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return true; }
    if (a === 'a26compra') { if (!D.preco) return true; if ((p.gold || 0) < D.preco) { tell(p, D.n + ' custa ' + D.preco + ' de ouro.'); return true; } p.gold -= D.preco; }
    else { if (!D.need) return true; const falta = Object.entries(D.need).filter(([k, n]) => (p.inv[k] || 0) < n).map(([k, n]) => (n - (p.inv[k] || 0)) + ' ' + LOOT[k].name.toLowerCase()); if (falta.length) { tell(p, 'Para fazer ' + D.n.toLowerCase() + ' falta: ' + falta.join(', ') + '.'); return true; } for (const [k, n] of Object.entries(D.need)) { p.inv[k] -= n; if (!p.inv[k]) delete p.inv[k]; } if (typeof profGain === 'function') profGain(p, 'artesao', 14); }
    p.inv[m.k] = (p.inv[m.k] || 0) + 1; sendStat(p); cvPainel(p); tell(p, (a === 'a26faz' ? '🧵 Você fez: ' : '🛒 Comprado: ') + D.n + '. Perto do seu cavalo, T → Alforje e sela para pôr nele.'); return true; }
  const h = a26Cavalo(p, m.id); if (!h) { tell(p, 'Chegue perto do cavalo.'); return true; } const meu = h.dono === estOwner(p); h.alfInv = h.alfInv || {};
  if (a === 'a26ver') { a26Manda(p, h); return true; }
  if (a === 'a26poe' || a === 'a26tira') { const A = L26.alf[h.alf], k = m.k, q = Math.max(1, m.q | 0); if (!A || !LOOT[k]) return true;
    if (a === 'a26poe') { if (!meu) return true; if (L26.alf[k] || k === 'hd_carta' || !(p.inv[k] > 0)) return true; if (!h.alfInv[k] && Object.keys(h.alfInv).length >= A.cap) { tell(p, 'O alforje está cheio (' + A.cap + ' tipos).'); return true; } const t = Math.min(q, p.inv[k]); p.inv[k] -= t; if (!p.inv[k]) delete p.inv[k]; h.alfInv[k] = (h.alfInv[k] || 0) + t; }
    else { if (!(h.alfInv[k] > 0)) return true; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return true; } const t = Math.min(q, h.alfInv[k]); h.alfInv[k] -= t; if (!h.alfInv[k]) delete h.alfInv[k]; p.inv[k] = (p.inv[k] || 0) + t;
      if (!meu) { if (typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'theft'); tell(p, 'Você furtou do alforje de ' + (h.nomeDono || 'alguém') + '.'); const o = Object.values(S.players).find(z => estOwner(z) === h.dono); if (o) tell(o, '⚠ Alguém mexeu no alforje de ' + h.nome + '!'); } }
    sendStat(p); estateSave(); a26Manda(p, h); return true; }
  if (!meu) return true;
  if (a === 'a26equipa') { const k = m.k, ehA = !!L26.alf[k], ehS = !!L26.sela[k]; if ((!ehA && !ehS) || !(p.inv[k] > 0)) return true; const campo = ehA ? 'alf' : 'sela', velho = h[campo];
    if (ehA && velho && Object.keys(h.alfInv).length > L26.alf[k].cap) { tell(p, 'Esvazie o alforje antes de trocar por um menor.'); return true; }
    p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; if (velho) p.inv[velho] = (p.inv[velho] || 0) + 1; h[campo] = k; sendStat(p); estateSave(); a26Manda(p, h); tell(p, '🐴 ' + h.nome + ' agora leva: ' + (L26.alf[k] || L26.sela[k]).n + '.'); return true; }
  if (a === 'a26desequipa') { const campo = m.k === 'sela' ? 'sela' : 'alf', velho = h[campo]; if (!velho) return true; if (campo === 'alf' && Object.keys(h.alfInv).length) { tell(p, 'Esvazie o alforje antes de tirar.'); return true; } if (!p.inv[velho] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Sua mochila está cheia.'); return true; }
    p.inv[velho] = (p.inv[velho] || 0) + 1; delete h[campo]; sendStat(p); estateSave(); a26Manda(p, h); return true; }
  return true; }

/* ================= CLIENTE ================= */
function c26CartPos() { const ci = G.hdCarga ? G.hdCarga.ci : -1; return ci >= 0 ? [ci % MAP_W, Math.floor(ci / MAP_W)] : null; }
function c26PertoCarroca() { const me = G.me, c = c26CartPos(); return !!(me && c && !(me.fl || 0) && Math.hypot(me.x - c[0], me.y - c[1]) <= L26.perto); }
function c26Cavs() { return (G.hdCarga && G.hdCarga.cav) || []; }
function c26MaxC() { return c26Cavs().length >= 2 ? 4 : CVC.max; }
function c26MeuLivre(r) { const me = G.me, c = c26CartPos() || [me.x, me.y]; for (const id in G.cvs) { const q = G.cvs[id]; if (!q.meu || q.st || c26Cavs().includes(id)) continue; if (q.rider && q.rider !== G.myId) continue; if (Math.hypot(q.x1 - c[0], q.y1 - c[1]) <= r) return q; } return null; }
function c26CavPerto() { const me = G.me; if (!me) return null; let best = null, bd = L26.perto; for (const id in G.cvs) { const q = G.cvs[id]; if (q.st || (q.rider && q.rider !== G.myId)) continue; const g = parseInt(String(q.pel || '').split('~')[1], 10) || 0; if (!q.meu && !(g % 10)) continue; const d = Math.hypot(q.x1 - me.x, q.y1 - me.y); if (d < bd) { bd = d; best = Object.assign({ id }, q); } } return best; }
function c26RodaItens() { const me = G.me, L = []; if (!me || me.downed || (me.fl || 0)) return L; const eu = G.hdPuxa && G.hdPuxa.id === G.myId;
  if (eu) L.push({ k: 'c26para', n: 'Estacionar a carroça aqui', i: '🛒' });
  else if (c26PertoCarroca() && G.hd && G.hd.eu && !(G.hdPuxa && G.hdPuxa.id)) { const n = c26Cavs().length; L.push({ k: 'c26puxa', n: n ? 'Conduzir a carroça' : 'Puxar a carroça (a pé)', i: '🛒' }); if (n < L26.maxCav && c26MeuLivre(L26.pertoCav)) L.push({ k: 'c26atrela', n: 'Atrelar o cavalo à carroça', i: '🐴' }); if (n) L.push({ k: 'c26solta', n: 'Soltar o cavalo da carroça', i: '🐴' }); }
  const c = c26CavPerto(); if (c && !(G.hdPuxa && G.hdPuxa.id === G.myId)) L.push(c.meu ? { k: 'a26abre', n: 'Alforje e sela', i: '👝' } : { k: 'a26abre', n: 'Mexer no alforje (furto)', i: '👝' });
  return L; }
function c26RodaFaz(k) { if (k === 'c26para' || k === 'c26puxa') Net.send({ t: 'hd', a: 'espuxa' }); else if (k === 'c26atrela') Net.send({ t: 'hd', a: 'esatrela' }); else if (k === 'c26solta') Net.send({ t: 'hd', a: 'essolta' }); else if (k === 'a26abre') { const c = c26CavPerto(); Net.send({ t: 'cv', a: 'a26ver', id: c ? c.id : null }); } else return false; return true; }
function a26Fecha() { const d = document.getElementById('a26p'); if (d) d.remove(); G.a26 = null; }
function a26Painel(m) { G.a26 = m; let d = document.getElementById('a26p'); if (!d) { d = document.createElement('div'); d.id = 'a26p'; d.className = 'gpanel'; d.style.width = 'min(580px, 94vw)'; document.body.appendChild(d); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), inv = G.me ? (typeof vsLivre === 'function' ? vsLivre(G.me) : G.me.inv || {}) : {};
  const it = (k, n, act) => { const Lk = LOOT[k]; return Lk ? '<button class="est-item" data-' + act + '="' + k + '" title="' + esc(Lk.name) + '"><span style="color:' + Lk.color + '">' + Lk.icon + '</span><b>' + n + '</b></button>' : ''; };
  let h = '<div class="gp-head"><span>👝 ' + esc(m.nome) + (m.meu ? '' : ' · de ' + esc(m.dono)) + '</span><button class="gp-x">✕</button></div>';
  if (m.meu) { const pecas = Object.keys(inv).filter(k => inv[k] > 0 && (L26.alf[k] || L26.sela[k]));
    h += '<div class="gp-note">Sela: <b>' + (m.sela ? esc(L26.sela[m.sela].n) + '</b> (+' + L26.sela[m.sela].fol + ' de fôlego) <button class="gp-btn sm" data-des="sela">tirar</button>' : 'nenhuma</b> (monta-se sem ela; a sela só ajuda um pouco no fôlego)') + '<br>Alforje: <b>' + (m.alf ? esc(L26.alf[m.alf].n) + '</b> (' + m.cap + ' tipos) <button class="gp-btn sm" data-des="alf">tirar</button>' : 'nenhum</b>') +
      (pecas.length ? '<br>Na mochila: ' + pecas.map(k => '<button class="gp-btn sm" data-eq="' + k + '">pôr ' + esc(LOOT[k].name) + '</button>').join(' ') : '<br><small>Alforjes e selas se compram e se fabricam no Estábulo.</small>') + '</div>'; }
  if (m.alf) { const B = m.inv || {}, ch = Object.keys(B).map(k => it(k, B[k], 'take')).join(''), iv = m.meu ? Object.keys(inv).filter(k => LOOT[k] && inv[k] > 0 && k !== 'hd_carta' && !L26.alf[k]).map(k => it(k, inv[k], 'put')).join('') : '';
    h += '<div class="est-chest"><div><div class="gp-sub">Alforje · ' + Object.keys(B).length + ' de ' + (m.cap | 0) + ' tipos (clique pega · SHIFT pega tudo)</div><div class="est-grid">' + (ch || '<small>Vazio.</small>') + '</div></div>' + (m.meu ? '<div><div class="gp-sub">Mochila (clique guarda · SHIFT guarda tudo)</div><div class="est-grid">' + (iv || '<small>Nada para guardar.</small>') + '</div></div>' : '') + '</div>'; }
  h += '<div class="gp-note"><small>' + (m.meu ? 'O peso do alforje vai no cavalo. Com o cavalo solto, outros podem furtar dele; no Estábulo fica seguro. ESC fecha.' : 'Pegar daqui é furto: se alguém vir, você fica procurado.') + '</small></div>'; d.innerHTML = h;
  d.querySelector('.gp-x').onclick = a26Fecha;
  d.querySelectorAll('.est-item').forEach(b => b.onclick = ev => { const tk = b.dataset.take, pt = b.dataset.put; Net.send({ t: 'cv', a: tk ? 'a26tira' : 'a26poe', id: m.id, k: tk || pt, q: ev.shiftKey ? 999 : 1 }); });
  d.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => Net.send({ t: 'cv', a: 'a26equipa', id: m.id, k: b.dataset.eq }));
  d.querySelectorAll('[data-des]').forEach(b => b.onclick = () => Net.send({ t: 'cv', a: 'a26desequipa', id: m.id, k: b.dataset.des })); }
/* a selaria entra no painel do Estábulo */
function a26Selaria(d) { if (!d || d.querySelector('.a26sel')) return; const inv = (G.me && G.me.inv) || {}, box = document.createElement('div'); box.className = 'gp-note a26sel';
  const linha = (k, D) => '<b>' + D.n + '</b>' + (D.cap ? ' (' + D.cap + ' tipos)' : ' (+' + D.fol + ' de fôlego)') + ': ' + (D.preco ? '<button class="gp-btn sm" data-a26="a26compra" data-k="' + k + '">comprar por ' + D.preco + '</button>' : '<button class="gp-btn sm" data-a26="a26faz" data-k="' + k + '">fazer</button> <small>' + Object.entries(D.need).map(([q, n]) => n + ' ' + LOOT[q].name.toLowerCase() + ' (' + (inv[q] || 0) + ')').join(', ') + '</small>');
  box.innerHTML = '<b>🧵 Selaria</b> <small>alforje: bolsa lateral do cavalo · sela: o cavalo cansa menos</small><br>' + Object.entries(L26.alf).map(([k, D]) => linha(k, D)).join('<br>') + '<br>' + Object.entries(L26.sela).map(([k, D]) => linha(k, D)).join('<br>');
  d.appendChild(box); box.querySelectorAll('[data-a26]').forEach(b => b.onclick = () => Net.send({ t: 'cv', a: b.dataset.a26, k: b.dataset.k })); }
/* desenho: sela e alforje presos ao esqueleto do cavalo (a pelagem vem como "baio~12": 1 = sela, 2 = alforje) */
function c26Gear(R, pel) { const g = parseInt(String(pel).split('~')[1], 10) || 0; if (!g || !R || !R.coluna || typeof THREE === 'undefined') return; const s = Math.floor(g / 10) % 10, a = g % 10, tiro = g >= 100, G3 = new THREE.Group();
  const mat = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.8 : r }), cx = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); G3.add(o); return o; };
  if (s) { const couro = mat(s >= 2 ? '#4a2a10' : '#33200f'), det = s >= 2 ? new THREE.MeshStandardMaterial({ color: '#d0a850', roughness: 0.35, metalness: 0.7 }) : mat('#3a2616');
    cx(mat(s >= 2 ? '#5a1a16' : '#3a3228'), 0.34, 0.015, 0.36, 0, 0.165, 0.04); cx(couro, 0.24, 0.045, 0.28, 0, 0.19, 0.04); cx(couro, 0.2, 0.07, 0.05, 0, 0.225, 0.17); cx(couro, 0.22, 0.06, 0.05, 0, 0.215, -0.09);
    for (const x of [-0.2, 0.2]) { cx(couro, 0.012, 0.24, 0.03, x * 1.12, 0.05, 0.06); cx(det, 0.03, 0.02, 0.07, x * 1.14, -0.07, 0.06); } const cil = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.012, 5, 18), mat('#3a2616')); cil.position.set(0, 0, 0.06); cil.scale.set(0.9, 1.05, 1); G3.add(cil); }
  if (a) { const k = [0, 0.8, 1, 1.2][a], couro = mat(['', '#5a3a1c', '#4a2e16', '#3a2210'][a]), tampa = mat(['', '#4a2e16', '#3a2210', '#2a180a'][a]);
    cx(tampa, 0.5, 0.018, 0.1 * k, 0, 0.172, -0.18);   /* a tira que passa por cima do lombo */
    for (const x of [-1, 1]) { cx(couro, 0.09 * k, 0.17 * k, 0.2 * k, x * 0.255, 0.05, -0.18); cx(tampa, 0.1 * k, 0.07 * k, 0.21 * k, x * 0.26, 0.11, -0.18); cx(new THREE.MeshStandardMaterial({ color: '#c8a050', roughness: 0.4, metalness: 0.6 }), 0.012, 0.03, 0.03, x * (0.255 + 0.05 * k), 0.08, -0.18); } }
  if (tiro) { const couro = mat('#2a1a0e'), fiv = new THREE.MeshStandardMaterial({ color: '#c8a050', roughness: 0.4, metalness: 0.6 });   /* arreio de tiro: coelheira no pescoço, cilha, tirantes dos dois lados até atrás */
    const cil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 5, 18), couro); cil.position.set(0, 0, 0.12); cil.scale.set(0.9, 1.05, 1); G3.add(cil); for (const x of [-1, 1]) { cx(couro, 0.016, 0.03, 0.62, x * 0.235, 0.03, -0.14); cx(fiv, 0.03, 0.045, 0.045, x * 0.24, 0.03, 0.14); }
    if (R.pesc1) { const col = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.034, 6, 18), couro); col.rotation.x = Math.PI / 2; col.position.set(0, 0.04, 0); R.pesc1.add(col); } }
  R.coluna.add(G3); R._gear = G3; }

if (typeof Nae !== 'undefined') {
  /* servidor */
  if (typeof hd6Msg === 'function') Nae.gancho('hd6Msg', 'lista26.carroca', function (next, p, m, H) { try { if (c26Msg(p, m, H)) return true; } catch (e) { console.warn('carroça', e); return true; } return next(p, m, H); }, 510);
  if (typeof cvMsg === 'function' && typeof S !== 'undefined') Nae.gancho('cvMsg', 'lista26.cavalo', function (next, p, m) { try { if (m && a26Msg(p, m)) return; const E = c26E(), H = typeof hdRec === 'function' ? hdRec() : null, L = cvRec(), a = m && m.a;
      if (E && H && L) { if (a === 'desmontar' && p.cav && E.puxa === estOwner(p) && E.cav.includes(p.cav)) { c26Estaciona(p, H); return; }   /* descer da boleia = estacionar ali */
        if (a === 'guardar' && L.h[m.id] && L.h[m.id].atr) { tell(p, 'Solte ' + L.h[m.id].nome + ' da carroça primeiro (T perto dela).'); return; }
        if (a === 'montar' && !p.cav && E.puxa === estOwner(p)) { next(p, m); if (p.cav && L.h[p.cav] && !L.h[p.cav].atr && E.cav.length < L26.maxCav) { L.h[p.cav].atr = 1; E.cav.push(p.cav); hdSalva(); hd6Sync(); } return; } } } catch (e) { console.warn('lista26', e); } return next(p, m); }, 510);
  if (typeof cvTick === 'function' && typeof S !== 'undefined') Nae.gancho('cvTick', 'lista26.atrelados', function (next, now) { let H = null, E = null, at = []; try { H = typeof hdRec === 'function' ? hdRec() : null; E = H ? c26E() : null; if (E) { const L = cvRec(); if (!hd6Carroca(H)) { for (const id of E.cav) if (L.h[id]) delete L.h[id].atr; E.cav = []; } at = c26Atrelados(); for (const h of at) { const r = cvRt(h); r.alvo = null; r.foge = null; r.susto = 0; h.pasta = 0; } } } catch (e) { }
    const r0 = next(now); try { if (E && at.length) { const cr = hd6Carroca(H); if (!E.puxa) c26Poe(H); else { const guia = at.find(h => S.cvR[h.id] && S.cvR[h.id].rider), g = guia && S.cvR[guia.id]; if (g) { let k = 0; for (const h of at) { if (h === guia) continue; k++; const r = cvRt(h); if (g._px != null && Math.hypot(g.x - g._px, g.y - g._py) > 0.02) { const d = Math.hypot(g.x - g._px, g.y - g._py); g._hx = (g.x - g._px) / d; g._hy = (g.y - g._py) / d; } const hx = g._hx ?? 1, hy = g._hy ?? 0; let lx = -hy, ly = hx; if (lx + ly > 0) { lx = -lx; ly = -ly; }   /* o segundo cavalo vai do lado de trás da cena, para não cobrir o primeiro */ r.x = g.x + lx * 0.72; r.y = g.y + ly * 0.72; r.dir = g._hx != null ? dirFromVecS(hx, hy) : g.dir; r.n = g.n; r.rider = null; } g._px = g.x; g._py = g.y; }
          else if (!Object.values(S.players).some(q => estOwner(q) === E.puxa)) { } } } } catch (e) { } return r0; }, 510);
  /* cliente */
  if (typeof G !== 'undefined') { G.a26 = null;
    if (typeof emoteList === 'function') Nae.gancho('emoteList', 'lista26.roda', function (next) { let L = next().slice(); try { const it = c26RodaItens(); if (c26Cavs().length && !c26MeuLivre(2.4) && !(G.cav && G.cav.id)) L = L.filter(e => e.k !== 'cvmonta'); for (const q of it) if (!L.some(e => e.k === q.k)) L.unshift(q); } catch (e) { } return L; }, 8360);
    if (typeof closeEmoteWheel === 'function') Nae.gancho('closeEmoteWheel', 'lista26.roda', function (next, fire) { const wl = G.wheel; if (fire && wl && wl.sel >= 0) { const it = emoteList()[wl.sel]; if (it && /^(c26|a26)/.test(it.k)) { G.wheel = null; const el = document.getElementById('emote-wheel'); if (el) el.classList.add('hidden'); c26RodaFaz(it.k); return; } } return next(fire); }, 8360);
    if (typeof progEvent === 'function') Nae.gancho('progEvent', 'lista26.painel', function (next, m, now) { if (m && m.t === 'a26') { try { a26Painel(m); } catch (e) { } return true; } return next(m, now); }, 24110);
    if (typeof cavPainel === 'function') Nae.gancho('cavPainel', 'lista26.selaria', function (next, m) { const r = next(m); try { a26Selaria(document.getElementById('cvp')); } catch (e) { } return r; }, 510);
    if (typeof jobsTickC === 'function') Nae.gancho('jobsTickC', 'lista26.tick', function (next, now) { const r = next(now); try { if (G.a26) { const c = G.cvs && G.cvs[G.a26.id]; if (!c || Math.hypot(c.x1 - G.me.x, c.y1 - G.me.y) > L26.perto + 1.2) a26Fecha(); } } catch (e) { } return r; }, 497); } }
