/* Coliseu, etapa 5 partes 3–6: você contra um gladiador, a caçada com feras e as estacas. Fotos em tools/.saida/cx-*.png. Uso: node tools/testa-coliseu5.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-cm-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'cm-' + (process.env.QUAL ? 'q-' : '') + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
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
    const quadro = () => E(() => new Promise(res => { const t = []; let a = performance.now(), n = 0; const f = () => { const b = performance.now(); t.push(b - a); a = b; if (++n < 90) requestAnimationFrame(f); else { t.sort((x, y) => x - y); res({ med: +t[45].toFixed(1), p90: +t[81].toFixed(1), npcs: Object.keys(G.npcs).length }); } }; requestAnimationFrame(f); }));
    const pecas = async () => { for (let k = 0; k < 240; k++) { if (await E(() => COLI.meta && COLI.meta.every(P => P.foto))) return true; await W(500); } return false; };
    if (process.env.QUAL) await E(q => { SET.quality = q; G.qLevel = null; }, process.env.QUAL); console.log('qualidade', await E(() => qLevelNow()));
    const C0 = await E(() => { const [cx, cz] = colCentro(); return { cx, cz, A: COL3.arena[0], B: COL3.arena[1], b: COL3.b, n: COLI.s1 - COLI.s0 }; }); console.log('assentos', C0.n, 'público', await E(() => S.colEv.ids.length));
    await E((C0) => { leva(C0.cx, C0.cz + C0.b + 9); SCALE = 0.75; }, C0); const t0 = Date.now(); ok(await pecas(), 'todas as peças fotografadas'); console.log('peças', await E(() => COLI.meta.length), 'em', Math.round((Date.now() - t0) / 1000), 's; preparo', await E(() => COLI.ms), 'ms');
    await W(1500); await foto('fora'); console.log('quadro fora (zoom 0.75)', JSON.stringify(await quadro()));
    await E((C0) => { leva(C0.cx - C0.A - 14, C0.cz + C0.b + 4); SCALE = 0.5; }, C0); await W(2500); await foto('longe'); console.log('quadro longe (zoom 0.5)', JSON.stringify(await quadro()));
    await E((C0) => { leva(C0.cx, C0.cz + C0.B + 5.5); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; SCALE = 1.0; }, C0); await W(3000); await foto('arquibancada'); console.log('quadro arquibancada (zoom 1.0)', JSON.stringify(await quadro()));
    await E(() => { SCALE = 1.5; }); await W(2000); await foto('arquibancada15'); console.log('quadro arquibancada (zoom 1.5)', JSON.stringify(await quadro()));
    await E((C0) => { leva(C0.cx, C0.cz + 3); SCALE = 1.0; }, C0); await W(3000); await foto('arena'); console.log('quadro arena (zoom 1.0)', JSON.stringify(await quadro()));
    await E((C0) => { leva(C0.cx, C0.cz - C0.B - 3); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; SCALE = 1.2; }, C0); await W(3000); await foto('norte'); await E(() => { SCALE = 2.6; }); await W(2500); await foto('camarotes'); console.log('quadro camarotes (zoom 2.6, o do jogo)', JSON.stringify(await quadro()));
    console.log('memória das fotos (MP):', await E(() => Math.round(COLI.meta.reduce((a, P) => a + (P.foto ? P.foto.c.width * P.foto.c.height : 0), 0) / 1e6)));
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) { } process.exit(0); })();
