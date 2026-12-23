/* Coliseu, etapa 3 parte 2: níveis (subir a arquibancada, vomitórios, corredores) e a altura de desenho. Fotos em tools/.saida/cn-*.png. Uso: node tools/testa-coliseu2.js */
const R = 'C:/Users/disss/eldmar-online', puppeteer = require(R + '/tools/node_modules/puppeteer-core'), cp = require('child_process'), fs = require('fs'), W = ms => new Promise(r => setTimeout(r, ms)), O = R + '/tools/.saida/';
(async () => {
  let ruim = 0; const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) ruim++; };
  const perfil = process.env.TEMP + '/pt-cn-' + Date.now();
  const ed = cp.spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9992', '--user-data-dir=' + perfil, '--use-angle=d3d11', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' }); await W(4000);
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9992', defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
  const errs = {}; p.on('pageerror', e => { errs[(e.stack || e.message).slice(0, 600)] = 1; }); p.on('console', m => { if (/error|warn/.test(m.type())) errs[m.text().slice(0, 300)] = 1; });
  const E = (f, ...a) => p.evaluate(f, ...a), foto = n => p.screenshot({ path: O + 'cn-' + n + '.png' }), espera = async (f, s) => { for (let k = 0; k < s * 5; k++) { if (await E(f).catch(() => false)) return true; await W(200); } return false; };
  try {
    await p.goto('file:///' + R + '/index.html?mundo=PRT' + Date.now().toString(36), { waitUntil: 'domcontentloaded', timeout: 120000 }); await W(6000);
    await E(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); await espera(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake'), 300); await W(4000);
    await E(() => { const me = S.players[G.myId]; if (typeof tvOn === 'function' && tvOn(me)) tvFim(me, 1); G.devTime = 'day'; G.zoomUser = true; S.vjPausa = 1; if (typeof vjRec === 'function') for (const g of Object.values(vjRec().g)) vjTira(g);
      const st = document.createElement('style'); st.textContent = 'body.semui > *:not(canvas) { opacity: 0 !important; }'; document.head.appendChild(st); document.body.classList.add('semui');
      window.leva = (x, y) => { const q = S.players[G.myId]; Object.assign(q, { x, y, z: 0, fl: 0, fb: -1 }); G.path = null; Object.assign(G.me, { x, y, rx: x, ry: y, z: 0, fl: 0, fb: -1 }); }; });
    /* caminho: corredor térreo → vomitório (vão 2) → terraço → sobe o anel de baixo (vão 3) → passeio do meio → anel de cima → passeio do alto → corredor do 3º */
    const r = await E(() => { const G0 = colGeo(), T = colVaosT(), L = colLote(), pt = (k, d) => { const tc = (T[k] + T[k + 1]) / 2; return [L.x0 - 0.5 + 20.5 + Math.cos(tc) * (G0.ai - d), L.y0 - 0.5 + 18.5 + Math.sin(tc) * (G0.bi - d)]; };
      const e = { x: 0, y: 0, fl: 0, fb: -1 }, log = [], anda = (k, d0, d1) => { const n = Math.ceil(Math.abs(d1 - d0) / 0.08); for (let i = 0; i <= n; i++) { const [x, y] = pt(k, d0 + (d1 - d0) * i / n), px = e.x, py = e.y, pf = e.fl; if (!(i === 0 && !log.length)) { const nf = colNivelPara(px, py, pf, x, y); if (nf === null || !colPode(x, y, nf, 0.2)) { log.push('BLOQUEADO k' + k + ' d' + (d0 + (d1 - d0) * i / n).toFixed(2) + ' fl' + e.fl); return false; } } e.x = x; e.y = y; if (log.length || i) colNivel(e, px || x, py || y, pf); log.push(e.fl + ':' + colAlturaW(x, y, e.fl).toFixed(2)); } return true; };
      const ok1 = anda(2, -1.8, 4.6) && anda(2, 4.6, 6.0);   /* corredor → túnel do vomitório → terraço */
      const [xa, ya] = pt(3, 6.0); e.x = xa; e.y = ya;
      const ok2 = anda(3, 6.0, 0.3) && anda(3, 0.3, -1.8);   /* sobe tudo até o passeio do alto e entra no corredor do 3º */
      const marcos = log.filter((q, i) => i === 0 || q.split(':')[0] !== log[i - 1].split(':')[0]);
      return { ok1, ok2, fim: e.fl + ' ' + colAlturaW(e.x, e.y, e.fl).toFixed(2), marcos: marcos.join(' > '), bloq: log.filter(q => /BLOQ/.test(q)) }; });
    console.log(JSON.stringify(r));
    ok(r.ok1 && r.ok2 && r.fim === '2 7.15', 'do corredor térreo até o corredor do 3º andar pela arquibancada (fim: ' + r.fim + ')');
    /* fotos: eu em pé em vários lugares da arquibancada */
    const poe = async (k, d, sc, nome) => { await E(([k, d, sc]) => { const G0 = colGeo(), T = colVaosT(), L = colLote(), tc = (T[k] + T[k + 1]) / 2, x = L.x0 - 0.5 + 20.5 + Math.cos(tc) * (G0.ai - d), y = L.y0 - 0.5 + 18.5 + Math.sin(tc) * (G0.bi - d); leva(x, y); const me = G.me, p = S.players[G.myId], e = { x, y, fl: 0, fb: -1 }, Sx = colSupL(...colLocal(x, y)); const s = Sx[Sx.length - 1]; for (const q of [me, p]) { q.fl = s.fl; q.fb = s.fl ? COLI.bi : -1; } COLI.prev = null; SCALE = sc; }, [k, d, sc]); for (let i = 0; i < 40; i++) { await W(400); if (await E(() => COLI.meta && COLI.meta.every(P => P.foto))) break; } await W(1500); await foto(nome); return E(() => G.me.fl + ' h=' + colAlturaE(G.me)); };
    console.log('norte p2', await poe(26, 3.2, 1.3, 'norte-meio'));
    console.log('norte alto', await poe(25, 0.3, 1.3, 'norte-alto'));
    console.log('leste fileira', await poe(38, 5.1, 1.4, 'leste-baixo'));
    console.log('sul alto', await poe(1, 0.3, 1.3, 'sul-alto'));
    const esc = await E(() => { const G0 = colGeo(), T = colVaosT(), L = colLote(), d = G0.dFachI + 1.0, e = { x: 0, y: 0, fl: 0, fb: -1 }; let px = null, py = null, pf = 0, bloq = null; const marcos = [];
      for (let i = 0; i <= 200; i++) { const t = (T[2] + T[3]) / 2 + i / 200 * ((T[4] + T[5]) / 2 - (T[2] + T[3]) / 2), x = L.x0 - 0.5 + 20.5 + Math.cos(t) * (G0.ai - d), y = L.y0 - 0.5 + 18.5 + Math.sin(t) * (G0.bi - d);
        if (px != null) { const nf = colNivelPara(px, py, pf, x, y); if (nf === null || !colPode(x, y, nf, 0.2)) { bloq = i; break; } } e.x = x; e.y = y; if (px != null) colNivel(e, px, py, pf); px = x; py = y; pf = e.fl; const m = e.fl + ':' + colAlturaW(x, y, e.fl).toFixed(2); if (!marcos.length || marcos[marcos.length - 1].split(':')[0] !== m.split(':')[0]) marcos.push(m); }
      return { fim: e.fl + ' ' + colAlturaW(e.x, e.y, e.fl).toFixed(2), bloq, marcos: marcos.join(' > ') }; });
    console.log('escada', JSON.stringify(esc)); ok(esc.fim === '1 3.75' && esc.bloq == null, 'a escada do corredor sobe do térreo ao 2º andar');
    console.log('na escada', await poe(3, -1.8, 1.8, 'escada'));
    const sub = await E(() => { const L = colLote(), cx = L.x0 - 0.5 + 20.5, cz = L.y0 - 0.5 + 18.5, G0 = colGeo(), e = { x: cx, y: cz + (G0.bi - (G0.dFachI + 1.0)), fl: 0, fb: -1 }, marcos = []; let bloq = null;
      const vai = pts => { for (const [hx, hz] of pts) { const n = 60; const x0 = e.x, y0 = e.y; for (let i = 1; i <= n; i++) { const x = x0 + (cx + hx - x0) * i / n, y = y0 + (cz + hz - y0) * i / n, nf = colNivelPara(e.x, e.y, e.fl, x, y); if (nf === null || !colPode(x, y, nf, 0.2)) { bloq = (x - cx).toFixed(2) + ',' + (y - cz).toFixed(2) + ' fl' + e.fl; return false; } const px = e.x, py = e.y, pf = e.fl; e.x = x; e.y = y; colNivel(e, px, py, pf); const m = e.fl + ':' + colAlturaW(x, y, e.fl).toFixed(2); if (!marcos.length || marcos[marcos.length - 1].split(':')[0] !== m.split(':')[0]) marcos.push(m); } } return true; };
      const ok = vai([[0, 13.6], [0, 9], [0, 5.2], [-2.5, 4.6], [-5.1, 4.2], [-5.1, 3.0], [-5.1, 2.0], [-5.1, 0.2], [2, 0]]);
      return { ok, bloq, fim: e.fl + ' ' + colAlturaW(e.x, e.y, e.fl).toFixed(2), marcos: marcos.join(' > ') }; });
    console.log('subsolo', JSON.stringify(sub)); ok(sub.ok && sub.fim === '-1 -3.40', 'do corredor térreo ao corredor central do subsolo pela rampa sul e o elevador');
    const sem = await E(() => { const L = colLote(), cx = L.x0 - 0.5 + 20.5, cz = L.y0 - 0.5 + 18.5; return { pula: colNivelPara(cx + 2, cz, 0, cx + 2.05, cz), arenaBaixo: colNivelPara(cx + 2, cz, -1, cx + 2.05, cz) }; });
    ok(sem.pula === 0 && sem.arenaBaixo === -1, 'na arena não se cai no subsolo, e do subsolo não se sobe para a arena (' + JSON.stringify(sem) + ')');
    for (const [nome, hx, hz, sc] of [['sub-corredor', 1.5, 0, 1.6], ['sub-elevador', -5.1, 2.0, 1.9], ['sub-servico', 2.5, 4.4, 1.6]]) { await E(([hx, hz, sc]) => { const L = colLote(), x = L.x0 - 0.5 + 20.5 + hx, y = L.y0 - 0.5 + 18.5 + hz; leva(x, y); for (const q of [G.me, S.players[G.myId]]) { q.fl = -1; q.fb = COLI.bi; } COLI.prev = null; SCALE = sc; }, [hx, hz, sc]); for (let i = 0; i < 40; i++) { await W(400); if (await E(() => COLI.metaSub && COLI.metaSub.every(P => P.foto))) break; } await W(1500); await foto(nome); }
    const ns = await E(() => ({ n: COLI.s1 - COLI.s0, fl1: WORLD.seats.slice(COLI.s0, COLI.s1).filter(q => q.fl === 1).length, fl2: WORLD.seats.slice(COLI.s0, COLI.s1).filter(q => q.fl === 2).length }));
    console.log('assentos', JSON.stringify(ns)); ok(ns.n > 600 && ns.fl1 > 200 && ns.fl2 > 200, 'assentos nas fileiras dos dois anéis e no terraço: ' + ns.n);
    /* sentar: perto do assento mais próximo de um ponto do anel de baixo ao norte */
    const sent = await E(() => { const G0 = colGeo(), T = colVaosT(), L = colLote(), tc = (T[27] + T[28]) / 2, d = G0.dC + 2.5 * COL3.cav.fila, x = L.x0 - 0.5 + 20.5 + Math.cos(tc) * (G0.ai - d), y = L.y0 - 0.5 + 18.5 + Math.sin(tc) * (G0.bi - d);
      let k = -1, bd = 9; for (let i = COLI.s0; i < COLI.s1; i++) { const q = WORLD.seats[i], dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; k = i; } } const st = WORLD.seats[k]; leva(st.x + 0.3, st.y + 0.3); const me = G.me, p = S.players[G.myId]; for (const q of [me, p]) { q.fl = st.fl; q.fb = COLI.bi; } COLI.prev = null; sitDown(k); return k; });
    await W(800); const ss = await E(() => ({ sit: S.players[G.myId].sit, fl: G.me.fl, h: colAlturaE(G.me) })); console.log('sentado', JSON.stringify(ss)); ok(ss.sit === 'c', 'sentou no degrau (servidor aceitou)');
    await E(() => { SCALE = 1.9; }); await W(1500); await foto('sentado');
    /* desempenho: pixels das fotos, itens por quadro, tempo de quadro (na arena, na arquibancada, longe) */
    const quadro = () => E(() => new Promise(res => { const t = []; let a = performance.now(), n = 0; const f = () => { const b = performance.now(); t.push(b - a); a = b; if (++n < 90) requestAnimationFrame(f); else { t.sort((x, y) => x - y); res({ med: +t[45].toFixed(1), p90: +t[81].toFixed(1), itens: COLI.nItens }); } }; requestAnimationFrame(f); }));
    const vai = (x, y, fl) => E(([x, y, fl]) => { if (typeof sitUp === 'function') { try { sitUp(); } catch (e) { } } leva(x, y); for (const q of [G.me, S.players[G.myId]]) { q.sit = null; q.fl = fl; q.fb = fl ? COLI.bi : -1; } COLI.prev = null; SCALE = 1.3; }, [x, y, fl]);
    const px = await E(() => { let n = 0; for (const P of COLI.meta.concat(COLI.metaSub || [])) if (P.foto) n += P.foto.c.width * P.foto.c.height; return Math.round(n / 1e6) + ' MP'; });
    await vai(430, 312, 0); await W(1500); const qa = await quadro(); await vai(430, 300.5, 1); await W(1500); const qb = await quadro(); await vai(380, 330, 0); await W(2500); const qc = await quadro();
    console.log('desempenho', JSON.stringify({ px, arena: qa, arquibancada: qb, longe: qc }));
    ok(await E(() => !!G.me && !G.me.downed), 'sem erro');
  } catch (e) { ok(false, e.stack); }
  console.log('erros:', JSON.stringify(Object.keys(errs).filter(k => !/Tracking Prevention|PeerJS/.test(k)))); console.log(ruim ? ruim + ' FAIL' : 'tudo ok'); await b.close().catch(() => { }); ed.kill(); await W(1500); try { fs.rmSync(perfil, { recursive: true, force: true }); } catch (e) { } process.exit(0); })();
