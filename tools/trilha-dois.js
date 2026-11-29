/* Dois clientes e a trilha dos 30 minutos (29/11): o anfitrião é um VETERANO (cavaleiro de nível 10 salvo no navegador)
   e o convidado é um personagem NOVO (plebeu). Confere: o veterano não vê a trilha; o novato vê o painel no passo 1 com o
   marcador; ao abrir o quadro, passa para o passo 2; "Já conheço o jogo" esconde o painel e "Reabrir" (Jornada) traz de
   volta; erros no console dos dois. Foto do convidado em %TEMP%/trilha_novato.png.   Uso: node tools/trilha-dois.js */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms));
const ROOM = 'TTRI' + Date.now().toString(36).toUpperCase().slice(-6);
async function open(port, name, vet) {
  const ed = cp.spawn((process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'), ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + port, '--user-data-dir=' + process.env.TEMP + '/pt-tri' + port + '-' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + port, defaultViewport: null, protocolTimeout: 6000000 });
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); const errs = {};
  const rec = t => { if (/Tracking|GPU stall|WebGL|PeerJS/.test(t)) return; const k = t.slice(0, 120); errs[k] = (errs[k] || 0) + 1; };
  p.on('pageerror', e => rec('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn' || m.type() === 'warning') rec(m.type() + ' ' + m.text()); });
  await p.goto('file:///' + require('path').resolve(__dirname, '..').split(require('path').sep).join('/') + '/index.html' + '?mundo=' + ROOM, { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
  if (vet) await p.evaluate(n => { const all = loadChars(); all[charKey(n, 'knight')] = { name: n, cls: 'knight', lvl: 10, xp: 0, gold: 500, pots: { hp: 3, mp: 2, band: 3 }, inv: {}, quests: {}, qdone: {}, feats: {}, prof: {}, t: Date.now() }; localStorage.setItem(SAVE_KEY, JSON.stringify(all)); }, name);
  await p.evaluate(n => { document.getElementById('name').value = n; bodyPick(0); devGate(() => enterWorld()); }, name);
  for (let k = 0; k < 400; k++) { const r = await p.evaluate(() => !!G.started && !document.getElementById('prebake')); if (r) break; await W(1000); }
  return { ed, b, p, errs };
}
const painel = p => p.evaluate(() => { const d = document.getElementById('trilha'); return { visivel: !!(d && !d.classList.contains('hidden')), passo: G.trilha ? G.trilha.s : null, off: G.trilha ? G.trilha.off : null, alvo: !!(G.trilha && G.trilha.alvo), voc: G.me && G.me.voc, lvl: G.me && G.me.lvl, texto: d ? d.innerText.slice(0, 80).replace(/\n/g, ' / ') : '' }; });
(async () => {
  const A = await open(9793, 'Veterano', true); await W(3000);
  const B = await open(9794, 'Novato' + Date.now().toString(36).slice(-3), false); await W(9000);
  console.log('conexão: anfitrião=' + await A.p.evaluate(() => Net.isHost) + ' · jogadores ' + await A.p.evaluate(() => Object.keys(S.players).length));
  console.log('veterano: ' + JSON.stringify(await painel(A.p)));
  console.log('novato:   ' + JSON.stringify(await painel(B.p)));
  /* o novato vai ao quadro e abre */
  await B.p.evaluate(() => { const me = G.me; Object.assign(me, { x: NOTICE.x + 1, y: NOTICE.y + 1, rx: NOTICE.x + 1, ry: NOTICE.y + 1 }); Net.send({ t: 'move', x: me.x, y: me.y, z: 0, dir: 0 }); });
  await W(1500); await B.p.evaluate(() => Net.send({ t: 'job', a: 'board' })); await W(3500);
  console.log('novato depois do quadro: ' + JSON.stringify(await painel(B.p)));
  await B.p.evaluate(() => { const j = document.getElementById('jobboard'); if (j) j.classList.add('hidden'); });
  await W(1500); await B.p.screenshot({ path: process.env.TEMP + '/trilha_novato.png' });
  await B.p.evaluate(() => document.querySelector('#trilha [data-tr="pular"]').click()); await W(2500);
  console.log('novato depois de "Já conheço o jogo": ' + JSON.stringify(await painel(B.p)));
  await B.p.evaluate(() => { togglePanel('journal', true); }); await W(1200);
  const reab = await B.p.evaluate(() => { const b = document.querySelector('#journal-trilha [data-tr="reabrir"]'); if (b) b.click(); return !!b; }); await W(2500);
  console.log('botão Reabrir na Jornada: ' + reab + ' · depois: ' + JSON.stringify(await painel(B.p)));
  console.log('veterano no fim: ' + JSON.stringify(await painel(A.p)));
  console.log('erros anfitrião: ' + (JSON.stringify(A.errs) === '{}' ? 'nenhum' : JSON.stringify(A.errs)));
  console.log('erros convidado: ' + (JSON.stringify(B.errs) === '{}' ? 'nenhum' : JSON.stringify(B.errs)));
  for (const X of [A, B]) { await X.b.close(); X.ed.kill(); } })();
