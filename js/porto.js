// ============================================================
//  BAIRRO DO PORTO (30/11, mapa 768, etapa 2): fora da muralha, na margem norte da baía a sudeste.
//  Cais de pedra, três píeres (dois de pesca e o dos viajantes), estaleiro com casco na rampa, Taverna da Âncora,
//  Capitania, Alfândega, Mercado de Peixe e casas de pescador. Barcos de pesca atracados e navegando pela baía,
//  e a barca dos viajantes que vai e volta da Ponta das Gaivotas. O terreno e os prédios nascem em world.js
//  (arrHarbor e o fim da lista de BUILDINGS); aqui ficam os modelos 3D, os barcos que se movem e os moradores.
// ============================================================
const PORTO = { boatMs: 260000, barcaMs: 420000 };
/* ---- fachadas do porto: pedra caiada com barra ocre, telha de barro, postigos azuis ---- */
const PORTO_STYLE = { wall: '#efe6d2', roof: '#b4583a', tex: 'plaster', roofTex: 'slate', trim: '#2f5f8a' };
if (typeof VILA_STYLE !== 'undefined') VILA_STYLE.por = PORTO_STYLE;
function vPor(b, night) { const o = vBase(b), w = b.w, h = b.h, { H, RH } = bldDims(b), dX = vDX(b), hs = vHash(b);
  const walls = ['#efe6d2', '#e8d8b4', '#f2ece0', '#e2cfa8'], cal = smat('plaster', walls[hs % walls.length], { bump: 0.5 }), ocre = smat('stoneblock', '#b8925a', { bump: 0.9 }), pedra = smat('stoneblock', '#9a8e7a', { bump: 1.1 });
  const shuts = ['#2f5f8a', '#3a7a5a', '#8a3a2a'], sh = smat('wood', shuts[hs % shuts.length], { bump: 0.5 }), wood = smat('wood', '#4a3020', { bump: 1 }), telha = smat('slate', '#b4583a', { bump: 0.8 }), gl = vG(night), ferro = smat(null, '#2a2624', { metal: 0.6, rough: 0.5 });
  const vk = b.vk;
  if (vk === 'estaleiro') {   /* galpão alto de tábuas, portão largo aberto para a rampa */
    const tab = smat('oldplank', '#7a5a3a', { bump: 1.2 }); o.add(wbox(w, H, h, w / 2, H / 2, h / 2, tab, 1)); o.add(wbox(w + 0.04, 0.35, h + 0.04, w / 2, 0.17, h / 2, pedra, 1));
    o.add(wbox(3.2, H * 0.78, 0.05, dX, H * 0.39, h + 0.03, smat(null, '#1a1410', { rough: 1 }))); for (const sx of [-1, 1]) o.add(wbox(0.16, H * 0.8, 0.12, dX + sx * 1.7, H * 0.4, h + 0.06, wood));
    o.add(wbox(3.6, 0.16, 0.14, dX, H * 0.8, h + 0.06, wood)); vGable(o, w, h, H, RH, telha, 0.3, 'z');
    for (let z = 1; z < h - 0.5; z += 2) { vWinF(o, z, H * 0.7, 0, 'L', 0.4, 0.4, wood, gl); vWinF(o, z, H * 0.7, 0, 'R', 0.4, 0.4, wood, gl); }
    return o; }
  o.add(wbox(w, H, h, w / 2, H / 2, h / 2, cal, 1)); o.add(wbox(w + 0.05, 0.55, h + 0.05, w / 2, 0.27, h / 2, ocre, 1)); o.add(wbox(w + 0.12, 0.1, h + 0.12, w / 2, H - 0.05, h / 2, ocre, 1));
  if (vk === 'peixe') {   /* mercado: arcada larga na frente, bancas à sombra */
    for (let x = 0.5; x <= w - 0.4; x += 1.6) o.add(wbox(0.22, H * 0.62, 0.22, x, H * 0.31, h + 0.55, pedra)); o.add(wbox(w + 0.2, 0.14, 1.2, w / 2, H * 0.64, h + 0.55, telha));
    vDoorF(o, dX, h, 1.4, 1.35, wood, { arch: true, frame: ocre }); for (let x = 1; x < w - 0.6; x += 2.2) if (Math.abs(x - dX) > 1.1) vWinF(o, x, 1.2, 0, 'F', 0.7, 0.55, ocre, gl, { arch: true });
    vHip(o, w, h, H, RH, telha, 0.25); return o; }
  vDoorF(o, dX, h, vk ? 0.9 : 0.72, vk ? 1.3 : 1.15, wood, { arch: !!vk, frame: ocre });
  for (let x = 0.6; x < w - 0.3; x += 1.1) if (Math.abs(x - dX) > 0.75) vWinF(o, x, H * 0.55, 0, 'F', 0.42, 0.5, ocre, gl, { shut: sh });
  for (let z = 0.8; z < h - 0.4; z += 1.4) { vWinF(o, z, H * 0.55, 0, 'L', 0.42, 0.5, ocre, gl, { shut: sh }); vWinF(o, z, H * 0.55, 0, 'R', 0.42, 0.5, ocre, gl, { shut: sh }); }
  vHip(o, w, h, H, RH, telha, 0.22);
  if (vk === 'taverna') {   /* tabuleta com a âncora, barris na porta, lampiões */
    const sg = new THREE.Group(); sg.add(mk(new THREE.BoxGeometry(0.7, 0.05, 0.05).translate(0.35, 0, 0), ferro)); sg.add(mk(new THREE.BoxGeometry(0.5, 0.42, 0.04).translate(0.45, -0.25, 0), smat('wood', '#6a4a2a', { bump: 0.6 })));
    const an = smat(null, '#1a1a1e', { metal: 0.5 }); sg.add(mk(new THREE.BoxGeometry(0.04, 0.26, 0.05).translate(0.45, -0.24, 0.02), an)); sg.add(mk(new THREE.TorusGeometry(0.1, 0.02, 4, 10, Math.PI).rotateZ(Math.PI).translate(0.45, -0.3, 0.02), an));
    sg.position.set(dX + 0.55, H * 0.72, h + 0.03); o.add(sg);
    for (const sx of [-0.85, 0.85]) { o.add(mk(new THREE.CylinderGeometry(0.17, 0.15, 0.4, 10).translate(dX + sx * 1.1, 0.2, h + 0.3), smat('wood', '#7a5030', { bump: 1 }))); o.add(mk(new THREE.SphereGeometry(0.07, 8, 6).translate(dX + sx, H * 0.62, h + 0.12), smat(null, '#ffc070', { emissive: '#ffa040', ei: night ? 2 : 0.3 }))); } }
  if (vk === 'capitania') {   /* torrinha com o sino e a bandeira do porto */
    const tx = w - 1.1, tz = 1.1; o.add(wbox(1.4, H + 1.6, 1.4, tx, (H + 1.6) / 2, tz, cal, 1)); o.add(wbox(1.5, 0.12, 1.5, tx, H + 1.6, tz, ocre, 1));
    for (const [ax, az] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) o.add(wbox(0.12, 0.7, 0.12, tx + ax, H + 1.95, tz + az, pedra));
    o.add(mk(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 10).translate(tx, H + 1.95, tz), smat(null, '#b08a3a', { metal: 0.8, rough: 0.3 }))); o.add(mk(new THREE.ConeGeometry(1.1, 0.6, 4).rotateY(Math.PI / 4).translate(tx, H + 2.6, tz), telha));
    const fl = new THREE.Group(); fl.add(mk(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).translate(0, 0.65, 0), ferro)); fl.add(mk(new THREE.BoxGeometry(0.6, 0.36, 0.02).translate(0.31, 1.1, 0), smat('cloth', '#2f5f8a', { bump: 0.3 }))); fl.position.set(tx, H + 2.3, tz); o.add(fl); }
  if (vk === 'alfandega') { for (let x = 0.6; x <= w - 0.5; x += 1.4) o.add(wbox(0.2, H * 0.55, 0.2, x, H * 0.27, h + 0.45, pedra)); o.add(wbox(w + 0.1, 0.12, 0.95, w / 2, H * 0.56, h + 0.45, telha)); }   /* alpendre de pedra onde se declara a carga */
  if (!vk) { const nt = smat('cloth', '#8a7a5a', { bump: 0.6 }); o.add(wbox(1.1, 0.7, 0.02, w - 0.9, 1.0, h + 0.05, nt)); for (let k = 0; k < 4; k++) o.add(mk(new THREE.SphereGeometry(0.04, 6, 4).translate(w - 1.3 + k * 0.27, 0.68, h + 0.07), smat(null, '#d8a840'))); }   /* rede secando na parede, com boias */
  return o; }
