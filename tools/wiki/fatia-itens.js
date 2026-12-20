/* Miniaturas dos itens para a Enciclopédia e o Compêndio (16/12): recorta a folha img/itens.webp (a mesma do inventário,
   tools/miniaturas/atlas.js) em wiki/img/i-<item>.webp. Só canvas 2D: não usa a placa de vídeo, mas abre um navegador
   (não rodar junto com a bateria). Uso: node tools/wiki/fatia-itens.js   (TUDO=1 refaz as que já existem) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.resolve(__dirname, '..', '..'), OUT = path.join(RAIZ, 'wiki', 'img'), PORT = 9979;
const ORD = JSON.parse(fs.readFileSync(path.join(RAIZ, 'js', 'itens_mini.js'), 'utf8').match(/MINI_ORD = (\[[^\]]*\])/)[1]);
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-fatia' + Date.now(), '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  try { await W(3000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null }), p = await b.newPage();
    await p.goto('file:///' + RAIZ.split(path.sep).join('/') + '/img/itens.webp'); await W(800);
    const L = await p.evaluate((ord) => { const im = document.querySelector('img'), N = Math.round(im.naturalWidth / 128), S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), out = {};
      ord.forEach((k, i) => { g.clearRect(0, 0, S, S); g.drawImage(im, (i % N) * S, Math.floor(i / N) * S, S, S, 0, 0, S, S); out[k] = c.toDataURL('image/webp', 0.86); }); return out; }, ORD);
    let n = 0; for (const k in L) { const f = path.join(OUT, 'i-' + k + '.webp'); if (!process.env.TUDO && fs.existsSync(f)) continue; fs.writeFileSync(f, Buffer.from(L[k].split(',')[1], 'base64')); n++; }
    console.log(n + ' miniaturas de itens gravadas (' + ORD.length + ' na folha)'); await b.close(); } finally { ed.kill(); } })().catch(e => { console.log('ERRO ' + e.message); process.exit(1); });
