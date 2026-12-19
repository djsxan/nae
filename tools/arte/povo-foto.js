/* fotografa um povo: conjuntos de frente e de costas, armas e escudos na mão, a veste ritual com o foco. Uso: node povo-foto.js saida.png [conjuntos] */
const puppeteer = require('C:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), PORT = 9981;
const SETS = {
  rm1: { cls: 'knight', p: { cabeca: 'pc_rm_lobo', tronco: 'pc_rm_tunica', pernas: 'pc_rm_faixas', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' } },
  rm2: { cls: 'knight', p: { cabeca: 'pc_rm_montefortino', tronco: 'pc_rm_hamata', pernas: 'pc_rm_saiote', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' } },
  rm3: { cls: 'knight', p: { cabeca: 'pc_rm_galico', tronco: 'pc_rm_segmentata', pernas: 'pc_rm_cingulo', pes: 'pc_rm_grevas', maos: 'pc_rm_manica' } },
  rm3t: { cls: 'knight', p: { cabeca: 'pc_rm_galico_t', tronco: 'pc_rm_segmentata_t', pernas: 'pc_rm_cingulo_t', pes: 'pc_rm_grevas_t', maos: 'pc_rm_manica_t' } },
  ritual: { cls: 'mage', p: { cabeca: 'pc_rm_veu', tronco: 'pc_rm_toga', pes: 'pc_rm_caligas' }, foco: 3 },
  'arma-gladio': { cls: 'knight', p: { cabeca: 'pc_rm_galico', tronco: 'pc_rm_segmentata', pernas: 'pc_rm_cingulo', pes: 'pc_rm_grevas', maos: 'pc_rm_manica' }, w: 'gladio', sh: 'scutumR', f: 1 },
  'arma-spatha': { cls: 'knight', p: { cabeca: 'pc_rm_montefortino', tronco: 'pc_rm_hamata', pernas: 'pc_rm_saiote', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' }, w: 'spatha', sh: 'oval', f: 1 },
  'arma-pilo': { cls: 'knight', p: { cabeca: 'pc_rm_lobo', tronco: 'pc_rm_tunica', pernas: 'pc_rm_faixas', pes: 'pc_rm_caligas', maos: 'pc_bracadeiras' }, w: 'pilo', sh: 'parma', f: 1 },
  'foco-lituo': { cls: 'mage', p: { cabeca: 'pc_rm_veu', tronco: 'pc_rm_toga', pes: 'pc_rm_caligas' }, foco: 1, f: 1 },
  'foco-tabua': { cls: 'mage', p: { cabeca: 'pc_rm_veu', tronco: 'pc_rm_toga', pes: 'pc_rm_caligas' }, foco: 2, f: 1 },
  gr1: { cls: 'knight', p: { cabeca: 'pc_gr_pilos', tronco: 'pc_gr_exomide', pernas: 'pc_gr_perneiras', pes: 'pc_gr_botas', maos: 'pc_bracadeiras' } },
  gr2: { cls: 'knight', p: { cabeca: 'pc_gr_pilosb', tronco: 'pc_gr_linotorax', pernas: 'pc_gr_pteruges', pes: 'pc_gr_cnemides', maos: 'pc_bracadeiras' } },
  gr3: { cls: 'knight', p: { cabeca: 'pc_gr_corintio', tronco: 'pc_gr_couraca', pernas: 'pc_gr_pterugesc', pes: 'pc_gr_cnemidesa', maos: 'pc_bracad_bronze' } },
  gr3t: { cls: 'knight', p: { cabeca: 'pc_gr_corintio_t', tronco: 'pc_gr_couraca_t', pernas: 'pc_gr_pterugesc_t', pes: 'pc_gr_cnemidesa_t', maos: 'pc_bracad_bronze_t' } },
  'gr-ritual': { cls: 'mage', p: { cabeca: 'pc_gr_louro', tronco: 'pc_gr_himacio', pes: 'pc_gr_botas' }, foco: 6 },
  'gr-dory': { cls: 'knight', p: { cabeca: 'pc_gr_corintio', tronco: 'pc_gr_couraca', pernas: 'pc_gr_pterugesc', pes: 'pc_gr_cnemidesa', maos: 'pc_bracad_bronze' }, w: 'dory', sh: 'aspis', f: 1 },
  'gr-xiphos': { cls: 'knight', p: { cabeca: 'pc_gr_pilosb', tronco: 'pc_gr_linotorax', pernas: 'pc_gr_pteruges', pes: 'pc_gr_cnemides', maos: 'pc_bracadeiras' }, w: 'xiphos', sh: 'aspis', f: 1 },
  'gr-kopis': { cls: 'knight', p: { cabeca: 'pc_gr_corintio', tronco: 'pc_gr_couraca', pernas: 'pc_gr_pterugesc', pes: 'pc_gr_cnemidesa', maos: 'pc_bracad_bronze' }, w: 'kopis', sh: 'pelta', f: 1 },
  'gr-dardo': { cls: 'knight', p: { cabeca: 'pc_gr_pilos', tronco: 'pc_gr_exomide', pernas: 'pc_gr_perneiras', pes: 'pc_gr_botas', maos: 'pc_bracadeiras' }, w: 'dardo', sh: 'pelta', f: 1 },
  'gr-louro': { cls: 'mage', p: { cabeca: 'pc_gr_louro', tronco: 'pc_gr_himacio', pes: 'pc_gr_botas' }, foco: 4, f: 1 },
  'gr-caduceu': { cls: 'mage', p: { cabeca: 'pc_gr_louro', tronco: 'pc_gr_himacio', pes: 'pc_gr_botas' }, foco: 5, f: 1 },
  eg1: { cls: 'knight', p: { cabeca: 'pc_eg_toucado', tronco: 'pc_eg_tunica', pernas: 'pc_eg_chendite', pes: 'pc_eg_papiro', maos: 'pc_bracadeiras' } },
  eg2: { cls: 'knight', p: { cabeca: 'pc_eg_gorro', tronco: 'pc_eg_corselete', pernas: 'pc_eg_chenditec', pes: 'pc_eg_sandalias', maos: 'pc_bracadeiras' } },
  eg3: { cls: 'knight', p: { cabeca: 'pc_eg_elmo', tronco: 'pc_eg_cota', pernas: 'pc_eg_saiote', pes: 'pc_eg_reforcadas', maos: 'pc_bracad_bronze' } },
  eg3t: { cls: 'knight', p: { cabeca: 'pc_eg_elmo_t', tronco: 'pc_eg_cota_t', pernas: 'pc_eg_saiote_t', pes: 'pc_eg_reforcadas_t', maos: 'pc_bracad_bronze_t' } },
  'eg-ritual': { cls: 'mage', p: { cabeca: 'pc_eg_trancah', tronco: 'pc_eg_leopardo', pes: 'pc_eg_papiro' }, foco: 9 },
  'eg-khopesh': { cls: 'knight', p: { cabeca: 'pc_eg_elmo', tronco: 'pc_eg_cota', pernas: 'pc_eg_saiote', pes: 'pc_eg_reforcadas', maos: 'pc_bracad_bronze' }, w: 'khopesh', sh: 'boi', f: 1 },
  'eg-lanca': { cls: 'knight', p: { cabeca: 'pc_eg_toucado', tronco: 'pc_eg_tunica', pernas: 'pc_eg_chendite', pes: 'pc_eg_papiro', maos: 'pc_bracadeiras' }, w: 'lancabr', sh: 'boi', f: 1, cima: 0.5 },
  'eg-machado': { cls: 'knight', p: { cabeca: 'pc_eg_gorro', tronco: 'pc_eg_corselete', pernas: 'pc_eg_chenditec', pes: 'pc_eg_sandalias', maos: 'pc_bracadeiras' }, w: 'machadobr', sh: 'boi', f: 1 },
  'eg-marfim': { cls: 'mage', p: { cabeca: 'pc_eg_trancah', tronco: 'pc_eg_leopardo', pes: 'pc_eg_papiro' }, foco: 7, f: 1 },
  'eg-uas': { cls: 'mage', p: { cabeca: 'pc_eg_trancah', tronco: 'pc_eg_leopardo', pes: 'pc_eg_papiro' }, foco: 8, f: 1 },
  'ce1': {"cls":"knight","p":{"tronco":"pc_ce_tunica","pernas":"pc_ce_bracas","pes":"pc_ce_sapatos","maos":"pc_bracadeiras"}},
  'ce2': {"cls":"knight","p":{"cabeca":"pc_ce_coolus","tronco":"pc_ce_malha","pernas":"pc_ce_bracas","pes":"pc_ce_sapatos","maos":"pc_bracadeiras"}},
  'ce3': {"cls":"knight","p":{"cabeca":"pc_ce_corvo","tronco":"pc_ce_torque","pernas":"pc_ce_bracasx","pes":"pc_ce_botas","maos":"pc_bracad_bronze"}},
  'ce3t': {"cls":"knight","p":{"cabeca":"pc_ce_corvo_t","tronco":"pc_ce_torque_t","pernas":"pc_ce_bracasx_t","pes":"pc_ce_botas_t","maos":"pc_bracad_bronze_t"}},
  'ce-ritual': {"cls":"mage","p":{"cabeca":"pc_ce_capuz","tronco":"pc_ce_manto","pes":"pc_ce_sapatos"},"foco":12},
  'ce-longa': {"cls":"knight","p":{"cabeca":"pc_ce_corvo","tronco":"pc_ce_torque","pernas":"pc_ce_bracasx","pes":"pc_ce_botas","maos":"pc_bracad_bronze"},"w":"longacelta","sh":"celta","f":1},
  'ce-lanca': {"cls":"knight","p":{"cabeca":"pc_ce_coolus","tronco":"pc_ce_malha","pernas":"pc_ce_bracas","pes":"pc_ce_sapatos","maos":"pc_bracadeiras"},"w":"lancalarga","sh":"celta","f":1,"cima":0.5},
  'ce-funda': {"cls":"knight","p":{"tronco":"pc_ce_tunica","pernas":"pc_ce_bracas","pes":"pc_ce_sapatos","maos":"pc_bracadeiras"},"w":"funda","sh":"celta","f":1},
  'ce-teixo': {"cls":"mage","p":{"cabeca":"pc_ce_capuz","tronco":"pc_ce_manto","pes":"pc_ce_sapatos"},"foco":10,"f":1},
  'ce-foice': {"cls":"mage","p":{"cabeca":"pc_ce_capuz","tronco":"pc_ce_manto","pes":"pc_ce_sapatos"},"foco":11,"f":1},
  'nd1': {"cls":"knight","p":{"cabeca":"pc_gorro","tronco":"pc_nd_tunica","pernas":"pc_nd_calcas","pes":"pc_botas","maos":"pc_luvas_couro"}},
  'nd2': {"cls":"knight","p":{"cabeca":"pc_nd_conico","tronco":"pc_nd_brynja","pernas":"pc_nd_calcasc","pes":"pc_botas","maos":"pc_bracadeiras"}},
  'nd3': {"cls":"knight","p":{"cabeca":"pc_nd_gjermundbu","tronco":"pc_nd_brynjal","pernas":"pc_nd_calcasr","pes":"pc_nd_botasr","maos":"pc_bracad_ferro"}},
  'nd3t': {"cls":"knight","p":{"cabeca":"pc_nd_gjermundbu_t","tronco":"pc_nd_brynjal_t","pernas":"pc_nd_calcasr_t","pes":"pc_nd_botasr_t","maos":"pc_bracad_ferro_t"}},
  'nd-ritual': {"cls":"mage","p":{"cabeca":"pc_nd_capuz","tronco":"pc_nd_manto","pes":"pc_botas"},"foco":15},
  'nd-espada': {"cls":"knight","p":{"cabeca":"pc_nd_gjermundbu","tronco":"pc_nd_brynjal","pernas":"pc_nd_calcasr","pes":"pc_nd_botasr","maos":"pc_bracad_ferro"},"w":"espadaviking","sh":"tilia","f":1},
  'nd-barbudo': {"cls":"knight","p":{"cabeca":"pc_nd_conico","tronco":"pc_nd_brynja","pernas":"pc_nd_calcasc","pes":"pc_botas","maos":"pc_bracadeiras"},"w":"barbudo","sh":"tilia","f":1},
  'nd-lanca': {"cls":"knight","p":{"cabeca":"pc_nd_gjermundbu","tronco":"pc_nd_brynjal","pernas":"pc_nd_calcasr","pes":"pc_nd_botasr","maos":"pc_bracad_ferro"},"w":"lancaviking","sh":"tilia","f":1,"cima":0.5},
  'nd-hasta': {"cls":"knight","p":{"cabeca":"pc_gorro","tronco":"pc_nd_tunica","pernas":"pc_nd_calcas","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"hasta","sh":"tilia","f":1},
  'nd-dinam': {"cls":"knight","p":{"cabeca":"pc_nd_gjermundbu","tronco":"pc_nd_brynjal","pernas":"pc_nd_calcasr","pes":"pc_nd_botasr","maos":"pc_bracad_ferro"},"w":"dinamarques","f":1},
  'nd-arco': {"cls":"archer","p":{"cabeca":"pc_gorro","tronco":"pc_nd_tunica","pernas":"pc_nd_calcas","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"teixo","f":1},
  'nd-runas': {"cls":"mage","p":{"cabeca":"pc_nd_capuz","tronco":"pc_nd_manto","pes":"pc_botas"},"foco":13,"f":1},
  'nd-bastaor': {"cls":"mage","p":{"cabeca":"pc_nd_capuz","tronco":"pc_nd_manto","pes":"pc_botas"},"foco":14,"f":1},
  'est-valcarne': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_casa_valcarne","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"est":"valcarne","alto":2.75},
  'est-draemor': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_casa_draemor","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"est":"draemor","alto":2.75},
  'est-moranthe': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_casa_moranthe","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"est":"moranthe","alto":2.75},
  'est-thornvale': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_casa_thornvale","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"est":"thornvale","alto":2.75},
  'est-solmire': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_casa_solmire","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"est":"solmire","alto":2.75},
  'q-espada0': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"sword","wq":0,"f":1},
  'q-espada1': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"sword","wq":1,"f":1},
  'q-espada2': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"sword","wq":2,"f":1},
  'q-espada3': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"sword","wq":3,"f":1},
  'q-gladio0': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"gladio","wq":0,"f":1},
  'q-gladio1': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"gladio","wq":1,"f":1},
  'q-gladio2': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"gladio","wq":2,"f":1},
  'q-gladio3': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"gladio","wq":3,"f":1},
  'q-machado0': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"axe","wq":0,"f":1},
  'q-machado1': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"axe","wq":1,"f":1},
  'q-machado2': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"axe","wq":2,"f":1},
  'q-machado3': {"cls":"knight","p":{"cabeca":"pc_elmo_nasal","tronco":"pc_cota","pernas":"pc_coxotes","pes":"pc_botas","maos":"pc_luvas_couro"},"w":"axe","wq":3,"f":1} };
