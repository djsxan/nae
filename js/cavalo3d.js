// ============================================================
//  CAVALO ARTICULADO (protótipo 03/12): esqueleto próprio com coluna, pescoço em dois segmentos, cabeça, cauda em
//  corrente e quatro pernas com todas as articulações (frente: ombro, cotovelo, joelho, boleto e casco; trás: quadril,
//  soldra, jarrete, boleto e casco). As pernas são posicionadas por IK de dois ossos com a parte de baixo dobrando
//  (joelho e jarrete) na fase de voo do casco. Andaduras: parado, passo (4 tempos), trote (diagonais), meio-galope
//  (3 tempos) e galope (4 tempos com suspensão). Quedas: a perna atingida dobra, o peso desce para aquele canto, os
//  joelhos tocam o chão e o corpo tomba de lado; pescoço, cabeça e cauda seguem com atraso de mola.
//  Só desenha (protótipo): o jogo ainda não usa. Mesma câmera isométrica dos personagens, quadro maior.
// ============================================================
const CAV = {
  escala: 0.9,   /* v1.235.1: cernelha ~0,88 do mundo (1,6 m), sela ~1,55 m, cabeça ~2,3 m; o herói tem ~1,1 (1,9 m) */
  pelagens: { baio: { corpo: '#3e2414', crina: '#1a1410', perna: '#1e1712', focinho: '#3a2a20' }, alazao: { corpo: '#8a4220', crina: '#b0602a', perna: '#8a4220', focinho: '#5a3020' },
    preto: { corpo: '#1e1a18', crina: '#0e0c0a', perna: '#1a1614', focinho: '#2a2420' }, tordilho: { corpo: '#a8a49c', crina: '#d8d4cc', perna: '#5a5650', focinho: '#5a5450' },
    palomino: { corpo: '#d8a858', crina: '#f4ecd8', perna: '#d0a050', focinho: '#7a5a3a' }, pampa: { corpo: '#f0ece4', crina: '#2a2420', perna: '#f0ece4', focinho: '#4a3a30', manchas: '#4a2e1e' } },
  /* medidas em unidades do mundo (o herói tem ~1,1 de altura): cernelha 0,98 */
  frente: { ombro: [0.1, 0.66, 0.36], a: 0.2, b: 0.22, c: 0.19, d: 0.1 },   /* úmero, antebraço, canela, quartela+casco */
  tras: { quadril: [0.1, 0.72, -0.4], a: 0.26, b: 0.27, c: 0.2, d: 0.09 },   /* fêmur, gaskin, canela, quartela+casco */
  andaduras: {   /* fase de cada perna (FE, FD, TE, TD), fração no chão, passada (comprimento), altura do voo, sobe-desce do corpo, ciclos por segundo, velocidade (casas/s) */
    parado: { fase: [0, 0, 0, 0], chao: 1, passo: 0, alt: 0, bob: 0, hz: 0.25, vel: 0 },
    passo: { fase: [0.5, 0, 0.75, 0.25], chao: 0.65, passo: 0.34, alt: 0.07, bob: 0.012, hz: 0.95, vel: 1.6 },
    trote: { fase: [0.5, 0, 0, 0.5], chao: 0.45, passo: 0.48, alt: 0.12, bob: 0.035, hz: 1.45, vel: 3.4 },
    galope: { fase: [0.55, 0.42, 0.12, 0], chao: 0.38, passo: 0.62, alt: 0.16, bob: 0.05, hz: 1.7, vel: 5.4 },
    disparada: { fase: [0.62, 0.5, 0.12, 0], chao: 0.28, passo: 0.8, alt: 0.2, bob: 0.06, hz: 2.1, vel: 8.0 } } };

