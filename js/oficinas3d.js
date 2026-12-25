// ============================================================
//  PEÇAS DAS OFICINAS, DO PORTO E DA VILA ANTIGA (revisão geral, v1.415.0): móveis próprios para os prédios que
//  usavam o mesmo recheio de caixa e barril. Entram na tabela dos móveis únicos (HFURN, js/herdade10.js): a planta
//  pede a peça com put(tipo, i, j, { hdx: 'nome' }) e o desenho 3D do interior chama a função daqui.
//  Cada função recebe o grupo já no centro das casas da peça: x corre pela largura, z pelo fundo (negativo = parede
//  de trás), y é a altura. As plantas ficam em ofiPlanta (js/world.js).
// ============================================================
if (typeof HFURN !== 'undefined' && typeof hxM === 'function') (() => {
  const B = hxB, C = hxC, S = hxS, cor = (c, o) => smat(null, c, Object.assign({ rough: 0.8 }, o || {})), deita = (o, eixo) => { if (eixo === 'x') o.rotation.z = Math.PI / 2; else o.rotation.x = Math.PI / 2; return o; };
  const cone = (g, m, r, h, x, y, z, s) => { const o = mk(new THREE.ConeGeometry(r, h, s || 8), m); o.position.set(x, y, z); g.add(o); return o; };
  const toro = (g, m, r, t, x, y, z, arco) => { const o = mk(new THREE.TorusGeometry(r, t, 5, 14, arco || Math.PI * 2), m); o.position.set(x, y, z); g.add(o); return o; };
  const cavalete = (g, M, x, z, alt, larg) => { B(g, M.escura, 0.08, 0.08, larg, x, alt, z); for (const s of [-1, 1]) for (const t of [-1, 1]) { const p = B(g, M.escura, 0.06, alt + 0.04, 0.06, x + t * 0.12, alt / 2, z + s * (larg / 2 - 0.08)); p.rotation.z = -t * 0.22; } };
  Object.assign(HFURN, {
    /* ---------- moinho ---------- */
    mo(g, f) { const M = hxM(), ped = cor('#b8b0a0', { rough: 1 }), ped2 = cor('#8e877a', { rough: 1 });   /* duas mós sobre a bancada, tremonha em cima, eixo até o teto e a calha da farinha */
      B(g, M.escura, 1.5, 0.12, 1.5, 0, 0.42, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, M.escura, 0.12, 0.42, 0.12, sx * 0.62, 0.21, sz * 0.62);
      C(g, ped2, 0.6, 0.62, 0.2, 0, 0.58, 0, 18); C(g, ped, 0.58, 0.58, 0.2, 0, 0.8, 0, 18); for (let k = 0; k < 6; k++) { const r = B(g, ped2, 0.5, 0.012, 0.03, 0, 0.905, 0); r.rotation.y = k * Math.PI / 6; r.position.x = Math.cos(k * Math.PI / 6) * 0.26; r.position.z = -Math.sin(k * Math.PI / 6) * 0.26; }
      C(g, M.ferro, 0.05, 0.05, 1.5, 0, 1.6, 0, 8); const tr = C(g, M.gasta, 0.42, 0.12, 0.38, 0, 1.22, 0, 4); tr.rotation.y = Math.PI / 4; for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) B(g, M.media, 0.05, 0.62, 0.05, x * 0.8, 1.1, z * 0.8);
      const eng = C(g, M.media, 0.36, 0.36, 0.08, 0, 1.92, 0, 14); for (let k = 0; k < 10; k++) B(g, M.escura, 0.06, 0.1, 0.06, Math.cos(k * 0.628) * 0.38, 1.92, Math.sin(k * 0.628) * 0.38); eng.rotation.y = 0.2;
      const cal = B(g, M.gasta, 0.22, 0.04, 0.6, 0.5, 0.5, 0.72); cal.rotation.x = 0.5; S(g, M.branco, 0.2, 0.52, 0.14, 0.98, 1.1, 0.7, 1.1); S(g, cor('#efe8d6'), 0.09, 0.3, 0.05, 0.9, 1.4, 0.5, 1.4); },
    sacos(g) { const M = hxM(); for (const [x, y, z, r] of [[-0.18, 0.17, -0.1, 0.3], [0.2, 0.17, 0.05, -0.4], [0, 0.48, -0.03, 0.9]]) { const s = S(g, M.lona, 0.24, x, y, z, 1.15, 0.72, 0.85); s.rotation.y = r; const n = cone(g, M.lona, 0.06, 0.1, x + Math.cos(r) * 0.27, y + 0.06, z - Math.sin(r) * 0.2, 5); n.rotation.z = -Math.PI / 2; n.rotation.y = r; } S(g, cor('#f2ecdc'), 0.1, 0.3, 0.03, 0.3, 1.3, 0.3, 1.3); },
    /* ---------- serraria e carpintaria ---------- */
    serra(g, f) { const M = hxM(), L = f.w - 0.3, casca = smat('wood', '#6a4a30', { bump: 1.4 }), miolo = cor('#d8b888');   /* a tora nos cavaletes e a serra de armação cravada no meio, serragem embaixo */
      for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) cavalete(g, M, x, 0, 0.5, 0.8);
      deita(C(g, casca, 0.2, 0.22, L, 0, 0.74, 0, 10), 'x'); for (const s of [-1, 1]) deita(C(g, miolo, 0.185, 0.185, 0.02, s * (L / 2 + 0.005) * (s > 0 ? 1 : 1.02), 0.74, 0, 10), 'x');
      B(g, M.gasta, 0.05, 1.3, 0.05, 0.1, 1.0, -0.42); B(g, M.gasta, 0.05, 1.3, 0.05, 0.1, 1.0, 0.42); B(g, M.gasta, 0.05, 0.05, 0.9, 0.1, 1.65, 0); B(g, M.gasta, 0.05, 0.05, 0.9, 0.1, 0.36, 0); B(g, cor('#b8bcc0', { metal: 0.9, rough: 0.3 }), 0.012, 1.24, 0.09, 0.1, 1.0, 0);
      S(g, cor('#e2c48e', { rough: 1 }), 0.3, 0.1, 0.02, 0, 1.3, 0.18, 1); S(g, cor('#e2c48e', { rough: 1 }), 0.16, -0.5, 0.02, 0.25, 1.2, 0.16, 1); },
    toras(g, f) { const M = hxM(), L = Math.max(f.w, 1) - 0.15, casca = smat('wood', '#6a4a30', { bump: 1.4 }), miolo = cor('#d8b888');   /* pilha de toras com calços */
      for (const [y, z, r] of [[0.17, -0.34, 0.17], [0.17, 0, 0.17], [0.17, 0.34, 0.17], [0.46, -0.17, 0.16], [0.46, 0.17, 0.16], [0.73, 0, 0.15]]) { deita(C(g, casca, r, r, L, 0, y, z, 9), 'x'); for (const s of [-1, 1]) deita(C(g, miolo, r * 0.84, r * 0.84, 0.02, s * (L / 2 + 0.006), y, z, 9), 'x'); }
      for (const s of [-1, 1]) { const c = B(g, M.escura, L, 0.1, 0.12, 0, 0.05, s * 0.54); c.rotation.x = s * 0.5; } },
    tabuas(g) { const M = hxM(); for (let k = 0; k < 6; k++) { const t = B(g, k % 2 ? M.clara : M.gasta, 0.14, 1.7 - k * 0.06, 0.03, -0.33 + k * 0.13, 0.84 - k * 0.03, -0.3 + k * 0.012); t.rotation.x = -0.16; } B(g, M.escura, 0.9, 0.06, 0.12, 0, 0.03, -0.12); },   /* tábuas em pé, encostadas na parede de trás */
    bancada(g, f) { const M = hxM(), L = f.w - 0.2, aco = cor('#a8acb0', { metal: 0.9, rough: 0.35 });   /* bancada de marceneiro: tampo grosso, torno, plaina, formão, esquadro, maço e aparas */
      B(g, M.gasta, L, 0.12, 0.7, 0, 0.8, -0.05); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, M.escura, 0.1, 0.76, 0.1, sx * (L / 2 - 0.1), 0.38, -0.05 + sz * 0.26); B(g, M.media, L - 0.2, 0.05, 0.5, 0, 0.22, -0.05);
      B(g, M.escura, 0.1, 0.24, 0.3, -L / 2 + 0.02, 0.76, 0.2); deita(C(g, M.ferro, 0.02, 0.02, 0.3, -L / 2 - 0.06, 0.74, 0.2, 6), 'x');
      B(g, M.media, 0.3, 0.09, 0.08, -0.2, 0.9, -0.1); B(g, aco, 0.05, 0.02, 0.07, -0.2, 0.86, -0.1); B(g, M.escura, 0.05, 0.1, 0.05, -0.1, 0.97, -0.1);
      deita(C(g, M.media, 0.02, 0.02, 0.22, 0.3, 0.88, 0.1, 6), 'x'); B(g, aco, 0.1, 0.012, 0.03, 0.46, 0.88, 0.1); B(g, M.clara, 0.3, 0.015, 0.04, 0.4, 0.87, -0.2); B(g, M.clara, 0.04, 0.015, 0.2, 0.27, 0.87, -0.12);
      deita(C(g, M.media, 0.06, 0.06, 0.14, L / 2 - 0.25, 0.92, -0.25, 8), 'x'); C(g, M.escura, 0.018, 0.018, 0.22, L / 2 - 0.25, 0.92, -0.12, 6).rotation.x = Math.PI / 2;
      for (const [x, z] of [[0.1, 0.5], [-0.3, 0.44], [0.42, 0.56]]) { const a = toro(g, M.clara, 0.05, 0.012, x, 0.04, z, 4.4); a.rotation.x = Math.PI / 2; } B(g, M.clara, 0.9, 0.04, 0.12, 0, 0.26, -0.05); },
    /* ---------- estaleiro ---------- */
    casco(g, f) { const M = hxM(), L = f.w - 0.4, n = Math.max(5, Math.round(L * 2.2));   /* casco em construção: quilha nos picadeiros, cavernas à mostra e as primeiras fiadas do costado */
      for (let k = 0; k < 4; k++) B(g, M.escura, 0.16, 0.2, 0.9, -L / 2 + 0.4 + k * (L - 0.8) / 3, 0.1, 0);
      B(g, M.media, L, 0.14, 0.12, 0, 0.27, 0); const pr = B(g, M.media, 0.12, 0.9, 0.12, L / 2 + 0.12, 0.62, 0); pr.rotation.z = -0.42; const pp = B(g, M.media, 0.12, 0.7, 0.12, -L / 2 - 0.04, 0.6, 0); pp.rotation.z = 0.12;
      for (let k = 0; k < n; k++) { const t = k / (n - 1), x = -L / 2 + 0.15 + t * (L - 0.3), r = 0.2 + 0.36 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) * (t > 0.8 ? 1 - (t - 0.8) * 2.2 : 1); if (r < 0.14) continue; const a = toro(g, M.gasta, r, 0.028, x, 0.34 + r, 0, Math.PI); a.rotation.y = Math.PI / 2; a.rotation.x = Math.PI; }
      for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { const t = B(g, M.clara, L * 0.82, 0.1, 0.025, -0.1, 0.42 + q * 0.12, s * (0.32 + q * 0.13)); t.rotation.x = s * 0.6; }
      for (const [x, s] of [[-L / 4, 1], [L / 4, -1]]) { const e = B(g, M.escura, 0.07, 0.95, 0.07, x, 0.44, s * 0.72); e.rotation.x = s * 0.5; } },
    cordas(g) { const M = hxM(); for (let k = 0; k < 4; k++) { const t = toro(g, M.corda, 0.26 - k * 0.012, 0.05, 0, 0.06 + k * 0.095, 0); t.rotation.x = Math.PI / 2; } const a = cone(g, M.ferro, 0.06, 0.34, 0.34, 0.2, 0.2, 4); a.rotation.z = -0.5; C(g, M.ferro, 0.012, 0.012, 0.4, 0.3, 0.42, 0.2, 5).rotation.z = -0.5; },   /* rolo de cabo e a âncora pequena encostada */
    /* ---------- peixe ---------- */
    bancapeixe(g, f) { const M = hxM(), L = f.w - 0.2, gelo = cor('#e6f0f2', { rough: 0.35 }), pr = cor('#aab6bc', { metal: 0.7, rough: 0.3 }), rosa = cor('#d8887a', { rough: 0.5 });   /* banca de pedra inclinada com peixes no gelo, polvo, balança de gancho e o toldo */
      B(g, M.pedraE, L, 0.6, 0.62, 0, 0.3, 0); const tp = B(g, M.pedra, L + 0.06, 0.08, 0.7, 0, 0.66, 0); tp.rotation.x = 0.14; const gl = B(g, gelo, L - 0.1, 0.05, 0.56, 0, 0.72, 0); gl.rotation.x = 0.14;
      for (let k = 0; k < Math.round(L * 3.2); k++) { const x = -L / 2 + 0.2 + k * 0.3, z = (k % 2 ? 0.1 : -0.12), p = S(g, k % 3 === 2 ? rosa : pr, 0.11, x, 0.77 - z * 0.14, z, 0.5, 0.3, 1.4); p.rotation.y = (k % 2 ? 0.3 : -0.25); const r = cone(g, k % 3 === 2 ? rosa : pr, 0.06, 0.1, x + (k % 2 ? 0.05 : -0.04), 0.77 - z * 0.14, z + 0.19, 4); r.rotation.x = Math.PI / 2; r.scale.set(0.4, 1, 1); }
      for (const s of [-1, 1]) B(g, M.escura, 0.05, 1.7, 0.05, s * (L / 2 - 0.04), 0.85, -0.3); const td = B(g, M.azul, L + 0.1, 0.03, 0.8, 0, 1.66, 0); td.rotation.x = 0.22; for (let k = 0; k < Math.round(L * 2); k++) B(g, M.branco, 0.16, 0.035, 0.8, -L / 2 + 0.2 + k * 0.5, 1.662, 0).rotation.x = 0.22;
      C(g, M.ferro, 0.008, 0.008, 0.4, L / 2 - 0.25, 1.4, 0.1, 5); C(g, M.latao, 0.11, 0.07, 0.05, L / 2 - 0.25, 1.18, 0.1, 10); },
    rede(g, f) { const M = hxM(), L = f.w - 0.2, fio = cor('#8a7a5a', { rough: 1 });   /* rede de pesca aberta na parede, com boias de cortiça e um remo */
      for (let k = 0; k <= Math.round(L * 5); k++) { const x = -L / 2 + k * 0.2; for (const s of [-1, 1]) { const d = B(g, fio, 0.012, 1.3, 0.012, x, 1.0, -0.44); d.rotation.z = s * 0.5; } }
      B(g, M.corda, L, 0.035, 0.035, 0, 1.62, -0.43); for (let k = 0; k < Math.round(L * 2.5); k++) S(g, cor('#c88a4a'), 0.06, -L / 2 + 0.2 + k * 0.4, 1.62, -0.4, 1, 0.8, 1);
      const r = B(g, M.gasta, 0.05, 1.7, 0.03, L / 2 - 0.15, 0.86, -0.38); r.rotation.z = 0.12; const p = B(g, M.gasta, 0.16, 0.5, 0.02, L / 2 - 0.2, 0.28, -0.38); p.rotation.z = 0.12; },
    /* ---------- pagode ---------- */
    garca(g) { const M = hxM(), br = cor('#f0ece2', { rough: 0.45 }), lac = cor('#8e2a20', { rough: 0.4 }), ouro = cor('#d8b04a', { metal: 1, rough: 0.3 });   /* a Garça do pagode: estátua branca num pedestal de laca vermelha, com flor de lótus dourada */
      B(g, lac, 0.7, 0.34, 0.7, 0, 0.17, 0); B(g, ouro, 0.76, 0.04, 0.76, 0, 0.36, 0); for (let k = 0; k < 8; k++) { const p = cone(g, ouro, 0.09, 0.2, Math.cos(k * 0.785) * 0.2, 0.44, Math.sin(k * 0.785) * 0.2, 4); p.rotation.z = -Math.cos(k * 0.785) * 0.6; p.rotation.x = Math.sin(k * 0.785) * 0.6; }
      for (const s of [-1, 1]) C(g, cor('#3a3630'), 0.012, 0.012, 0.44, s * 0.04, 0.62, 0, 5); S(g, br, 0.17, 0, 0.94, -0.02, 0.8, 0.85, 1.25);
      const pe = C(g, br, 0.035, 0.05, 0.42, 0, 1.22, 0.14, 6); pe.rotation.x = -0.35; S(g, br, 0.06, 0, 1.44, 0.22, 1, 0.9, 1.2); const bi = cone(g, cor('#e8b040'), 0.022, 0.24, 0, 1.43, 0.4, 5); bi.rotation.x = Math.PI / 2;
      const pl = cone(g, br, 0.03, 0.2, 0, 1.52, 0.12, 4); pl.rotation.x = -1.9; for (const s of [-1, 1]) { const a = S(g, br, 0.14, s * 0.13, 0.96, -0.08, 0.3, 0.75, 1.3); a.rotation.z = s * 0.2; } },
    incenso(g) { const M = hxM(), bz = cor('#7a6a3a', { metal: 0.9, rough: 0.4 }); for (const a of [0, 2.09, 4.19]) C(g, bz, 0.03, 0.02, 0.3, Math.cos(a) * 0.17, 0.15, Math.sin(a) * 0.17, 6); S(g, bz, 0.24, 0, 0.44, 0, 1, 0.7, 1); C(g, bz, 0.26, 0.22, 0.05, 0, 0.56, 0, 12); S(g, cor('#d8d2c4', { rough: 1 }), 0.2, 0, 0.57, 0, 1, 0.12, 1);   /* queimador de bronze de três pés, com as varetas acesas e a fumaça */
      for (const [x, z] of [[0, 0], [0.07, 0.05], [-0.06, 0.04]]) { C(g, cor('#5a3a2a'), 0.006, 0.006, 0.3, x, 0.73, z, 4); S(g, M.fogo, 0.014, x, 0.89, z); }
      for (let k = 0; k < 3; k++) S(g, smat(null, '#e8e4dc', { transparent: true, opacity: 0.22 - k * 0.05, rough: 1 }), 0.07 + k * 0.035, 0.03 * k, 1.05 + k * 0.2, 0.02 * k); },
    sino(g) { const M = hxM(), lac = cor('#8e2a20', { rough: 0.45 }), bz = cor('#5a6a4a', { metal: 0.85, rough: 0.45 });   /* o sino de bronze na armação de laca, com o tronco de bater pendurado */
      for (const s of [-1, 1]) { B(g, lac, 0.09, 1.5, 0.09, s * 0.36, 0.75, 0); B(g, cor('#4a4640', { rough: 1 }), 0.16, 0.08, 0.16, s * 0.36, 0.04, 0); } B(g, lac, 0.98, 0.09, 0.12, 0, 1.5, 0); B(g, cor('#3a2a22'), 1.1, 0.05, 0.18, 0, 1.57, 0);
      C(g, bz, 0.17, 0.24, 0.5, 0, 1.08, 0, 14); S(g, bz, 0.17, 0, 1.33, 0, 1, 0.5, 1); C(g, bz, 0.25, 0.25, 0.04, 0, 0.83, 0, 14); toro(g, M.ferro, 0.04, 0.012, 0, 1.43, 0);
      const t = deita(C(g, M.media, 0.04, 0.04, 0.5, 0, 1.0, 0.42, 8), 'z'); for (const s of [-1, 1]) C(g, M.corda, 0.008, 0.008, 0.5, 0, 1.25, 0.42 + s * 0.16, 4); },
    /* ---------- banhos ---------- */
    tina(g, f) { const M = hxM(), R = Math.min(f.w, f.h) / 2 - 0.12;   /* tina redonda de aduelas, cheia de água quente, com o vapor, o balde e o banquinho */
      C(g, M.gasta, R, R * 0.94, 0.62, 0, 0.31, 0, 20); for (const y of [0.14, 0.5]) { const a = toro(g, M.ferro, R * 0.975, 0.02, 0, y, 0); a.rotation.x = Math.PI / 2; } C(g, cor('#3f8fa6', { rough: 0.15 }), R - 0.07, R - 0.07, 0.03, 0, 0.62, 0, 20); C(g, cor('#8fd0dc', { rough: 0.1 }), R * 0.45, R * 0.45, 0.032, R * 0.12, 0.621, -R * 0.1, 14); { const a2 = toro(g, M.escura, R - 0.03, 0.035, 0, 0.63, 0); a2.rotation.x = Math.PI / 2; }
      for (let k = 0; k < 5; k++) S(g, smat(null, '#f2f4f4', { transparent: true, opacity: 0.2 - k * 0.03, rough: 1 }), 0.16 + k * 0.05, Math.cos(k * 2.2) * R * 0.4, 0.8 + k * 0.18, Math.sin(k * 2.2) * R * 0.4);
      C(g, M.media, 0.11, 0.09, 0.18, R + 0.02, 0.09, R * 0.5, 10); B(g, M.media, 0.3, 0.05, 0.22, -R - 0.02, 0.2, R * 0.4); for (const s of [-1, 1]) B(g, M.media, 0.04, 0.2, 0.2, -R - 0.02 + s * 0.11, 0.1, R * 0.4); B(g, M.branco, 0.24, 0.04, 0.18, -R - 0.02, 0.245, R * 0.4); },
    /* ---------- jogo ---------- */
    mesadados(g, f) { const M = hxM(), L = f.w - 0.25, feltro = smat('cloth', '#2e6a44', { bump: 0.4 }), osso = cor('#f0ead8', { rough: 0.4 });   /* mesa de dados forrada de feltro, com a borda alta, os dados, o copo de couro e as pilhas de moedas */
      B(g, M.escura, L, 0.08, 0.8, 0, 0.72, 0); B(g, feltro, L - 0.12, 0.02, 0.68, 0, 0.77, 0); for (const s of [-1, 1]) { B(g, M.escura, L, 0.09, 0.05, 0, 0.8, s * 0.38); B(g, M.escura, 0.05, 0.09, 0.8, s * (L / 2 - 0.025), 0.8, 0); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, M.escura, 0.09, 0.7, 0.09, sx * (L / 2 - 0.12), 0.35, sz * 0.28);
      for (const [x, z, r] of [[0.05, 0.02, 0.3], [0.18, -0.1, 0.9], [-0.08, 0.14, 1.4]]) { const d = B(g, osso, 0.07, 0.07, 0.07, x, 0.815, z); d.rotation.y = r; } C(g, cor('#5a3622', { rough: 0.6 }), 0.06, 0.05, 0.13, -0.35, 0.845, -0.12, 10);
      for (const [x, z, n] of [[L / 2 - 0.3, 0.2, 5], [L / 2 - 0.42, 0.14, 3], [-L / 2 + 0.3, -0.2, 6], [-L / 2 + 0.3, 0.18, 2], [L / 2 - 0.3, -0.2, 4]]) C(g, M.latao, 0.035, 0.035, 0.014 * n, x, 0.78 + 0.007 * n, z, 10); },
    /* ---------- mina ---------- */
    vagonete(g, f) { const M = hxM(), L = Math.max(f.w, f.h), min = [cor('#7a7068', { rough: 1 }), cor('#9a8a70', { rough: 1 }), cor('#b88a4a', { metal: 0.6, rough: 0.5 })];   /* vagonete no trilho, carregado de minério */
      for (const s of [-1, 1]) B(g, M.ferro, L - 0.1, 0.05, 0.05, 0, 0.06, s * 0.27); for (let k = 0; k < Math.round(L * 3); k++) B(g, M.escura, 0.12, 0.04, 0.8, -L / 2 + 0.2 + k * 0.33, 0.02, 0);
      const cx = 0; B(g, M.media, 0.8, 0.06, 0.6, cx, 0.3, 0); for (const s of [-1, 1]) { const l = B(g, M.media, 0.84, 0.36, 0.05, cx, 0.5, s * 0.31); l.rotation.x = -s * 0.16; const t = B(g, M.media, 0.05, 0.36, 0.6, cx + s * 0.42, 0.5, 0); t.rotation.z = s * 0.14; B(g, M.ferro, 0.86, 0.04, 0.06, cx, 0.68, s * 0.34); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) deita(C(g, M.ferro, 0.12, 0.12, 0.05, cx + sx * 0.26, 0.18, sz * 0.27, 12), 'z');
      for (let k = 0; k < 9; k++) { const p = S(g, min[k % 3], 0.13, cx - 0.26 + (k % 3) * 0.26, 0.68 + (k % 2) * 0.08, -0.16 + Math.floor(k / 3) * 0.16, 1, 0.8, 1); p.rotation.y = k; } },
    picaretas(g) { const M = hxM(), aco = cor('#8a8e92', { metal: 0.9, rough: 0.4 });   /* cavalete com picaretas, marreta, pá e a lanterna do mineiro */
      B(g, M.escura, 0.9, 0.06, 0.08, 0, 1.1, -0.38); for (const s of [-1, 1]) B(g, M.escura, 0.06, 1.1, 0.06, s * 0.4, 0.55, -0.38);
      for (const [x, tz] of [[-0.26, 0.1], [0, -0.06]]) { const c = B(g, M.media, 0.04, 1.05, 0.04, x, 0.55, -0.26); c.rotation.x = -0.18; const p = B(g, aco, 0.44, 0.045, 0.04, x, 1.04, -0.35); p.rotation.z = tz; }
      const c2 = B(g, M.media, 0.04, 0.95, 0.04, 0.26, 0.5, -0.27); c2.rotation.x = -0.18; B(g, aco, 0.2, 0.28, 0.02, 0.26, 0.14, -0.2).rotation.x = -0.18; hxLanterna(g, M, 0.34, 0.02, 0.2, 0.9); },
    /* ---------- igreja ---------- */
    iconostase(g, f) { const M = hxM(), L = f.w - 0.1, ouro = cor('#d2a83e', { metal: 1, rough: 0.32 }), n = Math.max(3, Math.round(L / 0.9)), cores = ['#7a2a2a', '#2a4a7a', '#7a2a2a', '#2a6a5a', '#5a2a6a'];   /* a parede dos ícones: painéis dourados em arco, santos pintados, a cruz no alto e as velas */
      B(g, M.escura, L, 1.9, 0.12, 0, 0.95, -0.4); B(g, ouro, L + 0.06, 0.08, 0.18, 0, 1.92, -0.4); B(g, ouro, L + 0.06, 0.06, 0.16, 0, 0.3, -0.4);
      for (let k = 0; k < n; k++) { const x = -L / 2 + (k + 0.5) * L / n, wP = L / n - 0.16; B(g, ouro, wP, 1.0, 0.03, x, 1.0, -0.33); C(g, ouro, wP / 2, wP / 2, 0.03, x, 1.5, -0.33, 14).rotation.x = Math.PI / 2;
        B(g, cor(cores[k % 5], { rough: 0.6 }), wP * 0.5, 0.62, 0.02, x, 0.9, -0.31); S(g, cor('#d8a87a', { rough: 0.6 }), wP * 0.15, x, 1.34, -0.31, 1, 1.15, 0.2); const h = toro(g, cor('#f2d878', { metal: 1, rough: 0.2 }), wP * 0.2, 0.012, x, 1.34, -0.31); }
      B(g, ouro, 0.05, 0.34, 0.04, 0, 2.18, -0.4); B(g, ouro, 0.2, 0.05, 0.04, 0, 2.22, -0.4);
      for (const s of [-1, 1]) { C(g, ouro, 0.03, 0.06, 0.9, s * (L / 2 - 0.2), 0.45, 0.05, 8); C(g, M.branco, 0.025, 0.025, 0.2, s * (L / 2 - 0.2), 1.0, 0.05, 6); S(g, M.fogo, 0.03, s * (L / 2 - 0.2), 1.13, 0.05, 1, 1.5, 1); } },
    /* ---------- bazar ---------- */
    tapetes(g) { const cs = ['#8e2a2a', '#2a4a7a', '#c8963a', '#3a6a4a', '#6a2a5a']; for (let k = 0; k < 5; k++) { const y = 0.1 + Math.floor(k / 2) * 0.19, z = -0.2 + (k % 2) * 0.24 + (k === 4 ? 0.12 : 0), r = deita(C(g, smat('cloth', cs[k], { bump: 0.6 }), 0.1, 0.1, 0.88, 0, y, z, 10), 'x'); for (const s of [-1, 1]) deita(C(g, cor('#e8dcb8'), 0.1, 0.1, 0.015, s * 0.445, y, z, 10), 'x'); }   /* tapetes enrolados, empilhados, e um aberto em pé */
      const a = B(g, smat('cloth', '#7a2a2a', { bump: 0.6 }), 0.7, 1.2, 0.03, 0, 0.75, -0.42); B(g, smat('cloth', '#c8963a', { bump: 0.6 }), 0.5, 0.9, 0.035, 0, 0.75, -0.42); B(g, smat('cloth', '#2a4a7a', { bump: 0.6 }), 0.24, 0.5, 0.04, 0, 0.75, -0.42); },
    lampadas(g) { const M = hxM(), cs = [['#ffb040', '#ff8a20'], ['#5ad0c0', '#2aa898'], ['#e85a6a', '#c82a4a'], ['#7a9aff', '#4a6ae8'], ['#ffd870', '#e8a830']];   /* cacho de lâmpadas de vidro colorido penduradas do teto */
      for (let k = 0; k < 5; k++) { const x = Math.cos(k * 1.257) * 0.26, z = Math.sin(k * 1.257) * 0.26, y = 1.45 + (k % 3) * 0.16; C(g, M.ferro, 0.006, 0.006, 2.3 - y, x, y + (2.3 - y) / 2, z, 4); S(g, smat(null, cs[k][0], { emissive: cs[k][1], ei: 0.9, rough: 0.3 }), 0.1, x, y - 0.08, z, 1, 1.25, 1); C(g, M.latao, 0.04, 0.07, 0.05, x, y + 0.04, z, 8); cone(g, M.latao, 0.03, 0.07, x, y - 0.23, z, 6).rotation.x = Math.PI; } },
    /* ---------- capitania e alfândega ---------- */
    cartas(g, f) { const M = hxM(), L = f.w - 0.2;   /* mesa das cartas náuticas: mapa aberto, compasso, régua, luneta, o globo e o tinteiro */
      B(g, M.escura, L, 0.08, 0.82, 0, 0.74, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, M.escura, 0.09, 0.7, 0.09, sx * (L / 2 - 0.1), 0.35, sz * 0.3); B(g, M.media, L - 0.2, 0.2, 0.05, 0, 0.6, 0.38);
      B(g, M.papel, L * 0.62, 0.012, 0.6, -0.1, 0.79, 0); for (const s of [-1, 1]) deita(C(g, M.papel, 0.03, 0.03, 0.6, -0.1 + s * L * 0.31, 0.81, 0, 8), 'z'); B(g, cor('#7aa0a8', { rough: 0.9 }), L * 0.3, 0.014, 0.3, -0.2, 0.795, -0.05); B(g, cor('#a8946a', { rough: 0.9 }), L * 0.16, 0.015, 0.2, 0.05, 0.796, 0.1);
      for (const s of [-1, 1]) { const p = B(g, M.latao, 0.012, 0.2, 0.012, -0.05 + s * 0.035, 0.89, 0.12); p.rotation.z = s * 0.3; } B(g, M.clara, 0.36, 0.012, 0.04, -0.3, 0.805, 0.2).rotation.y = 0.4; deita(C(g, M.latao, 0.03, 0.022, 0.3, -0.35, 0.83, -0.22, 8), 'x').rotation.y = 0.5;
      C(g, M.escura, 0.09, 0.11, 0.04, L / 2 - 0.25, 0.8, -0.18, 10); C(g, M.latao, 0.012, 0.012, 0.16, L / 2 - 0.25, 0.9, -0.18, 5); S(g, cor('#4a7a8a', { rough: 0.5 }), 0.13, L / 2 - 0.25, 1.06, -0.18); const m = toro(g, M.latao, 0.14, 0.008, L / 2 - 0.25, 1.06, -0.18); m.rotation.y = 0.5;
      C(g, cor('#2a2a3a', { rough: 0.3 }), 0.035, 0.04, 0.06, L / 2 - 0.28, 0.81, 0.2, 8); const pn = cone(g, M.branco, 0.012, 0.26, L / 2 - 0.28, 0.95, 0.2, 4); pn.rotation.z = 0.3; },
    balanca(g) { const M = hxM();   /* balança de dois pratos da alfândega, com os pesos de latão em escadinha */
      B(g, M.escura, 0.7, 0.72, 0.5, 0, 0.36, 0); B(g, M.media, 0.78, 0.05, 0.58, 0, 0.74, 0); C(g, M.latao, 0.035, 0.07, 0.7, 0, 1.12, 0, 8); B(g, M.latao, 0.74, 0.03, 0.03, 0, 1.44, 0).rotation.z = 0.09; S(g, M.latao, 0.04, 0, 1.5, 0);
      for (const s of [-1, 1]) { const y = 1.02 - s * 0.03; for (const a of [0, 2.09, 4.19]) { const c = C(g, M.ferro, 0.004, 0.004, 0.4, s * 0.35 + Math.cos(a) * 0.06, y + 0.21, Math.sin(a) * 0.06, 4); } C(g, M.latao, 0.14, 0.1, 0.03, s * 0.35, y, 0, 12); } S(g, cor('#8a7a5a', { rough: 1 }), 0.09, 0.35, 1.1, 0, 1, 0.7, 1);
      for (let k = 0; k < 4; k++) C(g, M.latao, 0.03 + k * 0.012, 0.035 + k * 0.012, 0.05 + k * 0.02, -0.24 + k * 0.11, 0.79 + k * 0.01, 0.2, 8); },
    /* ---------- alambique e horta ---------- */
    alambique(g, f) { const M = hxM(), L = f.w - 0.2;   /* alambique de cobre: fornalha de tijolo, a caldeira, o pescoço de cisne, a serpentina no barril d'água e a bica no garrafão */
      const x0 = -L / 2 + 0.45; B(g, smat('brick', '#a85a3a', { bump: 1 }), 0.8, 0.5, 0.8, x0, 0.25, 0); B(g, cor('#1a1410', { rough: 1 }), 0.3, 0.24, 0.05, x0, 0.18, 0.4); S(g, M.fogo, 0.09, x0, 0.14, 0.38, 1, 1.2, 0.5);
      S(g, M.cobre, 0.36, x0, 0.82, 0, 1, 0.9, 1); C(g, M.cobre, 0.16, 0.26, 0.24, x0, 1.2, 0, 12); S(g, M.cobre, 0.16, x0, 1.36, 0, 1, 0.8, 1); const p = C(g, M.cobre, 0.04, 0.06, L - 0.9, 0, 1.3, 0, 8); p.rotation.z = Math.PI / 2 + 0.22; p.position.set(x0 + (L - 0.9) / 2 + 0.1, 1.28, 0);
      const x1 = L / 2 - 0.36; C(g, M.media, 0.3, 0.27, 0.8, x1, 0.4, 0, 14); for (const y of [0.16, 0.64]) { const a = toro(g, M.ferro, 0.295, 0.016, x1, y, 0); a.rotation.x = Math.PI / 2; } C(g, M.agua, 0.26, 0.26, 0.02, x1, 0.79, 0, 14);
      for (let k = 0; k < 4; k++) { const a = toro(g, M.cobre, 0.17, 0.022, x1, 0.84 + k * 0.09, 0); a.rotation.x = Math.PI / 2; } C(g, M.cobre, 0.02, 0.02, 0.2, x1, 0.2, 0.34, 6).rotation.x = Math.PI / 2;
      S(g, smat(null, '#5a8a5a', { transparent: true, opacity: 0.75, rough: 0.2 }), 0.14, x1, 0.14, 0.52, 1, 1, 1); C(g, smat(null, '#5a8a5a', { transparent: true, opacity: 0.75, rough: 0.2 }), 0.04, 0.05, 0.12, x1, 0.3, 0.52, 8); },
    canteiro(g, f) { const M = hxM(), L = f.w - 0.16, terra = cor('#4a3424', { rough: 1 }), fol = [cor('#4a8a3a'), cor('#6aa84a'), cor('#3a7a4a')];   /* sementeira: caixa de terra com as mudas em fileiras, as estacas com etiqueta e o regador */
      B(g, M.gasta, L, 0.34, 0.76, 0, 0.36, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, M.escura, 0.07, 0.6, 0.07, sx * (L / 2 - 0.05), 0.3, sz * 0.33); B(g, terra, L - 0.08, 0.04, 0.68, 0, 0.535, 0);
      for (let k = 0; k < Math.round(L * 4); k++) for (const z of [-0.2, 0.02, 0.24]) { const x = -L / 2 + 0.16 + k * 0.25, m = fol[(k + Math.round(z * 10)) % 3], h = 0.1 + ((k * 7 + Math.round(z * 50)) % 5) * 0.03; cone(g, m, 0.05, h, x, 0.56 + h / 2, z, 5); S(g, m, 0.05, x + 0.03, 0.6 + h * 0.6, z, 1.2, 0.4, 0.8); }
      for (const x of [-L / 2 + 0.1, L / 2 - 0.1]) { B(g, M.clara, 0.015, 0.2, 0.015, x, 0.66, -0.3); B(g, M.papel, 0.07, 0.05, 0.01, x, 0.76, -0.3); }
      C(g, M.cobre, 0.09, 0.1, 0.2, L / 2 - 0.25, 0.1, 0.56, 10); const b = C(g, M.cobre, 0.015, 0.02, 0.26, L / 2 - 0.08, 0.17, 0.56, 6); b.rotation.z = -0.9; toro(g, M.cobre, 0.07, 0.012, L / 2 - 0.36, 0.12, 0.56, Math.PI).rotation.z = Math.PI / 2; }
  });
})();
