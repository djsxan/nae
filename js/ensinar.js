// ============================================================
//  ENSINAR NA TELA (combate etapa 7, 02/12): o jogo mostra o que está acontecendo na luta, sem precisar ler as regras.
//  - Golpe inimigo vindo em você: o arco aparece no chão (vermelho na preparação; dourado no instante da defesa perfeita).
//  - Combo: o número do elo grande perto do herói.
//  - Fôlego baixo: aviso pulsando ("recue e respire").
//  - Ferimento: na primeira ferida que sangra, o lembrete da bandagem (9).
//  Configurações > Dicas de combate liga e desliga.
// ============================================================
const ENS = { win: 300, near: 7, lowCst: 0.22 };
const dicasOn = () => typeof SET === 'undefined' || SET.dicas !== '0';
/* arcos dos golpes de monstros e NPCs que vêm na direção do herói */
function drawEnemyArcs(ctx, now) { if (!dicasOn() || typeof G === 'undefined' || !G.me || !G.started) return; const me = G.me, ox = G.view.ox, oy = G.view.oy;
  const um = (e) => { const A = e.anim; if (!A || !/^atk_/.test(A.a) || !A.W || e.type === 'estepe' || (typeof dsE === 'function' && dsE(e.type)) /* v1.419: desertores: o golpe se lê só pelo corpo */ || e.dieAt || e.npDead || e.npDown) return; const t = now - A.t0; if (t < 0 || t > A.W) return; const ex = e.rx ?? e.x, ey = e.ry ?? e.y;
    if (Math.hypot(ex - me.x, ey - me.y) > ENS.near) return; const tx = A.tx ?? me.x, ty = A.ty ?? me.y; if (Math.hypot(tx - me.x, ty - me.y) > 1.8) return;   /* só o que vem em você */
    const k = A.a.slice(4), B = (typeof STRIKES !== 'undefined' && STRIKES[k]) || { reach: 1.5, arc: 0.6 }, a = isFinite(A.ang) ? A.ang : Math.atan2(ty - ey, tx - ex), R = A.reach || B.reach * 1.05, arc = A.arc || B.arc;
    const left = A.W - t, gold = left <= ENS.win, prog = Math.min(1, t / A.W), P = (ang, r) => { const p = iso(ex + Math.cos(ang) * r, ey + Math.sin(ang) * r); return [p.sx + ox, p.sy + oy]; };
    ctx.save(); const col = gold ? '255,210,90' : '230,60,45'; ctx.beginPath(); const c0 = P(0, 0); ctx.moveTo(c0[0], c0[1]); for (let s = 0; s <= 14; s++) { const q = P(a - arc + 2 * arc * s / 14, R); ctx.lineTo(q[0], q[1]); } ctx.closePath();
    ctx.fillStyle = 'rgba(' + col + ',' + (gold ? 0.32 + 0.18 * Math.sin(now / 40) : 0.08 + 0.2 * prog) + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(' + col + ',0.9)'; ctx.lineWidth = gold ? 1.6 : 1; ctx.stroke();
    if (gold) { const m = P(a, R * 0.55); ctx.font = '600 4.4px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(20,14,8,.8)'; ctx.fillText('ESQUIVE', m[0] + 0.4, m[1] + 0.4); ctx.fillStyle = '#ffe7a0'; ctx.fillText('ESQUIVE', m[0], m[1]); }
    ctx.restore(); };
  for (const id in G.monsters) um(G.monsters[id]); for (const id in G.npcs) um(G.npcs[id]); }
/* combo, fôlego baixo e ferimento: avisos discretos no canto */
if (typeof document !== 'undefined') { let lastN = 0, bleedT = 0;
  setInterval(() => { try { if (!dicasOn() || !G || !G.started || !G.me) return; const me = G.me; let el = document.getElementById('ensina'); if (!el) { el = document.createElement('div'); el.id = 'ensina'; el.style.cssText = 'position:fixed;left:50%;bottom:150px;transform:translateX(-50%);font:600 15px Georgia,serif;color:#ffe7a0;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7);pointer-events:none;z-index:31;text-align:center'; document.body.appendChild(el); }
    const now = performance.now(), P = G.predAtk, msgs = [];
    if (P && P.n >= 2 && now - P.t0 < 900) { msgs.push('<span style="font-size:' + (18 + P.n * 4) + 'px">' + P.n + 'x</span>'); if (P.n !== lastN) lastN = P.n; } else lastN = 0;
    const mx = typeof stamMax === 'function' ? stamMax() : 400, c = G.cst ?? G.stam ?? mx, luta = (P && now - P.t0 < 8000) || G.parrying; if (c / mx < ENS.lowCst && luta) msgs.push('<span style="color:#f0a060;opacity:' + (0.55 + 0.45 * Math.abs(Math.sin(now / 300))) + '">Fôlego baixo: recue e respire</span>');
    const sang = me.bleed && Object.values(me.bleed).some(v => v > 0); if (sang && !bleedT) bleedT = now; if (!sang) bleedT = 0; if (sang && now - bleedT < 6000) msgs.push('<span style="color:#f07060">Sangrando: bandagem no 9</span>');
    el.innerHTML = msgs.join('<br>'); } catch (e) { } }, 120); }
