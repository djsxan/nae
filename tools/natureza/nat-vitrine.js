/* vitrine: árvores antigas x novas lado a lado sobre grama, uma foto por espécie */
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], PORT = 9977, ROOT = 'c:/Users/disss/eldmar-online';
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
    p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 160); errs[k] = (errs[k] || 0) + 1; });
    await p.goto('file:///' + ROOT + '/index.html?natureza=antiga', { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(8000);
    const shoot = async lado => p.evaluate(lado => {
      const sc = (g, k) => { g.scale.setScalar(k); return g; }, R = {};
      for (let v = 0; v < 3; v++) { R['tr0_' + v] = shootScene(sc(mTree(v, 0), 2.15)); R['tr1_' + v] = shootScene(sc(mTree(v, 1), 2.15)); R['pi_' + v] = shootScene(sc(mPine(v), v % 2 ? 2.45 : 1.95)); R['pa_' + v] = shootScene(sc(NATURE.palm[0](v), NATURE.palm[1])); }
      window['_vit_' + lado] = R; return Object.keys(R).length;
    }, lado);
    await shoot('antes');
    await p.evaluate(() => { if (typeof mTreeNat === 'function') { mTree = mTreeNat; mPine = mPineNat; NATURE.palm = [mPalmNat, NATURE.palm[1]]; } });
    await shoot('novo');
    for (const [nome, pre] of [['vit-arvore', ['tr0_']], ['vit-arvore-b', ['tr1_']], ['vit-pinheiro', ['pi_']], ['vit-palmeira', ['pa_']]]) {
      const url = await p.evaluate(pre => {
        const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const x = cv.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#7d8a52'); g.addColorStop(1, '#6b7a46'); x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(799, 0, 2, 900);
        x.font = 'bold 30px Georgia'; x.fillStyle = '#fff8e0'; x.fillText('ANTES', 30, 44); x.fillText('NOVO', 830, 44);
        const items = []; for (const pp of pre) for (let v = 0; v < 3; v++) items.push(pp + v);
        let maxH = 0, totW = 0; for (const k of items) { const s = _vit_antes[k], n = _vit_novo[k]; maxH = Math.max(maxH, s ? s.h : 0, n ? n.h : 0); totW = Math.max(totW, 0); }
        for (const [lado, x0] of [['antes', 0], ['novo', 800]]) {
          const S = window['_vit_' + lado], list = items.map(k => S[k]).filter(Boolean), sumW = list.reduce((a, s) => a + s.w, 0);
          const k = Math.min(4, 740 / sumW, 780 / maxH); let cx = x0 + (800 - sumW * k) / 2;
          for (const s of list) { const dw = s.w * k, dh = s.h * k; x.fillStyle = 'rgba(30,40,20,.35)'; x.beginPath(); x.ellipse(cx + s.ax * k, 860, dw * 0.3, 14, 0, 0, 7); x.fill(); x.drawImage(s.c, cx, 860 - s.ay * k, dw, dh); cx += dw; }
        }
        return cv.toDataURL('image/jpeg', 0.9);
      }, pre);
      fs.writeFileSync(path.join(OUT, nome + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
