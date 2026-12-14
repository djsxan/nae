// ============================================================
//  LISTA 39 (14/12, v1.336.0): medidor de FPS, soltar o alvo e arrastar coisas para as costas.
//   · Medidor de FPS: Configurações > Medidor de FPS (desligado, só FPS, ou detalhado: tempo do pior quadro e resposta do anfitrião).
//   · Alvo: uma etiqueta no alto mostra quem está selecionado, com um X. Esc solta o alvo antes de abrir o menu. O ataque
//     automático só bate em gente com o botão "Pessoas" ligado, em todas as vocações. O anfitrião é avisado quando o alvo
//     some da tela; antes ele podia continuar valendo lá.
//   · Inventário: soltar no espaço Costas uma capa, mochila dobrada, arma ou ferramenta faz o que se espera.
// ============================================================
/* ---------- alvo ---------- */
function l39SoltaAlvo() { if (typeof G === 'undefined') return false; const tinha = !!G.pTarget || !!(G.alvoMeu && G.target); if (!tinha) return false; if (G.pTarget) barPessoa(null); if (G.alvoMeu) { G.alvoMeu = 0; setTarget(null); }
  if (G.barCaminho && G.path === G.barCaminho) { G.path = null; G.pathGoal = null; } G.barCaminho = null; l39Alvo(); return true; }
function l39Nome() { if (G.pTarget) { const T = G.pTarget, e = T.k === 'p' ? G.players[T.id] : G.npcs[T.id]; return e ? String(e.name || T.name || 'morador').split(',')[0] : ''; } const m = G.alvoMeu && G.target && G.monsters[G.target]; return m && !m.dieAt ? (MON[m.type] || {}).name || '' : ''; }
function l39Alvo() { if (typeof document === 'undefined') return; let d = document.getElementById('alvochip'); const n = G.started && G.me ? l39Nome() : ''; if (!n) { if (d) d.hidden = true; return; }
  if (!d) { d = document.createElement('div'); d.id = 'alvochip'; d.innerHTML = '<span></span><button type="button" aria-label="Soltar o alvo" title="Soltar o alvo (Esc)">✕</button>'; d.querySelector('button').onclick = ev => { ev.stopPropagation(); l39SoltaAlvo(); }; document.body.appendChild(d); }
  const t = 'Alvo: ' + n; if (d.firstChild.textContent !== t) d.firstChild.textContent = t; d.hidden = false; }
/* o alvo que sumiu da tela (longe, caído, em outro andar) também é solto no anfitrião */
function l39Sinc() { const at = G.pTarget ? G.pTarget.k + G.pTarget.id : ''; if (!at && G._ptUlt) Net.send({ t: 'ptarget', k: '', id: '' }); G._ptUlt = at; }

/* ---------- medidor de FPS ---------- */
const L39F = { ult: 0, n: 0, t0: 0, pior: 0, ping: null, pt: 0 };
function l39Quadro(now) { const F = L39F; if (F.ult) { const d = now - F.ult; if (d > F.pior) F.pior = d; } F.ult = now; F.n++; if (!F.t0) F.t0 = now; if (now - F.t0 < 500) return; F.fps = Math.round(F.n * 1000 / (now - F.t0)); F.piorV = Math.round(F.pior); F.n = 0; F.pior = 0; F.t0 = now; l39Fps(); }
function l39Fps(forca) { if (typeof document === 'undefined') return; const m = String(SET.fps || '0'); let d = document.getElementById('fpsm'); if (m === '0') { if (d) d.hidden = true; return; } if (!d) { d = document.createElement('div'); d.id = 'fpsm'; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d); } d.hidden = false;
  const f = L39F.fps; if (f == null) { d.textContent = '… FPS'; return; } d.className = f >= 50 ? 'bom' : f >= 30 ? 'medio' : 'ruim'; let t = f + ' FPS';
  if (m === '2') { t += ' · pior quadro ' + L39F.piorV + ' ms'; const r = typeof Net !== 'undefined' && G.started ? (Net.isHost ? 'você é o anfitrião' : L39F.ping != null ? 'resposta ' + L39F.ping + ' ms' : '') : ''; if (r) t += ' · ' + r; } d.textContent = t; }