if (typeof VILA_3D !== 'undefined') VILA_3D.por = vPor;

/* ---- barcos: de pesca (3 cores, 8 rumos), navio dos viajantes e o casco no estaleiro ---- */
function poHull(g, L, B, Hh, mat, rim) { const n = 14; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, tm = (t0 + t1) / 2, x = (tm - 0.5) * L, wd = B * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.abs(tm - 0.5) * 2, 2.2))), lift = Math.pow(Math.abs(tm - 0.5) * 2, 3) * Hh * 0.6;
  const seg = mk(new THREE.BoxGeometry(L / n + 0.01, Hh, wd), mat); seg.position.set(x, Hh / 2 + lift, 0); g.add(seg); if (rim) { const r = mk(new THREE.BoxGeometry(L / n + 0.01, 0.05, wd + 0.04), rim); r.position.set(x, Hh + lift, 0); g.add(r); } } }
function mBoat(v) { v = v | 0; const vr = Math.floor(v / 8) % 3, dir = v % 8, g = grp(), b = grp();
  const C3 = [['#2f5f8a', '#efe8da'], ['#a8402a', '#e8c070'], ['#2f6a4a', '#e8d870']][vr], hull = smat('wood', C3[0], { bump: 0.6 }), rim = smat('wood', C3[1], { bump: 0.5 }), wood = smat('wood', '#6a4a2a', { bump: 1 }), sail = smat('cloth', '#e8dcc0', { bump: 0.3 });
  poHull(b, 1.9, 0.72, 0.3, hull, rim); b.add(mk(new THREE.BoxGeometry(1.5, 0.04, 0.5).translate(0, 0.16, 0), wood)); b.add(mk(new THREE.BoxGeometry(0.08, 0.06, 0.6).translate(0.25, 0.3, 0), wood)); b.add(mk(new THREE.BoxGeometry(0.08, 0.06, 0.6).translate(-0.35, 0.3, 0), wood));
  b.add(mk(new THREE.CylinderGeometry(0.03, 0.035, 1.5, 6).translate(0.15, 1.0, 0), wood)); b.add(mk(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6).rotateZ(Math.PI / 2).translate(-0.2, 0.55, 0), wood)); b.add(mk(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 8).rotateZ(Math.PI / 2).translate(-0.2, 0.6, 0), sail));   /* vela recolhida na retranca */
  b.add(mk(new THREE.BoxGeometry(0.5, 0.12, 0.35).translate(-0.55, 0.24, 0), smat('cloth', '#8a7a5a', { bump: 0.6 }))); for (let k = 0; k < 3; k++) b.add(mk(new THREE.BoxGeometry(0.22, 0.12, 0.16).translate(0.55 - k * 0.24, 0.24, 0.12 - k * 0.08), smat('wood', '#9a7a4a')));   /* rede e caixas de peixe */
  b.rotation.y = -dir * Math.PI / 4; g.add(b); g.position.y = -0.12; return g; }
