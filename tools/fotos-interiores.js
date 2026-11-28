/* Fotos de todos os interiores dos prédios que mudaram nos replanejamentos (CITY_RELAYOUT), um andar por foto,
   de dia, com a placa de vídeo; no fim monta folhas de contato (4 fotos por folha) para revisar de uma vez.
   Uso: node tools/fotos-interiores.js            -> tools/.saida/fotos/  (folha-1.png, folha-2.png, ...)
        SO="37,38" node tools/fotos-interiores.js  -> só esses prédios */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = path.join(__dirname, '.saida', 'fotos'); fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
const PORT = 9961;
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 1000 }); const errs = {};
  p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
  await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=FOTOS' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
  await W(15000);
  const so = process.env.SO ? process.env.SO.split(',').map(Number) : null;
  const lista = await p.evaluate(so => { const ids = [...new Set(CITY_RELAYOUT.map(r => r[0]))].filter(bi => BUILDINGS[bi] && BUILDINGS[bi].kind !== 'lot' && BUILDINGS[bi].deco !== 'seat' && (!so || so.includes(bi)));
    return ids.flatMap(bi => { const B = BUILDINGS[bi], n = typeof floorsOf === 'function' ? floorsOf(B) : 1; return Array.from({ length: n }, (_, fl) => ({ bi, fl, nome: B.name || B.kind, kind: B.kind + (B.deco ? '/' + B.deco : '') })); }); }, so);
  console.log(lista.length + ' andares');
  const fotos = [];
  for (const it of lista) {
    await p.evaluate(it => { const B = BUILDINGS[it.bi], [A, D] = bDims(B), [x, y] = bLocal(B, A / 2, D / 2), me = S.players[G.myId], fb = it.fl ? it.bi : -1;
      SCALE = Math.max(0.9, Math.min(3.4, 27 / Math.max(A, D))); G.zoomUser = true;   /* afasta a câmera até o andar inteiro caber */
      if (typeof simSet === 'function') try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d, 1, true); } catch (e) { }   /* meio-dia (a fase 0 do dia é o meio-dia), relógio parado */
      Object.assign(me, { x, y, z: 0, fl: it.fl, fb, sit: null, sleep: null }); G.path = null; G.pathGoal = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: it.fl, fb, sit: null, sleep: null }); }, it);
    await W(3500);
    const f = path.join(OUT, 'b' + it.bi + '-a' + it.fl + '.png'); await p.screenshot({ path: f }); fotos.push({ f, t: it.bi + ' ' + it.nome + ' [' + it.kind + '] andar ' + it.fl });
  }
  /* folhas de contato: 6 por folha, 3x2 */
  for (let k = 0; k * 4 < fotos.length; k++) { const L = fotos.slice(k * 4, k * 4 + 4);
    const html = '<body style="margin:0;background:#111;font:14px sans-serif;color:#eee;display:grid;grid-template-columns:repeat(2,960px);gap:4px">' + L.map(o => '<div><div style="padding:3px 6px">' + o.t + '</div><img style="width:960px;display:block" src="data:image/png;base64,' + fs.readFileSync(o.f).toString('base64') + '"></div>').join('') + '</body>';
    const q = await b.newPage(); await q.setViewport({ width: 1928, height: 900 }); await q.setContent(html); await W(500); await q.screenshot({ path: path.join(OUT, 'folha-' + (k + 1) + '.png'), fullPage: true }); await q.close(); }
  console.log('folhas: ' + Math.ceil(fotos.length / 4) + ' em ' + OUT);
  console.log('erros:', JSON.stringify(errs) === '{}' ? 'nenhum' : JSON.stringify(errs));
  await b.close(); ed.kill(); })();
