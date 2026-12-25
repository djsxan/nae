/* O herói com cada roupa de trabalho (uniformes 1 a 7), nas três vocações, dentro do jogo. Uso: node tools/testa-uniforme.js   Foto em tools/.saida/un-*.png */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  const perfil = process.env.TEMP + '/pt-un-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9998', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9998', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 400)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a);
  try {
    await p.goto('file:///' + R + '/index.html?mundo=UN' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let i = 0; i < 600; i++) { if (await E(() => G.started && G.me && !document.getElementById('prebake'))) break; await W(100); }
    await E(() => { G.zoomUser = true; SCALE = G.baseScale; G.devTime = 'day'; const me = S.players[G.myId]; if (typeof tvFim === 'function') tvFim(me, 1); jobMsg(me, { t: 'job', a: 'take', type: 'sweep' }); }); await W(2500);
    console.log('estado', await E(() => { const e = G.me, q = S.players[G.myId], P = {}; for (const k of ['cls', 'skin', 'color', 'uniCor', 'fx', 'hp', 'inv', 'buff', 'aura', 'ap', 'stb']) P[k] = e[k]; P.uni = q.uni; return JSON.stringify(P); }));
    const url = await E(() => {
      const c = document.createElement('canvas'), nomes = ['knight', 'archer', 'mage']; c.width = 8 * 220; c.height = 3 * 330; const x = c.getContext('2d'); x.fillStyle = '#54606a'; x.fillRect(0, 0, c.width, c.height); const inf = [];
      nomes.forEach((cls, j) => { for (let u = 0; u < 8; u++) { const s = heroSprite3D(cls, G.me.cls === cls ? G.me.skin : { knight: 'iron', archer: 'scout', mage: 'adept' }[cls], G.me.color, { dir: 1, walk: -1, uni: u || undefined }); const im = s && (s.c || s); if (!im || !im.width) { inf.push(cls + u + ' sem imagem ' + Object.keys(s || {})); continue; } const k = Math.min(215 / im.width, 325 / im.height); x.drawImage(im, u * 220, j * 330, im.width * k, im.height * k); } });
      window.__inf = inf; return c.toDataURL(); });
    require('fs').writeFileSync(O + 'un-todos.png', Buffer.from(url.split(',')[1], 'base64')); console.log(await E(() => window.__inf.join('\n')));
    await p.screenshot({ path: O + 'un-varrer.png', clip: { x: 660, y: 240, width: 600, height: 600 } });
    await E(() => jobMsg(S.players[G.myId], { t: 'job', a: 'quit' })); await W(1500); await p.screenshot({ path: O + 'un-depois.png', clip: { x: 660, y: 240, width: 600, height: 600 } });
  } catch (e) { console.log('FAIL', e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
