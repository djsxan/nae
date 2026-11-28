/* Testa o carregamento do TURN no navegador (Net.withIce) com um Worker de mentira local: sem endereço, com Worker, cache e Worker fora do ar. */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), http = require('http'), W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let hits = 0; const srv = http.createServer((req, res) => { hits++; const o = req.headers.origin || ''; if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': o }); return res.end(); }
    res.writeHead(200, { 'Access-Control-Allow-Origin': o, 'Content-Type': 'application/json' }); res.end(JSON.stringify({ iceServers: [{ urls: ['turn:teste.local:3478?transport=udp'], username: 'u1', credential: 'c1' }], ttl: 43200 })); }).listen(9877);
  const ed = cp.spawn((process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'), ['--headless=new', '--no-sandbox', '--remote-debugging-port=9811', '--user-data-dir=' + process.env.TEMP + '/pt-prof9811-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9811', defaultViewport: null });
  const p = await b.newPage(); await p.goto('file:///' + require('path').resolve(__dirname, '..').split(require('path').sep).join('/') + '/index.html'); await W(6000);
  const r1 = await p.evaluate(() => new Promise(res => { const before = JSON.stringify(Net.ICE.iceServers.map(s => s.urls)); Net.withIce(() => res('sem TURN_URL (nada muda): ' + (JSON.stringify(Net.ICE.iceServers.map(s => s.urls)) === before))); }));
  console.log(r1);
  const r2 = await p.evaluate(() => new Promise(res => { Net.TURN_URL = 'http://127.0.0.1:9877/'; Net.iceExp = 0; sessionStorage.removeItem('nae-ice'); const t0 = Date.now(); Net.withIce(() => res('com Worker: ' + JSON.stringify(Net.ICE.iceServers) + ' em ' + (Date.now() - t0) + ' ms; guardado: ' + !!sessionStorage.getItem('nae-ice'))); }));
  console.log(r2);
  const r3 = await p.evaluate(() => new Promise(res => { const t0 = Date.now(); Net.withIce(() => res('2a chamada (cache, sem buscar): ' + (Date.now() - t0) + ' ms')); }));
  console.log(r3, '| pedidos ao Worker:', hits);
  const r4 = await p.evaluate(() => new Promise(res => { Net.TURN_URL = 'http://127.0.0.1:9/'; Net.iceExp = 0; sessionStorage.removeItem('nae-ice'); const t0 = Date.now(); Net.withIce(() => { const a = Date.now() - t0, t1 = Date.now(); Net.withIce(() => res('Worker fora do ar: seguiu em ' + a + ' ms; tentativa seguinte em ' + (Date.now() - t1) + ' ms (sem nova espera)')); }); }));
  console.log(r4);
  await b.close(); ed.kill(); srv.close(); })();
