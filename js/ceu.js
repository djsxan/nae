// ============================================================
//  CÉU E LUZ (repaginada da natureza, etapa 5, v1.271): hora dourada no nascer e no pôr do sol (~45 s reais,
//  luz quente vinda do lado do sol e sombras longas), névoa da manhã nos vales e matas, névoa de distância,
//  passe de cor pelo clima e pela hora, e raios de sol inclinados entre as copas.
//  Opções do menu Avançado: Névoa (nevoa), Passe de cor (cor) e os raios (raios, ligados em Alta e Ultra).
//  window.ceuOff volta como era (fotos fixam a hora com WT.ph e WT.cPh).
// ============================================================
const CEU = { gold: 0, morn: 0, on: false };
const ceuBump = (v, a, p, b) => v <= a || v >= b ? 0 : v < p ? smooth((v - a) / (p - a)) : smooth((b - v) / (b - p));
const ceuG = k => typeof gfx === 'function' ? gfx(k) : 0;
if (typeof dayInfo === 'function') { const _diC = dayInfo; dayInfo = function () {
  const d = _diC.apply(this, arguments); CEU.on = typeof NAT_NOVA !== 'undefined' && NAT_NOVA && !window.ceuOff; if (!CEU.on) { d.gold = d.morn = CEU.gold = CEU.morn = 0; return d; }
  const rain = (typeof ATM !== 'undefined' && ATM.rain) || 0, rising = (((d.phase || 0) % 1) + 1) % 1 > 0.5;
  d.gold = ceuBump(d.sun, 0.06, 0.3, 0.62) * (1 - Math.min(1, rain * 1.3));   /* sol baixo, antes de escurecer: no nascer e no pôr */
  d.morn = rising ? ceuBump(d.sun, -0.35, 0.05, 0.58) : 0;   /* manhã cedo: a névoa sobe dos vales e some com o sol */
  CEU.gold = d.gold; CEU.morn = d.morn; return d; }; }
/* sombras mais longas e um pouco mais fortes na hora dourada (o sol fica do lado esquerdo, igual ao cenário 3D) */
if (typeof sunShadow === 'function') { const _ssC = sunShadow; sunShadow = function (day) { const s = _ssC.apply(this, arguments), g = (day && day.gold) || 0;
  return g > 0.01 ? { lx: s.lx * (1 + g * 0.9), ly: s.ly * (1 + g * 2), a: s.a * (1 + g * 0.18) } : s; }; }
/* névoa a mais (somada ao alvo da região): manhã cedo, mais nas matas e perto da água */
function ceuFogAdd(z) { if (!CEU.on || ceuG('nevoa') < 1 || !CEU.morn) return 0; const mata = z === Z.FOREST || z === Z.OLD || z === Z.CORK;
  return CEU.morn * (mata ? 0.3 : 0.18); }
/* raios de sol inclinados, mais fortes e alaranjados na hora dourada; true = já desenhou (pula os raios antigos) */
function ceuRays(ctx, W, H, t, day) { if (!CEU.on || ceuG('raios') < 1) return false; if (day.night) return true;
  const g = day.gold || 0, rain = ATM.rain || 0, base = Math.max(ATM.rays, g * 0.75) * (1 - day.dark) * (1 - Math.min(1, rain * 1.5)) * (1 - (ATM.fog || 0) * 0.3) + (CEU.morn * (ATM.fog || 0)) * 0.5;
  if (base < 0.04) return true;
  const sl = H * (0.42 + g * 0.55), c = g > 0.05 ? [255, Math.round(236 - g * 60), Math.round(190 - g * 90)] : [255, 240, 196];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) { const x = ((k * 331 + t * 6 * (0.6 + hash2(k, 3, 2) * 0.8)) % (W + sl + 300)) - sl - 150, w2 = 50 + hash2(k, 1, 2) * 110, a = base * (0.045 + Math.sin(t * 0.3 + k * 1.7) * 0.025);
    if (a <= 0.003) continue;
    for (let j = 0; j < 3; j++) { const ww = w2 * (1 - j * 0.3), xx = x + (w2 - ww) / 2, gr = ctx.createLinearGradient(xx, 0, xx + sl, H);
      gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.7})`); gr.addColorStop(0.55, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.5})`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx + ww, 0); ctx.lineTo(xx + ww + sl, H); ctx.lineTo(xx + sl, H); ctx.closePath(); ctx.fill(); } }
  ctx.restore(); return true; }
/* hora dourada, névoa de distância e passe de cor: por cima de tudo, antes da vinheta */
function ceuDraw(ctx, W, H, day, now) { if (!CEU.on || G.cellarDark) return;
  const g = day.gold || 0, rain = ATM.rain || 0, cor = ceuG('cor'), nev = ceuG('nevoa');
  if (g > 0.01) {   /* luz quente: a cena toda tinge de âmbar e um clarão alaranjado vem do lado do sol */
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(255,${Math.round(255 - 40 * g)},${Math.round(255 - 88 * g)})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; const R = Math.max(W, H) * 1.15, gr = ctx.createRadialGradient(-W * 0.08, H * 0.12, 0, -W * 0.08, H * 0.12, R);
    gr.addColorStop(0, `rgba(255,176,90,${0.42 * g})`); gr.addColorStop(0.45, `rgba(255,150,70,${0.16 * g})`); gr.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
  if (nev >= 1 && !day.night) {   /* névoa de distância: o alto da tela (mais longe) fica um pouco enevoado, mais de manhã cedo */
    const a = 0.08 + CEU.morn * 0.12 + rain * 0.1, fc = ATM.fogC.map(Math.round), gr = ctx.createLinearGradient(0, 0, 0, H * 0.5);
    ctx.globalCompositeOperation = 'source-over'; gr.addColorStop(0, `rgba(${fc[0]},${fc[1]},${fc[2]},${a})`); gr.addColorStop(1, `rgba(${fc[0]},${fc[1]},${fc[2]},0)`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.5); }
  if (cor >= 1) {
    if (rain > 0.05) {   /* chuva: tudo mais cinzento e frio */
      ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(100,116,140,${0.4 * rain})`; ctx.fillRect(0, 0, W, H);
      if (cor >= 2) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.32 * rain})`; ctx.fillRect(0, 0, W, H); } }
    if (CEU.morn > 0.05 && !day.night) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(190,200,235,${0.3 * CEU.morn})`; ctx.fillRect(0, 0, W, H); }   /* manhã cedo: luz fria, azulada */
    if (cor >= 2 && !day.night && g < 0.5) { ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${0.08 * (1 - g * 2)})`; ctx.fillRect(0, 0, W, H); }   /* tons naturais: um pouco menos de saturação de dia */
  }
  ctx.globalCompositeOperation = 'source-over'; }
