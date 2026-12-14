/* Cocheiro na carroça da Herdade, no navegador (v1.331, lista 37): senta ao lado do dono e conduz o cavalo.
   Fotos em tools/.saida/v331-*.png. Uso: node tools/testa-cocheiro-hd.js (só com a placa de vídeo livre) */
const R = require('path').resolve(__dirname, '..').split('\\').join('/'), puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9984', '--user-data-dir=' + process.env.TEMP + '/pt-cch' + Date.now(), '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9984', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 300)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'v331-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=V331' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); me.gold = 20000; sendStat(me); document.querySelectorAll('#trilha,#chat,#chatlog').forEach(e => { e.style.visibility = 'hidden'; }); G.devTime = 'day'; SCALE = 2.2; G.zoomUser = true;
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); };
      const st = cvEstabulo(); leva(st.x, st.y); cvMsg(me, { a: 'comprar', pel: 'baio' }); const h = cvSolto(me), r = cvRt(h), v = cchLugares().find(q => /Vila/.test(q.n)), s = cocVaga(v.x, v.y, 14); leva(s.x, s.y); Object.assign(r, { x: s.x, y: s.y, susto: 0 }); cvMsg(me, { a: 'montar' });
      const H = hdRec(), R = hd6Rec(); H.dono = estOwner(me); H.nomeDono = me.name; R.cav = [h.id]; R.puxa = estOwner(me); hd6Sync(); }); await W(4000);
    ok(await E(() => !!(G.cav && G.cav.id) && cavPuxaEu()), 'montado, com a carroça atrelada'); await E(() => document.querySelectorAll('.gpanel .gp-x').forEach(b => { if (/Estábulo/i.test(b.parentNode.textContent)) b.click(); })); await W(400); await foto('hd-antes');
    await E(() => cchAbre()); ok(await espera(() => !!document.querySelector('#cochpainel'), 5), 'o painel abre'); await foto('hd-painel');
    await E(() => [...document.querySelectorAll('#cochpainel [data-l]')].find(x => /Porto/.test(x.textContent)).click()); await W(300); await E(() => document.querySelector('#cochpainel [data-a=vai]').click());
    ok(await espera(() => Object.keys(S.cvCarN).length > 0, 60), 'ele vem a pé e senta ao lado'); await W(1500); await foto('hd-sentado');
    ok(await espera(() => !!(G.cav.auto && G.cav.auto.cch), 10), 'assume as rédeas'); const a = await E(() => [G.me.x, G.me.y]); await W(8000); const z = await E(() => [G.me.x, G.me.y]); ok(Math.hypot(z[0] - a[0], z[1] - a[1]) > 8, 'andou ' + Math.hypot(z[0] - a[0], z[1] - a[1]).toFixed(1) + ' casas em 8 s'); await foto('hd-estrada');
    ok(await espera(() => !cchDo(S.players[G.myId]), 240), 'chega e devolve as rédeas'); await W(1500); await foto('hd-chegada'); const q0 = await E(() => [G.me.x, G.me.y]); await W(3000); const q1 = await E(() => [G.me.x, G.me.y]); ok(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) < 0.3, 'fica parado na chegada'); console.log('fim', JSON.stringify(await E(() => [G.me.x, G.me.y, !!G.cav.auto, Object.keys(S.cvCarN).length])));
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); process.exit(0); })();
