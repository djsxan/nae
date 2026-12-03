/* Renderiza o cavalo articulado: quadros das andaduras (e quedas) em PNG. Uso: OUT=... ANIMS=passo,trote node cav-foto.js */
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.env.OUT; fs.mkdirSync(OUT, { recursive: true }); const PORT = 9976, ROOT = 'c:/Users/disss/eldmar-online';
const ANIMS = (process.env.ANIMS || 'parado,passo,trote,galope,disparada').split(','), FR = +(process.env.FR || 12), DIRS = (process.env.DIRS || 'lado').split(',');
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
  const p = await b.newPage(); await p.setViewport({ width: 900, height: 700 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('file:///' + ROOT + '/index.html?mundo=CAV' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(7000);
  await p.addScriptTag({ content: fs.readFileSync(ROOT + '/js/cavalo3d.js', 'utf8') }); await W(300);
  const res = await p.evaluate(async (ANIMS, FR, DIRS, PELS) => {
    const PX = 125, Wd = 3.4, Ht = 2.7, w = Math.round(Wd * PX), h = Math.round(Ht * PX);
    const rd = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); rd.setSize(w, h, false); rd.setClearColor(0x000000, 0); rd.outputEncoding = THREE.sRGBEncoding; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.15; rd.shadowMap.enabled = true;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xcfd8ff, 0x3a2e22, 0.55)); const key = new THREE.DirectionalLight(0xffd6a0, 2.3); key.position.set(-6, 5, 4); key.castShadow = true; sc.add(key); const fill = new THREE.DirectionalLight(0x8aa8ff, 0.55); fill.position.set(5, 2, 3); sc.add(fill); const rim = new THREE.DirectionalLight(0xffe6c0, 1.2); rim.position.set(2, 4, -6); sc.add(rim);
    if (R3 && R3.scene && R3.scene.environment) sc.environment = R3.scene.environment;
    const cam = new THREE.OrthographicCamera(-Wd / 2, Wd / 2, Ht * 0.8, -Ht * 0.2, -20, 20); const el = Math.PI / 6; cam.position.set(0, Math.sin(el) * 10, Math.cos(el) * 10); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.25 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; sc.add(chao);
    const H = buildHorse('baio'); sc.add(H.root);
    let hero = null; try { const L = heroLook('knight', '', '#7a2a2a'); hero = buildHumanoid(L); applyPose(hero, buildPose('knight', { dir: 0, walk: -1 }), { dir: 0, walk: -1 }, 0); sc.add(hero.root); } catch (e) { }
    const yaw = { lado: Math.PI / 2, tres: Math.PI / 4, frente: 0.35, costas: Math.PI - 0.4 };
    const out = {};
    for (const dirN of DIRS) for (const an of ANIMS) { const L = []; const A = CAV.andaduras[an]; const dur = A && A.hz ? 1 / A.hz : 1.2, n = an === 'parado' ? 8 : FR;
      const queda = /^queda/.test(an), emp = an === 'empinar', nn = queda || emp ? Math.round(FR * 2.2) : n;
      for (let k = 0; k < nn; k++) { const t = an === 'parado' ? k * 0.4 : queda || emp ? 2.0 * k / (nn - 1) : dur * k / n; H.root.rotation.set(0, 0, 0); H.root.position.set(0, 0, 0); if (queda) { cavPose(H, 'galope', 0.3); cavQueda(H, t, { perna: { queda_fe: 0, queda_fd: 1, queda_te: 2, queda_td: 3 }[an] || 0, vel: 5.4 }); } else if (emp) cavEmpina(H, t); else cavPose(H, an, t); const g = H.root; const yy = yaw[dirN] || 0; const piv = new THREE.Group(); if (!H._piv) { sc.remove(g); H._piv = piv; piv.add(g); sc.add(piv); } H._piv.rotation.y = yy; if (hero) { hero.root.position.set(-0.9, 0, 0.5); hero.root.rotation.y = yy; hero.root.visible = an === 'parado'; }
        rd.render(sc, cam); L.push(rd.domElement.toDataURL('image/png')); }
      out[dirN + '-' + an] = L; }
    if (PELS) { for (const pel of Object.keys(CAV.pelagens)) { sc.remove(H._piv); const H2 = buildHorse(pel); const pv = new THREE.Group(); pv.add(H2.root); sc.add(pv); pv.rotation.y = Math.PI / 4; cavPose(H2, 'parado', 0.5); if (hero) hero.root.visible = false; rd.render(sc, cam); out['pel-' + pel] = [rd.domElement.toDataURL('image/png')]; sc.remove(pv); } }
    return out; }, ANIMS, FR, DIRS, !!process.env.PELS);
  for (const [k, L] of Object.entries(res)) L.forEach((d, i) => fs.writeFileSync(path.join(OUT, k + '-' + String(i).padStart(2, '0') + '.png'), Buffer.from(d.split(',')[1], 'base64')));
  console.log('quadros:', Object.entries(res).map(([k, L]) => k + ' ' + L.length).join(', '), '· erros:', errs.length ? errs.join(' | ') : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); } })();
