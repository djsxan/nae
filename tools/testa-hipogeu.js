/* Coliseu, etapa 5 partes 3–6: você contra um gladiador, a caçada com feras e as estacas. Fotos em tools/.saida/cx-*.png. Uso: node tools/testa-coliseu5.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-hp-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'hp-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    await E(() => { S.colForca = 0; if (S.colEv) { S.colLuta = null; colTermina(now_()); } const [cx, cz] = colCentro(); window.desce = (hx, hz, sc) => { leva(cx + hx, cz + hz); for (const q of [G.me, S.players[G.myId]]) { q.fl = -1; q.fb = COLI.bi; } COLI.prev = null; G.zoomUser = true; SCALE = sc; }; desce(-COL3.hipo.xe + 4, 0.2, 2.6); S.players[G.myId].gold = 500; });
    for (let i = 0; i < 60; i++) { await W(500); if (await E(() => COLI.metaSub && COLI.metaSub.every(P => P.foto))) break; } await W(4000);
    ok(await E(() => !!S.npcs.col_bes && !!G.npcs.col_bes), 'o bestiário está no subsolo'); await E(() => document.body.classList.remove('semui')); await W(1500); await foto('bestiario');
    await E(() => { desce(colhJaulas()[3], -0.3, 3.0); }); await W(5000); await foto('semguia'); ok(await E(() => !!document.getElementById('colhcard')), 'o cartão aparece na frente da grade');
    await E(() => { const b = S.npcs.col_bes; desce(b.x - colCentro()[0] + 1, 0.3, 3.0); }); await W(800); await E(() => hostOnClient(G.myId, { t: 'npc', n: 'col_bes', a: 'colhPasse' })); await W(600);
    await E(() => { const d = document.querySelector('.npc-dialog,[id*=npc]'); }); await E(() => { desce(colhJaulas()[3], -0.3, 3.0); }); await W(9000); await E(() => { const x = [...document.querySelectorAll('button')].find(b => /Fechar|✕/.test(b.textContent) && b.offsetParent); });
    ok(await E(() => G.colHip && G.colHip.passe === 1), 'passeio pago'); await foto('jaula'); ok(await E(() => { const b = document.querySelector('#colhcard [data-f]'); if (b) b.click(); return !!b; }), 'botão de alimentar'); await W(2500); await foto('come');
    ok(await E(() => !!(G.colHip && G.colHip.fed[3])), 'a fera foi alimentada');
    await E(() => { desce(colhJaulas()[8], -0.3, 2.2); }); await W(6000); await foto('corredor');
    await E(() => { const b = S.npcs.col_bes; desce(b.x - colCentro()[0] + 1, 0.3, 2.4); }); await W(800); await E(() => hostOnClient(G.myId, { t: 'npc', n: 'col_bes', a: 'colhBico' })); await W(800);
    const prim = await E(() => G.colHip && G.colHip.bico ? G.colHip.bico[0] : -1); ok(prim >= 0, 'bico de tratador começou'); await E((k) => { desce(colhJaulas()[k] + 1.7, 0.1, 2.4); }, prim); await W(5000); await foto('bico');
    console.log('fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow()));
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); process.exit(0); })();
