/* Coliseu, Grandes Jogos (v1.403.0): no domingo os jogos são Grandes Jogos. Prêmios em dobro (contratos, caçada e feras
   abatidas) e a LÂMINA GIRATÓRIA: uma barra de duas lâminas sobe do alçapão do centro da arena e gira enquanto um jogador
   luta (contrato, desafio entre jogadores ou caçada). Ciclo: aviso (o eixo brilha e as lâminas sobem, 2 s), gira (14 s),
   parada (9 s). Quem estiver na linha das lâminas leva 18 (no máximo uma vez a cada 1,2 s); feras também. Gladiadores da
   casa conhecem o ritmo e pulam por cima. Fora do Coliseu e no subsolo a lâmina não aparece. */
const COLL = { r: 5.2, hub: 0.55, larg: 0.42, w: 1.6, aviso: 2000, gira: 14000, para: 9000, dano: 18, cd: 1200, mult: 2 };
function colGrandes() { if (S.colGrandesForca != null) return !!S.colGrandesForca; return !!(S.colEv && S.colEv.grandes); }
function colMult() { return colGrandes() ? COLL.mult : 1; }
function colLamEnvia(L) { const [cx, cz] = colCentro(); near(cx, cz, { t: 'colLam', f: L ? L.f : 'off', a: L ? +L.a.toFixed(3) : 0, w: COLL.w, x: cx, y: cz, r: COLL.r, av: COLL.aviso }, 45); }
function colLamFase(L, f, now) { L.f = f; L.t = now + (f === 'aviso' ? COLL.aviso : f === 'gira' ? COLL.gira : COLL.para); colLamEnvia(L); }
function colLamina(Lu, now, dt) {
  const [cx, cz] = colCentro(); let L = S.colLam;
  if (!L) { L = S.colLam = { a: Math.random() * Math.PI, hit: {} }; colLamFase(L, 'aviso', now); sfx(cx, cz, 'A lâmina sobe do chão!', '#e0a060', 0, true);
    for (const p of colLamAlvos(Lu)) if (p.id) tell(p, 'A lâmina sobe! Longe dela quando gira.'); }
  if (now >= L.t) colLamFase(L, L.f === 'aviso' ? 'gira' : L.f === 'gira' ? 'parada' : 'aviso', now);
  if (L.f !== 'gira') return; L.a = (L.a + COLL.w * dt) % (Math.PI * 2);
  const ux = Math.cos(L.a), uy = Math.sin(L.a);
  for (const q of colLamAlvos(Lu)) { const dx = q.x - cx, dy = q.y - cz, d = Math.hypot(dx, dy); if (d < COLL.hub * 0.5 || d > COLL.r + 0.25) continue;
    if (Math.abs(dx * uy - dy * ux) > COLL.larg) continue; const k = q.id; if (now - (L.hit[k] || 0) < COLL.cd) continue; L.hit[k] = now;
    if (S.players[q.id]) damagePlayer(q, COLL.dano, { id: 'arena', x: cx, y: cz, name: 'A lâmina giratória' }); else { q.hp -= COLL.dano; if (q.hp <= 0) { const cac = Lu.jog ? Lu.jog.map(id => S.players[id]).filter(c => c && !Lu.fora.includes(c.id)).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0] : null; if (cac && typeof killMonster === 'function') killMonster(q, cac, 0); else { delete S.monsters[q.id]; near(q.x, q.y, { t: 'mdie', id: q.id, d: 0 }, 45); } } }   /* a fera morta pela lâmina conta para o caçador mais perto (killMonster sem jogador quebrava) */
    sfx(q.x, q.y, 'Lâmina!', '#ff7050', 0); if (typeof colGritos === 'function') colGritos(0.6); }
}
function colLamAlvos(Lu) { const P = Lu.tipo === 'caca' ? Lu.jog.filter(id => !Lu.fora.includes(id)).map(id => S.players[id]) : Lu.tipo === 'pvp' ? [Lu.A, Lu.B] : [Lu.A];
  const L = P.filter(p => p && p.colLuta && !p.downed); if (Lu.tipo === 'caca' && typeof colFeras === 'function') for (const m of colFeras(Lu)) L.push(m); return L; }
function colLamDesliga() { if (S.colLam) { S.colLam = null; colLamEnvia(null); } }
Nae.gancho('colLutaTick', 'coliseu.lamina', function (next, now, dt) { const r = next(now, dt), Lu = S.colLuta;
  if (Lu && Lu.fase === 'luta' && (Lu.tipo === 'pl' || Lu.tipo === 'pvp' || Lu.tipo === 'caca') && colGrandes()) { try { colLamina(Lu, now, dt || 0.1); } catch (e) { console.warn('colLamina', e && e.stack); } } else colLamDesliga();
  return r; }, 46056);
if (typeof colComeca === 'function') Nae.gancho('colComeca', 'coliseu.grandes', function (next, now) { const r = next(now);
  if (S.colEv) { S.colEv.grandes = S.colGrandesForca != null ? !!S.colGrandesForca : (typeof calDia === 'function' && typeof CAL !== 'undefined' && calDia().dow === CAL.domingo.dia);
    if (S.colEv.grandes && typeof sys === 'function') sys('Hoje são os GRANDES JOGOS no Coliseu: prêmios em dobro e a lâmina giratória na arena.'); }
  return r; }, 46057);
