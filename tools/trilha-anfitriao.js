/* Trilha no navegador com o jogador sendo o ANFITRIÃO (30/11): herói novo lê o quadro, faz um biscate e precisa passar do passo 2.
   Pegou o defeito em que o cliente do anfitrião trocava o objeto da trilha do servidor e travava no passo 2. Uso: node tools/trilha-anfitriao.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), W = ms => new Promise(r => setTimeout(r, ms));
const PORT = 9971, PROF = process.env.TEMP + '/pt-trreal-' + Date.now();
(async () => {
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROF, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); const errs = [], logs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 160))); p.on('console', m => { if (/trilha/i.test(m.text())) logs.push(m.text().slice(0, 300)); });
  const URL = 'file:///' + path.resolve(__dirname, '..').split(path.sep).join('/') + '/index.html?mundo=TRR' + Date.now().toString(36);
  const entra = async () => { await p.goto(URL, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Novato'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); } await W(5000); };
  const est = async r => console.log(r + ': ' + await p.evaluate(() => { const sp = S.players[G.myId]; return JSON.stringify({ cli: G.trilha && G.trilha.s, srv: sp.feats && sp.feats.tr && { s: sp.feats.tr.s, b: sp.feats.tr.b, g: sp.feats.tr.g, off: sp.feats.tr.off }, jobs: sp.feats && sp.feats.jobs, shifts: sp.feats && sp.feats.shifts, gold: sp.gold, voc: sp.voc, dev: !!sp.dev }); }));
  await entra(); await est('entrou');
  await p.evaluate(() => { const sp = S.players[G.myId]; Object.assign(sp, { x: NOTICE.x, y: NOTICE.y + 1 }); Object.assign(G.me, { x: NOTICE.x, y: NOTICE.y + 1, rx: NOTICE.x, ry: NOTICE.y + 1 }); Net.send({ t: 'job', a: 'board' }); }); await W(2500); await est('quadro');
  await p.evaluate(() => Net.send({ t: 'job', a: 'take', k: 0 })); await W(800);
  for (let i = 0; i < 8; i++) { const ok = await p.evaluate(() => { const sp = S.players[G.myId], J = sp.job; if (!J) return false; const st = J.steps[J.i]; Object.assign(sp, { x: st.x, y: st.y }); Object.assign(G.me, { x: st.x, y: st.y, rx: st.x, ry: st.y }); Net.send({ t: 'job', a: 'step' }); return true; }); if (!ok) break; await W(500); }
  await W(2000); await est('biscate feito');

  await W(1500); await est('depois');
  /* recarrega a página (como o botão Atualizar) */
  await p.evaluate(() => { try { saveChar && saveChar(); } catch (e) { } }); await W(1500);

  console.log('erros: ' + JSON.stringify(errs.slice(0, 5))); console.log('logs: ' + JSON.stringify(logs.slice(0, 5)));
  await b.close(); ed.kill(); })();
