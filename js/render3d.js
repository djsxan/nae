// ============================================================
//  RENDER 3D — personagens e monstros "pré-renderizados" (como no
//  Diablo II): cada um é montado como um modelo 3D com materiais
//  reais (metal, couro, tecido, pele), iluminado e fotografado
//  em 8 direções e 12 quadros por animação. As imagens viram
//  sprites 2D guardados em cache. Usa Three.js só para isso.
// ============================================================
const R3 = { ok: false };
/* v1.416: normais dos modelos calculadas direto nos vetores de números (a do motor 3D cria um objeto por vértice e levava 1/5 do tempo de modelar cada morador). Mesma conta: soma das normais das faces, depois normaliza. */
if (typeof THREE !== 'undefined' && THREE.BufferGeometry && !THREE.BufferGeometry.prototype._cvn0) { const pr = THREE.BufferGeometry.prototype, orig = pr.computeVertexNormals; pr._cvn0 = orig;
  pr.computeVertexNormals = function () { const P = this.attributes.position, ix = this.index; if (!P || !ix || !ix.array || P.isInterleavedBufferAttribute || P.itemSize !== 3 || !(P.array instanceof Float32Array)) return orig.call(this);
    const p = P.array, I = ix.array, nv = P.count, n = new Float32Array(nv * 3), ni = I.length - (I.length % 3);
    for (let i = 0; i < ni; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, bx = p[b], by = p[b + 1], bz = p[b + 2], cx = p[c] - bx, cy = p[c + 1] - by, cz = p[c + 2] - bz, ax = p[a] - bx, ay = p[a + 1] - by, az = p[a + 2] - bz, x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
    for (let i = 0; i < n.length; i += 3) { const x = n[i], y = n[i + 1], z = n[i + 2], l = Math.sqrt(x * x + y * y + z * z); if (l > 0) { n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; } }
    const N = this.attributes.normal; if (N && N.array instanceof Float32Array && N.array.length === n.length && !N.isInterleavedBufferAttribute) { N.array.set(n); N.needsUpdate = true; } else this.setAttribute('normal', new THREE.BufferAttribute(n, 3)); }; }
const U = 25;          // unidades de arte do mundo por metro do modelo (1 tile ≈ 2 m)
const PXU = typeof VISUAL_NOVO !== 'undefined' && VISUAL_NOVO ? [2.6, 3.4, 4.4][VISUAL_Q] : 2.6;        // pixels da imagem por unidade de arte (o visual novo pede mais nitidez)
const FRAME_W = 66, FRAME_H = 84, FOOT_Y = 71;  // quadro em unidades de arte (pés em FOOT_Y)

(function init3D() {
  if (typeof THREE === 'undefined') return;
  try {
    const W = Math.round(FRAME_W * PXU), H = Math.round(FRAME_H * PXU);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const scene = new THREE.Scene();
    // câmera ortográfica isométrica (inclinação de 30°, como o mapa)
    const wU = FRAME_W / U, hU = FRAME_H / U;
    const footFromTop = FOOT_Y / U;
    const cam = new THREE.OrthographicCamera(-wU / 2, wU / 2, footFromTop, footFromTop - hU, -20, 20);
    const el = Math.PI / 6;
    cam.position.set(0, Math.sin(el) * 10, Math.cos(el) * 10);
    cam.lookAt(0, 0, 0);
    // o ponto (0,0,0) deve cair nos pés: ajusta o frustum pela projeção
    cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const v = new THREE.Vector3(0, 0, 0).project(cam);
    const shiftY = (v.y + 1) / 2 * hU - (hU - footFromTop);
    cam.top -= shiftY; cam.bottom -= shiftY; cam.updateProjectionMatrix();
    // luzes de estúdio: principal quente (cima/esquerda), preenchimento frio e contraluz
    scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x3a2e22, 0.55));
    const key = new THREE.DirectionalLight(0xffd6a0, 2.3); key.position.set(-6, 5, 4); scene.add(key);
    const fill = new THREE.DirectionalLight(0x8aa8ff, 0.55); fill.position.set(5, 2, 3); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffe6c0, 1.2); rim.position.set(2, 4, -6); scene.add(rim);
    // ambiente para reflexos do metal (céu claro em cima, chão escuro embaixo)
    const ec = document.createElement('canvas'); ec.width = 64; ec.height = 32;
    const ex = ec.getContext('2d'), eg = ex.createLinearGradient(0, 0, 0, 32);
    eg.addColorStop(0, '#dfe8f4'); eg.addColorStop(0.48, '#a8b4c4'); eg.addColorStop(0.52, '#5a4a3a'); eg.addColorStop(1, '#1a1410');
    ex.fillStyle = eg; ex.fillRect(0, 0, 64, 32);
    ex.fillStyle = 'rgba(255,240,200,0.9)'; ex.beginPath(); ex.arc(18, 8, 4, 0, 7); ex.fill();
    const envTex = new THREE.CanvasTexture(ec); envTex.mapping = THREE.EquirectangularReflectionMapping; envTex.encoding = THREE.sRGBEncoding;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    Object.assign(R3, { ok: true, renderer, scene, cam, W, H });
  } catch (e) { console.warn('3D indisponível:', e); }
})();

// ---------- materiais ----------
/* memória (28/11): mapa com teto, o usado há mais tempo sai primeiro; sem isso cada morador novo deixava esqueleto, rosto e imagem para sempre (vazamento medido: +525 MB em 8 min passeando) */
function lruMap(M, cap, onEvict) { const G0 = Map.prototype.get, S0 = Map.prototype.set, D0 = Map.prototype.delete;
  M.get = function (k) { const v = G0.call(this, k); if (v !== undefined) { D0.call(this, k); S0.call(this, k, v); } return v; };
  M.set = function (k, v) { D0.call(this, k); S0.call(this, k, v); while (this.size > (typeof cap === 'function' ? cap() : cap)) { const k0 = this.keys().next().value, v0 = G0.call(this, k0); D0.call(this, k0); if (onEvict && v0 !== v) try { onEvict(v0, k0); } catch (e) { } } return this; };
  return M; }
const MATS = lruMap(new Map(), 600);
function mat(hex, kind = 'cloth', extra = {}) {
  const key = hex + kind + JSON.stringify(extra);
  let m = MATS.get(key);
  if (m) return m;
  const base = { color: new THREE.Color(hex).convertSRGBToLinear() };
  const P = {
    metal: { metalness: 0.9, roughness: 0.32 }, gold: { metalness: 1, roughness: 0.25 }, darkmetal: { metalness: 0.85, roughness: 0.45 },
    leather: { metalness: 0.05, roughness: 0.72 }, cloth: { metalness: 0, roughness: 0.92 }, skin: { metalness: 0, roughness: 0.62 },
    wood: { metalness: 0, roughness: 0.8 }, fur: { metalness: 0, roughness: 1 }, bone: { metalness: 0, roughness: 0.7 }, slime: { metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.82 },
    hair: { metalness: 0.05, roughness: 0.55 }, gem: { metalness: 0.2, roughness: 0.1 },
  }[kind] || {};
  m = new THREE.MeshStandardMaterial({ ...base, ...P, ...extra });
  if (extra.emissive) m.emissive = new THREE.Color(extra.emissive).convertSRGBToLinear();
  MATS.set(key, m);
  return m;
}
// geometrias reutilizadas
const GEO = {};
function geo(name, make) { return GEO[name] || (GEO[name] = make()); }
const capG = (r, len) => geo('cap' + r + '_' + len, () => new THREE.CapsuleGeometry(r, len, 6, 12));
const sphG = (r) => geo('sph' + r, () => new THREE.SphereGeometry(r, 20, 14));
const cylG = (r1, r2, h, s = 14) => geo(`cyl${r1}_${r2}_${h}_${s}`, () => new THREE.CylinderGeometry(r1, r2, h, s));
const boxG = (x, y, z) => geo(`box${x}_${y}_${z}`, () => new THREE.BoxGeometry(x, y, z));
const coneG = (r, h, s = 14) => geo(`cone${r}_${h}_${s}`, () => new THREE.ConeGeometry(r, h, s));
const torG = (r, t, arc = Math.PI * 2) => geo(`tor${r}_${t}_${arc}`, () => new THREE.TorusGeometry(r, t, 8, 24, arc));
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; }
function joint(parent, x, y, z) { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); return j; }

// ---------- montagem do humanoide ----------
// L = visual (heroLook / NPC_LOOKS), com tons em .hex
function buildHumanoid(L, opts = {}) {
  const S = opts.scale || 1;
  const root = new THREE.Group();
  const hips = joint(root, 0, 0.95 * S, 0);
  const spine = joint(hips, 0, 0.02 * S, 0);
  const R = {};
  const hx = h => (h && h.hex) || h || '#888888';
  const bare = L.armor === 'bare';   /* sem camisa (banho): corpo de pele, só a sunga */
  const fem = !!L.fem, FW = fem ? 0.86 : 1;   /* corpo feminino: ombros mais estreitos, cintura fina, quadril, busto e braços mais finos */
  const armorK = bare ? 'skin' : L.armor === 'plate' ? (L.pattern === 'scales' ? 'darkmetal' : (L.head === 'winged' || L.head === 'sunhelm' ? 'gold' : 'metal')) : L.armor === 'leather' ? 'leather' : 'cloth';
  const bodyM = mat(hx(L.body), armorK), body2M = mat(hx(L.body2), L.armor === 'plate' ? 'leather' : 'leather');
  const skinM = mat(hx(L.skin), 'skin'), legM = bare ? skinM : mat(hx(L.legs), L.armor === 'plate' ? armorK : 'cloth'), bootM = bare ? skinM : mat(hx(L.boots), 'leather');
  const accM = mat(hx(L.accent), 'cloth'), trimM = mat(hx(L.trim), 'gold');
  const robe = L.armor === 'robe';
  // tronco
  const chest = joint(spine, 0, 0.28 * S, 0);
  const torso = mesh(capG(0.17 * S, 0.3 * S), bodyM, 0, 0.02 * S, 0); torso.scale.set(fem ? 0.95 : 1.15, 1, fem ? 0.7 : 0.75); chest.add(torso);
  const belly = mesh(capG(0.14 * S, 0.12 * S), bodyM, 0, -0.2 * S, 0); belly.scale.set(fem ? 0.8 : 1.1, 1, fem ? 0.66 : 0.75); spine.add(belly);
  if (fem) { const bm = bare ? skinM : bodyM; for (const s of [-1, 1]) { const bu = mesh(sphG(0.07 * S), bm, s * 0.068 * S, 0.07 * S, 0.092 * S); bu.scale.set(1, 0.95, 0.9); chest.add(bu); }   /* busto */
    if (!robe) { const hq = mesh(capG(0.15 * S, 0.08 * S), bare ? skinM : legM, 0, -0.25 * S, 0); hq.scale.set(1.3, 1, 0.9); spine.add(hq); }
    if (!robe && !bare && !L.gi) { const sk = mesh(cylG(0.17 * S, 0.255 * S, 0.24 * S, 16), accM, 0, -0.31 * S, 0); sk.scale.set(1.05, 1, 0.86); spine.add(sk); const hm = mesh(cylG(0.257 * S, 0.257 * S, 0.02 * S, 16), trimM, 0, -0.425 * S, 0); hm.scale.set(1.05, 1, 0.86); spine.add(hm); } }   /* saiote de batalha com barra dourada */   /* quadril */
  const belt = mesh(cylG(0.165 * S, 0.165 * S, 0.06 * S), body2M, 0, -0.06 * S, 0); belt.scale.set(1.05, 1, 0.78); spine.add(belt);
  const buckle = mesh(boxG(0.06 * S, 0.05 * S, 0.02 * S), trimM, 0, -0.06 * S, 0.13 * S); spine.add(buckle);
  if (bare && fem) { buckle.visible = false; belt.visible = false; const tm = mat(hx(L.trunks || '#2a3a5a'), 'cloth');   /* biquíni: a parte de baixo, as duas taças e a faixa nas costas */
    const bt = mesh(capG(0.155 * S, 0.1 * S), tm, 0, -0.19 * S, 0); bt.scale.set(1.3, 1, 0.9); spine.add(bt); const wb = mesh(cylG(0.172 * S, 0.172 * S, 0.03 * S), mat('#f2ece0', 'cloth'), 0, -0.1 * S, 0); wb.scale.set(0.98, 1, 0.74); spine.add(wb); R.trunks = bt; R.trunksM = tm;   /* a parte de baixo tem o mesmo visual da sunga: calção com cós branco e pernas curtas */
    for (const s of [-1, 1]) { const cp = mesh(sphG(0.074 * S), tm, s * 0.068 * S, 0.068 * S, 0.094 * S); cp.scale.set(1.02, 0.88, 0.9); chest.add(cp); }
    const bd = mesh(cylG(0.172 * S, 0.172 * S, 0.022 * S), tm, 0, 0.05 * S, 0); bd.scale.set(0.99, 1, 0.725); chest.add(bd); }
  else if (bare) { buckle.visible = false; belt.visible = false; const tm = mat(hx(L.trunks || '#2a3a5a'), 'cloth'); const tr = mesh(capG(0.155 * S, 0.1 * S), tm, 0, -0.17 * S, 0); tr.scale.set(1.12, 1, 0.8); spine.add(tr); const wb = mesh(cylG(0.172 * S, 0.172 * S, 0.03 * S), mat('#f2ece0', 'cloth'), 0, -0.1 * S, 0); wb.scale.set(1.05, 1, 0.78); spine.add(wb); R.trunks = tr; R.trunksM = tm; }
  if (L.armor === 'plate') {
    const tab = mesh(boxG(0.16 * S, 0.5 * S, 0.02 * S), accM, 0, -0.08 * S, 0.135 * S); chest.add(tab);
    const em = mesh(boxG(0.07 * S, 0.07 * S, 0.012 * S), trimM, 0, 0.06 * S, 0.15 * S); em.rotation.z = Math.PI / 4; chest.add(em);
  }
  if (L.gi) {   /* gi branco por cima da hakama: jaqueta transpassada, mangas largas e faixa preta */
    const gm = mat(hx(L.gi), 'cloth'); const j = mesh(capG(0.18 * S, 0.32 * S), gm, 0, 0.0, 0); j.scale.set(1.17, 1, 0.8); chest.add(j);
    const lap = mesh(boxG(0.04 * S, 0.34 * S, 0.02 * S), mat('#d8d2c4', 'cloth'), 0.02 * S, 0.02 * S, 0.142 * S); lap.rotation.z = 0.45; chest.add(lap);
    const ob = mesh(cylG(0.178 * S, 0.178 * S, 0.07 * S), mat('#141414', 'cloth'), 0, -0.07 * S, 0); ob.scale.set(1.08, 1, 0.8); spine.add(ob); R.gi = gm; }
  if (L.armor === 'vest') { const ap = mesh(boxG(0.22 * S, 0.5 * S, 0.02 * S), body2M, 0, -0.12 * S, 0.12 * S); chest.add(ap); }
  if (L.obi) {   /* obi largo com faixa dourada, laço atrás e as caudas longas (darari) até os pés */
    const om = mat(hx(L.obi), 'cloth'), og = mat(hx(L.obiGold || '#d4a94a'), 'gold'); const ob = mesh(cylG(0.185 * S, 0.185 * S, 0.17 * S), om, 0, -0.04 * S, 0); ob.scale.set(1.08, 1, 0.82); spine.add(ob);
    for (const yy of [-0.005, -0.075]) { const st = mesh(cylG(0.188 * S, 0.188 * S, 0.014 * S), og, 0, yy * S, 0); st.scale.set(1.08, 1, 0.83); spine.add(st); }
    const kn = mesh(boxG(0.24 * S, 0.14 * S, 0.08 * S), om, 0, -0.03 * S, -0.17 * S); spine.add(kn);
    for (const s2 of [-1, 1]) { const tl2 = mesh(boxG(0.1 * S, 0.62 * S, 0.02 * S), om, s2 * 0.055 * S, -0.38 * S, -0.2 * S); tl2.rotation.x = 0.06; spine.add(tl2); const tg = mesh(boxG(0.102 * S, 0.02 * S, 0.022 * S), og, s2 * 0.055 * S, -0.66 * S, -0.215 * S); spine.add(tg); } }
  if (L.collar) { const cl = mesh(cylG(0.075 * S, 0.09 * S, 0.05 * S, 12), mat(hx(L.collar), 'cloth'), 0, 0.25 * S, 0.01 * S); cl.scale.set(1, 1, 0.8); chest.add(cl); }
  if (L.sakura && robe) { const pk = mat('#f4b8c8', 'cloth'), wh = mat('#fbeef0', 'cloth'); for (let q = 0; q < 16; q++) { const t = 0.15 + (q % 8) * 0.1, a = (q * 2.399) % (Math.PI * 2) - Math.PI / 2, rr = (0.17 + t * t * 0.17 + t * 0.05) * S + 0.004 * S; if (Math.sin(a) < -0.3) continue; const fl2 = mesh(sphG(0.022 * S), q % 3 ? pk : wh, Math.cos(a) * rr, -0.04 * S - t * 0.82 * S, Math.sin(a) * rr * 0.82); fl2.scale.set(1, 1, 0.4); spine.add(fl2); } }   /* flores de cerejeira no quimono */
  if (L.apron) {   /* avental de serviço: peitilho, saia até os joelhos e laço na cintura */
    const am = mat(hx(L.apron), 'cloth'); chest.add(mesh(boxG(0.2 * S, 0.2 * S, 0.016 * S), am, 0, 0.0, 0.135 * S));
    const sk = mesh(boxG(0.3 * S, 0.42 * S, 0.016 * S), am, 0, -0.3 * S, robe ? 0.2 * S : 0.15 * S); sk.rotation.x = robe ? -0.16 : -0.08; spine.add(sk);
    const tie = mesh(cylG(0.172 * S, 0.172 * S, 0.03 * S), am, 0, -0.08 * S, 0); tie.scale.set(1.07, 1, 0.8); spine.add(tie);
    for (const s of [-1, 1]) { const bw = mesh(sphG(0.03 * S), am, s * 0.035 * S, -0.08 * S, -0.15 * S); bw.scale.set(1.3, 0.8, 0.6); spine.add(bw); }
    for (const s of [-1, 1]) { const st = mesh(boxG(0.018 * S, 0.22 * S, 0.012 * S), am, s * 0.075 * S, 0.12 * S, 0.1 * S); st.rotation.x = -0.35; chest.add(st); } }
  if (robe) {
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.17 + t * t * 0.17 + t * 0.05, -t * 0.82)); }
    const rg = geo('robe' + S, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p.x * S, p.y * S)), 20));
    const rb = mesh(rg, mat(hx(L.body), 'cloth', { side: THREE.DoubleSide }), 0, -0.04 * S, 0); rb.scale.set(1, 1, 0.82); spine.add(rb);   // torno gerado de cima para baixo: normais para dentro, então desenha os dois lados
    const hem = mesh(torG(0.38 * S, 0.018 * S), trimM, 0, -0.86 * S, 0); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.82, 1); spine.add(hem);
    R.robe = rb; R.hem = hem; R.robeS = S; R.robeW = L.furisode ? 0.7 : 1;   /* quimono de maiko: silhueta reta */
  }
  // pescoço e cabeça
  const neckJ = joint(chest, 0, 0.27 * S, 0);
  neckJ.add(mesh(cylG(0.055 * S, 0.06 * S, 0.1 * S), skinM, 0, 0.03 * S, 0));
  const head = joint(neckJ, 0, 0.16 * S, 0);
  buildHead(head, L, S, skinM, accM, trimM);
  // braços
  const arm = (side) => {
    const sh = joint(chest, side * (fem ? 0.195 : 0.22) * S, 0.17 * S, 0);
    const up = mesh(capG((robe ? 0.07 : 0.058) * FW * S, 0.2 * S), bare ? skinM : L.gi ? mat(hx(L.gi), 'cloth') : robe ? mat(hx(L.body), 'cloth') : (L.armor === 'plate' ? bodyM : mat(hx(L.armor === 'vest' ? '#cfc6b4' : L.body.hex || L.body), L.armor === 'leather' ? 'leather' : 'cloth')), 0, -0.14 * S, 0); sh.add(up);
    if (L.pauldron) {
      const pM = L.pauldron === 'wing' ? trimM : bodyM;
      const pd = mesh(sphG(0.11 * S), pM, side * 0.02 * S, 0.0, 0); pd.scale.set(1.15, 0.8, 1); sh.add(pd);
      if (L.pauldron === 'spike') for (let k = 0; k < 2; k++) { const sp = mesh(coneG(0.025 * S, 0.12 * S, 8), bodyM, side * (0.03 + k * 0.04) * S, 0.1 * S, (k - 0.5) * 0.06 * S); sp.rotation.z = -side * 0.4; sh.add(sp); }
      if (L.pauldron === 'wing') { const wg = mesh(boxG(0.02 * S, 0.14 * S, 0.1 * S), mat('#f4efe2', 'cloth'), side * 0.1 * S, 0.1 * S, 0); wg.rotation.z = -side * 0.5; sh.add(wg); }
    }
    const el = joint(sh, 0, -0.29 * S, 0);
    const fM = L.gi ? mat(hx(L.gi), 'cloth') : L.armor === 'plate' ? bodyM : L.armor === 'leather' ? body2M : robe ? mat(hx(L.body), 'cloth') : skinM;
    el.add(mesh(capG((robe ? 0.075 : 0.05) * FW * S, 0.18 * S), fM, 0, -0.12 * S, 0));
    if (robe) { const cuff = mesh(torG(0.075 * S, 0.012 * S), trimM, 0, -0.22 * S, 0); cuff.rotation.x = Math.PI / 2; el.add(cuff); }
    let slv = null; if (L.furisode) { slv = new THREE.Group(); slv.position.set(side * 0.055 * S, -0.06 * S, -0.01 * S); el.add(slv); slv.add(furisodeSleeve(L, S, side, hx)); }   /* manga longa do furisode: tecido curvo estampado, com forro */
    const hand = joint(el, 0, -0.27 * S, 0);
    hand.add(mesh(sphG(0.045 * S), L.armor === 'plate' ? bodyM : skinM, 0, 0, 0));
    if (L.mglove && side > 0) { const gm = mat('#c9a24a', 'metal'); hand.add(mesh(sphG(0.056 * S), gm, 0, 0, 0)); const cf = mesh(torG(0.05 * S, 0.012 * S), mat('#8a6a2a', 'metal'), 0, 0.05 * S, 0); cf.rotation.x = Math.PI / 2; hand.add(cf); for (let q = 0; q < 3; q++) hand.add(mesh(boxG(0.012 * S, 0.05 * S, 0.012 * S), gm, (q - 1) * 0.022 * S, -0.05 * S, 0.02 * S)); }   /* luva mecânica de latão (Sxan) */
    return { sh, el, hand, slv };
  };
  R.A = arm(-1); R.B = arm(1);
  // pernas
  const leg = (side) => {
    const hp = joint(hips, side * 0.1 * S, 0, 0);
    hp.add(mesh(capG(0.075 * S, 0.3 * S), legM, 0, -0.21 * S, 0));
    if (bare) hp.add(mesh(cylG(0.088 * S, 0.084 * S, 0.12 * S), mat(hx(L.trunks || '#2a3a5a'), 'cloth'), 0, -0.07 * S, 0));   /* perna da sunga */
    const kn = joint(hp, 0, -0.43 * S, 0);
    if (L.armor === 'plate') kn.add(mesh(sphG(0.065 * S), bodyM, 0, 0, 0.03 * S));
    kn.add(mesh(capG(0.062 * S, 0.24 * S), legM, 0, -0.17 * S, 0));
    const boot = mesh(capG(0.068 * S, 0.14 * S), bootM, 0, -0.3 * S, 0); kn.add(boot);
    const ft = joint(kn, 0, -0.43 * S, 0);
    const foot = mesh(boxG(0.1 * S, 0.07 * S, 0.22 * S), bootM, 0, 0.02 * S, 0.05 * S); ft.add(foot);
    return { hp, kn, ft };
  };
  R.LA = leg(-1); R.LB = leg(1);
  if (bare && L.tats && typeof tatMat === 'function') {   /* tatuagens: decalques de tinta sobre a pele, só no corpo sem roupa */
    const put = (parent, i, x, y, z, ry, sz) => { if (!i || !TATS[i]) return; const m = new THREE.Mesh(geo('tat' + sz.toFixed(3), () => new THREE.PlaneGeometry(sz, sz)), tatMat(TATS[i].id)); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); };
    const ax = (0.058 * FW + 0.006) * S, zc = (fem ? 0.126 : 0.134) * S;
    put(R.A.sh, L.tats[0], -ax, -0.15 * S, 0, -Math.PI / 2, 0.14 * S); put(R.B.sh, L.tats[1], ax, -0.15 * S, 0, Math.PI / 2, 0.14 * S);
    put(chest, L.tats[2], 0, (fem ? 0.185 : 0.09) * S, zc - (fem ? 0.012 * S : 0), 0, (fem ? 0.1 : 0.17) * S); put(chest, L.tats[3], 0, (fem ? -0.075 : 0.08) * S, -zc + (fem ? 0.012 * S : 0), Math.PI, (fem ? 0.15 : 0.21) * S);   /* nas mulheres vai na lombar, abaixo do cabelo comprido */
    put(R.LA.hp, L.tats[4], -0.081 * S, -0.32 * S, 0, -Math.PI / 2, 0.14 * S);
    put(R.A.sh, L.tats[0], 0, -0.15 * S, ax, 0, 0.11 * S); put(R.B.sh, L.tats[1], 0, -0.15 * S, ax, 0, 0.11 * S); put(R.LA.hp, L.tats[4], 0, -0.34 * S, 0.082 * S, 0, 0.13 * S); }   /* e também de frente, para aparecerem em qualquer ângulo */
  // capa (malha que dobra conforme o movimento)
  if (L.cape) {
    const cg = new THREE.PlaneGeometry(0.5 * S, 1.05 * S, 4, 10);
    cg.translate(0, -0.52 * S, 0);
    const cape = new THREE.Mesh(cg, mat(hx(L.capeTone), 'cloth', { side: THREE.DoubleSide }));
    cape.position.set(0, 0.24 * S, -0.13 * S); chest.add(cape);
    R.cape = cape; R.capeBase = Float32Array.from(cg.attributes.position.array);
  }
  // aljava
  if (L.quiver) { const QV = new THREE.Group(); chest.add(QV); R.qv = QV;   /* grupo: com mochila grande a aljava desce para o quadril */
    const q = mesh(cylG(0.06 * S, 0.05 * S, 0.5 * S), mat('#5a3a22', 'leather'), 0.08 * S, 0, -0.16 * S); q.rotation.z = -0.35; QV.add(q);
    for (let k = 0; k < 5; k++) { const ar = mesh(cylG(0.006 * S, 0.006 * S, 0.12 * S, 5), mat('#e8e2d0', 'cloth'), 0.15 * S + (k - 2) * 0.012 * S, 0.27 * S, -0.16 * S + (k % 2) * 0.02 * S); ar.rotation.z = -0.35; QV.add(ar); const fl = mesh(boxG(0.025 * S, 0.04 * S, 0.004 * S), mat('#a83226', 'cloth'), 0.16 * S + (k - 2) * 0.012 * S, 0.32 * S, -0.16 * S + (k % 2) * 0.02 * S); fl.rotation.z = -0.35; QV.add(fl); }
  }
  // arma e escudo
  R.weapon = buildWeapon(L, S, trimM);
  if (R.weapon) { if (R.weapon.bow) chest.add(R.weapon.obj); else R.A.hand.add(R.weapon.obj); }
  if (L.shield) { const sh = buildShield(L, S, accM, trimM); chest.add(sh); R.shield = sh; }
  Object.assign(R, { root, hips, spine, chest, head, neckJ });
  return R;
}

