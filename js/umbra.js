/* ============================================================
   UMBRAMANTE (v1.294.0) — repaginada da magia, etapa 10: o terceiro caminho oculto, ensinado pela Dona Dorvina.
   · Passo Sombrio (1ª lição; 12 de mana, 8 s): salta até 8 casas, para onde está o mouse, entre sombras: à noite (das 19h30
     às 5h30) na rua, ou a qualquer hora dentro de um prédio (no mesmo andar do mesmo prédio). Não atravessa parede de fora
     para dentro, nem sai da cela.
   · Manto de Sombra (2ª lição; 20 de mana, 25 s): no escuro (à noite na rua, ou dentro de um prédio), você fica invisível
     por até 20 s enquanto estiver parado ou andando devagar: os monstros não enxergam e as sentinelas não veem o que você
     faz. Correr, atacar, lançar outra magia ou sair para a luz do dia desfaz.
   As duas são magia oculta: lançar na frente de um morador pode virar denúncia.
   ============================================================ */
const UMB = { passo: 8, mantoMs: 20000, noite: [19.5, 5.5], hora: null };
if (typeof OCU !== 'undefined') OCU.cam.umbra = { n: 'Umbramante', ic: '🌑', max: 2, d: 'Passo Sombrio na 1ª lição e Manto de Sombra na 2ª.' };
if (typeof CAMINHOS !== 'undefined') Object.assign(CAMINHOS, {
  passo: { n: 'Passo Sombrio', cam: 'Umbramante', ic: '🌑', mp: 12, cd: 8000, alc: 8, aula: 'oc_umbra', nv: 1, oc: 1, d: 'Salta até 8 casas, para onde está o mouse, entre sombras: à noite na rua, ou a qualquer hora dentro de um prédio (mesmo andar). Magia oculta.' },
  manto: { n: 'Manto de Sombra', cam: 'Umbramante', ic: '🕶', mp: 20, cd: 25000, aula: 'oc_umbra', nv: 2, oc: 1, vis: 1, d: 'No escuro (à noite na rua ou dentro de um prédio), invisível por até 20 s enquanto parado ou andando devagar. Correr, atacar, lançar magia ou a luz do dia desfazem. Magia oculta.' } });
function umbHora() { return UMB.hora ? UMB.hora() : (typeof resHour === 'function' ? resHour() : 12); }
function umbNoite() { const h = umbHora(); return h >= UMB.noite[0] || h < UMB.noite[1]; }
function umbPredio(p) { if (p.fb != null && p.fb >= 0) return p.fb; const bi = WORLD.bld[tileAt(p.x, p.y)]; return bi >= 0 ? bi : -1; }
function umbEscuro(p) { return umbNoite() || umbPredio(p) >= 0 || (p.fl || 0) < 0; }
function umbQuebra(p, porque) { if (!p || !p.umbManto) return; p.umbManto = 0; if (p.buffs && (p.buffs.iluInv || 0) > now_()) { p.buffs.iluInv = 0; sfx(p.x, p.y, '🕶 o manto se desfez', '#9a8ac0'); tell(p, 'O Manto de Sombra se desfez: ' + porque + '.'); Net.toOne(p.id, { t: 'ilume', inv: 0 }); } }
if (typeof CAM_FX !== 'undefined') {
  CAM_FX.passo = function (p, m, tx, ty, now) { if (p.bound || p.jailUntil > now || p.pelo) { tell(p, 'As grades e as cordas seguram até a sua sombra.'); return false; } const bi = umbPredio(p), fl = p.fl || 0;
    if (!umbEscuro(p)) { tell(p, 'Passo Sombrio só entre sombras: à noite na rua, ou dentro de um prédio.'); return false; } if (dist(p.x, p.y, tx, ty) < 0.8) { tell(p, 'Passo Sombrio: aponte o mouse para onde quer sair.'); return false; }
    if (bi >= 0 || fl !== 0) { if (WORLD.bld[tileAt(tx, ty)] !== bi || !canStandFloor(tx, ty, bi, fl, 0.2)) { tell(p, 'Passo Sombrio: dentro de um prédio, só para um lugar livre do mesmo andar.'); return false; } }
    else if (WORLD.bld[tileAt(tx, ty)] >= 0 || !canStand(tx, ty, 0, 0.2)) { tell(p, 'Passo Sombrio: a sombra não atravessa parede nem pousa onde não se pisa.'); return false; }
    sfx(p.x, p.y, '🌑', '#9a8ac0', 0, true); near(p.x, p.y, { t: 'camfx', k: 'sombra', x: p.x, y: p.y, r: 0.7, ms: 900 }); p.x = tx; p.y = ty; Net.toOne(p.id, { t: 'tp', x: tx, y: ty, z: 0, fl, fb: bi >= 0 ? bi : -1 }); near(tx, ty, { t: 'camfx', k: 'sombra', x: tx, y: ty, r: 0.7, ms: 900 }); sfx(tx, ty, '🌑 passo sombrio', '#9a8ac0', 0, true); return true; };
  CAM_FX.manto = function (p, m, tx, ty, now) { if (!umbEscuro(p)) { tell(p, 'Manto de Sombra só se veste no escuro: à noite na rua, ou dentro de um prédio.'); return false; } if (p.running) { tell(p, 'Pare ou ande devagar para vestir o Manto de Sombra.'); return false; }
    p.buffs = p.buffs || {}; p.buffs.iluInv = now + UMB.mantoMs * (typeof varMul === 'function' ? varMul(p, 'dur') : 1); p.umbManto = 1; p._iluIgnora = now + 300; for (const q of Object.values(S.monsters || {})) if (q.aggro === p.id) { q.aggro = null; q.atk = null; }
    sfx(p.x, p.y, '🕶 manto de sombra', '#9a8ac0', 0, true); Net.toOne(p.id, { t: 'ilume', inv: Math.round(p.buffs.iluInv - now) }); tell(p, '🕶 Manto de Sombra: invisível enquanto ficar no escuro, parado ou andando devagar.'); return true; }; }
function umbTick(now) { for (const p of Object.values(S.players)) { if (!p.umbManto) continue; if (!p.buffs || (p.buffs.iluInv || 0) <= now) { p.umbManto = 0; continue; } if (p.running) umbQuebra(p, 'você correu'); else if (!umbEscuro(p)) umbQuebra(p, 'a luz forte revelou você'); } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'umbra.tick', function (next, now) { const r = next(now); try { umbTick(now_()); } catch (e) { console.warn('umbra', e); } return r; }, 39800);
}

/* ---------------- CLIENTE ---------------- */
if (typeof ocuDialogos === 'function') ocuDialogos();
