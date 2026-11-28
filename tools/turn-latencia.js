/* Mede a latência (ida e volta) de um canal de dados WebRTC: conexão direta x forçada pelo TURN da lista do js/net.js.
   Dois RTCPeerConnection na mesma página; com 'relay' os pacotes vão até o servidor TURN e voltam (como um jogador
   que só conecta pelo TURN). Também tenta descobrir onde fica o servidor de retransmissão.
   Uso: node tools/turn-latencia.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9831', '--user-data-dir=' + process.env.TEMP + '/pt-prof9831-' + Date.now(), 'about:blank'], { stdio: 'ignore' });
  await W(3000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9831', defaultViewport: null, protocolTimeout: 600000 });
  const p = await b.newPage(); await p.goto('file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html', { waitUntil: 'domcontentloaded' }); await W(4000);
  const out = await p.evaluate(async () => {
    const medir = async (cfg, rotulo) => {
      const a = new RTCPeerConnection(cfg), c = new RTCPeerConnection(cfg);
      a.onicecandidate = e => e.candidate && c.addIceCandidate(e.candidate).catch(() => { }); c.onicecandidate = e => e.candidate && a.addIceCandidate(e.candidate).catch(() => { });
      const ch = a.createDataChannel('ping', { ordered: false, maxRetransmits: 0 });
      c.ondatachannel = e => { e.channel.onmessage = m => e.channel.send(m.data); };
      await a.setLocalDescription(await a.createOffer()); await c.setRemoteDescription(a.localDescription); await c.setLocalDescription(await c.createAnswer()); await a.setRemoteDescription(c.localDescription);
      const aberto = await new Promise(ok => { const t = setTimeout(() => ok(false), 15000); ch.onopen = () => { clearTimeout(t); ok(true); }; });
      if (!aberto) { a.close(); c.close(); return rotulo + ': não conectou em 15 s'; }
      const rtts = []; const pend = {}; ch.onmessage = m => { const t0 = pend[m.data]; if (t0) { rtts.push(performance.now() - t0); delete pend[m.data]; } };
      for (let i = 0; i < 40; i++) { pend[i] = performance.now(); ch.send(String(i)); await new Promise(r => setTimeout(r, 100)); }
      await new Promise(r => setTimeout(r, 1500));
      let via = '?'; try { const st = await a.getStats(); st.forEach(r => { if (r.type === 'candidate-pair' && r.state === 'succeeded' && (r.nominated || r.selected)) { const l = st.get(r.localCandidateId); if (l) via = l.candidateType + ' ' + (l.address || l.ip || '') + ':' + l.port + '/' + l.protocol; } }); } catch (e) { }
      a.close(); c.close(); rtts.sort((x, y) => x - y);
      if (!rtts.length) return rotulo + ': nenhuma resposta';
      const med = rtts[Math.floor(rtts.length / 2)], p90 = rtts[Math.floor(rtts.length * 0.9)];
      return rotulo + ': mediana ' + med.toFixed(0) + ' ms, 90% abaixo de ' + p90.toFixed(0) + ' ms, perdidos ' + (40 - rtts.length) + '/40 (via ' + via + ')';
    };
    const turn = Net.ICE.iceServers.filter(s => [].concat(s.urls).some(u => /^turns?:/.test(u)));
    const res = [await medir({ iceServers: Net.ICE.iceServers.filter(s => !turn.includes(s)) }, 'direta (mesma máquina)')];
    for (const s of turn) for (const u of [].concat(s.urls)) res.push(await medir({ iceServers: [{ urls: u, username: s.username, credential: s.credential }], iceTransportPolicy: 'relay' }, 'só TURN ' + u));
    return res.join('\n');
  });
  console.log(out); await b.close(); ed.kill(); })();
