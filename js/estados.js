/* ============================================================
   ESTADOS E REAÇÕES (v1.286.0) — repaginada da magia, etapa 2. Vale para as três vocações.
   Estados num alvo (monstro, morador ou jogador): molhado, em chamas, congelado, enraizado, oleado, envenenado, enlameado,
   eletrizado. Quando chega um elemento (fogo, frio, raio, vento, água, terra, luz) ou um golpe forte, o estado reage:
     molhado + frio  → congela por mais tempo        molhado + raio → choque em área (os atingidos ficam eletrizados)
     molhado + fogo  → apaga e levanta vapor que atordoa por perto     em chamas + vento → o fogo salta para os vizinhos
     oleado + fogo   → explosão (os vizinhos pegam fogo)               oleado + vento ou golpe forte → escorrega e cai
     congelado + golpe forte ou terra → estilhaça (dano extra, fim do gelo)
     enraizado + fogo → os espinhos queimam (arde mais tempo) e o alvo se solta
     enlameado + frio → preso no lugar           enlameado + fogo → a lama seca (fim da lentidão)
     envenenado + fogo → nuvem tóxica (envenena os vizinhos)           eletrizado perto de alvo molhado → o choque passa
     qualquer estado ruim + luz → limpa
   O elemento que chega vem de p._el (as magias já marcam). Os campos antigos seguem valendo: wetUntil, _burnT, frozenUntil.
   Óleo e veneno vêm dos frascos novos (caldeirão da Escola), arremessados com um clique no item.
   ============================================================ */
const EST = { dur: { wet: 8000, burn: 3000, frost: 4000, root: 2500, oil: 12000, poison: 8000, mud: 2500, shock: 4000 },
  ic: { wet: '💧 molhado', burn: '🔥 em chamas', frost: '❄ congelado', root: '🌿 enraizado', oil: '🛢 oleado', poison: '☠ envenenado', mud: '🟤 enlameado', shock: '⚡ eletrizado' },
  cor: { wet: '#7fc4e8', burn: '#ff8a3a', frost: '#cfeaff', root: '#7ab85a', oil: '#c8a040', poison: '#9ad84a', mud: '#a8855a', shock: '#ffe060' },
  ruins: ['burn', 'frost', 'root', 'oil', 'poison', 'mud', 'shock'], campo: { wet: 'wetUntil', burn: '_burnT', frost: 'frozenUntil', mud: 'mudUntil', root: 'rootUntil' } };
function estTem(e, k) { if (!e) return false; const now = now_(), c = EST.campo[k]; return (c && (e[c] || 0) > now) || ((e.est && e.est[k]) || 0) > now; }
function estTipo(e) { return S.monsters && S.monsters[e.id] === e ? 'm' : S.players && S.players[e.id] === e ? 'p' : 'n'; }
function estAviso(e, txt, k) { sfx(e.x, e.y, txt, EST.cor[k] || '#ffffff'); }
function estPoe(e, k, ms, by) { if (!e || e.dead || (e.court === 'escola')) return; const now = now_(), c = EST.campo[k], novo = !estTem(e, k); ms = (ms || EST.dur[k]) * (by && typeof varMul === 'function' ? varMul(by, 'dur') : 1); e.est = e.est || {};   /* núcleo de resina: os estados que o mago causa duram mais */ e.est[k] = Math.max(e.est[k] || 0, now + ms); if (c) e[c] = Math.max(e[c] || 0, now + ms); if (by && by.id) e.estBy = by.id;
  if (novo) { estAviso(e, EST.ic[k], k); if (k === 'burn' && estTipo(e) === 'm') near(e.x, e.y, { t: 'mburn', id: e.id, ms }); } }
