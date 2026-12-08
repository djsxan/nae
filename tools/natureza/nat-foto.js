const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], NOVA = process.env.NOVA === '1', SUF = NOVA ? '-novo' : '-antes', PORT = 9976, ROOT = 'c:/Users/disss/eldmar-online';
const SPOTS = (process.env.SPOTS || 'mata:654.5:298.5:2.2,mataperto:654.5:298.5:4.2,pinhal:238.5:210.5:2.2,campo:594.5:618.5:2.6,praia:638.5:694.5:2.2').split(',').map(s => s.split(':'));
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
    p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 160); errs[k] = (errs[k] || 0) + 1; }); p.on('console', m => { if (m.type() === 'error' && !/PeerJS/.test(m.text())) { const k = 'CE ' + m.text().slice(0, 200); errs[k] = (errs[k] || 0) + 1; } });
    await p.goto('file:///' + ROOT + '/index.html?mundo=NAT' + Date.now().toString(36) + (NOVA ? '' : '&natureza=antiga'), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); }
    await W(5000);
    await p.evaluate(() => { G.devTime = 'day'; window.seasonNow = () => ({ i: 1, k: 'summer', n: 'Verão', day: 3 }); if (typeof SC3 !== 'undefined' && SC3.clear) SC3.clear(); const me = S.players[G.myId]; if (me.feats && me.feats.trav) { me.feats.trav.off = 1; me._tvK = null; tvSend(me); } });
    if (process.env.CHAOOFF) await p.evaluate(() => { window.chaoOff = true; });
    if (process.env.HIDE) await p.evaluate(h => { const ks = h.split('+').map(k => O[k]), o0 = objSprite; objSprite = (k, x, y) => ks.includes(k) ? null : o0(k, x, y); }, process.env.HIDE);
    let spots = SPOTS;
    if (process.env.REG === '1') spots = await p.evaluate(() => {
      const out = [], want = [['campos', Z.FIELDS, 'flor'], ['mata-antiga', Z.OLD, 'bordo'], ['olivais', Z.OLIVE, 'cipr'], ['sobreiros', Z.CORK, 'cast'], ['floresta', Z.FOREST, 'bordo']];
      for (const [n, zz, sp] of want) {
        let best = null, bs = -1;
        for (let y = 8; y < MAP_H - 8; y += 2) for (let x = 8; x < MAP_W - 8; x += 2) {
          const i = y * MAP_W + x; if (WORLD.zone[i] !== zz || WORLD.obj[i] !== O.TREE || natEspecie(zz, x, y) !== sp) continue;
          let c = 0, s2 = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = (y + dy) * MAP_W + x + dx, o = WORLD.obj[j]; if (o === O.TREE || o === O.OAK || o === O.OLIVE) { c++; if (o === O.TREE && natEspecie(WORLD.zone[j], x + dx, y + dy)) s2++; if (o === O.OAK) s2++; } }
          const sc = Math.min(c, 30) + s2 * 3; if (sc > bs) { bs = sc; best = [x, y]; }
        }
        if (best) out.push([n, best[0] + 2.5, best[1] + 2.5, 2.4]);
      }
      return out;
    });
    if (process.env.OLI === '1') spots = await p.evaluate(() => { let best = null, bs = -1; for (let y = 8; y < MAP_H - 8; y++) for (let x = 8; x < MAP_W - 8; x++) { if (WORLD.obj[y * MAP_W + x] !== O.OLIVE || !natCipreste(x, y)) continue; let c = 0, k = 0; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (WORLD.obj[(y + dy) * MAP_W + x + dx] === O.OLIVE) { c++; if (natCipreste(x + dx, y + dy)) k++; } const sc = c + k * 2; if (sc > bs) { bs = sc; best = [x, y]; } } return best ? [['olivais', best[0] + 1.5, best[1] + 1.5, 2.2], ['olivaisperto', best[0] + 1.5, best[1] + 1.5, 3.4]] : (() => { let n = 0, z8 = 0, cp = 0; for (let i = 0; i < MAP_W * MAP_H; i++) if (WORLD.obj[i] === O.OLIVE) { n++; if (WORLD.zone[i] === Z.OLIVE) z8++; if (natCipreste(i % MAP_W, Math.floor(i / MAP_W))) cp++; } throw new Error('oli ' + n + ' ' + z8 + ' ' + cp + ' ' + NAT_NOVA); })(); });
    if (process.env.FLOR === '1') spots = await p.evaluate(() => { const TALL = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.OLIVE, O.PALM]), best = {}; for (let y = 10; y < MAP_H - 10; y += 2) for (let x = 10; x < MAP_W - 10; x += 2) { const i = y * MAP_W + x; if (WORLD.ground[i] !== T.GRASS) continue; const k = natFlorKind(x, y, WORLD.zone[i]); if (!k) continue; const m = vnoise(x / 9, y / 9, 7301) * 0.75 + vnoise(x / 3.5, y / 3.5, 7302) * 0.25; if (m < 0.66) continue; let tall = 0, gr = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const j = (y + dy) * MAP_W + x + dx; if (TALL.has(WORLD.obj[j])) tall++; if (WORLD.ground[j] === T.GRASS) gr++; } const sc = m * 100 + gr * 0.3 - tall * 4; if (!best[k] || sc > best[k][0]) best[k] = [sc, x, y]; } return Object.entries(best).map(([k, b]) => [k, b[1] + 0.5, b[2] + 0.5, 2.6]); });
    if (process.env.FIND === '1') spots = await p.evaluate(() => {
      const tall = new Set([O.TREE, O.PINE, O.OAK, O.BIRCH, O.WILLOW, O.PALM]), out = [];
      for (const [n, ty, cx, cy] of [['pinheiro', O.PINE, 238, 210], ['arvore', O.TREE, 594, 618], ['arvore2', O.TREE, 520, 560], ['palmeira', O.PALM, 638, 694]]) {
        let best = null, bd = 1e9;
        for (let y = cy - 90; y < cy + 90; y++) for (let x = cx - 90; x < cx + 90; x++) {
          if (x < 3 || y < 3 || x >= MAP_W - 3 || y >= MAP_H - 3 || WORLD.obj[y * MAP_W + x] !== ty) continue;
          let nb = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && tall.has(WORLD.obj[(y + dy) * MAP_W + x + dx])) nb++;
          if (nb > 2) continue; const d = Math.hypot(x - cx, y - cy) + (n === 'arvore2' && best ? 0 : 0); if (d < bd) { bd = d; best = [x, y]; }
        }
        if (best) out.push([n, best[0] + 1.5, best[1] + 1.5, 4]);
      }
      return out;
    });
    console.log('pontos', JSON.stringify(spots));
    for (const [n, x, y, sc] of spots) { await p.evaluate((x, y, sc) => { const me = S.players[G.myId]; Object.assign(me, { x, y, fl: 0, fb: -1 }); Object.assign(G.me, { x, y, rx: x, ry: y, fl: 0 }); SCALE = sc; G.zoomUser = true; }, +x, +y, +sc); await W(9000); await p.screenshot({ path: path.join(OUT, n + SUF + '.jpg'), type: 'jpeg', quality: 85 }); }
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
