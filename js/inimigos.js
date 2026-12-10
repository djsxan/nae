/* ============================================================
   INIMIGOS MAGOS (v1.290.0) — repaginada da magia, etapa 6: o xamã orc e a bruxa do pântano.
   · Xamã Orc (acampamento orc): Faíscas (avisa 0,7 s e queima quem ficou no lugar), Pele de Pedra num aliado (6 s, 45% menos
     dano) e um Totem que cura os orcs em 4 casas por 12 s.
   · Bruxa do Pântano (Salinas Podres): frasco de veneno (envenena), Lodaçal (poça de 3 casas por 8 s: enlameia e deixa
     lento) e Sono (avisa 0,9 s; quem ficou a até 6 casas dorme 3 s).
   · As magias deles seguem as regras do jogador: o Selo cala, o Espelho Arcano devolve (Faíscas, veneno e Sono), o Dissipar
     apaga o totem e a poça, e os estados reagem (o veneno com fogo vira nuvem tóxica, a lama com frio prende).
   Os dois reaproveitam o corpo do orc e do bandido, com roupa própria.
   ============================================================ */
const INI = { cd: { faiscas: 5500, pedra: 14000, totem: 26000, veneno: 6000, lama: 16000, sono: 18000 }, alc: 7.5 };
if (typeof MON !== 'undefined') { MON.orcshaman = { name: 'Xamã Orc', hp: 150, dmg: [8, 16], xp: 135, gold: [14, 28], speed: 2.0 * 0.75, atk: 1500, aggro: 8, base: 'orc', mago: 'xama' };
  MON.swampwitch = { name: 'Bruxa do Pântano', hp: 130, dmg: [6, 12], xp: 145, gold: [16, 32], speed: 1.9 * 0.75, atk: 1500, aggro: 8, base: 'bandit', mago: 'bruxa' };
  if (typeof MON_TYPES !== 'undefined') for (const k of ['orcshaman', 'swampwitch']) if (!MON_TYPES.includes(k)) MON_TYPES.push(k); }
if (typeof MON_LOOK !== 'undefined' && typeof tone === 'function') { MON_LOOK.orcshaman = () => ({ skin: tone('#5e7f42'), hair: tone('#d8d0b8'), armor: 'robe', body: tone('#5a1a14'), body2: tone('#2a1408'), accent: tone('#d8a028'), legs: tone('#3d2b1a'), boots: tone('#27180d'), trim: tone('#d8c070'), head: 'horned', headTone: tone('#d8d0b8'), weapon: 'staff', capeTone: tone('#3a1a14') });
  MON_LOOK.swampwitch = () => ({ skin: tone('#9ab08a'), hair: tone('#c8c8c0'), hairStyle: 'long', armor: 'robe', body: tone('#22301c'), body2: tone('#141c10'), accent: tone('#7a9a3a'), legs: tone('#1c2416'), boots: tone('#141410'), trim: tone('#5a7a2a'), head: 'hood', headTone: tone('#1a2414'), weapon: 'staff', capeTone: tone('#1a2414') });
  if (typeof MON_SCALE !== 'undefined') { MON_SCALE.orcshaman = 1.12; MON_SCALE.swampwitch = 0.96; } }
if (typeof BASTIONS !== 'undefined') { const o = BASTIONS.find(c => c.id === 'orc'), s = BASTIONS.find(c => c.id === 'pools'); if (o && o.mons && !o.mons.orcshaman) o.mons.orcshaman = 2; if (s && s.mons && !s.mons.swampwitch) s.mons.swampwitch = 2; }

