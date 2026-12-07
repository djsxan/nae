/* fotos da copa vazada: herói e inimigo atrás de árvores, com e sem o furo (window.copaOff) */
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], PORT = 9977, ROOT = 'c:/Users/disss/eldmar-online';
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
    p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 160); errs[k] = (errs[k] || 0) + 1; });
    await p.goto('file:///' + ROOT + '/index.html?mundo=COP' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
    const res = await p.evaluate(() => {
      const TALL = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.PALM, O.DEADTREE]), nm = Object.keys(Z), out = {};
      for (let i = 0; i < MAP_W * MAP_H; i++) { const z = WORLD.zone[i], g = WORLD.ground[i]; if (g === T.WATER || g === T.CLIFF || g === T.SHALLOW) continue; const k = nm[z] + (typeof arrRegion === 'function' ? '' : ''); const o = out[k] || (out[k] = { tiles: 0, tall: 0, dense: 0 }); o.tiles++; if (TALL.has(WORLD.obj[i])) o.tall++; }
      /* áreas fechadas: janelas 7x7 com 12+ árvores */
      for (let y = 4; y < MAP_H - 4; y += 7) for (let x = 4; x < MAP_W - 4; x += 7) { let c = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (TALL.has(WORLD.obj[(y + dy) * MAP_W + x + dx])) c++; const k = nm[WORLD.zone[y * MAP_W + x]]; if (out[k]) { out[k].win = (out[k].win || 0) + 1; if (c >= 12) out[k].dense++; } }
      const r = {}; for (const k in out) { const o = out[k]; r[k] = { tiles: o.tiles, arvores_por_100: +(o.tall / o.tiles * 100).toFixed(1), fechado_pct: o.win ? Math.round(o.dense / o.win * 100) : 0 }; } return r;
    });
    console.log(JSON.stringify(res));
    console.log('centros', JSON.stringify(await p.evaluate(() => { const acc = {}; for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) { const z = WORLD.zone[y * MAP_W + x], k = z === Z.CORK ? 'sobreiros' : z === Z.OLD ? 'mata' : z === Z.FOREST && arrRegion(x, y) === 'pinhal' ? 'pinhal' : null; if (!k) continue; const a = acc[k] || (acc[k] = [0, 0, 0]); a[0] += x; a[1] += y; a[2]++; } const r = {}; for (const k in acc) r[k] = [Math.round(acc[k][0] / acc[k][2]), Math.round(acc[k][1] / acc[k][2]), acc[k][2]]; return r; })));
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