function estTira(e, k) { if (!e) return; if (e.est) e.est[k] = 0; const c = EST.campo[k]; if (c) e[c] = 0; if (k === 'mud') e.fslowUntil = 0; }
function estPara(e, ms) { const now = now_(); e.stunUntil = Math.max(e.stunUntil || 0, now + ms); if (estTipo(e) === 'm') { e.atk = null; e.nextAtk = Math.max(e.nextAtk || 0, now + ms + 200); } else if (estTipo(e) === 'n') e.walk = false; }
function estSolta(e) { const now = now_(); if (estTipo(e) !== 'p') e.stunUntil = Math.min(e.stunUntil || 0, now); }
function estPerto(e, r, by) { const L = []; if (by && typeof varMul === 'function') r *= varMul(by, 'area');   /* núcleo de cristal: as reações alcançam mais longe */ for (const m of Object.values(S.monsters || {})) if (m !== e && m.hp > 0 && dist(m.x, m.y, e.x, e.y) <= r) L.push(m);
  if (by && by.pplAuto) { for (const q of Object.values(S.players)) if (q !== e && q !== by && !q.downed && !q.dev && (q.fl || 0) === (e.fl || 0) && dist(q.x, q.y, e.x, e.y) <= r) L.push(q); for (const n of Object.values(S.npcs || {})) if (n !== e && !n.dead && !n.downed && n.court !== 'escola' && (n.fl || 0) === (e.fl || 0) && dist(n.x, n.y, e.x, e.y) <= r) L.push(n); } return L; }
function estDano(e, by, mult) { if (!by || !S.players[by.id]) return; const t = estTipo(e); if (t === 'm') { if (S.monsters[e.id] && e.hp > 0) hitMonster(by, e, mult, 0); } else if (t === 'n') { if (!e.dead) npcDamage(e, Math.max(1, Math.round(roll(by, mult).dmg)), by); } else if (!e.downed) damagePlayer(e, Math.max(1, Math.round(roll(by, mult * 0.9).dmg)), { x: by.x, y: by.y, name: by.name }); }
/* chega um elemento: 'fogo' 'frio' 'raio' 'vento' 'agua' 'terra' 'luz' ou 'golpe' (forte = golpe pesado) */
function estRecebe(e, tipo, by, forte) { if (!e || S._estIn || e.dead || e.court === 'escola') return; S._estIn = 1; const now = now_();
  try {
    if (tipo === 'agua') { if (estTem(e, 'burn')) { estTira(e, 'burn'); estAviso(e, 'apagou', 'wet'); } estPoe(e, 'wet', 0, by); }
    else if (tipo === 'frio') { const molhado = estTem(e, 'wet'); if (estTem(e, 'mud')) { estPoe(e, 'root', 3000, by); estPara(e, 3000); estAviso(e, 'preso na lama gelada!', 'frost'); }
      estPoe(e, 'frost', molhado ? 6000 : 4000, by); if (molhado) { if ((e.stunUntil || 0) > now) e.stunUntil = now + (e.stunUntil - now) * 1.5; else estPara(e, 1500); estAviso(e, 'molhado: o gelo dura mais', 'frost'); } }
    else if (tipo === 'fogo') {
      if (estTem(e, 'oil')) { estTira(e, 'oil'); estAviso(e, '💥 EXPLOSÃO!', 'burn'); const V = estPerto(e, 2.5, by); estDano(e, by, 1.5); for (const q of V) { estDano(q, by, 0.8); estPoe(q, 'burn', 4000, by); } }
      if (estTem(e, 'wet')) { estTira(e, 'wet'); estTira(e, 'burn'); estAviso(e, '♨ vapor!', 'wet'); for (const q of estPerto(e, 2, by).concat([e])) estPara(q, 1000); return; }
      if (estTem(e, 'root')) { estTira(e, 'root'); estSolta(e); estPoe(e, 'burn', 6000, by); estAviso(e, 'os espinhos pegaram fogo', 'burn'); }
      if (estTem(e, 'mud')) { estTira(e, 'mud'); estAviso(e, 'a lama secou', 'mud'); }
      if (estTem(e, 'poison')) { estAviso(e, '☁ nuvem tóxica', 'poison'); for (const q of estPerto(e, 2, by)) estPoe(q, 'poison', 0, by); }
      estPoe(e, 'burn', 0, by); }
    else if (tipo === 'raio') { if (estTem(e, 'wet')) { estAviso(e, '⚡ choque!', 'shock'); for (const q of estPerto(e, 2.5, by)) { estDano(q, by, 0.6); estPoe(q, 'shock', 0, by); } } estPoe(e, 'shock', 0, by); }
    else if (tipo === 'vento') { if (estTem(e, 'burn')) { let n = 0; for (const q of estPerto(e, 2, by)) if (!estTem(q, 'burn')) { estPoe(q, 'burn', 0, by); n++; } if (n) estAviso(e, 'o fogo saltou', 'burn'); } if (estTem(e, 'oil')) { estPara(e, 1500); estAviso(e, 'escorregou no óleo!', 'oil'); } }
    else if (tipo === 'golpe' || tipo === 'terra') { if (forte && estTem(e, 'frost')) { estTira(e, 'frost'); estSolta(e); estAviso(e, '❄ ESTILHAÇOU!', 'frost'); estDano(e, by, 1.0); } if (tipo === 'golpe' && forte && estTem(e, 'oil')) { estPara(e, 1500); estAviso(e, 'escorregou no óleo!', 'oil'); } }
    else if (tipo === 'luz') { let n = 0; for (const k of EST.ruins) if (estTem(e, k)) { estTira(e, k); n++; } if (n) { estSolta(e); estAviso(e, '✨ limpo', 'wet'); } }
  } finally { S._estIn = 0; } }