(async () => { const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-pec' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' }); let b;
  try { await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); const E = [];
    p.on('pageerror', e => E.push(e.message.slice(0, 200))); p.on('console', m => { if (/peca3d|gancho/.test(m.text())) E.push(m.text().slice(0, 260)); });
    await p.goto('file:///C:/Users/disss/eldmar-online/index.html?mundo=PEC' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(5000);
    await p.evaluate(() => { const w = console.warn; console.warn = (...a) => w(a.map(e => e && e.stack ? e.stack.slice(0, 240) : e).join(' ')); document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => 0)) break; await W(1000); } await W(3000);
    const quer = process.argv[3] ? process.argv[3].split(',') : Object.keys(SETS), S2 = Object.fromEntries(quer.map(k => [k, SETS[k]]));
    const r = await p.evaluate(SETS => { const out = {}; G.paused = true; const RR = R3.renderer, o0 = [RR.getSize(new THREE.Vector2()), RR.getPixelRatio(), RR.shadowMap.enabled];
      RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.PCFSoftShadowMap; const luz = (sc, c, i, x, y, z, s) => { const l = new THREE.DirectionalLight(new THREE.Color(c), i); l.position.set(x, y, z); if (s) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -1.5, right: 1.5, top: 2.4, bottom: -0.4, near: 0.1, far: 20 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.01; } sc.add(l); sc.add(l.target); l.target.position.set(0, 1, 0); };
      for (const k in SETS) { const X = SETS[k], code = pcaCode(X.p), L = heroLook(X.cls, (X.cls === 'mage' ? 'robe' : X.cls === 'archer' ? 'scout' : 'iron') + '~p' + code + (X.foco ? '~fc' + X.foco : ''), '#8b2e2e'); L.weapon = X.w || (X.cls === 'mage' ? L.weapon : null); L.shield = X.sh || null; L.cape = false; if (X.est) L.estand = X.est; if (X.wq) L.wq = X.wq; const R = buildHumanoid(L), Q = buildPose('knight', { walk: -1, dir: 0 }); Q.aA = [0.1, 0.22, 0.3]; Q.aB = [0.1, 0.22, 0.3]; applyPose(R, Q, { walk: -1, dir: 0 }, 0);
        R.root.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); const sc = new THREE.Scene(); sc.environment = R3.scene.environment; sc.add(R.root); sc.add(new THREE.AmbientLight(0xffffff, 0.06)); luz(sc, '#ffe2b8', 1.35, -2.6, 3.6, 3.2, 1); luz(sc, '#86aaff', 1.5, 3.2, 2.6, -2.6); luz(sc, '#ffb060', 1.2, -3, 1.4, -2.2);
        if (X.cima && R.weapon) { R.weapon.obj.rotation.x = 0; R.weapon.obj.position.y -= X.cima; } R.root.updateMatrixWorld(true); const aO = R.weapon && R.weapon.obj, aP = aO && aO.parent; if (aP) aP.remove(aO); const bx = new THREE.Box3().setFromObject(R.root); if (aP) aP.add(aO); R.root.position.y -= bx.min.y; const H = X.alto || 2.05, cam = new THREE.PerspectiveCamera(22, 0.56, 0.1, 40); cam.position.set(0, H * 0.52, 5.6 * H / 2.05); cam.lookAt(0, H * 0.47, 0);
        for (const [v, ry] of (X.f ? [['f', 0.6]] : [['f', 0.38], ['c', Math.PI + 0.5]])) { R.root.rotation.y = ry; RR.setPixelRatio(1); RR.setSize(560, 1000, false); RR.setClearColor(0, 0); RR.render(sc, cam); const c = document.createElement('canvas'); c.width = 560; c.height = 1000; const x = c.getContext('2d'), g = x.createRadialGradient(280, 430, 40, 280, 480, 560); g.addColorStop(0, '#4a3a28'); g.addColorStop(0.5, '#1e1711'); g.addColorStop(1, '#0a0806'); x.fillStyle = g; x.fillRect(0, 0, 560, 1000); x.drawImage(RR.domElement, 0, 0); out[k + '-' + v] = c.toDataURL('image/jpeg', 0.92); } }
      RR.shadowMap.enabled = o0[2]; RR.setPixelRatio(o0[1]); RR.setSize(o0[0].x, o0[0].y, false); return out; }, S2);
    const q = await b.newPage(), n = Object.keys(r).length; await q.setViewport({ width: Math.min(6, n) * 400, height: 520 }); await q.setContent('<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;color:#ddd;font:14px sans-serif">' + Object.entries(r).map(([k, d]) => '<div style="width:400px;text-align:center"><img style="width:400px;display:block" src="' + d + '">' + k + '</div>').join('') + '</body>'); await W(600); await q.screenshot({ path: process.argv[2], fullPage: true });
    console.log('erros', JSON.stringify([...new Set(E)].slice(0, 8))); } catch (e) { console.log('FALHOU', e.message.slice(0, 500)); } finally { try { await b.close(); } catch (e) { } ed.kill(); } })();