function mShip(v) { const dir = (v | 0) % 8, g = grp(), b = grp(), hull = smat('wood', '#3a2a1e', { bump: 0.8 }), rim = smat('wood', '#c8a050', { bump: 0.5 }), deck = smat('oldplank', '#8a6a44', { bump: 1 }), wood = smat('wood', '#5a3a22', { bump: 1 }), sail = smat('cloth', '#efe6cc', { bump: 0.3, side: THREE.DoubleSide }), red = smat('cloth', '#8a2a24', { bump: 0.3 });
  poHull(b, 5.6, 1.7, 0.75, hull, rim); b.add(mk(new THREE.BoxGeometry(4.6, 0.06, 1.3).translate(0, 0.62, 0), deck)); b.add(mk(new THREE.BoxGeometry(1.2, 0.55, 1.2).translate(-1.9, 0.95, 0), wood)); b.add(mk(new THREE.BoxGeometry(1.35, 0.06, 1.35).translate(-1.9, 1.24, 0), rim));   /* castelo de popa com a cabine */
  for (const [mx, mh] of [[0.9, 3.6], [-0.6, 3.0]]) { b.add(mk(new THREE.CylinderGeometry(0.05, 0.07, mh, 8).translate(mx, 0.6 + mh / 2, 0), wood)); for (const [sy, sw] of [[0.6 + mh * 0.45, 1.5], [0.6 + mh * 0.78, 1.1]]) { b.add(mk(new THREE.CylinderGeometry(0.03, 0.03, sw + 0.2, 6).rotateX(Math.PI / 2).translate(mx, sy + 0.3, 0), wood)); const s = mk(new THREE.PlaneGeometry(sw, 0.6), sail); s.rotation.y = Math.PI / 2; s.position.set(mx + 0.06, sy, 0); g.userData.k = 1; b.add(s); } }
  b.add(mk(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6).rotateZ(-1.2).translate(3.1, 1.0, 0), wood)); b.add(mk(new THREE.BoxGeometry(0.4, 0.25, 0.02).translate(0.9, 4.35, 0), red));   /* gurupés e flâmula */
  b.rotation.y = -dir * Math.PI / 4; g.add(b); g.position.y = -0.3; return g; }