if (typeof colTermina === 'function') Nae.gancho('colTermina', 'coliseu.lamina', function (next, now) { colLamDesliga(); return next(now); }, 46058);
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.lanista) NPC_DIALOG.lanista.greet = (NPC_DIALOG.lanista.greet || '') + ' Aos domingos são os Grandes Jogos: prêmio em dobro, e a lâmina gira no meio da areia.';

/* ---------------- CLIENTE ---------------- */
if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'coliseu.lamina', function (next, m) { if (m && m.t === 'colLam') { G.colLam = m.f === 'off' ? null : Object.assign({}, m, { rt: performance.now() }); return; } return next(m); }, 46059);
function colLamDesenha(ctx, ox, oy, now) {
  const L = G.colLam, me = G.me; if (!L || !me || (me.fl || 0) < 0 || typeof colDentro !== 'function' || !colDentro(me.x, me.y)) return;
  const t = performance.now() - L.rt, a = L.a + (L.f === 'gira' ? L.w * t / 1000 : 0), sobe = L.f === 'aviso' ? Math.min(1, t / L.av) : 1, R = L.r * sobe;
  const P = (dx, dy, z) => { const s = tileW(L.x + dx, L.y + dy, z); return [s.x + ox, s.y + oy]; }, H = 9 * sobe;
  ctx.save();
  /* sombra e rastro no chão */
  if (L.f === 'gira') for (let k = 3; k >= 1; k--) { const b = a - k * 0.13; ctx.strokeStyle = 'rgba(220,230,240,' + (0.12 * (4 - k) / 3) + ')'; ctx.lineWidth = 5; ctx.beginPath(); const p1 = P(Math.cos(b) * -R, Math.sin(b) * -R, H), p2 = P(Math.cos(b) * R, Math.sin(b) * R, H); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 6; ctx.beginPath(); { const p1 = P(Math.cos(a) * -R, Math.sin(a) * -R, 0), p2 = P(Math.cos(a) * R, Math.sin(a) * R, 0); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); } ctx.stroke();
  /* as duas lâminas: aço com fio claro, mais largas no meio */
  for (const s of [1, -1]) { const ux = Math.cos(a) * s, uy = Math.sin(a) * s, vx = -uy, vy = ux, w0 = 0.16, w1 = 0.05;
    const q = [P(ux * 0.3 + vx * w0, uy * 0.3 + vy * w0, H), P(ux * R * 0.65 + vx * 0.2, uy * R * 0.65 + vy * 0.2, H), P(ux * R, uy * R, H), P(ux * R * 0.7 - vx * w1, uy * R * 0.7 - vy * w1, H), P(ux * 0.3 - vx * w0, uy * 0.3 - vy * w0, H)];
    const g = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); g.addColorStop(0, '#6d747c'); g.addColorStop(0.6, L.f === 'parada' ? '#9aa1a8' : '#d9e0e6'); g.addColorStop(1, '#f4f7fa');
    ctx.fillStyle = g; ctx.strokeStyle = '#2b2f33'; ctx.lineWidth = 1.2; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.stroke(); }
  /* eixo de bronze sobre o alçapão; no aviso brilha em vermelho */
  const c = P(0, 0, 0), c2 = P(0, 0, H + 3), pulso = L.f === 'aviso' ? 0.5 + 0.5 * Math.sin(t / 90) : 0;
  ctx.fillStyle = '#3a2c1c'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 15, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a30'; ctx.fillRect(c[0] - 4, c2[1], 8, c[1] - c2[1]); ctx.fillStyle = '#b8894a'; ctx.beginPath(); ctx.ellipse(c2[0], c2[1], 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  if (pulso) { ctx.strokeStyle = 'rgba(255,80,40,' + (0.35 + 0.5 * pulso) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c[0], c[1], 18 + 6 * pulso, 9 + 3 * pulso, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (L.f === 'gira' && Math.random() < 0.25 && typeof spawnPart === 'function') { const e = P(Math.cos(a) * R, Math.sin(a) * R, H); try { spawnPart('sparkle', e[0] - ox, e[1] - oy, { color: 'rgba(255,230,180,A)', life: 260 }); } catch (e2) { } }
  ctx.restore();
}
/* entra na fila de desenho do Coliseu com a profundidade do centro da arena: quem está atrás fica atrás, e a arquibancada da frente cobre */
const COLL_IT = { k: 0, d: 0, ox: 0, oy: 0, fig(ctx) { try { colLamDesenha(ctx, this.ox, this.oy, performance.now()); } catch (e) { } } };
if (typeof colItens === 'function') Nae.gancho('colItens', 'coliseu.lamina', function (next, items, ox, oy, vw, vh) { const r = next(items, ox, oy, vw, vh); const L = G.colLam; if (L) { COLL_IT.d = L.x + L.y + 0.2; COLL_IT.ox = ox; COLL_IT.oy = oy; items.push(COLL_IT); } return r; }, 46059);
