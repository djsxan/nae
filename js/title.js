// ============================================================
//  NAE — tela inicial: a cachoeira que sai pela muralha (v1.335) e o menu minimalista no centro.
//  Os painéis (jogar, personagens, reinos) reaproveitam o lobby.
// ============================================================
const TITLE = { on: false, noite: null };   /* noite: null = relógio do jogador; um número de 0 a 1 força a hora (testes) */
const TT_DIR = 'img/lobby/cachoeira/';
/* ============================================================
   CACHOEIRA (v1.335): vídeo em repetição da cachoeira que sai pela muralha, de dia e de noite, com o evento de sangue;
   por cima, a camada de vida (ttVida), a logo que vira de ferro a latão (ttLogo) e o som (ttSom).
   Protótipo aprovado pelo dono em 14/12; todas as coordenadas são da imagem original, 2576 × 1449.
   ============================================================ */
const ttCalmo = () => (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) || (typeof SET !== 'undefined' && ['min', 'vlow', 'low'].includes(SET.quality));
/* 0 = dia, 1 = noite, pela hora do computador: noite das 19h30 às 5h; muda das 17h30 às 19h30 e das 5h às 6h30 */
function fatorNoite() {
  if (TITLE.noite != null) return TITLE.noite;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  if (h >= 19.5 || h < 5) return 1; if (h >= 17.5) return (h - 17.5) / 2; if (h < 6.5) return 1 - (h - 5) / 1.5; return 0;
}
/* o jogo chama quando algo grave acontece (quais eventos: a decidir com o dono). Nunca dispara sozinho. */
function dispararSangue(motivo) { return !!(TITLE.on && TITLE.sangue && TITLE.sangue(motivo)); }
function titleScene() {
  const cv = document.createElement('canvas'); cv.id = 'title3d'; cv.setAttribute('aria-label', 'Cachoeira saindo pela muralha de uma cidade medieval com castelo, caindo num poço'); document.body.insertBefore(cv, document.body.firstChild);
  const ctx = cv.getContext('2d'), CAPA = {}, IW = 2576; let vw = 0, vh = 0, dpr = 1, vida = null;
  const fit = () => { dpr = Math.min(1.5, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); };
  addEventListener('resize', fit); fit(); ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, cv.width, cv.height); TITLE.on = true;
  const video = nome => { const v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none'; v.className = 'tt-video'; v._url = TT_DIR + nome + '.mp4'; document.body.appendChild(v); return v; };
  const V = { agua: [video('rio-agua'), video('rio-agua-noite')], sangue: [video('rio-sangue'), video('rio-sangue-noite')] }, TODOS = V.agua.concat(V.sangue);   /* [dia, noite] */
  const carrega = v => { if (v._on) return; v._on = 1; v.preload = 'auto'; v.src = v._url; v.load(); }, toca = v => { if (v.paused) { const r = v.play(); if (r && r.catch) r.catch(() => { }); } }, pronto = v => v.readyState >= 2 && !v.seeking;
  /* cena: o que deve estar na tela; atual: o vídeo desenhado agora; comeco: o instante em que o próximo vídeo entra */
  let cena = 'agua', atual = null, comeco = 0, pedido = false;
  const guia = n => V[cena][n >= 1 ? 1 : 0];   /* noite fechada usa só o vídeo da noite (o do dia nem é baixado) */
  V.agua.forEach(v => { v.loop = true; });
  TITLE.sangue = () => { if (cena === 'sangue' || pedido) return false; pedido = true; const n = fatorNoite(); if (n < 1) carrega(V.sangue[0]); if (n > 0) carrega(V.sangue[1]); return true; };
  /* o vídeo do sangue começa e termina igual ao da água: a troca é no começo ou no fim da volta, sem salto */
  TODOS.forEach(v => v.addEventListener('ended', () => {
    if (v !== atual) return;
    if (cena === 'sangue') { cena = 'agua'; comeco = 0; V.agua.forEach(a => { a.loop = true; }); }
    else if (pedido) { pedido = false; cena = 'sangue'; comeco = 0; }
    else { v.loop = true; v.currentTime = 0; toca(v); } }));
  const capa = n => { const k = n > .5 ? 'capa-noite' : 'capa'; if (!CAPA[k]) { CAPA[k] = new Image(); CAPA[k].src = TT_DIR + k + '.jpg'; } return CAPA[k]; };
  /* preenche a tela, mas numa tela mais larga que a imagem corta no máximo 4% em cima e 4% embaixo (castelo e crânio sempre à vista); o que sobra dos lados é sombra (o dono não quer a paisagem repetida e vai fazer uma versão ultralarga) */
  const ajuste = (W, H) => { const sc = Math.min(Math.max(vw / W, vh / H), vh / (H * .92)); return { sc, ox: (vw - W * sc) / 2, oy: (vh - H * sc) / 2 }; };
  const pinta = (im, W, H, a, alfa) => { ctx.globalAlpha = alfa; const s = dpr * a.sc, y = dpr * a.oy; ctx.setTransform(s, 0, 0, s, dpr * a.ox, y); ctx.drawImage(im, 0, 0, W, H); ctx.globalAlpha = 1; };
  /* tela mais larga que a imagem: as beiradas da cena se desfazem em sombra */
  const lados = a => { if (a.ox <= .5) return; const f = (vw - 2 * a.ox) * .13; for (const e of [0, 1]) { const x0 = e ? vw - a.ox : a.ox, x1 = x0 + (e ? -f : f), g = ctx.createLinearGradient(x0, 0, x1, 0);
    for (let k = 0; k <= 8; k++) { const u = k / 8; g.addColorStop(u, 'rgba(4,3,2,' + (1 - u * u * (3 - 2 * u)).toFixed(3) + ')'); } ctx.fillStyle = g; ctx.fillRect(e ? x1 : 0, 0, a.ox + f, vh); } };
  const sombra = (y, r, cores) => { const g = ctx.createRadialGradient(vw / 2, vh * y, 0, vw / 2, vh * y, Math.min(vw, vh) * r); cores.forEach(([k, a]) => g.addColorStop(k, 'rgba(4,3,2,' + a + ')')); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh); };
  const escurece = a => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); lados(a); sombra(.3, .5, [[0, .5], [1, 0]]); sombra(.57, .42, [[0, .62], [.6, .3], [1, 0]]);
    const vg = ctx.createRadialGradient(vw * .58, vh * .5, Math.min(vw, vh) * .35, vw * .58, vh * .5, Math.max(vw, vh) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, vw, vh); };
  const sai = () => { removeEventListener('resize', fit); document.removeEventListener('click', cranio); for (const v of TODOS) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } cv.remove(); if (TITLE.som) TITLE.som.fim(); TITLE.sangue = null; };   /* entrou no jogo: para e descarrega vídeos, som e desenho */
  function frame(ms) {
    if (!TITLE.on) { sai(); return; } requestAnimationFrame(frame);
    const n = fatorNoite(), quer = guia(n); carrega(quer);
    if (pedido && atual) { const s = V.sangue[n >= 1 ? 1 : 0]; if (n < 1) carrega(V.sangue[0]); if (n > 0) carrega(V.sangue[1]);   /* enquanto o sangue não chegou, a água segue repetindo */
      if (s.readyState >= 3) { if (atual.currentTime < 2.5) { pedido = false; cena = 'sangue'; comeco = null; } else atual.loop = false; } }
    const alvo = guia(n);
    if (alvo !== atual) { carrega(alvo);
      if (alvo.readyState >= 1 && !alvo._alinha) { alvo._alinha = 1; const t = comeco != null ? comeco : atual ? atual.currentTime : 0; if (Math.abs(alvo.currentTime - t) > .04) alvo.currentTime = t; toca(alvo); }
      if (alvo._alinha && pronto(alvo)) { const velho = atual; atual = alvo; alvo._alinha = 0; comeco = null; if (velho) velho.pause(); } }
    if (!atual || atual.readyState < 2) { const im = capa(n); if (im.complete && im.naturalWidth) { const a = ajuste(im.naturalWidth, im.naturalHeight); pinta(im, im.naturalWidth, im.naturalHeight, a, 1); escurece(a); } if (atual) toca(atual); return; }   /* nunca tela preta */
    if (atual.paused && !atual.ended) toca(atual);
    const g = n > 0 && n < 1 && atual === V[cena][0] ? V[cena][1] : null;   /* entardecer e amanhecer: a noite por cima, no mesmo instante do vídeo do dia */
    if (g) { carrega(g); if (g.readyState >= 1) { if (!atual.ended) toca(g); const d = Math.abs(g.currentTime - atual.currentTime), dur = atual.duration || 1; if (!g.seeking && Math.min(d, Math.abs(dur - d)) > .25) g.currentTime = atual.currentTime; } }
    for (const v of TODOS) if (v !== atual && v !== g && !v._alinha && !v.paused) v.pause();
    const W = atual.videoWidth, H = atual.videoHeight, a = ajuste(W, H); pinta(atual, W, H, a, 1);
    if (g && pronto(g)) pinta(g, W, H, a, n);
    if (!ttCalmo()) { if (!vida) vida = ttVida(); const k = a.sc * W / IW; ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * a.ox, dpr * a.oy); vida.desenha(ctx, ms / 1000, n); }
    escurece(a);
  }
  /* segredo: clicar no crânio do primeiro plano (sem cursor nem dica) */
  const cranio = e => { if (!TITLE.on || !e.target.closest || e.target.closest('button,a,input,select,label,.scroll,#ent,.tt-folha')) return; const a = ajuste(1920, 1080), k = a.sc * 1920 / IW, dx = ((e.clientX - a.ox) / k - 1952) / 76, dy = ((e.clientY - a.oy) / k - 1336) / 50;
    if (dx * dx + dy * dy <= 1) { if (vida) vida.anel(1952, 1372); dispararSangue('crânio'); } };
  document.addEventListener('click', cranio);
  let seg = 0; setInterval(() => { if (!TITLE.on) return; if (++seg === 20 && !(navigator.connection && navigator.connection.saveData)) { const n = fatorNoite(); if (n < 1) carrega(V.sangue[0]); if (n > 0) carrega(V.sangue[1]); } }, 1000);   /* o sangue fica pronto em segundo plano, 20 s depois de abrir */
  TITLE.estado = () => ({ cena, pedido, t: atual ? atual.currentTime : -1, v: atual ? atual._url.split('/').pop() : '', on: TODOS.filter(v => v._on).map(v => v._url.split('/').pop()) });
  capa(fatorNoite()); requestAnimationFrame(frame);
}
/* vida por cima do vídeo: fumaça, pássaros, peixes, patos, mosquitos, guardas nas ameias, bandeiras, corvos, folhas. Tudo sorteado.
   Retirados a pedido do dono, não recriar: garça, gente nas margens, escaladores, corpos na água. */