function mHull() { const g = grp(), wood = smat('wood', '#8a6038', { bump: 1 }), dark = smat('wood', '#5a3a22', { bump: 1 }); g.add(mk(new THREE.BoxGeometry(2.8, 0.08, 0.18).translate(0, 0.3, 0), dark));
  for (let k = 0; k < 9; k++) { const x = -1.2 + k * 0.3, r = 0.55 * Math.sqrt(Math.max(0.1, 1 - Math.pow(Math.abs(x) / 1.4, 2))); const rib = mk(new THREE.TorusGeometry(r, 0.03, 4, 10, Math.PI), wood); rib.rotation.y = Math.PI / 2; rib.rotation.z = Math.PI; rib.position.set(x, 0.3 + r, 0); g.add(rib); }   /* cavernas do casco em obra */
  for (const z of [-0.45, 0.45]) g.add(mk(new THREE.BoxGeometry(2.0, 0.05, 0.06).translate(-0.1, 0.55, z), wood)); for (const x of [-1, 0, 1]) g.add(mk(new THREE.BoxGeometry(0.12, 0.3, 1.1).translate(x, 0.15, 0), dark)); return g; }
if (typeof NATURE !== 'undefined') Object.assign(NATURE, { boat: [mBoat, 1.3], ship: [mShip, 1.1], hull: [mHull, 1.7] });

/* ---- barcos navegando: rotas fixas pela baía e pelo mar; todos veem o mesmo (posição pelo relógio) ---- */
const PO_ROUTES = [
  { v: 0, ms: PORTO.boatMs, off: 0, wait: 0.25, pts: [[582, 452], [610, 462], [645, 466], [690, 467], [730, 455], [752, 430], [735, 482], [700, 470], [650, 467], [610, 460]] },
  { v: 1, ms: PORTO.boatMs * 1.2, off: 0.5, wait: 0.2, pts: [[597, 455], [630, 466], [672, 470], [712, 480], [742, 512], [726, 540], [702, 498], [660, 468], [620, 462]] },
  { v: 2, ms: PORTO.boatMs * 0.9, off: 0.3, wait: 0.1, pts: [[560, 462], [590, 466], [625, 470], [660, 472], [625, 468], [590, 464]] },
  { ship: 1, ms: PORTO.barcaMs, off: 0.1, wait: 0.35, pts: [[613, 452], [640, 464], [680, 468], [722, 490], [736, 540], [705, 590], [662, 625], [632, 650], [662, 625], [705, 590], [736, 540], [722, 490], [680, 468], [640, 464]] } ];
