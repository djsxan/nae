/* Afeto entre DOIS jogadores de verdade (dois navegadores, pela rede): o convidado chega perto do anfitrião, pede um
   abraço, o anfitrião aceita pela caixa de pedido; confere se o gesto começou nos dois clientes e tira foto de cada lado.
   Uso: node tools/afeto-dois.js   (RELAY=1 força a conexão pelo TURN) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html';
const ROOM = 'TDG' + Date.now().toString(36).toUpperCase().slice(-6);
async function open(port, name) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); const errs = {};
  const rec = t => { if (/Tracking|GPU stall|WebGL|PeerJS/.test(t)) return; const k = t.slice(0, 140); errs[k] = (errs[k] || 0) + 1; };
  p.on('pageerror', e => rec('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') rec(m.type() + ' ' + m.text()); });
  await p.goto(URL0 + '?mundo=' + ROOM, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  if (process.env.RELAY) await p.evaluate(() => { Net.ICE = Object.assign({}, Net.ICE, { iceTransportPolicy: 'relay' }); });
  await p.evaluate(n => { document.getElementById('name').value = n; bodyPick(n === 'Ana' ? 1 : 0); devGate(() => enterWorld()); }, name);
  for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me).catch(() => false)) break; await W(1000); }
  return { ed, b, p, errs };
}
(async () => {
  const A = await open(9851, 'Ana'); await W(3000);
  const B = await open(9852, 'Bento'); await W(60000);
  await A.p.evaluate(() => console.error('erro de teste do diagnóstico'));
  for (const [X, n] of [[A, 'ANFITRIÃO'], [B, 'CONVIDADO']]) { const t = await X.p.evaluate(async () => { await diagViaAll(); return diagText(); }); console.log('--- ' + n + '\n' + t); }
  /* o botão de verdade: Esc -> Copiar diagnóstico (no headless a área de transferência falha e aparece a caixa) */
  await B.p.evaluate(() => { emBuild(); emOpen(); document.querySelector('[data-em="diag"]').click(); }); await W(2500);
  console.log('botão:', await B.p.evaluate(() => { const ta = document.querySelector('#diag-box textarea'); return ta ? 'caixa com ' + ta.value.split('\n').length + ' linhas' : 'copiado (sem caixa)'; }));
  await B.p.screenshot({ path: process.env.TEMP + '/diag_bento.png' });
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
