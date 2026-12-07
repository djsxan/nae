/* vitrine das espécies novas: uma foto com todas (variação 0) e uma por espécie (3 variações), ao lado da árvore comum para escala */
const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const OUT = process.argv[2], PORT = 9978, ROOT = 'c:/Users/disss/eldmar-online';
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
    p.on('pageerror', e => { const k = 'PE ' + e.message.slice(0, 160); errs[k] = (errs[k] || 0) + 1; });
    p.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') { const k = m.text().slice(0, 160); if (!/PeerJS/.test(k)) errs[k] = (errs[k] || 0) + 1; } });
    await p.goto('file:///' + ROOT + '/index.html', { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(8000);
    const imgs = await p.evaluate(() => {
      const SP = [['comum', v => mTreeNat(v, 0), 2.15], ['florida', mFlorNat, 2.15], ['bordo', mBordoNat, 2.15], ['carvalho velho', mVelhoNat, 2.15], ['cipreste', mCiprNat, 2.15], ['castanheiro', mCastNat, 2.15]];
      const sh = (f, v, k) => { const g = f(v); g.scale.setScalar(k); return shootScene(g); };
      const draw = (title, list, labels) => {
        const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900; const x = cv.getContext('2d');
        const gr = x.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#7d8a52'); gr.addColorStop(1, '#6b7a46'); x.fillStyle = gr; x.fillRect(0, 0, 1600, 900);
        x.font = 'bold 30px Georgia'; x.fillStyle = '#fff8e0'; x.fillText(title, 30, 44);
        const sumW = list.reduce((a, s) => a + s.w, 0), maxH = Math.max(...list.map(s => s.h)), k = Math.min(4, 1500 / sumW, 760 / maxH); let cx = (1600 - sumW * k) / 2;
        list.forEach((s, i) => { const dw = s.w * k, dh = s.h * k; x.fillStyle = 'rgba(30,40,20,.35)'; x.beginPath(); x.ellipse(cx + s.ax * k, 850, dw * 0.3, 12, 0, 0, 7); x.fill(); x.drawImage(s.c, cx, 850 - s.ay * k, dw, dh); if (labels) { x.font = '22px Georgia'; x.fillStyle = '#fff8e0'; x.textAlign = 'center'; x.fillText(labels[i], cx + dw / 2, 885); x.textAlign = 'left'; } cx += dw; });
        return cv.toDataURL('image/jpeg', 0.9);
      };
      const out = { todas: draw('Espécies novas (a comum à esquerda, para escala)', SP.map(([n, f, k]) => sh(f, 0, k)), SP.map(s => s[0])) };
      for (const [n, f, k] of SP.slice(1)) out[n] = draw(n[0].toUpperCase() + n.slice(1) + ' — três variações', [0, 1, 2].map(v => sh(f, v, k)));
      return out;
    });
    for (const n in imgs) fs.writeFileSync(path.join(OUT, 'esp-' + n.replace(/ /g, '-') + '.jpg'), Buffer.from(imgs[n].split(',')[1], 'base64'));
    console.log('erros:', Object.keys(errs).length ? JSON.stringify(errs) : 'nenhum');
  } finally { await b.close().catch(() => { }); ed.kill(); }
})();