if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof G !== 'undefined' && typeof Nae !== 'undefined') {
  const st = document.createElement('style'); st.textContent = '#fpsm{position:fixed;left:50%;top:calc(6px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:60;padding:2px 10px;border-radius:9px;background:rgba(12,9,6,.72);font:600 13px "Alegreya Sans",sans-serif;font-variant-numeric:tabular-nums;color:#cfe6b4;pointer-events:none;white-space:nowrap}#fpsm.medio{color:#f0d070}#fpsm.ruim{color:#ff9070}' +
    '#alvochip{position:fixed;left:50%;top:calc(34px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:26;display:flex;align-items:center;gap:8px;padding:3px 4px 3px 12px;border-radius:12px;background:rgba(40,12,9,.86);border:1px solid #a83a2a;color:#ffdcd0;font:600 14px "Alegreya Sans",sans-serif;white-space:nowrap}#alvochip[hidden],#fpsm[hidden]{display:none}#alvochip button{min-width:28px;min-height:28px;border:0;border-radius:9px;background:rgba(255,255,255,.1);color:inherit;font:inherit;cursor:pointer}#alvochip button:hover{background:rgba(255,255,255,.22)}body.touch #alvochip button{min-width:40px;min-height:40px}'; document.head.appendChild(st);
  const q = now => { try { if (String(SET.fps || '0') !== '0') l39Quadro(now); else L39F.ult = L39F.t0 = 0; } catch (e) { } requestAnimationFrame(q); }; requestAnimationFrame(q);
  for (const b of document.querySelectorAll('#pz-fps button')) b.addEventListener('click', () => { SET.fps = b.dataset.f; saveSettings(); applySettings(); });
  setInterval(() => { try { l39Alvo(); if (!G.started) return; l39Sinc(); const now = Date.now(); if (String(SET.fps) === '2' && !Net.isHost && now - L39F.pt > 2000) { L39F.pt = now; L39F.t9 = performance.now(); Net.send({ t: 'ping' }); } } catch (e) { } }, 200);
  if (typeof clientOnServer === 'function') Nae.gancho('clientOnServer', 'lista39.ping', function (next, m, ...r) { if (m && m.t === 'pong' && L39F.t9) { L39F.ping = Math.round(performance.now() - L39F.t9); L39F.t9 = 0; } return next(m, ...r); }, 39010);
  /* clicar numa pessoa com o automático ligado não é mais ordem de ataque: avisa */
  if (typeof barPessoa === 'function') { const _bp39 = barPessoa; barPessoa = function (t) { const r = _bp39.apply(this, arguments); try { l39Alvo(); if (t && G.autoAtk && !G.pplAuto) { if (typeof pplBtnSync === 'function') pplBtnSync(); showToast('O ataque automático não bate em gente. Para isso, ligue o botão ⚔ Pessoas. Esc solta o alvo.'); } } catch (e) { } return r; }; }
  /* arrastar para as costas e para a mochila */
  const costas = k => { const L = LOOT[k] || {}; if (CLOAK_BY_ITEM[k]) { if (G.me.ck !== CLOAK_BY_ITEM[k]) Net.send({ t: 'use', k }); return; } if (L.pack) { Net.send({ t: 'pkt', a: 'veste', k }); return; } const w = vsArmaDe(k); if (w) { Net.send({ t: 'eq', a: 'poe', s: 'armas', i: 99, k: w }); return; } if (L.tool) { Net.send({ t: 'eq', a: 'poe', s: 'ferr', i: 99, k }); return; } showToast('Nas costas vão capas, mochilas, armas e ferramentas.'); };
  if (typeof invqTela === 'function') Nae.gancho('invqTela', 'lista39.costas', function (next, f) { const r = next(f); try { for (const s of ['costas', 'mochila']) { const el = document.querySelector('#inv-eq [data-iq="' + s + '"]'); if (!el) continue; el.ondragover = ev => { if (G.pc5Drag) ev.preventDefault(); }; el.ondrop = ev => { const k = G.pc5Drag; if (!k) return; ev.preventDefault(); G.pc5Drag = null; if (s === 'mochila' && !(LOOT[k] || {}).pack) { showToast('Isso já está na mochila.'); return; } costas(k); setTimeout(() => { try { updateInv(); } catch (e) { } }, 400); }; } } catch (e) { } return r; }, 90010);
}
