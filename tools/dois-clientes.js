/* Dois clientes (anfitrião + convidado) na Casa de Veludo à noite: o convidado vê o mesmo que o anfitrião? erros no console dos dois? */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms));
const ROOM = 'TVEL' + Date.now().toString(36).toUpperCase().slice(-6);
async function open(port, name) {
  const ed = cp.spawn((process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'), ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
  const rec = t => { if (/Tracking|GPU stall|WebGL|PeerJS/.test(t)) return; const k = t.slice(0, 120); errs[k] = (errs[k] || 0) + 1; };
  p.on('pageerror', e => rec('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') rec(m.type() + ' ' + m.text()); });
  await p.goto('file:///' + require('path').resolve(__dirname, '..').split(require('path').sep).join('/') + '/index.html' + '?mundo=' + ROOM, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  if (process.env.RELAY) await p.evaluate(() => { Net.ICE = Object.assign({}, Net.ICE, { iceTransportPolicy: 'relay' }); });   /* RELAY=1: só pelo TURN, como numa rede que bloqueia a conexão direta */
  await p.evaluate(n => { document.getElementById('name').value = n; bodyPick(0); devGate(() => enterWorld()); }, name);
  for (let k = 0; k < 400; k++) { const r = await p.evaluate(() => !!G.started && !document.getElementById('prebake')); if (r) break; await W(1000); }
  return { ed, b, p, errs };
}
(async () => {
  const A = await open(9791, 'Anfitriao'); await W(3000);
  const B = await open(9792, 'Convidado'); await W(8000);
  const con = { aHost: await A.p.evaluate(() => Net.isHost), bHost: await B.p.evaluate(() => Net.isHost), players: await A.p.evaluate(() => Object.keys(S.players).length) };
  con.via = await B.p.evaluate(async () => { const c = Net.hostRel || Object.values(Net.rel)[0]; const pc = c && (c.peerConnection || c._pc); if (!pc) return '?'; const st = await pc.getStats(); let pair = null; st.forEach(r => { if (r.type === 'candidate-pair' && (r.selected || r.nominated) && r.state === 'succeeded') pair = r; }); if (!pair) return 'sem par'; const loc = st.get(pair.localCandidateId); return loc ? loc.candidateType + '/' + (loc.protocol || '') : '?'; }); console.log('conexao', JSON.stringify(con));
  await A.p.evaluate(() => { const base = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; gameNow = () => base + ((21.5 - 12 + 24) % 24) / 24 * ESTATE_DAY_MS; });
  const [ex, ey] = await A.p.evaluate(() => { const b = velB('velvet'); return localToWorld(b, 3.6, 7.9); });
  for (const X of [A, B]) console.log('mover', await X.p.evaluate(([x, y]) => { const me = S.players[G.myId]; if (G.me) Object.assign(G.me, { x, y, rx: x, ry: y }); if (me) Object.assign(me, { x, y, lastMv: Date.now() }); return 'G.me=' + !!G.me + ' me=' + !!me + ' myId=' + G.myId + ' net=' + Net.myId + ' players=' + Object.keys(S.players).join('|'); }, [ex, ey]));
  await W(25000);
  const look = p => p.evaluate(() => { const src = Net.isHost ? S.npcs : (G.npcs || {}); const ids = Object.keys(src).filter(id => /^vl/.test(id)).sort(); return { n: ids.length, ids: ids.join(',') }; });
  const a = await look(A.p), bb = await look(B.p);
  console.log('anfitriao ve ' + a.n + ' do veludo; convidado ve ' + bb.n + (a.ids === bb.ids ? ' (mesmos ids)' : '\n  A: ' + a.ids + '\n  B: ' + bb.ids));
  await B.p.screenshot({ path: process.env.TEMP + '/t2c_conv.png' });
  console.log('erros anfitriao: ' + (JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs)));
  console.log('erros convidado: ' + (JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs)));
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