function buildHead(head, L, S, skinM, accM, trimM) {
  const hx = h => (h && h.hex) || h || '#888888';
  const skull = mesh(sphG(0.105 * S), skinM, 0, 0, 0); skull.scale.set(0.92, 1.05, 1); head.add(skull);
  const jaw = mesh(sphG(0.08 * S), skinM, 0, -0.05 * S, 0.02 * S); jaw.scale.set(0.9, 0.85, 1); head.add(jaw);
  const nose = mesh(coneG(0.018 * S, 0.05 * S, 6), skinM, 0, -0.01 * S, 0.1 * S); nose.rotation.x = Math.PI / 2; head.add(nose);
  head.userData.eyes = []; head.userData.lids = [];
  for (const s of [-1, 1]) { const ew = mesh(sphG(0.014 * S), mat('#f2ece0', 'skin'), s * 0.035 * S, 0.015 * S, 0.088 * S), ep = mesh(sphG(0.008 * S), mat(hx(L.eyes ? '#1a140e' : '#1a140e'), 'gem'), s * 0.035 * S, 0.015 * S, 0.1 * S); head.add(ew); head.add(ep); head.userData.eyes.push(ew, ep);
    { const lid = mesh(sphG(0.017 * S), skinM, s * 0.035 * S, 0.016 * S, 0.091 * S); lid.scale.set(1.15, 0.75, 0.9); lid.visible = false; head.add(lid); const lash = mesh(boxG(0.03 * S, 0.004 * S, 0.006 * S), mat('#2a1a10', 'hair'), s * 0.035 * S, 0.008 * S, 0.104 * S); lash.rotation.z = s * -0.12; lash.visible = false; head.add(lash); head.userData.lids.push(lid, lash); }   /* pálpebras (olhos fechados) */ head.add(mesh(boxG(0.04 * S, 0.008 * S, 0.01 * S), mat(hx(L.hair || '#3a2a1e'), 'hair'), s * 0.036 * S, 0.04 * S, 0.095 * S)); head.add(mesh(sphG(0.025 * S), skinM, s * 0.1 * S, 0, 0)); }
  const hairM = mat(hx(L.hair || '#3a2a1e'), 'hair');
  const helm = L.head === 'greathelm' || L.head === 'horned' || L.head === 'winged' || ['wolfhelm', 'wyvernhelm', 'owlhelm', 'boarhelm', 'sunhelm'].includes(L.head);
  const hood = ['hood', 'furhood', 'astralhood', 'antlerhood'].includes(L.head);
  if (L.topknot) { const hm2 = mat(hx(L.hair), 'hair'); const ring = mesh(sphG(0.108 * S), hm2, 0, -0.005 * S, -0.012 * S); ring.geometry = geo('fringe' + S, () => new THREE.SphereGeometry(0.108 * S, 18, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.2)); head.add(ring); const kn = mesh(sphG(0.034 * S), hm2, 0, 0.1 * S, -0.06 * S); head.add(kn); const tie = mesh(cylG(0.016 * S, 0.016 * S, 0.02 * S, 8), mat('#8a1a1a', 'cloth'), 0, 0.085 * S, -0.05 * S); head.add(tie); }   /* careca com coque */
  if (L.brows) for (const s of [-1, 1]) { const bw = mesh(boxG(0.045 * S, 0.012 * S, 0.012 * S), mat(hx(L.brows), 'hair'), s * 0.037 * S, 0.04 * S, 0.097 * S); bw.rotation.z = s * 0.3; head.add(bw); }
  if (L.hair && !helm && !hood && !L.bald) {
    const cap = mesh(sphG(0.112 * S), hairM, 0, 0.02 * S, -0.01 * S); cap.scale.set(0.95, 0.9, 1.02); head.add(cap);
    cap.geometry = geo('hairCap' + S, () => new THREE.SphereGeometry(0.112 * S, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55));
    cap.rotation.x = -0.42;   // inclina para trás: a franja sobe acima dos olhos e a nuca fica coberta
    if (L.hairStyle === 'long') { const back = mesh(capG(0.09 * S, 0.22 * S), hairM, 0, -0.12 * S, -0.05 * S); back.scale.set(1.1, 1, 0.6); head.add(back); }
    if (L.hairStyle === 'curly') { for (let q = 0; q < 9; q++) { const a2 = Math.PI * 1.5 + (q / 8 - 0.5) * Math.PI * 1.35; head.add(mesh(sphG(0.046 * S), hairM, Math.cos(a2) * 0.088 * S, 0.045 * S + Math.sin(q * 2.1) * 0.02 * S, Math.sin(a2) * 0.088 * S - 0.01 * S)); } for (let q = 0; q < 5; q++) { const a2 = q / 5 * 6.283; head.add(mesh(sphG(0.05 * S), hairM, Math.cos(a2) * 0.045 * S, 0.112 * S, Math.sin(a2) * 0.045 * S - 0.02 * S)); } }   /* cacheado: cachos atrás, dos lados e no alto, sem cobrir o rosto */
    if (L.hairStyle === 'bun') { const bn = mesh(sphG(0.055 * S), hairM, 0, 0.09 * S, -0.085 * S); head.add(bn); }   /* coque */
    if (L.hairStyle === 'braid') { const br2 = mesh(capG(0.028 * S, 0.3 * S), hairM, 0, -0.19 * S, -0.09 * S); br2.rotation.x = 0.12; head.add(br2); head.add(mesh(sphG(0.034 * S), hairM, 0, -0.37 * S, -0.115 * S)); }   /* trança pelas costas */
    if (L.hairStyle === 'tail') { const tl3 = mesh(capG(0.035 * S, 0.2 * S), hairM, 0, -0.06 * S, -0.13 * S); tl3.rotation.x = 0.5; head.add(tl3); }   /* rabo de cavalo */
    if (L.hairStyle === 'mohawk') { cap.visible = false; for (let q = 0; q < 5; q++) head.add(mesh(boxG(0.022 * S, 0.075 * S, 0.045 * S), hairM, 0, 0.115 * S - Math.abs(q - 2) * 0.012 * S, (q - 2) * 0.042 * S - 0.01 * S)); }   /* moicano */
    if (L.fem && L.hairStyle !== 'bun' && L.hairStyle !== 'short' && L.hairStyle !== 'braid' && L.hairStyle !== 'tail' && L.hairStyle !== 'curly' && !L.nihongami && !L.topknot) { const back = mesh(capG(0.1 * S, 0.34 * S), hairM, 0, -0.2 * S, -0.065 * S); back.scale.set(1.15, 1, 0.55); head.add(back); for (const s of [-1, 1]) { const lk = mesh(capG(0.036 * S, 0.2 * S), hairM, s * 0.092 * S, -0.12 * S, 0.02 * S); lk.rotation.z = s * 0.08; head.add(lk); } }   /* cabelo comprido: cai pelas costas e duas mechas na frente dos ombros */
  }
  else if (L.fem && L.hair && !L.bald && !L.nihongami) { const tail = mesh(capG(0.05 * S, 0.3 * S), hairM, 0, -0.2 * S, -0.1 * S); tail.rotation.x = 0.18; head.add(tail); for (const s of [-1, 1]) { const lk = mesh(capG(0.03 * S, 0.16 * S), hairM, s * 0.095 * S, -0.13 * S, 0.03 * S); head.add(lk); } }   /* de elmo ou capuz: a trança sai por trás e duas mechas escapam na frente */
  if (L.nihongami) {   /* coque de maiko: volume no alto, abas dos lados, flores e pingentes dourados */
    const hm = mat(hx(L.hair || '#0e0a0a'), 'hair'); const top = mesh(sphG(0.085 * S), hm, 0, 0.12 * S, -0.03 * S); top.scale.set(1.2, 0.8, 1); head.add(top); for (const s2 of [-1, 1]) { const wg = mesh(sphG(0.06 * S), hm, s2 * 0.1 * S, 0.03 * S, -0.03 * S); wg.scale.set(0.8, 1, 1.1); head.add(wg); } const bk = mesh(sphG(0.07 * S), hm, 0, 0.02 * S, -0.11 * S); head.add(bk);
    const fl = ['#e83a5a', '#f4b8c8', '#ffffff', '#e8c040', '#c8302a']; for (let q = 0; q < 9; q++) { const a = -0.9 + q * 0.22; head.add(mesh(sphG(0.022 * S), mat(fl[q % 5], 'cloth'), Math.sin(a) * 0.11 * S, 0.1 * S + Math.cos(a * 2) * 0.02 * S, 0.02 * S - Math.abs(a) * 0.03 * S)); }
    for (let q = 0; q < 4; q++) head.add(mesh(boxG(0.006 * S, 0.07 * S, 0.004 * S), mat('#d4a94a', 'gold'), 0.08 * S + q * 0.008 * S, 0.02 * S - q * 0.004 * S, 0.03 * S)); head.add(mesh(sphG(0.012 * S), mat('#d4a94a', 'gold'), -0.06 * S, 0.17 * S, 0)); }
  if (L.lips) head.add(mesh(boxG(0.022 * S, 0.008 * S, 0.006 * S), mat(hx(L.lips), 'skin'), 0, -0.047 * S, 0.096 * S));
  if (L.fez) {   /* fez de feltro com borla preta */
    const fm = mat(hx(L.fez), 'cloth'), fz = mesh(cylG(0.075 * S, 0.095 * S, 0.12 * S, 16), fm, 0, 0.11 * S, -0.005 * S); head.add(fz); head.add(mesh(cylG(0.075 * S, 0.075 * S, 0.006 * S, 16), mat('#6a1410', 'cloth'), 0, 0.172 * S, -0.005 * S));
    const ts = mesh(cylG(0.006 * S, 0.012 * S, 0.1 * S, 6), mat('#141010', 'cloth'), 0.05 * S, 0.12 * S, -0.06 * S); ts.rotation.z = -0.35; head.add(ts); }
  if (L.mustache) { const mm = mat(hx(L.mustache), 'hair'); for (const s of [-1, 1]) { const ms = mesh(boxG(0.045 * S, 0.012 * S, 0.014 * S), mm, s * 0.022 * S, -0.035 * S, 0.096 * S); ms.rotation.z = s * -0.25; head.add(ms); } }
  if (L.scarf && !Array.isArray(L.scarf)) {   /* lenço amarrado na cabeça, com o nó atrás (um par de cores é o cachecol das casas da escola, no skins2) */
    const scm = mat(hx(L.scarf), 'cloth'); const sc = mesh(sphG(0.118 * S), scm, 0, 0.025 * S, -0.01 * S); sc.geometry = geo('scarf' + S, () => new THREE.SphereGeometry(0.118 * S, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)); sc.rotation.x = -0.5; head.add(sc);
    const kn = mesh(sphG(0.035 * S), scm, 0, -0.03 * S, -0.115 * S); head.add(kn); for (const s of [-1, 1]) { const tl = mesh(boxG(0.03 * S, 0.09 * S, 0.01 * S), scm, s * 0.025 * S, -0.08 * S, -0.115 * S); tl.rotation.z = s * 0.3; head.add(tl); } }
  if (L.goggles) { const gm = mat('#c9a24a', 'metal'), lm = mat('#3a5a4a', 'metal'), st = mat('#3a2a1a', 'leather'); for (const s of [-1, 1]) { const ring = mesh(cylG(0.042 * S, 0.042 * S, 0.05 * S, 12), gm, s * 0.046 * S, 0.095 * S, 0.088 * S); ring.rotation.x = Math.PI / 2 - 0.55; head.add(ring); const ln = mesh(cylG(0.033 * S, 0.033 * S, 0.052 * S, 12), lm, s * 0.046 * S, 0.095 * S, 0.091 * S); ln.rotation.x = Math.PI / 2 - 0.55; head.add(ln); } head.add(mesh(boxG(0.03 * S, 0.012 * S, 0.012 * S), gm, 0, 0.098 * S, 0.112 * S)); const band = mesh(torG(0.116 * S, 0.012 * S), st, 0, 0.08 * S, 0); band.rotation.x = Math.PI / 2 - 0.3; head.add(band); }   /* óculos de solda na testa (Sxan) */
  if (L.eyepatch) { const pm = mat('#1a1614', 'leather'); head.add(mesh(boxG(0.04 * S, 0.035 * S, 0.012 * S), pm, L.eyepatch * 0.035 * S, 0.015 * S, 0.1 * S)); const bd2 = mesh(torG(0.1 * S, 0.006 * S), pm, 0, 0.03 * S, 0); bd2.rotation.x = Math.PI / 2; bd2.rotation.y = L.eyepatch * 0.25; head.add(bd2); }   /* tapa-olho */
  if (L.beard && L.beardStyle === 'mustache') { const bm2 = mat(hx(L.beard), 'hair'); for (const sd of [-1, 1]) { const mu = mesh(capG(0.012 * S, 0.035 * S), bm2, sd * 0.022 * S, -0.04 * S, 0.1 * S); mu.rotation.z = sd * 1.25; head.add(mu); } }   /* bigode */
  else if (L.beard && L.beardStyle === 'goatee') { const gt = mesh(coneG(0.03 * S, 0.09 * S, 8), mat(hx(L.beard), 'hair'), 0, -0.115 * S, 0.075 * S); gt.rotation.x = Math.PI; head.add(gt); head.add(mesh(boxG(0.05 * S, 0.012 * S, 0.012 * S), mat(hx(L.beard), 'hair'), 0, -0.04 * S, 0.1 * S)); }   /* cavanhaque */
  else if (L.beard && !L.braids) { const b = mesh(coneG(0.075 * S, L.beardLong ? 0.3 * S : 0.16 * S, 12), mat(hx(L.beard), 'hair'), 0, L.beardLong ? -0.19 * S : -0.12 * S, 0.05 * S); b.rotation.x = Math.PI; head.add(b); if (L.beardLong) head.add(mesh(capG(0.026 * S, 0.07 * S), mat(hx(L.beard), 'hair'), 0, -0.03 * S, 0.1 * S).rotateZ(Math.PI / 2)); }
  if (L.braids) {   /* barba cheia com duas tranças e argolas de ouro */
    const hm = mat(hx(L.beard), 'hair'), gold = mat('#d4a94a', 'metal'); const b = mesh(coneG(0.1 * S, 0.2 * S, 12), hm, 0, -0.12 * S, 0.055 * S); b.rotation.x = Math.PI; b.scale.set(1.1, 1, 0.8); head.add(b);
    for (const sx of [-1, 1]) { for (let k = 0; k < 4; k++) head.add(mesh(sphG(0.026 * S), hm, sx * 0.045 * S, (-0.2 - k * 0.045) * S, 0.07 * S)); head.add(mesh(cylG(0.024 * S, 0.024 * S, 0.02 * S, 8), gold, sx * 0.045 * S, -0.39 * S, 0.07 * S)); }
    head.add(mesh(capG(0.03 * S, 0.06 * S), hm, 0, -0.03 * S, 0.1 * S).rotateZ(Math.PI / 2)); }   /* bigode */
  if (L.scar) head.add(mesh(boxG(0.006 * S, 0.05 * S, 0.006 * S), mat('#9a5444', 'skin'), 0.05 * S, 0.0, 0.098 * S));
  const H = hx(L.headTone);
  if (helm) {
    const hm = L.head === 'winged' || L.head === 'sunhelm' ? mat(H, 'gold') : L.head === 'horned' || L.head === 'wyvernhelm' ? mat(H, 'darkmetal') : mat(H, 'metal');
    const g = mesh(cylG(0.118 * S, 0.122 * S, 0.24 * S, 20), hm, 0, 0.0, 0); head.add(g);
    head.add(mesh(sphG(0.118 * S), hm, 0, 0.12 * S, 0));
    head.add(mesh(boxG(0.17 * S, 0.018 * S, 0.02 * S), mat('#0c0a08', 'cloth'), 0, 0.015 * S, 0.115 * S));
    head.add(mesh(boxG(0.012 * S, 0.12 * S, 0.012 * S), hm, 0, -0.04 * S, 0.124 * S));
    if (L.head === 'greathelm') { const pl = mesh(capG(0.03 * S, 0.22 * S), mat(hx(L.plume), 'cloth'), 0, 0.26 * S, -0.08 * S); pl.rotation.x = -0.9; head.add(pl); }
    if (L.head === 'horned') for (const s of [-1, 1]) { const hn = mesh(coneG(0.035 * S, 0.22 * S, 10), mat('#d6c9aa', 'bone'), s * 0.15 * S, 0.12 * S, 0); hn.rotation.z = -s * 0.9; head.add(hn); }
    /* elmos das casas nobres */
    if (L.head === 'wolfhelm') { const fur = mat(hx(L.furTone || '#8a8478'), 'fur'); for (const s of [-1, 1]) { const ear = mesh(coneG(0.05 * S, 0.14 * S, 6), fur, s * 0.075 * S, 0.24 * S, -0.02 * S); ear.rotation.z = -s * 0.25; head.add(ear); } const rim = mesh(torG(0.13 * S, 0.035 * S), fur, 0, -0.12 * S, -0.01 * S); rim.rotation.x = Math.PI / 2; head.add(rim); }
    if (L.head === 'wyvernhelm') { const dk = mat('#141012', 'darkmetal'); for (let k = 0; k < 5; k++) { const sp = mesh(coneG(0.022 * S, (0.07 + (k === 1 || k === 2 ? 0.04 : 0)) * S, 6), dk, 0, 0.2 * S + Math.sin(k * 0.6) * 0.03 * S, (0.08 - k * 0.045) * S); sp.rotation.x = -0.4 - k * 0.15; head.add(sp); } for (const s of [-1, 1]) { const wg = mesh(boxG(0.01 * S, 0.12 * S, 0.2 * S), dk, s * 0.13 * S, 0.1 * S, -0.1 * S); wg.rotation.x = 0.5; wg.rotation.z = -s * 0.35; head.add(wg); } head.add(mesh(boxG(0.17 * S, 0.02 * S, 0.02 * S), mat('#a8281a', 'gem', { emissive: '#5a1008' }), 0, 0.015 * S, 0.117 * S)); }
    if (L.head === 'owlhelm') { const fm = mat(hx(L.trim || '#c9c2e8'), 'metal'); const mask = mesh(boxG(0.2 * S, 0.11 * S, 0.02 * S), fm, 0, 0.02 * S, 0.118 * S); head.add(mask); for (const s of [-1, 1]) { head.add(mesh(torG(0.026 * S, 0.008 * S), fm, s * 0.045 * S, 0.025 * S, 0.13 * S)); head.add(mesh(sphG(0.016 * S), mat('#e8a83a', 'gem', { emissive: '#6a4010' }), s * 0.045 * S, 0.025 * S, 0.128 * S)); const tuft = mesh(coneG(0.045 * S, 0.17 * S, 5), mat(hx(L.plume || '#e8e2f0'), 'cloth'), s * 0.08 * S, 0.24 * S, -0.01 * S); tuft.rotation.z = -s * 0.45; head.add(tuft); } const bk = mesh(coneG(0.02 * S, 0.06 * S, 4), fm, 0, -0.035 * S, 0.135 * S); bk.rotation.x = Math.PI; head.add(bk); }
    if (L.head === 'boarhelm') { const bone = mat('#ece2c8', 'bone'); for (const s of [-1, 1]) { const tk = mesh(coneG(0.028 * S, 0.17 * S, 6), bone, s * 0.08 * S, -0.02 * S, 0.12 * S); tk.rotation.z = s * 0.5; tk.rotation.x = -0.4; head.add(tk); } for (let k = 0; k < 7; k++) head.add(mesh(boxG(0.02 * S, 0.06 * S, 0.025 * S), mat('#2a1e14', 'fur'), 0, 0.24 * S, (0.07 - k * 0.028) * S)); head.add(mesh(sphG(0.03 * S), mat(H, 'metal'), 0, 0.03 * S, 0.125 * S)); }
    if (L.head === 'sunhelm') { const gd = mat('#f0c050', 'gold', { emissive: '#4a3008' }); const disc = mesh(cylG(0.12 * S, 0.12 * S, 0.012 * S, 20), gd, 0, 0.14 * S, -0.13 * S); disc.rotation.x = Math.PI / 2; head.add(disc); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, ry = mesh(coneG(0.018 * S, 0.08 * S, 4), gd, Math.cos(a) * 0.15 * S, 0.14 * S + Math.sin(a) * 0.15 * S, -0.135 * S); ry.rotation.z = a - Math.PI / 2; head.add(ry); } head.add(mesh(sphG(0.045 * S), mat('#2a1e10', 'darkmetal'), 0.012 * S, 0.15 * S, -0.12 * S)); }
    if (L.head === 'winged') for (const s of [-1, 1]) { const wg = mesh(boxG(0.012 * S, 0.16 * S, 0.12 * S), mat('#f4efe2', 'cloth'), s * 0.13 * S, 0.12 * S, -0.02 * S); wg.rotation.z = -s * 0.5; head.add(wg); }
  } else if (hood) {
    const hm = mat(H, L.head === 'furhood' ? 'fur' : 'cloth');
    const hd = mesh(geo('hood' + S, () => new THREE.SphereGeometry(0.13 * S, 20, 14, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI * 0.75)), hm, 0, 0.01 * S, -0.005 * S); head.add(hd);
    const drape = mesh(coneG(0.16 * S, 0.22 * S, 16), hm, 0, -0.14 * S, -0.03 * S); head.add(drape);
    if (L.head === 'furhood') { const rim = mesh(torG(0.1 * S, 0.025 * S), mat('#ecebe6', 'fur'), 0, 0, 0.08 * S); head.add(rim); for (const s of [-1, 1]) { const ear = mesh(coneG(0.03 * S, 0.07 * S, 6), mat('#ecebe6', 'fur'), s * 0.07 * S, 0.14 * S, 0); head.add(ear); } }
    if (L.head === 'astralhood') { const c = mesh(torG(0.108 * S, 0.008 * S), mat('#d8c070', 'gold', { emissive: '#6a5a20' }), 0, 0.05 * S, 0.01 * S); c.rotation.x = Math.PI / 2 - 0.2; head.add(c); head.add(mesh(sphG(0.014 * S), mat('#bfe3ff', 'gem', { emissive: '#4a8ac8' }), 0, 0.06 * S, 0.115 * S)); }
    if (L.head === 'antlerhood') for (const s of [-1, 1]) { const a1 = mesh(cylG(0.01 * S, 0.014 * S, 0.22 * S, 6), mat('#c8b48c', 'bone'), s * 0.08 * S, 0.2 * S, 0); a1.rotation.z = -s * 0.5; head.add(a1); const a2 = mesh(cylG(0.007 * S, 0.01 * S, 0.12 * S, 6), mat('#c8b48c', 'bone'), s * 0.15 * S, 0.26 * S, 0.02 * S); a2.rotation.z = -s * 1.1; head.add(a2); const a3 = mesh(cylG(0.006 * S, 0.009 * S, 0.1 * S, 6), mat('#c8b48c', 'bone'), s * 0.1 * S, 0.3 * S, 0); a3.rotation.z = s * 0.2; head.add(a3); }
  } else if (L.head === 'circlet') {
    const c = mesh(torG(0.105 * S, 0.008 * S), mat(hx(L.trim), 'gold'), 0, 0.04 * S, 0.01 * S); c.rotation.x = Math.PI / 2 - 0.15; head.add(c);
    head.add(mesh(sphG(0.013 * S), mat('#6fe0a8', 'gem', { emissive: '#2a8a5a' }), 0, 0.05 * S, 0.11 * S));
    for (const s of [-1, 1]) { const ear = mesh(coneG(0.02 * S, 0.07 * S, 6), skinM, s * 0.105 * S, 0.02 * S, -0.01 * S); ear.rotation.z = -s * 1.2; head.add(ear); }
  } else if (L.head === 'wizard') {
    const hm = mat(H, 'cloth');
    const brim = mesh(cylG(0.21 * S, 0.21 * S, 0.015 * S, 24), hm, 0, 0.07 * S, 0); head.add(brim);
    const cone = mesh(coneG(0.12 * S, 0.36 * S, 18), hm, 0, 0.25 * S, -0.03 * S); cone.rotation.x = -0.25; head.add(cone);
    const band = mesh(cylG(0.122 * S, 0.122 * S, 0.03 * S, 18), mat(hx(L.trim), 'gold'), 0, 0.09 * S, 0); head.add(band);
  } else if (L.head === 'cap') {
    const hm = mat(H, 'cloth'); head.add(mesh(cylG(0.15 * S, 0.15 * S, 0.012 * S, 20), hm, 0, 0.07 * S, 0.02 * S)); const top = mesh(sphG(0.11 * S), hm, 0, 0.09 * S, 0); top.scale.set(1, 0.55, 1); head.add(top);
    const fe = mesh(capG(0.01 * S, 0.14 * S), mat('#a8382a', 'cloth'), -0.08 * S, 0.17 * S, -0.04 * S); fe.rotation.z = 0.6; head.add(fe);
  } else if (L.head === 'helm') {
    const hm = mat(H, 'metal'); const top = mesh(sphG(0.12 * S), hm, 0, 0.04 * S, 0); top.scale.set(1, 0.85, 1); head.add(top); head.add(mesh(cylG(0.16 * S, 0.16 * S, 0.012 * S, 20), hm, 0, 0.02 * S, 0)); head.add(mesh(boxG(0.012 * S, 0.1 * S, 0.012 * S), hm, 0, -0.02 * S, 0.12 * S));
  }
}

