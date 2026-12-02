/* Simulação da cidade, etapa A (02/12), no navegador de verdade: anfitrião + convidado; mata um morador, grava uma opinião,
   enche o localStorage até o mundo não caber (fica só no IndexedDB), "Atualizar e reabrir"; confere que o mundo, o morto
   e a opinião voltaram; depois faz chegar o substituto e confere o nome novo no convidado. Uso: node tools/reabrir-sim.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const URL0 = 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html';
const CODE = 'TRS' + Date.now().toString(36).toUpperCase().slice(-5);
async function open(port, name) {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-prof' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
  const rec = t => { if (/Tracking|GPU stall|WebGL|PeerJS/.test(t)) return; const k = t.slice(0, 140); errs[k] = (errs[k] || 0) + 1; };
  p.on('pageerror', e => rec('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') rec(m.type() + ' ' + m.text()); });
  await p.goto(URL0, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  return { ed, b, p, errs, name };
}
const inWorld = X => X.p.evaluate(() => !!(typeof G !== 'undefined' && G.started && G.me)).catch(() => false);
const waitWorld = async (X, s) => { for (let k = 0; k < s; k++) { if (await inWorld(X)) return true; await W(1000); } return false; };
const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t);
(async () => {
  const A = await open(9811, 'Anfitriao'), B = await open(9812, 'Convidado');
  try {
    await A.p.evaluate(c => { document.getElementById('name').value = 'Anfitriao'; bodyPick(0); devGate(() => realmCreate({ name: 'Reino da Simulacao', code: c })); }, CODE);
    ok(await waitWorld(A, 150), 'anfitrião no mundo');
    await B.p.evaluate(c => { document.getElementById('name').value = 'Convidado'; bodyPick(0); devGate(() => realmJoin(c)); }, CODE);
    ok(await waitWorld(B, 150), 'convidado no mundo'); await W(5000);
    ok(await A.p.evaluate(() => HOSTSTORE.idbOk), 'o anfitrião grava no IndexedDB');
    const mark = 'm' + Date.now();
    const r0 = await A.p.evaluate(m => { S.estate.testeSim = m; const n = S.npcs.st_saw, t = S.npcs.st_mine, me = S.players[Net.myId]; memAdd(t, me, 'assault'); npcDie(n, me);
      /* enche o localStorage até o mundo não caber mais */
      let i = 0; for (const tam of [200000, 20000, 2000, 200, 20]) { const junk = 'x'.repeat(tam); try { for (let k = 0; k < 400; k++, i++) localStorage.setItem('lixo-teste-' + i, junk); } catch (e) { } } S.estate.lixo = 'y'.repeat(30000); estateSave();
      return { op: opOf(t, me), lsFull: !!HOSTSTORE.lsFull, junk: i, lsTemMundo: localStorage.getItem(HOSTSTORE.pre + ESTATE_KEY) != null }; }, mark);
    ok(r0.lsFull && !r0.lsTemMundo, 'localStorage cheio (' + r0.junk + ' blocos): o mundo ficou só no IndexedDB');
    await W(1500);
    for (const X of [A, B]) await X.p.evaluate(() => { window.__antesDaRecarga = 1; });
    await A.p.evaluate(() => { reopenBanner('v9.9.9'); document.querySelector('#reopen button').click(); });
    await W(8000); ok(await waitWorld(A, 150), 'anfitrião voltou'); ok(await waitWorld(B, 150), 'convidado voltou'); await W(6000);
    const rA = await A.p.evaluate(() => { const me = S.players[Net.myId]; return { recarregou: !window.__antesDaRecarga, mark: S.estate.testeSim, dead: !!(S.npcs.st_saw && S.npcs.st_saw.dead && S.npcs.st_saw.simGone), op: opOf(S.npcs.st_mine, me), idb: HOSTSTORE.idbOk, info: simSalvoInfo() }; });
    ok(rA.recarregou && rA.mark === mark, 'o mundo voltou do IndexedDB (marca igual)');
    ok(rA.dead, 'o Serrador continua morto depois de reabrir');
    ok(rA.op === r0.op && rA.op < 0, 'a opinião da testemunha voltou (' + rA.op + ')');
    console.log('     salvo: ' + JSON.stringify(rA.info));
    ok(await B.p.evaluate(() => !G.npcs.st_saw), 'o convidado não vê o morto da sessão anterior');
    /* substituto: adianta a morte em 3 dias */
    await A.p.evaluate(() => { S.estate.mortos.st_saw.t -= 3 * ESTATE_DAY_MS; S.simT = 0; });
    await W(9000);
    const nm = await A.p.evaluate(() => S.npcs.st_saw && !S.npcs.st_saw.dead ? S.npcs.st_saw.name : null);
    ok(nm && nm !== 'Bruno Serra, o Serrador', 'chegou o substituto no anfitrião (' + nm + ')');
    const bn = await B.p.evaluate(() => G.npcs.st_saw ? { n: G.npcs.st_saw.name, g: G.nsub && G.nsub.st_saw } : null);
    ok(bn && bn.n === nm && bn.g === 1, 'o convidado vê o substituto com o nome novo e rosto novo (' + JSON.stringify(bn) + ')');
    const dump = await A.p.evaluate(() => new Promise(r => hsDump(HOSTSTORE.pre, k => { const e = k[ESTATE_KEY] || ''; hsImport('nae-w-wtesteimp:', k, okI => hsDump('nae-w-wtesteimp:', k2 => r({ tem: !!e, mark: e.includes(S.estate.testeSim), imp: okI && k2[ESTATE_KEY] === e }))); })));
    ok(dump.tem && dump.mark, 'exportar lê o mundo do IndexedDB (vai inteiro para o arquivo)');
    ok(dump.imp, 'importar grava o mundo no IndexedDB e ele volta igual');
    await A.p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('lixo-teste-')) localStorage.removeItem(k); });
    console.log('erros anfitriao:', JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs));
    console.log('erros convidado:', JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs));
  } catch (e) { console.log('FAIL exceção: ' + e.message); }
  for (const X of [A, B]) { try { await X.b.close(); } catch (e) { } X.ed.kill(); } })();
