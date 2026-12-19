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
  const look = p => p.evaluate(() => { const src = Net.isHost ? S.npcs : (G.npcs || {}); const ids = Object.keys(src).filter(id => /^vl/.test(id)).sort(); return { n: ids.length, ids: ids.join(',') }; });
  let a, bb, igual = 0; for (const t0 = Date.now(); Date.now() - t0 < 40000;) { [a, bb] = await Promise.all([look(A.p), look(B.p)]); if (a.n > 20 && a.ids === bb.ids) { if (++igual >= 5) break; } else igual = 0; await W(1000); }
  if (igual < 5) { console.log('FAIL o convidado não vê os mesmos moradores que o anfitrião'); process.exitCode = 1; }
  console.log('anfitriao ve ' + a.n + ' do veludo; convidado ve ' + bb.n + (a.ids === bb.ids ? ' (mesmos ids)' : '\n  A: ' + a.ids + '\n  B: ' + bb.ids));
  if (process.env.VEL) {   /* VEL=1: o convidado manda ações do velMsg pela rede (menu da Mirela, bebida, companhia) e confere o que volta */
    await B.p.evaluate(() => { window.__rx = []; const o = clientOnServer; clientOnServer = function (m) { try { if (m && /^vel|^vl|^npc$|^anim$|^pstat$/.test(m.t)) __rx.push(m.t + (m.t === 'anim' && m.txt ? ':' + m.txt.slice(0, 40) : '')); } catch (e) { } return o.apply(this, arguments); }; });
    const ir = id => A.p.evaluate((id, bid) => { const n = S.npcs[id], q = S.players[bid]; if (!n || !q) return 'sem ' + id; Object.assign(q, { x: n.x + 0.6, y: n.y, fl: n.fl || 0, fb: n.fb ?? -1, gold: 2000, lastMv: Date.now() }); sendStat(q); return 'ok'; }, id, B.id);
    B.id = await B.p.evaluate(() => G.myId);
    for (const [id, m] of [['vl_mirela', { t: 'vel', a: 'talk', id: 'vl_mirela' }], ['vl_jade', { t: 'vel', a: 'wine' }], ['vl_lis', { t: 'vel', a: 'company', id: 'vl_lis' }]]) {
      const r = await ir(id); await W(1500); await B.p.evaluate(m => { __rx.length = 0; Net.send(m); }, m); await W(2500);
      const rx = await B.p.evaluate(() => __rx.slice()), ouro = await A.p.evaluate(bid => S.players[bid] && S.players[bid].gold, B.id);
      console.log('vel ' + m.a + ' (' + r + ') -> convidado recebeu: ' + ([...new Set(rx)].join(', ') || 'nada') + ' · ouro no servidor ' + ouro); } }
  await B.p.screenshot({ path: process.env.TEMP + '/t2c_conv.png' });
  console.log('erros anfitriao: ' + (JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs)));
  console.log('erros convidado: ' + (JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs)));
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