const EST_EL = { fire: 'fogo', ice: 'frio', water: 'agua', wind: 'vento', earth: 'terra', holy: 'luz' };
function estDoGolpe(p, mult) { const el = p && p._el; if (el && EST_EL[el]) return [EST_EL[el] === 'luz' ? null : EST_EL[el], (mult || 1) >= 1.2]; if (!p || p.cls !== 'mage' || p._melee) return ['golpe', (mult || 1) >= 1.3]; return [null, false]; }
/* veneno e choque ao longo do tempo */
function estTick(now) { if (now - (S.estadoT || 0) < 1000) return; S.estadoT = now;   /* 26/12: relógio próprio (S.estT é do estateTick; dividido, o tique das propriedades nunca passava dos 2 s) */ const t = now_();
  const todos = Object.values(S.monsters || {}).filter(m => m.hp > 0 && m.est).concat(Object.values(S.players).filter(p => p.est && !p.downed), Object.values(S.npcs || {}).filter(n => n.est && !n.dead));
  for (const e of todos) { const by = e.estBy && S.players[e.estBy];
    if ((e.est.burn || 0) > t && estTipo(e) === 'p') { e.hp = Math.max(1, e.hp - Math.max(1, Math.round(e.maxHp * 0.01))); sendStat(e); }   /* v1.290: jogador em chamas perde 1% da vida por segundo */
    if ((e.est.poison || 0) > t) { if (estTipo(e) === 'p') { e.hp = Math.max(1, e.hp - Math.max(1, Math.round(e.maxHp * 0.012 * ((e.buffs && (e.buffs.ocuFechado || 0) > t) ? 0.5 : 1)))); sendStat(e); } else if (by) { S._estIn = 1; try { estDano(e, by, (e.ocuFechado || 0) > t ? 0.1 : 0.2); }   /* v1.296: corpo fechado sofre metade do veneno */ finally { S._estIn = 0; } } }
    if ((e.est.shock || 0) > t && by) for (const q of estPerto(e, 1.3, by)) if (estTem(q, 'wet') && !estTem(q, 'shock')) { estPoe(q, 'shock', 0, by); estAviso(q, '⚡ o choque passou', 'shock'); S._estIn = 1; try { estDano(q, by, 0.4); } finally { S._estIn = 0; } } } }
/* frascos de óleo e de veneno: arremesso no alvo mais perto na direção em que o herói olha (6 casas) */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  frasco_oleo: { name: 'Frasco de Óleo', price: 18, icon: '🛢', color: '#c8a040', kg: 0.3, desc: 'Clique: arremessa no inimigo à frente (6 casas). Ele fica oleado por 12 s: o fogo o faz explodir, e um empurrão ou golpe forte o derruba.' },
  frasco_veneno: { name: 'Frasco de Veneno', price: 26, icon: '☠', color: '#9ad84a', kg: 0.3, desc: 'Clique: arremessa no inimigo à frente (6 casas). Ele fica envenenado por 8 s, perdendo vida aos poucos; com fogo, vira nuvem tóxica.' } });