function poRoutePos(R, t) { const P = R.pts, L = []; let tot = 0; for (let k = 0; k < P.length; k++) { const a = P[k], b2 = P[(k + 1) % P.length], d = Math.hypot(b2[0] - a[0], b2[1] - a[1]); L.push(d); tot += d; }
  let u = ((t / R.ms + R.off) % 1 + 1) % 1; if (u < R.wait) return { x: P[0][0], y: P[0][1], dx: P[1][0] - P[0][0], dy: P[1][1] - P[0][1], still: 1 }; u = (u - R.wait) / (1 - R.wait); let s = u * tot;
  for (let k = 0; k < P.length; k++) { if (s <= L[k]) { const a = P[k], b2 = P[(k + 1) % P.length], f = s / (L[k] || 1); return { x: a[0] + (b2[0] - a[0]) * f, y: a[1] + (b2[1] - a[1]) * f, dx: b2[0] - a[0], dy: b2[1] - a[1] }; } s -= L[k]; } return { x: P[0][0], y: P[0][1], dx: 1, dy: 0 }; }
function poBoatItems(items, ox, oy) { if (typeof MAP_W === 'undefined' || MAP_W < 768 || typeof natureSprite !== 'function' || !G.me) return; const me = G.me; if (Math.abs(me.x - 650) > 140 || Math.abs(me.y - 520) > 170) return;
  const t = typeof gameNow === 'function' ? gameNow() : Date.now(), pn = performance.now();
  for (const [k, R] of PO_ROUTES.entries()) { const p = poRoutePos(R, t), a = Math.atan2(p.dy, p.dx), dir = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, s = R.ship ? natureSprite('ship', dir) : natureSprite('boat', R.v * 8 + dir); if (!s) continue;
    const q = iso(p.x, p.y), bob = Math.sin(pn / 700 + k * 1.7) * 1.4; items.push({ d: p.x + p.y, k: 0, o: R.ship ? O.SHIP : O.BOAT, x: Math.round(p.x), y: Math.round(p.y), sx: q.sx + ox, sy: q.sy + oy + bob, spr: s }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'porto.barcos', function (next, items, ox, oy) { next(items, ox, oy); try { poBoatItems(items, ox, oy); } catch (e) { } }, 5000);

/* ---- itens do porto ---- */
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  sardinha: { name: 'Sardinhas Assadas', price: 8, icon: '🐟', color: '#9ab0c0', desc: 'Do Mercado de Peixe, assadas na brasa com sal grosso. Enchem a barriga.' },
  caldeirada: { name: 'Caldeirada', price: 18, icon: '🍲', color: '#c8703a', desc: 'Cozido de peixe com batata e pimentão, servido quente nas tavernas da costa. Enche a barriga e esquenta o corpo.' },
  bacalhau: { name: 'Bacalhau Seco', price: 12, icon: '🐠', color: '#e8dcc0', desc: 'Peixe salgado e seco, aguenta qualquer viagem. Enche um pouco a barriga.' },
  grog: { name: 'Grog dos Marinheiros', price: 10, icon: '🥃', color: '#a86a2a', desc: 'Rum com água, limão e canela. Mata a sede, esquenta o peito e sobe à cabeça. Clique para beber.' } });
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { sardinha: 30, caldeirada: 50, bacalhau: 22 });
/* ---- moradores ---- */
const PO_NPCS = [
  { id: 'po_bruno', name: 'Bruno Salgueiro, o Taverneiro', kind: 'po_bruno', vk: 'taverna', stock: ['caldeirada', 'grog'] },
  { id: 'po_tomas', name: 'Capitão Tomás Vela, do Porto', kind: 'po_tomas', vk: 'capitania' },
  { id: 'po_helena', name: 'Helena Cordeiro, a Fiscal', kind: 'po_helena', vk: 'alfandega' },
  { id: 'po_iara', name: 'Iara Maré, a Peixeira', kind: 'po_iara', vk: 'peixe', stock: ['sardinha', 'bacalhau'] },
  { id: 'po_joao', name: 'Mestre João Carvalho, o Carpinteiro Naval', kind: 'po_joao', vk: 'estaleiro' },
  { id: 'po_rui', name: 'Rui Anzol, o Pescador', kind: 'po_rui', route: [[575, 436], [592, 437], [597, 433], [580, 434]] },
  { id: 'po_dora', name: 'Dora Rede, a Remendeira', kind: 'po_dora', route: [[612, 436], [630, 437], [618, 434], [606, 437]] } ];