function buildWeapon(L, S, trimM) {
  const k = L.weapon; if (!k) return null;
  const obj = new THREE.Group(); // aponta para -Y (para baixo) na mão
  const W = { obj };
  if (k === 'sword' || k === 'darkblade' || k === 'goldsword') {
    const len = (k === 'darkblade' ? 0.95 : 0.85) * S;
    const bladeM = k === 'darkblade' ? mat('#2a2224', 'darkmetal', { emissive: '#3a0a06' }) : k === 'goldsword' ? mat('#e8e8ee', 'metal', { emissive: '#3a3010' }) : mat('#cfd4dc', 'metal');
    const guardM = k === 'goldsword' ? mat('#e2b74e', 'gold') : k === 'darkblade' ? mat('#5a1818', 'darkmetal') : mat('#9a7a3a', 'gold');
    obj.add(mesh(cylG(0.018 * S, 0.02 * S, 0.16 * S, 8), mat('#3a2414', 'leather'), 0, 0.06 * S, 0));
    obj.add(mesh(sphG(0.03 * S), guardM, 0, 0.15 * S, 0));
    obj.add(mesh(boxG(0.22 * S, 0.03 * S, 0.04 * S), guardM, 0, -0.03 * S, 0));
    const blade = mesh(boxG(0.055 * S, len, 0.012 * S), bladeM, 0, -0.04 * S - len / 2, 0); obj.add(blade);
    const tip = mesh(coneG(0.04 * S, 0.1 * S, 4), bladeM, 0, -0.04 * S - len - 0.04 * S, 0); tip.rotation.x = Math.PI; tip.scale.set(1, 1, 0.25); obj.add(tip);
    if (k === 'darkblade') obj.add(mesh(boxG(0.008 * S, len, 0.014 * S), mat('#ff5a2a', 'gem', { emissive: '#e0401a' }), 0.026 * S, -0.04 * S - len / 2, 0));
  } else if (k === 'staff' || k === 'starstaff' || k === 'druidstaff') {
    const poleM = k === 'starstaff' ? mat('#b8c0cc', 'metal') : mat(k === 'druidstaff' ? '#5a4028' : '#6b4a2b', 'wood');
    obj.add(mesh(cylG(0.022 * S, 0.026 * S, 1.6 * S, 8), poleM, 0, -0.25 * S, 0));
    const orbC = L.orb || '#7fb2ff';
    const orbM = mat(orbC, 'gem', { emissive: orbC, emissiveIntensity: 1.4 });
    if (k === 'starstaff') { const o = mesh(geo('oct' + S, () => new THREE.OctahedronGeometry(0.08 * S)), orbM, 0, -1.12 * S, 0); o.scale.set(0.7, 1.2, 0.7); obj.add(o); }
    else { obj.add(mesh(sphG(0.065 * S), orbM, 0, -1.12 * S, 0)); }
    if (k === 'staff') for (let a = 0; a < 3; a++) { const cl = mesh(cylG(0.008 * S, 0.008 * S, 0.12 * S, 5), trimM, Math.cos(a * 2.1) * 0.05 * S, -1.07 * S, Math.sin(a * 2.1) * 0.05 * S); cl.rotation.z = Math.cos(a * 2.1) * 0.5; obj.add(cl); }
    if (k === 'druidstaff') for (let a = 0; a < 6; a++) { const lf = mesh(sphG(0.03 * S), mat(a % 2 ? '#5aa23a' : '#7cc24a', 'cloth'), Math.cos(a) * 0.08 * S, -1.04 * S - (a % 3) * 0.03 * S, Math.sin(a) * 0.08 * S); lf.scale.set(1, 0.4, 1.6); obj.add(lf); }
    { const tp = new THREE.Object3D(); tp.position.set(0, -1.12 * S, 0); obj.add(tp); W.tip = tp; }   /* ponta do cajado: de onde sai o jato de fogo */
    // o cajado é segurado no meio, com o cristal para cima: inverte
    W.flip = false;
  } else if (k === 'bow' || k === 'frostbow' || k === 'elfbow') {
    const bm = k === 'frostbow' ? mat('#c4d8e8', 'gem', { emissive: '#3a6a8a' }) : k === 'elfbow' ? mat('#d8b450', 'gold') : mat('#6e4320', 'wood');
    const half = 0.62 * S, pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 8 - 1; pts.push(new THREE.Vector3(0, t * half, -Math.pow(Math.abs(t), 1.6) * 0.2 * S + (1 - Math.abs(t)) * 0.03 * S)); }
    const arc = new THREE.Mesh(geo('bowtube' + k + S, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.018 * S, 6, false)), bm); obj.add(arc);
    obj.add(mesh(cylG(0.026 * S, 0.026 * S, 0.12 * S, 8), mat('#3a2414', 'leather'), 0, 0, 0.02 * S));
    if (k === 'elfbow') for (const sgn of [-1, 1]) obj.add(mesh(sphG(0.02 * S), mat('#6fe0a8', 'gem', { emissive: '#2a8a5a' }), 0, sgn * half, -0.2 * S));
    const strM = new THREE.LineBasicMaterial({ color: 0xe6e0cc });
    const sg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
    const str = new THREE.Line(sg, strM); obj.add(str);
    const arrow = mesh(cylG(0.008 * S, 0.008 * S, 0.7 * S, 5), mat('#d4c8a6', 'wood'), 0, 0, 0); obj.add(arrow); arrow.visible = false;
    W.bow = { arc, str, arrow, half, tipZ: -0.2 * S };
  } else if (k === 'halberd') {   // alabarda: haste longa, lâmina de machado, ponta e gancho
    const poleM = mat('#5a3a20', 'wood'), ironM = mat('#c4c8d0', 'metal'), H = 1.95 * S;
    obj.add(mesh(cylG(0.02 * S, 0.024 * S, H, 8), poleM, 0, -H / 2 + 0.35 * S, 0));
    const top = -H + 0.35 * S;
    const bl = new THREE.Shape(); bl.moveTo(0, 0); bl.lineTo(0.2 * S, 0.06 * S); bl.quadraticCurveTo(0.27 * S, -0.1 * S, 0.2 * S, -0.26 * S); bl.lineTo(0, -0.2 * S); bl.closePath();
    const blade = new THREE.Mesh(geo('halbblade' + S, () => new THREE.ExtrudeGeometry(bl, { depth: 0.012 * S, bevelEnabled: false }).translate(0.01 * S, 0, -0.006 * S)), ironM); blade.position.set(0, top + 0.18 * S, 0); obj.add(blade);
    const hook = mesh(coneG(0.03 * S, 0.12 * S, 4), ironM, -0.08 * S, top + 0.1 * S, 0); hook.rotation.z = -Math.PI / 2.4; obj.add(hook);
    const spike = mesh(coneG(0.025 * S, 0.22 * S, 6), ironM, 0, top - 0.1 * S, 0); spike.rotation.x = Math.PI; obj.add(spike);
    obj.add(mesh(cylG(0.026 * S, 0.026 * S, 0.06 * S, 8), mat('#3a2414', 'leather'), 0, 0, 0));
  } else if (k === 'axe') {
    obj.add(mesh(cylG(0.02 * S, 0.022 * S, 0.8 * S, 8), mat('#4a3020', 'wood'), 0, -0.25 * S, 0));
    const shp = new THREE.Shape(); shp.moveTo(0, 0.12); shp.quadraticCurveTo(0.2, 0.1, 0.24, -0.02); shp.quadraticCurveTo(0.2, -0.16, 0, -0.14); shp.closePath();
    const ag = geo('axe' + S, () => { const g2 = new THREE.ExtrudeGeometry(shp, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.01, bevelSegments: 1 }); g2.scale(S, S, S); return g2; });
    const blade = mesh(ag, mat('#6a5a4a', 'darkmetal'), 0.02 * S, -0.6 * S, -0.01 * S); blade.rotation.y = Math.PI / 2; obj.add(blade);
  } else if (k === 'mace') {   /* maça (02/12): cabo de madeira, cabeça de ferro com flanges */
    obj.add(mesh(cylG(0.018 * S, 0.02 * S, 0.62 * S, 8), mat('#4a3020', 'wood'), 0, -0.2 * S, 0)); const hm = mat('#6a6c72', 'darkmetal');
    obj.add(mesh(sphG(0.075 * S), hm, 0, -0.52 * S, 0)); for (let i = 0; i < 6; i++) { const fl = mesh(boxG(0.016 * S, 0.16 * S, 0.07 * S), hm, Math.cos(i / 6 * 6.283) * 0.07 * S, -0.52 * S, Math.sin(i / 6 * 6.283) * 0.07 * S); fl.rotation.y = -i / 6 * 6.283; obj.add(fl); }
    obj.add(mesh(coneG(0.02 * S, 0.05 * S, 6), hm, 0, -0.6 * S, 0));
  } else if (k === 'greatsword') {   /* espadão (02/12): lâmina longa, guarda larga, cabo para duas mãos */
    const len = 1.15 * S, bm = mat('#d0d4dc', 'metal'); obj.add(mesh(cylG(0.018 * S, 0.02 * S, 0.26 * S, 8), mat('#3a2414', 'leather'), 0, 0.1 * S, 0)); obj.add(mesh(sphG(0.03 * S), mat('#8a7040', 'gold'), 0, 0.24 * S, 0));
    obj.add(mesh(boxG(0.3 * S, 0.03 * S, 0.04 * S), mat('#8a8c92', 'metal'), 0, -0.04 * S, 0)); obj.add(mesh(boxG(0.065 * S, len, 0.014 * S), bm, 0, -0.06 * S - len / 2, 0)); const tp = mesh(coneG(0.033 * S, 0.08 * S, 4), bm, 0, -0.1 * S - len, 0); tp.rotation.y = Math.PI / 4; tp.scale.set(1, 1, 0.22); tp.rotation.x = Math.PI; obj.add(tp);
  } else if (k === 'club') {
    const cl = mesh(cylG(0.09 * S, 0.035 * S, 0.9 * S, 10), mat('#5a3e26', 'wood'), 0, -0.4 * S, 0); obj.add(cl);
    for (let i = 0; i < 8; i++) { const sp = mesh(coneG(0.018 * S, 0.07 * S, 5), mat('#a8a29e', 'bone'), Math.cos(i) * 0.08 * S, (-0.62 - (i % 3) * 0.08) * S, Math.sin(i) * 0.08 * S); sp.rotation.z = -Math.cos(i) * 1.4; sp.rotation.x = Math.sin(i) * 1.4; obj.add(sp); }
  } else if (k === 'rustsword' || k === 'dagger') {
    const len = (k === 'dagger' ? 0.32 : 0.8) * S, bm = mat('#7a5a44', 'darkmetal');
    obj.add(mesh(cylG(0.016 * S, 0.018 * S, 0.14 * S, 8), mat('#3a2414', 'leather'), 0, 0.05 * S, 0));
    obj.add(mesh(boxG(0.16 * S, 0.025 * S, 0.035 * S), bm, 0, -0.03 * S, 0));
    obj.add(mesh(boxG(0.05 * S, len, 0.012 * S), bm, 0, -0.04 * S - len / 2, 0));
    for (let i = 0; i < 3; i++) obj.add(mesh(boxG(0.02 * S, 0.03 * S, 0.014 * S), mat('#4a2a1a', 'darkmetal'), 0.02 * S, -0.1 * S - i * len * 0.3, 0));
  } else if (k === 'spear') {
    obj.add(mesh(cylG(0.018 * S, 0.018 * S, 1.8 * S, 8), mat('#6b4a2b', 'wood'), 0, 0.2 * S, 0));
    const tip = mesh(coneG(0.04 * S, 0.18 * S, 6), mat('#cfd4dc', 'metal'), 0, 1.18 * S, 0); obj.add(tip);
    obj.rotation.x = Math.PI; W.flip = true;
  } else if (k === 'hammer') {
    obj.add(mesh(cylG(0.016 * S, 0.016 * S, 0.45 * S, 8), mat('#6b4a2b', 'wood'), 0, -0.12 * S, 0));
    const hd = mesh(boxG(0.18 * S, 0.08 * S, 0.08 * S), mat('#5a5c62', 'darkmetal'), 0, -0.34 * S, 0); obj.add(hd);
  } else if (k === 'book') {
    const b = mesh(boxG(0.16 * S, 0.2 * S, 0.04 * S), mat('#5a1a1c', 'leather'), 0, -0.04 * S, 0.06 * S); obj.add(b);
  } else if (k === 'mug') {
    obj.add(mesh(cylG(0.045 * S, 0.04 * S, 0.1 * S, 12), mat('#8a5424', 'wood'), 0, -0.02 * S, 0.05 * S));
    obj.add(mesh(cylG(0.043 * S, 0.043 * S, 0.02 * S, 12), mat('#f2ead8', 'cloth'), 0, 0.035 * S, 0.05 * S));
  }
  return W;
}
function buildShield(L, S, accM, trimM) {
  const g = new THREE.Group(), k = L.shield;
  if (k === 'sun') {
    g.add(mesh(cylG(0.24 * S, 0.24 * S, 0.035 * S, 28), mat('#e2b74e', 'gold'), 0, 0, 0));
    g.add(mesh(cylG(0.2 * S, 0.2 * S, 0.04 * S, 28), mat('#ece6d4', 'metal'), 0, 0, 0.002 * S));
    g.add(mesh(cylG(0.07 * S, 0.07 * S, 0.05 * S, 16), mat('#f0d070', 'gold', { emissive: '#6a5010' }), 0, 0, 0));
    g.children.forEach(c => c.rotation.x = Math.PI / 2);
  } else if (k === 'tabua') {   /* v1.418: escudo redondo de tábuas do salteador de escudo: grande, com aro e umbo de ferro e uma faixa pintada */
    const mad = mat('#8a6a3c', 'wood'), mad2 = mat('#5a4024', 'wood'), fer = mat('#5a5c62', 'darkmetal'), R0 = 0.31 * S;
    const d = mesh(cylG(R0, R0, 0.03 * S, 26), mad, 0, 0, 0); d.rotation.x = Math.PI / 2; g.add(d);
    for (const x of [-0.19, -0.065, 0.065, 0.19]) g.add(mesh(boxG(0.008 * S, 2 * Math.sqrt(Math.max(0.001, 0.31 * 0.31 - x * x)) * S * 0.97, 0.006 * S), mad2, x * S, 0, 0.017 * S));   /* juntas das tábuas */
    const fx = mesh(boxG(0.6 * S, 0.1 * S, 0.006 * S), mat((L.accent && L.accent.hex) || '#8a2a1e', 'cloth'), 0, 0, 0.0165 * S); fx.rotation.z = 0.6; g.add(fx);
    g.add(mesh(torG(R0, 0.02 * S), fer, 0, 0, 0)); const um = mesh(sphG(0.075 * S), fer, 0, 0, 0.022 * S); um.scale.set(1, 1, 0.6); g.add(um);
    for (let i = 0; i < 8; i++) g.add(mesh(sphG(0.012 * S), fer, Math.cos(i * Math.PI / 4) * R0 * 0.82, Math.sin(i * Math.PI / 4) * R0 * 0.82, 0.018 * S));
  } else {
    const shp = new THREE.Shape(); shp.moveTo(-0.2, 0.25); shp.lineTo(0.2, 0.25); shp.lineTo(0.2, 0.0); shp.quadraticCurveTo(0.18, -0.2, 0, -0.34); shp.quadraticCurveTo(-0.18, -0.2, -0.2, 0); shp.closePath();
    const eg = geo('kite' + S, () => { const e = new THREE.ExtrudeGeometry(shp, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.015, bevelSegments: 2 }); e.scale(S, S, S); e.translate(0, 0, -0.02 * S); return e; });
    const field = k === 'dragon' ? mat('#3a1a1c', 'darkmetal') : mat((L.accent && L.accent.hex) || '#8b2e2e', 'leather');
    g.add(mesh(eg, field));
    const rimShape = mesh(eg, k === 'dragon' ? mat('#24120f', 'darkmetal') : trimM, 0, 0, -0.012 * S); rimShape.scale.set(1.08, 1.06, 1); g.add(rimShape);
    if (k === 'dragon') g.add(mesh(sphG(0.04 * S), mat('#ff5a2a', 'gem', { emissive: '#e0401a', emissiveIntensity: 1.5 }), 0, 0.02 * S, 0.03 * S));
    else { g.add(mesh(boxG(0.03 * S, 0.42 * S, 0.02 * S), trimM, 0, -0.03 * S, 0.03 * S)); g.add(mesh(boxG(0.3 * S, 0.03 * S, 0.02 * S), trimM, 0, 0.08 * S, 0.03 * S)); }
  }
  return g;
}

