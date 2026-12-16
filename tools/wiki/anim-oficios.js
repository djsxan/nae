/* Animações dos ofícios para a Enciclopédia (16/12): o herói do próprio jogo, quadro a quadro, com a ferramenta na mão,
   montado num webp animado em loop (ffmpeg). Grava wiki/img/a-<oficio>.webp. Pede a placa de vídeo livre.
   Uso: node tools/wiki/anim-oficios.js [ofício ...]      (sem nome: todos) */
const puppeteer = require('puppeteer-core'), cp = require('child_process'), path = require('path'), fs = require('fs'), os = require('os'), W = ms => new Promise(r => setTimeout(r, ms));
const RAIZ = path.resolve(__dirname, '..', '..'), OUT = path.join(RAIZ, 'wiki', 'img'), PORT = 9974;
const FF = process.env.FFMPEG || (() => { try { return cp.execSync('where ffmpeg', { encoding: 'utf8' }).split(/\r?\n/)[0].trim(); } catch (e) { return 'ffmpeg'; } })();
/* ofício -> ação do esqueleto, ferramenta na mão, direção e quadros por segundo */
/* quem aparece: um morador do ofício (aparência de NPC do jogo), não o cavaleiro de armadura */
const A = { lenhador: { n: 'v_peasm', k: 'chop', tool: 'axe' }, minerador: { n: 'st_mine', k: 'pickswing', tool: 'pickaxe' }, herbalista: { n: 'v_peasf', k: 'reap', tool: 'sickle' }, artesao: { n: 'st_carp', i: 'polish' }, ferreiro: { n: 'smith', k: 'chop', tool: 'hammer' }, comerciante: { n: 'merchant', k: 'scoop' }, mensageiro: { n: 'courier1', walk: 1 }, biscateiro: { n: 'v_peasm', k: 'sweep' } };
const quais = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(A);
(async () => {
  const ed = cp.spawn(process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=' + PORT, '--user-data-dir=' + process.env.TEMP + '/wiki-anim' + Date.now(), '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
  try { await W(4000); const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + PORT, defaultViewport: null, protocolTimeout: 600000 }), p = await b.newPage(); await p.setViewport({ width: 1000, height: 760 }); p.on('pageerror', e => console.log('PE ' + e.message.slice(0, 140)));
    await p.goto('file:///' + RAIZ.split(path.sep).join('/') + '/index.html?mundo=WIKA' + Date.now().toString(36), { timeout: 120000, waitUntil: 'domcontentloaded' }); await W(6000);
    await p.evaluate(() => { document.getElementById('name').value = 'Kael'; bodyPick(0); devGate(() => enterWorld()); }); for (let k = 0; k < 300; k++) { if (await p.evaluate(() => typeof G !== 'undefined' && !!G.started && !!G.me && !document.getElementById('prebake')).catch(() => false)) break; await W(1000); } await W(8000);
    for (const of of quais) { const a = A[of]; if (!a) { console.log('não conheço ' + of); continue; }
      const urls = await p.evaluate(a => { S3.budget = 1e9; R3.canWait = false; const me = G.me, F = [];
        for (let f = 0; f < 12; f++) { S3.budget = 1e9; R3.budget = 1e9; R3.rigB = 9; const P = { dir: +(a.dir ?? 1), walk: a.walk ? f : -1, act: a.k ? { k: a.k, f } : null, idle: a.i ? { k: a.i, f } : null, tool: a.tool || undefined, nowp: 1 }; const s = a.n && NPC_LOOKS[a.n] ? npcSprite3D(a.n, Object.assign(P, { nid: 'wiki' })) : heroSprite3D(me.cls, me.skin, me.color, P); if (!s || !s.c) return []; const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; c.getContext('2d').drawImage(s.c, 0, 0); F.push(c); }
        /* recorte comum a todos os quadros, para o boneco não pular */
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const c of F) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 12) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
        if (x1 < 0) return []; const pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); const w = x1 - x0 + 1 + pad, h = y1 - y0 + 1 + pad, k = Math.min(2, 300 / Math.max(w, h));
        return F.map(c => { const o = document.createElement('canvas'); o.width = Math.round(w * k) & ~1; o.height = Math.round(h * k) & ~1; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height); return o.toDataURL('image/png'); }); }, a);
      if (!urls.length) { console.log(of + ': sem desenho'); continue; }
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anim-')); urls.forEach((u, i) => fs.writeFileSync(path.join(tmp, 'f' + String(i).padStart(2, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64')));
      const fps = a.walk ? 12 : 10, out = path.join(OUT, 'a-' + of + '.webp');
      cp.execFileSync(FF, ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%02d.png'), '-loop', '0', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', '80', '-pix_fmt', 'yuva420p', out]);
      if (process.env.FOLHA) cp.execFileSync(FF, ['-y', '-loglevel', 'error', '-i', path.join(tmp, 'f%02d.png'), '-vf', 'tile=6x2:color=white', '-frames:v', '1', path.join(process.env.FOLHA, 'folha-' + of + '.png')]);
      fs.rmSync(tmp, { recursive: true, force: true }); console.log(of + ': ' + Math.round(fs.statSync(out).size / 1024) + ' KB'); }
    await b.close(); } finally { ed.kill(); } })();
