/* ============================================================
   MUNDO VIVO (v1.425.0) — redesenho dos monstros, entrega 9, primeira parte. As invasões ficam em js/invasao.js.
   · EMBOSCADAS (js/viajantes.js e js/assalto.js): quem cerca os viajantes agora são os salteadores de verdade (líder, escudo,
     besteiro) e, às vezes, dois cavaleiros-bandidos das estepes, que rodam a galope em volta. Quando alguém entra na briga,
     eles formam o pelotão e lutam como sempre lutam.
   · LOBOS E CAVALOS: uma alcateia de 3 ou mais caça cavalo solto (do jogador ou selvagem) fora da cidade e da Herdade. O cavalo
     do jogador só é caçado com o dono por perto, para dar tempo de socorrer. Ferem de verdade, mas nunca até a morte: com menos
     de 35% da vida ele escapa em disparada. Com alguém na sela continua valendo a regra antiga: eles fogem do cavalo.
     Cervos e coelhos já eram caçados (js/fauna.js).
   Números em VIVO.
   ============================================================ */
const VIVO = {
  emb: { estepe: 0.3, roda: 4.6, v: 3.4 },
  lobo: { tique: 2000, min: 3, r: 24, dono: 45, visto: 60, chance: 0.3, pausa: 480000, dura: 30000, vel: 1.75, morde: [7, 12], cad: 1700, bote: 1.35, piso: 0.35, foge: 9, vinc: 8 },
};
const vvDono = h => Object.values(S.players).find(q => estOwner(q) === h.dono) || null;
const vvFora = (x, y) => !inSafe(x, y) && !(typeof hdDentro === 'function' && hdDentro(x, y));
/* ---------- os lobos e o cavalo ---------- */
function vvPode(h, r, now) { if (!r || h.est !== 'solto' || r.rider || r.alvo || h.pasta || h.atr || r.svD || (r.st && r.st !== 'ok') || now < (r.vvT || 0) || (typeof cvEhEl === 'function' && cvEhEl(h)) || !vvFora(r.x, r.y)) return false;
  if (h.selv != null) { const B = typeof svRt === 'function' && svRt().b[h.selv]; return !(B && B.lenda) && Object.values(S.players).some(p => !p.dev && !(p.fl || 0) && dist(p.x, p.y, r.x, r.y) < VIVO.lobo.visto); }
  const d = vvDono(h); if (h.vida != null && h.vida < (h.vmax || 100) * 0.6) return false; return !!(d && !d.dev && !d.downed && !(d.fl || 0) && !bdNovato(d) && dist(d.x, d.y, r.x, r.y) < VIVO.lobo.dono); }
function vvLobo(m, now) { return !!(m && m.type === 'wolf' && m.hp > 0 && !m.aggro && !m.returning && !m.gripBy && !m.dragging && !m.colFera && !m.inv && !bdFoge(m, now) && now >= (m.stunUntil || 0)); }
function vvProcura(now) { const L = typeof cvRec === 'function' && cvRec(); if (!L || !S.bandos || !S.cvR) return; const C = VIVO.lobo;
  for (const h of Object.values(L.h)) { const r = S.cvR[h.id]; if (!vvPode(h, r, now)) continue;
    for (const B of Object.values(S.bandos)) { if (B.k !== 'alcateia' || B.alvo || B.inv) continue; const V = bdVivos(B).filter(m => vvLobo(m, now)); if (V.length < C.min || dist(V[0].x, V[0].y, r.x, r.y) > C.r) continue; if (Math.random() > C.chance) { r.vvT = now + 30000; break; } vvComeca(h, r, V, now); return; } } }
function vvComeca(h, r, V, now) { const c = { h: h.id, ids: V.map(m => m.id), t0: now, quem: {} }; (S.vvC || (S.vvC = [])).push(c); r.vvT = now + VIVO.lobo.pausa; for (const m of V) { m.vvH = h.id; m.nextAtk = now + 1500 + Math.random() * 1200; if (m.fna) m.fna.st = 'anda'; }
  anim('m', V[0], 'atk_uivo', r.x, r.y, { ms: 900 }); near(r.x, r.y, { t: 'cvempina', id: h.id }); const d = h.selv == null ? vvDono(h) : null;
  if (d) { tell(d, '🐺 Uma alcateia cerca ' + h.nome + ', a ' + vjRumo(r.x - d.x, r.y - d.y) + '! Corra ou assobie (U).'); if (dist(d.x, d.y, r.x, r.y) > 12) Net.toOne(d.id, { t: 'cocaponta', x: r.x, y: r.y }); } return c; }