/* ---------------- ANFITRIÃO ---------------- */
function iniFala(m, txt, cor) { sfx(m.x, m.y, txt, cor || '#e0c8ff'); }
function iniEspelho(p, m) { if (!(p.buffs && (p.buffs.espelho || 0) > now_())) return false; p.buffs.espelho = 0; sfx(p.x, p.y, '🪞 devolveu!', '#cfe0ff', 0, true); return true; }
function iniLanca(m, d, tgt, now) { const dd = dist(m.x, m.y, tgt.x, tgt.y), C = INI.cd; m.iniCd = m.iniCd || {}; const pronto = k => now >= (m.iniCd[k] || 0); if (now < (m.iniT || 0) || dd > INI.alc) return false; if (typeof camNoSelo === 'function' && camNoSelo(m)) { if (now > (m.iniSeloT || 0)) { m.iniSeloT = now + 2000; iniFala(m, '🔒 calado pelo Selo'); } return false; }
  const usa = k => { m.iniCd[k] = now + C[k] * (0.85 + Math.random() * 0.3); m.iniT = now + 1800; m.nextAtk = Math.max(m.nextAtk || 0, now + 900); anim('m', m, 'bite', tgt.x, tgt.y); };
  if (d.mago === 'xama') {
    if (pronto('totem') && m.hp < MON[m.type].hp * 0.8) { usa('totem'); S.totens = S.totens || []; S.totens.push({ k: 'totem', x: m.x, y: m.y, fl: 0, r: 4, by: m.id, until: now + 12000, t: now }); iniFala(m, '🗿 totem de cura', '#7ad88a'); near(m.x, m.y, { t: 'camfx', k: 'totem', x: m.x, y: m.y, r: 4, ms: 12000 }); return true; }
    if (pronto('pedra')) { let al = null, bd = 5; for (const q of Object.values(S.monsters)) { if (q === m || q.hp <= 0 || (q.stoneUntil || 0) > now || !/^orc|goblin/.test(q.type)) continue; const dq = dist(q.x, q.y, m.x, m.y); if (dq < bd && q.aggro) { bd = dq; al = q; } } if (al) { usa('pedra'); al.stoneUntil = now + 6000; iniFala(al, '🪨 pele de pedra', '#c8c0b0'); return true; } }
    if (pronto('faiscas') && dd > 1.5) { usa('faiscas'); const tx = tgt.x, ty = tgt.y; iniFala(m, '✦ Faíscas!', '#ff8a3a'); near(tx, ty, { t: 'camfx', k: 'aviso', x: tx, y: ty, r: 1.2, ms: 700 });
      setTimeout(() => { if (!S.monsters[m.id] || m.hp <= 0 || tgt.downed || !S.players[tgt.id]) return; near(tx, ty, { t: 'evofx', id: tgt.id, x: tx, y: ty, k: 'bolt', ms: 350 }, VIEW_RADIUS + 4); if (dist(tgt.x, tgt.y, tx, ty) > 1.25) { sfx(tx, ty, 'desviou!', '#d8ecf4'); return; }
        if (iniEspelho(tgt, m)) { tgt._el = 'fire'; hitMonster(tgt, m, 1.2, 0); tgt._el = null; return; } damagePlayer(tgt, Math.round(rint(d.dmg[0], d.dmg[1]) * 1.1 * MON_DMG_K), m, 0); if (typeof estRecebe === 'function' && !tgt.downed) estRecebe(tgt, 'fogo', null); }, 700); return true; } }
  else if (d.mago === 'bruxa') {
    if (pronto('sono') && dd < 5) { usa('sono'); iniFala(m, '💤 Sono…', '#b8a8e8'); setTimeout(() => { if (!S.monsters[m.id] || m.hp <= 0 || !S.players[tgt.id] || tgt.downed) return; if (dist(tgt.x, tgt.y, m.x, m.y) > 6) { sfx(tgt.x, tgt.y, 'escapou do sono', '#d8ecf4'); return; } if (iniEspelho(tgt, m)) { m.stunUntil = now_() + 8000; m.atk = null; iniFala(m, '💤 dormiu', '#b8a8e8'); return; } tgt.stunUntil = Math.max(tgt.stunUntil || 0, now_() + 3000); sfx(tgt.x, tgt.y, '💤 dormindo', '#b8a8e8', 0, true); tell(tgt, '💤 A bruxa pôs você para dormir por 3 segundos.'); sendStat(tgt); }, 900); return true; }
    if (pronto('lama')) { usa('lama'); S.lamas = S.lamas || []; S.lamas.push({ k: 'lama', x: tgt.x, y: tgt.y, fl: 0, r: 3, by: m.id, until: now + 8000, t: now }); iniFala(m, '🟤 Lodaçal', '#a8855a'); near(tgt.x, tgt.y, { t: 'camfx', k: 'lama', x: tgt.x, y: tgt.y, r: 3, ms: 8000 }); return true; }
    if (pronto('veneno') && dd > 1.5) { usa('veneno'); const tx = tgt.x, ty = tgt.y, ms = 320 + dd * 75; near(m.x, m.y, { t: 'throwfx', o: O.ROCK, fx: m.x, fy: m.y, tx, ty, ms, big: 0 }); iniFala(m, '☠ frasco!', '#9ad84a');
      setTimeout(() => { if (!S.monsters[m.id] || !S.players[tgt.id] || tgt.downed) return; if (dist(tgt.x, tgt.y, tx, ty) > 1.2) { sfx(tx, ty, 'desviou!', '#d8ecf4'); return; } if (iniEspelho(tgt, m)) { if (typeof estPoe === 'function') estPoe(m, 'poison', 0, tgt); return; } damagePlayer(tgt, Math.round(rint(d.dmg[0], d.dmg[1]) * 0.6 * MON_DMG_K), m, 0); if (typeof estPoe === 'function' && !tgt.downed) estPoe(tgt, 'poison', 0, null); }, ms); return true; } }
  return false; }
