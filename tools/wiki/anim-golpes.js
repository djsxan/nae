/* Animações dos golpes e magias para a Enciclopédia (16/12): grava o golpe de verdade, dentro do jogo, num campo aberto ao
   meio-dia, com um bandido parado de alvo. O anfitrião pede o golpe direto ao servidor (mana cheia, sem recarga). Quadros
   pelo puppeteer, montados com ffmpeg num webp animado em loop: wiki/img/v-<id>.webp.
   Uso: node tools/wiki/anim-golpes.js [id ...]     (ids como na Enciclopédia: h_knight_bash, c_tornado, cam_isca, mv_combo)
        TELA=1  só tira uma foto inteira (para acertar o recorte)
   Pede a placa de vídeo livre (nunca junto com a bateria). */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os'), W = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.resolve(__dirname, '..', '..'), OUT = path.join(RAIZ, 'wiki', 'img'), PORT = 9975, LG = 1200, AT = 900;
const FF = process.env.FFMPEG || (() => { try { return cp.execSync('where ffmpeg', { encoding: 'utf8' }).split(/\r?\n/)[0].trim(); } catch (e) { return 'ffmpeg'; } })();
const X = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '.saida', 'wiki', 'fichas.json'), 'utf8')).x;
/* distância do alvo: colado nos golpes de perto, longe nos de área */
const DIST = { h_knight_bash: 1.1, h_knight_whirl: 1.3, mv_combo: 0.9, mv_sweep: 0.9, mv_throw: 0.8, cam_sondar: 1.8, cam_sonho: 2, cam_mortos: 1, cam_lerobj: 1, h_archer_pierce: 4, cam_empurrao: 2.5 };
/* em volta de você: o herói no meio do quadro; nos outros, ele em cima à esquerda e o alvo inteiro à direita */
const EU = new Set('h_knight_warcry h_knight_wall h_knight_whirl h_archer_agile h_mage_bloom h_mage_faith h_mage_spring c_dome c_sflame c_hwater c_sand c_grove cam_espelho cam_disfarce cam_invis cam_espiritos cam_manto cam_multidao cam_estouro cam_lerlugar mv_kamae ev_w_prayer ev_w_restore ev_w_mist ev_w_stone ev_w_quake ev_w_shield ev_taunt ev_banner ev_smoke ev_trap'.split(' '));
const quais = process.argv.slice(2).length ? process.argv.slice(2) : X.magias.map(m => m.id);
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/wiki-golpe' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  try { await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: LG, height: AT }); const errs = {}; p.on('pageerror', e => { const k = e.message.slice(0, 120); errs[k] = (errs[k] || 0) + 1; });
    await p.goto('file:///' + RAIZ.split(path.sep).join('/') + '/index.html?mundo=WIKG' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); } await W(10000);
    /* campo aberto fora da cidade, meio-dia, sem interface */
    const pos = await p.evaluate((C) => { const [X0, Y0] = C;   /* campo de terra ao sul, achado por busca: quase nada em volta */
      try { const d = Math.floor(gameNow() / ESTATE_DAY_MS) * ESTATE_DAY_MS; simSet(d, 1, true); } catch (e) { } devTp(X0, Y0); SCALE = G.baseScale = window.__Z = C[2]; G.zoomUser = true; const st = document.createElement('style'); st.textContent = 'body>*:not(#game){visibility:hidden!important}'; document.head.appendChild(st); return [X0, Y0]; }, (process.env.CAMPO || '430.5,658.5').split(',').map(Number).concat(+(process.env.ZOOM || 3.6)));
    console.log('campo: ' + pos); await W(25000);   /* a luz do meio-dia leva uns segundos para assentar */
    if (process.env.TELA) { await p.screenshot({ path: path.join(RAIZ, 'tools', '.saida', 'golpe-tela.png') }); await b.close(); return; }
    for (const id of quais) { const m = X.magias.find(q => q.id === id); if (!m) { console.log('não conheço ' + id); continue; }
      await p.evaluate(() => { const n0 = now_(); for (const q of S.cfields || []) q.until = n0; for (const q of S.selos || []) q.until = n0; for (const k in S.monsters) delete S.monsters[k]; const me = S.players[G.myId]; me.invisUntil = 0; me.mantoUntil = 0;
        /* 29/12: nada da cena anterior sobra na próxima: estandarte, armadilha, névoa, poço de luz, feridas e sangue */
        for (const z of (S.zones || []).slice()) removeZone(z); S.mists = []; S.lightWells = []; me.buffs = {}; me.windSh = 0; me.prayShield = 0; me.prayUntil = 0; me.burnUntil = 0; me.knockUntil = 0; me.stunUntil = 0; G.evoFx.length = 0; for (const k in G.players) G.players[k].emberUntil = 0; if (G.blood) G.blood.length = 0; }); await W(2500);
      const ok = await p.evaluate((m, X0, Y0, d) => { const me = S.players[G.myId], now = now_(); devTp(X0, Y0); SCALE = G.baseScale = window.__Z; G.zoomUser = true; me.x = X0; me.y = Y0; me.dir = 0; me.fa = 0;
        for (const k in S.monsters) delete S.monsters[k]; const cls = { Cavaleiro: 'knight', Arqueiro: 'archer', Mago: 'mage' }[m.voc] || 'knight'; me.cls = cls; G.me.cls = cls; me.mp = me.maxMp = 999; me.hp = me.maxHp; me.cst = 999; me.cds = {}; me.tcd = {}; me.pcd = {}; me.downed = null; me.casting = null; me.sheathed = false; G.me.sheathed = false; me.voc = G.me.voc = 1; me.wpn = cls === 'knight' ? 'sword' : null; { const SP = skinParts(me.skin); me.skin = G.me.skin = skinJoin(SKINS[cls][0].id, SP.fem, SP.tats, SP.body); me.outfit = G.me.outfit = null; } me.tree = new Proxy({}, { get: (o, k) => typeof k === 'string' ? 9 : undefined, has: () => true });
        const mid = S.nextMid++; S.monsters[mid] = { id: mid, type: 'bandit', zone: 0, x: X0 + d, y: Y0, homeX: X0 + d, homeY: Y0, hp: 9999, nextAtk: now + 1e9, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: -1, path: null, pathT: 0, wander: null, waitUntil: now + 1e9 }; me.target = mid; G.target = mid;
        clearInterval(window.__calmo); window.__calmo = setInterval(() => { const q = S.monsters[mid]; if (q) { q.nextAtk = now_() + 1e9; q.atk = null; } }, 60);   /* o alvo não revida */
        /* libera o que a árvore e as aulas pediriam: só aqui, no navegador da gravação */
        window.camSabe = () => true; window.elemStrength = () => m.id === 'h_mage_ember' ? 15 : 99;   /* a cor das Chamas muda com a força: aqui, a do começo */
        const a = 0, tx = X0 + d, ty = Y0; G.mouseW = { x: tx, y: ty }; setTimeout(() => { G.mouseW = null; }, 60);
        if (m.id.startsWith('h_')) { const sk = m.id.split('_').slice(2).join('_'), i = SKILLS[cls].findIndex(q => q.id === sk); if (i < 0) return 0; hostOnClient(G.myId, { t: 'skill', i, a }); if (sk === 'ember' && typeof flameStart === 'function') { flameStart(); setTimeout(() => flameStop(), 1100); } return 1; }
        if (m.id.startsWith('ev_')) { hostOnClient(G.myId, { t: 'tskill', b: m.b, n: m.no, a, tx, ty, id: mid }); return 1; }
        if (m.id.startsWith('c_')) { hostOnClient(G.myId, { t: 'tskill', c: MAGE_COMBOS.findIndex(q => q.id === m.id), a, tx, ty }); return 1; }
        if (m.id === 'mv_combo') { me.sheathed = true; G.me.sheathed = true; me.cls = G.me.cls = 'knight'; [0, 380, 760].forEach((w, k) => setTimeout(() => { me.atk = null; me.nextAtk = 0; me.cst = 999; try { playerStrike(me, k % 2 ? 'slashL' : 'slashR', 0, now_()); } catch (e) { } }, w)); return 1; }
        if (m.id.startsWith('cam_')) { hostOnClient(G.myId, { t: 'pskill', id: m.id.slice(4), a, tx, ty }); return 1; }
        return 0; }, m, pos[0], pos[1], DIST[m.id] || 3);
      if (!ok) { console.log(id + ': não sei disparar'); continue; }
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'golpe-')), t0 = Date.now(), N = +(process.env.N || 26);
      for (let f = 0; f < N; f++) { await p.screenshot({ path: path.join(tmp, 'f' + String(f).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 88, clip: EU.has(id) ? { x: LG / 2 - 360, y: AT / 2 - 290, width: 720, height: 480 } : { x: LG / 2 - 210, y: AT / 2 - 200, width: 720, height: 480 } }); }
      const fps = Math.max(6, Math.min(20, Math.round(N / ((Date.now() - t0) / 1000)))), out = path.join(OUT, 'v-' + id + '.webp');
      cp.execFileSync(FF, ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%02d.jpg'), '-vf', 'scale=480:-2', '-loop', '0', '-c:v', 'libwebp_anim', '-q:v', '72', out]);
      if (process.env.FOLHA) cp.execFileSync(FF, ['-y', '-loglevel', 'error', '-i', path.join(tmp, 'f%02d.jpg'), '-vf', 'scale=300:-2,tile=5x4', '-frames:v', '1', path.join(process.env.FOLHA, 'golpe-' + id + '.png')]);
      fs.rmSync(tmp, { recursive: true, force: true }); console.log(id + ': ' + fps + ' qps, ' + Math.round(fs.statSync(out).size / 1024) + ' KB'); await W(1500); }
    console.log('erros: ' + (Object.keys(errs).length ? JSON.stringify(errs).slice(0, 400) : 'nenhum'));
    await b.close(); } finally { ed.kill(); } })();