// ---------- pose: aplica os ângulos (mesma lógica de buildPose) ----------
function applyPose(R, Q, P, walkPh) {
  const set = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z, 'XZY'); };
  set(R.spine, Q.tl, Q.tw, 0);
  set(R.head, Q.ht * 0.8, Q.hw * 0.6, 0);
  // braços: pitch (θ), abertura (φ), cotovelo (β). A = direito (-x), B = esquerdo (+x)
  set(R.A.sh, -Q.aA[0], Q.ay || 0, -Q.aA[1]); set(R.A.el, -Math.max(0, Q.aA[2]) + Math.min(0, Q.aA[2]) * -1 * -1, 0, 0);
  set(R.B.sh, -Q.aB[0], 0, Q.aB[1]); set(R.B.el, -Math.max(0, Q.aB[2]) + Math.min(0, Q.aB[2]) * -1 * -1, 0, 0);
  R.A.el.rotation.x = -Q.aA[2]; R.B.el.rotation.x = -Q.aB[2];
  set(R.LA.hp, -Q.lA[0], Q.lA[2] || 0, Q.lA[3] || 0); R.LA.kn.rotation.x = -Q.lA[1];
  set(R.LB.hp, -Q.lB[0], Q.lB[2] || 0, Q.lB[3] || 0); R.LB.kn.rotation.x = -Q.lB[1];
  R.LA.ft.rotation.x = Q.lA[0] + Q.lA[1]; R.LB.ft.rotation.x = Q.lB[0] + Q.lB[1];
  // arma: ângulo absoluto no plano do corpo
  if (R.weapon) {
    const rel = Q.wp - (Q.aA[0] + Q.aA[2]);
    if (!R.weapon.bow) { R.weapon.obj.rotation.x = (R.weapon.flip ? Math.PI : 0) - rel; R.weapon.obj.rotation.y = Q.wr || 0; }
  }
  // quadril balança
  R.hips.rotation.z = Q.sway || 0; R.hips.rotation.y = Q.yaw || 0;
  // cantil na mão (e a arma some enquanto bebe)
  { const b = (Q.bot || 0) > 0.5; if (b && !R.bottle) { const g = new THREE.Group(), lm = mat('#6a4a2a', 'leather'); g.add(mesh(capG(0.035, 0.07), lm, 0, -0.05, 0.02)); g.add(mesh(cylG(0.012, 0.016, 0.04, 8), mat('#3a2a1a', 'wood'), 0, 0.0, 0.02)); R.A.hand.add(g); R.bottle = g; }
    if (R.bottle) R.bottle.visible = b; if (R.weapon && !R.weapon.bow) R.weapon.obj.visible = !b; }
  { const ap = (Q.apple || 0) > 0.5; if (ap && !R.apple) { const g = new THREE.Group(); g.add(mesh(sphG(0.045), mat('#c02a1e', 'gem', { emissiveIntensity: 0 }), 0, -0.04, 0.05)); g.add(mesh(cylG(0.004, 0.004, 0.03, 4), mat('#4a2a10', 'wood'), 0, 0.01, 0.05)); R.A.hand.add(g); R.apple = g; } if (R.apple) R.apple.visible = ap; }
  { const nw = !!Q.nowp; if (R.weapon) R.weapon.obj.visible = R.weapon.obj.visible && !nw; if (R.shield && nw) R.shield.visible = false; }   // amarrado/rendido: sem arma nem escudo nas mãos
  { const tk = Q.tie || 0; if (tk && !R.wrist) { R.wrist = {}; const iron = mat('#4a4a4e', 'metal'), rope = mat('#b8965a', 'cloth');
      for (const [k, H] of [['A', R.A.hand], ['B', R.B.hand]]) { const g = new THREE.Group(); const cf = mesh(torG(0.03, 0.009), iron, 0, 0.02, 0); cf.rotation.x = Math.PI / 2; g.add(cf); g.cuff = cf;
        const rp = new THREE.Group(); for (let q = 0; q < 3; q++) { const t = mesh(torG(0.032, 0.008), rope, 0, 0.0 + q * 0.018, 0); t.rotation.x = Math.PI / 2; rp.add(t); } g.add(rp); g.rope = rp; H.add(g); R.wrist[k] = g; }
      const ch = mesh(cylG(0.004, 0.004, 0.12, 4), iron, 0, 0.02, 0); ch.rotation.z = Math.PI / 2; R.A.hand.add(ch); R.wrist.chain = ch; }
    if (R.wrist) { for (const k of ['A', 'B']) { R.wrist[k].visible = tk > 0; R.wrist[k].cuff.visible = tk === 2; R.wrist[k].rope.visible = tk === 1; } R.wrist.chain.visible = tk === 2; } }
  { const bm = (Q.broom || 0) > 0.5; if (bm && !R.broom) { const g = new THREE.Group(), wd = mat('#7a5a34', 'wood'); g.add(mesh(cylG(0.012, 0.012, 1.15, 6), wd, 0, -0.2, 0)); const br = mesh(coneG(0.09, 0.26, 8), mat('#c8a860', 'cloth'), 0, -0.85, 0); br.rotation.x = Math.PI; g.add(br); g.rotation.x = 0.5; R.A.hand.add(g); R.broom = g; } if (R.broom) R.broom.visible = bm; if (bm && R.weapon && !R.weapon.bow) R.weapon.obj.visible = false; }
  { const ha = (Q.harrow || 0) > 0.5; if (ha && !R.harrow) { const g = new THREE.Group(); g.add(mesh(cylG(0.006, 0.006, 0.72, 5), mat('#6a4a2a', 'wood'), 0, -0.02, 0)); g.add(mesh(coneG(0.014, 0.05, 4), mat('#8a8f96', 'metal'), 0, 0.36, 0)); for (const s of [-1, 1]) { const f = mesh(boxG(0.003, 0.08, 0.03), mat('#e8e0cc', 'cloth'), s * 0.008, -0.34, 0); g.add(f); } R.B.hand.add(g); R.harrow = g; } if (R.harrow) R.harrow.visible = ha; }
  { const oc = (Q.ochoko || 0) > 0.5; if (oc && !R.ochoko) { const g = new THREE.Group(), c = sakeCup(true); c.position.set(0, -0.03, 0.05); g.add(c); g.scale.setScalar(1.5); R.B.hand.add(g); R.ochoko = g; } if (R.ochoko) R.ochoko.visible = oc; }   /* copinho de saquê (porcelana com sakura) */
  { const tk = (Q.tokk || 0) > 0.5; if (tk && !R.tokk) { const g = new THREE.Group(), b = sakeBottle(); b.position.set(0, -0.06, 0); g.add(b); g.userData.sp = b.userData.sp; g.scale.setScalar(1.5); R.A.hand.add(g); R.tokk = g; } if (R.tokk) { R.tokk.visible = tk; R.tokk.userData.tilt = Q.tokt || 0; } R._tuck = Q.tuck || 0; R._tipOn = Q.ftip || 0; R._sway = P && P.walk >= 0 ? Math.sin(P.walk / 12 * Math.PI * 2) * 0.16 : 0; }   /* tokkuri na mão: fica de pé e inclina para servir (ver shoot3D) */
  { const cg = (Q.cig || 0) > 0.5; if (cg && !R.cig) { const g = new THREE.Group(); const c = mesh(cylG(0.005, 0.005, 0.07, 6), mat('#f4f0e8', 'cloth'), 0, -0.01, 0.05); c.rotation.x = Math.PI / 2; g.add(c); g.add(mesh(sphG(0.007), mat('#ff6020', 'cloth'), 0, -0.01, 0.087)); R.A.hand.add(g); R.cig = g; } if (R.cig) R.cig.visible = cg; }   /* cigarro */
  { const pp = (Q.pipe || 0) > 0.5; if (pp && !R.pipe) { const g = new THREE.Group(), wd = mat('#4a2e1a', 'wood'); g.add(mesh(cylG(0.006, 0.006, 0.12, 6), wd, 0, -0.02, 0.06)); g.children[0].rotation.x = Math.PI / 2; g.add(mesh(cylG(0.018, 0.014, 0.035, 8), wd, 0, 0.0, 0.12)); R.A.hand.add(g); R.pipe = g; } if (R.pipe) R.pipe.visible = pp; }
  holdProps(R, Q);
  // arco e escudo seguem a mão, mas ficam "de pé" (orientados pelo tronco)
  if ((R.weapon && R.weapon.bow) || R.shield) {
    R.root.updateMatrixWorld(true);
    const wp = new THREE.Vector3();
    if (R.weapon && R.weapon.bow) {
      const b = R.weapon.bow, o = R.weapon.obj;
      R.A.hand.getWorldPosition(wp); R.chest.worldToLocal(wp); o.position.copy(wp);
      { const d = Q.aA[0] - Math.PI / 2; o.rotation.set(d > 0 ? -d * 0.6 : 0.12 + d * 0.04, 0, 0.12); }
      const pull = Q.pull || 0, mid = new THREE.Vector3();
      if (pull > 0.05) { R.B.hand.getWorldPosition(mid); o.updateMatrixWorld(true); o.worldToLocal(mid); mid.x = 0; mid.z = Math.min(mid.z, b.tipZ); }
      else mid.set(0, 0, b.tipZ);
      b.str.geometry.setFromPoints([new THREE.Vector3(0, b.half, b.tipZ), mid, new THREE.Vector3(0, -b.half, b.tipZ)]);
      b.arrow.visible = pull > 0.05; b.arrow.rotation.set(Math.PI / 2, 0, 0); b.arrow.position.set(0, 0, mid.z + 0.33);
    }
    if (R.shield) {
      const el = new THREE.Vector3(), hd = new THREE.Vector3();
      R.B.el.getWorldPosition(el); R.B.hand.getWorldPosition(hd);
      wp.copy(el).lerp(hd, 0.55); R.chest.worldToLocal(wp);
      R.shield.position.set(wp.x + 0.06, wp.y, wp.z + 0.07);
      const raise = clamp((Q.aB[0] - 0.6) / 1.2, 0, 1);
      R.shield.rotation.set(-0.15 - raise * 0.25, 0.35 - raise * 0.3, 0);
    }
  }
  sheathProps(R, P); if (P.shb && R.shield) R.shield.visible = false;   // escudo rachado: fica na forja
  // capa: dobra para trás conforme o movimento
  if (R.cape) {
    const pos = R.cape.geometry.attributes.position, base = R.capeBase, sway = (P.walk >= 0 ? 0.32 : 0.1) + Math.sin(walkPh) * 0.05;
    for (let i = 0; i < pos.count; i++) {
      const y = base[i * 3 + 1], t = -y / 1.05;
      const bx = base[i * 3]; pos.setXYZ(i, bx * (1 + t * 0.3), y * Math.cos(sway * t * 0.6), -Math.sin(sway * t) * t * 0.5 - t * 0.06 + (bx * bx) * 1.6 * (1 - t * 0.5) + Math.sin(t * 9 + bx * 20) * 0.012);
    }
    pos.needsUpdate = true; R.cape.geometry.computeVertexNormals();
  }
  if (R.robe) { R.robe.rotation.z = Math.sin(walkPh) * (P.walk >= 0 ? 0.05 : 0); const k = P.sit ? 0.48 : 1, md = !!P.med && ['earth', 'fire'].includes(P.medEl || 'earth'), S0 = R.robeS; const rw = R.robeW || 1; R.robe.scale.set(rw, k, 0.82 * rw); R.robe.position.z = 0; R.robe.rotation.x = P.sit ? -0.5 : 0; if (R.hem) { R.hem.position.y = -0.04 * S0 - 0.82 * S0 * k; R.hem.position.z = P.sit ? 0.18 * S0 : 0; R.hem.scale.set(rw, 0.82 * rw, 1); }
    if (md) { R.robe.scale.set(1.32, 0.2, 1.12); R.robe.rotation.x = 0.06; R.robe.position.z = 0.05 * S0; if (R.hem) { R.hem.position.y = -0.04 * S0 - 0.82 * S0 * 0.2; R.hem.position.z = 0.05 * S0; R.hem.scale.set(1.32, 1.12, 1); } }   /* lótus: a túnica se abre em volta das pernas cruzadas */
    if (md && !R.lap) { const lp = new THREE.Group(), cm = R.robe.material; const m1 = mesh(sphG(0.2 * S0), cm, 0, -0.1 * S0, 0.1 * S0); m1.scale.set(1.85, 0.72, 1.35); lp.add(m1); for (const s of [-1, 1]) { const f = mesh(capG(0.028 * S0, 0.26 * S0), cm, s * 0.1 * S0, -0.1 * S0, 0.2 * S0); f.rotation.set(Math.PI / 2 - 0.25, 0, s * 0.35); lp.add(f); } R.spine.add(lp); R.lap = lp; }   /* tecido dobrado no colo, com duas pregas */
    if (R.lap) R.lap.visible = md; }   // sentado: a saia cobre só até o assento
}

// ---------- mangas do furisode: tecido com cerejeiras e forro rosa ----------
const _kimTex = new Map();
function kimonoTex(base) {
  if (_kimTex.has(base)) return _kimTex.get(base); const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, base); gr.addColorStop(1, '#3a0a10'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const fl = (fx, fy, rr, col) => { x.save(); x.translate(fx, fy); x.rotate(rnd() * 6.28); x.fillStyle = col; for (let p = 0; p < 5; p++) { x.rotate(Math.PI * 2 / 5); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-rr * 0.55, -rr * 0.35, -rr * 0.45, -rr * 1.05, 0, -rr * 0.9); x.bezierCurveTo(rr * 0.45, -rr * 1.05, rr * 0.55, -rr * 0.35, 0, 0); x.fill(); } x.fillStyle = '#e8c060'; x.beginPath(); x.arc(0, 0, rr * 0.2, 0, 7); x.fill(); x.restore(); };
  x.strokeStyle = 'rgba(40,16,10,0.7)'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, 420); x.quadraticCurveTo(90, 330, 170, 360); x.quadraticCurveTo(220, 380, 270, 300); x.stroke();   /* galho na barra */
  for (let k = 0; k < 16; k++) { const y = 300 + rnd() * 200; fl(rnd() * 256, y, 13 + rnd() * 10, rnd() < 0.6 ? 'rgba(248,214,226,0.95)' : 'rgba(255,248,250,0.95)'); }   /* cerejeiras concentradas embaixo, como na barra do furisode */
  for (let k = 0; k < 9; k++) fl(rnd() * 256, 40 + rnd() * 260, 6 + rnd() * 5, 'rgba(240,190,206,0.7)');   /* pétalas soltas no alto */
  x.fillStyle = 'rgba(232,192,96,0.85)'; for (let k = 0; k < 40; k++) x.fillRect(rnd() * 256, 260 + rnd() * 250, 2, 2);   /* pontinhos dourados */
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; _kimTex.set(base, t); return t;
}
function furisodeSleeve(L, S, side, hx) {   /* placa curva (levemente abaulada), larga para trás do braço, com a ponta de fora arredondada */
  const W = 0.18 * S, Hh = 0.4 * S, pg = new THREE.PlaneGeometry(W, Hh, 8, 10), pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x0 = pos.getX(i), y0 = pos.getY(i), u = x0 / W + 0.5, t = (Hh / 2 - y0) / Hh; let y = y0, z = Math.sin(u * Math.PI) * 0.03 * S * (0.35 + t * 0.9);
    if (t > 0.78 && u < 0.45) { const k = (t - 0.78) / 0.22, q = (0.45 - u) / 0.45; y += k * k * q * 0.09 * S; }   /* canto de baixo arredondado */
    pos.setXYZ(i, x0 - W * 0.32, y - Hh / 2, z); }
  pg.computeVertexNormals();
  const g = new THREE.Group(), outM = new THREE.MeshStandardMaterial({ map: kimonoTex(hx(L.body)), roughness: 0.82, metalness: 0, side: THREE.FrontSide }), inM = new THREE.MeshStandardMaterial({ color: new THREE.Color('#e8a0b0').convertSRGBToLinear(), roughness: 0.9, side: THREE.BackSide });
  for (const m of [outM, inM]) { const me = new THREE.Mesh(pg, m); me.rotation.y = side * Math.PI / 2; g.add(me); }
  const hem = new THREE.Mesh(new THREE.BoxGeometry(0.012 * S, 0.02 * S, W * 0.6), mat(hx(L.collar || '#c8302a'), 'cloth')); hem.position.set(0, -Hh + 0.02 * S, -W * 0.05); g.add(hem);   /* barra com a cor da gola */
  return g;
}

// ---------- panela e frigideira no fogão ----------
let _ckRig = null;
function cookRig() {
  if (_ckRig) return _ckRig; const iron = mat('#2a2826', 'darkmetal'), root = new THREE.Group();
  const pan = new THREE.Group(); pan.add(mesh(cylG(0.15, 0.13, 0.04, 20), iron, 0, 0.02, 0)); const hd = mesh(cylG(0.012, 0.012, 0.22, 8), mat('#4a2e1a', 'wood'), 0.24, 0.035, 0); hd.rotation.z = Math.PI / 2; pan.add(hd);
  const meat = mesh(sphG(0.085), mat('#b04a40', 'skin'), -0.01, 0.045, 0); meat.scale.set(1.15, 0.38, 0.85); pan.add(meat); const m2 = mesh(sphG(0.06), mat('#b04a40', 'skin'), 0.07, 0.042, 0.05); m2.scale.set(1, 0.35, 0.8); pan.add(m2); root.add(pan);
  const pot = new THREE.Group(); pot.add(mesh(cylG(0.13, 0.12, 0.17, 20), iron, 0, 0.085, 0)); pot.add(mesh(torG(0.13, 0.012), iron, 0, 0.17, 0)); pot.children[1].rotation.x = Math.PI / 2; for (const sx of [-1, 1]) { const ea = mesh(torG(0.03, 0.008), iron, sx * 0.14, 0.15, 0); pot.add(ea); }
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.118, 20), mat('#8a5a2a', 'gem', { roughness: 0.15 })); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.15; pot.add(soup); root.add(pot);
  _ckRig = { root, pan, pot, meats: [meat, m2], soup }; return _ckRig;
}
function cookSprite(kind, step) {   /* step 0..4: a carne vai do cru ao assado; o ensopado escurece */
  return cache3('ck|' + kind + step, () => { const K = cookRig(), { renderer, scene, cam, W, H } = R3; K.pan.visible = kind === 'pan'; K.pot.visible = kind !== 'pan';
    const raw = new THREE.Color('#b04a40'), done = new THREE.Color('#6a3e22'), t = step / 4; for (const m of K.meats) { m.material = mat('#' + raw.clone().lerp(done, t).getHexString(), 'skin'); }
    K.soup.material = mat('#' + new THREE.Color('#9a6a32').lerp(new THREE.Color('#6a3a1a'), t).getHexString(), 'gem', { roughness: 0.12 });
    K.root.rotation.set(0, 0.5, 0); K.root.scale.setScalar(1.25); K.root.updateMatrixWorld(true); scene.add(K.root); renderer.render(scene, cam); scene.remove(K.root);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0); return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; });
}

// ---------- jogo de saquê: porcelana creme com sakura pintada à mão ----------
let _skTex = null, _skMat = null;
function sakuraTex() {
  if (_skTex) return _skTex; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8fc0a0'); gr.addColorStop(1, '#5f9a76');   /* esmalte celadon */ x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  x.strokeStyle = 'rgba(70,56,44,0.8)'; x.lineCap = 'round';
  const br = [[20, 200, 150, 120, 260, 60], [270, 230, 360, 150, 500, 110]]; for (const [a, b, c2, d, e, f] of br) { x.lineWidth = 5; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c2, d + 30, e, f); x.stroke(); x.lineWidth = 2.5; for (let k = 0; k < 4; k++) { const t = 0.2 + k * 0.2, px = a + (e - a) * t, py = b + (f - b) * t + 10; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 18 + rnd() * 20, py - 26 - rnd() * 18); x.stroke(); } }   /* galhos */
  const flower = (fx, fy, r, op) => { x.save(); x.translate(fx, fy); x.rotate(rnd() * 6.28); for (let p = 0; p < 5; p++) { x.rotate(Math.PI * 2 / 5); const g = x.createRadialGradient(0, -r * 0.55, 1, 0, -r * 0.55, r * 0.7); const wh = rnd() < 0.5; g.addColorStop(0, wh ? 'rgba(255,255,252,' + op + ')' : 'rgba(255,224,232,' + op + ')'); g.addColorStop(1, wh ? 'rgba(236,236,228,' + op + ')' : 'rgba(236,150,176,' + op + ')');   /* cerejeiras brancas e rosa */ x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * 0.55, -r * 0.35, -r * 0.45, -r * 1.05, -r * 0.08, -r * 0.98); x.lineTo(0, -r * 0.86); x.lineTo(r * 0.08, -r * 0.98); x.bezierCurveTo(r * 0.45, -r * 1.05, r * 0.55, -r * 0.35, 0, 0); x.fill(); }
    x.fillStyle = 'rgba(176,52,82,0.9)'; x.beginPath(); x.arc(0, 0, r * 0.18, 0, 7); x.fill(); x.fillStyle = '#e8c060'; for (let k = 0; k < 6; k++) { const a = k * 1.05; x.fillRect(Math.cos(a) * r * 0.28 - 1, Math.sin(a) * r * 0.28 - 1, 2, 2); } x.restore(); };
  for (const [a, b, c2, d, e, f] of br) for (let k = 0; k < 6; k++) { const t = 0.15 + k * 0.15 + rnd() * 0.05; flower(a + (e - a) * t + (rnd() - 0.5) * 30, b + (f - b) * t - 10 + (rnd() - 0.5) * 30, 15 + rnd() * 9, 0.95); }
  for (let k = 0; k < 14; k++) flower(rnd() * 512, rnd() * 256, 5 + rnd() * 4, 0.55);   /* pétalas soltas */
  x.fillStyle = '#5e7f68'; x.fillRect(0, 0, 512, 7); x.fillStyle = 'rgba(70,96,78,0.5)'; x.fillRect(0, 9, 512, 2); x.strokeStyle = 'rgba(70,90,76,0.18)'; x.lineWidth = 1; for (let k = 0; k < 40; k++) { x.beginPath(); const cx0 = rnd() * 512, cy0 = rnd() * 256; x.moveTo(cx0, cy0); x.lineTo(cx0 + (rnd() - 0.5) * 30, cy0 + (rnd() - 0.5) * 30); x.stroke(); }   /* boca mais escura e craquelado do esmalte */
  _skTex = new THREE.CanvasTexture(c); _skTex.encoding = THREE.sRGBEncoding; _skTex.wrapS = THREE.RepeatWrapping; _skTex.anisotropy = 4; return _skTex;
}
function sakeMat() { return _skMat || (_skMat = new THREE.MeshStandardMaterial({ map: sakuraTex(), roughness: 0.22, metalness: 0, side: THREE.DoubleSide })); }
function lathe(pts, seg = 28) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.computeVertexNormals(); return g; }
function sakeBottle() {   /* tokkuri bojudo de gargalo fino e boca aberta; ~22 cm */
  const g = new THREE.Group(), pts = [[0, 0], [0.03, 0], [0.042, 0.006], [0.054, 0.024], [0.06, 0.05], [0.058, 0.08], [0.048, 0.108], [0.03, 0.13], [0.017, 0.15], [0.0135, 0.17], [0.014, 0.19], [0.019, 0.205], [0.024, 0.212], [0.021, 0.216], [0.012, 0.21], [0.009, 0.19]];
  const b = new THREE.Mesh(lathe(pts), sakeMat()); g.add(b); const sp = new THREE.Object3D(); sp.position.set(0, 0.215, 0.022); g.add(sp); g.userData.sp = sp; return g;
}
function sakeCup(full) {   /* ochoko baixinho de borda levemente aberta, com saquê dentro */
  const g = new THREE.Group(), pts = [[0, 0.004], [0.017, 0.0], [0.02, 0.006], [0.03, 0.016], [0.038, 0.034], [0.041, 0.042], [0.039, 0.044], [0.035, 0.038], [0.027, 0.02], [0.016, 0.011], [0, 0.01]];
  g.add(new THREE.Mesh(lathe(pts, 24), sakeMat())); const lq = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mat('#f3e9c6', 'gem', { roughness: 0.05, transparent: true, opacity: 0.9 })); lq.rotation.x = -Math.PI / 2; g.add(lq); g.userData.lq = lq; sakeLevel(g, full ? 1 : 0); return g;
}
function sakeLevel(g, l) { const lq = g.userData.lq; if (!lq) return; lq.visible = l > 0.02; const y = 0.012 + 0.026 * l, rr = 0.017 + (0.0355 - 0.017) * Math.min(1, (y - 0.011) / 0.027); lq.position.y = y; lq.scale.set(rr, rr, 1); }
let _skSet = null;
function sakeTrayRig() {
  if (_skSet) return _skSet; const root = new THREE.Group(), wd = mat('#5a3a22', 'wood'), wd2 = mat('#3e2716', 'wood');
  root.add(mesh(boxG(0.36, 0.014, 0.2), wd, 0, 0.007, 0)); for (const [x0, z0, w, d] of [[0, 0.094, 0.36, 0.012], [0, -0.094, 0.36, 0.012], [0.174, 0, 0.012, 0.2], [-0.174, 0, 0.012, 0.2]]) root.add(mesh(boxG(w, 0.026, d), wd2, x0, 0.02, z0));   /* bandeja de hinoki com bordinha */
  const bt = sakeBottle(); bt.position.set(0.085, 0.014, 0); root.add(bt); const cp = sakeCup(true); cp.position.set(-0.09, 0.014, 0.01); root.add(cp);
  const cm = new THREE.Object3D(); cm.position.set(-0.09, 0.05, 0.01); root.add(cm); _skSet = { root, bt, cp, cm }; return _skSet;
}
/* 30/11: bandeja das Termas, no mesmo estilo das do Dojô e do Veludo: travessa redonda de prata com borda, jarra de bronze, duas taças com vinho, figos e uvas */
function thTrayBuild() { const root = new THREE.Group(), ag = mat('#c9ccd2', 'metal', { roughness: 0.28 }), br = mat('#a0683a', 'metal', { roughness: 0.4 }), vin = mat('#7a1424', 'gem', { emissiveIntensity: 0.12, roughness: 0.05 });
  root.add(mesh(cylG(0.18, 0.165, 0.012, 32), ag, 0, 0.006, 0)); { const rim = mesh(torG(0.178, 0.007), ag, 0, 0.014, 0); rim.rotation.x = Math.PI / 2; root.add(rim); }
  { const g = new THREE.Group(), pts = [[0, 0], [0.028, 0], [0.034, 0.01], [0.044, 0.045], [0.04, 0.085], [0.024, 0.11], [0.016, 0.135], [0.022, 0.15], [0.026, 0.156], [0.012, 0.15]]; g.add(new THREE.Mesh(lathe(pts, 24), br)); const h = mesh(torG(0.03, 0.005, Math.PI), br, -0.035, 0.105, 0); h.rotation.z = Math.PI / 2; g.add(h); g.position.set(-0.08, 0.012, -0.03); root.add(g); }   /* jarra (enócoa) de bronze */
  for (const [x, z] of [[0.04, -0.07], [0.085, -0.01]]) { const g = new THREE.Group(), pts = [[0, 0], [0.022, 0], [0.022, 0.004], [0.004, 0.008], [0.004, 0.04], [0.016, 0.046], [0.028, 0.07], [0.03, 0.085], [0.027, 0.085], [0.025, 0.072], [0.014, 0.052], [0, 0.05]]; g.add(new THREE.Mesh(lathe(pts, 22), ag)); const lq = new THREE.Mesh(new THREE.CircleGeometry(0.025, 18), vin); lq.rotation.x = -Math.PI / 2; lq.position.y = 0.074; g.add(lq); g.position.set(x, 0.012, z); root.add(g); }   /* taças de prata com vinho */
  { const fig = mat('#4a1e3a', 'gem', { emissiveIntensity: 0, roughness: 0.5 }); for (const [x, z, a] of [[0.03, 0.07, 0.3], [0.07, 0.085, -0.4], [0.05, 0.11, 1.2]]) { const f = mesh(sphG(0.022), fig, x, 0.03, z); f.scale.set(1, 1.15, 1); f.rotation.z = a; root.add(f); root.add(mesh(cylG(0.003, 0.002, 0.012, 4), mat('#5a4a2a', 'wood'), x, 0.057, z)); } }   /* figos */
  { const uva = mat('#6a8a3a', 'gem', { emissiveIntensity: 0, roughness: 0.35 }); for (const [x, y, z] of [[-0.1, 0.026, 0.07], [-0.085, 0.026, 0.085], [-0.07, 0.026, 0.07], [-0.09, 0.026, 0.055], [-0.085, 0.042, 0.07], [-0.1, 0.04, 0.083]]) root.add(mesh(sphG(0.013), uva, x, y, z)); }   /* uvas verdes */
  return root; }
let _thTraySet = null;
function thTraySprite() { return cache3('thtray|1', () => { const K = _thTraySet || (_thTraySet = thTrayBuild()), { renderer, scene, cam, W, H } = R3; K.rotation.set(0, 0.4, 0); K.position.set(0, 0, 0); K.scale.setScalar(1.5); K.updateMatrixWorld(true);
  scene.add(K); renderer.render(scene, cam); scene.remove(K); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true }; }); }
function projArt(o) { o.getWorldPosition(tmpV); tmpV.project(R3.cam); return [(tmpV.x + 1) / 2 * FRAME_W, (1 - tmpV.y) / 2 * FRAME_H]; }
function sakeTraySprite(yaw, st) {   /* bandeja na borda do ofurô, fotografada em 3D; st: garrafa/copo na bandeja e o nível */
  return cache3('sk|' + yaw.toFixed(2) + '|' + (st.bottle ? 1 : 0) + (st.cup ? 1 : 0) + '|' + st.lvl.toFixed(2), () => {
    const K = sakeTrayRig(), { renderer, scene, cam, W, H } = R3; K.bt.visible = !!st.bottle; K.cp.visible = !!st.cup; sakeLevel(K.cp, st.lvl);
    K.root.rotation.set(0, yaw, 0); K.root.position.set(0, 0, 0); K.root.scale.setScalar(1.5); K.root.updateMatrixWorld(true);
    scene.add(K.root); renderer.render(scene, cam); scene.remove(K.root);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true, cup: projArt(K.cm) };
  });
}

