/* Coliseu, etapa 5: uma luta de gladiadores vista da arquibancada. Fotos em tools/.saida/cl-*.png. Uso: node tools/testa-coliseu4.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-cl-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[e.message.slice(0, 300)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'cl-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    await E(() => { leva(CENTER, CENTER + 60); S.colForca = 2; }); await W(9000);
    const n = await E(() => S.colEv ? S.colEv.ids.length + ' foram, ' + S.colEv.ids.filter(id => S.npcs[id] && S.npcs[id].colAt && S.npcs[id].colAt.fase === 'sentado').length + ' sentados' : 'sem evento'); console.log(n);
    for (let k = 0; k < 30; k++) { if (await E(() => S.colEv && S.colEv.ids.every(id => !S.npcs[id] || !S.npcs[id].colAt || S.npcs[id].colAt.fase === 'sentado'))) break; await W(1500); }
    ok(await E(() => S.colEv && S.colEv.ids.length > 80), 'dia de jogos com público');
    await E(() => { leva(430, 302.2); }); for (let k = 0; k < 60; k++) { if (await E(() => COLI.meta && COLI.meta.every(P => P.foto))) break; await W(500); }
    await E(() => { leva(430, 302.2); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; SCALE = 1.55; });
    await E(() => document.body.classList.remove('semui'));
    const fase = () => E(() => S.colLuta ? S.colLuta.fase : (S.colEv ? 'entre:' + (S.colEv.lutas || 0) : 'nada'));
    const esperaF = async (f, ms) => { for (let t = 0; t < ms; t += 250) { if (f(await fase())) return true; await W(250); } return false; };
    const tirou = {};
    for (const [nome, cond] of [['apostas', f => f === 'apostas'], ['entrada', f => f === 'entra'], ['saudacao', f => f === 'saudacao'], ['luta', f => f === 'luta'], ['clemencia', f => f === 'missio'], ['polegar', f => f === 'decide'], ['fim', f => f === 'sai']]) { const ok1 = await esperaF(cond, 90000); if (!ok1) continue; if (nome === 'luta') await W(4000); if (nome === 'polegar') await W(500); await E(() => { const L = S.colLuta; if (L && L.A) { G.camAt = null; } }); await foto(nome); tirou[nome] = 1; }
    console.log('fotos', JSON.stringify(tirou)); ok(Object.keys(tirou).length >= 5, 'fotos das fases da luta');
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) { } process.exit(0); })();
