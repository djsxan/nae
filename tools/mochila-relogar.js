const puppeteer = require('c:/Users/disss/eldmar-online/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9981, ROOT = 'c:/Users/disss/eldmar-online';
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + PORT + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  try { const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); const mundo = 'PK' + Date.now().toString(36); p.on('dialog', d => d.accept().catch(() => { }));
    const entra = async () => { await p.goto('file:///' + ROOT + '/index.html?mundo=' + mundo, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
      await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
      for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); } await W(5000); };
    const ve = () => p.evaluate(() => { const A = loadChars(), sv = A[String(G.me.name).toLowerCase() + '|plebeu'] || A[charKey(G.me.name, G.me.cls)] || {}; return JSON.stringify({ me: G.me.pk, pkd: G.me.pkd, srv: S.players[G.myId].pk, salvo: sv.pk, temPk: 'pk' in sv, cls: G.me.cls, chosen: chosenClass, voc: G.me.voc, lvl: G.me.lvl, trav: (S.players[G.myId].feats.trav || {}).s, eqSalvo: !!sv.eq, poc: G.me.poc, inv: Object.keys(G.me.inv || {}).filter(k => /^pk_/.test(k)) }); });
    await entra(); console.log('1 entrada nova  ', await ve());
    for (const [sz, sk] of [['couro', 'mar'], ['armacao', 'estrela'], ['cinto', 'rustico']]) {
      await p.evaluate((sz, sk) => { const q = S.players[G.myId]; q.pk = { sz, sk }; sendStat(q); }, sz, sk); await W(2500); console.log('  pus ' + sz + '/' + sk + ' ', await ve());
      await entra(); console.log('  depois de relogar', await ve()); }
    /* trocar pela mochila dobrada, como o jogador faz */
    await p.evaluate(() => { const q = S.players[G.myId]; q.inv.pk_viajante_mata = 1; sendStat(q); Net.send({ t: 'use', k: 'pk_viajante_mata' }); }); await W(3500); console.log('  usei dobrada   ', await ve());
    await entra(); console.log('  depois de relogar', await ve());
    /* largar a mochila no chão e sair */
    await p.evaluate(() => Net.send({ t: 'pack' })); await W(4000); console.log('  larguei        ', await ve());
    await entra(); console.log('  depois de relogar', await ve());
  } finally { await b.close().catch(() => { }); ed.kill(); } })();