// ---------- foto do modelo ----------
const _rigs = lruMap(new Map(), () => R3.rigCap || 70, R => { const o = R && (R.root || R.group); if (o && o.traverse) o.traverse(m => { if (m.geometry && m.geometry.dispose) m.geometry.dispose(); }); });   /* o Three.js só solta a geometria desenhada depois do dispose (reenvia sozinho se ela voltar a ser usada) */   /* esqueletos 3D por aparência: refeitos quando voltam a ser precisos */
const tmpV = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _hq = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null, _hq2 = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
function hangWorld(o, R, tiltX) {   /* deixa o objeto de pé no mundo (só o giro do corpo), com uma inclinação para a frente */
  o.parent.getWorldQuaternion(_hq); _hq.invert(); _hq2.copy(R.root.quaternion); if (tiltX) { const t = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tiltX); _hq2.multiply(t); } o.quaternion.copy(_hq.multiply(_hq2));
}
function shoot3D(R, dir, extraRotX, groundSit) {
  const { renderer, scene, cam, W, H } = R3;
  // direção na tela -> giro do modelo
  const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a));
  R.root.rotation.set(0, yaw, 0);
  if (extraRotX) { R.root.rotation.set(extraRotX, yaw, 0, 'YXZ'); }
  // apoia o pé mais baixo no chão
  R.root.position.set(0, 0, 0);
  R.root.updateMatrixWorld(true);
  { let ch = false; for (const A of [R.A, R.B]) if (A && A.slv) { hangWorld(A.slv, R, (R._sway || 0) * (A === R.A ? 1 : -1)); A.slv.scale.set(R._tuck > 0.5 ? 0.6 : 1, R._tuck > 0.5 ? 0.12 : 1, R._tuck > 0.5 ? 0.5 : 1); ch = true; } if (R.tokk && R.tokk.visible) { hangWorld(R.tokk, R, R.tokk.userData.tilt || 0); ch = true; } if (ch) R.root.updateMatrixWorld(true); }   /* mangas caem na vertical; garrafa de pé */
  if (!extraRotX) {
    let minY = Infinity;
    for (const f of [R.LA.ft, R.LB.ft]) { f.getWorldPosition(tmpV); minY = Math.min(minY, tmpV.y); }
    for (const k of [R.LA.kn, R.LB.kn]) { k.getWorldPosition(tmpV); minY = Math.min(minY, tmpV.y - 0.05); }   // de joelhos: o joelho toca o chão
    if (groundSit) { R.hips.getWorldPosition(tmpV); minY = Math.min(minY, tmpV.y - 0.13); }
    R.root.position.y = -minY + 0.035;
  } else {
    // deitado: centraliza o quadril na posição do personagem e apoia o corpo inteiro no chão
    R.hips.getWorldPosition(tmpV); R.root.position.set(-tmpV.x, 0, -tmpV.z); R.root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(R.root); R.root.position.y = -bb.min.y + 0.01;
  }
  scene.add(R.root);
  R.root.updateMatrixWorld(true);
  renderer.render(scene, cam);
  scene.remove(R.root);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  const out = { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true };
  if (R.tokk && R.tokk.visible && R.tokk.userData.sp) out.spout = projArt(R.tokk.userData.sp);
  if (R._tipOn > 0.5 && R.weapon && R.weapon.tip) out.tip = projArt(R.weapon.tip);   /* ponta do cajado no quadro */   /* onde fica o bico da garrafa no quadro */
  return out;
}
const SPR3 = new Map();   /* fotos dos personagens; o limite vem de R3.sprCap */
/* v1.416: limites pela memória do aparelho (navigator.deviceMemory, em GB; onde o navegador não informa, fica o padrão de sempre).
   Cada esqueleto ocupa ~3,4 MB e cada foto ~0,4 MB: pouca memória guarda menos (para a aba não ser fechada), muita guarda mais esqueletos (menos travadinhas na praça cheia). */
{ const gb = typeof navigator !== 'undefined' && navigator.deviceMemory ? navigator.deviceMemory : 0; if (gb && gb <= 4) { R3.rigCap = 50; R3.sprCap = 600; R3.poucaMem = 1; } else if (gb >= 8) R3.rigCap = 90; }
R3.budget = 99; R3.last = lruMap(new Map(), 400);
// limite de imagens 3D novas por quadro: sem engasgos; enquanto isso usa a última imagem pronta
function cache3(key, make, who, rigKey) {
  let s = SPR3.get(key);
  if (s) { SPR3.delete(key); SPR3.set(key, s); if (who) R3.last.set(who, s); return s; }
  if (R3.budget <= 0 && who && R3.last.has(who)) return R3.last.get(who);
  if (rigKey && !_rigs.has(rigKey)) { if ((R3.rigB ?? 2) <= 0) { if (who && R3.last.has(who)) return R3.last.get(who); if (R3.canWait) return null; } R3.rigB = (R3.rigB ?? 2) - 1; }   /* memória (28/11): no máximo 2 esqueletos montados por quadro (~75 ms cada); os outros esperam com a última imagem ou aparecem no quadro seguinte */
  R3.budget--;
  s = make(); SPR3.set(key, s); if (who) R3.last.set(who, s);
  if (SPR3.size > (R3.sprCap || 900)) SPR3.delete(SPR3.keys().next().value);
  return s;
}
function setEyesClosed(R, closed) { const u = R && R.head && R.head.userData; if (!u || !u.lids) return; for (const m of u.eyes) m.visible = !closed; for (const m of u.lids) m.visible = !!closed; }
function rigFor(key, L, opts) { let r = _rigs.get(key); if (!r) { r = buildHumanoid(L, opts); _rigs.set(key, r); } return r; }
// membros perdidos: esconde a parte, mostra coto ensanguentado ou prótese (perna de pau / gancho)
function applyLost(R, mask = 0, pro = 0) {
  if (!R || !R.A) return;
  if (!R.stumps) {
    R.stumps = {}; R.pegs = {}; const blood = mat('#6a0a08', 'skin', { emissive: '#2a0000' }), wood = mat('#6a4a2a', 'wood'), iron = mat('#4a4a50', 'metal');
    const add = (name, parent, child, peg) => { const st = mesh(sphG(0.05), blood, child.position.x, child.position.y, child.position.z); st.visible = false; parent.add(st); R.stumps[name] = st; if (peg) { peg.visible = false; parent.add(peg); R.pegs[name] = peg; } };
    add('head', R.neckJ, { position: new THREE.Vector3(0, 0.02, 0) });
    for (const [nm, L] of [['armA', R.A], ['armB', R.B]]) { const hk = new THREE.Group(); hk.add(mesh(cylG(0.03, 0.03, 0.2, 8), wood, 0, -0.1, 0)); const t = mesh(torG(0.04, 0.009, Math.PI * 1.3), iron, 0.02, -0.24, 0); hk.add(t); hk.position.copy(L.el.position); add(nm, L.sh, L.el, hk); }
    for (const [nm, L] of [['legL', R.LA], ['legR', R.LB]]) { const pg = new THREE.Group(); const len = L.ft.position.length(); pg.add(mesh(cylG(0.035, 0.025, len, 8), wood, 0, -len / 2, 0)); pg.position.copy(L.kn.position); add(nm, L.hp, L.kn, pg); }
  }
  const lost = k => !!(mask & LOST[k]), pr = k => !!(pro & LOST[k]);
  R.head.visible = !lost('head'); R.A.el.visible = !lost('armA'); R.B.el.visible = !lost('armB'); R.LA.kn.visible = !lost('legL'); R.LB.kn.visible = !lost('legR');
  if (R.shield) R.shield.visible = !lost('armB');
  for (const k in R.stumps) { R.stumps[k].visible = lost(k) && !pr(k); if (R.pegs[k]) R.pegs[k].visible = lost(k) && pr(k); }
}
/* desenho de cada tatuagem numa tela de 96x96, em tinta azul-escura */
const _tatM = {};
function tatMat(id) { if (_tatM[id]) return _tatM[id]; const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'); tatDraw(x, id); const tx = new THREE.CanvasTexture(cv); if ('colorSpace' in tx && THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace; else if (THREE.sRGBEncoding) tx.encoding = THREE.sRGBEncoding;
  return _tatM[id] = new THREE.MeshStandardMaterial({ map: tx, transparent: true, depthWrite: false, roughness: 0.95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide }); }