const PO_TALK = {
  po_bruno: ['Aqui o rum é forte e a caldeirada é quente. O resto se resolve.', 'Marinheiro bebe, conta história e paga. Nessa ordem, se tiver sorte.', 'Ouvi dizer que tem capitão desembarcando passageiro na Ponta das Gaivotas para não pagar o pedágio. Pão-duro!'],
  po_tomas: ['Toda carga que entra nesta baía passa pela Capitania. Toda.', 'A barca dos viajantes faz a costa até a Ponta das Gaivotas e volta. Dá para ver da janela.', 'O Andorinha-do-Mar? Conheço o Oren Salgado. Bom marinheiro, péssimo pagador.', 'Vento de leste, mar calmo. Dia bom para os pescadores.'],
  po_helena: ['A Coroa cobra o pedágio do porto real, e eu cobro por ela. Sem exceção.', 'Contrabandista de verdade não passa por aqui: descarrega nas falésias do leste, de noite.', 'Se achar a chave do Capitão da Enseada, me traga. A Coroa paga bem por ela.'],
  po_iara: ['Peixe pescado hoje cedo! Sardinha, cavala, polvo...', 'Os meus filhos saem com o Rui antes do sol. Eu fico com a banca.', 'Peixe bom tem olho brilhante. Repare.'],
  po_joao: ['Este casco vai ser a melhor traineira da baía. Se a madeira chegar.', 'Carvalho velho para a quilha, pinho para o costado. Não tem segredo, tem paciência.', 'Um barco bem feito dura mais que quem o fez.'],
  po_rui: ['Sai cedo, volta cheio. Quando o mar deixa.', 'Já vi baleia passando na boca da baía. Juro pela minha rede.'],
  po_dora: ['Rede rasgada não pesca nada. Por isso eu nunca paro.', 'Cada nó destes é um peixe que não escapa.'] };
const PO_Q = {
  po_joao: { need: { hardwood: 6 }, gold: 160, txt: 'Madeira nobre para a quilha da traineira (6)' },
  po_helena: { need: { covekey: 1 }, gold: 320, txt: 'A chave do Capitão da Enseada (1)' },
  po_iara: { need: { wheat: 6 }, gold: 30, item: ['sardinha', 3], txt: 'Trigo para empanar o peixe (6)' } };
if (typeof NPCS !== 'undefined' && typeof BUILDINGS !== 'undefined' && typeof MAP_W !== 'undefined' && MAP_W >= 768) for (const d of PO_NPCS) { if (NPCS.some(q => q.id === d.id)) continue;
  let x, y; if (d.vk) { const b = BUILDINGS.find(q => q.vk === d.vk && q.cult === 'por'); if (!b) continue; const L = interiorLayout(b, 0).npc; if (L) [x, y] = bLocal(b, L.i, L.j); else { x = b.x + b.w / 2; y = b.y + b.h / 2; } } else [x, y] = d.route[0];
  const def = Object.assign({ id: d.id, name: d.name, kind: d.kind, x, y }, d.route ? { route: d.route.map(p => p.slice()) } : {}); NPCS.push(def);
  if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }
