/* Afeto entre DOIS jogadores de verdade (dois navegadores, pela rede): o convidado chega perto do anfitrião, pede um
   abraço, o anfitrião aceita pela caixa de pedido; confere se o gesto começou nos dois clientes e tira foto de cada lado.
   Uso: node tools/afeto-dois.js   (RELAY=1 força a conexão pelo TURN) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html';
const ROOM = 'TAF' + Date.now().toString(36).toUpperCase().slice(-6);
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
  const A = await open(9841, 'Ana'); await W(3000);
  const B = await open(9842, 'Bento'); await W(10000);
  /* o anfitrião aceita qualquer pedido de afeto que chegar (como clicar em Aceitar na caixa) */
  await A.p.evaluate(() => { window.__pedidos = []; const orig = affAskBox; affAskBox = m => { window.__pedidos.push(m.k); Net.send({ t: 'aff', a: 'ans', id: m.id, ok: 1 }); }; });
  /* leva o convidado para perto do anfitrião pelo servidor (o anfitrião manda o tp) */
  await A.p.evaluate(() => { const me = S.players[G.myId], q = Object.values(S.players).find(x => x.id !== G.myId); q.x = me.x + 0.9; q.y = me.y; Net.toOne(q.id, { t: 'tp', x: q.x, y: q.y, z: 0, fl: me.fl || 0, fb: me.fb ?? -1 }); });
  await W(3000);
  const idA = await A.p.evaluate(() => G.myId);
  const res = {};
  for (const k of ['hug', 'kissF', 'hold']) {
    await B.p.evaluate((id, k) => Net.send({ t: 'aff', a: 'ask', k, id }), idA, k); await W(2500);
    const sa = await A.p.evaluate(() => ({ g: G.aff && G.aff.k, srv: (S.players[G.myId].aff || {}).k, pedidos: window.__pedidos.join(',') }));
    const sb = await B.p.evaluate(() => ({ g: G.aff && G.aff.k }));
    res[k] = 'Ana vê ' + (sa.g || '-') + ' (servidor ' + (sa.srv || '-') + ') | Bento vê ' + (sb.g || '-');
    if (k === 'hold') { await A.p.screenshot({ path: process.env.TEMP + '/afeto_ana.png' }); await B.p.screenshot({ path: process.env.TEMP + '/afeto_bento.png' }); }
    await B.p.evaluate(() => Net.send({ t: 'aff', a: 'stop' })); await W(2500);
  }
  for (const k in res) console.log(k + ': ' + res[k]);
  console.log('pedidos recebidos pela Ana:', await A.p.evaluate(() => window.__pedidos.join(',')));
  console.log('via:', await B.p.evaluate(async () => { const c = Net.hostRel; const pc = c && (c.peerConnection || c._pc); if (!pc) return '?'; const st = await pc.getStats(); let r = '?'; st.forEach(x => { if (x.type === 'candidate-pair' && x.state === 'succeeded' && (x.nominated || x.selected)) { const l = st.get(x.localCandidateId); if (l) r = l.candidateType + '/' + l.protocol; } }); return r; }));
  console.log('erros Ana:', JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs));
  console.log('erros Bento:', JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs));
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