function tatDraw(x, id) {
  const ink = id === 'm_faith' ? 'rgba(120,72,20,0.92)' : id.startsWith('h_') ? 'rgba(18,30,52,0.95)' : 'rgba(26,44,62,0.9)'; x.clearRect(0, 0, 96, 96); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round';
  const L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, F = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); }, O = (cx, cy, rr, fill) => { x.beginPath(); x.arc(cx, cy, rr, 0, 7); fill ? x.fill() : x.stroke(); };
  const wolf = () => { F(22, 30, 30, 8, 42, 26, 54, 26, 66, 8, 74, 30, 70, 56, 48, 84, 26, 56); x.globalCompositeOperation = 'destination-out'; O(38, 44, 4, 1); O(58, 44, 4, 1); x.globalCompositeOperation = 'source-over'; };
  switch (id) {
    case 'anchor': O(48, 20, 8); L(48, 28, 48, 80); L(30, 42, 66, 42); x.beginPath(); x.arc(48, 56, 26, 0.15, Math.PI - 0.15); x.stroke(); F(18, 54, 30, 58, 20, 68); F(78, 54, 66, 58, 76, 68); break;
    case 'wolfh': wolf(); break;
    case 'h_valcarne': wolf(); x.lineWidth = 5; x.beginPath(); x.arc(48, 46, 42, -2.4, -0.75); x.stroke(); break;
    case 'serpent': x.lineWidth = 9; x.beginPath(); x.moveTo(30, 16); x.bezierCurveTo(80, 18, 76, 46, 46, 48); x.bezierCurveTo(14, 50, 20, 82, 70, 80); x.stroke(); F(24, 8, 40, 16, 24, 24); break;
    case 'h_draemor': x.lineWidth = 8; x.beginPath(); x.moveTo(40, 18); x.bezierCurveTo(74, 22, 70, 48, 46, 50); x.bezierCurveTo(22, 52, 28, 80, 62, 82); x.stroke(); F(40, 34, 10, 18, 22, 44); F(54, 34, 86, 18, 74, 44); F(30, 8, 36, 18, 42, 8, 48, 18, 54, 8, 52, 22, 32, 22); break;
    case 'rose': O(48, 36, 18); x.lineWidth = 5; x.beginPath(); x.arc(48, 36, 9, 0.6, 5.2); x.stroke(); O(48, 36, 3, 1); x.lineWidth = 6; L(48, 54, 48, 88); F(48, 70, 28, 60, 34, 78); F(48, 76, 68, 66, 62, 84); break;
    case 'skull': x.beginPath(); x.arc(48, 40, 26, 0, 7); x.fill(); F(32, 56, 64, 56, 60, 82, 36, 82); x.globalCompositeOperation = 'destination-out'; O(38, 40, 7, 1); O(58, 40, 7, 1); F(48, 50, 43, 60, 53, 60); x.fillRect(41, 68, 3, 14); x.fillRect(47, 68, 3, 14); x.fillRect(53, 68, 3, 14); x.globalCompositeOperation = 'source-over'; break;
    case 'dagger': F(48, 6, 58, 54, 38, 54); L(28, 56, 68, 56); L(48, 58, 48, 82); O(48, 86, 5, 1); break;
    case 'moon': x.beginPath(); x.arc(48, 48, 30, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; O(60, 40, 26, 1); x.globalCompositeOperation = 'source-over'; break;
    case 'raven': x.beginPath(); x.ellipse(46, 50, 24, 13, -0.35, 0, 7); x.fill(); O(68, 30, 11, 1); F(76, 25, 94, 33, 76, 37); F(28, 50, 2, 76, 12, 58, 2, 54, 24, 42); F(34, 40, 58, 36, 30, 68); x.lineWidth = 4; L(46, 62, 44, 82); L(54, 60, 56, 82); L(36, 84, 50, 82); L(50, 84, 64, 82); x.globalCompositeOperation = 'destination-out'; O(70, 28, 2.5, 1); x.globalCompositeOperation = 'source-over'; break;
    case 'tree': O(48, 20, 15, 1); O(29, 34, 15, 1); O(67, 34, 15, 1); O(48, 40, 15, 1); F(42, 50, 54, 50, 57, 80, 39, 80); x.lineWidth = 5; L(42, 78, 22, 88); L(54, 78, 74, 88); L(48, 80, 48, 91); break;
    case 'wave': for (const yy of [30, 54, 78]) { x.beginPath(); x.moveTo(8, yy); x.bezierCurveTo(24, yy - 22, 34, yy + 10, 48, yy - 6); x.bezierCurveTo(62, yy - 22, 72, yy + 10, 88, yy - 4); x.stroke(); } break;
    case 'band': x.fillRect(4, 34, 88, 7); x.fillRect(4, 62, 88, 7); for (let q = 0; q < 6; q++) F(6 + q * 15, 60, 13 + q * 15, 44, 20 + q * 15, 60); break;
    case 'star': F(48, 4, 56, 40, 92, 48, 56, 56, 48, 92, 40, 56, 4, 48, 40, 40); x.globalCompositeOperation = 'destination-out'; O(48, 48, 6, 1); x.globalCompositeOperation = 'source-over'; break;
    case 'h_moranthe': F(20, 18, 34, 28, 62, 28, 76, 18, 78, 62, 48, 90, 18, 62); x.globalCompositeOperation = 'destination-out'; O(36, 46, 10, 1); O(60, 46, 10, 1); x.globalCompositeOperation = 'source-over'; O(36, 46, 4, 1); O(60, 46, 4, 1); F(48, 54, 43, 64, 53, 64); break;
    case 'h_thornvale': x.beginPath(); x.ellipse(48, 46, 30, 24, 0, 0, 7); x.fill(); F(22, 30, 14, 12, 34, 24); F(74, 30, 82, 12, 62, 24); x.lineWidth = 6; L(30, 62, 20, 84); L(66, 62, 76, 84); x.globalCompositeOperation = 'destination-out'; O(38, 40, 4, 1); O(58, 40, 4, 1); x.beginPath(); x.ellipse(48, 56, 9, 6, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; break;
    case 'h_solmire': x.lineWidth = 9; O(48, 48, 22); x.lineWidth = 5; for (let q = 0; q < 12; q++) { const a = q / 12 * 6.283; L(48 + Math.cos(a) * 32, 48 + Math.sin(a) * 32, 48 + Math.cos(a) * 44, 48 + Math.sin(a) * 44); } break;
    case 'h_crown': F(12, 76, 12, 30, 30, 52, 48, 18, 66, 52, 84, 30, 84, 76); x.globalCompositeOperation = 'destination-out'; x.fillRect(18, 62, 60, 5); x.globalCompositeOperation = 'source-over'; O(48, 14, 5, 1); O(12, 26, 4, 1); O(84, 26, 4, 1); break;
    case 'm_guard': x.beginPath(); x.moveTo(48, 6); x.lineTo(84, 18); x.lineTo(84, 48); x.quadraticCurveTo(84, 76, 48, 92); x.quadraticCurveTo(12, 76, 12, 48); x.lineTo(12, 18); x.closePath(); x.stroke(); L(48, 24, 48, 72); L(28, 42, 68, 42); break;
    case 'm_under': x.lineWidth = 6; x.beginPath(); x.moveTo(48, 8); x.lineTo(90, 84); x.lineTo(6, 84); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(26, 60); x.quadraticCurveTo(48, 38, 70, 60); x.quadraticCurveTo(48, 80, 26, 60); x.stroke(); O(48, 60, 6, 1); break;
    case 'm_faith': x.beginPath(); x.arc(48, 62, 22, Math.PI, 0); x.fill(); x.lineWidth = 6; L(6, 64, 90, 64); for (let q = 0; q < 7; q++) { const a = Math.PI + q / 6 * Math.PI; L(48 + Math.cos(a) * 30, 62 + Math.sin(a) * 30, 48 + Math.cos(a) * 44, 62 + Math.sin(a) * 44); } break;
    default: O(48, 48, 20); }
}
function pose3Key(P) { return (P.dir | 0) + '|' + (P.pk ? 'k' + P.pk : '') + (P.pkA ? 'A' + P.pkA.k + P.pkA.t : '') + (P.ride ? 'rd' : '') + (P.med ? 'md' + P.med + (P.medEl || '') : '') + (P.bed ? 'bd' : '') + (P.shea ? 'S' : '') + (P.mv ? 'mv' : '') + (P.shb ? 'B' : '') + (P.tool ? 'T' + P.tool : '') + (P.gait ? 'g' + P.gait : '') + (P.hold ? 'o' + P.hold + (P.sip ? P.sip : '') : '') + (P.walk >= 0 ? (P.run ? 'r' : 'w') + P.walk : '') + (P.act ? P.act.k + P.act.f : '') + (P.idle ? P.idle.k + P.idle.f : '') + (P.sit ? 's' + P.sit + (P.sv || '') : '') + (P.smk != null ? 'k' + Math.floor(P.smk * 8) + (P.cig ? 'cg' : '') : '') + (P.eat != null ? 'e' + Math.floor(P.eat * 8) : '') + (P.carry ? 'c' : '') + (P.down ? 'd' + (P.prone ? 'p' : '') : '') + (P.nowp ? 'nw' : '') + (P.wpn === 'halberd' ? 'hb' : '') + (P.crawl ? 'cw' + P.crawl : '') + (P.drag ? 'D' + P.drag : '') + (P.tied ? 'T' + P.tied : '') + (P.surr ? 'U' : '') + (P.led ? 'L' : '') + (P.held ? 'H' + P.held + (P.held === 2 ? Math.floor(Date.now() / 90) % 4 : '') : '') + (P.cr ? 'K' : '') + (P.sl ? 'L' : '') + (P.hs ? 'h' + P.hs : '') + (P.br != null ? 'b' + P.br : '') + (P.limp ? 'm' + P.limp : '') + (P.armw ? 'W' : '') + (P.lost ? 'X' + P.lost + '_' + (P.pro || 0) : ''); }
function heroSprite3D(cls, skin, color, P) {
  const lk = cls + ':' + skin + ':' + color + (P.wpn && !P.uni ? ':w' + P.wpn : '') + (P.uni ? ':u' + P.uni : '') + (P.cloak && !P.uni ? ':k' + P.cloak : '');
  return cache3('h3|' + lk + '|' + pose3Key(P) , () => {
    const L = lookFor(lk, () => { const L0 = skin === 'weaver' ? WEAVER_LOOK() : heroLook(cls, skin, color); if (P.uni) return uniformLook(L0, P.uni); if (P.wpn && WEAPONS[P.wpn]) { L0.weapon = WEAPONS[P.wpn].model || P.wpn; if (WEAPONS[P.wpn].two || (cls !== 'knight' && !P.esc)) L0.shield = null; }   /* etapa 4: qualquer arma em qualquer vocação */ if (P.cloak) cloakLook(L0, P.cloak); return L0; });
    let R = _rigs.get(lk); if (!R) { R = buildHumanoid(L, skin === 'weaver' ? { scale: 1.12 } : undefined); if (skin === 'weaver') weaverExtras(R); else epicHero(R, L, 1, String(skin).split('~')[0]); _rigs.set(lk, R); }
    const Q = buildPose(cls, P); if (P.pkA && typeof packPoseQ === 'function') packPoseQ(Q, P.pkA);
    applyLost(R, P.lost || 0, P.pro || 0);
    applyPose(R, Q, P, P.walk >= 0 ? P.walk / 12 * Math.PI * 2 : 0);
    const PG = P.pk && typeof packAttach === 'function' ? packAttach(R, P.pk, P) : null; try { return shoot3D(R, P.dir | 0, P.down ? (P.prone ? Math.PI / 2 : -Math.PI / 2) : P.med && P.medEl === 'wind' ? -Math.PI / 2 * 0.9 : 0, P.sit === 'g' && !(P.med && P.medEl !== 'earth' && P.medEl !== 'fire')); } finally { if (PG) packDetach(R, PG); }   /* Ar: deitado no ar */
  }, 'h|' + lk + (P.down ? 'd' + (P.prone ? 'p' : '') : '') + (P.drag ? 'D' + P.drag : '') + (P.tied ? 'T' + P.tied : '') + (P.surr ? 'U' : '') + (P.led ? 'L' : '') + (P.held ? 'H' + P.held + (P.held === 2 ? Math.floor(Date.now() / 90) % 4 : '') : '') + (P.dir | 0), lk);
}
function npcSprite3D(kind, P) {
  if (kind && kind.startsWith('ent_') && typeof entSprite3D === 'function') return entSprite3D({ id: Object.keys(G.ents || {}).find(id => G.npcs[id] && G.npcs[id].kind === kind) || '_cut', kind }, P);   /* guardiã do mago */
  const nid = P && P.nid ? String(P.nid) : '', vk = kind + (nid ? '#' + nid : '');   /* cada NPC tem a sua aparência: mesma roupa do ofício, traços próprios */
  return cache3('n3|' + vk + '|' + pose3Key(P), () => {
    const L = lookFor('npc:' + vk, typeof npcLookOf === 'function' && NPC_LOOKS[kind] ? () => npcLookOf(kind, nid) : NPC_LOOKS[kind]);
    const R = rigFor('npc:' + vk, L, NPC_SCALE[kind] ? { scale: NPC_SCALE[kind] } : undefined);
    if (L.braids && !R._stocky) { R._stocky = 1; R.root.scale.set(1.28, 1, 1.22); }   /* anão: baixo e largo */
    else if (L.hS && !R._stocky) { R._stocky = 1; R.root.scale.set(L.wS, L.hS, L.wS); if (L.lost && typeof applyLost === 'function') applyLost(R, L.lost, L.lost); }   /* altura, peso e prótese de cada um */
    const Q = buildPose(NPC_CLS[kind] || 'knight', P);
    applyPose(R, Q, P, 0);
    const PG = P.pk && typeof packAttach === 'function' ? packAttach(R, P.pk, P) : null; try { return shoot3D(R, P.dir | 0, P.down ? -Math.PI / 2 : 0); } finally { if (PG) packDetach(R, PG); }   /* mochila do NPC */
  }, 'n|' + vk + (P.dir | 0), 'npc:' + vk);
}

// ---------- monstros ----------
const MON_LOOK = {
  goblin: () => ({ skin: tone('#6f8e3a'), hair: null, armor: 'leather', body: tone('#5a4028'), body2: tone('#3a2814'), accent: tone('#4a3020'), legs: tone('#4a3a2a'), boots: tone('#2a1d12'), trim: tone('#8a7a4a'), head: 'none', weapon: 'dagger', eyes: '#e8d040', capeTone: tone('#3a2a1e') }),
  skeleton: () => ({ skin: tone('#ddd6c2'), hair: null, armor: 'cloth', body: tone('#cfc8b2'), body2: tone('#6a5a40'), accent: tone('#4a3a2a'), legs: tone('#d6cfba'), boots: tone('#a8a08a'), trim: tone('#8a7a50'), head: 'none', weapon: 'rustsword', shield: null, capeTone: tone('#3a3028') }),
  orc: () => ({ skin: tone('#5e7f42'), hair: tone('#1c1c1c'), armor: 'plate', body: tone('#5a5e66'), body2: tone('#3a2614'), accent: tone('#6a1a14'), legs: tone('#3d2b1a'), boots: tone('#27180d'), trim: tone('#8a6a34'), head: 'horned', headTone: tone('#4b4f57'), weapon: 'axe', pauldron: 'spike', capeTone: tone('#3a1a14') }),
  troll: () => ({ skin: tone('#7b8794'), hair: null, armor: 'cloth', body: tone('#57534e'), body2: tone('#292524'), accent: tone('#44403c'), legs: tone('#44403c'), boots: tone('#7b8794'), trim: tone('#5a5248'), head: 'none', weapon: 'club', capeTone: tone('#3a3630') }),
};
const BANDIDO_BASE = () => ({ skin: tone('#c8a080'), hair: tone('#3a2a1a'), armor: 'leather', body: tone('#4a3a2a'), body2: tone('#2a2016'), accent: tone('#3a2a1a'), legs: tone('#3a3024'), boots: tone('#2a1d12'), trim: tone('#6a5a3a'), head: 'hood', headTone: tone('#3a3226'), weapon: 'dagger', capeTone: tone('#2e261e') });
MON_LOOK.bandit = BANDIDO_BASE;   /* v1.418: o salteador comum e os outros três do pelotão ganham aparência própria em js/salteadores.js; esta base continua valendo para o Capitão Duarte */
MON_LOOK.deserter = () => ({ skin: tone('#c09878'), hair: tone('#4a3a2a'), armor: 'plate', body: tone('#6a6862'), body2: tone('#3a2a1a'), accent: tone('#5a1a14'), legs: tone('#3d2b1a'), boots: tone('#27180d'), trim: tone('#7a5a2a'), head: 'helm', headTone: tone('#5a5e62'), weapon: 'rustsword', shield: 'kite', capeTone: tone('#4a1a14') });
MON_LOOK.deserterchief = () => ({ skin: tone('#b89070'), hair: tone('#2a1a10'), armor: 'plate', body: tone('#4a4c50'), body2: tone('#2a1a10'), accent: tone('#7a1a14'), legs: tone('#2d1b0a'), boots: tone('#1a1008'), trim: tone('#a8843a'), head: 'greathelm', headTone: tone('#3a3c40'), weapon: 'sword', shield: 'kite', capeTone: tone('#6a1410') });
MON_LOOK.smugglercap = () => ({ ...BANDIDO_BASE(), body: tone('#2a3a5a'), body2: tone('#1a1a24'), accent: tone('#8a1a1a'), trim: tone('#c8a040'), head: 'hood', headTone: tone('#1a2236'), capeTone: tone('#1a2236') });   /* contrabandista: casaco azul de marinheiro e faixa vermelha */
MON_LOOK.orcchief = () => ({ ...MON_LOOK.orc(), accent: tone('#9a1a14'), trim: tone('#c8a040'), head: 'horned', weapon: 'axe', capeTone: tone('#5a0e0a') });
MON_LOOK.cryptlord = () => ({ ...MON_LOOK.skeleton(), head: 'circlet', weapon: 'darkblade', accent: tone('#3a1a4a'), trim: tone('#c8a850'), capeTone: tone('#2a1a3a') });
// O Tecelão de Nae: manto cinza esfarrapado com fios de ouro, capuz sem rosto, olhos de luz
// O Tecelão: entidade careca, pele pálida, olhos brancos de luz, todo de branco e descalço
const WEAVER_LOOK = () => ({ skin: tone('#d8b096'), hair: null, armor: 'cloth', body: tone('#c9c8c2'), body2: tone('#b4b3ad'), accent: tone('#d0cfc9'), legs: tone('#bdbcb6'), boots: tone('#d8b096'), trim: tone('#a8a7a1'), head: 'none', weapon: null });   // roupa e pele foscas: só os olhos brilham
function weaverExtras(R) {
  const S = 1.12, h = R.head, glow = mat('#ffffff', 'gem', { emissive: '#ffffff', emissiveIntensity: 5 });
  for (const s of [-1, 1]) h.add(mesh(sphG(0.02 * S), glow, s * 0.036 * S, 0.015 * S, 0.093 * S));

  return;
  h.add(mesh(sphG(0.095 * S), mat('#050404', 'cloth'), 0, -0.01 * S, 0.035 * S));
  for (const s of [-1, 1]) h.add(mesh(sphG(0.016 * S), mat('#fff0b0', 'gem', { emissive: '#ffd060', emissiveIntensity: 3.5 }), s * 0.036 * S, 0.012 * S, 0.11 * S));
  for (let k = 0; k < 7; k++) { const t = mesh(cylG(0.004 * S, 0.002 * S, (0.25 + (k % 3) * 0.1) * S, 4), mat('#e8c860', 'gold', { emissive: '#8a6a10', emissiveIntensity: 1.2 }), (k - 3) * 0.04 * S, -0.25 * S, -0.06 * S); t.rotation.z = (k - 3) * 0.08; R.chest.add(t); }
}
const MON_SCALE = { smugglercap: 1.1, goblin: 0.72, skeleton: 0.98, orc: 1.18, troll: 1.7, bandit: 0.98, saltesc: 1.0, besteiro: 0.95, saltlider: 1.1 /* v1.418: o líder é o mais alto do pelotão */, deserter: 1.0, deserterchief: 1.12, orcchief: 1.45, cryptlord: 1.25 };
function buildCreature(type) {
  const root = new THREE.Group(), R = { root, legs: [], type };
  const body = new THREE.Group(); root.add(body); R.body = body;
  const legJ = (x, z, len, r, m) => { const j = joint(body, x, 0, z); j.add(mesh(capG(r, len), m, 0, -len / 2, 0)); R.legs.push(j); return j; };
  switch (type) {
    case 'rat': {   /* v1.418 (monstros, Anel 1): ratazana da peste. Grande e magra, lombo arqueado, pelo falhado com pele doente à mostra, feridas, orelhas rasgadas (R.ears), incisivos amarelos à mostra com mandíbula que abre (R.jaw), pescoço (R.nk), patas de dois segmentos (R.knee) e cauda pelada comprida em cinco gomos articulados (R.tailS). As poses ficam em ratoPose. */
      const fur = mat('#3b3430', 'fur'), dk = mat('#1f1b19', 'fur'), md = mat('#4d433b', 'fur'), lt = mat('#685c51', 'fur'), pele = mat('#a86a64', 'skin'), pele2 = mat('#8a5855', 'skin'), falha = mat('#6f5049', 'skin'), ferida = mat('#5e1a16', 'skin'), dente = mat('#e6d27a', 'bone'), boca = mat('#5a1818', 'skin'), olho = mat('#ff4a22', 'gem', { emissive: '#c02a0a', emissiveIntensity: 1.8 }), bigode = mat('#cfc6b8', 'bone');
      body.position.y = 0.17; R.knee = []; R.ears = []; R.tailS = []; R.rato = 1;
      const peito = mesh(sphG(0.072), fur, 0, -0.005, 0.125); peito.scale.set(0.8, 0.88, 1.35); body.add(peito);
      const lombo = mesh(sphG(0.082), fur, 0, 0.05, -0.02); lombo.scale.set(0.74, 0.86, 1.6); body.add(lombo);   /* o lombo arqueado */
      const anca = mesh(sphG(0.09), fur, 0, 0.012, -0.175); anca.scale.set(0.92, 0.9, 1.1); body.add(anca);
      const ventre = mesh(sphG(0.06), lt, 0, -0.035, -0.03); ventre.scale.set(0.7, 0.5, 2.6); body.add(ventre);   /* barriga funda, magra */
      const risca = mesh(sphG(0.05), dk, 0, 0.098, -0.04); risca.scale.set(0.55, 0.45, 3.0); body.add(risca);
      for (let k = 0; k < 7; k++) { const c = mesh(coneG(0.012, 0.045 + (k % 3) * 0.014, 4), dk, (k % 2 ? 0.01 : -0.01), 0.108 + 0.02 * Math.sin(k * 0.55 + 0.6), 0.09 - k * 0.05); c.rotation.x = -0.75; body.add(c); }   /* pelo eriçado na espinha, em tufos desiguais */
      for (const [x, y, z, r, sx, sy, sz] of [[0.05, 0.055, -0.03, 0.034, 0.3, 0.7, 1.5], [-0.07, 0.03, -0.17, 0.036, 0.3, 0.8, 1.1], [-0.047, 0.03, 0.1, 0.026, 0.3, 0.8, 1.2], [0.068, 0.045, -0.21, 0.024, 0.35, 0.7, 1.0]]) { const p = mesh(sphG(r), falha, x, y, z); p.scale.set(sx, sy, sz); body.add(p); }   /* falhas no pelo */
      for (const [x, y, z] of [[0.059, 0.058, -0.04], [-0.08, 0.035, -0.175]]) body.add(mesh(sphG(0.007), ferida, x, y, z));
      const nk = joint(body, 0, 0.0, 0.19); R.nk = nk;
      const pesc = mesh(sphG(0.058), fur, 0, 0.0, 0.015); pesc.scale.set(0.85, 0.9, 1.1); nk.add(pesc);
      const hd = joint(nk, 0, 0.012, 0.055); R.head = hd;
      const cranio = mesh(sphG(0.06), fur, 0, 0, 0.02); cranio.scale.set(0.92, 0.86, 1.15); hd.add(cranio);
      const foc = mesh(cylG(0.014, 0.043, 0.125, 8), md, 0, -0.008, 0.11); foc.rotation.x = Math.PI / 2; hd.add(foc);
      hd.add(mesh(sphG(0.014), pele, 0, -0.006, 0.176));
      for (const s of [-1, 1]) {
        hd.add(mesh(sphG(0.0125), olho, s * 0.036, 0.022, 0.058)); hd.add(mesh(sphG(0.006), mat('#1a0806', 'gem'), s * 0.04, 0.023, 0.068));
        const ej = joint(hd, s * 0.043, 0.04, -0.005); R.ears.push(ej);
        if (s < 0) { const o = mesh(sphG(0.04), falha, 0, 0.03, 0); o.scale.set(1, 1.05, 0.22); o.rotation.y = s * 0.5; ej.add(o); const o2 = mesh(sphG(0.027), pele2, 0, 0.03, 0.006); o2.scale.set(1, 1.05, 0.2); o2.rotation.y = s * 0.5; ej.add(o2); }
        else { for (const [ox, oy, r, rz] of [[-0.012, 0.022, 0.026, 0.3], [0.014, 0.03, 0.022, -0.4], [0.0, 0.012, 0.024, 0]]) { const o = mesh(sphG(r), falha, ox, oy, 0); o.scale.set(0.8, 1.25, 0.22); o.rotation.y = s * 0.5; o.rotation.z = rz; ej.add(o); } }   /* orelha rasgada: sobraram três pontas */
        for (let k = 0; k < 2; k++) { const b = mesh(cylG(0.0022, 0.0012, 0.1, 3), bigode, s * 0.055, -0.01 + k * 0.014, 0.14); b.rotation.z = s * (1.25 + k * 0.3); b.rotation.y = -s * 0.25; hd.add(b); }
        const inc = mesh(boxG(0.008, 0.034, 0.007), dente, s * 0.0065, -0.034, 0.16); inc.rotation.x = 0.12; hd.add(inc);   /* incisivos de cima, compridos e amarelos */
      }
      const jw = joint(hd, 0, -0.03, 0.045); R.jaw = jw;
      jw.add(mesh(boxG(0.03, 0.012, 0.1), md, 0, -0.004, 0.05)); jw.add(mesh(boxG(0.02, 0.004, 0.08), boca, 0, 0.004, 0.052));
      for (const s of [-1, 1]) jw.add(mesh(boxG(0.006, 0.022, 0.006), dente, s * 0.005, 0.012, 0.096));
      let pai = body; const gomo = [0.115, 0.115, 0.11, 0.105, 0.1], raio = [0.017, 0.0135, 0.0105, 0.008, 0.0055];
      for (let k = 0; k < 5; k++) { const j = joint(pai, 0, k ? 0 : -0.005, k ? -gomo[k - 1] : -0.265); const g = mesh(cylG(k < 4 ? raio[k + 1] : 0.003, raio[k], gomo[k] + 0.012, 6), k % 2 ? pele2 : pele, 0, 0, -gomo[k] / 2); g.rotation.x = -Math.PI / 2; j.add(g); R.tailS.push(j); pai = j; }
      R.tail = R.tailS[0];
      for (const [x, z, fr] of [[-0.062, 0.115, 1], [0.062, 0.115, 1], [-0.082, -0.165, 0], [0.082, -0.165, 0]]) {
        const j = joint(body, x, fr ? -0.035 : -0.02, z); j.add(mesh(capG(fr ? 0.019 : 0.024, 0.05), fur, 0, -0.035, 0));
        if (!fr) { const cx = mesh(sphG(0.052), fur, 0, 0.0, 0.01); cx.scale.set(0.6, 1.15, 1.1); j.add(cx); }   /* coxa */
        const k = joint(j, 0, -0.075, 0); k.add(mesh(capG(0.011, 0.045), pele2, 0, -0.03, 0)); const pt = mesh(sphG(0.02), pele, 0, fr ? -0.056 : -0.064, 0.018); pt.scale.set(0.95, 0.4, 1.9); k.add(pt);
        for (const g of [-1, 0, 1]) { const u = mesh(coneG(0.004, 0.02, 3), bigode, g * 0.011, fr ? -0.058 : -0.066, 0.055); u.rotation.x = Math.PI / 2; k.add(u); }
        R.legs.push(j); R.knee.push(k);
      }
      break;
    }
    case 'deer': {
      const fur = mat('#8a5e3a', 'fur'), lt = mat('#e0cdb0', 'fur'), dk = mat('#2e2218', 'leather'), ant = mat('#cdb894', 'wood');
      body.position.y = 0.66;
      const b = mesh(capG(0.15, 0.48), fur, 0, 0, 0); b.rotation.x = Math.PI / 2; body.add(b);
      const bl = mesh(capG(0.11, 0.4), lt, 0, -0.07, 0); bl.rotation.x = Math.PI / 2; body.add(bl);
      body.add(mesh(sphG(0.07), lt, 0, 0.02, -0.38));
      const nj = joint(body, 0, 0.08, 0.26); R.neck = nj;   /* v1.313: o pescoço dobra para pastar */
      const neck = mesh(capG(0.075, 0.3), fur, 0, 0.12, 0.06); neck.rotation.x = 0.45; nj.add(neck);
      const hd = joint(nj, 0, 0.34, 0.18); R.head = hd;
      const sk = mesh(sphG(0.085), fur, 0, 0, 0.02); sk.scale.set(0.8, 0.85, 1.4); hd.add(sk);
      hd.add(mesh(sphG(0.028), dk, 0, -0.02, 0.14));
      for (const s of [-1, 1]) {
        const ear = mesh(coneG(0.035, 0.11, 6), fur, s * 0.07, 0.06, -0.03); ear.rotation.z = -s * 1.0; hd.add(ear);
        hd.add(mesh(sphG(0.014), mat('#100c08', 'gem'), s * 0.05, 0.02, 0.07));
        const a1 = mesh(cylG(0.011, 0.015, 0.32, 5), ant, s * 0.07, 0.2, -0.02); a1.rotation.z = -s * 0.45; a1.rotation.x = -0.2; hd.add(a1);
        const a2 = mesh(cylG(0.008, 0.011, 0.16, 5), ant, s * 0.1, 0.24, 0.05); a2.rotation.x = 0.7; hd.add(a2);
        const a3 = mesh(cylG(0.007, 0.01, 0.14, 5), ant, s * 0.15, 0.33, -0.04); a3.rotation.z = -s * 0.9; hd.add(a3);
      }
      for (const [x, z] of [[-0.08, 0.22], [0.08, 0.22], [-0.08, -0.24], [0.08, -0.24]]) legJ(x, z, 0.56, 0.028, fur);
      break;
    }
    case 'boarf':   /* v1.418: a fêmea. Menor (85%), esguia, dorso reto sem cernelha nem crina alta (só uma risca de cerdas curtas), focinho mais comprido e fino, só os caninos pequenos, pelagem castanho-avermelhada com a barriga clara */
    case 'boar': {   /* v1.417 (redesenho dos monstros): javali de verdade. Peito alto e pesado, garupa baixa, crina eriçada, focinho comprido, presas grandes e patas de dois segmentos (R.knee) para as poses da investida (js/golpes.js) */
      const fem = type === 'boarf';
      const fur = mat(fem ? '#4a2f1e' : '#43311f', 'fur'), dk = mat(fem ? '#23150e' : '#1e1610', 'fur'), md = mat(fem ? '#3a2417' : '#3a2a1b', 'fur'), lt = mat(fem ? '#6e5038' : '#5e4a36', 'fur'), tusk = mat('#f2ead6', 'bone'), nose = mat(fem ? '#4e3833' : '#5a4038', 'skin'), hoof = mat('#15100c', 'leather');
      body.position.y = 0.66; R.knee = [];
      const peito = mesh(sphG(0.31), fur, 0, fem ? 0.0 : 0.05, 0.2); peito.scale.set(fem ? 0.8 : 0.92, fem ? 0.9 : 1.08, 1.2); body.add(peito);
      const garupa = mesh(sphG(0.27), fur, 0, fem ? 0.0 : -0.02, -0.3); garupa.scale.set(fem ? 0.88 : 0.9, fem ? 1.0 : 0.95, 1.25); body.add(garupa);
      const meio = mesh(sphG(0.27), fur, 0, -0.02, -0.04); meio.scale.set(fem ? 0.82 : 0.88, fem ? 0.96 : 0.98, fem ? 1.4 : 1.3); body.add(meio);
      const barriga = mesh(sphG(0.2), lt, 0, fem ? -0.16 : -0.17, -0.02); barriga.scale.set(fem ? 0.78 : 0.8, fem ? 0.72 : 0.6, fem ? 2.05 : 1.9); body.add(barriga);
      if (!fem) { const cernelha = mesh(sphG(0.2), dk, 0, 0.27, 0.22); cernelha.scale.set(0.75, 0.75, 1.15); body.add(cernelha); }
      else { const dorso = mesh(sphG(0.16), dk, 0, 0.145, -0.04); dorso.scale.set(0.5, 0.6, 2.9); body.add(dorso); const pap = mesh(sphG(0.11), lt, 0, -0.13, 0.33); pap.scale.set(0.8, 0.8, 1.0); body.add(pap); }   /* fêmea: risca escura no dorso reto e papada clara */
      for (let k = 0; k < 9; k++) { const z = 0.42 - k * 0.095, h = fem ? (k < 6 ? 0.095 - Math.abs(k - 2) * 0.008 : 0.05) : 0.17 - Math.abs(k - 2) * 0.016, c = mesh(coneG(fem ? 0.028 : 0.035, h, 5), dk, 0, fem ? 0.275 - Math.abs(k - 3) * 0.008 : (k < 5 ? 0.4 : 0.36 - (k - 5) * 0.035) - Math.abs(k - 2) * 0.012, z); c.rotation.x = -0.35; body.add(c); }   /* crina eriçada (na fêmea, cerdas curtas) */
      const hd = joint(body, 0, fem ? 0.04 : 0.06, 0.47); R.head = hd;
      const cranio = mesh(sphG(0.2), fur, 0, 0.0, 0.06); cranio.scale.set(fem ? 0.8 : 0.9, fem ? 0.86 : 0.95, 1.05); hd.add(cranio);
      const testa = mesh(sphG(0.13), dk, 0, fem ? 0.08 : 0.1, 0.1); testa.scale.set(0.9, 0.6, 1.2); hd.add(testa);
      const foc = mesh(cylG(fem ? 0.058 : 0.07, fem ? 0.12 : 0.135, 0.34, 10), md, 0, -0.045, 0.31); foc.rotation.x = Math.PI / 2; hd.add(foc);
      const disco = mesh(cylG(fem ? 0.062 : 0.075, fem ? 0.062 : 0.075, 0.03, 10), nose, 0, -0.045, 0.49); disco.rotation.x = Math.PI / 2; hd.add(disco);
      const queixo = mesh(boxG(fem ? 0.08 : 0.1, fem ? 0.04 : 0.05, fem ? 0.3 : 0.26), fem ? md : dk, 0, fem ? -0.115 : -0.13, 0.28); hd.add(queixo);
      for (const s of [-1, 1]) {
        if (!fem) { const p1 = mesh(coneG(0.03, 0.2, 7), tusk, s * 0.095, -0.03, 0.37); p1.rotation.x = -0.5; p1.rotation.z = -s * 0.5; hd.add(p1); }   /* presa de baixo: grande, para cima e para fora (só o macho) */
        const p2 = mesh(coneG(fem ? 0.013 : 0.02, fem ? 0.055 : 0.09, 6), tusk, s * (fem ? 0.07 : 0.085), -0.02, fem ? 0.33 : 0.3); p2.rotation.x = -0.2; p2.rotation.z = -s * 0.9; hd.add(p2);
        const or = mesh(coneG(fem ? 0.066 : 0.06, fem ? 0.19 : 0.15, 6), dk, s * (fem ? 0.125 : 0.14), fem ? 0.16 : 0.17, -0.02); or.rotation.z = -s * (fem ? 0.4 : 0.55); or.rotation.x = -0.25; hd.add(or);
        hd.add(mesh(sphG(0.02), mat('#0c0806', 'gem'), s * (fem ? 0.1 : 0.115), 0.07, 0.18));
        hd.add(mesh(sphG(0.012), fem ? dk : nose, s * 0.03, -0.045, 0.507));
      }
      const rabo = joint(body, 0, 0.08, -0.6); const r1 = mesh(capG(0.014, 0.16), dk, 0, -0.09, -0.02); r1.rotation.x = 0.35; rabo.add(r1); rabo.add(mesh(sphG(0.03), dk, 0, -0.2, -0.05)); R.tail = rabo;
      for (const [x, z, fr] of [[-0.17, 0.26, 1], [0.17, 0.26, 1], [-0.16, -0.36, 0], [0.16, -0.36, 0]]) {
        const j = joint(body, x * (fem ? 0.86 : 1), -0.06, z); j.add(mesh(capG((fr ? 0.07 : 0.085) * (fem ? 0.8 : 1), 0.2), fr ? md : fur, 0, -0.14, 0));
        const k = joint(j, 0, -0.3, 0); k.add(mesh(capG(fem ? 0.032 : 0.04, 0.18), dk, 0, -0.12, 0)); k.add(mesh(cylG(fem ? 0.037 : 0.045, fem ? 0.046 : 0.055, 0.07, 8), hoof, 0, -0.265, 0.005));
        R.legs.push(j); R.knee.push(k);
      }
      if (fem) { body.scale.setScalar(0.85); body.position.y = 0.66 * 0.85; }
      break;
    }
    case 'bear': {   /* v1.313: urso-pardo (js/fauna.js) */
      const fur = mat('#5a3e28', 'fur'), dk = mat('#3a2818', 'fur'), sn = mat('#8a6a4a', 'fur');
      body.position.y = 0.72;
      const b = mesh(sphG(0.42), fur, 0, 0, 0); b.scale.set(0.95, 0.9, 1.5); body.add(b);
      const hump = mesh(sphG(0.26), fur, 0, 0.24, 0.3); hump.scale.set(1.1, 0.8, 1); body.add(hump);
      const hd = joint(body, 0, 0.1, 0.62); R.head = hd;
      const sk = mesh(sphG(0.2), fur, 0, 0, 0); sk.scale.set(1, 0.9, 1); hd.add(sk);
      const snout = mesh(capG(0.085, 0.12), sn, 0, -0.05, 0.2); snout.rotation.x = Math.PI / 2; hd.add(snout);
      hd.add(mesh(sphG(0.035), mat('#140e0a', 'leather'), 0, -0.03, 0.3));
      for (const s of [-1, 1]) { hd.add(mesh(sphG(0.055), dk, s * 0.14, 0.15, -0.02)); hd.add(mesh(sphG(0.02), mat('#100c08', 'gem'), s * 0.08, 0.05, 0.16)); }
      body.add(mesh(sphG(0.06), dk, 0, 0.08, -0.62));
      for (const [x, z] of [[-0.2, 0.38], [0.2, 0.38], [-0.2, -0.38], [0.2, -0.38]]) legJ(x, z, 0.5, 0.1, dk);
      break;
    }
    case 'wisp': {
      body.position.y = 0.95;
      body.add(mesh(sphG(0.08), mat('#f0fff6', 'gem', { emissive: '#b8ffe0', emissiveIntensity: 3 }), 0, 0, 0));
      const halo = mesh(sphG(0.2), mat('#7affc8', 'slime', { opacity: 0.35, emissive: '#3affa8', emissiveIntensity: 1.6 }), 0, 0, 0); body.add(halo); R.blob = halo;
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; body.add(mesh(sphG(0.025), mat('#c8ffe8', 'gem', { emissive: '#8affd0', emissiveIntensity: 2.5 }), Math.cos(a) * 0.24, Math.sin(k * 1.7) * 0.12, Math.sin(a) * 0.24)); }
      const tail = mesh(coneG(0.1, 0.4, 10), mat('#5affb8', 'slime', { opacity: 0.25, emissive: '#2aff98', emissiveIntensity: 1.2 }), 0, -0.3, 0); tail.rotation.x = Math.PI; body.add(tail);
      break;
    }
    case 'slime': {
      const m = mat('#5fa04a', 'slime');
      body.position.y = 0.2;
      const b = mesh(sphG(0.3), m, 0, 0, 0); b.scale.set(1, 0.7, 1); body.add(b); R.blob = b;
      body.add(mesh(sphG(0.12), mat('#2e6a24', 'slime', { opacity: 0.9 }), 0.03, -0.03, 0));
      for (const s of [-1, 1]) body.add(mesh(sphG(0.03), mat('#0c1a0a', 'gem'), s * 0.09, 0.08, 0.24));
      break;
    }
    case 'wolf_alfa':
    case 'wolf': {   /* v1.418 (monstros, entrega 2): lobo-cinzento refeito. Peito fundo e estreito, cintura recolhida, pescoço com colar de pelo, focinho comprido com mandíbula que abre (R.jaw), orelhas que deitam (R.ears), cauda cheia (R.tail), pescoço articulado (R.nk) e patas de dois segmentos (R.knee). O alfa (wolf_alfa) é mais escuro, de peito mais largo e colar maior. */
      const alfa = type === 'wolf_alfa';
      const fur = mat(alfa ? '#3f4146' : '#696b6f', 'fur'), dk = mat(alfa ? '#1b1c1f' : '#3a3c40', 'fur'), lt = mat(alfa ? '#7d7a72' : '#a39f95', 'fur'), md = mat(alfa ? '#2c2e32' : '#515357', 'fur');
      const nariz = mat('#0e0c0c', 'leather'), dente = mat('#f0ead8', 'bone'), boca = mat('#5a1c1c', 'skin'), olho = mat(alfa ? '#ffb020' : '#e8b440', 'gem', { emissive: alfa ? '#a05a00' : '#6a4a10', emissiveIntensity: alfa ? 1.6 : 1 });
      body.position.y = 0.63; R.knee = []; R.ears = []; R.novo = 1; const W = alfa ? 1.12 : 1;
      const peito = mesh(sphG(0.19), fur, 0, -0.02, 0.2); peito.scale.set(0.86 * W, 1.3, 1.15); body.add(peito);
      const costela = mesh(sphG(0.17), fur, 0, 0.0, -0.03); costela.scale.set(0.82 * W, 1.02, 1.5); body.add(costela);
      const lombo = mesh(sphG(0.14), fur, 0, 0.045, -0.3); lombo.scale.set(0.84 * W, 0.86, 1.3); body.add(lombo);
      const sela = mesh(sphG(0.13), dk, 0, 0.115, -0.04); sela.scale.set(0.74 * W, 0.5, 2.7); body.add(sela);
      const ventre = mesh(sphG(0.11), lt, 0, -0.135, 0.1); ventre.scale.set(0.72 * W, 0.6, 1.7); body.add(ventre);
      const peitoral = mesh(sphG(0.12), lt, 0, -0.07, 0.32); peitoral.scale.set(0.8 * W, 1.0, 0.8); body.add(peitoral);
      const cern = mesh(sphG(0.11), dk, 0, 0.15, 0.2); cern.scale.set(0.8 * W, 0.6, 1.3); body.add(cern);   /* cernelha */
      const nk = joint(body, 0, 0.08, 0.3); R.nk = nk;
      const pesc = mesh(capG(0.1 * W, 0.13), fur, 0, 0.07, 0.06); pesc.rotation.x = 0.75; nk.add(pesc);
      const colar = mesh(sphG(0.125 * (alfa ? 1.15 : 1)), md, 0, 0.03, 0.02); colar.scale.set(1.05 * W, 1.05, 0.8); nk.add(colar);
      for (const s of [-1, 1]) { const tufo = mesh(sphG(alfa ? 0.085 : 0.07), md, s * 0.085 * W, 0.0, 0.0); tufo.scale.set(0.8, 1.2, 0.9); nk.add(tufo); }   /* colar de pelo */
      const gola = mesh(sphG(0.085), lt, 0, -0.03, 0.1); gola.scale.set(0.85, 1.1, 0.8); nk.add(gola);
      const hd = joint(nk, 0, 0.17, 0.15); R.head = hd;
      const cranio = mesh(sphG(0.105), fur, 0, 0, 0); cranio.scale.set(0.98, 0.9, 1.08); hd.add(cranio);
      const testa = mesh(sphG(0.07), dk, 0, 0.05, 0.03); testa.scale.set(1, 0.55, 1.2); hd.add(testa);
      const foc = mesh(cylG(0.038, 0.066, 0.2, 9), lt, 0, -0.018, 0.165); foc.rotation.x = Math.PI / 2; hd.add(foc);
      const cana = mesh(boxG(0.045, 0.02, 0.19), md, 0, 0.022, 0.165); cana.rotation.x = 0.1; hd.add(cana);
      hd.add(mesh(sphG(0.026), nariz, 0, -0.002, 0.268));
      for (const s of [-1, 1]) {
        const bo = mesh(coneG(0.045, 0.11, 5), lt, s * 0.09, -0.035, -0.01); bo.rotation.z = s * 1.9; bo.rotation.x = -0.3; hd.add(bo);   /* bochecha de pelo */
        hd.add(mesh(sphG(0.017), olho, s * 0.052, 0.03, 0.085)); hd.add(mesh(sphG(0.009), nariz, s * 0.054, 0.031, 0.099));
        const ej = joint(hd, s * 0.062, 0.075, -0.025); const o1 = mesh(coneG(0.04, 0.12, 5), dk, 0, 0.055, 0); o1.rotation.z = -s * 0.12; ej.add(o1); const o2 = mesh(coneG(0.022, 0.075, 4), mat('#b08a80', 'skin'), 0, 0.045, 0.014); o2.rotation.z = -s * 0.12; ej.add(o2); R.ears.push(ej);
        const pr = mesh(coneG(0.011, 0.045, 5), dente, s * 0.034, -0.062, 0.225); pr.rotation.x = Math.PI; hd.add(pr);   /* presas de cima */
        for (let k = 0; k < 3; k++) { const d = mesh(coneG(0.007, 0.02, 4), dente, s * 0.04, -0.052, 0.19 - k * 0.03); d.rotation.x = Math.PI; hd.add(d); }
      }
      const jw = joint(hd, 0, -0.045, 0.06); R.jaw = jw;
      jw.add(mesh(boxG(0.062, 0.024, 0.19), md, 0, -0.012, 0.09)); jw.add(mesh(boxG(0.04, 0.006, 0.15), boca, 0, 0.002, 0.095));
      for (const s of [-1, 1]) { const pr = mesh(coneG(0.009, 0.036, 5), dente, s * 0.026, 0.016, 0.17); jw.add(pr); for (let k = 0; k < 2; k++) jw.add(mesh(coneG(0.006, 0.016, 4), dente, s * 0.028, 0.008, 0.13 - k * 0.03)); }
      const rabo = joint(body, 0, 0.05, -0.45); R.tail = rabo;
      const r1 = mesh(capG(0.048, 0.16), fur, 0, -0.09, -0.08); r1.rotation.x = 0.72; rabo.add(r1); const r2 = mesh(sphG(0.07), md, 0, -0.2, -0.175); r2.scale.set(0.95, 1.75, 0.95); r2.rotation.x = 0.72; rabo.add(r2); const r3 = mesh(sphG(0.042), dk, 0, -0.3, -0.265); r3.scale.set(0.9, 1.5, 0.9); r3.rotation.x = 0.72; rabo.add(r3);
      for (const [x, z, fr] of [[-0.095, 0.22, 1], [0.095, 0.22, 1], [-0.1, -0.31, 0], [0.1, -0.31, 0]]) {
        const j = joint(body, x * W, -0.05, z); j.add(mesh(capG(fr ? 0.05 : 0.062, fr ? 0.2 : 0.19), fur, 0, -0.13, fr ? 0 : -0.01)); const om = mesh(sphG(fr ? 0.085 : 0.105), fur, 0, fr ? 0.0 : -0.01, fr ? 0.0 : 0.01); om.scale.set(0.7, 1.25, fr ? 1 : 1.15); j.add(om);   /* ombro e coxa */
        const k = joint(j, 0, -0.29, fr ? 0 : -0.02); k.add(mesh(capG(0.027, 0.2), lt, 0, -0.12, 0)); const pt = mesh(sphG(0.042), lt, 0, -0.262, 0.025); pt.scale.set(1, 0.55, 1.45); k.add(pt);
        for (const g of [-1, 0, 1]) k.add(mesh(coneG(0.006, 0.02, 4), nariz, g * 0.02, -0.275, 0.075));
        R.legs.push(j); R.knee.push(k);
      }
      break;
    }
    case 'spider': {
      const sh = mat('#2e2824', 'leather');
      body.position.y = 0.35;
      const ab = mesh(sphG(0.28), sh, 0, 0.05, -0.25); ab.scale.set(1, 0.85, 1.2); body.add(ab);
      const mark = mesh(boxG(0.1, 0.02, 0.18), mat('#a82a1e', 'cloth'), 0, 0.29, -0.25); mark.rotation.y = Math.PI / 4; body.add(mark);
      body.add(mesh(sphG(0.15), sh, 0, 0, 0.12));
      for (let i = 0; i < 4; i++) body.add(mesh(sphG(0.022), mat('#e0402a', 'gem', { emissive: '#8a1a0a' }), (i % 2 ? 1 : -1) * 0.04, 0.06 + Math.floor(i / 2) * 0.04, 0.25));
      for (let i = 0; i < 8; i++) {
        const s = i < 4 ? -1 : 1, k = i % 4, j = joint(body, s * 0.1, 0.02, 0.18 - k * 0.12);
        const up = mesh(cylG(0.02, 0.018, 0.38, 6), sh, s * 0.17, 0.1, 0); up.rotation.z = s * 1.0; j.add(up);
        const lo = mesh(cylG(0.016, 0.01, 0.45, 6), sh, s * 0.38, -0.12, 0); lo.rotation.z = -s * 0.35; j.add(lo);
        R.legs.push(j);
      }
      break;
    }
    case 'toad': {
      const sk = mat('#6a7638', 'skin'), bel = mat('#cdb87a', 'skin');
      body.position.y = 0.25;
      const b = mesh(sphG(0.32), sk, 0, 0, 0); b.scale.set(1.1, 0.75, 1); body.add(b);
      const bl = mesh(sphG(0.24), bel, 0, -0.08, 0.12); bl.scale.set(1, 0.6, 0.9); body.add(bl); R.sac = bl;
      for (const s of [-1, 1]) { body.add(mesh(sphG(0.08), sk, s * 0.13, 0.2, 0.15)); body.add(mesh(sphG(0.05), mat('#e0b040', 'gem'), s * 0.14, 0.24, 0.2)); }
      for (let i = 0; i < 10; i++) body.add(mesh(sphG(0.025), mat('#4a5226', 'skin'), (Math.sin(i * 7) * 0.25), 0.15 + Math.cos(i * 3) * 0.06, Math.cos(i * 5) * 0.2));
      const tongue = mesh(cylG(0.025, 0.025, 0.6, 6), mat('#c43a4a', 'skin'), 0, -0.02, 0.5); tongue.rotation.x = Math.PI / 2; tongue.visible = false; body.add(tongue); R.tongue = tongue;
      for (const [x, z] of [[-0.25, -0.1], [0.25, -0.1], [-0.18, 0.2], [0.18, 0.2]]) legJ(x, z, 0.15, 0.06, sk);
      break;
    }
  }
  return R;
}
/* v1.418: poses da ratazana da peste. A cauda são cinco gomos (C.tailS); o resto usa as juntas de sempre. */
function ratoPose(C, f, atk, ak, hurt, ph) {
  const S = C.tailS, L = C.legs, K = C.knee, H = C.head, by = C.by0, TAU = Math.PI * 2;
  const rx = [-0.42, 0.2, 0.22, 0.12, 0.1], ry = [0.12, 0.42, -0.5, -0.55, 0.35];   /* cauda em repouso: desce até o chão e serpenteia */
  S.forEach((j, i) => { j.rotation.set(rx[i], ry[i], 0); }); if (ak && ak !== 'atk_roe') return;   /* as poses comuns (o guincho de socorro) ficam com gpPoseCriatura */
  C.nk.rotation.set(0, 0, 0); H.rotation.y = 0; H.rotation.z = 0; L.forEach(j => { j.rotation.z = 0; }); K.forEach(k => { k.rotation.x = 0.25; });
  if (ak === 'atk_roe') {   /* em cima do caído: patas abertas, traseira alta, o focinho mergulha e arranca, a cauda chicoteia */
    const p2 = Math.max(0, atk) / 12 * TAU, s = Math.sin(p2 * 2), puxa = Math.max(0, Math.sin(p2 * 2 + 0.6));
    C.body.position.y = by + 0.19 + 0.012 * s; C.body.rotation.x = 0.38 + 0.08 * puxa; C.body.position.z = 0.02 * s;
    C.nk.rotation.x = 0.5 + 0.2 * puxa; H.rotation.x = 0.42 - 0.3 * puxa; H.rotation.z = 0.4 * Math.sin(p2 * 4); H.rotation.y = 0.2 * s; C.jaw.rotation.x = 0.3 + 0.3 * Math.max(0, Math.sin(p2 * 4 + 1));
    for (const o of C.ears) o.rotation.x = -0.6;
    L.forEach((j, i) => { j.rotation.z = (i % 2 ? -1 : 1) * (i < 2 ? 0.55 : 0.7); j.rotation.x = i < 2 ? -0.5 - 0.15 * s : 0.35; K[i].rotation.x = i < 2 ? 0.9 + 0.2 * s : 0.7; });
    S.forEach((j, i) => { j.rotation.set(i ? 0.16 : 0.55, 0.55 * Math.sin(p2 * 2 - i * 0.85), 0); });
    return; }
  if (atk >= 0) { const t = Math.sin(Math.min(1, atk / 7) * Math.PI); C.nk.rotation.x = -0.25 * t; S.forEach((j, i) => { j.rotation.x = rx[i] + (i ? 0.1 : 0.7) * t; }); L[0].rotation.x = L[1].rotation.x = -0.7 * t; K[0].rotation.x = K[1].rotation.x = 0.25 + 0.5 * t; return; }   /* a mordida: salta com as patas da frente, cauda para cima */
  if (f >= 0) {   /* corrida rasteira: as patas vão e voltam depressa, o lombo ondula, a cauda serpenteia atrás */
    L.forEach((j, i) => { const a = ph + (i % 2 ? Math.PI : 0) + (i >= 2 ? Math.PI : 0); j.rotation.x = Math.sin(a) * 0.85; K[i].rotation.x = 0.3 + Math.max(0, Math.cos(a)) * 0.95; });
    C.body.position.y = by - 0.012 + 0.012 * Math.sin(ph * 2); C.body.rotation.x = 0.05 + 0.05 * Math.sin(ph * 2 + 1); C.nk.rotation.x = 0.12; H.rotation.x = -0.12; H.rotation.y = 0.1 * Math.sin(ph);
    S.forEach((j, i) => { j.rotation.set(i ? 0.1 : -0.12, 0.42 * Math.sin(ph - i * 0.95) * (0.5 + i * 0.2), 0); });
    return; }
  C.nk.rotation.x = -0.18; H.rotation.x = -0.12; C.jaw.rotation.x = 0.16;   /* parada: focinho erguido farejando, dentes à mostra */
}
function monSprite3D(type, f, atk, dir, hurt = -1, ak = null, lost = 0) {
  return cache3(`m3|${type}|${f}|${atk}|${dir}|${hurt}|${ak || ''}|${lost}`, () => {
    if (MON_LOOK[type]) {
      let R = _rigs.get('mon:' + type); if (!R) { R = buildHumanoid(lookFor('mon:' + type, MON_LOOK[type]), { scale: MON_SCALE[type] }); scaryMonster((MON[type] && MON[type].base) || type, R, MON_SCALE[type]); if (typeof stEnfeita === 'function') stEnfeita(type, R, MON_SCALE[type]);   /* v1.418: salteadores (js/salteadores.js) */ _rigs.set('mon:' + type, R); }
      const P = { dir, walk: atk >= 0 || hurt >= 0 ? -1 : (f >= 0 ? Math.round(f * 1.5) : -1), act: hurt >= 0 ? { k: 'hurt', f: hurt } : atk >= 0 ? (ak ? { k: ak, f: atk } : { k: ['troll', 'orc'].includes((MON[type] && MON[type].base) || type) ? 'bash' : 'swing', f: Math.min(11, Math.round(atk * 1.5)) }) : null };
      const Q = buildPose('knight', P); applyLost(R, lost);
      if (type === 'troll') Q.tl += 0.25;
      if (type === 'goblin') Q.tl += 0.15;
      applyPose(R, Q, P, P.walk >= 0 ? P.walk / 12 * Math.PI * 2 : 0);
      if (typeof stPoseExtra === 'function') stPoseExtra(type, R, ak);   /* v1.418: a corda do garrote, o rendido sem arma */
      return shoot3D(R, dir, 0);
    }
    let C = _rigs.get('crt:' + type);
    if (!C) { const base = (MON[type] && MON[type].base) || type; C = buildCreature((MON[type] && MON[type].modelo) || (type === 'wolf_alfa' ? type : base)); scaryCreature(base, C);   /* modelo: desenho próprio de quem herda o comportamento de outro bicho (leão e tigre da arena) */ if (MON[type] && MON[type].cs) C.root.scale.setScalar(MON[type].cs); _rigs.set('crt:' + type, C); }
    const ph = f / 8 * Math.PI * 2, lunge = atk >= 0 ? Math.sin(atk / 7 * Math.PI) : 0;
    C.legs.forEach((j, i) => { j.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0) + (i >= 2 ? Math.PI : 0)) * (f >= 0 && atk < 0 ? 0.5 : 0.05); });
    C.body.position.z = lunge * 0.18;
    C.body.rotation.x = lunge * 0.15;
    if (C.head) C.head.rotation.x = -lunge * 0.4;
    if (C.blob) C.blob.scale.set(1 + lunge * 0.15 + Math.sin(ph) * 0.05, 0.7 - lunge * 0.1 - Math.sin(ph) * 0.05, 1 + lunge * 0.1);
    if (C.sac) C.sac.scale.set(1, 0.6 + Math.abs(Math.sin(ph)) * 0.2, 0.9);
    if (C.tongue) C.tongue.visible = lunge > 0.3;
    if (C.by0 == null) C.by0 = C.body.position.y; C.body.position.y = C.by0;
    if (C.neck) C.neck.rotation.x = 0; if (C.legs.length && C.legs[0].scale.y !== 1) C.legs.forEach(j => { j.scale.y = 1; });
    if (typeof gpPoseCriatura === 'function') gpPoseCriatura(type, C, ak, atk);   /* v1.417: poses dos golpes especiais (js/golpes.js) */
    if (C.novo && C.knee && !ak && atk < 0 && hurt < 0) { if (f >= 0) { C.knee.forEach((k, i) => { k.rotation.x = Math.max(0, Math.cos(ph + (i % 2 ? Math.PI : 0) + (i >= 2 ? Math.PI : 0))) * 0.6; }); if (C.tail) C.tail.rotation.x = 0.12 + 0.06 * Math.sin(ph * 2); if (C.nk) C.nk.rotation.x = 0.18; if (C.head) C.head.rotation.x = -0.1; C.body.position.y = C.by0 + 0.012 * Math.sin(ph * 2); } }   /* v1.418: trote do lobo novo (joelhos dobram, cabeça na linha do dorso) */
    if (C.rato) ratoPose(C, f, atk, ak, hurt, ph);   /* v1.418: ratazana da peste (corrida, mordida, roendo em cima do caído) */
    if (ak === 'pasta' && atk < 0) { if (C.neck) { C.neck.rotation.x = 2.0; if (C.head) C.head.rotation.x = -0.45; C.body.rotation.x = 0.18; } else { if (C.head) C.head.rotation.x = 0.95; C.body.rotation.x = 0.1; } }   /* v1.313: pastando, bebendo, comendo */
    else if (ak === 'deita' && atk < 0) { C.legs.forEach((j, i) => { j.rotation.x = i < 2 ? -0.5 : 0.5; j.scale.y = 0.22; }); C.body.position.y = C.by0 * 0.4; if (C.head) C.head.rotation.x = 0.35; C.body.rotation.x = 0; }   /* dormindo deitado */
    const { renderer, scene, cam, W, H } = R3;
    const a = dir * Math.PI / 4, yaw = Math.atan2(0.5 * Math.sin(a), Math.cos(a));
    C.root.rotation.set(0, yaw, 0); C.root.position.set(0, 0, 0);
    scene.add(C.root); renderer.render(scene, cam); scene.remove(C.root);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    return { c, w: FRAME_W, h: FRAME_H, ax: FRAME_W / 2, ay: FOOT_Y, painted: true, hd: true };
  }, 'm|' + type + dir);
}

