/* Foto do herói carregando a carga dos bicos (balde, caixa, saco, pacote), com a placa de vídeo.
   Uso: node tools/foto-carga.js   -> tools/.saida/carga-water.png, carga-crates.png, carga-sacks.png, carga-delivery.png   TIPOS=crates só a caixa */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9964;
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 900 }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=CARGA' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(10000);
  await p.evaluate(() => { try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d, 1, true); } catch (e) { } });
  for (const t of (process.env.TIPOS || 'water,crates,sacks,delivery').split(',')) {
    await p.evaluate(t => { const me = S.players[G.myId], x = CENTER + 2.5, y = CENTER + 18.5; me.job = { type: t, steps: [], i: 0 }; me.pkg = true; Object.assign(me, { x, y, z: 0, fl: 0, fb: -1, dir: 2 }); Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); G.path = null; SCALE = 4.5; G.zoomUser = true; document.querySelectorAll('.toast,#toast').forEach(e => e.remove()); }, t);
    await W(3500); await p.screenshot({ path: path.join(OUT, 'carga-' + t + '.png'), clip: { x: 350, y: 200, width: 500, height: 500 } });
  }
  await p.evaluate(() => { const me = S.players[G.myId]; me.job = null; me.pkg = false; });
  console.log('erros:', JSON.stringify(errs) === '{}' ? 'nenhum' : JSON.stringify(errs));
  await b.close(); ed.kill(); })();
