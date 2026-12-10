/* ============================================================
   MAGIA, RODADA 2 — ETAPA 1 (v1.298.0): as regras novas do resumo de 10/12.
   · Invisibilidade (e o Manto de Sombra, que usa o mesmo efeito) esconde o mago também dos outros jogadores: ele some do
     pacote de posições que os outros recebem (server.js), não pode ser escolhido como alvo automático nem por magia de caminho.
   · PvP livre: as magias que agem em jogador valem sempre (já não dependiam da chave de ataque a pessoas). O Dreno de Vida
     num morador ou jogador, dentro da cidade, passa a ser agressão se um guarda vir (como o Arremesso e o Empurrão).
   · Acalmar num jogador (sonho.js): por 3 s ele não ataca — golpes, chutes, flechas, Chamas, evoluções, combinadas e as
     habilidades de dano. Anda, foge e se cura. Levar dano quebra a calma. Fechar o Corpo protege.
   · Criaturas aliadas (elemental e morto erguido) lutam contra tudo:
       alvo, nesta ordem: a ORDEM do mago (lançar a magia da criatura de novo com ela viva, apontando o mouse: não gasta
       mana nem recarga) > o último alvo que o mago acertou nos últimos 5 s (monstro, morador ou jogador) > quem bateu no
       mago nos últimos 5 s > monstro que persegue o mago.
       vida: metade da vida máxima do mago. Golpes corpo a corpo, flechas e as magias de área de outros jogadores acertam
       a criatura; o monstro que ela ataca revida nela. Ao zerar, ela se desfaz.
       Atacar morador ou jogador na cidade é agressão do mago, se um guarda vir.
   · Aulas de Ilusão e Invocação abertas das 8h às 22h; lições ocultas: uma por dia com cada mestra (oculta.js).
   ============================================================ */
const MG2 = { pazAviso: 1500 };
function mg2Invisivel(q) { return !!(q && q.buffs && (q.buffs.iluInv || 0) > now_()); }

/* ---------------- criaturas: alvo, ataque, vida ---------------- */
function invEnt(k, id) { if (k === 'm') { const m = S.monsters && S.monsters[id]; return m && m.hp > 0 ? m : null; } if (k === 'n') { const n = S.npcs && S.npcs[id]; return n && !n.dead ? n : null; } if (k === 'p') { const q = S.players[id]; return q && !q.downed && !q.dev ? q : null; } if (k === 's') { const s = Object.values(invServos()).find(v => v.id === id); return s && s.hp > 0 ? s : null; } return null; }
function invValido(sv, o, k, e) { if (!e || e === o || e === sv) return false; if (k === 's' && e.own === o.id) return false; if ((e.fl || 0) !== (sv.fl || 0)) return false; if (k === 'p' && (!pvpOk(o, e) || (e.duel && e.duel !== o.duel) || mg2Invisivel(e))) return false; if (k === 'm' && (e.alt || 0) > 1) return false; return dist(e.x, e.y, o.x, o.y) <= 9; }
function invAlvo(sv, o, now) { const tenta = (k, id) => { const e = invEnt(k, id); return invValido(sv, o, k, e) ? { k, e } : null; };
  if (sv.ordem) { if (now < sv.ordem.ate) { const r = tenta(sv.ordem.k, sv.ordem.id); if (r) return r; } sv.ordem = null; }
  const U = o._ultAlvo; if (U && now - U.t < INV.lembra) { const r = tenta(U.k, U.id); if (r) return r; }
  let best = null, bt = 0; for (const q of Object.values(S.players)) { const h = q._hitBy; if (q !== o && h && h.k === 'p' && h.id === o.id && now - h.t < INV.lembra && h.t > bt) { const r = tenta('p', q.id); if (r) { best = r; bt = h.t; } } } if (best && (!U || bt >= U.t)) return best;
  const H = o._hitBy; if (H && now - H.t < INV.lembra && (H.k === 'p' || H.k === 'n')) { const r = tenta(H.k, H.id); if (r) return r; }
  if (sv.feridoPor && now - sv.feridoPor.t < INV.lembra) { const r = tenta(sv.feridoPor.k, sv.feridoPor.id); if (r) return r; }
  let alvo = null, bd = 1e9; if ((sv.fl || 0) === 0) for (const m of Object.values(S.monsters || {})) { if (m.hp <= 0 || (m.alt || 0) > 1) continue; const d = dist(m.x, m.y, sv.x, sv.y), dd = dist(m.x, m.y, o.x, o.y); if (dd > 9 || (d > INV.visao && m.aggro !== o.id)) continue; const peso = d - (m.aggro === o.id ? 100 : 0); if (peso < bd) { bd = peso; alvo = m; } }
  return alvo ? { k: 'm', e: alvo } : null; }