// ---------- armaduras épicas (enfeites por cima do modelo base) ----------
function epicHero(R, L, S, skin) {
  const hx = h => (h && h.hex) || h || '#888888';
  const gold = mat(hx(L.trim), 'gold'), body = mat(hx(L.body), L.armor === 'plate' ? (skin === 'dragon' ? 'darkmetal' : skin === 'sun' ? 'gold' : 'metal') : L.armor === 'leather' ? 'leather' : 'cloth');
  const glow = c => mat(c, 'gem', { emissive: c, emissiveIntensity: 1.6 });
  const runeC = { dragon: '#ff4a1a', sun: '#ffd860', iron: '#7ab0ff', scout: '#9ad87a', winter: '#9ad8ff', sylvan: '#6fe0a8', adept: '#8ab8ff', astral: '#c8e0ff', druid: '#8ee07a' }[skin] || '#ffd860';
  const ch = R.chest, sp = R.spine;
  if (L.armor === 'plate') {
    // ombreiras em camadas, gorjal, faixas douradas, saiote de placas, joia no peito
    for (const [arm, side] of [[R.A, -1], [R.B, 1]]) {
      for (let k = 0; k < 3; k++) { const p = mesh(sphG((0.13 - k * 0.018) * S), k === 0 ? body : gold, side * 0.03 * S, (-0.03 - k * 0.055) * S, 0); p.scale.set(1.3, 0.55, 1.15); arm.sh.add(p); }
      const fl = mesh(coneG(0.07 * S, 0.1 * S, 10), body, 0, -0.21 * S, 0); fl.rotation.x = Math.PI; arm.el.add(fl);
      { const r = mesh(torG(0.065 * S, 0.012 * S), gold, 0, -0.17 * S, 0); r.rotation.x = Math.PI / 2; arm.el.add(r); }
    }
    const gorget = mesh(torG(0.09 * S, 0.035 * S), body, 0, 0.24 * S, 0); gorget.rotation.x = Math.PI / 2; ch.add(gorget);
    for (const y of [0.16, -0.12]) { const band = mesh(torG(0.19 * S, 0.012 * S), gold, 0, y * S, 0); band.rotation.x = Math.PI / 2; band.scale.set(1.08, 0.72, 1); ch.add(band); }
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.5; const t = mesh(boxG(0.11 * S, 0.17 * S, 0.02 * S), k % 2 ? body : gold, Math.cos(a) * 0.17 * S, -0.17 * S, -Math.sin(a) * 0.13 * S); t.rotation.y = -a - Math.PI / 2; t.rotation.x = 0.15; sp.add(t); }
    ch.add(mesh(sphG(0.035 * S), glow(runeC), 0, 0.04 * S, 0.16 * S));
    for (const leg of [R.LA, R.LB]) { const kp = mesh(coneG(0.04 * S, 0.12 * S, 8), body, 0, 0.0, 0.1 * S); kp.rotation.x = Math.PI / 2; leg.kn.add(kp); }
    if (skin === 'dragon') {
      for (let k = 0; k < 5; k++) { const sp2 = mesh(coneG(0.03 * S, 0.12 * S, 6), mat('#2a1416', 'darkmetal'), 0, (0.22 - k * 0.1) * S, -0.15 * S); sp2.rotation.x = -1.1; ch.add(sp2); }
      for (let k = 0; k < 3; k++) ch.add(mesh(boxG(0.005 * S, 0.12 * S, 0.004 * S), glow(runeC), (k - 1) * 0.05 * S, -0.02 * S, 0.165 * S));
    }
    if (skin === 'sun') {
      const halo = mesh(torG(0.13 * S, 0.012 * S), glow('#ffe08a'), 0, 0.3 * S, -0.04 * S); halo.rotation.x = Math.PI / 2 - 0.3; R.head.add(halo);
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const f = mesh(boxG(0.012 * S, 0.34 * S - k * 0.05 * S, 0.09 * S), mat('#f6f1e4', 'cloth'), s * (0.1 + k * 0.05) * S, (0.2 + k * 0.04) * S, -0.18 * S); f.rotation.z = -s * (0.5 + k * 0.15); f.rotation.x = -0.3; ch.add(f); }
    }
    if (skin === 'iron') { const crest = mesh(boxG(0.015 * S, 0.12 * S, 0.24 * S), mat(hx(L.plume), 'cloth'), 0, 0.26 * S, -0.02 * S); R.head.add(crest); }
  } else if (L.armor === 'leather') {
    for (let k = 0; k < 10; k++) ch.add(mesh(sphG(0.012 * S), mat('#b8b0a0', 'metal'), Math.sin(k * 1.7) * 0.12 * S, (0.15 - (k % 5) * 0.06) * S, 0.135 * S));
    const collar = mesh(torG(0.13 * S, 0.05 * S), mat(skin === 'winter' ? '#f2f2ee' : '#6a4a2a', 'fur'), 0, 0.22 * S, -0.01 * S); collar.rotation.x = Math.PI / 2; ch.add(collar);
    for (const arm of [R.A, R.B]) { arm.el.add(mesh(cylG(0.06 * S, 0.06 * S, 0.12 * S, 12), mat('#4a3020', 'leather'), 0, -0.14 * S, 0)); { const r = mesh(torG(0.061 * S, 0.008 * S), gold, 0, -0.09 * S, 0); r.rotation.x = Math.PI / 2; arm.el.add(r); } }
    for (const s of [-1, 1]) sp.add(mesh(boxG(0.07 * S, 0.08 * S, 0.05 * S), mat('#5a3a22', 'leather'), s * 0.13 * S, -0.1 * S, 0.08 * S));
    if (skin === 'winter') for (const arm of [R.A, R.B]) { const m = mesh(sphG(0.13 * S), mat('#ecebe6', 'fur'), 0, 0, 0); m.scale.set(1.2, 0.7, 1.1); arm.sh.add(m); arm.sh.add(mesh(geo('ice' + S, () => new THREE.OctahedronGeometry(0.035 * S)), glow(runeC), 0, 0.08 * S, 0)); }
    if (skin === 'sylvan') for (const [arm, side] of [[R.A, -1], [R.B, 1]]) { for (let k = 0; k < 3; k++) { const lf = mesh(coneG(0.05 * S, 0.18 * S, 6), gold, side * (0.04 + k * 0.03) * S, (0.04 - k * 0.04) * S, (k - 1) * 0.05 * S); lf.rotation.z = -side * (1.2 + k * 0.2); lf.scale.set(1, 1, 0.3); arm.sh.add(lf); } arm.sh.add(mesh(sphG(0.025 * S), glow(runeC), side * 0.05 * S, 0.06 * S, 0.04 * S)); }
    if (skin === 'scout') { const cl = mesh(coneG(0.24 * S, 0.3 * S, 16), mat(hx(L.accent), 'cloth'), 0, 0.12 * S, -0.02 * S); cl.scale.set(1, 1, 0.8); ch.add(cl); }
  } else if (L.armor === 'robe') {
    const collar = mesh(cylG(0.16 * S, 0.12 * S, 0.14 * S, 16, 1, true), mat(hx(L.body2), 'cloth', { side: THREE.DoubleSide }), 0, 0.3 * S, -0.03 * S); ch.add(collar);
    const mantle = mesh(coneG(0.3 * S, 0.26 * S, 18), mat(hx(L.body2), 'cloth'), 0, 0.12 * S, 0); mantle.scale.set(1, 1, 0.85); ch.add(mantle);
    const mt = mesh(torG(0.28 * S, 0.012 * S), gold, 0, 0.0, 0); mt.rotation.x = Math.PI / 2; mt.scale.set(1, 0.85, 1); ch.add(mt);
    ch.add(mesh(sphG(0.04 * S), glow(runeC), 0, 0.05 * S, 0.16 * S));
    for (let k = 0; k < 4; k++) sp.add(mesh(boxG(0.005 * S, 0.12 * S, 0.004 * S), glow(runeC), 0, (-0.25 - k * 0.15) * S, (0.21 + k * 0.035) * S));
    if (skin === 'astral') for (let k = 0; k < 16; k++) sp.add(mesh(sphG(0.008 * S), glow('#e8f0ff'), Math.sin(k * 2.3) * 0.25 * S, (-0.1 - (k % 8) * 0.08) * S, Math.cos(k * 2.3) * 0.22 * S));
    if (skin === 'druid') for (const arm of [R.A, R.B]) for (let k = 0; k < 6; k++) arm.sh.add(mesh(sphG(0.04 * S), mat(k % 2 ? '#4a6a2a' : '#5e8236', 'cloth'), Math.sin(k) * 0.07 * S, 0.04 * S, Math.cos(k) * 0.07 * S));
    if (skin === 'adept') { const gem = mesh(sphG(0.025 * S), glow(runeC), 0, 0.1 * S, 0.12 * S); R.head.add(gem); }
  }
}