/* ---- modelo ---- */
function cavMat(cor, tipo, o) { return typeof mat === 'function' ? mat(cor, tipo || 'fur', o) : new THREE.MeshStandardMaterial({ color: cor, roughness: 0.8 }); }
function cavSeg(par, len, r0, r1, m, seg) { const g = new THREE.CylinderGeometry(r1, r0, len, seg || 10, 1); g.translate(0, -len / 2, 0); const ms = new THREE.Mesh(g, m); ms.castShadow = true; par.add(ms); return ms; }
function cavJunta(par, x, y, z) { const j = new THREE.Group(); j.position.set(x, y, z); par.add(j); return j; }
function cavBola(par, r, m, x, y, z, sx, sy, sz) { const ms = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); ms.position.set(x || 0, y || 0, z || 0); ms.scale.set(sx || 1, sy || 1, sz || 1); ms.castShadow = true; par.add(ms); return ms; }
function cavCap(par, r, len, m, x, y, z, sx, sy, sz) { const g = THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(r, len, 8, 16) : new THREE.CylinderGeometry(r, r, len + 2 * r, 16); const ms = new THREE.Mesh(g, m); ms.position.set(x || 0, y || 0, z || 0); ms.scale.set(sx || 1, sy || 1, sz || 1); ms.castShadow = true; par.add(ms); return ms; }
function buildHorse(pel) {
  const C = CAV.pelagens[pel] || CAV.pelagens.baio, corpo = cavMat(C.corpo, 'fur'), crina = cavMat(C.crina, 'fur'), perna = cavMat(C.perna, 'fur'), casco = cavMat('#2a2420', 'leather'), foc = cavMat(C.focinho, 'skin'), olho = cavMat('#0e0a08', 'gem');
  const R = { root: new THREE.Group(), pel: pel, legs: [], tail: [] }, root = R.root;
  /* tronco: pelve → coluna → peito; barril mais fundo que largo */
  const pelve = cavJunta(root, 0, 0.7, -0.3); R.pelve = pelve;
  cavBola(pelve, 0.2, corpo, 0, 0.0, -0.06, 0.95, 1.0, 1.05);   /* garupa */
  cavBola(pelve, 0.12, corpo, 0, 0.1, -0.12, 1.2, 0.8, 1.2);   /* anca */
  const coluna = cavJunta(pelve, 0, 0.0, 0.28); R.coluna = coluna;
  const bar = cavCap(coluna, 0.19, 0.34, corpo, 0, -0.04, 0.02, 0.86, 1.08, 1); bar.rotation.x = Math.PI / 2;   /* barril */
  const peito = cavJunta(coluna, 0, 0.0, 0.3); R.peito = peito;
  cavBola(peito, 0.19, corpo, 0, -0.02, 0.02, 0.88, 1.1, 0.95); cavBola(peito, 0.1, corpo, 0, 0.14, -0.04, 0.9, 1.0, 1.4);   /* peito e cernelha */
  for (const sx of [-1, 1]) cavBola(peito, 0.09, corpo, sx * 0.1, -0.02, 0.08, 0.7, 1.2, 0.9);   /* espáduas */
  if (C.manchas) { const mm = cavMat(C.manchas, 'fur'); cavBola(coluna, 0.12, mm, 0.11, 0.04, 0.04, 0.7, 1.0, 1.4); cavBola(pelve, 0.11, mm, -0.12, 0.04, -0.04, 0.8, 1.0, 1.1); cavBola(peito, 0.08, mm, 0.12, -0.02, 0.02); }
  /* pescoço em dois segmentos (inclinado para a frente) e cabeça em cunha */
  const pesc1 = cavJunta(peito, 0, 0.1, 0.08); R.pesc1 = pesc1; pesc1.rotation.x = 0.7;
  cavCap(pesc1, 0.1, 0.16, corpo, 0, 0.12, 0, 0.62, 1, 1.2);
  const pesc2 = cavJunta(pesc1, 0, 0.24, 0); R.pesc2 = pesc2; pesc2.rotation.x = 0.15;
  cavCap(pesc2, 0.075, 0.14, corpo, 0, 0.1, 0, 0.62, 1, 1.15);
  const cab = cavJunta(pesc2, 0, 0.22, 0); R.cab = cab; cab.rotation.x = 0.5;   /* a cabeça olha para a frente e para baixo */
  cavBola(cab, 0.07, corpo, 0, 0.02, -0.01, 0.8, 0.95, 1.05);
  const ft = cavSeg(cab, 0.24, 0.062, 0.042, corpo, 12); ft.rotation.x = -Math.PI / 2; ft.position.set(0, 0.0, 0.0); ft.scale.set(0.8, 1, 1);   /* chanfro, aponta para +z */
  cavBola(cab, 0.05, foc, 0, -0.02, 0.24, 0.8, 0.9, 1.0); cavBola(cab, 0.05, corpo, 0, -0.06, 0.04, 0.75, 0.6, 1.2);   /* focinho e ganacha */
  for (const s of [-1, 1]) { cavBola(cab, 0.013, olho, s * 0.052, 0.04, 0.04); const or = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 6), corpo); or.position.set(s * 0.032, 0.09, -0.04); or.rotation.set(-0.35, 0, -s * 0.2); cab.add(or); R['orelha' + (s < 0 ? 'E' : 'D')] = or; cavBola(cab, 0.009, olho, s * 0.02, -0.03, 0.285); }
  /* crina: mechas ao longo do pescoço, do lado de trás */
  for (const [seg, len, r] of [[pesc1, 0.28, 0.1], [pesc2, 0.24, 0.075]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, len, 0.07), crina); t.position.set(0.012, len / 2, -r * 0.95); seg.add(t); for (let k = 0; k < 4; k++) { const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.05), crina); m2.position.set(0.035, 0.03 + k * len / 4, -r * 0.8); m2.rotation.z = -0.4; seg.add(m2); } }
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.07), crina); top.position.set(0, 0.075, 0.03); cab.add(top);
  /* crina longa (o unicórnio da bruma): mechas caídas dos dois lados do pescoço, franja e penugem nos boletos */
  if (C.longa) { for (const [seg, len, r, ang] of [[pesc1, 0.26, 0.1, 0.8], [pesc2, 0.22, 0.075, 0.95]]) for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const cm = 0.15 + ((k * 5 + (sx > 0 ? 2 : 0)) % 4) * 0.022, a = ang + ((k % 3) - 1) * 0.1, q = cavCap(seg, 0.02, cm, crina, sx * (r * 0.62 + 0.014), 0.05 + k * len / 5.2 - Math.cos(a) * cm * 0.5, -r * 1.02 + Math.sin(a) * cm * 0.5, 0.75, 1, 1.9); q.rotation.set(-a, 0, sx * 0.1); }   /* cada mecha nasce na crista e cai pelo lado do pescoço */
    for (const sx of [-1, 0, 1]) { const q = cavCap(cab, 0.012, 0.09, crina, sx * 0.02, 0.055, 0.07, 1, 1, 1.2); q.rotation.x = 1.15; } }
  /* chifre do unicórnio: cone fino com um friso em espiral, da testa para cima e para a frente */
  if (C.chifre) { const ch = new THREE.Group(), alt = 0.36, rb = 0.028, mc = cavMat(C.chifre, 'gem'), mf = cavMat(C.friso, 'metal'); ch.position.set(0, 0.055, 0.04); ch.rotation.x = -0.85; cab.add(ch);
    const co = new THREE.Mesh(new THREE.ConeGeometry(rb, alt, 12), mc); co.position.y = alt / 2; co.castShadow = true; ch.add(co);
    for (let k = 0; k < 44; k++) { const u = k / 44, t = u * Math.PI * 2 * 6, r = rb * (1 - u) + 0.0015, b = new THREE.Mesh(new THREE.SphereGeometry(0.0085 * (1 - u * 0.65), 6, 5), mf); b.position.set(Math.cos(t) * r, u * alt, Math.sin(t) * r); ch.add(b); } }
  /* cauda: corrente de mechas que engrossa para baixo */
  let pai = cavJunta(pelve, 0, 0.1, -0.24); pai.rotation.x = 0.6; for (let k = 0; k < 4; k++) { R.tail.push(pai); const ms = cavCap(pai, (0.03 + k * 0.01) * (C.longa ? 1.35 : 1), C.longa ? 0.1 : 0.06, crina, 0, C.longa ? -0.08 : -0.06, 0, 0.8, 1, 0.9); pai = cavJunta(pai, 0, -0.11, 0); pai.rotation.x = 0.1; }
  /* pernas */
  const perna4 = (lado, f) => { const D = f ? CAV.frente : CAV.tras, o = f ? D.ombro : D.quadril;
    const j0 = cavJunta(root, lado * o[0], o[1], o[2]); cavSeg(j0, D.a, f ? 0.075 : 0.105, f ? 0.06 : 0.07, corpo, 10);
    const j1 = cavJunta(j0, 0, -D.a, 0); cavSeg(j1, D.b, f ? 0.055 : 0.065, 0.033, f ? corpo : corpo, 10); cavBola(j1, f ? 0.05 : 0.055, corpo, 0, 0, 0);
    const j2 = cavJunta(j1, 0, -D.b, 0); cavBola(j2, 0.035, perna, 0, 0, 0); cavSeg(j2, D.c, 0.027, 0.025, perna, 8);
    const j3 = cavJunta(j2, 0, -D.c, 0); cavBola(j3, 0.031, perna, 0, 0, 0); cavSeg(j3, D.d, 0.028, 0.026, perna, 8);
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.038, 10), casco); hc.position.set(0, -D.d - 0.004, 0.008); j3.add(hc);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.03, 0.045, 8), cavMat(C.crina, 'fur')); pe.position.set(0, -0.015, -0.01); j3.add(pe);
    return { f, lado, j: [j0, j1, j2, j3], D, base: o }; };
  R.legs = [perna4(-1, 1), perna4(1, 1), perna4(-1, 0), perna4(1, 0)];
  root.scale.setScalar(CAV.escala); return R; }