/* ---- servidor: comprar, conversar e os pedidos ---- */
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naPO = npcAction; npcAction = function (p, m) { const d = m && PO_NPCS.find(q => q.id === m.n); if (!d || !/^po/.test(m.a || '')) return _naPO.apply(this, arguments);
  const sn = S.npcs && S.npcs[d.id]; if (!sn || sn.dead || sn.downed) return _naPO.apply(this, arguments); if (dist(p.x, p.y, sn.x, sn.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; }
  const say = text => Net.toOne(p.id, { t: 'npc', n: d.id, text });
  if (m.a === 'pobuy') { const k = String(m.item || ''); if (!(d.stock || []).includes(k) || !LOOT[k]) return; const price = LOOT[k].price; if (!p.inv[k] && Object.keys(p.inv).length >= invCapOf(p)) { say('Sua mochila está cheia.'); return; } if (!canPay(p, price)) { say('Custa ' + price + ' de ouro. Volte quando tiver.'); return; }
    payCity(p, price); p.inv[k] = (p.inv[k] || 0) + 1; sendStat(p); say(LOOT[k].icon + ' ' + LOOT[k].name + '. ' + ['Bom proveito!', 'Saído agora.', 'Volte sempre, marujo.'][Math.floor(Math.random() * 3)]); return; }
  if (m.a === 'potalk') { const L = PO_TALK[d.id] || ['...']; say(L[Math.floor(Math.random() * L.length)]); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'talk', txt: '💬', ms: 1 }); return; }
  if (m.a === 'poquest') { const Q = PO_Q[d.id]; if (!Q) return; const day = estDay(); p.poq = p.poq || {}; if (p.poq[d.id] === day) { say('Você já me ajudou hoje. Volte amanhã!'); return; }
    const miss = Object.keys(Q.need).filter(k => (p.inv[k] || 0) < Q.need[k]); if (miss.length) { say('Preciso de: ' + Object.keys(Q.need).map(k => Q.need[k] + 'x ' + (LOOT[k] ? LOOT[k].name : k)).join(', ') + '. Você ainda não tem tudo.'); return; }
    for (const k in Q.need) { p.inv[k] -= Q.need[k]; if (p.inv[k] <= 0) delete p.inv[k]; } p.gold = (p.gold || 0) + Q.gold; if (Q.item) p.inv[Q.item[0]] = (p.inv[Q.item[0]] || 0) + Q.item[1]; p.poq[d.id] = day; sendStat(p);
    say('Muito obrigado! Aqui estão ' + Q.gold + ' de ouro' + (Q.item ? ' e ' + Q.item[1] + 'x ' + LOOT[Q.item[0]].name : '') + '.'); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'cheer', ms: 1400 }); return; }
  return _naPO.apply(this, arguments); }; }
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiPO = useItem; useItem = function (p, k) { const now = now_(); if (k !== 'grog' || !p.inv[k] || now < (p.useT || 0)) return _uiPO.apply(this, arguments); p.useT = now + 600; if (--p.inv[k] <= 0) delete p.inv[k];
  p.water = Math.min(100, (p.water ?? 100) + 20); p.buffs.warm = Math.max(p.buffs.warm || 0, now) + 180000; p.buffs.tipsy = Math.max(p.buffs.tipsy || 0, now) + 60000; tell(p, 'Rum, limão e canela: o peito esquenta e a cabeça gira um pouco.'); sendStat(p); }; }
