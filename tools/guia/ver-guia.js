/* Confere o guia.html gerado: foto de cada figura com marcações, das vocações e do mapa (tools/.saida/guia/ver-*.png),
   imagens quebradas e erros da página.   Uso: node tools/guia/ver-guia.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.resolve(__dirname, '..', '..'), OUT = path.join(RAIZ, 'tools', '.saida', 'guia'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9976', '--user-data-dir=' + process.env.TEMP + '/pt-vg' + Date.now(), '--use-angle=d3d11', '--enable-gpu', 'about:blank'], { stdio: 'ignore' });
  await W(3500); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9976', defaultViewport: null }); const p = await b.newPage(); await p.setViewport({ width: 1300, height: 900 }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('falhou ' + r.url()));
  await p.goto('file:///' + RAIZ.split(path.sep).join('/') + '/guia.html', { waitUntil: 'load' }); await W(1500);
  await p.evaluate(() => document.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; })); await W(2500);
  const els = await p.$$('figure.anno, .map, .voc, .cover');
  for (const [k, e] of els.entries()) { await e.scrollIntoView(); await W(500); await e.screenshot({ path: path.join(OUT, 'ver-' + (k + 1) + '.png') }); }
  const quebradas = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')));
  console.log(els.length + ' figuras · imagens quebradas: ' + (quebradas.length ? quebradas.join(', ') : 'nenhuma') + ' · erros: ' + (errs.length ? errs.join(' | ') : 'nenhum'));
  await b.close(); ed.kill();
})();