/* ---- IK de uma perna no plano do cavalo (y para cima, z para a frente) ----
   ângulo de osso: 0 aponta para baixo; positivo leva a ponta para trás. A parte de baixo (antebraço ou gaskin, canela e
   quartela) vira um osso só, com a forma dada pela dobra do joelho (frente) ou do jarrete (trás). */
function cavIK(L, ty, tz, dobra) { const D = L.D, f = L.f, a = D.a;
  const rc = f ? dobra * 1.7 : -0.62 - dobra * 0.75, rd = f ? -0.42 + dobra * 0.25 : -0.45 + dobra * 0.35, r0 = f ? 0 : 0.62;   /* canela e quartela relativas; r0 = gaskin já inclinado */
  let y = 0, z = 0, ang = r0; for (const [len, da] of [[D.b, 0], [D.c, rc], [D.d, rd]]) { ang += da; y -= len * Math.cos(ang); z -= len * Math.sin(ang); }
  const b = Math.hypot(y, z), psi = Math.atan2(-z, -y);   /* a parte de baixo como um osso: comprimento e ângulo próprio */
  const d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, Math.hypot(ty, tz))), beta = Math.atan2(-tz, -ty);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const t0 = f ? beta + A : beta - A, ey = -a * Math.cos(t0), ez = -a * Math.sin(t0), te = Math.atan2(-(tz - ez), -(ty - ey)), t1 = te - psi + r0;
  L.j[0].rotation.x = t0; L.j[1].rotation.x = t1 - t0; L.j[2].rotation.x = rc; L.j[3].rotation.x = rd; }

