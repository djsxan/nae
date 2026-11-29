/* Memória: quais tipos de objeto crescem enquanto o anfitrião passeia (conta instâncias por protótipo via DevTools).
   Uso: node tools/memoria-tipos.js     (MIN=6) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const MIN = +(process.env.MIN || 6);
(async () => {
  const PORT = 9891, ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=TTIPO' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 400; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await p.evaluate(() => { const b0 = buildHumanoid; window.__bh = { n: 0, ms: 0 }; buildHumanoid = function (...a) { const t = performance.now(); try { return b0.apply(this, a); } finally { __bh.n++; __bh.ms += performance.now() - t; } }; window.__fps = []; setInterval(() => window.__fps.push(G.fps || 0), 1000); });
  await W(15000);
  const cdp = await p.target().createCDPSession();
  const TIPOS = ['THREE.Object3D', 'THREE.Mesh', 'THREE.BufferGeometry', 'THREE.Material', 'THREE.Texture', 'HTMLCanvasElement', 'CanvasRenderingContext2D', 'ImageData', 'Float32Array', 'Uint16Array', 'Map', 'Array'];
  const conta = async () => { await cdp.send('HeapProfiler.collectGarbage'); const out = {};
    for (const t of TIPOS) { const { result } = await cdp.send('Runtime.evaluate', { expression: t + '.prototype' }); if (!result.objectId) continue; const q = await cdp.send('Runtime.queryObjects', { prototypeObjectId: result.objectId });
      const n = await cdp.send('Runtime.callFunctionOn', { objectId: q.objects.objectId, functionDeclaration: 'function () { return this.length; }', returnByValue: true }); out[t.replace('THREE.', '')] = n.result.value; await cdp.send('Runtime.releaseObject', { objectId: q.objects.objectId }); }
    const big = await p.evaluate(() => { let px = 0, n = 0; for (const c of document.querySelectorAll('canvas')) { px += c.width * c.height; n++; } const F = window.__fps.splice(0), fa = F.length ? Math.round(F.reduce((a, b) => a + b, 0) / F.length) : 0, fm = F.length ? Math.round(Math.min(...F)) : 0; return Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB · FPS ' + fa + ' (mín ' + fm + ') · esqueletos montados ' + __bh.n + ' (' + (__bh.n ? (__bh.ms / __bh.n).toFixed(1) : 0) + ' ms cada) · rigs ' + _rigs.size; });
    const soma = async (proto, fn) => { const { result } = await cdp.send('Runtime.evaluate', { expression: proto }); const q = await cdp.send('Runtime.queryObjects', { prototypeObjectId: result.objectId }); const n = await cdp.send('Runtime.callFunctionOn', { objectId: q.objects.objectId, functionDeclaration: fn, returnByValue: true }); await cdp.send('Runtime.releaseObject', { objectId: q.objects.objectId }); return n.result.value; };
    const cvMB = await soma('HTMLCanvasElement.prototype', 'function () { let s = 0; for (const c of this) s += c.width * c.height * 4; return Math.round(s / 1048576); }');
    const abMB = await soma('ArrayBuffer.prototype', 'function () { let s = 0; for (const b of this) s += b.byteLength; return Math.round(s / 1048576) + \' MB em \' + this.length; }');
    const geoMB = await soma('THREE.BufferGeometry.prototype', 'function () { let s = 0; for (const g of this) { for (const k in g.attributes) s += (g.attributes[k].array || {}).byteLength || 0; if (g.index) s += g.index.array.byteLength; } return Math.round(s / 1048576); }');
    return big + ' · canvas ' + cvMB + ' MB de pixels · ArrayBuffer ' + abMB + ' · geometrias ' + geoMB + ' MB · ' + Object.entries(out).map(([k, v]) => k + ' ' + v).join(' · '); };
  const pts = await p.evaluate(() => BUILDINGS.map((b, i) => { try { return doorOutPt(i); } catch (e) { return null; } }).filter(Boolean));
  console.log('0 min: ' + await conta());
  const per = Math.max(1, Math.floor(pts.length / MIN));
  for (let k = 0; k < MIN; k++) { for (let q = 0; q < per; q++) { const [x, y] = pts[(k * per + q) % pts.length]; await p.evaluate((x, y) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, fl: 0, fb: -1 }); }, x, y); await W(60000 / per); }
    console.log((k + 1) + ' min: ' + await conta()); }
  await b.close(); ed.kill(); })();