function invAtaca(sv, o, A, now) { const mul = sv.k === 'elem' ? INV.elemMul : INV.mortoMul, e = A.e, el0 = o._el; o._el = sv.k === 'elem' ? sv.el : null; S._servoIn = 1;
  try { if (A.k === 'm') { hitMonster(o, e, mul, 0); e._servoAlvo = { id: sv.id, own: sv.own, t: now }; }
    else if (A.k === 's') invFere(e, Math.max(1, Math.round(roll(o, mul).dmg)), { k: 'p', id: o.id, nome: sv.nome });
    else { if (A.k === 'p') e._hitBy = { k: 'p', id: o.id, t: now }; if (typeof estDano === 'function') estDano(e, o, mul); if (inSafe(sv.x, sv.y) && typeof witnessCrime === 'function') witnessCrime(o, sv.x, sv.y, 'assault'); } }
  catch (err) { } finally { S._servoIn = 0; o._el = el0; } }
/* dano numa criatura; by = { k: 'p'|'m', id, nome } */
function invFere(sv, dmg, by) { if (!sv || !(sv.hp > 0) || !(dmg > 0)) return; sv.hp = Math.max(0, sv.hp - dmg); sfx(sv.x, sv.y, '-' + Math.round(dmg), '#ff9a7a'); if (by) sv.feridoPor = { k: by.k, id: by.id, t: now_() };
  if (sv.hp <= 0) { const o = S.players[sv.own]; invSome(sv, 'foi destruído' + (by && by.nome ? ' por ' + by.nome : '')); if (o && by && by.k === 'p' && S.players[by.id] && by.id !== o.id) tell(S.players[by.id], '💥 Você destruiu ' + sv.nome + '.'); } }
function invInimigos(p) { return Object.values(invServos()).filter(sv => sv.own !== p.id && sv.hp > 0 && (sv.fl || 0) === (p.fl || 0)); }
/* o monstro que a criatura ataca revida nela */
function invRevide(now) { for (const m of Object.values(S.monsters || {})) { const A = m._servoAlvo; if (!A || m.hp <= 0 || now - A.t > 4000) continue; const sv = invEnt('s', A.id); if (!sv) { m._servoAlvo = null; continue; } const D = MON[m.type] || {}; if (dist(m.x, m.y, sv.x, sv.y) > INV.revide + (D.rad || 0) || now < (m._revT || 0) || (m.stunUntil || 0) > now || (m.calmUntil || 0) > now) continue;
    m._revT = now + (D.atk || 1300); const dg = D.dmg || [4, 8]; invFere(sv, rint(dg[0], dg[1]), { k: 'm', id: m.id, nome: (D.name || 'um monstro').toLowerCase() }); near(m.x, m.y, { t: 'anim', w: 'm', id: m.id, a: 'attack', ms: 400 }); } }