function iniTick(now) { if (now - (S.iniT || 0) < 1000) return; S.iniT = now;
  if (S.totens && S.totens.length) { S.totens = S.totens.filter(f => f.until > now && S.monsters[f.by]); for (const f of S.totens) for (const q of Object.values(S.monsters)) { if (q.hp <= 0 || !/^orc|goblin/.test(q.type) || dist(q.x, q.y, f.x, f.y) > f.r) continue; const mx = (q.maxHp || MON[q.type].hp); if (q.hp < mx) { q.hp = Math.min(mx, q.hp + Math.max(1, Math.round(MON[q.type].hp * 0.04))); sfx(q.x, q.y, '+', '#7ad88a'); } } }
  if (S.lamas && S.lamas.length) { S.lamas = S.lamas.filter(f => f.until > now); for (const f of S.lamas) for (const p of Object.values(S.players)) { if (p.downed || p.dev || (p.fl || 0) || dist(p.x, p.y, f.x, f.y) > f.r) continue; p.slowUntil = Math.max(p.slowUntil || 0, now + 1500); if (typeof estPoe === 'function') estPoe(p, 'mud', 1500, null); sendStat(p); } } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof monsterThink === 'function') Nae.gancho('monsterThink', 'inimigos.magos', function (next, m, players, now, dt) { try { const d = MON[m.type]; if (d && d.mago && m.hp > 0 && !(now < (m.stunUntil || 0))) { let tgt = m.aggro && S.players[m.aggro]; if (!tgt || tgt.downed) { let bd = INI.alc; for (const p of players) { if (!p || p.downed || p.dev || (p.fl || 0)) continue; const dd = dist(p.x, p.y, m.x, m.y); if (dd < bd) { bd = dd; tgt = p; } } } if (tgt && !tgt.downed && !tgt.dev) iniLanca(m, d, tgt, now); } } catch (e) { } return next(m, players, now, dt); }, 39510);
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'inimigos.pedra', function (next, p, m, mult, delay) { if (m && (m.stoneUntil || 0) > now_()) mult = (mult || 1) * 0.55; return next(p, m, mult, delay); }, 39230);
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'inimigos.tick', function (next, now) { const r = next(now); try { iniTick(now_()); } catch (e) { } return r; }, 39510);
}
