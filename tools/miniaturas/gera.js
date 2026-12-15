/* Desenha as miniaturas no navegador. Uso: node tools/miniaturas/gera.js → tools/.saida/mini/*.png e folha.jpg */
const path = require('path'), fs = require('fs'), R = path.resolve(__dirname, '../..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/mini/'; fs.mkdirSync(O, { recursive: true });
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9985', '--user-data-dir=' + process.env.TEMP + '/pt-min' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(3500); let b;
  try {
    b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9985', defaultViewport: null, protocolTimeout: 600000 }); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 200)));
    await p.goto('file:///' + R + '/index.html', { waitUntil: 'domcontentloaded' }); await W(5000);
    for (const f of ['base.js'].concat(fs.readdirSync(__dirname).filter(f => /^mod\d+\.js$/.test(f)).sort())) await p.evaluate(fs.readFileSync(__dirname + '/' + f, 'utf8'));
    const ks = await p.evaluate(() => Object.keys(MIN.itens).filter(k => LOOT[k] || ['hp', 'mp', 'band'].includes(k))), falta = await p.evaluate(() => Object.keys(LOOT).filter(k => !MIN.itens[k])); console.log('sem desenho: ' + (falta.join(', ') || 'nenhum')); let ruim = 0; const so = process.env.SO ? new RegExp(process.env.SO) : null;
    for (const k of ks) { if (so && !so.test(k)) continue; const r = await p.evaluate(k => { try { const [o, giro, x] = MIN.itens[k](); return MIN.foto(o, Object.assign({ giro, lado: 192 }, x || {})).toDataURL('image/png'); } catch (e) { return 'ERRO ' + e.stack; } }, k); if (r.startsWith('ERRO')) { ruim++; console.log(k, r.slice(0, 300)); } else fs.writeFileSync(O + k + '.png', Buffer.from(r.split(',')[1], 'base64')); }
    console.log(ks.length + ' miniaturas, ' + ruim + ' com erro');
    const pg = await b.newPage(); await pg.setViewport({ width: 1400, height: 1000 });
    fs.writeFileSync(O + 'folha.html', '<body style="margin:12px;background:#17110b;display:grid;grid-template-columns:repeat(10,1fr);gap:8px;font:12px sans-serif;color:#ccc">' + ks.filter(k => !so || so.test(k)).map(k => '<div style="text-align:center"><div style="background:radial-gradient(#2e241a,#120d08);border:1px solid #8a6a2a;border-radius:8px"><img src="' + k + '.png" style="width:100%;display:block"></div>' + k + '</div>').join(''));
    await pg.goto('file:///' + O + 'folha.html'); await W(800); await pg.screenshot({ path: O + 'folha.jpg', type: 'jpeg', quality: 92, fullPage: true });
  } finally { if (b) await b.close().catch(() => { }); ed.kill(); }
  process.exit(0);
})();
