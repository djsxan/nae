/* Testa o editor de interiores dentro da Prancheta (11/12): serve tools/.saida/prancheta por http (o fetch de
   ied-data.json não funciona em file://), abre a Prancheta, clica num prédio, abre o editor, troca de andar, põe um
   móvel, volta ao mapa e confere que os atalhos de um não mexem no outro. Fotos em tools/.saida/ied-*.png.
   Uso: node tools/prancheta/testa-ied.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const DIR = path.join(__dirname, '..', '.saida', 'prancheta'), OUTD = path.join(__dirname, '..', '.saida');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(DIR) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8765);
(async () => {
  const PORT = 9981, ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-ied-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  let b; try {
    await W(4000); b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 });
    const p = await b.newPage(); await p.setViewport({ width: 1500, height: 920 }); const errs = [];
    p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
    await p.goto('http://127.0.0.1:8765/index.html', { waitUntil: 'load' }); await W(2500);
    const NOME = process.env.PREDIO || 'Ronco';
    const alvo = await p.evaluate(n => { const q = MAP.b.find(x => x.n.includes(n)); select({ kind: 'b', b: q }); return q && { i: q.i, n: q.n }; }, NOME); await W(800);
    console.log('prédio: ' + JSON.stringify(alvo));
    await p.screenshot({ path: path.join(OUTD, 'ied-1-prancheta.png') });
    console.log('botão Editar interior: ' + await p.evaluate(() => { const x = document.getElementById('pIed'); if (x) x.click(); return !!x; }));
    for (let k = 0; k < 30; k++) { if (await p.evaluate(() => !!(document.getElementById('iedhost') && document.getElementById('iedhost').shadowRoot.getElementById('c')))) break; await W(500); }
    await W(2000);
    const est = () => p.evaluate(() => { const r = document.getElementById('iedhost').shadowRoot; return { aberto: window.IED_ON, titulo: (r.querySelector('.tabs .ttl') || {}).textContent, abas: [...r.querySelectorAll('#tabs button')].map(x => x.textContent.trim()).join(' | '), problemas: (r.getElementById('prob') || {}).textContent.slice(0, 90), st: r.getElementById('st').textContent }; });
    console.log('editor: ' + JSON.stringify(await est()));
    await p.screenshot({ path: path.join(OUTD, 'ied-2-editor.png') });
    /* segunda aba de andar */
    await p.evaluate(() => { const r = document.getElementById('iedhost').shadowRoot, t = r.querySelectorAll('#tabs button'); if (t[1]) t[1].click(); }); await W(1200);
    await p.screenshot({ path: path.join(OUTD, 'ied-3-andar2.png') });
    /* paleta: busca e põe um móvel */
    await p.evaluate(() => { const r = document.getElementById('iedhost').shadowRoot, q = r.getElementById('pq'); q.value = 'ampulheta'; q.dispatchEvent(new Event('input')); }); await W(800);
    console.log('paleta com ampulheta: ' + await p.evaluate(() => document.getElementById('iedhost').shadowRoot.querySelectorAll('#pal button').length));
    await p.screenshot({ path: path.join(OUTD, 'ied-4-paleta.png') });
    /* Ctrl+Z no editor não pode desfazer a Prancheta; Esc volta ao mapa */
    const antes = await p.evaluate(() => S.items.length);
    await p.keyboard.down('Control'); await p.keyboard.press('z'); await p.keyboard.up('Control'); await W(400);
    await p.keyboard.press('Escape'); await W(800);
    console.log('Esc voltou ao mapa: ' + await p.evaluate(() => !window.IED_ON && document.getElementById('iedhost').hidden) + ' · marcações da Prancheta intactas: ' + (antes === await p.evaluate(() => S.items.length)));
    await p.screenshot({ path: path.join(OUTD, 'ied-5-volta.png') });
    /* reabre outro prédio (sem baixar de novo) */
    const t0 = Date.now(); await p.evaluate(() => { const q = MAP.b.find(x => /Escola de Magia|Círculo/.test(x.n)) || MAP.b[5]; iedAbre(q.i, q.n); }); await W(2500);
    console.log('reabriu em ' + (Date.now() - t0) + ' ms: ' + JSON.stringify(await est()));
    await p.screenshot({ path: path.join(OUTD, 'ied-6-escola.png') });
    /* celular */
    await p.setViewport({ width: 400, height: 860 }); await W(1500); await p.screenshot({ path: path.join(OUTD, 'ied-7-celular.png') });
    console.log('erros: ' + (errs.length ? errs.slice(0, 8).join(' || ') : 'nenhum'));
  } finally { try { if (b) await b.close(); } catch (e) { } ed.kill(); srv.close(); }
})();
