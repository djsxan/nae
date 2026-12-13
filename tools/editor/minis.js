/* Editor de interiores, passo 2: fotografa no jogo (placa de vídeo) as miniaturas dos móveis que ainda não estão em minis.json.
   Monta o interior de uma casa só com aquele móvel (troca interiorLayout por um instante), esconde chão e paredes,
   e fotografa de cima, um pouco inclinado, como as miniaturas de 26/11 (largura = w casas; ph = altura da foto em casas).
   Uso: node tools/editor/minis.js            (só os que faltam)      TIPOS="bed,table" refaz esses
        Saída: junta em tools/editor/minis.json e grava tools/.saida/minis-novas.png (folha para conferir). */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const D = __dirname, PORT = 9974, P = JSON.parse(fs.readFileSync(path.join(D, 'interiors.json'), 'utf8')), MI = JSON.parse(fs.readFileSync(path.join(D, 'minis.json'), 'utf8'));
const SKIP = new Set(['iwall', 'stairup', 'stairdown']);
const tipos = (process.env.TIPOS ? process.env.TIPOS.split(',') : Object.keys(P.types).concat(Object.keys(P.hdx || {}).map(k => 'x.' + k)).filter(t => !MI[t])).filter(t => !SKIP.has(t) && (P.types[t] || /^x\./.test(t)));   /* x.<nome> = móvel próprio da Herdade (f.hdx) */
for (const [k, q] of Object.entries(P.hdx || {})) P.types['x.' + k] = q;
if (!tipos.length) { console.log('nenhuma miniatura faltando'); process.exit(0); }
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-minis-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 });
  const p = await b.newPage(); await p.setViewport({ width: 1000, height: 800 }); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 150)));
  await p.goto('file:///' + path.resolve(D, '..', '..').split(path.sep).join('/') + '/index.html?mundo=MINI' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); } await W(4000);
  const res = await p.evaluate((tipos, TY) => {
    const PX = 84, PITCH = 62 * Math.PI / 180, out = {}, log = [];
    const B = BUILDINGS.find(b => b.kind === 'house' && bDims(b)[0] >= 9 && bDims(b)[1] >= 9 && floorsOf(b) >= 1) || BUILDINGS.find(b => bDims(b)[0] >= 9);
    const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setClearColor(0x000000, 0);
    const orig = interiorLayout;
    for (const t of tipos) { try {
      const w = TY[t].w || 1, h = TY[t].h || 1, I = 3, J = 3;
      globalThis.interiorLayout = (bb, fl) => bb === B && !fl ? { F: [{ t: TY[t].t || t, hdx: TY[t].t ? t.slice(2) : undefined, i: I, j: J, w, h, v: 0, block: true }], npc: null } : orig(bb, fl);
      let o; try { o = mInterior(B, 0); } finally { globalThis.interiorLayout = orig; }
      o.updateMatrixWorld(true); const box = new THREE.Box3(), all = new THREE.Box3(); let n = 0;
      o.traverse(m => { if (!m.isMesh && !m.isLine && !m.isPoints) return; box.setFromObject(m); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
        const ok = c.x > I - 0.6 && c.x < I + w + 0.6 && c.z > J - 0.6 && c.z < J + h + 0.6 && s.x < w + 1.4 && s.z < h + 1.4 && !(s.y < 0.09 && s.x > w + 0.5);
        m.visible = ok; if (ok && m.isMesh) { all.union(box); n++; } });
      if (!n) { log.push(t + ': nada achado'); continue; }
      const top = Math.max(0.3, all.max.y), x0 = Math.min(I, all.min.x), x1 = Math.max(I + w, all.max.x), z0 = Math.min(J, all.min.z), z1 = Math.max(J + h, all.max.z);
      const sc = new THREE.Scene(); sc.add(new THREE.AmbientLight(0xffffff, 1.4)); const dl = new THREE.DirectionalLight(0xfff2dc, 2.2); dl.position.set(-3, 8, 5); sc.add(dl); sc.add(o);
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, Wt = x1 - x0, Ht = (z1 - z0) * Math.sin(PITCH) + top * Math.cos(PITCH);
      const cam = new THREE.OrthographicCamera(-Wt / 2, Wt / 2, Ht / 2, -Ht / 2, 0.1, 100);
      const fwd = new THREE.Vector3(0, -Math.sin(PITCH), -Math.cos(PITCH)), aim = new THREE.Vector3(cx, top / 2, cz);
      cam.position.copy(aim).addScaledVector(fwd, -30); cam.lookAt(aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      /* recentraliza pelo que aparece: projeta os cantos e ajusta a moldura */
      const pts = []; for (const X of [x0, x1]) for (const Y of [0, top]) for (const Z of [z0, z1]) pts.push(new THREE.Vector3(X, Y, Z).applyMatrix4(cam.matrixWorldInverse));
      const mnx = Math.min(...pts.map(v => v.x)), mxx = Math.max(...pts.map(v => v.x)), mny = Math.min(...pts.map(v => v.y)), mxy = Math.max(...pts.map(v => v.y));
      cam.left = mnx; cam.right = mxx; cam.bottom = mny; cam.top = mxy; cam.updateProjectionMatrix();
      const pw = Math.round((mxx - mnx) * PX), phx = Math.round((mxy - mny) * PX / Math.sin(PITCH));
      ren.setSize(pw, Math.round((mxy - mny) * PX), false); ren.render(sc, cam); sc.remove(o);
      const c2 = document.createElement('canvas'); c2.width = pw; c2.height = phx; const g2 = c2.getContext('2d'); g2.drawImage(ren.domElement, 0, 0, pw, phx);
      out[t] = { d: c2.toDataURL('image/png'), w, h, ph: phx / pw * w }; log.push(t + ': ' + n + ' peças, ' + pw + 'x' + phx);
    } catch (e) { log.push(t + ': erro ' + e.message); globalThis.interiorLayout = orig; } }
    return { out, log, casa: B && B.name };
  }, tipos, P.types);
  console.log('casa usada: ' + res.casa); res.log.forEach(l => console.log('  ' + l));
  Object.assign(MI, res.out); fs.writeFileSync(path.join(D, 'minis.json'), JSON.stringify(MI));
  /* folha para conferir */
  const html = '<body style="background:#d8cfbf;margin:0;display:flex;flex-wrap:wrap;gap:16px;padding:16px;font:14px sans-serif">' + Object.entries(res.out).map(([t, m]) => '<div style="text-align:center"><img src="' + m.d + '" style="height:' + Math.round(m.ph * 60) + 'px;width:' + Math.round(m.w * 60) + 'px;background:#efe8da;border:1px solid #a89878"><br>' + t + '</div>').join('') + '</body>';
  const q = await b.newPage(); await q.setViewport({ width: 900, height: 500 }); await q.setContent(html); await W(500); fs.mkdirSync(path.join(D, '..', '.saida'), { recursive: true }); await q.screenshot({ path: path.join(D, '..', '.saida', 'minis-novas.png'), fullPage: true });
  console.log('erros: ' + (errs.length ? JSON.stringify(errs.slice(0, 3)) : 'nenhum')); await b.close(); ed.kill(); })();