if (typeof FOOD !== 'undefined' && typeof useItem === 'function' && typeof S !== 'undefined') { const _uiPO2 = useItem; useItem = function (p, k) { const had = k === 'caldeirada' && p.inv[k]; const r = _uiPO2.apply(this, arguments); if (had && (p.inv[k] || 0) < had) { p.buffs.warm = Math.max(p.buffs.warm || 0, now_()) + 240000; sendStat(p); } return r; }; }
/* ---- cliente: aparência e diálogos ---- */
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
  const look = (cls, sk, c1, c2, o) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(o.trim || c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, o.x || {});
  Object.assign(NPC_LOOKS, {
    po_bruno: look('knight', 'iron', '#5a3a22', '#e8dcc0', { x: { armor: 'leather', hair: tone('#2a1a10'), beard: tone('#3a2416'), skin: tone('#d8a880'), head: 'none' } }),
    po_tomas: look('archer', 'scout', '#1e2a4a', '#c8a050', { x: { armor: 'vest', hair: tone('#8a8a8a'), beard: tone('#9a9a9a'), skin: tone('#c89870'), head: 'cap', headTone: tone('#1e2a4a') } }),
    po_helena: look('mage', 'adept~f', '#2a3a5a', '#e8e0cc', { x: { armor: 'robe', hairStyle: 'bun', hair: tone('#3a2416'), skin: tone('#e8c4a4'), head: 'none' } }),
    po_iara: look('archer', 'scout~f', '#e8e0cc', '#2f5f8a', { x: { armor: 'vest', hairStyle: 'tail', hair: tone('#1a1010'), skin: tone('#b88a68'), head: 'hood', headTone: tone('#2f5f8a') } }),
    po_joao: look('knight', 'iron', '#6a5030', '#3a2a1a', { x: { armor: 'leather', hair: tone('#5a4a3a'), beard: tone('#6a5a4a'), skin: tone('#d8a880'), head: 'none' } }),
    po_rui: look('archer', 'scout', '#3a5a7a', '#e8dcc0', { x: { armor: 'vest', hair: tone('#2a1a10'), skin: tone('#a87a58'), head: 'cap', headTone: tone('#a8402a') } }),
    po_dora: look('mage', 'adept~f', '#7a5a3a', '#e8dcc0', { x: { armor: 'robe', hairStyle: 'braid', hair: tone('#5a4030'), skin: tone('#d8a880'), head: 'hood', headTone: tone('#7a5a3a') } }) });
  if (typeof NPC_CLS !== 'undefined') for (const d of PO_NPCS) NPC_CLS[d.kind] = /bruno|joao/.test(d.kind) ? 'knight' : /tomas|iara|rui/.test(d.kind) ? 'archer' : 'mage';
  if (typeof FEM_KINDS !== 'undefined') for (const k of ['po_helena', 'po_iara', 'po_dora']) FEM_KINDS.add(k); }
if (typeof NPC_DIALOG !== 'undefined') {
  const buy = k => [(LOOT[k] ? LOOT[k].icon + ' ' + LOOT[k].name + ' — ' + LOOT[k].price + ' ouro' : k), { a: 'pobuy', item: k }], talk = ['Conversar', { a: 'potalk' }], quest = id => ['📜 Pedido: ' + PO_Q[id].txt, { a: 'poquest' }];
  Object.assign(NPC_DIALOG, {
    po_bruno: { greet: 'Bem-vindo à Âncora! Senta, que o mar lá fora espera.', opts: [buy('caldeirada'), buy('grog'), talk] },
    po_tomas: { greet: 'Capitania do Porto. Diga o que traz e de onde vem.', opts: [talk] },
    po_helena: { greet: 'Alfândega da Coroa. Tem carga a declarar?', opts: [quest('po_helena'), talk] },
    po_iara: { greet: 'Olha o peixe fresquinho! Sardinha assada na hora!', opts: [buy('sardinha'), buy('bacalhau'), quest('po_iara'), talk] },
    po_joao: { greet: 'Cuidado com as farpas. Este casco ainda vai ver muito mar.', opts: [quest('po_joao'), talk] },
    po_rui: { greet: 'Bom dia! Voltei agora do mar.', opts: [talk] },
    po_dora: { greet: 'Pode passar, só cuidado para não pisar na rede.', opts: [talk] } }); }
