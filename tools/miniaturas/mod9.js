/* v1.378.1: miniaturas automáticas. Tudo o que não tem desenho próprio sai do modelo 3D do próprio jogo: armas
   (buildWeapon), arcos, escudos (buildShield), focos do Mago (FOCO_DES) e peças de armadura (as peças 3D vestidas num
   boneco de corpo escondido). Os povos novos ganham miniatura sem ninguém desenhar. */
(function () {
  const { T, itens: I } = MIN, PI = Math.PI, DIAG = [0, -0.35, -PI / 4];
  const solta = o => { if (o.parent) o.parent.remove(o); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return o; };
  /* só o que é peça fica; a matriz de mundo do boneco em pé vai embutida */
  const pecaDe = (cls, esp, k) => { const L = heroLook(cls, SKINS[cls][0].id + '~p' + pcaCode({ [esp]: k }), '#888888'); L.weapon = null; L.shield = null; L.cape = false; const R = buildHumanoid(L), g = new T.Group(); R.root.updateMatrixWorld(true); const M = [];
    R.root.traverse(q => { if (!q.isMesh || !q.visible || q.userData.peca !== esp) return; let v = true; for (let a = q.parent; a; a = a.parent) if (!a.visible) v = false; if (v) M.push(q); });
    for (const q of M) { const c = new T.Mesh(q.geometry, q.material); c.applyMatrix4(q.matrixWorld); c.castShadow = c.receiveShadow = true; g.add(c); } if (!M.length) throw new Error('peça vazia'); return g; };
  const armaDe = (model, cls) => { const L = heroLook(cls || 'knight', SKINS[cls || 'knight'][0].id, '#888888'); L.weapon = model; L.shield = null; const W = buildWeapon(L, 1, mat('#c9a24a', 'gold')); if (!W || !W.obj) throw new Error('sem modelo'); if (W.bow && W.bow.arrow) W.bow.arrow.visible = false; return solta(W.obj); };
  const giroPeca = { cabeca: [0.08, 0.5, 0], tronco: [0.05, 0.4, 0], pernas: [0.05, 0.4, 0], pes: [0.12, 0.7, 0], maos: [0.05, 0.5, 0] };
  let n = 0;
  for (const k of Object.keys(LOOT)) { if (I[k]) continue; const Lk = LOOT[k];
    if (typeof PCA !== 'undefined' && PCA.p[k]) { const esp = PCA.p[k][0]; I[k] = () => [pecaDe('knight', esp, k), giroPeca[esp] || [0, 0.4, 0]]; n++; continue; }
    if (typeof ESC_IT !== 'undefined' && ESC_IT[k]) { I[k] = () => { const L = heroLook('knight', SKINS.knight[0].id + '~e' + ESC_IT[k].n, '#888888'); if (!L.shield) throw new Error('sem escudo'); const R = buildHumanoid(L); if (!R.shield) throw new Error('sem escudo'); return [solta(R.shield), [0.05, 0.5, 0]]; }; n++; continue; }
    if (typeof FOCO_DES !== 'undefined' && FOCO_DES[k]) { I[k] = () => { const g = new T.Group(); FOCO_DES[k](g, 1); g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return [g, [0.1, 0.45, 0]]; }; n++; continue; }
    if (Lk.arco && typeof ARCOS !== 'undefined' && ARCOS[Lk.arco] && !/_q\d$/.test(k)) { I[k] = () => [armaDe(Lk.arco, 'archer'), [0, 1.2, -0.5]]; n++; continue; }
    if (Lk.wpn && WEAPONS[Lk.wpn] && WEAPONS[Lk.wpn].k === k) { const W = WEAPONS[Lk.wpn], md = W.model || Lk.wpn; I[k] = () => [armaDe(md), W.tiro ? [0, 1.2, -PI / 4] : [0, PI / 2 - 0.4, -PI / 4]]; n++; continue; } }
  MIN.autoN = n;
})();
