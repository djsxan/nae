/* Editor de interiores, passo 3: fotografa cada andar de cada prédio no jogo (meio-dia, placa de vídeo) para a aba
   "Vista do jogo" do editor. Saída: tools/.saida/vistas/<bi>_<fl>.jpg (publicadas junto com a página do editor).
   Uso: node tools/editor/vistas.js        SO="3,51" limita a esses prédios */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const D = __dirname, OUT = path.join(D, '..', '.saida', 'vistas'), PORT = 9985; fs.mkdirSync(OUT, { recursive: true });
const P = JSON.parse(fs.readFileSync(path.join(D, 'interiors.json'), 'utf8')), SO = process.env.SO ? new Set(process.env.SO.split(',').map(Number)) : null;
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-vis-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(3500); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 860 }); const errs = {}; p.on('pageerror', e => { const k = e.message.slice(0, 100); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(D, '..', '..').split(path.sep).join('/') + '/index.html?mundo=VIS' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(5000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(6000); await p.evaluate(() => { try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d, 1, true); } catch (e) { } S.players[G.myId].dev = true; G.me.dev = true; document.querySelectorAll('#trilha,.toast,#toast,#hud,#chat,#chatlog,#log').forEach(e => e.style.visibility = 'hidden'); });
  let n = 0;
  for (const B of P.b) { if (SO && !SO.has(B.bi)) continue;
    for (const fl of Object.keys(B.fls).map(Number).sort((a, c) => a - c)) {
      await p.evaluate((bi, fl) => { const b = BUILDINGS[bi], x = b.x + b.w / 2, y = b.y + b.h / 2, me = S.players[G.myId], fb = fl ? bi : -1; Object.assign(me, { x, y, z: 0, fl, fb }); Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl, fb }); G.path = null;
        const m = Math.max(b.w, b.h); SCALE = Math.max(1.1, Math.min(4, 14 / m)); G.zoomUser = true; document.querySelectorAll('.toast,#toast').forEach(e => e.style.display = 'none'); }, B.bi, fl);
      await W(2600); await p.screenshot({ path: path.join(OUT, B.bi + '_' + fl + '.jpg'), type: 'jpeg', quality: 72 }); n++;
    } }
  console.log(n + ' fotos em ' + OUT + ' · erros: ' + (Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum'));
  await b.close(); ed.kill(); })();