// ---------- monstros sombrios ----------
function scaryMonster(type, R, S) {
  const glowEye = c => mat(c, 'gem', { emissive: c, emissiveIntensity: 2 });
  const rust = mat('#6a4a32', 'darkmetal'), bone = mat('#d6cfba', 'bone');
  const head = R.head, ch = R.chest, sp = R.spine;
  if (type === 'skeleton') {
    for (let k = 0; k < 4; k++) { const rib = mesh(torG(0.13 * S, 0.012 * S, Math.PI * 1.4), bone, 0, (0.14 - k * 0.07) * S, 0.0); rib.rotation.set(Math.PI / 2, 0, Math.PI * 0.8); rib.scale.set(1.05, 0.75, 1); ch.add(rib); }
    for (const s of [-1, 1]) head.add(mesh(sphG(0.022 * S), glowEye('#ff6a1a'), s * 0.035 * S, 0.015 * S, 0.095 * S));
    const pd = mesh(sphG(0.12 * S), rust, -0.02 * S, 0, 0); pd.scale.set(1.2, 0.6, 1.1); R.A.sh.add(pd);
    const rag = mesh(boxG(0.3 * S, 0.3 * S, 0.01 * S), mat('#3a3028', 'cloth', { side: THREE.DoubleSide }), 0, -0.25 * S, 0.12 * S); sp.add(rag);
  }
  if (type === 'orc') {
    for (const s of [-1, 1]) { const tk = mesh(coneG(0.018 * S, 0.08 * S, 6), bone, s * 0.04 * S, -0.06 * S, 0.09 * S); head.add(tk); head.add(mesh(sphG(0.016 * S), glowEye('#ff3a2a'), s * 0.035 * S, 0.015 * S, 0.1 * S)); }
    head.add(mesh(boxG(0.008 * S, 0.07 * S, 0.008 * S), mat('#8a4a3a', 'skin'), 0.05 * S, 0.02 * S, 0.1 * S));
    for (let k = 0; k < 4; k++) { const pl = mesh(boxG(0.12 * S, 0.1 * S, 0.02 * S), k % 2 ? rust : mat('#4a4e56', 'darkmetal'), (k % 2 ? 0.07 : -0.06) * S, (0.12 - k * 0.08) * S, 0.14 * S); pl.rotation.z = (k - 1.5) * 0.25; ch.add(pl); }
    for (let k = 0; k < 5; k++) ch.add(mesh(sphG(0.02 * S), bone, Math.cos(k) * 0.12 * S, 0.24 * S, 0.06 * S + Math.sin(k) * 0.05 * S));
  }
  if (type === 'troll') {
    for (let k = 0; k < 9; k++) { const m = mesh(sphG(0.06 * S), mat(k % 2 ? '#3f5a22' : '#4d6a2a', 'fur'), Math.sin(k * 2) * 0.16 * S, (0.2 - k * 0.04) * S, -0.08 * S + Math.cos(k * 2) * 0.08 * S); m.scale.set(1.3, 0.5, 1); ch.add(m); }
    for (let k = 0; k < 7; k++) { const bn = mesh(cylG(0.012 * S, 0.012 * S, 0.08 * S, 5), bone, Math.cos(k * 0.6 - 1.8) * 0.15 * S, 0.18 * S - Math.abs(k - 3) * 0.015 * S, Math.sin(k * 0.6 - 1.8) * 0.1 * S + 0.12 * S); bn.rotation.z = 0.3; ch.add(bn); }
    for (const s of [-1, 1]) head.add(mesh(sphG(0.018 * S), glowEye('#e0c040'), s * 0.04 * S, 0.01 * S, 0.1 * S));
    for (const s of [-1, 1]) head.add(mesh(coneG(0.022 * S, 0.1 * S, 6), bone, s * 0.05 * S, -0.07 * S, 0.08 * S));
  }
  if (type === 'goblin') {
    for (const s of [-1, 1]) { const ear = mesh(coneG(0.035 * S, 0.18 * S, 6), mat('#6f8e3a', 'skin'), s * 0.13 * S, 0.03 * S, -0.01 * S); ear.rotation.z = -s * 1.35; head.add(ear); head.add(mesh(sphG(0.016 * S), glowEye('#e8d040'), s * 0.035 * S, 0.015 * S, 0.1 * S)); }
    const nose = mesh(coneG(0.022 * S, 0.12 * S, 6), mat('#5f7e32', 'skin'), 0, -0.01 * S, 0.14 * S); nose.rotation.x = Math.PI / 2; head.add(nose);
    for (let k = 0; k < 4; k++) { const t = mesh(boxG(0.1 * S, 0.14 * S, 0.01 * S), mat('#4a3a26', 'cloth', { side: THREE.DoubleSide }), (k - 1.5) * 0.07 * S, -0.3 * S, 0.12 * S); t.rotation.z = (k - 1.5) * 0.2; sp.add(t); }
  }
}
function scaryCreature(type, C) {
  const glowEye = c => mat(c, 'gem', { emissive: c, emissiveIntensity: 2.2 });
  const tooth = mat('#ece6d4', 'bone');
  const b = C.body;
  if (type === 'wolf' && C.head && !C.novo) {   /* v1.418: o lobo novo já tem dentes, olhos e colar */
    for (let k = 0; k < 6; k++) { const t = mesh(coneG(0.012, 0.05, 5), tooth, (k - 2.5) * 0.018, -0.07, 0.2 + (k % 2) * 0.02); t.rotation.x = Math.PI; C.head.add(t); }
    for (const s of [-1, 1]) C.head.add(mesh(sphG(0.02), glowEye('#ff5a2a'), s * 0.05, 0.03, 0.1));
    for (let k = 0; k < 8; k++) { const m = mesh(coneG(0.03, 0.12, 5), mat('#3a3c42', 'fur'), (k % 2 - 0.5) * 0.06, 0.18 - k * 0.01, 0.25 - k * 0.07); m.rotation.x = -0.6; b.add(m); }
  }
  if (type === 'rat' && !C.rato) { for (const s of [-1, 1]) b.add(mesh(sphG(0.016), glowEye('#ff3a2a'), s * 0.05, 0.07, 0.355)); b.add(mesh(boxG(0.03, 0.04, 0.01), tooth, 0, -0.01, 0.39)); }
  if (type === 'spider') {
    for (let k = 0; k < 40; k++) { const h = mesh(coneG(0.008, 0.06, 4), mat('#1e1a18', 'fur'), Math.sin(k * 2.4) * 0.24, 0.05 + Math.cos(k * 1.3) * 0.2, -0.25 + Math.cos(k * 2.4) * 0.28); h.lookAt(0, 0.05, -0.25); h.rotateX(-Math.PI / 2); b.add(h); }
    for (const s of [-1, 1]) { const f = mesh(coneG(0.02, 0.1, 6), tooth, s * 0.05, -0.06, 0.24); f.rotation.x = Math.PI * 0.85; b.add(f); }
    for (let i = 0; i < 4; i++) b.add(mesh(sphG(0.026), glowEye('#ff2a1a'), (i % 2 ? 1 : -1) * 0.045, 0.06 + Math.floor(i / 2) * 0.045, 0.255));
  }
  if (type === 'slime') { const sk = mesh(sphG(0.07), mat('#e2dcc6', 'bone'), -0.05, 0.02, 0.02); sk.scale.set(1, 0.9, 1); b.add(sk); { const bn = mesh(cylG(0.01, 0.01, 0.2, 5), mat('#e2dcc6', 'bone'), 0.08, -0.05, -0.05); bn.rotation.z = 1.1; b.add(bn); } }
  if (type === 'toad') { const mouth = mesh(boxG(0.4, 0.02, 0.05), mat('#3a1a14', 'skin'), 0, -0.02, 0.3); b.add(mouth); for (const s of [-1, 1]) b.add(mesh(sphG(0.02), glowEye('#e8c040'), s * 0.14, 0.27, 0.24)); }
}

// objetos que os moradores carregam (criados na primeira vez, depois só mostra/esconde)
function holdProps(R, Q) {
  const mk = (k, build, parent) => { if (!R['hp_' + k]) { const g = new THREE.Group(); build(g); parent.add(g); R['hp_' + k] = g; } return R['hp_' + k]; };
  const on = k => (Q[k] || 0) > 0.5, wood = () => mat('#8a6438', 'wood'), wick = () => mat('#b08a50', 'cloth');
  const show = (k, v, build, parent) => { if (v) mk(k, build, parent).visible = true; else if (R['hp_' + k]) R['hp_' + k].visible = false; };
  show('basket', on('basket'), g => { const b = mesh(cylG(0.1, 0.075, 0.1, 10), wick(), 0, -0.16, 0.02); g.add(b); g.add(mesh(cylG(0.095, 0.095, 0.012, 10), mat('#7a5a30', 'cloth'), 0, -0.11, 0.02)); const hd = mesh(torG(0.075, 0.008), wood(), 0, -0.1, 0.02); hd.scale.set(1, 0.9, 1); g.add(hd); g.add(mesh(sphG(0.035), mat('#c02a1e', 'gem', { emissiveIntensity: 0 }), 0.03, -0.1, 0.03)); g.add(mesh(sphG(0.03), mat('#d8b040', 'gem', { emissiveIntensity: 0 }), -0.03, -0.1, 0.0)); }, R.B.hand);
  show('bucket', on('bucket'), g => { g.add(mesh(cylG(0.08, 0.065, 0.13, 10), wood(), 0, -0.2, 0)); g.add(mesh(cylG(0.082, 0.082, 0.012, 10), mat('#4a4a4e', 'metal'), 0, -0.16, 0)); g.add(mesh(cylG(0.07, 0.07, 0.005, 10), mat('#3a6aa8', 'gem', { emissiveIntensity: 0 }), 0, -0.14, 0)); const h = mesh(torG(0.07, 0.006), mat('#4a4a4e', 'metal'), 0, -0.12, 0); g.add(h); }, R.A.hand);
  show('sack', on('sack'), g => { const s = mesh(sphG(0.16), mat('#a8916a', 'cloth'), -0.2, 0.3, -0.05); s.scale.set(0.95, 0.72, 1.35); g.add(s); const t = mesh(cylG(0.03, 0.045, 0.08, 6), mat('#8a7550', 'cloth'), -0.2, 0.36, -0.27); t.rotation.x = 1.3; g.add(t); }, R.chest);
  show('crate', on('crate'), g => { const w = mat('#9a7244', 'wood'), w2 = mat('#6a4a28', 'wood'); g.add(mesh(boxG(0.34, 0.24, 0.26), w, 0, -0.04, 0.3)); for (const y of [-0.15, 0.07]) g.add(mesh(boxG(0.35, 0.03, 0.27), w2, 0, y, 0.3)); for (const x of [-0.16, 0.16]) g.add(mesh(boxG(0.03, 0.25, 0.27), w2, x, -0.04, 0.3)); }, R.chest);   /* caixa do Empório (30/11) */
  show('parcel', on('parcel'), g => { g.add(mesh(boxG(0.16, 0.11, 0.13), mat('#b8955e', 'cloth'), 0, -0.1, 0.05)); g.add(mesh(boxG(0.165, 0.115, 0.018), mat('#6a4a2a', 'cloth'), 0, -0.1, 0.05)); g.add(mesh(boxG(0.018, 0.115, 0.135), mat('#6a4a2a', 'cloth'), 0, -0.1, 0.05)); }, R.B.hand);   /* pacote de entrega com barbante */
  show('book', on('book'), g => { g.add(mesh(boxG(0.13, 0.17, 0.035), mat('#6a1e18', 'leather'), 0, -0.04, 0.05)); g.add(mesh(boxG(0.12, 0.16, 0.03), mat('#efe6cc', 'cloth'), 0.008, -0.04, 0.05)); }, R.B.hand);
  { const tv = on('sktray'); if (tv && !R.hp_sktray) { const g = new THREE.Group(), wd = mat('#5a3a22', 'wood'), wd2 = mat('#3e2716', 'wood'); g.add(mesh(boxG(0.36, 0.014, 0.2), wd, 0, 0, 0)); for (const [x0, z0, w, d] of [[0, 0.094, 0.36, 0.012], [0, -0.094, 0.36, 0.012], [0.174, 0, 0.012, 0.2], [-0.174, 0, 0.012, 0.2]]) g.add(mesh(boxG(w, 0.026, d), wd2, x0, 0.013, z0)); const bt = sakeBottle(); bt.position.set(0.085, 0.007, 0); g.add(bt); const cp = sakeCup(false); cp.position.set(-0.09, 0.007, 0.01); g.add(cp); g.scale.setScalar(1.5); g.rotation.y = Math.PI / 2; g.position.set(0, 0.98, 0.26); R.root.add(g); R.hp_sktray = g; } if (R.hp_sktray) R.hp_sktray.visible = tv; }   /* bandeja de saquê carregada */
  for (const [k2, mk2] of [['vltray', () => typeof vlTrayBuild === 'function' ? vlTrayBuild() : null], ['thtray', thTrayBuild]]) { const tv = on(k2); if (tv && !R['hp_' + k2]) { const g = mk2(); if (g) { g.scale.setScalar(1.5); g.rotation.y = Math.PI / 2; g.position.set(0, 0.98, 0.26); R.root.add(g); R['hp_' + k2] = g; } } if (R['hp_' + k2]) R['hp_' + k2].visible = tv; }   /* 30/11: bandejas do Veludo (Jade) e das Termas (Nico) nas mãos */
  show('ladle', on('ladle'), g => { const w = mat('#8a6438', 'wood'); g.add(mesh(cylG(0.008, 0.008, 0.3, 6), w, 0, -0.08, 0.06)); g.children[0].rotation.x = 1.0; const bw = mesh(sphG(0.035), w, 0, -0.2, 0.17); bw.scale.set(1, 0.55, 1); g.add(bw); }, R.A.hand);
  show('spat', on('spat'), g => { g.add(mesh(cylG(0.008, 0.008, 0.2, 6), mat('#6a4a2a', 'wood'), 0, -0.05, 0.05)); g.children[0].rotation.x = 1.1; g.add(mesh(boxG(0.07, 0.005, 0.09), mat('#9aa0a6', 'metal'), 0, -0.1, 0.15)); }, R.A.hand);
  show('pinch', on('pinch'), g => { g.add(mesh(sphG(0.012), mat('#f4f0e6', 'cloth'), 0, -0.03, 0.03)); }, R.B.hand);
  show('plate', on('plate'), g => { g.add(mesh(cylG(0.11, 0.08, 0.02, 16), mat('#efe8dc', 'cloth', { roughness: 0.3 }), 0, -0.02, 0.08)); const m = mesh(sphG(0.06), mat('#7a4a2a', 'skin'), 0, 0.01, 0.08); m.scale.set(1.3, 0.45, 1); g.add(m); g.add(mesh(sphG(0.018), mat('#5a8a3a', 'cloth'), 0.05, 0.02, 0.1)); }, R.B.hand);
  show('goblet', on('goblet'), g => { const sv = mat('#d8dce2', 'metal', { roughness: 0.25 }), gd = mat('#d8a83a', 'metal', { roughness: 0.3 }); g.add(mesh(cylG(0.03, 0.03, 0.006, 12), sv, 0, -0.085, 0.05)); g.add(mesh(cylG(0.006, 0.008, 0.06, 8), sv, 0, -0.055, 0.05)); g.add(mesh(sphG(0.011), gd, 0, -0.04, 0.05)); const cp = mesh(cylG(0.036, 0.016, 0.055, 12), sv, 0, 0, 0.05); g.add(cp); { const rg = mesh(torG(0.036, 0.004), gd, 0, 0.028, 0.05); rg.rotation.x = Math.PI / 2; g.add(rg); } g.add(mesh(cylG(0.031, 0.031, 0.004, 12), mat('#6a0a1c', 'gem', { emissiveIntensity: 0.15, roughness: 0.15 }), 0, 0.018, 0.05)); g.scale.setScalar(1.8); }, R.A.hand);   /* taça de prata das Termas com vinho tinto */
  if (R.hp_goblet && on('goblet')) { R.root.updateWorldMatrix(true, true); const qh = new THREE.Quaternion(), qr = new THREE.Quaternion(); R.A.hand.getWorldQuaternion(qh); R.root.getWorldQuaternion(qr); R.hp_goblet.quaternion.copy(qh.invert().multiply(qr)); R.hp_goblet.position.set(0, 0.1, 0.01).applyQuaternion(R.hp_goblet.quaternion); }   /* a mão segura pela haste */   /* a taça fica em pé seja qual for o ângulo do braço */
  show('mug', on('mug'), g => { g.add(mesh(cylG(0.038, 0.034, 0.08, 10), wood(), 0, -0.03, 0.05)); g.add(mesh(cylG(0.033, 0.033, 0.004, 10), mat('#f2ead8', 'cloth'), 0, 0.012, 0.05)); const h = mesh(torG(0.025, 0.007), wood(), 0.045, -0.03, 0.05); h.rotation.y = Math.PI / 2; g.add(h); }, R.A.hand);
  const woodT = () => mat('#7a5530', 'wood'), ironT = () => mat('#8a8e96', 'metal');
  show('t_axe', on('t_axe'), g => { const A = new THREE.Group(); A.add(mesh(cylG(0.016, 0.019, 0.66, 6), woodT(), 0, 0.24, 0)); A.add(mesh(boxG(0.03, 0.15, 0.1), ironT(), 0, 0.52, 0.05)); A.add(mesh(boxG(0.012, 0.17, 0.04), mat('#c8ccd4', 'metal'), 0, 0.52, 0.12)); A.rotation.x = Math.PI - 0.6; A.position.set(0, 0.06, -0.03); g.add(A); }, R.A.hand);   /* lista 19: o cabo atravessa o punho (antes saía em linha com o braço, como lança) */
  show('t_pickaxe', on('t_pickaxe'), g => { g.add(mesh(cylG(0.016, 0.018, 0.66, 6), woodT(), 0, -0.28, 0)); const hd = mesh(cylG(0.018, 0.008, 0.46, 6), ironT(), 0, -0.58, 0); hd.rotation.x = Math.PI / 2; g.add(hd); }, R.A.hand);
  show('t_sickle', on('t_sickle'), g => { g.add(mesh(cylG(0.016, 0.018, 0.2, 6), woodT(), 0, -0.08, 0)); const bl = mesh(torG(0.12, 0.012, Math.PI * 1.1), mat('#c8ccd4', 'metal'), 0, -0.26, 0.1); bl.rotation.y = Math.PI / 2; g.add(bl); }, R.A.hand);
  show('t_hammer', on('t_hammer'), g => { const A = new THREE.Group(); A.add(mesh(cylG(0.015, 0.017, 0.36, 6), woodT(), 0, 0.13, 0)); A.add(mesh(boxG(0.07, 0.07, 0.15), ironT(), 0, 0.3, 0)); A.rotation.x = Math.PI - 0.6; A.position.set(0, 0.06, -0.03); g.add(A); }, R.A.hand);   /* v1.241: martelo de construção */
  show('t_regador', on('t_regador'), g => { const zc = mat('#8a949e', 'metal', { roughness: 0.45 }); const corpo = mesh(cylG(0.075, 0.085, 0.16, 12), zc, 0, -0.1, 0.1); g.add(corpo); const bico = mesh(cylG(0.012, 0.02, 0.26, 6), zc, 0, -0.06, 0.26); bico.rotation.x = 1.0; g.add(bico); g.add(mesh(cylG(0.03, 0.03, 0.02, 8), zc, 0, -0.01, 0.37)); const al = mesh(torG(0.06, 0.008, Math.PI), zc, 0, -0.02, 0.06); al.rotation.y = Math.PI / 2; g.add(al); }, R.A.hand);   /* v1.279: regador */
  if (on('t_axe') || on('t_pickaxe') || on('t_sickle') || on('t_hammer') || on('t_regador')) { if (R.weapon) R.weapon.obj.visible = false; if (R.shield) R.shield.visible = false; if (R.sheath) R.sheath.visible = true; }
  if (on('bucket') || on('sack') || on('mug') || on('goblet') || on('basket') || on('book') || on('crate') || on('parcel') || on('vltray') || on('thtray')) { if (R.weapon) R.weapon.obj.visible = false; if (R.shield) R.shield.visible = false; }
}

// arma guardada no corpo: lâmina curta na bainha da cintura; arma longa, arco e escudo nas costas
function sheathProps(R, P) {
  const on = !!P.shea; if (P.mv) { if (R.weapon) R.weapon.obj.visible = false; R._mv = 1; if (R.sheath) R.sheath.visible = false; if (R.shield && on) { R.shield.position.set(-0.02, -0.02, -0.21); R.shield.rotation.set(0.08, Math.PI, 0); } return; } if (R._mv) { R._mv = 0; if (R.weapon && R.weapon.bow && !P.nowp) R.weapon.obj.visible = true; }
  if (R.weapon && !R.weapon.bow) {
    if (on) R.weapon.obj.visible = false;
    if (on && !R.sheath) {
      const c = R.weapon.obj.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true;
      const bb = new THREE.Box3().setFromObject(c), len = bb.max.y - bb.min.y, g = new THREE.Group(); g.add(c);
      if (len > 1.3) { R.chest.add(g); g.position.set(0.0, 0.05, -0.2); g.rotation.set(0, 0, 2.55); }   // nas costas, atravessada
      else { const sc = mesh(boxG(0.075, Math.max(0.2, -bb.min.y - 0.05), 0.035), mat('#3a2414', 'leather'), 0, (bb.min.y - 0.05) / 2 - 0.02, 0); c.add(sc); const tip = mesh(boxG(0.08, 0.04, 0.04), mat('#9a7a3a', 'gold'), 0, bb.min.y - 0.03, 0); c.add(tip); R.hips.add(g); g.position.set(0.2, -0.02, 0.04); g.rotation.set(-0.42, 0, 0.16); }   // bainha na cintura
      R.sheath = g;
    }
    if (R.sheath) R.sheath.visible = on && !P.med && !P.ride;   /* meditando: a arma fica guardada fora de vista */
  }
  if (!on) return;
  if (R.weapon && R.weapon.bow) { const o = R.weapon.obj; o.position.set(0.05, 0.04, -0.2); o.rotation.set(0.05, 0, -0.5); if (R.weapon.bow.arrow) R.weapon.bow.arrow.visible = false; }
  if (R.shield) { R.shield.position.set(-0.02, -0.02, -0.21); R.shield.rotation.set(0.08, Math.PI, 0); }
}

const NPC_SCALE = { innkeeper: 0.74, tavmaid: 0.94, banker: 0.84, banker2: 0.82, banker3: 0.84, banker4: 0.82, banker5: 0.8, banker6: 0.84 };   // banqueiros sérios e baixinhos
