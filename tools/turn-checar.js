/* Confere se um servidor TURN funciona: abre uma conexão WebRTC que só pode usar o TURN (iceTransportPolicy 'relay')
   e espera um candidato "relay". Uso: node tools/turn-checar.js   (lê a lista ICE de js/net.js) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9821', '--user-data-dir=' + process.env.TEMP + '/pt-prof9821-' + Date.now(), 'about:blank'], { stdio: 'ignore' });
  await W(3000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9821', defaultViewport: null });
  const p = await b.newPage(); await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html', { waitUntil: 'domcontentloaded' }); await W(4000);
  const out = await p.evaluate(async () => { const res = [];
    for (const s of Net.ICE.iceServers.filter(s => [].concat(s.urls).some(u => /^turns?:/.test(u)))) for (const u of [].concat(s.urls)) {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: u, username: s.username, credential: s.credential }], iceTransportPolicy: 'relay' }); pc.createDataChannel('t');
      const got = await new Promise(async ok => { const t = setTimeout(() => ok(null), 10000); pc.onicecandidate = e => { if (e.candidate && / typ relay/.test(e.candidate.candidate)) { clearTimeout(t); ok(e.candidate.candidate.split(' ').slice(4, 6).join(':')); } }; await pc.setLocalDescription(await pc.createOffer()); });
      pc.close(); res.push((got ? 'OK   ' : 'FALHA') + ' ' + u + (got ? '  -> retransmissão em ' + got : '  (nenhum candidato relay em 10 s)')); }
    return res.join('\n') || 'nenhum servidor TURN na lista'; });
  console.log(out); await b.close(); ed.kill(); })();