if (typeof S !== 'undefined' && typeof Nae !== 'undefined' && typeof invTick === 'function') {
  Nae.gancho('invTick', 'magia2.revide', function (next, now) { const r = next(now); try { invRevide(now); } catch (e) { } return r; }, 40200);
  /* o que o mago acertou por último */
  Nae.gancho('hitMonster', 'magia2.ultimo', function (next, p, m, ...a) { try { if (p && m && !S._servoIn && S.players[p.id]) p._ultAlvo = { k: 'm', id: m.id, t: now_() }; } catch (e) { } return next(p, m, ...a); }, 40200);
  Nae.gancho('npcDamage', 'magia2.ultimo', function (next, n, dmg, p, ...a) { try { if (p && n && !S._servoIn && S.players[p.id]) p._ultAlvo = { k: 'n', id: n.id, t: now_() }; } catch (e) { } return next(n, dmg, p, ...a); }, 40200);
  /* golpe corpo a corpo de outro jogador acerta a criatura */
  if (typeof resolvePlayerStrike0 === 'function') Nae.gancho('resolvePlayerStrike0', 'magia2.criatura', function (next, p, A, now) { const r0 = next(p, A, now);
    try { const Hs = A.hit || (A.hit = new Set()); for (const sv of invInimigos(p)) { if (Hs.has('sv' + sv.id) || !inArc(p.x, p.y, A.a, sv.x, sv.y, A.reach, A.arc, 0.4)) continue; Hs.add('sv' + sv.id); invFere(sv, Math.max(1, Math.round(roll(p, (A.c || 0) >= HEAVY ? 1.6 : 1).dmg)), { k: 'p', id: p.id, nome: p.name }); } } catch (e) { console.warn('magia2 golpe', e); }
    return r0; }, 40200);
  /* flechas: entram na lista de alvos como os cavalos (k 'cv'), marcadas com a criatura */
  if (typeof cvAlvos === 'function') { Nae.gancho('cvAlvos', 'magia2.criatura', function (next, A) { const out = next(A).slice(); try { for (const sv of Object.values(invServos())) { if (sv.own === A.by || !(sv.hp > 0) || (sv.fl || 0) !== (A.fl || 0)) continue; out.push({ q: { x: sv.x, y: sv.y, servo: sv }, k: 'cv', r: 0.4, H: 1.6, base: 0 }); } } catch (e) { } return out; }, 40200);
    Nae.gancho('cvFlecha', 'magia2.criatura', function (next, A, shooter, T0, rel, lat) { if (T0 && T0.q && T0.q.servo) { try { const sv = T0.q.servo, dmg = shooter ? Math.round(roll(shooter, Math.max(0.5, Math.min(1.2, A.pow ?? 0.7))).dmg) : 10; invFere(sv, Math.max(1, dmg), shooter ? { k: 'p', id: shooter.id, nome: shooter.name } : null); near(A.x, A.y, { t: 'arrowend', id: A.id }, VIEW_RADIUS + 10); } catch (e) { } return; } return next(A, shooter, T0, rel, lat); }, 40200); }
  /* magias de área (as que acertam moradores pela mesma regra) acertam a criatura de outro mago */
  if (typeof spellNpcs === 'function') Nae.gancho('spellNpcs', 'magia2.criatura', function (next, p, inArea, mult, el, extra, one) { const r = next(p, inArea, mult, el, extra, one); try { if (p && !one && S.players[p.id]) for (const sv of invInimigos(p)) { let dentro = false; try { dentro = inArea(sv); } catch (e) { } if (dentro) invFere(sv, Math.max(1, Math.round(roll(p, mult).dmg)), { k: 'p', id: p.id, nome: p.name }); } } catch (e) { } return r; }, 40200);
  /* invisível: fora da escolha automática de alvo e das magias de caminho */
  if (typeof pplTarget === 'function') Nae.gancho('pplTarget', 'magia2.invisivel', function (next, p, now) { const r = next(p, now); if (r && r.k === 'p' && mg2Invisivel(r.q)) { if (p.pTgt && p.pTgt.id === r.q.id) p.pTgt = null; return null; } return r; }, 40200);
  if (typeof camAlvoEm === 'function') Nae.gancho('camAlvoEm', 'magia2.invisivel', function (next, p, tx, ty, r) { const e = next(p, tx, ty, r); return e && e !== p && S.players[e.id] === e && mg2Invisivel(e) ? null : e; }, 40200);
  /* Dreno de Vida em morador ou jogador, na cidade: agressão se um guarda vir */
  if (typeof CAM_FX !== 'undefined' && CAM_FX.dreno && !CAM_FX.dreno._mg2) { const d0 = CAM_FX.dreno; CAM_FX.dreno = function (p, m, tx, ty, now) { const tinha = p.dreno, r = d0(p, m, tx, ty, now); try { if (r !== false && p.dreno && p.dreno !== tinha && p.dreno.tipo !== 'm' && inSafe(p.x, p.y) && typeof witnessCrime === 'function') witnessCrime(p, p.x, p.y, 'assault'); } catch (e) { } return r; }; CAM_FX.dreno._mg2 = 1; }
  /* Acalmar: sem atacar por 3 s; levar dano quebra */
  const MG2_ATAQUE = new Set(['atk', 'kick', 'loose', 'shoot', 'tskill']), MG2_SKDANO = new Set(['bash', 'whirl', 'double', 'pierce', 'rain', 'ember', 'arcbolt']), MG2_PSKDANO = new Set(['arremesso', 'estouro', 'dreno', 'empurrao', 'sono', 'erguer', 'elemental']);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'magia2.msgs', function (next, from, m) { const p = S.players && S.players[from];
    if (p && m && (p.ocuPaz || 0) > now_()) { const sk = m.t === 'skill' ? (SKILLS[p.cls] || [])[m.i | 0] : null;
      if (MG2_ATAQUE.has(m.t) || (m.t === 'flame' && m.on) || (sk && MG2_SKDANO.has(sk.id)) || (m.t === 'pskill' && MG2_PSKDANO.has(String(m.id))) || m.t === 'servoord') { if (now_() - (p._pazAv || 0) > MG2.pazAviso) { p._pazAv = now_(); tell(p, '🫳 Você está calmo demais para atacar (' + Math.ceil((p.ocuPaz - now_()) / 1000) + ' s).'); } return; } }
    if (p && m && m.t === 'servoord') { try { const sv = invServos()[p.id]; if (!sv) { tell(p, 'Você não tem criatura para mandar.'); return; } const tx = +m.tx, ty = +m.ty; if (!isFinite(tx) || !isFinite(ty)) return; let A = null, bd = 1.8;
        for (const s of invInimigos(p)) { const d = dist(s.x, s.y, tx, ty); if (d < bd) { bd = d; A = { k: 's', e: s }; } }
        const e = camAlvoEm(p, tx, ty, 1.6); if (e && e !== p && dist(e.x, e.y, tx, ty) < bd) A = { k: S.monsters && S.monsters[e.id] === e ? 'm' : S.players[e.id] === e ? 'p' : 'n', e };
        if (!A || !invValido(sv, p, A.k, A.e)) { tell(p, sv.nome + ': aponte o mouse para um alvo a até 9 casas de você.'); return; }
        sv.ordem = { k: A.k, id: A.e.id, ate: now_() + INV.ordemMs }; sfx(A.e.x, A.e.y, '🎯', '#e0c8ff'); tell(p, '🎯 ' + sv.nome + ' vai atrás de ' + (A.k === 'm' ? ((MON[A.e.type] || {}).name || 'o monstro') : A.k === 's' ? A.e.nome : String(A.e.name || '').split(',')[0]) + '.'); } catch (e) { console.warn('servoord', e); } return; }
    return next(from, m); }, 40200);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'magia2.paz', function (next, p, raw, ...a) { const r = next(p, raw, ...a); try { if (p && (p.ocuPaz || 0) > now_() && raw > 0) { p.ocuPaz = 0; tell(p, '🫳 A dor quebrou a calma: você pode atacar de novo.'); } } catch (e) { } return r; }, 40200);
  /* Quebrar Maldição também tira a calma */
  if (typeof CAM_FX !== 'undefined' && CAM_FX.quebra && !CAM_FX.quebra._mg2) { const q0 = CAM_FX.quebra; CAM_FX.quebra = function (p, m, tx, ty, now) { const r = q0(p, m, tx, ty, now); try { if (r !== false) for (const q of Object.values(S.players)) if ((q.ocuPaz || 0) > now && dist(q.x, q.y, tx, ty) < 1.8) q.ocuPaz = 0; if (r !== false && (p.ocuPaz || 0) > now && dist(p.x, p.y, tx, ty) < 1.8) p.ocuPaz = 0; } catch (e) { } return r; }; CAM_FX.quebra._mg2 = 1; }
}

/* ---------------- CLIENTE ---------------- */
if (typeof CAM_ANTES !== 'undefined' && typeof document !== 'undefined') { const ordem = (aim, mw) => { try { const L = G.servos || {}, t = performance.now(); if (G.me && Object.values(L).some(s => s.own === G.me.id && t - s.visto < 1500) && mw) { Net.send({ t: 'servoord', tx: mw.x, ty: mw.y }); return true; } } catch (e) { } return false; };
  for (const id of ['elemental', 'erguer']) { const a0 = CAM_ANTES[id]; CAM_ANTES[id] = function (aim, mw) { if (ordem(aim, mw)) return true; return a0 ? a0(aim, mw) : false; }; } }