function ttVida() {
  const R = Math.random, rr = (a, b) => a + R() * (b - a), bl = document.createElement('canvas'); bl.width = bl.height = 64;
  { const g = bl.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(214,208,200,1)'); gr.addColorStop(.5, 'rgba(214,208,200,.45)'); gr.addColorStop(1, 'rgba(214,208,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const VENTO = 7, chamines = [[224, 268], [312, 272], [388, 288], [536, 238], [548, 296], [660, 292], [1024, 362], [1165, 368], [1297, 334], [1479, 393], [1685, 415]].map(([x, y]) => ({ x, y, prox: 0, forca: rr(.6, 1) }));
  let base = null, antes = null, proxBando = 4, proxPeixe = 3, proxCardume = 6, proxPatos = 8;
  const fumaca = [], bandos = [], aneis = [], mosquitos = [], cardumes = [], patos = [], folhas = [], gente = [];
  for (const [cx, cy, n] of [[1780, 1085, 22], [170, 1080, 16]]) for (let i = 0; i < n; i++) mosquitos.push({ cx, cy, a: rr(0, 7), b: rr(0, 7), f1: rr(1.5, 3.5), f2: rr(2, 5), rx: rr(10, 34), ry: rr(5, 18) });
  const L = { x: 0, y: 0, alvo: null, ativa: false, prox: 8, pausa: 0 };
  /* guardas: só aparecem onde há céu atrás (a máscara esconde quem está atrás das ameias) */
  const CX = 1550, CY = 60, ceu = new Image(); ceu.src = TT_DIR + 'ceu-castelo.png'; const camada = document.createElement('canvas'); camada.width = 750; camada.height = 420; const cc = camada.getContext('2d');
  for (const p of [{ x0: 1608, x1: 1672, m: 310, a: 317 }, { x0: 1693, x1: 1727, m: 318, a: 324 }, { x0: 1898, x1: 1940, m: 140, a: 146 }, { x0: 2068, x1: 2117, m: 218, a: 224 }, { x0: 2153, x1: 2202, m: 279, a: 284 }])
    for (let i = 0; i < (p.x1 - p.x0 > 50 ? 2 : 1); i++) gente.push({ p, x: rr(p.x0, p.x1), dir: R() < .5 ? -1 : 1, vel: rr(2, 3.5), para: rr(2, 8), fase: R() * 6, lanca: R() < .5 });
  const mastros = [{ x: 1865, y0: 128, y1: 93, cor: '#7c1f1c' }, { x: 414, y0: 200, y1: 168, cor: '#2c3f66', poste: true }, { x: 2178, y0: 279, y1: 250, cor: '#7c1f1c', poste: true }].map((m, i) => ({ ...m, k: i === 0 ? 0 : 1, alvo: 1, prox: 20 + i * 37, f: R() * 6 }));
  const borbos = [0, 1, 2].map(i => ({ cx: [1880, 2050, 250][i], cy: [1120, 1090, 1070][i], f: R() * 6, cor: ['#e8d9a0', '#d98a3a', '#f0eee6'][i] })), morcegos = [0, 1, 2, 3].map(() => ({ f: R() * 6, v: rr(.5, .9) })), corvos = [0, 1, 2].map(i => ({ a: i * 2.1, v: rr(.22, .3), r: rr(.8, 1.15) }));
  function desenha(ctx, agora, N) {
    if (base === null) base = agora; const t = agora - base, dt = antes === null ? 0 : Math.max(0, Math.min(.1, t - antes)), dia = 1 - N; antes = t;
    /* fumaça das chaminés */
    for (const c of chamines) if (t > c.prox) { c.prox = t + rr(.22, .5) / c.forca; fumaca.push({ x: c.x + rr(-1.5, 1.5), y: c.y, vy: -rr(15, 24), r: rr(2.5, 4), vida: 0, dura: rr(6, 9), f: c.forca, s: R() * 6 }); }
    ctx.save();
    for (let i = fumaca.length - 1; i >= 0; i--) { const p = fumaca[i]; p.vida += dt; const k = p.vida / p.dura; if (k >= 1) { fumaca.splice(i, 1); continue; }
      p.y += p.vy * dt; p.vy *= 1 - .06 * dt; p.x += (VENTO * k * 1.6 + Math.sin(p.s + p.vida * .7) * 2.2) * dt; const r = p.r + k * 22;
      ctx.globalAlpha = (.30 - .18 * N) * p.f * Math.sin(Math.PI * Math.min(1, k * 1.25 + .05)) * (1 - k * .4); ctx.drawImage(bl, p.x - r, p.y - r, r * 2, r * 2); }
    ctx.restore();
    /* pássaros: bandos que atravessam o céu */
    if (t > proxBando) { proxBando = t + rr(35, 80); const dir = R() < .5 ? 1 : -1, n = 1 + ((R() * 4) | 0), membros = []; for (let i = 0; i < n; i++) membros.push({ dx: -dir * (i * rr(14, 24)), dy: (i % 2 ? 1 : -1) * i * rr(4, 8) + rr(-4, 4), fase: R() * 6, bat: rr(5, 7) });
      bandos.push({ x: dir > 0 ? -60 : 2640, y: rr(70, 250), vel: rr(22, 38) * dir, esc: rr(.7, 1.25), membros }); }
    ctx.save(); ctx.lineCap = 'round';
    for (let i = bandos.length - 1; i >= 0; i--) { const b = bandos[i]; b.x += b.vel * dt; b.y += Math.sin(t * .4 + i) * 2 * dt; if (b.x < -400 || b.x > 3000) { bandos.splice(i, 1); continue; } if (N > .85) continue;
      for (const m of b.membros) { const x = b.x + m.dx, y = b.y + m.dy + Math.sin(t * 1.3 + m.fase) * 2.5, a = Math.sin(t * .6 + m.fase) > .55 ? .25 : Math.sin(t * m.bat + m.fase), w = 5.2 * b.esc, h = a * 2.6 * b.esc;
        ctx.strokeStyle = 'rgba(28,26,26,' + (.85 * dia) + ')'; ctx.lineWidth = 1.15 * b.esc; ctx.beginPath(); ctx.moveTo(x - w, y - h); ctx.quadraticCurveTo(x - w * .4, y - h * .2 - 1, x, y); ctx.quadraticCurveTo(x + w * .4, y - h * .2 - 1, x + w, y - h); ctx.stroke(); } }
    ctx.restore();
    /* peixes: anéis que abrem na água e, às vezes, um respingo */
    if (t > proxPeixe) { proxPeixe = t + rr(4, 10); let x, y; do { x = rr(120, 1600); y = rr(1135, 1400); } while (x > 1230 && x < 1420 && y > 1270 && y < 1340); aneis.push({ x, y, esc: .6 + (y - 1100) / 300 * .9, vida: 0, pulo: R() < .3 }); }
    ctx.save();
    for (let i = aneis.length - 1; i >= 0; i--) { const a = aneis[i]; a.vida += dt; if (a.vida > 4.2) { aneis.splice(i, 1); continue; } const acha = .15 + Math.max(0, (a.y - 1100) / 350) * .12;
      for (let j = 0; j < 2; j++) { const v = a.vida - j * .55; if (v <= 0) continue; const r = (1 - Math.exp(-v / .9)) * 34 * a.esc, al = Math.max(0, 1 - v / 3.2) * (1 - j * .35) * (N > .5 ? .6 : 1); ctx.lineWidth = .7 * a.esc;
        ctx.strokeStyle = 'rgba(0,0,0,' + .16 * al + ')'; ctx.beginPath(); ctx.ellipse(a.x, a.y + .6, r * .93, r * acha * .93, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = (N > .5 ? 'rgba(200,212,235,' : 'rgba(255,253,245,') + .2 * al + ')'; ctx.beginPath(); ctx.ellipse(a.x, a.y, r, r * acha, 0, 0, 7); ctx.stroke(); }
      if (a.pulo && a.vida < .6) { ctx.fillStyle = 'rgba(245,242,232,' + (.6 * (1 - a.vida / .6)) + ')'; for (let g = 0; g < 6; g++) { const ang = g / 6 * Math.PI, d = a.vida * 22 * a.esc; ctx.fillRect(a.x + Math.cos(ang) * d, a.y - Math.sin(ang) * d * 1.3 + a.vida * a.vida * 60, 1.3 * a.esc, 1.3 * a.esc); } } }
    ctx.restore();
    /* mosquitos; de noite viram vaga-lumes */
    ctx.save(); ctx.fillStyle = 'rgba(255,244,215,.42)';
    for (const m of mosquitos) { const x = m.cx + Math.sin(t * m.f1 + m.a) * m.rx + Math.sin(t * m.f2 * 2.3 + m.b) * 3, y = m.cy + Math.cos(t * m.f2 + m.b) * m.ry + Math.sin(t * m.f1 * 3.1) * 2;
      if (N < .5) ctx.fillRect(x, y, .8, .8); else { const pis = Math.max(0, Math.sin(t * (.6 + m.f1 * .3) + m.a * 3)); if (pis > .2) { ctx.globalAlpha = pis * N; const gr = ctx.createRadialGradient(x, y, 0, x, y, 5); gr.addColorStop(0, 'rgba(225,255,140,.95)'); gr.addColorStop(1, 'rgba(225,255,140,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.globalAlpha = 1; } } }
    ctx.restore();
    /* libélula: saltos curtos sobre a água */
    if (!L.ativa && t > L.prox) { L.ativa = true; L.x = rr(300, 1500); L.y = rr(1150, 1300); L.alvo = null; L.fim = t + rr(8, 16); }
    if (L.ativa) { if (t > L.fim) { L.ativa = false; L.prox = t + rr(15, 35); } else {
      if (!L.alvo && t > L.pausa) L.alvo = { x: L.x + rr(-160, 160), y: Math.min(1400, Math.max(1120, L.y + rr(-50, 50))) };
      if (L.alvo) { const dx = L.alvo.x - L.x, dy = L.alvo.y - L.y, d = Math.hypot(dx, dy), v = 380 * dt; if (d <= v) { L.x = L.alvo.x; L.y = L.alvo.y; L.alvo = null; L.pausa = t + rr(.4, 1.6); } else { L.x += dx / d * v; L.y += dy / d * v; } }
      const esc = .6 + (L.y - 1100) / 300 * .7; ctx.save(); ctx.fillStyle = 'rgba(30,34,30,.85)'; ctx.fillRect(L.x - 4 * esc, L.y, 8 * esc, 1.2 * esc); ctx.fillStyle = 'rgba(220,230,235,' + (.35 + .25 * Math.sin(t * 60)) + ')'; ctx.fillRect(L.x - 1.5 * esc, L.y - 1.2 * esc, 3 * esc, esc); ctx.restore(); } }
    /* peixinhos no raso, perto da câmera */
    if (t > proxCardume) { proxCardume = t + rr(9, 22); const peixes = [], n = 3 + ((R() * 5) | 0); for (let i = 0; i < n; i++) peixes.push({ dx: rr(-28, 28), dy: rr(-10, 10), f: R() * 6, tam: rr(7, 12) }); cardumes.push({ x: R() < .5 ? rr(250, 700) : rr(800, 1450), y: rr(1380, 1440), dir: R() < .5 ? -1 : 1, vel: rr(14, 26), peixes, vida: 0, dura: rr(6, 11), arranque: 0 }); }
    ctx.save();
    for (let i = cardumes.length - 1; i >= 0; i--) { const c = cardumes[i]; c.vida += dt; if (c.vida > c.dura) { cardumes.splice(i, 1); continue; } if (R() < dt * .6) c.arranque = .5; c.x += c.dir * c.vel * (1 + (c.arranque > 0 ? 3 : 0)) * dt; c.arranque -= dt;
      const al = .38 * dia * Math.max(0, Math.min(1, c.vida / 1.2, (c.dura - c.vida) / 1.5));
      for (const p of c.peixes) { const x = c.x + p.dx + Math.sin(t * 1.7 + p.f) * 4, y = c.y + p.dy + Math.sin(t * 1.1 + p.f) * 2, T = p.tam, ond = Math.sin(t * 14 + p.f) * 1.2; ctx.fillStyle = 'rgba(38,40,34,' + al + ')'; ctx.beginPath(); ctx.ellipse(x, y, T * .5, T * .12, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - c.dir * T * .45, y); ctx.lineTo(x - c.dir * T * .75, y - T * .13 + ond * .3); ctx.lineTo(x - c.dir * T * .75, y + T * .13 + ond * .3); ctx.fill(); } }
    ctx.restore();
    /* guardas nas ameias; de noite, quem tem lança leva tocha */
    if (ceu.complete && ceu.naturalWidth) { cc.globalCompositeOperation = 'source-over'; cc.clearRect(0, 0, 750, 420);
      for (const g of gente) { const p = g.p; if (g.para > 0) g.para -= dt; else { g.x += g.dir * g.vel * dt; if (R() < dt / 4) g.para = rr(3, 10); if (g.x < p.x0 || g.x > p.x1) { g.dir *= -1; g.x = Math.min(p.x1, Math.max(p.x0, g.x)); } }
        const h = (p.a - p.m) + 2.2, y = p.a + 1.5 - (g.para > 0 ? 0 : Math.abs(Math.sin(t * 6 + g.fase)) * .4) - CY, x = g.x - CX; cc.fillStyle = 'rgba(52,50,52,.95)'; cc.beginPath(); cc.arc(x, y - h * .86, h * .12, 0, 7); cc.fill();
        cc.beginPath(); cc.moveTo(x - h * .17, y); cc.lineTo(x - h * .14, y - h * .7); cc.lineTo(x + h * .14, y - h * .7); cc.lineTo(x + h * .17, y); cc.fill(); if (g.lanca) { cc.strokeStyle = 'rgba(52,50,52,.9)'; cc.lineWidth = .6; cc.beginPath(); cc.moveTo(x + h * .22, y); cc.lineTo(x + h * .22, y - h * 1.35); cc.stroke(); } }
      cc.globalCompositeOperation = 'destination-in'; cc.drawImage(ceu, 0, 0); ctx.drawImage(camada, CX, CY);
      if (N > .3) for (const g of gente) if (g.lanca) { const h = (g.p.a - g.p.m) + 2.2, x = g.x + h * .3, y = g.p.a - h * .9, fl = .75 + .25 * Math.sin(t * 17 + g.fase) * Math.sin(t * 5.3), gr = ctx.createRadialGradient(x, y, 0, x, y, 9 * fl); gr.addColorStop(0, 'rgba(255,200,110,' + .95 * N + ')'); gr.addColorStop(.3, 'rgba(255,140,50,' + .5 * N + ')'); gr.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 10, y - 10, 20, 20); } }
    /* bandeiras: tremulam; às vezes descem e são erguidas de novo */
    ctx.save();
    for (const m of mastros) { if (t > m.prox) { m.alvo = m.alvo ? 0 : 1; m.prox = t + (m.alvo ? rr(90, 200) : rr(6, 12)); } m.k += Math.sign(m.alvo - m.k) * Math.min(Math.abs(m.alvo - m.k), dt / 7);
      if (m.poste) { ctx.strokeStyle = 'rgba(48,42,38,.9)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(m.x, m.y0); ctx.lineTo(m.x, m.y1 - 2); ctx.stroke(); } const yb = m.y0 - (m.y0 - m.y1 - 9) * m.k - 9; if (m.k <= .02) continue;
      ctx.fillStyle = m.cor; ctx.globalAlpha = .92 * (1 - .5 * N); ctx.beginPath(); ctx.moveTo(m.x, yb); for (let i = 0; i <= 6; i++) { const u = i / 6; ctx.lineTo(m.x + u * 17, yb + Math.sin(t * 5.5 + m.f - u * 5) * 1.6 * u + u * 1.2); } for (let i = 6; i >= 0; i--) { const u = i / 6; ctx.lineTo(m.x + u * 17, yb + 9 * (1 - u * .12) + Math.sin(t * 5.5 + m.f - u * 5 - .5) * 1.8 * u + u * 1.2); } ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    /* patos, com rastro em V; desviam da queda */
    if (t > proxPatos && !patos.length && N < .7) { proxPatos = t + rr(50, 110); const dir = R() < .5 ? 1 : -1, y = rr(1100, 1135), n = 2 + ((R() * 3) | 0); for (let i = 0; i < n; i++) patos.push({ x: (dir > 0 ? 80 : 1650) - dir * i * rr(26, 40), y: y + rr(-6, 6), dir, vel: rr(13, 16), f: R() * 6 }); }
    ctx.save();
    for (let i = patos.length - 1; i >= 0; i--) { const p = patos[i]; p.x += p.dir * p.vel * dt; if ((p.dir > 0 && p.x > 1670) || (p.dir < 0 && p.x < 60)) { patos.splice(i, 1); continue; } if (p.x > 830 && p.x < 1040 && p.y < 1110) p.y += 6 * dt;
      const al = Math.max(0, Math.min(1, (p.x - 60) / 40, (1670 - p.x) / 40)) * (1 - .5 * N), bob = Math.sin(t * 2 + p.f) * .4;
      ctx.globalAlpha = al * .5; ctx.strokeStyle = 'rgba(245,242,232,.5)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.x - p.dir * 3, p.y + 1); ctx.lineTo(p.x - p.dir * 30, p.y - 2.5); ctx.moveTo(p.x - p.dir * 3, p.y + 1); ctx.lineTo(p.x - p.dir * 30, p.y + 4.5); ctx.stroke();
      ctx.globalAlpha = al; ctx.fillStyle = 'rgba(64,52,40,.95)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + bob, 5, 2.1, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(p.x + p.dir * 4.2, p.y - 2.6 + bob, 1.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,160,70,.95)'; ctx.fillRect(p.x + p.dir * 5.4 - (p.dir < 0 ? 1.6 : 0), p.y - 2.7 + bob, 1.6, .7); }
    ctx.restore();
    /* borboletas de dia, morcegos de noite, corvos no torreão, folhas no vento */
    ctx.save();
    if (dia > .3) for (const b of borbos) { const x = b.cx + Math.sin(t * .5 + b.f) * 60 + Math.sin(t * 2.3 + b.f) * 9, y = b.cy + Math.cos(t * .37 + b.f * 2) * 22 + Math.sin(t * 3.1 + b.f) * 5, w = Math.abs(Math.sin(t * 13 + b.f)); ctx.globalAlpha = (.25 + .45 * w) * dia; ctx.fillStyle = b.cor; ctx.fillRect(x - .3 - w * .9, y - .6, .6 + w * 1.8, 1.2); }
    if (N > .5) { ctx.strokeStyle = 'rgba(8,8,12,.9)'; ctx.lineWidth = 1; ctx.globalAlpha = N; for (const m of morcegos) { const x = 1100 + Math.sin(t * m.v + m.f) * 700 + Math.sin(t * 2.9 + m.f) * 40, y = 520 + Math.cos(t * m.v * 1.7 + m.f) * 260 + Math.sin(t * 4.3 + m.f) * 25, a = Math.sin(t * 19 + m.f) * 3; ctx.beginPath(); ctx.moveTo(x - 5, y - a); ctx.lineTo(x - 2, y + .5); ctx.lineTo(x, y - .8); ctx.lineTo(x + 2, y + .5); ctx.lineTo(x + 5, y - a); ctx.stroke(); } }
    ctx.globalAlpha = .8 * (1 - .7 * N); ctx.strokeStyle = 'rgba(22,20,22,1)'; ctx.lineWidth = .9;
    for (const c of corvos) { c.a += c.v * dt; const x = 1935 + Math.cos(c.a) * 150 * c.r, y = 120 + Math.sin(c.a) * 38 * c.r + Math.sin(c.a * 2.3) * 8, bt = Math.sin(t * 7 + c.a * 3) * 1.7, e = .8 + Math.sin(c.a) * .2; ctx.beginPath(); ctx.moveTo(x - 3.4 * e, y - bt); ctx.quadraticCurveTo(x - 1.2 * e, y - .8, x, y); ctx.quadraticCurveTo(x + 1.2 * e, y - .8, x + 3.4 * e, y - bt); ctx.stroke(); }
    if (R() < dt * .55 && folhas.length < 10) { const esq = R() < .35; folhas.push({ x: esq ? rr(20, 330) : rr(2250, 2560), y: esq ? rr(690, 880) : rr(520, 860), vx: rr(10, 26), vy: rr(14, 26), f: R() * 6, vida: 0, cor: R() < .5 ? 'rgb(150,140,70)' : 'rgb(110,125,60)' }); }
    for (let i = folhas.length - 1; i >= 0; i--) { const f = folhas[i]; f.vida += dt; f.x += (f.vx + Math.sin(t * 1.7 + f.f) * 16) * dt; f.y += (f.vy + Math.cos(t * 2.1 + f.f) * 7) * dt; if (f.vida > 9 || f.y > 1120) { folhas.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, f.vida * 2, 9 - f.vida) * .8 * (1 - .6 * N); ctx.fillStyle = f.cor; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(t * 3 + f.f); ctx.fillRect(-1.6, -.6, 3.2, 1.2); ctx.restore(); }
    ctx.restore();
  }
  return { desenha, anel: (x, y) => aneis.push({ x, y, esc: 1.6, vida: 0, pulo: false }) };
}
/* logo: 9 s em ferro, 17 s em latão; a troca (5 s) corre pelo traço das letras, com brasa e fumaça leve; o brilho só passa no latão.
   Ritmo e cores do protótipo. Sem ligação com o sangue (pedido do dono). Gráfico baixo ou movimento reduzido: latão parado. */
function ttLogo(cv, fc) {
  const W = 1200, H = 417, cx = cv.getContext('2d', { willReadFrequently: true }), fx = fc.getContext('2d'), img = n => { const i = new Image(); i.src = TT_DIR + n + '.png'; return i; }, LAT = img('logo-latao'); let FER = null, CAM = null, D = null, falhou = false, parado = -1;
  const estatico = m => { if (parado === m) return; const i = m ? LAT : FER; if (!i.complete || !i.naturalWidth) return; cx.clearRect(0, 0, W, H); cx.drawImage(i, 0, 0, W, H); parado = m; };
  const ler = i => { cx.clearRect(0, 0, W, H); cx.drawImage(i, 0, 0, W, H); return cx.getImageData(0, 0, W, H).data; };
  const ruido = (escalas, r) => { const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), out = new Float32Array(W * H); let soma = 0;
    for (const [passo, peso] of escalas) { const gw = Math.ceil(W / passo) + 2, g = new Float32Array(gw * (Math.ceil(H / passo) + 2)); for (let i = 0; i < g.length; i++) g[i] = rnd();
      for (let y = 0; y < H; y++) { const fy = y / passo, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty); for (let x = 0; x < W; x++) { const gx = x / passo, x0 = gx | 0, tx = gx - x0, sx = tx * tx * (3 - 2 * tx), a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1]; out[y * W + x] += ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy) * peso; } } soma += peso; }
    for (let i = 0; i < out.length; i++) out[i] /= soma; return out; };
  const prepara = () => { const MAT = [ler(FER), ler(LAT)], C = ler(CAM), N = ruido([[60, 1], [20, .5], [7, .25]], 7), F = ruido([[16, 1], [6, .5]], 31), idx = [], G0 = new Float32Array(W * H);
    for (let i = 0, j = 0; i < W * H; i++, j += 4) { const letra = Math.round(C[j] / 80); if (!letra || (MAT[0][j + 3] === 0 && MAT[1][j + 3] === 0)) continue; G0[i] = (C[j + 1] * 256 + C[j + 2]) / 65535 * .78 + (letra - 1) * .11 + (N[i] - .5) * .06; idx.push(i); }
    const saida = cx.createImageData(W, H); parado = -1; return { MAT, F, idx: Int32Array.from(idx), G: G0, saida, O: saida.data }; };
  const TROCA = 5, BRILHO = 4.5, FAIXA = .07, suave = k => k * k * (3 - 2 * k), fumaca = []; let mat = 0, troca = null, desde = 0, t0 = null, antes = null, sujo = false;
  function pinta(de, para, T, centro, forca, tempo) { const { MAT, F, idx, G: g0, O, saida } = D, A = MAT[de], B = MAT[para], piscar = .8 + .2 * Math.sin(tempo * 21) * Math.sin(tempo * 6.7), desl = (((tempo * .9) % 1) * H | 0) * W; O.fill(0);
    for (let n = 0; n < idx.length; n++) { const i = idx[n], j = i * 4, g = g0[i]; let m = 0; if (T !== null) { if (g < T - FAIXA) m = 1; else if (g < T) m = (T - g) / FAIXA; }
      let r = A[j] + (B[j] - A[j]) * m, v = A[j + 1] + (B[j + 1] - A[j + 1]) * m, b = A[j + 2] + (B[j + 2] - A[j + 2]) * m;
      if (T !== null) { const d = Math.abs(g - (T - FAIXA * .5)) / (FAIXA * .5); if (d < 1.8) { const fl = F[(i + desl) % (W * H)], gl = (1 - d / 1.8) * (.4 + .8 * fl) * piscar; r += 255 * gl; v += (140 * fl + 45) * gl; b += 20 * gl * fl; }   /* brasa */
        const q = (g - T) / .12; if (q > 0 && q < 1) { const h2 = (1 - q) * .45; r += 100 * h2; v += 25 * h2; } }   /* esquenta um pouco antes */
      if (centro !== null) { const e = (g - centro) / .07, I = Math.exp(-e * e) * forca; r += 255 * I; v += 232 * I; b += 185 * I; }
      O[j] = r; O[j + 1] = v; O[j + 2] = b; O[j + 3] = A[j + 3] + (B[j + 3] - A[j + 3]) * m; }
    cx.putImageData(saida, 0, 0); parado = -1; }
  const solta = (T, dt) => { if (Math.random() >= dt * 14) return; for (let k = 0; k < 300; k++) { const i = D.idx[(Math.random() * D.idx.length) | 0]; if (Math.abs(D.G[i] - (T - FAIXA * .5)) < FAIXA * .6) { fumaca.push({ x: i % W + W * .15, y: ((i / W) | 0) + H * .6, vx: (Math.random() - .5) * 14, vy: -(22 + Math.random() * 26), r: 14 + Math.random() * 10, vida: 0, dura: 2.8 + Math.random() * 1.8, gira: Math.random() * 6 }); break; } } };
  const fumo = dt => { if (!fumaca.length && !sujo) return; fx.clearRect(0, 0, fc.width, fc.height); sujo = fumaca.length > 0;
    for (let n = fumaca.length - 1; n >= 0; n--) { const p = fumaca[n]; p.vida += dt; if (p.vida > p.dura) { fumaca.splice(n, 1); continue; } const k = p.vida / p.dura; p.x += (p.vx + Math.sin(p.gira + p.vida * 1.3) * 9) * dt; p.y += p.vy * dt; p.vy *= 1 - .25 * dt; const r = p.r * (1 + k * 3.2), a = .15 * Math.sin(Math.PI * Math.min(1, k * 1.15)), gr = fx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, 'rgba(150,140,128,' + a + ')'); gr.addColorStop(1, 'rgba(150,140,128,0)'); fx.fillStyle = gr; fx.beginPath(); fx.arc(p.x, p.y, r, 0, 7); fx.fill(); } };
  const ok = i => i && i.complete && i.naturalWidth;
  function quadro(ms) {
    if (!TITLE.on) return; requestAnimationFrame(quadro); if (antes !== null && ms - antes < 30) return; const dt = antes === null ? 0 : Math.min(.1, (ms - antes) / 1000); antes = ms;
    if (ttCalmo() || falhou) { fumaca.length = 0; fumo(0); estatico(1); t0 = null; troca = null; return; }
    if (!D) { if (!FER) { FER = img('logo-ferro'); CAM = img('logo-caminho'); CAM.onerror = FER.onerror = () => { falhou = true; }; } if (!ok(FER)) return; estatico(0); if (!ok(LAT) || !ok(CAM)) return; try { D = prepara(); } catch (e) { falhou = true; return; } }
    if (t0 === null) { t0 = ms; mat = 0; desde = 0; } const tempo = (ms - t0) / 1000; fumo(dt);
    if (!troca && tempo - desde > (mat ? 17 : 9)) troca = { para: 1 - mat, ini: tempo };
    if (troca) { const k = Math.min((tempo - troca.ini) / TROCA, 1), T = -FAIXA + suave(k) * (1 + 2.5 * FAIXA); pinta(mat, troca.para, T, null, 0, tempo); solta(T, dt); if (k >= 1) { mat = troca.para; desde = tempo; troca = null; } return; }
    const tb = mat ? tempo - desde - 2 : -1, fase = tb % 9.5; if (tb >= 0 && fase < BRILHO) { const k = fase / BRILHO; pinta(1, 1, null, -.12 + suave(k) * 1.24, .5 * Math.sin(Math.PI * k), tempo); } else estatico(mat);
  }
  requestAnimationFrame(quadro); TITLE.logo = () => ({ mat, troca: !!troca, falhou, pronta: !!D });
}
/* som: o navegador só deixa tocar depois de um clique ou tecla. Cachoeira na hora, música 3 s depois; as duas repetem sem falha. */
function ttSom(botao, dica) {
  let ac = null, gG, gA, gM, ligado = false; const vol = (k, d) => { const v = typeof SET !== 'undefined' ? +SET[k] : NaN; return isFinite(v) ? Math.max(0, Math.min(1, v)) : d; }, sobe = (g, v, t) => g.gain.setTargetAtTime(v, ac.currentTime, t);
  const busca = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return ac.decodeAudioData(await r.arrayBuffer()); };
  const fonte = (b, g, t) => { if (!ac) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(t); };
  const inicia = () => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); gG = ac.createGain(); gG.gain.value = vol('vol', 1); gG.connect(ac.destination); gA = ac.createGain(); gA.gain.value = 0; gA.connect(gG); gM = ac.createGain(); gM.gain.value = vol('volMus', .3); gM.connect(gG); const t0 = ac.currentTime;
    busca('audio/som-cachoeira.mp3').then(b => { fonte(b, gA, 0); sobe(gA, vol('volAmb', .1), 1.5); }).catch(() => { }); busca('audio/musica.mp3').then(b => fonte(b, gM, Math.max(ac.currentTime, t0 + 3))).catch(() => { }); };
  const liga = sim => { ligado = sim; botao.textContent = sim ? '🔊' : '🔇'; botao.setAttribute('aria-label', sim ? 'Desligar o som' : 'Ligar o som'); dica.hidden = true; if (sim && !ac) inicia(); if (!ac) return; if (sim) ac.resume(); sobe(gG, sim ? vol('vol', 1) : 0, .3); };
  const solta = () => { document.removeEventListener('pointerup', primeira, true); document.removeEventListener('keydown', primeira, true); };
  const primeira = e => { if (e.target && e.target.closest && e.target.closest('#tt-som')) return; solta(); if (TITLE.on && !ligado) liga(true); };
  botao.onclick = () => { solta(); liga(!ligado); if (typeof SET !== 'undefined') { SET.somOff = !ligado; saveSettings(); } };
  if (typeof SET !== 'undefined' && SET.somOff) dica.hidden = true; else { document.addEventListener('pointerup', primeira, true); document.addEventListener('keydown', primeira, true); }   /* quem desligou antes não ouve nada até ligar de novo */
  TITLE.som = { aplica: () => { if (!ac) return; if (ligado) sobe(gG, vol('vol', 1), .1); sobe(gA, vol('volAmb', .1), .1); sobe(gM, vol('volMus', .3), .1); }, fim: () => { solta(); if (ac) { const a = ac; ac = null; a.close().catch(() => { }); } TITLE.som = null; }, estado: () => ({ ligado, ac: ac && ac.state, geral: gG && gG.gain.value, mus: gM && gM.gain.value, amb: gA && gA.gain.value }) };
}
function realmScreen() { realmWorlds(); realmScan(); }
function realmWorlds() {
  const box = document.getElementById('nae-rworlds'); if (!box || typeof worldsList !== 'function') return; const L = worldsList(), esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const dt = t => { if (!t) return 'antigo'; const d = new Date(t); return d.toLocaleDateString('pt-BR') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  /* o último mundo jogado fica no topo (e já vem marcado); "Mundo novo" fica separado embaixo */
  box.innerHTML = (L.length ? '<div class="nae-rwh">Mundos guardados</div>' : '')
    + L.map((w, i) => `<label class="nae-rw${i === 0 ? ' last' : ''}"><input type="radio" name="nae-rw" value="${esc(w.id)}"${i === 0 ? ' checked' : ''}><span><b>${esc(w.n)}${i === 0 ? ' <em class="nae-rwtag">último jogado</em>' : ''}</b><small>${w.own ? 'seu mundo' : 'cópia do reino de ' + esc(w.h || '?')} · salvo em ${dt(w.t)}</small></span>${w.id !== 'legacy' ? `<button class="nae-link" data-wexp="${esc(w.id)}" title="Baixar este mundo num arquivo, para guardar ou levar a outro computador">exportar</button><button class="nae-link" data-wdel="${esc(w.id)}" title="Apagar este mundo">apagar</button>` : ''}</label>`).join('')
    ;
  let nw = document.getElementById('nae-rwnewbox'); if (!nw) { nw = document.createElement('div'); nw.id = 'nae-rwnewbox'; box.after(nw); }   /* "Mundo novo" fora da lista rolável, sempre à vista */
  nw.innerHTML = '<div class="nae-rwh">' + (L.length ? 'Ou comece do zero' : 'Mundo') + '</div><label class="nae-rw nae-rwnew"><input type="radio" name="nae-rw" value="new"' + (L.length ? '' : ' checked') + '><span><b>✦ Mundo novo</b><small>Cidade do zero: ninguém tem casa nem negócio, economia nova.</small></span></label><label class="nae-link" style="cursor:pointer;display:inline-block;margin-top:8px" title="Traz um mundo exportado de outro computador">Importar mundo (.json)<input type="file" id="nae-wimp" accept=".json,application/json" style="display:none"></label>';
  { const im = nw.querySelector('#nae-wimp'); if (im) im.onchange = () => { const f = im.files && im.files[0]; if (f) worldImport(f, (ok, why) => { setStatus(ok ? 'Mundo importado: ' + ok + '. Ele já está no topo da lista.' : why === 'old' ? 'Esse mundo é de uma versão antiga do jogo (antes da ' + WORLD_MIN_VER + ') e não vale mais.' : 'Arquivo de mundo inválido.', !ok); realmWorlds(); }); }; }
  box.querySelectorAll('[data-wexp]').forEach(b => b.onclick = e => { e.preventDefault(); worldExport(b.dataset.wexp); });
  box.querySelectorAll('[data-wdel]').forEach(b => b.onclick = e => { e.preventDefault(); if (b.dataset.sure) { worldDelete(b.dataset.wdel); realmWorlds(); } else { b.dataset.sure = 1; b.textContent = 'confirmar?'; } });
}
/* levar um mundo guardado para outro computador: tudo o que o anfitrião salvou daquele mundo vai num arquivo .json */
function worldExport(id) { const pre = worldPre(id), ix = worldsIndex(); if (!pre || !ix[id]) return; hsDump(pre, keys => worldExport2(id, ix, keys)); }   /* etapa A: lê também o IndexedDB */
function worldExport2(id, ix, keys) { try {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ naeWorld: 1, at: Date.now(), ver: VERSION, id, meta: ix[id], keys })], { type: 'application/json' })); a.download = 'nae-mundo-' + String(ix[id].n || 'nae').replace(/[^\wÀ-ÿ-]+/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); setStatus('Mundo exportado. Leve o arquivo e use "Importar mundo" no outro computador.'); } catch (e) { setStatus('Não foi possível exportar o mundo.', true); } }
function worldImport(file, done) { const r = new FileReader(); r.onerror = () => done(null); r.onload = () => { try { const d = JSON.parse(r.result); if (!d || d.naeWorld !== 1 || !d.keys || !/^w[a-z0-9]+$/i.test(String(d.id || ''))) throw 0; if (worldOld({ v: d.ver })) { done(null, 'old'); return; } const pre = worldPre(d.id);
  hsImport(pre, d.keys, okI => { if (!okI) { done(null); return; }   /* se já existia aqui, o arquivo vale; vai para o IndexedDB (e o localStorage enquanto couber) */
    const ix = worldsIndex(), m = d.meta || {}; ix[d.id] = { n: String(m.n || 'Nae').slice(0, 28), t: Date.now(), h: String(m.h || ''), own: !!m.own, v: d.ver }; worldsSave(ix); done(ix[d.id].n); }); } catch (e) { done(null); } }; r.readAsText(file); }
