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
    await W(5000);
    await p.evaluate(() => { G.devTime = 'day'; window.seasonNow = () => ({ i: 1, k: 'summer', n: 'Verão', day: 3 }); const me = S.players[G.myId]; if (me.feats && me.feats.trav) me.feats.trav.off = 1; for (const id in S.monsters) delete S.monsters[id]; window.__noSpawn = 1; });
    const spots = await p.evaluate(() => {
      const out = [], free = (x, y) => WORLD.obj[y * MAP_W + x] === O.NONE && WORLD.ground[y * MAP_W + x] !== T.WATER;
      for (const [n, ty, cx, cy] of [['pinhal', O.PINE, 238, 210], ['campos', O.TREE, 520, 560], ['mata', O.OAK, 654, 298]]) {
        let best = null, bd = 1e9;
        for (let y = cy - 80; y < cy + 80; y++) for (let x = cx - 80; x < cx + 80; x++) {
          if (WORLD.obj[y * MAP_W + x] !== ty || !free(x - 1, y - 1) || !free(x, y - 1) || !free(x - 1, y)) continue;
          let t2 = null; for (let dy = -5; dy <= 5 && !t2; dy++) for (let dx = 2; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if ([O.TREE, O.PINE, O.OAK].includes(WORLD.obj[Y * MAP_W + X]) && free(X - 1, Y - 1)) { t2 = [X, Y]; break; } }
          if (!t2) continue; const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y, t2]; }
        }
        if (best) out.push([n, ...best]);
      }
      return out;
    });
    console.log('pontos', JSON.stringify(spots));
    for (const [n, x, y, t2] of spots) {
      await p.evaluate((x, y, t2) => {
        const me = S.players[G.myId], hx = x - 0.75, hy = y - 0.75; Object.assign(me, { x: hx, y: hy, fl: 0, fb: -1 }); Object.assign(G.me, { x: hx, y: hy, rx: hx, ry: hy, fl: 0 }); SCALE = 3; G.zoomUser = true;
        for (const id in S.monsters) delete S.monsters[id];
        const type = MON.wolf ? 'wolf' : Object.keys(MON)[0], id = S.nextMid++, mx = t2[0] - 0.75, my = t2[1] - 0.75;
        S.monsters[id] = { id, type, zone: 1, x: mx, y: my, homeX: mx, homeY: my, hp: MON[type].hp, nextAtk: 0, stunUntil: Date.now() + 1e9, slowUntil: 0, taunt: null, aggro: null, returning: false, face: 1, path: null, pathT: 0, wander: null, waitUntil: Date.now() + 1e9 };
      }, x, y, t2);
      await W(8000);
      for (const off of [1, 0]) { await p.evaluate(o => { window.copaOff = o === 1; }, off); await W(1200); await p.screenshot({ path: path.join(OUT, 'copa-' + n + (off ? '-antes' : '-novo') + '.jpg'), type: 'jpeg', quality: 86 }); }
    }
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
