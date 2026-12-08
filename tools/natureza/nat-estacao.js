// Fotos das estações (etapa 6). Uso: node tools/natureza/nat-estacao.js PASTA   (OFF=1 tira o jeito antigo, sufixo -antes)
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], PORT = 9980, ROOT = process.env.ROOT || 'c:/Users/disss/eldmar-online', FF = 'C:/Users/disss/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe';

const SUF = process.env.OFF ? '-antes' : '', EST = [['primavera', 'spring', 0], ['verao', 'summer', 1], ['outono', 'autumn', 2], ['inverno', 'winter', 3]];
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); const errs = {};
    p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 160); errs[k] = (errs[k] || 0) + 1; }); p.on('console', m => { if (m.type() === 'error' && !/PeerJS/.test(m.text())) { const k = 'CE ' + m.text().slice(0, 200); errs[k] = (errs[k] || 0) + 1; } });
    await p.goto('file:///' + ROOT + '/index.html?mundo=VT' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
    await W(5000);
    await p.evaluate(() => { SET.quality = 'high'; G.qLevel = 4; resize(); SET.adv = Object.assign({}, SET.adv, { vento: 1, parts: 2, nevoa: 1, cor: 2, raios: 1 }); G.devTime = null; window.ventoForce = { s: 0.3, a: 0.2 }; const me = S.players[G.myId]; if (me.feats && me.feats.trav) { me.feats.trav.off = 1; me._tvK = null; tvSend(me); } });
    const SPOTS = await p.evaluate(() => { const TALL = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.PALM]), SOFT = new Set([O.TALLGRASS, O.WHEAT, O.REEDS, O.FERN, O.BUSH]), best = {};
      for (let y = 12; y < MAP_H - 12; y += 2) for (let x = 12; x < MAP_W - 12; x += 2) { const i = y * MAP_W + x, z = WORLD.zone[i]; let tall = 0, soft = 0, gr = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = (y + dy) * MAP_W + x + dx; if (TALL.has(WORLD.obj[j])) tall++; if (SOFT.has(WORLD.obj[j])) soft++; if (WORLD.ground[j] === T.GRASS) gr++; }
        const put = (k, sc) => { if (!best[k] || sc > best[k][0]) best[k] = [sc, x, y]; };
        if (z === Z.FIELDS && gr > 150) put('campo', soft * 2 + Math.min(tall, 12) - Math.max(0, tall - 12) * 4);
        if (z === Z.FOREST && typeof arrRegion === 'function' && arrRegion(x, y) === 'pinhal') put('pinhal', -Math.abs(tall - 32) * 2 + soft); if (z === Z.OLD) put('mata', -Math.abs(tall - 28) * 2 + soft); }
      return Object.entries(best).map(([k, b]) => [k, b[1] + 0.5, b[2] + 0.5, k === 'pinhal' ? 3 : 2.6]); }); console.log('pontos', JSON.stringify(SPOTS));
    for (const [n, x, y, sc] of SPOTS) {
      await p.evaluate((x, y, sc) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); Object.assign(G.me, { x, y, rx: x, ry: y, fl: 0 }); SCALE = sc; G.zoomUser = true; }, x, y, sc); await W(8000);
      await p.evaluate(off => { window.estOff = !!off; WT.ph = WT.cPh = 0.06; WT.rain = WT.cRain = 0; ATM.rain = 0; }, !!process.env.OFF);
      for (const [h, k, i] of EST) {
        await p.evaluate((k, i) => { window.seasonNow = () => ({ i, k, n: k, day: 3 }); window.natEstForce = k; }, k, i); await W(14000);
        await p.screenshot({ path: path.join(OUT, n + '-' + h + SUF + '.jpg'), type: 'jpeg', quality: 85 }); console.log(n, h); }
      if (!process.env.OFF && (n === 'campo' || n === 'mata')) {   /* passagem gradual do outono para o inverno e o degelo */
        for (const [h, k, i, tr] of [['outono-fim1', 'autumn', 2, 0.25], ['outono-fim2', 'autumn', 2, 0.5], ['outono-fim3', 'autumn', 2, 0.75], ['inverno-degelo', 'winter', 3, 0.5]]) {
          await p.evaluate((k, i, tr) => { window.seasonNow = () => ({ i, k, n: k, day: 6 }); window.natEstForce = k; window.natTrForce = tr; }, k, i, tr); await W(11000);
          await p.screenshot({ path: path.join(OUT, n + '-' + h + '.jpg'), type: 'jpeg', quality: 85 }); console.log(n, h); }
        await p.evaluate(() => { window.seasonNow = () => ({ i: 3, k: 'winter', n: 'winter', day: 3 }); window.natEstForce = 'winter'; window.natTrForce = 0; }); await W(9000);
        await p.evaluate(async (x0, y0) => { const me = S.players[G.myId], W2 = ms => new Promise(r => setTimeout(r, ms));   /* caminhada em curva para deixar pegadas */
          for (let s = 0; s < 46; s++) { const a = s / 46 * 4.2, x = x0 - 3 + s * 0.13, y = y0 + 1.5 + Math.sin(a) * 1.6; Object.assign(me, { x, y }); Object.assign(G.me, { x, y, rx: x, ry: y }); if (G.players[G.myId]) Object.assign(G.players[G.myId], { rx: x, ry: y }); await W2(110); } }, x, y);
        await W(1500); await p.screenshot({ path: path.join(OUT, n + '-pegadas.jpg'), type: 'jpeg', quality: 85 }); console.log(n, 'pegadas'); await p.evaluate((x, y) => { const me = S.players[G.myId]; Object.assign(me, { x, y }); Object.assign(G.me, { x, y, rx: x, ry: y }); window.natTrForce = 0; }, x, y); await W(3000); }
    }
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
