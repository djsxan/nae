// ============================================================
//  CONTROLE (02/12): jogar com controle (Xbox ou qualquer um no padrão do navegador). O controle "aperta" as mesmas teclas
//  e cliques do teclado e do mouse, então tudo funciona igual. Analógico esquerdo anda (como o joystick do celular);
//  analógico direito mira (cursor virtual em volta do herói). Com uma janela aberta (diálogo, loja, mochila, forja, menus),
//  o direcional escolhe, A confirma e B fecha. Segurar View mostra o mapa dos botões.
// ============================================================
const PAD = { dead: 0.22, aimR: 150, trig: 0.45, holdView: 550 };
/* botões no padrão do navegador (Xbox): 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 L3, 11 R3, 12 cima, 13 baixo, 14 esquerda, 15 direita */
const PAD_MAPA = [
  ['Analógico esquerdo', 'andar'], ['Analógico direito', 'mirar (golpe e arco)'], ['LT (segurar)', 'correr · parado, carrega o próximo golpe'],
  ['RT', 'golpe principal (segure para carregar) · no arco: atirar · de mãos nuas: soco'], ['RB', 'próxima barra: Vocação, Arma, Corpo a corpo'], ['X', 'golpe de cima'], ['Y', 'estocada (correndo: avanço)'],
  ['LB (tocar)', 'golpe de baixo'], ['B', 'esquiva'], ['A', 'interagir / falar / pegar (F)'], ['L3', 'sacar ou guardar a arma (G)'], ['R3', 'executar / mirar o mais perto (X)'],
  ['LB + A / B / X / Y / RB', 'espaços 1 a 5 da barra aberta'], ['Direcional ↑ ↓ ← →', 'mochila (I) · tirar/pôr mochila (B) · bandagem · beber (0)'], ['LB + ← / →', 'poção de vida / de mana'], ['LB + R3', 'mago: trocar o conjunto de magias (6)'], ['LT + ↑ → ↓ ←', 'cinto de uso rápido: itens 1, 2, 3 e 4'],
  ['LB + ↑ / ↓', 'mapa (M) / sentar (V)'], ['View', 'painel (TAB) · segurar: este mapa dos botões'], ['Menu', 'menu (Esc)'], ['Em janelas', 'direcional escolhe · A confirma · B fecha']];