/* ---- pose de uma andadura no instante t (segundos) ---- */
function cavPose(R, nome, t, opt) { opt = opt || {}; const A = CAV.andaduras[nome] || CAV.andaduras.parado, ph = (t * A.hz) % 1;
  const bob = Math.sin(ph * Math.PI * 4) * A.bob, pitch = nome === 'galope' || nome === 'disparada' ? Math.sin(ph * Math.PI * 2) * 0.06 : Math.sin(ph * Math.PI * 4) * 0.012;
  R.root.position.set(0, 0, 0); R.root.rotation.set(0, 0, 0);
  R.pelve.position.y = 0.7 + bob; R.pelve.rotation.x = pitch; R.coluna.rotation.x = -pitch * 0.5; R.peito.rotation.x = -pitch * 0.4;
  /* pernas */
  for (let k = 0; k < 4; k++) { const L = R.legs[k], p = (ph + A.fase[k]) % 1, chao = p < A.chao, D = L.D, o = L.base;
    const alturaBase = -(o[1]) - (k < 2 ? 0 : 0) + (k < 2 ? 0 : 0); let z, y, dobra;
    if (A.passo === 0) { z = (k < 2 ? 0.02 : -0.02); y = -o[1] + 0.0; dobra = 0; }
    else if (chao) { const u = p / A.chao; z = A.passo * (0.5 - u); y = -o[1]; dobra = 0; }
    else { const u = (p - A.chao) / (1 - A.chao); z = A.passo * (-0.5 + u); y = -o[1] + Math.sin(u * Math.PI) * A.alt; dobra = Math.sin(u * Math.PI) * (k < 2 ? 1.5 : 1.1) * Math.min(1, A.alt / 0.1); }
    y -= (R.pelve.position.y - 0.68) * 0; L.j[0].position.y = o[1] + bob * (k < 2 ? 0.8 : 1);
    cavIK(L, y - bob * (k < 2 ? 0.8 : 1), z + (k < 2 ? 0.0 : 0.0), dobra); }
  /* pescoço e cabeça: no passo e no galope a cabeça balança */
  const nod = nome === 'passo' ? Math.sin(ph * Math.PI * 4) * 0.08 : nome === 'galope' || nome === 'disparada' ? Math.sin(ph * Math.PI * 2 + 1) * 0.16 : nome === 'trote' ? 0.02 : Math.sin(t * 1.3) * 0.03;
  R.pesc1.rotation.x = 0.7 + nod + (nome === 'disparada' ? 0.35 : nome === 'galope' ? 0.15 : 0); R.pesc2.rotation.x = 0.15 + nod * 0.5; R.cab.rotation.x = 0.5 - nod * 0.6 - (nome === 'disparada' ? 0.25 : 0);
  if (opt.orelhas !== false) { const e = Math.sin(t * 0.9) * 0.15; R.orelhaE.rotation.x = -0.3 + e; R.orelhaD.rotation.x = -0.3 - e; }
  /* cauda: mola atrasada no galope, balanço leve parado */
  const ab = nome === 'parado' ? 0.4 : nome === 'passo' ? 0.5 : 0.6 + A.vel * 0.05; R.tail[0].rotation.x = ab + Math.sin(ph * Math.PI * 2 + 2) * 0.05; for (let k = 1; k < R.tail.length; k++) { R.tail[k].rotation.x = -0.18 + Math.sin(ph * Math.PI * 2 + 2 - k * 0.6) * (0.04 + A.vel * 0.01); R.tail[k].rotation.z = Math.sin(t * 2 + k) * 0.05; }
  /* respiração parado */
  if (nome === 'parado') { const br = 1 + Math.sin(t * 2.2) * 0.012; R.coluna.scale.set(br, br, 1); } else R.coluna.scale.set(1, 1, 1);
}

