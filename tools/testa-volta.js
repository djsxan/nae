/* Lista 37 (v1.329) no navegador: sair e voltar ao lugar exato (recarregando a página) e o baú da Herdade no modo construção. Uso: node tools/testa-volta.js */
const R = require('path').resolve(__dirname, '..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9979', '--user-data-dir=' + process.env.TEMP + '/pt-vol' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9979', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 }); p.on('dialog', d => d.accept().catch(() => { }));
  const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 200)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 200)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), url = 'file:///' + R + '/index.html?mundo=V329' + Date.now().toString(36);
  const entra = async () => { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000); await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); });
    for (let k = 0; k < 1500; k++) { if (await E(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(200); } await W(5000); };
  const vai = (x, y, fl, fb) => E((x, y, fl, fb) => { const me = S.players[G.myId]; Object.assign(me, { x, y, z: 0, fl, fb }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl, fb }); }, x, y, fl || 0, fb ?? -1), onde = () => E(() => ({ x: G.me.x, y: G.me.y, fl: G.me.fl || 0, sx: S.players[G.myId].x, sy: S.players[G.myId].y }));
  try {
    await entra(); await E(() => { const me = S.players[G.myId]; if (typeof tvFim === 'function' && typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); saveChar(); });
    const alvos = await E(() => { const L = []; for (let x = 600; x < 625 && L.length < 1; x++) if (canStandZ(x + 0.31, 646.27, 0, 0.2, 0, -1) && WORLD.bld[646 * MAP_W + x] < 0) L.push([x + 0.31, 646.27, 0, -1]); const bi = BUILDINGS.findIndex(q => q && /Borin/.test(q.name || '')), q = BUILDINGS[bi]; for (let x = q.x + 0.6; x < q.x + q.w && L.length < 2; x += 0.4) for (let y = q.y + 0.6; y < q.y + q.h; y += 0.4) if (canStandZ(x, y, 0, 0.2, 1, bi)) { L.push([x, y, 1, bi]); break; } return L; });
    for (const A of alvos) { await vai(...A); await W(1500); const antes = await onde(); await E(() => saveChar()); await entra(); const d = await onde(), dist = Math.hypot(d.x - antes.x, d.y - antes.y); ok(dist < 0.15 && d.fl === antes.fl, 'recarregou e voltou a ' + dist.toFixed(3) + ' casa do lugar, andar ' + d.fl + ' (' + antes.x.toFixed(2) + ', ' + antes.y.toFixed(2) + ')'); }
    await p.screenshot({ path: O + 'v329-volta.png' });
    /* baú da Herdade no modo construção */
    await E(() => { const me = S.players[G.myId], H = hdRec(); H.dono = estOwner(me); H.nomeDono = me.name; H.passo = 5; H.alas = H.alas || {}; H.alas.maq = 1; H.bau = { log: 60, ore: 40, rope: 12, sem_linho: 8, wheat: 14, enxada: 1, regador: 1, stone: 50, plank: 20 }; me.inv = {}; hdApply(); hd9Apply(); hdSync(); if (typeof hd9Sync === 'function') hd9Sync(); sendStat(me); });
    const q = await E(() => { for (let y = 636; y < 644; y++) for (let x = 615; x < 634; x++) if (canStandZ(x + 0.5, y + 0.5, 0, 0.2, 0, -1) && WORLD.bld[y * MAP_W + x] < 0) return [x + 0.5, y + 0.5]; }); await vai(...q); await W(3500);
    ok(await E(() => G.hd && G.hd.bau && G.hd.bau.log === 60 && !Object.keys(G.me.inv || {}).length), 'a tela conhece o baú sem abrir nada, com a mochila vazia');
    for (const aba of ['sem', 'maq']) { await E(a => { hd7Abrir(); G.hdB.aba = a; hd7Barra(); }, aba); await W(3500); await p.screenshot({ path: O + 'v329-' + aba + '.png' }); }
    ok(await E(() => hd7Itens().some(i => i.tipo === 'semear' && /no baú/.test(i.custo)) && hd7Itens().some(i => i.tipo === 'peca' && hd7Tem(i.need))), 'as fichas contam o baú e há máquina que dá para fazer');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
