/* Coliseu, etapa 5 partes 3–6: você contra um gladiador, a caçada com feras e as estacas. Fotos em tools/.saida/cx-*.png. Uso: node tools/testa-coliseu5.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-nq-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 700)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'nq-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    await E(() => { leva(CENTER, CENTER + 60); if (S.colEv) { S.colLuta = null; colTermina(now_()); } S.colNauForca = 1; S.colForca = 2; }); await W(9000);
    for (let k = 0; k < 30; k++) { if (await E(() => S.colEv && S.colEv.ids.every(id => !S.npcs[id] || !S.npcs[id].colAt || S.npcs[id].colAt.fase === 'sentado'))) break; await W(1500); }
    ok(await E(() => S.colEv && S.colEv.nau === 1), 'dia de naumaquia'); await E(() => document.body.classList.remove('semui'));
    await E(() => { const [cx, cz] = colCentro(); leva(cx, cz + COL3.arena[1] + 5.5); for (const q of [G.me, S.players[G.myId]]) { q.fl = 1; q.fb = COLI.bi; } COLI.prev = null; G.zoomUser = false; SCALE = G.baseScale; S.players[G.myId].gold = 5000; });
    const ate = async (f, ms) => { for (let t = 0; t < ms; t += 250) { if (await E(f)) return true; await W(250); } return false; };
    await E(() => { const E0 = S.colEv; if (S.colLuta && S.colLuta.tipo === 'nau') colnManda(S.colLuta, true); S.colLuta = null; Object.assign(E0, { nauN: 0, nauV: [0, 0], mar: 0, marFim: 0, proxLuta: 0 }); E0.insc.nau = []; G.colMar = null; G.colNau = null; });   /* o programa do dia recomeça com a câmera já no lugar */
    await E(() => { const v = visitorTick; visitorTick = function (n, ...a) { if (!n.stops && !window.__vt) window.__vt = n.id + '|' + n.kind + '|' + Object.keys(n).join(','); return v.call(this, n, ...a); }; });
    ok(await ate(() => !!(G.colMar && G.colMar.on), 60000), 'a água chegou ao cliente'); console.log('antes da água: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow())); await W(4500); console.log('enchendo: fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow())); await foto('enche');
    ok(await ate(() => !!(S.colLuta && S.colLuta.tipo === 'nau'), 60000), 'primeira batalha'); await W(4000); await foto('apostas');
    ok(await ate(() => S.colLuta && S.colLuta.fase === 'batalha', 30000), 'remos na água'); await W(3500); await foto('largada'); ok(await E(() => !!G.colNau && G.colNau.l.length === 4), 'o cliente recebeu os barcos');
    console.log('fps', await E(() => Math.round(G.fps) + ' nivel ' + qLevelNow()));
    await E(() => { G.zoomUser = true; SCALE = 3.6; }); await W(4000); await foto('perto1'); await W(3000); await foto('perto2');
    if (await ate(() => S.colLuta && S.colLuta.tipo === 'nau' && S.colLuta.boats.some(b => b.ab), 40000)) { await W(900); await foto('abordagem'); }
    if (await ate(() => S.colLuta && S.colLuta.tipo === 'nau' && S.colLuta.boats.some(b => b.st === 'afunda'), 40000)) { await W(1300); await foto('afunda'); }
    await E(() => { G.zoomUser = false; SCALE = G.baseScale; }); await ate(() => S.colLuta && S.colLuta.fase === 'fim', 120000); await W(1200); await foto('fim1');
    console.log('batalha 1:', await E(() => { const L = S.colLuta; return L ? L.vencedor + ' ' + L.boats.map(b => (b.f ? 'C' : 'N') + ':' + b.st + '/' + b.crew + '/' + b.casco).join(' ') : '-'; }));
    /* ---- segunda batalha: o jogador de capitão ---- */
    await E(() => { const me = S.players[G.myId], lan = S.npcs.col_lan; leva(lan.x - 1, lan.y); for (const q of [G.me, me]) { q.fl = lan.fl || 0; q.fb = lan.fb ?? -1; } hostOnClient(G.myId, { t: 'npc', n: 'col_lan', a: 'colnCap' }); });
    ok(await E(() => S.colEv.insc.nau.length === 1), 'inscrito de capitão'); ok(await ate(() => !!(S.colLuta && S.colLuta.tipo === 'nau' && S.colLuta.boats.some(b => b.cap)), 60000), 'segunda batalha com o jogador'); await ate(() => S.colLuta && S.colLuta.fase === 'batalha', 30000);
    const piloto = setInterval(() => { E(() => { const Lu = S.colLuta; if (!Lu || Lu.tipo !== 'nau') return; const b = Lu.boats.find(q => q.cap); if (!b || b.st !== 'ok') return; let al = null, da = 1e9; for (const o of Lu.boats) if (o.f !== b.f && o.st === 'ok') { const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < da) { da = d; al = o; } } if (!al) return; const dth = colnAng(Math.atan2(al.z - b.z, al.x - b.x) - b.th); Net.send({ t: 'colnCtl', a: 1, l: dth > 0.12 ? 1 : dth < -0.12 ? -1 : 0, d: 0 }); }).catch(() => { }); }, 120);
    await W(2500); await foto('capitao1'); await E(() => { G.zoomUser = true; SCALE = 3.0; }); await W(2200); await foto('capitao2'); await W(2500); await foto('capitao3'); await W(3000); await foto('capitao4'); await E(() => { G.zoomUser = false; SCALE = G.baseScale; });
    await ate(() => !S.colLuta || S.colLuta.fase === 'fim', 130000); clearInterval(piloto); await W(800); await foto('fim2');
    console.log('batalha 2:', await E(() => { const L = S.colLuta; return L ? L.vencedor + ' ' + L.boats.map(b => (b.f ? 'C' : 'N') + ':' + b.st + '/' + b.crew + '/' + b.casco).join(' ') : '-'; }));
    console.log('visitante sem roteiro:', await E(() => window.__vt || 'nenhum'));
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); process.exit(0); })();