/* ---- quedas e empinar ----
   perna: 0 FE, 1 FD, 2 TE, 3 TD; t em segundos desde a flecha; vel: a andadura em que vinha.
   1) a perna atingida dobra (0 a 0,25 s) e o corpo afunda para aquele canto; 2) frente: os joelhos da frente vão ao chão e o
   focinho desce; trás: a garupa senta; 3) o resto dobra e o corpo tomba para o lado da perna ferida; 4) deitado, pernas soltas.
   O embalo empurra o corpo para a frente enquanto cai. Pescoço, cabeça e cauda seguem com atraso. */
const cavEase = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), cavFase = (t, a, b) => cavEase((t - a) / (b - a));
function cavQueda(R, t, opt) { opt = opt || {}; const perna = opt.perna | 0, frente = perna < 2, lado = R.legs[perna].lado, vel = opt.vel || 5.4, Ae = CAV.andaduras[opt.de || 'galope'];
  const p1 = cavFase(t, 0, 0.25), p2 = cavFase(t, 0.15, 0.7), p3 = cavFase(t, 0.55, 1.45), p4 = cavFase(t, 1.25, 1.9);
  /* embalo: desliza para a frente e perde velocidade */
  const desliza = vel * 0.07 * (1 - Math.exp(-t * 2.2));
  /* altura do corpo: ajoelha (frente) ou senta (trás), depois deita */
  const kneel = 0.7 - 0.32 * p2 - 0.1 * p3, pitch = frente ? 0.42 * p2 * (1 - p3) : -0.5 * p2 * (1 - p3), roll = lado * (Math.PI / 2 * 0.92) * p3;
  R.pelve.position.y = frente ? 0.7 - 0.04 * p1 - 0.18 * p3 : kneel; R.pelve.rotation.x = pitch; R.coluna.rotation.x = frente ? 0.08 * p2 : -0.05 * p2; R.peito.rotation.x = frente ? 0.1 * p2 : 0.06 * p2;
  R.pelve.rotation.z = lado * 0.12 * p1 * (1 - p3);
  const hb = 0.55 * (1 - 0.35 * p2);   /* altura do centro do corpo antes de tombar */
  R.root.rotation.set(0, 0, roll); R.root.position.set(lado * -hb * Math.sin(roll) * CAV.escala * 0.9, (0.22 - hb * Math.cos(roll)) * CAV.escala * p3, desliza);
  /* pernas: a ferida dobra primeiro; na frente, os joelhos vão ao chão; atrás, os jarretes */
  for (let k = 0; k < 4; k++) { const L = R.legs[k], o = L.base, f = L.f; L.j[0].position.y = o[1] - (frente ? (f ? 0.32 * p2 : 0.04 * p1) : (f ? 0.02 * p2 : 0.3 * p2)) - 0.12 * p3;
    const ferida = k === perna, dob = Math.max(ferida ? p1 * 1.6 : 0, (frente ? (f ? 1.5 * p2 : 1.1 * p3) : (f ? 0.6 * p3 : 1.3 * p2))) * (1 - 0.65 * p4);
    let ty = -o[1] + (ferida ? 0.12 * p1 : 0) + (f ? (frente ? 0.3 * p2 : 0.05) : (frente ? 0.05 : 0.28 * p2)) + 0.1 * p3, tz = (f ? 0.05 : -0.05) + (f ? -0.08 : 0.12) * p2 + (ferida ? -0.06 * p1 : 0);
    ty += 0.12 * p4 * (f ? 1 : 0.8); tz += (f ? 0.18 : -0.2) * p4;   /* deitado: pernas soltas, meio esticadas */
    cavIK(L, ty, tz, dob); }
  /* pescoço e cabeça: atraso de mola, depois deitam */
  const mola = Math.sin(t * 9) * Math.exp(-t * 3) * 0.25;
  R.pesc1.rotation.x = 0.7 + (frente ? -0.35 * p2 : 0.25 * p2) + mola + 0.55 * p4; R.pesc2.rotation.x = 0.15 + mola * 0.6 + 0.2 * p4; R.cab.rotation.x = 0.5 - 0.3 * p2 + 0.3 * p4;
  R.orelhaE.rotation.x = -0.3 + 0.9 * p2; R.orelhaD.rotation.x = -0.3 + 0.9 * p2;   /* orelhas para trás */
  R.tail[0].rotation.x = 0.8 - 0.3 * p4 + Math.sin(t * 7) * 0.2 * (1 - p4); for (let k = 1; k < R.tail.length; k++) { R.tail[k].rotation.x = -0.1 + Math.sin(t * 7 - k) * 0.15 * (1 - p4); R.tail[k].rotation.z = 0; } }