/* A tela Reinos procura ao abrir e de novo sozinha, 10 s depois de cada busca, enquanto está à vista (v1.432.2) */
const RSCAN = { id: 0, ini: 0, fim: 0, busca: false, L: [], falta: {}, html: '' };
function realmHtml(L) {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  if (!L.length) return '<div class="sv-empty">Nenhum reino aberto agora. Esta lista se atualiza sozinha; ou crie o seu abaixo!</div>';
  return L.map(r => { const ok = !r.ver || r.ver === VERSION; return `<div class="nae-rrow${ok ? '' : ' off'}"><div><b>${esc(r.realm || 'Reino de ' + (r.name || '?'))}${r.lock ? ' 🔒' : ''}</b><small>anfitrião ${esc(r.name || '?')} · ${r.n || 0} jogador${r.n === 1 ? '' : 'es'} · código ${esc(r.code)}${ok ? '' : ' · versão ' + esc(r.ver) + ' (diferente da sua)'}</small></div><button class="btn" data-rjoin="${esc(r.code)}" ${ok ? '' : 'disabled'}>Entrar</button></div>`; }).join('');
}
/* busca sozinha: um reino que não respondeu uma vez continua na lista; só sai se faltar em duas buscas seguidas */
function realmJunta(L, auto) {
  const falta = {}, tem = new Set(L.map(r => r.code)), fica = auto ? RSCAN.L.filter(r => !tem.has(r.code) && !RSCAN.falta[r.code]) : [];
  fica.forEach(r => { falta[r.code] = 1; }); RSCAN.falta = falta;
  return RSCAN.L = L.concat(fica).sort((a, b) => a.slot - b.slot);
}
function realmScan(auto) {
  const box = document.getElementById('nae-rlist'); if (!box || typeof Net === 'undefined') return; auto = auto === true;
  if (!auto) { RSCAN.html = ''; box.innerHTML = '<div class="sv-empty">Procurando reinos...</div>'; }
  const id = ++RSCAN.id; RSCAN.busca = true; RSCAN.ini = Date.now();
  Net.scan(list => { if (id !== RSCAN.id) return;   /* uma busca mais nova já começou */
    RSCAN.busca = false; RSCAN.fim = Date.now(); const L = realmJunta(list, auto); if (TITLE.on && TITLE.reinos) TITLE.reinos(L);
    const h = realmHtml(L); if (h === RSCAN.html) return; RSCAN.html = h;   /* nada mudou: não mexe na tela */
    const f = document.activeElement, cod = f && box.contains(f) && f.dataset ? f.dataset.rjoin : '';
    box.innerHTML = h; box.querySelectorAll('[data-rjoin]').forEach(b => { b.onclick = () => devGate(() => realmJoin(b.dataset.rjoin)); if (cod && b.dataset.rjoin === cod) b.focus(); }); });
}
function realmAuto() {
  const box = document.getElementById('nae-rlist'), bt = document.getElementById('nae-rscan'); if (!box || !box.offsetParent || !box.closest('#ent') || document.hidden || typeof Net === 'undefined' || (bt && bt.disabled)) return;   /* fora da tela Reinos (a lista volta para o lobby antigo, por trás), aba escondida ou já entrando num reino (lockLobby) */
  const t = Date.now(); if (RSCAN.busca ? t - RSCAN.ini > 30000 : t - RSCAN.fim >= 10000) realmScan(true);   /* busca que nunca respondeu: recomeça em 30 s */
}
setInterval(realmAuto, 1000);
/* informações discretas: reinos abertos, "Continuar" para quem já tem herói e as folhas do rodapé */
function ttInfo(m) {
  const bj = m.querySelector('button.jogar'); let quem = null, t = 0, buscando = false;
  const heroi = () => { let nm = ''; try { const L = Object.values(typeof loadChars === 'function' ? loadChars() : {}).filter(c => c && c.name).sort((a, b) => (b.t || 0) - (a.t || 0)); nm = L.length ? String(L[0].name) : ''; } catch (e) { } if (nm === quem) return; quem = nm; bj.textContent = nm ? 'Continuar' : 'Jogar'; if (nm) { const s = document.createElement('small'); s.textContent = 'como ' + nm; bj.appendChild(s); } };
  const reinos = L => { const n = L.length, j = L.reduce((a, r) => a + (+r.n || 0), 0), p = m.querySelector('#tt-ponto'), x = m.querySelector('#tt-reinos'); p.hidden = !n; x.textContent = ''; const b = document.createElement('b'); b.textContent = n ? n + (n === 1 ? ' reino aberto' : ' reinos abertos') : 'Nenhum reino aberto agora'; x.appendChild(b); if (j) x.appendChild(document.createTextNode(' · ' + j + (j === 1 ? ' jogador' : ' jogadores'))); };
  TITLE.reinos = reinos; heroi();
  setInterval(() => { if (!TITLE.on || document.hidden) return; heroi(); if (t-- > 0 || buscando || typeof Net === 'undefined' || document.body.classList.contains('ent-on')) return; t = 90; buscando = true; Net.scan(L => { buscando = false; if (TITLE.on) reinos(L); }); }, 1000);   /* procura ao abrir e a cada minuto e meio */
  m.querySelectorAll('[data-folha]').forEach(b => b.onclick = () => ttFolha(b.dataset.folha));
}
const TT_FOLHAS = {
  creditos: ['Créditos', '<p><b>Nae</b> é criado e dirigido por Sxan.</p><p><b>Música da tela inicial:</b> Mark Stewart Anderson, <i>All I\'ve Ever Wanted</i>. A música e o som da cachoeira são temporários, até a trilha original.</p><p><b>Tecnologia:</b> Three.js e PeerJS, de código aberto (licença MIT). <b>Letras:</b> Cormorant Garamond, IM Fell English, Cinzel e Alegreya, do Google Fonts.</p>'],
  termos: ['Termos de uso', '<p>Nae é gratuito e está em <b>alfa aberta</b>: há defeitos, regras mudam, e heróis e mundos podem ser reiniciados antes do lançamento.</p><p>Cada reino roda no navegador do anfitrião. Ele escolhe quem entra, e o reino fecha quando ele sai.</p><p>Trate os outros jogadores com respeito. Não use o jogo para assediar, enganar ou prejudicar alguém.</p><p>O jogo é oferecido como está, sem garantia de funcionar sempre. Guarde cópias: dá para exportar o herói no menu do jogo e o mundo na lista de reinos.</p><p>Dúvidas: <a href="https://discord.gg/2Acc6Vagx" target="_blank" rel="noopener">Discord do Nae</a>.</p>'],
  privacidade: ['Privacidade', '<p>Não há conta nem cadastro. <b>Heróis, mundos e configurações ficam guardados no seu navegador.</b> Se você limpar os dados do site, eles somem.</p><p>Ao entrar num reino, o seu herói e o que você escreve no chat vão para o anfitrião e para quem está jogando. O anfitrião guarda no navegador dele o mundo do reino, com o que os heróis têm nele.</p><p>A conexão é direta entre os jogadores, e por isso eles podem ver o seu endereço de internet (IP). Serviços de terceiros ajudam a abrir a conexão (PeerJS, Google e ExpressTURN) e entregam partes do jogo (GitHub Pages, Google Fonts e unpkg); eles também recebem o seu IP.</p><p>Nae não tem anúncios nem programa de rastreamento.</p>'] };
