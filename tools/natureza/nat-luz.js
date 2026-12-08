// Fotos e vídeo da luz (etapa 5). Uso: node tools/natureza/nat-luz.js PASTA   (OFF=1 tira o jeito antigo, sufixo -antes)
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], PORT = 9979, ROOT = process.env.ROOT || 'c:/Users/disss/eldmar-online', FF = 'C:/Users/disss/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe';

const SUF = process.env.OFF ? '-antes' : '', HORAS = [['dia', 0.06, 0], ['manha', 0.7325, 0], ['dourada', 0.2277, 0], ['chuva', 0.06, 0.85]];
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
    await p.evaluate(() => { window.seasonNow = () => ({ i: 1, k: 'summer', n: 'Verão', day: 3 }); SET.adv = Object.assign({}, SET.adv, { vento: 1, parts: 2, nevoa: 1, cor: 2, raios: 1 }); G.devTime = null; window.ventoForce = { s: 0.3, a: 0.2 }; const me = S.players[G.myId]; if (me.feats && me.feats.trav) { me.feats.trav.off = 1; me._tvK = null; tvSend(me); } });
    const SPOTS = await p.evaluate(() => { const TALL = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.PALM]), SOFT = new Set([O.TALLGRASS, O.WHEAT, O.REEDS, O.FERN, O.BUSH]), best = {};
      for (let y = 12; y < MAP_H - 12; y += 2) for (let x = 12; x < MAP_W - 12; x += 2) { const i = y * MAP_W + x, z = WORLD.zone[i]; let tall = 0, soft = 0, gr = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = (y + dy) * MAP_W + x + dx; if (TALL.has(WORLD.obj[j])) tall++; if (SOFT.has(WORLD.obj[j])) soft++; if (WORLD.ground[j] === T.GRASS) gr++; }
        const put = (k, sc) => { if (!best[k] || sc > best[k][0]) best[k] = [sc, x, y]; };
        if (z === Z.FIELDS && gr > 150) put('campo', soft * 2 + Math.min(tall, 12) - Math.max(0, tall - 12) * 4);
        if (z === Z.FOREST && typeof arrRegion === 'function' && arrRegion(x, y) === 'pinhal') put('pinhal', -Math.abs(tall - 32) * 2 + soft); }
      return Object.entries(best).map(([k, b]) => [k, b[1] + 0.5, b[2] + 0.5, k === 'pinhal' ? 3 : 2.6]); }); console.log('pontos', JSON.stringify(SPOTS));
    for (const [n, x, y, sc] of SPOTS) {
      await p.evaluate((x, y, sc) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); Object.assign(G.me, { x, y, rx: x, ry: y, fl: 0 }); SCALE = sc; G.zoomUser = true; }, x, y, sc); await W(8000);
      await p.evaluate(off => { window.ceuOff = !!off; }, !!process.env.OFF);
      for (const [h, ph, rain] of HORAS) {
        await p.evaluate((ph, rain) => { WT.ph = WT.cPh = ph; WT.rain = WT.cRain = rain; ATM.rain = rain * 0.9; }, ph, rain); await W(9000);
        await p.screenshot({ path: path.join(OUT, n + '-' + h + SUF + '.jpg'), type: 'jpeg', quality: 85 }); console.log(n, h); }
      if (process.env.VIDEO !== '0') { await p.evaluate(() => { WT.rain = WT.cRain = 0; ATM.rain = 0; WT.ph = WT.cPh = 0.17; window.__lt = setInterval(() => { WT.ph = WT.cPh = Math.min(0.29, WT.cPh + 0.0009); }, 66); }); await W(1500);
        const dir = path.join(OUT, 'fr-' + n); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now();
        for (let i = 0; i < 120; i++) { await p.screenshot({ path: path.join(dir, String(i).padStart(3, '0') + '.jpg'), type: 'jpeg', quality: 80, clip: { x: 160, y: 100, width: 960, height: 600 } }); const w = t0 + (i + 1) * 66 - Date.now(); if (w > 0) await W(w); }
        await p.evaluate(() => clearInterval(window.__lt));
        cp.execFileSync(FF, ['-y', '-loglevel', 'error', '-framerate', '12', '-i', path.join(dir, '%03d.jpg'), '-vf', 'scale=720:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-movflags', '+faststart', path.join(OUT, n + '-tarde' + SUF + '.mp4')]);
        fs.rmSync(dir, { recursive: true, force: true }); console.log(n, 'video'); }
    }
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