function cavEmpina(R, t) { const up = cavFase(t, 0, 0.5) * (1 - cavFase(t, 1.3, 1.9)), pata = Math.sin(t * 9) * up;
  cavPose(R, 'parado', t, {}); R.root.rotation.set(-0.85 * up, 0, 0); R.root.position.set(0, 0.42 * Math.sin(0.85 * up) * CAV.escala, -0.42 * (1 - Math.cos(0.85 * up)) * CAV.escala);
  for (const k of [0, 1]) { const L = R.legs[k]; cavIK(L, -L.base[1] + 0.25 * up + 0.05 * pata * (k ? 1 : -1), 0.12 * up, 1.6 * up); }
  { const th = -0.85 * up, c = Math.cos(th), s = Math.sin(th), E = CAV.escala, py = R.root.position.y / E, pz = R.root.position.z / E;   /* casco de trás no chão, embaixo do quadril: desfaz a inclinação do corpo */
    for (const k of [2, 3]) { const L = R.legs[k], oy = L.base[1], oz = L.base[2], bz = oy * s + oz * c + pz, wy = 0 - py, wz = bz + 0.04 - pz, ly = wy * c + wz * s, lz = -wy * s + wz * c; cavIK(L, ly - oy, lz - oz, 0.15 * up); } }
  R.pesc1.rotation.x = 0.7 - 0.5 * up; R.cab.rotation.x = 0.5 - 0.2 * up + 0.1 * pata; R.tail[0].rotation.x = 0.4 + 0.6 * up; }