/* fim: 'salvo' (os lobos desistiram ou foram enfrentados), 'escapa' (ferido, dispara) */
function vvAcaba(c, now, como) { S.vvC = (S.vvC || []).filter(q => q !== c); for (const i of c.ids) { const m = S.monsters[i]; if (m) { m.vvH = null; if (!m.aggro && como !== 'luta') m.flee = { x: m.x + (Math.random() - 0.5), y: m.y + (Math.random() - 0.5), until: now + 1500 }; } }
  const h = cvRec().h[c.h], r = h && S.cvR[h.id]; if (!r) return; r.vvAt = 0; if (como === 'escapa') { vvFoge(h, r, c, now, VIVO.lobo.foge); r.susto = now + 6000; }
  const d = h.selv == null ? vvDono(h) : null; if (d) { if (como === 'escapa') tell(d, '🐴 ' + h.nome + ' se solta dos lobos e dispara, ferido.'); else if (c.mord || como === 'luta') { tell(d, '🐴 ' + h.nome + ' está a salvo. Ele encosta o focinho em você.'); try { cvVinc(h, VIVO.lobo.vinc, d); } catch (e) { } } estateSave(); } }
function vvFoge(h, r, c, now, D) { const V = c.ids.map(i => S.monsters[i]).filter(m => m && m.hp > 0); let x = 0, y = 0; for (const m of V) { x += m.x; y += m.y; } if (!V.length) return; const a0 = Math.atan2(r.y - y / V.length, r.x - x / V.length);
  for (const k of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) { const X = r.x + Math.cos(a0 + k) * D, Y = r.y + Math.sin(a0 + k) * D; if (!inBounds(Math.round(X), Math.round(Y)) || !canStandZ(X, Y, 0, 0.3, 0, -1) || WORLD.bld[tileAt(X, Y)] >= 0 || !vvFora(X, Y) || !clearLine(r.x, r.y, X, Y)) continue; if (h.selv != null) r.svFoge = { x: X, y: Y, ate: now + 4000 }; else r.foge = { x: X, y: Y }; return true; } return false; }
function vvTique(now, dt) { const C = VIVO.lobo; if (now >= (S.vvP || 0)) { S.vvP = now + C.tique; vvProcura(now); }
  for (const c of (S.vvC || []).slice()) { const h = cvRec().h[c.h], r = h && S.cvR[h.id], V = c.ids.map(i => S.monsters[i]).filter(m => m && m.hp > 0);
    if (!r || h.est !== 'solto') { vvAcaba(c, now, 'some'); continue; } if (V.some(m => m.aggro) || V.length < 2) { vvAcaba(c, now, 'luta'); continue; } if (r.rider || !vvFora(r.x, r.y) || now - c.t0 > C.dura || V.every(m => dist(m.x, m.y, r.x, r.y) > C.r + 8) || (r.st && r.st !== 'ok' && r.st !== 'levanta')) { vvAcaba(c, now, 'salvo'); continue; }
    if (now >= (c.fT || 0) && V.some(m => dist(m.x, m.y, r.x, r.y) < 3.5)) { c.fT = now + 3200; r.susto = Math.max(r.susto || 0, now + 2500); r.calmo = false; vvFoge(h, r, c, now, 5); }
    V.forEach((m, k) => { if (!vvLobo(m, now)) return; const a = k / V.length * 6.283 + (now - c.t0) / 4000, d = dist(m.x, m.y, r.x, r.y), pronto = now >= (m.nextAtk || 0); m.wander = null; m.ac = 0;
      if (d <= C.bote && pronto) { m.nextAtk = now + C.cad * (0.8 + Math.random() * 0.7); anim('m', m, 'bite', r.x, r.y); const partes = Object.keys(CVF_PERNA), dano = rint(C.morde[0], C.morde[1]); cvMigra(h); c.mord = 1; if (h.vida - dano * 1.6 < h.vmax * C.piso) { h.vida = Math.max(h.vmax * C.piso, h.vida - dano); near(r.x, r.y, { t: 'cvhit', id: h.id, parte: 'TE', x: r.x, y: r.y }); c.fim = 1; } else if (h.selv != null) { h.vida -= dano; near(r.x, r.y, { t: 'cvhit', id: h.id, parte: 'TE', x: r.x, y: r.y }); } else { const p = Math.random() < 0.25 ? partes[Math.floor(Math.random() * partes.length)] : 'corpo'; if (p === 'corpo') { h.vida -= dano; near(r.x, r.y, { t: 'cvhit', id: h.id, parte: 'TE', x: r.x, y: r.y }); } else cvFere(h, p, dano, 'golpe', m); } return; }
      const R = pronto ? 0.9 : 2.3; fnaVai(m, r.x + Math.cos(a) * R, r.y + Math.sin(a) * R, d > 3.5 || pronto ? C.vel : 1.1, now, dt); m.homeX = m.x; m.homeY = m.y; });
    if (c.fim) vvAcaba(c, now, 'escapa'); } }
