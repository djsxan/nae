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

  /* bolsa de viajante: couro cru gasto, aba com fivela, manta enrolada em cima, remendo, carta molhada e um pente de osso saindo */
  I.bolsa_viajante = () => { semente('bolsa_viajante'); const co = m('couro', '#6e4a28', { roughness: 0.78 }), ce = m('couro', '#3c2614', { roughness: 0.85 }), la = m('metal', '#a88a4a', { roughness: 0.45 }), pn = m('pano', '#7c2f2a', { roughness: 1 }), pa = m('papel', '#d8c8a0', { roughness: 0.95 }), os = m('osso', '#d9ccaa', { roughness: 0.5 }), g = gr();
    const bo = rep(amassa(caixa(1.15, 0.86, 0.42, 0.16), 0.05, 3), 1); g.add(em(me(bo, co), 0, -0.12, 0)); g.add(em(me(rep(amassa(caixa(1.2, 0.52, 0.07, 0.03), 0.03, 4), 1), ce), 0, 0.1, 0.235, -0.08), em(me(caixa(1.2, 0.07, 0.46, 0.03), ce), 0, 0.345, 0.02));
    for (const x of [-0.3, 0.3]) g.add(em(me(caixa(0.12, 0.62, 0.03, 0.012), co), x, 0.02, 0.29, -0.06), em(me(toro(0.075, 0.016), la), x, -0.2, 0.32, 0, 0, 0, [1, 0.85, 1]), em(me(cil(0.01, 0.01, 0.14, 8), la), x, -0.2, 0.33));
    g.add(em(me(cil(0.17, 0.17, 1.25, 28), pn), 0, 0.53, 0, 0, 0, PI / 2)); for (const x of [-0.36, 0.36]) g.add(em(me(toro(0.178, 0.022), ce), x, 0.53, 0, 0, PI / 2)); for (const s of [-1, 1]) for (const r of [0.05, 0.1, 0.145]) g.add(em(me(toro(r, 0.012), ce), s * 0.627, 0.53, 0, 0, PI / 2));
    g.add(em(me(caixa(0.34, 0.24, 0.012, 0.004), pa), 0.05, 0.36, 0.265, -0.1, 0, 0.18), em(me(cil(0.035, 0.035, 0.014, 16), m('cera', '#8c1a18', { roughness: 0.4 })), 0.07, 0.38, 0.28, PI / 2));   /* a carta */
    const pe = gr(me(caixa(0.3, 0.06, 0.03, 0.01), os)); for (let i = 0; i < 11; i++) pe.add(em(me(caixa(0.012, 0.12, 0.018, 0.003), os), -0.13 + i * 0.026, 0.08, 0)); g.add(em(pe, -0.42, -0.02, 0.32, 0, 0, 2.5));
    const re = me(caixa(0.26, 0.22, 0.014, 0.004), m('pano', '#8a6c44', { roughness: 1 })); g.add(em(re, 0.4, -0.38, 0.225, 0.02, 0, 0.14)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(em(me(caixa(0.012, 0.05, 0.012, 0.003), ce), 0.4 + Math.cos(a) * 0.13, -0.38 + Math.sin(a) * 0.11, 0.236, 0, 0, a)); }
    const L = []; for (let i = 0; i <= 40; i++) { const t = i / 40; L.push([-0.6 + 1.2 * t, 0.28 + Math.sin(t * PI) * 0.72, -0.2]); } g.add(me(tubo(L, 0.034, 80), ce)); return [g, [0.22, 0.42, 0]]; };
})();
(function () {
  const { T, m, vidro, me, gr, em, esf, cil, cone, toro, torno, tubo, caixa, amassa, cordao, rep, rnd, semente, itens: I } = MIN, PI = Math.PI;
  /* pedra de troll: um naco de rosto petrificado, com o olho ainda aceso na fresta, musgo e um pinheirinho */
  I.pedra_troll = () => { semente('pedra_troll'); const pe = m('pedra', '#6c6a62', { roughness: 0.95 }), pc = m('pedra', '#87847a', { roughness: 0.95 }), mu = m('musgo', '#4c5c22', { roughness: 1 }), ol = m('brilho', '#e0a030', { roughness: 0.15, luz: '#c06a10', emissiveIntensity: 0.9 }), es = m('escuro', '#17120e', { roughness: 1 }), os = m('osso', '#a99a78', { roughness: 0.6 }), g = gr();
    g.add(em(me(rep(amassa(new T.IcosahedronGeometry(0.66, 5), 0.16, 2.2), 1), pe), 0, -0.08, 0, 0, 0, 0, [1.05, 0.95, 0.8])); g.add(em(me(rep(amassa(caixa(0.86, 0.2, 0.3, 0.09), 0.05, 4), 1), pc), 0, 0.2, 0.45, 0.25));   /* testa */
    for (const s of [-1, 1]) g.add(em(me(esf(0.105, 24), es), s * 0.23, 0.06, 0.5, 0, 0, 0, [1.2, 0.8, 0.6])); g.add(em(me(esf(0.062, 24), ol), 0.23, 0.055, 0.555)); g.add(em(me(esf(0.055, 20), pc), -0.23, 0.05, 0.55, 0, 0, 0, [1.1, 0.7, 0.6]));
    g.add(em(me(rep(amassa(esf(0.17), 0.05, 4), 1), pc), 0.0, -0.16, 0.66, 0.2, 0, 0, [0.95, 1.55, 0.95])); for (const s of [-1, 1]) g.add(em(me(esf(0.035, 14), es), s * 0.07, -0.36, 0.74));
    g.add(em(me(caixa(0.6, 0.05, 0.12, 0.02), es), 0, -0.47, 0.47)); for (const [x, h] of [[-0.24, 0.2], [0.22, 0.16], [0.08, 0.09], [-0.09, 0.08]]) g.add(em(me(cone(0.045, h, 12), os), x, -0.46 + h / 2, 0.54, 0, 0, -x * 0.6));
    for (let i = 0; i < 190; i++) { const a = rnd() * PI * 2, k = rnd() * 0.95, x = Math.cos(a) * k * 0.6, z = Math.sin(a) * k * 0.46 - 0.06; g.add(em(me(cone(0.022 + rnd() * 0.02, 0.1 + rnd() * 0.1, 5), mu), x, 0.5 - k * k * 0.24, z, z * 1.3, 0, -x * 1.3)); }
    const pi = gr(me(cil(0.018, 0.026, 0.2, 8), m('madeira', '#4a3220', { roughness: 1 }))); for (let i = 0; i < 5; i++) pi.add(em(me(cone(0.15 - i * 0.026, 0.16, 12), m('folha', '#2c4a22', { roughness: 1 })), 0, 0.12 + i * 0.09, 0, 0, i, 0)); g.add(em(pi, -0.2, 0.62, -0.05, 0, 0, 0.14));
    const L = [[0.4, 0.42, 0.36], [0.33, 0.24, 0.5], [0.42, 0.0, 0.47], [0.35, -0.2, 0.47], [0.44, -0.4, 0.32]]; g.add(me(tubo(L, 0.012, 40), es)); return [g, [0.12, -0.32, 0]]; };
})();
