/* Coliseu, etapa 5 partes 3–6: você contra um gladiador, a caçada com feras e as estacas. Fotos em tools/.saida/cx-*.png. Uso: node tools/testa-coliseu5.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-bg-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'bg-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    await E(() => { leva(CENTER, CENTER + 60); S.colForca = 2; S.colGrandesForca = 1; }); await W(9000);
    const n = await E(() => S.colEv ? S.colEv.ids.length + ' foram, ' + S.colEv.ids.filter(id => S.npcs[id] && S.npcs[id].colAt && S.npcs[id].colAt.fase === 'sentado').length + ' sentados' : 'sem evento'); console.log(n);
    for (let k = 0; k < 30; k++) { if (await E(() => S.colEv && S.colEv.ids.every(id => !S.npcs[id] || !S.npcs[id].colAt || S.npcs[id].colAt.fase === 'sentado'))) break; await W(1500); }
    ok(await E(() => S.colEv && S.colEv.ids.length > 80), 'dia de jogos com público');
    await E(() => document.body.classList.remove('semui'));
    await E(() => { const [cx, cz] = colCentro(); leva(cx, cz + COL3.arena[1] + 5.5); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; G.zoomUser = false; SCALE = G.baseScale; });
    const acelera = () => E(() => { const L = S.colLuta; if (!L) return; if (!L.tipo && !L.mont && L.fase === 'luta') L.B.hp = Math.min(L.B.hp, 5); });
    const ate = async (f, ms) => { for (let t = 0; t < ms; t += 250) { await acelera(); if (await E(f)) return true; await W(250); } return false; };
    /* ---- corrida 1: só as casas, vista da arquibancada ---- */
    ok(await ate(() => !!(S.colLuta && S.colLuta.tipo === 'biga'), 300000), 'a corrida de bigas começou');
    await ate(() => S.colLuta && S.colLuta.esp > 0.5, 20000); await foto('monta'); await ate(() => !!document.getElementById('colbbet'), 5000); await foto('apostas');
    await E(() => { const b = document.querySelector('#colbbet [data-k]'); if (b) b.click(); });
    ok(await ate(() => S.colLuta && S.colLuta.fase === 'larga', 30000), 'bigas na linha'); await W(2500); await foto('largada');
    ok(await E(() => !!G.colBiga && G.colBiga.l.length === 5), 'o cliente recebeu as cinco bigas');
    console.log('largada: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow() + ' pre ' + (G.colBiga && G.colBiga.pre))); await ate(() => S.colLuta && S.colLuta.fase === 'corrida', 10000); await W(2600); console.log('corrida: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow())); await foto('reta'); await W(2200); await foto('curva');
    console.log('eu:', await E(() => JSON.stringify({ z: G.me.z, fl: G.me.fl, rx: +G.me.rx.toFixed(1), ry: +G.me.ry.toFixed(1), sz: S.players[G.myId].z })));
    await ate(() => S.colLuta && S.colLuta.tipo === 'biga' && Math.max(...S.colLuta.C.map(c => c.laps)) >= 4, 60000); await foto('meio');
    if (await E(() => S.colLuta && S.colLuta.tipo === 'biga' && S.colLuta.C.some(c => c.out && !c.fora))) await foto('naufragio');
    ok(await ate(() => S.colLuta && S.colLuta.fase === 'honra', 120000), 'a corrida terminou'); await W(1500); await foto('fim');
    console.log('corrida 1:', await E(() => { const L = S.colLuta; return L.C.map(c => c.curto + ':' + (c.out ? 'naufrágio' : c.pos + 'º')).join(', '); }));
    await ate(() => !S.colLuta || S.colLuta.tipo !== 'biga', 20000); await W(1500); await foto('desmonta');
    /* ---- corrida 2: o jogador conduz a sexta biga ---- */
    await E(() => { const me = S.players[G.myId], lan = S.npcs.col_lan; S.colForca = 2; if (S.colLuta) { S.colLuta = null; } S.colEv.fez.biga = 0; S.colEv.proxLuta = now_() + 4000; leva(lan.x - 1, lan.y); for (const q of [G.me, me]) { q.fl = lan.fl || 0; q.fb = lan.fb ?? -1; } me.gold = 5000;
      const cav = Object.values(cvRec().h).find(q => !cvEhEl(q) && q.manada == null) || Object.values(cvRec().h).find(q => !cvEhEl(q)); Object.assign(cav, { dono: estOwner(me), nomeDono: me.name, est: 'solto', atr: 0 }); delete cav.manada; const rc = cvRt(cav); rc.x = cav.x = me.x + 2; rc.y = cav.y = me.y; hostOnClient(G.myId, { t: 'npc', n: 'col_lan', a: 'colbInsc' }); });
    ok(await E(() => S.colEv.insc.biga && S.colEv.insc.biga.length === 1), 'inscrito na corrida');
    ok(await ate(() => !!(S.colLuta && S.colLuta.tipo === 'biga' && S.colLuta.C.some(c => c.pl)), 60000), 'segunda corrida, com o jogador');
    await ate(() => S.colLuta && S.colLuta.fase === 'corrida', 40000);
    const piloto = setInterval(() => { E(() => { const Lu = S.colLuta; if (!Lu || Lu.tipo !== 'biga') return; const me = Lu.C.find(c => c.pl); if (!me) return; const L2 = COLB.L, curva = colbCurva(me.s), vs = COLB.curva[0] + COLB.curva[1] * me.r, fimReta = (me.s < 2 * L2 ? 2 * L2 : 4 * L2 + Math.PI) - me.s, freia = !curva && fimReta < Math.max(0, (me.v * me.v - (vs + 0.3) ** 2) / (2 * COLB.freio)) + 0.9;
      const livre = !Lu.C.some(o => o !== me && !o.out && Math.abs(colbGap(me, o)) < 3.6 && o.r < me.r - 0.3); Net.send({ t: 'colbCtl', a: curva ? (me.v > vs + 0.3 ? -1 : 0) : freia ? -1 : 1, l: curva ? 0 : livre ? -1 : 0 }); }).catch(() => { }); }, 120);
    console.log('antes de conduzir: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow())); await W(3500); console.log('conduzindo: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow() + ' heroi desenhado ' + !!G.me._spr + ' fotos ' + SC3.size)); await foto('conduz1'); await W(2500); await foto('conduz2'); await E(() => { G.zoomUser = true; SCALE = 4.2; }); await W(2500); await foto('perto1'); await W(1300); await foto('perto2'); await W(1900); await foto('perto3'); await W(1500); await foto('perto4'); await E(() => { G.zoomUser = false; SCALE = G.baseScale; });
    await ate(() => S.colLuta && (S.colLuta.fase === 'honra' || S.colLuta.tipo !== 'biga'), 150000); clearInterval(piloto); await W(800); await foto('conduzfim');
    console.log('corrida 2:', await E(() => { const L = S.colLuta; return L && L.C ? L.C.map(c => c.curto + (c.pl ? '(jogador)' : '') + ':' + (c.out ? 'naufrágio' : c.pos + 'º')).join(', ') : 'acabou'; }));
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); process.exit(0); })();