if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof monsterThink === 'function') {
  Nae.gancho('monsterThink', 'vivo.lobos', function (next, m, players, now, dt) { if (m.vvH && !m.aggro && !m.atk) { if ((S.vvC || []).some(c => c.h === m.vvH)) return; m.vvH = null; } return next(m, players, now, dt); }, 146267);
  if (typeof cvViuMonstro === 'function') Nae.gancho('cvViuMonstro', 'vivo.lobos', function (next, h, r, now) { if (!r.rider && (S.vvC || []).some(c => c.h === h.id)) return; return next(h, r, now); }, 46466);
  if (typeof hostTick === 'function') Nae.gancho('hostTick', 'vivo.tique', function (next, ...a) { const r = next(...a), now = now_(); try { const dt = Math.min(0.25, Math.max(0, (now - (S.vvNT || now)) / 1000)); S.vvNT = now; if (S.estate) vvTique(now, dt); } catch (e) { S.vvC = []; console.warn('vivo', e); } return r; }, 46467);
}
/* ---------- quem cerca os viajantes ---------- */
function vvEmbTroca(E, now) { const R = vjRec(), G0 = R.g[E.g], n = G0 && vjGente(G0)[0]; if (!n) return; const V = E.ms.map(i => S.monsters[i]).filter(Boolean), cav = !(E.salt) && V.length >= 2 && dist(n.x, n.y, CENTER, CENTER) > 110 && Math.random() < VIVO.emb.estepe; E.est = cav ? 1 : 0;
  const T0 = cav ? ['estepe', 'estepe'] : ['saltlider', 'saltesc', 'besteiro']; V.forEach((m, k) => { m.type = T0[k] || 'bandit'; m.hp = MON[m.type].hp; m.chefe = k ? 0 : 1; }); if (cav) { for (const m of V.slice(2)) { delete S.monsters[m.id]; E.ms = E.ms.filter(i => i !== m.id); } const B = bdCria('pelotao', E.ms); B.est = 1; } }
function vvEmbTick(E, now, dt) { const V = E.ms.map(i => S.monsters[i]).filter(m => m && m.hp > 0), G0 = vjRec().g[E.g], n = G0 && vjGente(G0)[0]; if (!V.length || !n) return; const luta = V.find(m => m.aggro);
  if (!E.est) { if (luta && !E.bd) { const B = bdCria('pelotao', V.map(m => m.id)); B.salt = 1; B.alvo = luta.aggro; E.bd = B.id; for (const m of V) if (!m.aggro) { m.aggro = luta.aggro; m.waitUntil = 0; } } else if (!luta && E.bd) { for (const m of V) { m.bando = null; m.gp = null; } delete S.bandos[E.bd]; E.bd = null; } return; }
  V.forEach((m, k) => { if (m.aggro || bdFoge(m, now) || now < (m.stunUntil || 0)) return; if (!m.ep) epNovo(m, now); m.homeX = n.x; m.homeY = n.y; if (!m.ep.mont || m.ep.e === 'cai') return; const s = m.ep.gira || 1, th = Math.atan2(m.y - n.y, m.x - n.x) + s * 0.7, R = VIVO.emb.roda; epAnda(m, Math.atan2(n.y + Math.sin(th) * R - m.y, n.x + Math.cos(th) * R - m.x), VIVO.emb.v, dt); m.ep.x = m.x; m.ep.y = m.y; epBits(m); }); }
if (typeof vjEmbosca === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') {
  Nae.gancho('vjEmbosca', 'vivo.bando', function (next, now, forca) { if (S.inv && S.inv.f) return null; const E = next(now, forca); if (E) try { vvEmbTroca(E, now); } catch (e) { console.warn('vivo.emb', e); } return E; }, 46468);
  Nae.gancho('vjEmbTick', 'vivo.bando', function (next, now, dt) { const E = vjRec().emb, P = E && E.est ? E.ms.map(i => S.monsters[i]).filter(m => m && !m.aggro).map(m => [m, m.x, m.y]) : null; const r = next(now, dt); if (P) for (const [m, x, y] of P) { m.x = x; m.y = y; } if (E && vjRec().emb === E) try { vvEmbTick(E, now, dt); } catch (e) { console.warn('vivo.emb', e); } return r; }, 46469);
  Nae.gancho('monsterThink', 'vivo.cerco', function (next, m, players, now, dt) { if (m.vjE && !m.aggro && !m.atk && (m.type === 'estepe' || stE(m.type)) && !bdFoge(m, now)) { if (m.bFer && S.players[m.bFer]) { m.aggro = m.bFer; m.bFer = null; } else return; } return next(m, players, now, dt); }, 146268);
}