if (typeof ESC !== 'undefined' && ESC.receitas) Object.assign(ESC.receitas, { oleo: { n: 'Frasco de Óleo', nv: 1, seq: ['apple', 'herb', 'apple'], da: 'frasco_oleo' }, veneno: { n: 'Frasco de Veneno', nv: 2, seq: ['raiz_lunar', 'herb', 'berries'], da: 'frasco_veneno' } });
function estFrasco(p, k) { if (!(p.inv[k] > 0) || p.downed) return; const a = p.fa != null ? p.fa : 0, ca = Math.cos(a), sa = Math.sin(a), lin = o => { const dx = o.x - p.x, dy = o.y - p.y, al = dx * ca + dy * sa; return al >= 0.3 && al <= 6 && Math.abs(-dx * sa + dy * ca) <= 1.1 ? al : -1; }; let alvo = null, best = 1e9;
  for (const m of Object.values(S.monsters || {})) { if (m.hp <= 0) continue; const al = lin(m); if (al >= 0 && al < best) { best = al; alvo = m; } }
  if (p.pplAuto) { for (const q of Object.values(S.players)) { if (q === p || q.downed || q.dev || (q.fl || 0) !== (p.fl || 0)) continue; const al = lin(q); if (al >= 0 && al < best) { best = al; alvo = q; } } for (const n of Object.values(S.npcs || {})) { if (n.dead || n.downed || n.court === 'escola' || (n.fl || 0) !== (p.fl || 0)) continue; const al = lin(n); if (al >= 0 && al < best) { best = al; alvo = n; } } }
  if (!alvo) { tell(p, 'Nenhum alvo à frente, a até 6 casas. Vire-se para o inimigo e clique de novo.'); return; }
  p.inv[k]--; if (!p.inv[k]) delete p.inv[k]; near(p.x, p.y, { t: 'proj', id: p.id, kind: 'fruit', tx: alvo.x, ty: alvo.y, d: Math.round(best * 60) + 120, delay: 0 }); estPoe(alvo, k === 'frasco_oleo' ? 'oil' : 'poison', 0, p); if (estTipo(alvo) === 'p' && inSafe(alvo.x, alvo.y)) witnessCrime(p, p.x, p.y); sendStat(p); }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof hitMonster === 'function') Nae.gancho('hitMonster', 'estados.monstro', function (next, p, m, mult, delay) { const dentro = S._estIn, [tipo, forte] = dentro ? [null, false] : estDoGolpe(p, mult), r = next(p, m, mult, delay); try { if (tipo && m && S.monsters[m.id] === m && m.hp > 0) estRecebe(m, tipo, p, forte); } catch (e) { S._estIn = 0; } return r; }, 39210);
  if (typeof npcDamage === 'function') Nae.gancho('npcDamage', 'estados.morador', function (next, n, dmg, p) { const dentro = S._estIn, [tipo, forte] = dentro || !p ? [null, false] : estDoGolpe(p, p && p._melee ? 1.3 : 1), r = next(n, dmg, p); try { if (tipo && n && !n.dead && n.court !== 'escola') estRecebe(n, tipo, p, forte); } catch (e) { S._estIn = 0; } return r; }, 39090);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'estados.jogador', function (next, q, raw, m, ...r) { const by = !S._estIn && m && m.name ? Object.values(S.players).find(z => z.name === m.name && z !== q) : null, par = by ? estDoGolpe(by, 1) : [null, false], res = next(q, raw, m, ...r); try { if (par[0] && q && !q.downed && !q.dev && !q.escPvp) estRecebe(q, par[0], by, by._melee ? true : par[1]); } catch (e) { S._estIn = 0; } return res; }, 39080);
  if (typeof execSkill === 'function') Nae.gancho('execSkill', 'estados.luz', function (next, p, i, m, msg) { const r = next(p, i, m, msg); try { const sk = SKILLS[p.cls][i]; if (r !== false && sk && sk.el === 'holy') for (const q of Object.values(S.players)) if (!q.downed && (q.fl || 0) === (p.fl || 0) && dist(q.x, q.y, p.x, p.y) <= 3) estRecebe(q, 'luz', p); } catch (e) { S._estIn = 0; } return r; }, 39210);
  if (typeof estateTick === 'function') Nae.gancho('estateTick', 'estados.tick', function (next, now) { const r = next(now); try { estTick(Date.now()); } catch (e) { S._estIn = 0; } return r; }, 39210);
  if (typeof useItem === 'function') Nae.gancho('useItem', 'estados.frascos', function (next, p, k) { if (k === 'frasco_oleo' || k === 'frasco_veneno') { estFrasco(p, k); return; } return next(p, k); }, 39210);
}
