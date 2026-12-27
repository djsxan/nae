/* Miniaturas do Anel 3 (v1.420): anel de túmulo do draugr. */
(function () {
  const { T, m, vidro, me, gr, em, esf, cil, cone, toro, torno, tubo, caixa, amassa, cordao, rep, rnd, semente, itens: I } = MIN, PI = Math.PI;

  /* bracelete aberto de ouro torcido, com cabeças de animal nas pontas, granada, terra e um fio de geada */
  I.anel_tumulo = () => { semente('anel_tumulo'); const ou = m('ouro', '#b98a34', { roughness: 0.42 }), es = m('ouro', '#6e4c1c', { roughness: 0.7 }), gr0 = m('brilho', '#9c1f22', { roughness: 0.1 }), g = gr(), R = 0.6, a0 = PI * 0.5 + 0.42, a1 = PI * 2.5 - 0.42, P = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    for (let k = 0; k < 3; k++) { const L = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = a0 + (a1 - a0) * t, q = t * PI * 18 + k * PI * 2 / 3; L.push(P(a, R + Math.cos(q) * 0.055, Math.sin(q) * 0.055)); } g.add(me(tubo(L, 0.052, 240), k === 1 ? es : ou)); }
    for (const [a, s] of [[a0 - 0.05, 1], [a1 + 0.05, -1]]) { const c = gr(me(rep(amassa(esf(0.15), 0.02, 5), 1), ou), em(me(esf(0.1, 24), ou), 0, 0.15, 0.01, 0, 0, 0, [0.8, 1.2, 0.75]), me(toro(0.14, 0.026), es, 0, -0.1, 0, PI / 2), me(esf(0.028, 14), gr0, 0.06, 0.09, 0.1), me(esf(0.028, 14), gr0, -0.06, 0.09, 0.1), me(cone(0.045, 0.14, 14), ou, 0.09, -0.02, 0.05, 0, 0, -2.3), me(cone(0.045, 0.14, 14), ou, -0.09, -0.02, 0.05, 0, 0, 2.3)); g.add(em(c, Math.cos(a) * R, Math.sin(a) * R, 0.02, 0, 0, a + (s > 0 ? PI : 0) - 0.0)); }
    g.add(em(me(caixa(0.34, 0.2, 0.09, 0.04), ou), 0, -R, 0.09), em(me(esf(0.085, 24), gr0), 0, -R, 0.14, 0, 0, 0, [1.1, 0.9, 0.6])); for (const x of [-0.12, 0.12]) g.add(me(caixa(0.014, 0.12, 0.02, 0.004), es, x, -R, 0.14, 0, 0, x * 2), me(caixa(0.014, 0.06, 0.02, 0.004), es, x + 0.02, -R + 0.03, 0.14, 0, 0, 0.8));   /* runas */
    const te = m('massa', '#3a2a1c', { roughness: 1 }), ge = m('brilho', '#cfeaf6', { roughness: 0.3, luz: '#3a7a98', emissiveIntensity: 0.25 }); for (let i = 0; i < 26; i++) { const a = a0 + rnd() * (a1 - a0), r = R + (rnd() - 0.5) * 0.16; g.add(me(rep(amassa(esf(0.022 + rnd() * 0.03), 0.02, 3), 1), i % 3 ? te : ge, ...P(a, r, 0.05 + rnd() * 0.05))); }
    return [g, [0.35, 0.3, 0]]; };
})();