function ttFolha(k) { const F = TT_FOLHAS[k]; if (!F) return; const v = document.querySelector('.tt-folha'); if (v) v.remove(); const d = document.createElement('div'); d.className = 'tt-folha'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', F[0]); d.innerHTML = '<div><h2>' + F[0] + '</h2>' + F[1] + '<button type="button" class="fechar">Fechar</button></div>';
  const some = () => { d.remove(); document.removeEventListener('keydown', esc, true); }, esc = e => { if (e.key === 'Escape') { e.stopPropagation(); some(); } }; d.onclick = e => { if (e.target === d || e.target.closest('.fechar')) some(); }; document.addEventListener('keydown', esc, true); document.body.appendChild(d); d.querySelector('.fechar').focus(); }
// ---------- menu minimalista ----------
function titleMenu() {
  const lob = document.getElementById('lobby'); if (!lob) return;
  document.body.classList.add('nae');
  const m = document.createElement('div'); m.id = 'title-menu';
  m.innerHTML = '<h1 class="tt-logo"><canvas id="tt-fumo" width="1560" height="750" aria-hidden="true"></canvas><canvas id="tt-logo" width="1200" height="417" role="img" aria-label="Nae"></canvas></h1><nav class="nae-nav nae-nav2" aria-label="Menu principal">' + [['heroes', 'Jogar'], ['opts', 'Configurações'], ['guide', 'Enciclopédia'], ['road', 'Roadmap']].concat(naeMostraCliente() ? [['win', 'Baixar para Windows']] : [], naeMostraInstalar() ? [['app', 'Instalar no celular']] : [], [['quit', 'Sair']]).map(([k, n]) => '<button data-p="' + k + '"' + (k === 'heroes' ? ' class="jogar"' : k === 'guide' || k === 'road' || k === 'win' || k === 'app' || k === 'quit' ? ' class="menor"' : '') + '>' + n + '</button>').join('') + '</nav>'
    + '<div id="tt-estado" aria-live="polite"><div class="linha"><span class="ponto" id="tt-ponto" hidden></span><span id="tt-reinos">Procurando reinos…</span></div><div class="novidade"><b>Novidades · ' + VERSION + '</b><br>' + VERSION_TIT + '. <a href="roadmap.html" target="_blank" rel="noopener">Ler mais</a></div></div>'
    + '<div id="tt-topo"><a class="icone" href="https://discord.gg/2Acc6Vagx" target="_blank" rel="noopener" aria-label="Comunidade no Discord" title="Discord"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.3 5.3A17 17 0 0 0 15 4l-.5 1a15.6 15.6 0 0 0-5 0L9 4a17 17 0 0 0-4.3 1.3C2 9.4 1.3 13.4 1.6 17.3A17.2 17.2 0 0 0 6.9 20l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12.2 12.2 0 0 0 10.6 0l.4.3a11 11 0 0 1-1.7.8l1.1 1.8a17.1 17.1 0 0 0 5.3-2.7c.4-4.5-.7-8.5-3.1-12ZM8.7 15c-1 0-1.9-1-1.9-2.1S7.6 10.8 8.7 10.8s1.9 1 1.9 2.1-.8 2.1-1.9 2.1Zm6.6 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Z"/></svg></a><button class="icone" id="tt-som" type="button" aria-label="Ligar o som" title="Som">🔇</button></div>'
    + '<div id="tt-ouvir">Clique para ouvir</div>'
    + '<footer id="tt-rodape"><div><b>Alfa aberta</b> · <span id="nae-ver">' + VERSION + '</span> · o progresso pode ser reiniciado antes do lançamento</div><div class="mus">Música: Mark Stewart Anderson — <i>All I\'ve Ever Wanted</i> (temporária, até a trilha original)</div><div><button type="button" data-folha="creditos">Créditos</button> · <button type="button" data-folha="termos">Termos de uso</button> · <button type="button" data-folha="privacidade">Privacidade</button></div></footer>';
  lob.appendChild(m);
  ttLogo(m.querySelector('#tt-logo'), m.querySelector('#tt-fumo')); ttSom(m.querySelector('#tt-som'), m.querySelector('#tt-ouvir')); ttInfo(m);
  const opts = document.createElement('section'); opts.id = 'nae-opts'; opts.className = 'nae-opts';
  opts.innerHTML = '<button class="nae-back" id="nae-oback">← Menu</button><h2>Configurações</h2><label>Qualidade gráfica</label><div class="nae-row" id="nae-q" style="flex-wrap:wrap"><button data-q="auto">Automática</button><button data-q="min">Mínima</button><button data-q="vlow">Muito baixa</button><button data-q="low">Baixa</button><button data-q="med">Média</button><button data-q="high">Alta</button><button data-q="ultra">Ultra</button></div><p class="hint">As demais opções ficam no menu de pausa, dentro do jogo (Esc).</p>'
    + '<div class="tt-vols">' + [['vol', 'Volume geral', 1], ['volMus', 'Música', .3], ['volAmb', 'Ambiente', .1]].map(([k, n, d]) => { const v = typeof SET !== 'undefined' && isFinite(+SET[k]) ? +SET[k] : d, pc = Math.round(v * 100); return '<label for="tt-' + k + '">' + n + '</label><input type="range" id="tt-' + k + '" data-vol="' + k + '" min="0" max="100" step="1" value="' + pc + '"><output id="tt-' + k + '-pc" for="tt-' + k + '">' + pc + '%</output>'; }).join('') + '</div><p class="hint">Por enquanto só a tela inicial tem som.</p>';
  lob.querySelector('.scroll').appendChild(opts);
  opts.querySelectorAll('[data-vol]').forEach(r => r.oninput = () => { const k = r.dataset.vol; if (typeof SET !== 'undefined') { SET[k] = +r.value / 100; saveSettings(); } document.getElementById('tt-' + k + '-pc').textContent = r.value + '%'; if (TITLE.som) TITLE.som.aplica(); });
  opts.querySelector('#nae-oback').onclick = () => { document.body.classList.remove('tp-open', 'nae-playing'); m.querySelectorAll('nav button').forEach(b => b.classList.remove('on')); };
  { // importar herói de um arquivo exportado em outro navegador
    const box = document.createElement('div'); box.className = 'nae-dev';
    box.innerHTML = '<label>Importar herói</label><div class="nae-row"><label class="btn ghost" style="cursor:pointer">Escolher arquivo .json<input type="file" id="title-imp" accept=".json,application/json" style="display:none"></label></div><small id="title-imp-st">Use o arquivo de “Exportar herói” (menu do jogo → Progresso).</small>';
    opts.appendChild(box);
    box.querySelector('#title-imp').onchange = ev => { const f = ev.target.files && ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!d || !d.heroes) throw 0; const all = loadChars(); let n = 0, last = null; for (const k in d.heroes) if (d.heroes[k] && d.heroes[k].name) { all[k] = d.heroes[k]; n++; last = d.heroes[k]; } localStorage.setItem(SAVE_KEY, JSON.stringify(all)); box.querySelector('#title-imp-st').textContent = n + ' herói(s) importado(s).'; if (last) { document.getElementById('name').value = last.name; chosenClass = last.cls; if (window.naeQuick) window.naeQuick(); } } catch (e) { box.querySelector('#title-imp-st').textContent = 'Arquivo inválido.'; } }; r.readAsText(f); };
  }
  { // senha do criador: fica salva neste navegador; ao entrar, pergunta se é o Tecelão ou um herói normal
    const box = document.createElement('div'); box.className = 'nae-dev';
    box.innerHTML = '<label>Senha do Criador</label><div class="nae-row"><input id="nae-devpw" type="password" maxlength="24" placeholder="(opcional)" autocomplete="off"><button id="nae-devsave">Salvar</button><button id="nae-devclr">Apagar</button></div><small id="nae-devst"></small>';
    opts.appendChild(box);
    const st = () => { let has = false; try { has = !!localStorage.getItem('nae-dev'); } catch (e) { } box.querySelector('#nae-devst').textContent = has ? 'Senha salva neste navegador. Ao entrar você escolhe: Tecelão ou herói normal.' : 'Nenhuma senha salva.'; };
    box.querySelector('#nae-devsave').onclick = () => { const v = box.querySelector('#nae-devpw').value.trim(); if (!v) return; try { localStorage.setItem('nae-dev', v.toUpperCase()); } catch (e) { } box.querySelector('#nae-devpw').value = ''; st(); };
    box.querySelector('#nae-devclr').onclick = () => { try { localStorage.removeItem('nae-dev'); } catch (e) { } st(); };
    st();
  }
  { // Jogar = continuar rápido com o herói atual; Personagens = escolher/criar/editar heróis
    const scroll = lob.querySelector('.scroll'), start = scroll.querySelector('.start');
    const q = document.createElement('section'); q.id = 'nae-quick'; q.className = 'nae-quick'; scroll.insertBefore(q, start);
    const tp = document.createElement('div'); tp.id = 'nae-toplay'; tp.className = 'nae-toplay'; tp.innerHTML = '<button class="btn gold">Jogar com este herói ▸</button>'; scroll.insertBefore(tp, start);
    tp.querySelector('button').onclick = () => open('play');
    window.naeQuick = () => {
      const nm = (document.getElementById('name') || {}).value || '', cls = typeof chosenClass !== 'undefined' ? chosenClass : 'knight';
      let sv = null; try { sv = nm.trim() && typeof loadChars === 'function' ? loadChars()[charKey(nm, cls)] : null; } catch (e) { }
      const cn = typeof CLASSES !== 'undefined' && CLASSES[cls] ? CLASSES[cls].name : cls;
      q.innerHTML = nm.trim() ? '<div class="nq-card"><div class="nq-who"><b>' + nm.replace(/</g, '') + '</b><span>' + cn + (sv ? ' · nível ' + (sv.lvl || 1) + ' · ' + (sv.gold || 0) + ' ouro' : ' · herói novo') + '</span></div><button class="btn ghost" id="nq-change">Trocar herói</button></div>'
        : '<div class="nq-card"><div class="nq-who"><b>Nenhum herói ainda</b><span>Crie o seu em Personagens.</span></div><button class="btn gold" id="nq-change">Criar herói</button></div>';
      q.querySelector('#nq-change').onclick = () => open('chars');
      if (nm.trim()) { const e = document.createElement('div'); e.className = 'nq-enter'; e.innerHTML = '<button class="btn gold" id="nq-enter">Entrar no reino ▸</button><small>Entra no reino aberto ou abre um com você de anfitrião. Outros reinos e código de sala em Reinos online.</small>'; q.appendChild(e); e.querySelector('button').onclick = ev => quickEnter(ev.currentTarget); }
    };
  }
  document.body.classList.add('nae-ready');
  const markQ = () => opts.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('on', (typeof SET !== 'undefined' && (SET.quality || 'auto')) === b.dataset.q));
  opts.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (typeof SET !== 'undefined') { SET.quality = b.dataset.q; try { saveSettings(); } catch (e) { } } markQ(); }); markQ();
  // painel de heróis: depois de escolher, "Continuar" leva aos Reinos Online
  { const sc = lob.querySelector('.scroll'), cont = document.createElement('div'); cont.id = 'nae-cont'; cont.innerHTML = '<button class="btn gold" id="nae-contb">Continuar com este herói ▸</button><small id="nae-cont-st"></small>'; sc.appendChild(cont);
    const rl = document.createElement('section'); rl.id = 'nae-realm'; rl.innerHTML = '<button class="nae-back" id="nae-rback">← Trocar de herói</button><h2>Reinos Online</h2><p class="hint" id="nae-rwho"></p><div id="nae-rmsg" class="nae-rmsg hidden"></div>'
      + '<div class="nae-rsec"><div class="nae-rhead"><b>Reinos abertos</b><button class="nae-link" id="nae-rscan">Procurar de novo</button></div><div id="nae-rlist" class="nae-rlist"><div class="sv-empty">Procurando reinos...</div></div>'
      + '<div class="nae-rcode"><input id="nae-rcode" maxlength="8" placeholder="Código do reino (ex.: S2)" autocomplete="off"><button class="btn" id="nae-rjoin">Entrar pelo código</button></div></div>'
      + '<div class="nae-rsec"><div class="nae-rhead"><b>Criar reino</b></div><div class="nae-rform"><label>Nome do reino<input id="nae-rname" maxlength="28" placeholder="Reino de ..."></label><label>Senha (opcional)<input id="nae-rpw" maxlength="24" type="password" placeholder="sem senha: qualquer um entra" autocomplete="new-password"></label>'
      + '<label>Mundo</label><div id="nae-rworlds" class="nae-rworlds"></div><button class="btn gold" id="nae-rcreate">Criar reino ▸</button></div></div>'; sc.appendChild(rl);
    cont.querySelector('#nae-contb').onclick = () => { const nm = (document.getElementById('name') || {}).value || ''; if (!nm.trim()) { document.getElementById('nae-cont-st').textContent = 'Escolha um herói ou crie um novo (dê um nome).'; return; }
      const cn = typeof CLASSES !== 'undefined' && CLASSES[chosenClass] ? CLASSES[chosenClass].name : ''; document.getElementById('nae-rwho').textContent = 'Você entra como ' + nm.trim() + (cn ? ', ' + cn : '') + '. Entre no reino de alguém ou crie o seu: cada reino tem o mundo do seu anfitrião.'; document.getElementById('nae-rname').placeholder = 'Reino de ' + nm.trim(); realmScreen(); open('realm'); };
    rl.querySelector('#nae-rback').onclick = () => open('heroes');
    rl.querySelector('#nae-rscan').onclick = () => realmScan();
    rl.querySelector('#nae-rjoin').onclick = () => devGate(() => realmJoin(document.getElementById('nae-rcode').value));
    rl.querySelector('#nae-rcreate').onclick = () => { const sel = document.querySelector('input[name=nae-rw]:checked'); devGate(() => realmCreate({ name: document.getElementById('nae-rname').value, pw: document.getElementById('nae-rpw').value, wid: sel && sel.value !== 'new' ? sel.value : null })); };
    try { const msg = sessionStorage.getItem('nae-realm-msg'); if (msg) { sessionStorage.removeItem('nae-realm-msg'); const b = document.getElementById('nae-rmsg'); b.textContent = msg; b.classList.remove('hidden'); setTimeout(() => document.getElementById('nae-contb') && document.getElementById('name').value.trim() && document.getElementById('nae-contb').click(), 400); } } catch (e) { } }
  const open = k => {
    if (k === 'guide') { window.open('enciclopedia.html', '_blank', 'noopener'); return; }
    if (k === 'road') { window.open('roadmap.html', '_blank', 'noopener'); return; }
    if (k === 'win') { window.open(NAE_CLIENTE_WIN, '_blank', 'noopener'); return; }
    if (k === 'app') { naeInstalar(); return; }
    if (k === 'quit') { window.close(); setTimeout(() => { if (!document.hidden) { const d = document.getElementById('nae-quitmsg') || Object.assign(document.createElement('div'), { id: 'nae-quitmsg' }); d.textContent = 'O navegador não deixou o jogo fechar a aba sozinho. Feche a aba normalmente (Ctrl+W).'; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); } }, 300); return; }
    document.body.classList.toggle('nae-playing', k === 'heroes' || k === 'realm');
    const same = document.body.dataset.tp === k && document.body.classList.contains('tp-open');
    m.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', !same && b.dataset.p === k));
    if (same) { document.body.classList.remove('tp-open'); return; }
    document.body.dataset.tp = k; document.body.classList.add('tp-open'); if (k === 'play' && window.naeQuick) window.naeQuick();
    if (k === 'chars' || k === 'heroes') { const s = document.getElementById('saved'); if (s) s.scrollIntoView({ block: 'center' }); }
    if (k === 'realms' && typeof scanServers === 'function') scanServers();
  };
  m.querySelectorAll('nav button').forEach(b => b.onclick = () => open(b.dataset.p));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('tp-open') && !G.started) { document.body.classList.remove('tp-open', 'nae-playing'); m.querySelectorAll('nav button').forEach(b => b.classList.remove('on')); } });
}
(function () {
  const go = () => { document.title = GAME_NAME; titleMenu(); titleScene(); const iv = setInterval(() => { if (typeof G !== 'undefined' && G.started) { TITLE.on = false; const fo = document.querySelector('.tt-folha'); if (fo) fo.remove(); document.body.classList.remove('nae', 'tp-open'); clearInterval(iv); } }, 300); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* v1.413.1: o cliente para Windows (tools/cliente-windows), hospedado nas Releases do GitHub. O botão aparece só no Windows, em computador, e não dentro do próprio cliente. */
const NAE_CLIENTE_WIN = 'https://github.com/djsxan/nae/releases/latest';
function naeMostraCliente() { try { const ua = navigator.userAgent || ''; if (!/Windows/.test(ua) || /Electron/.test(ua)) return false; return !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches); } catch (e) { return false; } }
/* v1.414.0: instalável no celular (manifest.webmanifest + sw.js). O item aparece em aparelho de toque, fora do aplicativo já instalado.
   Android (Chrome, Edge, Samsung): o navegador entrega um convite (guardado em window.naeConvite pelo index.html) e o toque abre a caixa de instalar.
   iPhone e iPad não têm convite: o jeito é o botão Compartilhar do Safari, então o toque mostra as instruções. */
function naeNoApp() { try { return !!(navigator.standalone || (typeof matchMedia === 'function' && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches))); } catch (e) { return false; } }
function naeMostraInstalar() { try { if (naeNoApp() || window.naeInstalado || /Electron/.test(navigator.userAgent || '')) return false; return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } }
function naeInstalarAviso(html) { let d = document.getElementById('nae-appmsg'); if (!d) { d = document.createElement('div'); d.id = 'nae-appmsg'; d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9000;width:min(420px,88vw);background:rgba(20,14,10,.96);border:1px solid rgba(201,162,74,.6);border-radius:10px;padding:18px 20px;color:#f1e6c8;font:500 16px/1.5 "Alegreya Sans",sans-serif;text-align:left;box-shadow:0 10px 40px rgba(0,0,0,.6)'; document.body.appendChild(d); }
  d.innerHTML = '<div style="font:700 18px Cinzel,serif;color:#e8c060;margin-bottom:8px">Instalar no celular</div>' + html + '<div style="text-align:right;margin-top:14px"><button id="nae-appok" style="font:inherit;padding:8px 18px;border-radius:8px;border:1px solid #c9a24a;background:#2a1c12;color:#f1e6c8">Entendi</button></div>'; d.querySelector('#nae-appok').onclick = () => d.remove(); }
function naeInstalar() { const c = window.naeConvite, ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (c && typeof c.prompt === 'function') { try { c.prompt(); if (c.userChoice && c.userChoice.then) c.userChoice.then(r => { if (r && r.outcome === 'accepted') { window.naeConvite = null; window.naeInstalado = 1; const b = document.querySelector('.nae-nav2 button[data-p=app]'); if (b) b.remove(); } }); } catch (e) { } return; }
  if (ios) naeInstalarAviso('<ol style="margin:0;padding-left:20px"><li>Abra o Nae no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol><p style="margin:10px 0 0;color:#c9b99a;font-size:14px">O Nae vira um ícone e abre em tela cheia.</p>');
  else naeInstalarAviso('<ol style="margin:0;padding-left:20px"><li>Toque no menu do navegador (os <b>três pontinhos</b>).</li><li>Escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</li></ol><p style="margin:10px 0 0;color:#c9b99a;font-size:14px">O Nae vira um ícone e abre em tela cheia. Se a opção não aparecer, use o Chrome.</p>'); }