if (typeof window !== 'undefined' && typeof document !== 'undefined') (function () {
  let prev = [], arma = {}, on = false, aim = null, viewT = 0, lbUsado = false, foco = -1, focoEl = null, ret = null, lastUI = 0;
  const cv = () => document.getElementById('game');
  const key = (k, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: k, bubbles: true, cancelable: true }));
  const tap = k => { key(k, true); setTimeout(() => key(k, false), 40); };
  const mouse = (btn, down) => { const [x, y] = aimScreen(); const t = cv(); if (!t) return; t.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', { button: btn, clientX: x, clientY: y, bubbles: true, cancelable: true })); };
  const wheel = dy => { const [x, y] = aimScreen(), t = cv(); if (t) t.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, clientX: x, clientY: y, bubbles: true, cancelable: true })); };
  /* centro do herói na tela */
  function heroScreen() { const me = G && G.me; if (!me || typeof iso !== 'function' || !G.view) return [innerWidth / 2, innerHeight / 2]; const p = iso(me.rx ?? me.x, me.ry ?? me.y), s = typeof SCALE !== 'undefined' ? SCALE : 1; return [(p.sx + G.view.ox) * s, (p.sy + G.view.oy - 18 - (me.z || 0) * (typeof FLOOR_PX !== 'undefined' ? FLOOR_PX : 0)) * s]; }
  function aimScreen() { const [hx, hy] = heroScreen(); if (aim) return [hx + aim[0] * PAD.aimR, hy + aim[1] * PAD.aimR]; const me = G && G.me, a = me && isFinite(me.fa) ? me.fa : 0; return [hx + Math.cos(a) * PAD.aimR, hy + Math.sin(a) * PAD.aimR * 0.5]; }
  /* janela aberta: navegação pelos botões */
  function janela() { const vis = el => { if (!el || el.hidden || el.classList.contains('hidden')) return false; const cs = getComputedStyle(el), r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 4 && r.height > 4; };
    const cands = ['dialog', 'tradep', 'pkpanel', 'forjap', 'chestp', 'bankp', 'biz', 'jobboard', 'counterp', 'estate', 'bizhub', 'pause'].map(id => document.getElementById(id)).filter(vis);
    document.querySelectorAll('.gpanel').forEach(el => { if (vis(el) && !cands.includes(el)) cands.push(el); }); return cands[cands.length - 1] || null; }
  function botoes(j) { return [...j.querySelectorAll('button, [data-a], .opt, a[href]')].filter(b => !b.disabled && b.getBoundingClientRect().height > 4 && getComputedStyle(b).visibility !== 'hidden'); }
  function marca(el) { if (focoEl && focoEl !== el) { focoEl.style.outline = focoEl._padOut || ''; } if (el) { if (el !== focoEl) el._padOut = el.style.outline; el.style.outline = '3px solid #ffd060'; el.scrollIntoView && el.scrollIntoView({ block: 'nearest' }); } focoEl = el; }
  function retic() { if (!ret) { ret = document.createElement('div'); ret.id = 'padret'; ret.style.cssText = 'position:fixed;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid rgba(255,220,120,.85);border-radius:50%;pointer-events:none;z-index:35;box-shadow:0 0 6px rgba(0,0,0,.6)'; document.body.appendChild(ret); } return ret; }
  function mapa(show) { let d = document.getElementById('padmapa'); if (!show) { if (d) d.hidden = true; return; } if (!d) { d = document.createElement('div'); d.id = 'padmapa'; d.className = 'gpanel'; d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:84vh;overflow:auto;z-index:45;padding:14px';
      d.innerHTML = '<b>🎮 Controle</b><div class="gp-note" style="margin-bottom:6px">Solte o View para fechar.</div>' + PAD_MAPA.map(([b, f]) => '<div style="display:flex;gap:10px;padding:3px 0;border-top:1px solid rgba(255,255,255,.07)"><span style="min-width:170px;color:#ffd890">' + b + '</span><span>' + f + '</span></div>').join(''); document.body.appendChild(d); } d.hidden = false; }
  window.addEventListener('gamepadconnected', e => { if (typeof showToast === 'function') showToast('🎮 Controle conectado: ' + (e.gamepad.id || '').split('(')[0].trim() + '. Segure View para ver os botões.'); });
  window.addEventListener('gamepaddisconnected', () => { if (typeof G !== 'undefined') G.joy = null; if (ret) ret.style.display = 'none'; if (typeof showToast === 'function') showToast('🎮 Controle desconectado.'); });
  function loop() { requestAnimationFrame(loop); const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === 'standard') : null;   /* v1.307.2: só controle padrão (volante, joystick e afins mandavam andar sozinho) */ if (!gp || typeof G === 'undefined' || !G.started) { if (on) { on = false; G.joy = null; if (ret) ret.style.display = 'none'; } return; }
    const A = arma[gp.index] || (arma[gp.index] = { id: gp.id, b: [], a: [] }); if (A.id !== gp.id) { A.id = gp.id; A.b = []; A.a = []; }   /* botão e alavanca só valem depois de vistos soltos/no centro uma vez */
    const b = i => { const x = gp.buttons[i], v = !!x && (x.pressed || x.value > PAD.trig); if (!v) A.b[i] = 1; return v && !!A.b[i]; }, cur = gp.buttons.map((_, i) => b(i)), down = i => cur[i] && !prev[i], up = i => !cur[i] && prev[i];
    const ax = i => { const v = gp.axes[i] || 0; if (Math.abs(v) < PAD.dead) { A.a[i] = 1; return 0; } return A.a[i] ? v : 0; }, lx = ax(0), ly = ax(1), rx = ax(2), ry = ax(3), now = performance.now();
    if (cur.some(x => x) || lx || ly || rx || ry) on = true; if (!on) { prev = cur; return; }
    /* segurar View: mapa dos botões; tocar: painel (TAB) */
    if (down(8)) viewT = now; if (cur[8] && viewT && now - viewT > PAD.holdView) mapa(true); if (up(8)) { if (now - viewT <= PAD.holdView) tap('Tab'); mapa(false); viewT = 0; }
    if (down(9)) tap('Escape');
    const J = janela();
    if (J) { G.joy = null; const L = botoes(J); if (now - lastUI > 400 && (foco < 0 || !L.includes(focoEl))) foco = 0; lastUI = now;
      const mv = (down(12) || (ly < -0.6 && !prev._ly)) ? -1 : (down(13) || (ly > 0.6 && !prev._ly)) ? 1 : (down(14) ? -1 : down(15) ? 1 : 0);
      if (mv && L.length) foco = (foco + mv + L.length) % L.length; marca(L[foco] || null); if (down(0) && L[foco]) L[foco].click(); if (down(1)) { marca(null); tap('Escape'); }
      cur._ly = Math.abs(ly) > 0.6; prev = cur; if (ret) ret.style.display = 'none'; return; }
    if (focoEl) marca(null);
    /* andar e mirar */
    G.joy = lx || ly ? [lx, ly] : null; if (rx || ry) { const l = Math.hypot(rx, ry); aim = [rx / l, ry / l]; } const [ax2, ay2] = aimScreen(); G.mouseS = [ax2, ay2]; if (typeof screenToWorld === 'function') G.mouseW = screenToWorld(ax2, ay2);
    const r = retic(); r.style.display = 'block'; r.style.left = ax2 + 'px'; r.style.top = ay2 + 'px';
    const lb = cur[4];
    if (down(4)) lbUsado = false;
    if (lb) { const sk = [[0, '1'], [1, '2'], [2, '3'], [3, '4'], [5, '5']]; for (const [i, k] of sk) if (down(i)) { tap(k); lbUsado = true; } if (down(14)) { drinkPot('hp'); lbUsado = true; } if (down(15)) { drinkPot('mp'); lbUsado = true; } if (down(12)) { tap('m'); lbUsado = true; } if (down(13)) { tap('v'); lbUsado = true; } if (down(11)) { tap('6'); lbUsado = true; } }   /* v1.285: LB + R3 troca o conjunto de magias do mago */
    if (up(4) && !lbUsado) tap('z');
    if (!lb) { if (down(0)) key('f', true); if (up(0)) key('f', false); if (down(1)) tap('c'); if (down(2)) barSolta('over', G.me.shea); if (down(3)) barSolta('stab', G.me.shea);
      if (down(5)) barTroca(G.barra + 1); if (cur[6] && (down(12) || down(13) || down(14) || down(15)) && typeof Net !== 'undefined' && typeof ivEu === 'function') Net.send({ t: 'eq', a: 'usa', i: down(12) ? 0 : down(15) ? 1 : down(13) ? 2 : 3 });   /* v1.262: LT + direcional = cinto de uso rápido (↑ 1, → 2, ↓ 3, ← 4) */ else { if (down(12)) tap('i'); if (down(13)) tap('b'); if (down(14)) Net.send({ t: 'band' }); if (down(15)) tap('0'); } }
    if (down(7)) barPrincipal(1); if (up(7)) barPrincipal(0);
    if (down(6)) key('Shift', true); if (up(6)) key('Shift', false);
    if (down(10)) tap('g'); if (down(11) && !lb) tap('x');
    prev = cur; }
  requestAnimationFrame(loop);
})();
