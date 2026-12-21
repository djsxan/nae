// ============================================================
//  MAPUCHES (v1.395.0, etapa 7 do equipamento histórico, entrega 5). Resumo do dono de 21/12 (etapa 7, Américas).
//  Os mapuches do século XVI, no sul do Chile, que resistiram aos espanhóis por mais de 300 anos. Não têm escudo: a lança
//  longa é de duas mãos.
//    · Kona (20%): trarilonko, makuñ curto, chiripá, ojotas e braçadeiras de couro. O makuñ: gasta 20% mais devagar.
//    · Lanceiro mapuche (30%): capacete e couraça de couro cru, chiripá reforçado, com as ojotas e as braçadeiras. A couraça:
//      golpe de lâmina causa 10% menos.
//    · Toqui (45%): capacete de couro com penas, couraça de couro de lobo-marinho, faldas de couro endurecido, botas de couro
//      de potro e braçadeiras de couro endurecido. A couraça: 20% mais leve que as outras elites. Temperadas: 55%.
//    · Lança longa mapuche (duas mãos, alcance ×1,8; ×1,5 contra quem está a cavalo), maça mapuche (atordoa ×2) e a
//      boleadeira: enrola as pernas; o alvo fica 50% mais lento por 3 s, quem corria cai, o cavalo perde a disparada por
//      3 s; monstros grandes e chefes só ficam lentos.
//    · Focos de Terra: pedra perfurada, kultrun (sagrado) e a Escama de Tren-Tren. Veste da machi.
//  Visita das Américas do Mercador do Mar. Elite e armas de mão: Forja.
// ============================================================
const MPU = { gasta: 0.2, lamina: 0.9, bola: 3000, lento: 0.5, cor: { preto: '#1e1a1c', pretoE: '#0e0c0e', verm: '#b0261c', vermE: '#6a140e', prata: '#c8ccd4', prataE: '#7a808a', couro: '#8a6a46', couroE: '#4a3420', cru: '#c8a878', cruE: '#8a6a42', lobo: '#5a4a3e', azul: '#2a3e7a', branco: '#ece6d6' } };
if (typeof POVOS !== 'undefined') POVOS.mapuches = { n: 'Mapuches', ic: '🌄' };
if (typeof PCA !== 'undefined' && typeof povoPecas === 'function') {
  const E = 'século XVI', RG = 'sul do Chile', gs = 'Traço: gasta 20% mais devagar.', la = 'Traço: golpe de lâmina causa 10% menos.', le = 'Traço: 20% mais leve que as outras elites.';
  povoPecas({ povo: 'mapuches',
    p: {
      pc_mp_trarilonko: ['cabeca', 'pano', 'Trarilonko', '🎗️', 'recruta', ['mp1'], 0.2],
      pc_mp_makun: ['tronco', 'pano', 'Makuñ curto', '🧥', 'recruta', ['mp1'], 0.2],
      pc_mp_chiripa: ['pernas', 'pano', 'Chiripá', '🩳', 'recruta', ['mp1'], 0.2],
      pc_mp_ojotas: ['pes', 'couro', 'Ojotas mapuches', '🩴', 'recruta', ['mp1', 'mp2'], 0.2],
      pc_mp_capcru: ['cabeca', 'couro', 'Capacete de couro cru', '⛑️', 'soldado', ['mp2'], 0.3],
      pc_mp_coucru: ['tronco', 'couro', 'Couraça de couro cru', '🦺', 'soldado', ['mp2'], 0.3],
      pc_mp_chiripar: ['pernas', 'couro', 'Chiripá reforçado', '🩳', 'soldado', ['mp2'], 0.3],
      pc_mp_cappenas: ['cabeca', 'couro', 'Capacete de couro com penas', '⛑️', 'elite', ['mp3'], 0.45],
      pc_mp_lobo: ['tronco', 'couro', 'Couraça de couro de lobo-marinho', '🦭', 'elite', ['mp3'], 0.45],
      pc_mp_faldas: ['pernas', 'couro', 'Faldas de couro endurecido', '🩳', 'elite', ['mp3'], 0.45],
      pc_mp_botas: ['pes', 'couro', 'Botas de couro de potro', '🥾', 'elite', ['mp3'], 0.45],
      pc_mp_bracend: ['maos', 'couro', 'Braçadeiras de couro endurecido', '🧤', 'elite', ['mp3'], 0.45],
      pc_mp_trariprata: ['cabeca', 'pano', 'Trarilonko de prata da machi', '🎗️', 'ritual', []],
      pc_mp_machi: ['tronco', 'pano', 'Manto da machi', '🥻', 'ritual', []] },
    conj: { mp1: 'Kona', mp2: 'Lanceiro mapuche', mp3: 'Toqui' },
    temperada: ['pc_mp_cappenas', 'pc_mp_lobo', 'pc_mp_faldas', 'pc_mp_botas', 'pc_mp_bracend'],
    genero: { pc_mp_lobo: 'temperada', pc_mp_faldas: 'temperadas', pc_mp_botas: 'temperadas', pc_mp_bracend: 'temperadas' },
    tambem: { pc_bracadeiras: ['Kona', 'Lanceiro mapuche'] },
    pesoK: { pc_mp_lobo: 0.8 },
    traco: { pc_mp_makun: gs, pc_mp_coucru: la, pc_mp_lobo: le, pc_mp_lobo_t: le },
    rec: {
      pc_mp_trarilonko: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_mp_makun: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_mp_chiripa: [{ pano: 2 }, 'artesao', 2, 'st_tailor'], pc_mp_ojotas: [{ hide: 2 }, 'artesao', 2, 'st_tailor'],
      pc_mp_capcru: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_mp_coucru: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'], pc_mp_chiripar: [{ hide: 3, pano: 1 }, 'artesao', 3, 'st_tailor'],
      pc_mp_cappenas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_mp_lobo: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_mp_faldas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_mp_botas: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'], pc_mp_bracend: [{ hide: 4, ore: 1 }, 'artesao', 4, 'st_tailor'],
      pc_mp_trariprata: [{ pano: 2 }, 'artesao', 1, 'st_tailor'], pc_mp_machi: [{ pano: 2 }, 'artesao', 1, 'st_tailor'] },
    hist: {
      pc_mp_trarilonko: [E, RG, 'A faixa de lã na testa, o trarilonko. Kona era o guerreiro mapuche comum.'],
      pc_mp_makun: [E, RG, 'O makuñ, o poncho de lã tecido no tear, curto para a guerra, com o desenho em faixas.'],
      pc_mp_chiripa: [E, RG, 'O chiripá: um pano passado entre as pernas e preso na cintura, como uma calça larga.'],
      pc_mp_ojotas: [E, RG, 'Sandálias de couro cru amarradas no tornozelo.'],
      pc_mp_capcru: [E, RG, 'Capacete de couro cru, molhado, moldado na cabeça e endurecido ao secar.'],
      pc_mp_coucru: [E, RG, 'Os mapuches resistiram aos espanhóis por mais de 300 anos. Logo copiaram as couraças, mas de couro cru em camadas, que parava a espada.'],
      pc_mp_chiripar: [E, RG, 'O chiripá com tiras de couro cru costuradas por cima.'],
      pc_mp_cappenas: [E, RG, 'O capacete de couro dos chefes, com as penas de ave no alto.'],
      pc_mp_lobo: [E, RG, 'Chefe de guerra eleito, como Lautaro, que venceu os espanhóis em Tucapel em 1553. A couraça de couro de lobo-marinho era grossa e leve.'],
      pc_mp_faldas: [E, RG, 'Faldas de couro endurecido em tiras, da cintura aos joelhos.'],
      pc_mp_botas: [E, RG, 'As botas de couro de potro, tiradas inteiras da perna do cavalo, com os dedos à mostra.'],
      pc_mp_bracend: [E, RG, 'Braçadeiras de couro endurecido, como as das couraças.'],
      pc_mp_trariprata: [E, RG, 'A machi, curandeira e sacerdotisa, usava o trarilonko enfeitado com moedas e placas de prata.'],
      pc_mp_machi: [E, RG, 'O manto escuro da machi, preso com o alfinete de prata, o tupu.'] } });
  povoArmas({
    lancamp: { w: { n: 'Lança longa mapuche', reach: 1.8, dmg: 0.8, spd: 1.3, arc: 0.6, two: 1, price: 150, icon: '🔱', base: 'halberd', contraCav: 1.5 }, kg: 3.8, cor: '#6a4a2a', forja: { ore: 2, log: 3 },
      desc: 'Lança de colihue, a cana dura do sul, de vários metros, com a ponta de ferro tomada dos espanhóis. Contra quem está a cavalo, ×1,5. Duas mãos.',
      hist: { povo: 'mapuches', epoca: E, regiao: RG, frase: 'Lanças de vários metros, feitas para parar a cavalaria espanhola.' } },
    macamp: { w: { n: 'Maça mapuche', reach: 0.9, dmg: 1.0, spd: 0.95, arc: 0.85, price: 100, icon: '🏏', base: 'mace', stunK: 2, noSev: 1 }, kg: 1.8, cor: '#4a2e1a', forja: { hardwood: 2 },
      desc: 'Clava de madeira com a cabeça curva, o wiño. Atordoa duas vezes mais. Uma mão.',
      hist: { povo: 'mapuches', epoca: E, regiao: RG, frase: 'Clava de madeira com a cabeça curva.' } } });
  if (typeof ARREM !== 'undefined') {
    ARREM.boleadeira = { n: 'Boleadeira', item: 'wp_boleadeira', mun: ['wp_boleadeira'], reload: 1200, alc: 9, v: 17, dano: { wp_boleadeira: 0.5 }, anim: 'arr_funda', solta: 700, bola: 1, acao: 'Gira e lança a boleadeira' };
    WEAPONS.boleadeira = { n: 'Boleadeira', reach: 0.7, dmg: 0.4, spd: 0.9, arc: 0.7, k: 'wp_boleadeira', price: 25, icon: '🪢', noSev: 1, model: 'boleadeira', arr: 1, base: 'dagger' };
    LOOT.wp_boleadeira = { name: 'Boleadeira', price: 25, icon: '🪢', color: '#8a6a46', wpn: 'boleadeira', desc: 'Três pedras presas por cordas de couro. Gira e lança: alcance 9, dano ×0,5. Enrola as pernas: o alvo fica 50% mais lento por 3 s, e quem estava correndo cai; o cavalo perde a disparada por 3 s. Monstros grandes e chefes só ficam lentos. Leve até 2.' };
    if (typeof ITEM_KG !== 'undefined') ITEM_KG.wp_boleadeira = 0.6; if (typeof WPN_KG !== 'undefined') WPN_KG.boleadeira = 0.6; if (typeof USE !== 'undefined') USE.boleadeira = { name: 'Boleadeira', cat: 'Armas', K: 300, desc: 'Boleadeiras que acertam: mais dano com a boleadeira.' }; if (typeof ARR_LEVA !== 'undefined') ARR_LEVA.wp_boleadeira = 2;
    histPoe('wp_boleadeira', { povo: 'mapuches', epoca: E, regiao: RG, frase: 'Pedras presas por cordas, lançadas para enrolar as pernas da presa.' }); if (typeof histBases === 'function') histBases(); }
  povoFocos({
    foco_pedraperf: { como: 'wand', el: 'earth', nome: 'Pedra perfurada', preco: 10, ic: '🪨', cor: '#6a6460', desc: 'Foco de Mago (no lugar da varinha): uma pedra redonda furada no meio, presa num bastão. +10% de dano mágico, +10 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'mapuches', degrau: 'recruta', epoca: E, regiao: RG, frase: 'As pedras furadas, os toki kura, eram cabeças de clava antigas; depois viraram sinal do poder dos chefes.' } },
    foco_kultrun: { como: 'wand_fine', el: 'earth', nome: 'Kultrun', preco: 28, ic: '🥁', cor: '#c8a878', desc: 'Foco de Mago: o tambor de couro em forma de tigela, com o desenho do mundo pintado em cima. +20% de dano mágico, +20 de mana; elemento Terra (+10 de força).',
      hist: { povo: 'mapuches', degrau: 'soldado', epoca: 'até hoje', regiao: RG, frase: 'O kultrun é o tambor sagrado da machi. O desenho no couro mostra o mundo em quatro partes; dentro da tigela, ela guarda objetos que só ela conhece. Ainda é tocado nas cerimônias mapuches de hoje.' } },
    foco_trentren: { como: 'wand_arcane', el: 'earth', nome: 'Escama de Tren-Tren', preco: 90, ic: '🐍', cor: '#5a7a4a', desc: 'Foco de Mago: uma escama de pedra verde, larga, presa num cabo de colihue. +30% de dano mágico, +35 de mana; elemento Terra (+10 de força). Só se fabrica (madeira nobre e gema, entalhe nível 5).', entalhe: 'Uma base de madeira nobre com uma gema, para a escama da serpente: a Escama de Tren-Tren.',
      hist: { povo: 'mapuches', degrau: 'elite', epoca: 'contado até hoje', regiao: RG, frase: 'A serpente da terra, que ergueu os montes para salvar o povo do dilúvio de Cai-Cai.', marca: 'Lenda' } } });
  povoLojas({
    mar_merc: { pc_mp_trarilonko: 2, pc_mp_makun: 2, pc_mp_chiripa: 2, pc_mp_ojotas: 3, pc_mp_capcru: 2, pc_mp_coucru: 2, pc_mp_chiripar: 2, pc_mp_trariprata: 1, pc_mp_machi: 1, foco_pedraperf: 3, foco_kultrun: 2, wp_boleadeira: 10 },
    smith: { wp_lancamp: 2, wp_macamp: 2, pc_mp_cappenas: 1, pc_mp_lobo: 1, pc_mp_faldas: 1, pc_mp_botas: 1, pc_mp_bracend: 1 } });
}

/* ---------------- REGRAS ---------------- */
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  /* makuñ curto: gasta 20% mais devagar */
  if (typeof pc4Gasta === 'function') Nae.gancho('pc4Gasta', 'mapuches.makun', function (next, p, part) { if (pc4Peca(p, part) === 'pc_mp_makun' && Math.random() < MPU.gasta) return; return next(p, part); }, 44096);
  /* couraça de couro cru: golpe de lâmina causa 10% menos */
  if (typeof pvpHit === 'function') Nae.gancho('pvpHit', 'mapuches.couraca', function (next, p, q, A, now) { const v = S._mpL; S._mpL = A && typeof execBlade === 'function' && execBlade(A.wpn) && bzUsa(q, 'tronco', /^pc_mp_coucru$/) ? q : null; try { return next(p, q, A, now); } finally { S._mpL = v; } }, 44097);
  if (typeof damagePlayer === 'function') Nae.gancho('damagePlayer', 'mapuches.couraca', function (next, p, dmg, ...r) { return next(p, p && S._mpL === p ? dmg * MPU.lamina : dmg, ...r); }, 44098);
  /* lança longa: ×1,5 contra quem está a cavalo */
  if (typeof roll === 'function' && typeof pvpHit === 'function') { Nae.gancho('pvpHit', 'mapuches.lanca', function (next, p, q, A, now) { const v = S._mpC; S._mpC = A && WEAPONS[A.wpn] && WEAPONS[A.wpn].contraCav && q && q.cav ? p : null; try { return next(p, q, A, now); } finally { S._mpC = v; } }, 44099); Nae.gancho('roll', 'mapuches.lanca', function (next, p, mult, ...r) { return next(p, p && S._mpC === p ? (mult == null ? 1 : mult) * WEAPONS[p.atk && p.atk.wpn || wpnKey(p)].contraCav : mult, ...r); }, 44100); }
  /* boleadeira: enrola as pernas */
  if (typeof arrowHit === 'function') Nae.gancho('arrowHit', 'mapuches.bola', function (next, A, p, q, k, ...r) { const D = A && A.arr && ARREM[A.arr]; if (!D || !D.bola || !q) return next(A, p, q, k, ...r); const now = now_(), corria = k === 'p' ? !!(q.running && q.walking) : !!q.aggro, esq = k === 'p' && now < (q.dodgeUntil || 0), res = next(A, p, q, k, ...r); try { if (esq) return res; mpuBola(q, k, now, corria); } catch (e) { console.warn('boleadeira', e); } return res; }, 44101);
}
/* o efeito da boleadeira (separado para o teste) */
function mpuBola(q, k, now, corria) { const ate = now + MPU.bola; q.bolaAte = ate; q.slowUntil = Math.max(q.slowUntil || 0, ate);
  if (k === 'p') { if (q.cav) { q._bolaCav = ate; if (typeof tell === 'function') tell(q, '🪢 A boleadeira enrolou as patas do cavalo: sem disparada por 3 s.'); } else if (corria && typeof knockPlayer === 'function') knockPlayer(q, { x: q.x, y: q.y }, now); if (typeof sendStat === 'function') sendStat(q); return; }
  if (k === 'm') { const D = MON[q.type] || {}; if (!D.big && !D.boss && corria) { q.stunUntil = Math.max(q.stunUntil || 0, now + 1200); q.atk = null; } } }
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof bowEvent === 'function') {
  Nae.gancho('bowEvent', 'mapuches.voo', function (next, m, now) { if (m.t === 'arrow' && m.ak === 'boleadeira') { (G.arrPed = G.arrPed || {})[m.id] = { ...m, t0: now, bola: 1 }; return true; } if (m.t === 'bola' && G.me && m.id === G.me.id) { G.slowUntil = Math.max(G.slowUntil || 0, now + m.ms); return true; }   /* o lento de 50% que o jogo já tem (o do rugido do dragão) */ return next(m, now); }, 44103);
  /* as três pedras girando, presas pelas cordas */
  if (typeof drawBowTop === 'function') Nae.gancho('drawBowTop', 'mapuches.voo', function (next, ctx, now) { next(ctx, now); const L = Object.values(G.arrPed || {}).filter(a => a.ak === 'boleadeira'); if (!L.length) return; const ox = G.view.ox, oy = G.view.oy; ctx.save(); for (const A of L) { const t = (now - A.t0) / 1000, p = iso(A.x + A.vx * t, A.y + A.vy * t), x = p.sx + ox, y = p.sy + oy - (A.h + A.vz * t - 0.5 * A.g * t * t) * 25; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = t * 18 + i * 2.094, bx = x + Math.cos(a) * 6, by = y + Math.sin(a) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = '#7a746c'; ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, 7); ctx.fill(); } } ctx.restore(); }, 44104);
}
/* o anfitrião avisa o atingido, para ele andar 50% mais devagar */
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof Net !== 'undefined') { const _mb = mpuBola; mpuBola = function (q, k, now, corria) { _mb(q, k, now, corria); try { if (k === 'p') Net.toOne(q.id, { t: 'bola', id: q.id, ms: MPU.bola }); } catch (e) { } }; }
if (typeof pcaLook === 'function' && typeof Nae !== 'undefined') Nae.gancho('pcaLook', 'mapuches.corpo', function (next, L, code, sobre) { const R = next(L, code, sobre); try { const P = R && R.pc3; if (!P) return R; if (/^pc_mp_/.test(P.tronco || '')) { R.armor = 'bare'; R.body = R.body2 = R.trunks = R.skin; if (!P.pernas) R.legs = R.skin; if (!P.pes) R.boots = R.skin; } if (/^pc_mp_/.test(P.pernas || '')) R.legs = R.skin; if (/^pc_mp_/.test(P.pes || '')) R.boots = R.skin; } catch (e) { } return R; }, 44105);

/* ---------------- ARMAS E FOCOS ---------------- */
if (typeof buildWeapon === 'function' && typeof THREE !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('buildWeapon', 'mapuches.armas', function (next, L, S, trimM) {
  const k = L && L.weapon; if (!['lancamp', 'macamp', 'boleadeira'].includes(k)) return next(L, S, trimM); const PI = Math.PI, C = MPU.cor;
  const g = new THREE.Group(), W = { obj: g }, { cil, fio } = formaArma(g, S), cana = mat('#b8a068', 'wood');
  if (k === 'lancamp') { /* colihue comprido, com os nós da cana, e a ponta de ferro em folha */ cil(0.016, 0.019, 2.4, cana, 0, -0.3, 0, 10); for (let i = 0; i < 8; i++) cil(0.021, 0.021, 0.012, mat('#8a7040', 'wood'), 0, 0.7 - i * 0.26, 0, 10); g.add(fio([[0.012, -1.5], [0.03, -1.56], [0.028, -1.64], [0.012, -1.72], [0.001, -1.76]], 0.01, mat('#8a9098', 'metal'))); cil(0.016, 0.014, 0.08, mat('#5a5c62', 'darkmetal'), 0, -1.48, 0, 8); return W; }
  if (k === 'macamp') { /* cabo e a cabeça curva, como um bico */ const md = mat('#4a2e1a', 'wood'); cil(0.016, 0.018, 0.5, md, 0, -0.06, 0, 10); { const P = []; for (let i = 0; i <= 10; i++) { const t = i / 10; P.push(new THREE.Vector3(Math.sin(t * PI * 0.6) * 0.1 * S, (-0.3 - t * 0.12) * S, 0)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 16, 0.035 * S, 10), md)); } return W; }
  /* boleadeira: três pedras redondas forradas de couro, com as cordas */ for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI - PI / 2, x = Math.cos(a) * 0.12, y = -0.2 + Math.sin(a) * 0.12; const P = [new THREE.Vector3(0, -0.04 * S, 0), new THREE.Vector3(x * S, y * S, 0)]; g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 4, 0.004 * S, 4), mat('#6a4a2a', 'leather'))); g.add(mesh(sphG(0.032 * S), mat(i ? '#8a6a46' : '#7a746c', 'leather'), x * S, y * S, 0)); } return W;
}, 43728);
if (typeof THREE !== 'undefined' && typeof FOCO_DES !== 'undefined' && typeof mesh === 'function') { const faisca = (g, S, P, z0) => { const lz = mat('#f0ffe0', 'gem', { emissive: '#a8d860', emissiveIntensity: 1.4 }); for (const [x, y] of P) g.add(mesh(sphG(0.0058 * S), lz, x * S, y * S, (z0 + 0.02) * S)); }, C = MPU.cor;
  Object.assign(FOCO_DES, {
    foco_pedraperf(g, S) { const z0 = 0.05, PI = Math.PI; g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.3 * S, 9), mat('#6a4a2a', 'wood'), 0, -0.08 * S, z0 * S)); { const o = mesh(new THREE.TorusGeometry(0.05 * S, 0.028 * S, 10, 20), mat('#6a6460', 'stone'), 0, -0.2 * S, z0 * S); o.rotation.x = PI / 2; g.add(o); } faisca(g, S, [[0.09, -0.26], [-0.08, -0.16]], z0); },
    foco_kultrun(g, S) { const z0 = 0.05, PI = Math.PI; g.add(mesh(cylG(0.011 * S, 0.013 * S, 0.1 * S, 9), mat('#4a2e18', 'wood'), 0, -0.02 * S, z0 * S)); /* a tigela de madeira com o couro esticado e o desenho do mundo em quatro partes */ { const o = mesh(sphG(0.075 * S, 18, 10, 0, 2 * PI, PI / 2, PI / 2), mat('#6a4a2a', 'wood'), 0, -0.14 * S, z0 * S); o.rotation.x = -PI / 2; g.add(o); } { const o = mesh(cylG(0.076 * S, 0.076 * S, 0.006 * S, 28), mat(C.cru, 'leather'), 0, -0.14 * S, (z0 + 0.002) * S); o.rotation.x = PI / 2; g.add(o); } for (const a of [0, PI / 2]) { const o = mesh(boxG(0.14 * S, 0.008 * S, 0.003 * S), mat(C.azul, 'cloth'), 0, -0.14 * S, (z0 + 0.007) * S); o.rotation.z = a; g.add(o); } for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; g.add(mesh(sphG(0.009 * S), mat(C.azul, 'cloth'), Math.cos(a) * 0.04 * S, (-0.14 + Math.sin(a) * 0.04) * S, (z0 + 0.008) * S)); } faisca(g, S, [[0.1, -0.22], [-0.1, -0.08]], z0); },
    foco_trentren(g, S) { const z0 = 0.05, PI = Math.PI, ve = mat('#5a7a4a', 'gem', { emissive: '#2a4a1a', emissiveIntensity: 0.5 }); g.add(mesh(cylG(0.012 * S, 0.014 * S, 0.22 * S, 10), mat('#b8a068', 'wood'), 0, -0.05 * S, z0 * S)); { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.08, -0.04, 0.06, -0.14); sh.quadraticCurveTo(0, -0.2, -0.06, -0.14); sh.quadraticCurveTo(-0.08, -0.04, 0, 0); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); ge.scale(S, S, S); const o = new THREE.Mesh(ge, ve); o.position.set(0, -0.16 * S, (z0 - 0.007) * S); g.add(o); } for (let i = 0; i < 3; i++) g.add(mesh(boxG(0.09 * S, 0.004 * S, 0.004 * S), mat('#a8d870', 'gem', { emissive: '#6aa040', emissiveIntensity: 1 }), 0, (-0.2 - i * 0.03) * S, (z0 + 0.012) * S)); faisca(g, S, [[0.1, -0.3], [-0.1, -0.22]], z0); void PI; } }); }

/* ---------------- PEÇAS 3D ---------------- */
(function () { const P3 = typeof window !== 'undefined' && window.PC3, pe = P3 && P3.pe, pc = P3 && P3.pc; if (!P3 || !pe || !pc || !pc.raioC || !pc.gradeP || typeof THREE === 'undefined') return;
  const { TR, CB, PN, PS, MA, mt, casca, torno, caixa, bola, aro, novo, semEnfeite, semAba } = P3, { faixa, frente } = pe, { tubo, raioC, gradeP: grade } = pc, PI = Math.PI, C = MPU.cor, Z0 = -0.006;
  const la = h => mt('pano', h, { roughness: 1 }), co = h => mt('couro', h), pr = t => t ? mt('aco', '#c8ccd4') : mt('aco', C.prata);
  const cab = (R, S) => { const q = novo(R.head, 'cabeca'), K = 0.84; return { S: S * K, p: (ge, m, x = 0, y = 0, z = 0, ...r) => q.p(ge, m, x, y - 0.012 * S, z + 0.014 * S, ...r) }; };
  const calota = (p, S, m, yB = 0.05) => p(torno([[yB, 0.162], [0.09, 0.162], [0.13, 0.148], [0.17, 0.116], [0.2, 0.064], [0.214, 0]], S, 34, 4, 3), m, 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.08]);
  const penaL = (p, S, P0, P1, P2, w, m) => grade(p, S, 8, 2, (u, v) => { const q = [0, 1, 2].map(i => (1 - u) * (1 - u) * P0[i] + 2 * (1 - u) * u * P1[i] + u * u * P2[i]), c = (v - 0.5) * 2 * w * Math.sin(Math.min(1, u * 1.3 + 0.12) * PI * 0.92); return [q[0] + c, q[1], q[2]]; }, m, 1, 1);
  const borda = (p, S, rC, y, m, r = 0.006, ex = 0) => { const V = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * 2 * PI, q = rC(y, a) + 0.003 + ex; V.push([Math.cos(a) * q, y, -0.004 + Math.sin(a) * q]); } p(tubo(S, V, r, 60), m); };

  /* ---- cabeça ---- */
  CB.pc_mp_trarilonko = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.1, 0.153], [0.08, 0.159], [0.06, 0.155]], S, 34, 3, 0.4), la(C.verm), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (const y of [0.096, 0.064]) p(aro(0.158, 0.0035, S, 34), la(C.preto), 0, y * S, Z0 * S, PI / 2, 0, 0, [1, 1.06, 1]); };
  CB.pc_mp_capcru = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); calota(p, S, co(C.cru), 0.035); p(aro(0.163, 0.007, S, 34), co(C.cruE), 0, 0.045 * S, Z0 * S, PI / 2, 0, 0, [1, 1.08, 1]); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; p(tubo(S, [[Math.sin(a) * 0.165, 0.05, Math.cos(a) * 0.178 + Z0], [Math.sin(a) * 0.12, 0.17, Math.cos(a) * 0.13 + Z0], [0, 0.216, Z0]], 0.004, 8), co(C.cruE)); } };
  CB.pc_mp_cappenas = (R, L, S0, P, t) => { t = t === 1; semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); calota(p, S, co(t ? '#8a92a0' : C.couroE), 0.035); p(aro(0.163, 0.008, S, 34), pr(t), 0, 0.045 * S, Z0 * S, PI / 2, 0, 0, [1, 1.08, 1]); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.03; penaL(p, S, [x, 0.19, -0.04], [x * 1.4, 0.34, -0.08], [x * 2, 0.42, -0.18], 0.024, la(t ? (i % 2 ? '#c8ccd4' : '#8a92a0') : (i % 2 ? C.preto : C.branco))); } };
  CB.pc_mp_cappenas_t = (R, L, S, P) => CB.pc_mp_cappenas(R, L, S, P, 1);
  /* machi: o trarilonko com as placas e moedas de prata penduradas na testa */
  CB.pc_mp_trariprata = (R, L, S0) => { semEnfeite(R, S0); semAba(R, S0); const { p, S } = cab(R, S0); p(torno([[0.11, 0.154], [0.085, 0.16], [0.06, 0.156]], S, 34, 3, 0.4), la(C.preto), 0, 0, Z0 * S, 0, 0, 0, [1, 1, 1.06]); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.2; p(caixa(0.022, 0.026, 0.003, S), pr(), Math.sin(a) * 0.168 * S, 0.11 * S, (Math.cos(a) * 0.168 * 1.06 + Z0) * S, 0, a, 0); } };

  /* ---- tronco ---- */
  /* poncho curto: casca larga, com as faixas do tear */
  const poncho = (R, S, P, m, faixas, yB = -0.06) => { const { p } = novo(R.spine, 'tronco'), rC = raioC(P, 0, 0); p(casca(P, S, 0.56, yB, (y, a) => 0.05 + 0.08 * Math.max(0, 0.45 - y), { N: 18, M: 96, u: 4, v: 4 }), m); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.05, 0.07], [0.02, 0.118], [-0.1, 0.13], [-0.16, 0.13]], S, 24, 3, 1), m); faixas.forEach(([y, h]) => borda(p, S, rC, y, la(h), 0.009, 0.05 + 0.08 * Math.max(0, 0.45 - y))); return p; };
  TR.pc_mp_makun = (R, L, S, P) => { poncho(R, S, P, la(C.preto), [[0.2, C.verm], [0.08, C.branco], [-0.04, C.verm]]); };
  const couraca = (R, S, P, m, e, pesada) => { const { p } = novo(R.spine, 'tronco'), rC = raioC(P, 0.03, 0.03); p(casca(P, S, 0.52, -0.03, 0.03, { N: 16, M: 90, u: 5, v: 4 }), m); for (const y of [0.4, 0.28, 0.16, 0.04]) borda(p, S, rC, y, e, 0.006); for (const A of [R.A, R.B]) { const q = novo(A.sh, 'tronco'); q.p(torno([[0.04, 0.07], [0.02, 0.108], [-0.07, 0.116]], S, 24, 3, 1), m); if (pesada) q.p(aro(0.116, 0.006, S, 22), e, 0, -0.07 * S, 0, PI / 2); } faixa(p, P, S, 0.02, -0.03, 0.04, e); return p; };
  TR.pc_mp_coucru = (R, L, S, P) => couraca(R, S, P, co(C.cru), co(C.cruE));
  TR.pc_mp_lobo = (R, L, S, P, t) => { t = t === 1; const p = couraca(R, S, P, co(t ? '#7a828e' : C.lobo), co(t ? '#3a3e48' : '#2a221c'), 1); p(bola(0.02, S, 8, 6), pr(t), 0, 0.42 * S, frente(P, 0, 0.42, 0.05) * S, 0, 0, 0, [1, 1, 0.4]); };
  TR.pc_mp_lobo_t = (R, L, S, P) => TR.pc_mp_lobo(R, L, S, P, 1);
  /* manto da machi: escuro, comprido, preso pelo tupu de prata no peito */
  TR.pc_mp_machi = (R, L, S, P) => { const { p } = novo(R.spine, 'tronco'); p(casca(P, S, 0.545, -0.6, (y, a) => 0.03 + (y < -0.1 ? 0.08 * (-0.1 - y) : 0), { u: 5, v: 6, N: 40, M: 96, pernas: 1, pende: -0.12 }), la(C.azul)); for (const A of [R.A, R.B]) novo(A.sh, 'tronco').p(torno([[0.05, 0.058], [0.034, 0.098], [-0.05, 0.104], [-0.2, 0.104]], S, 26, 4, 2), la(C.azul)); p(aro(0.035, 0.005, S, 20), pr(), 0, 0.42 * S, frente(P, 0, 0.42, 0.04) * S); p(caixa(0.012, 0.09, 0.006, S), pr(), 0, 0.36 * S, frente(P, 0, 0.36, 0.042) * S); faixa(p, P, S, 0.04, 0.0, 0.05, la(C.verm)); };

  /* ---- pernas ---- */
  const chiripa = (R, S, P, m, yB) => { const { p } = novo(R.spine, 'pernas'); p(casca(P, S, -0.02, yB, (y, a) => 0.035 + 0.12 * (-0.02 - y), { u: 5, v: 3, N: 14, M: 90, pernas: 1, pende: -0.12 }), m); faixa(p, P, S, 0.01, -0.04, 0.03, la(C.verm)); return p; };
  PN.pc_mp_chiripa = (R, L, S, P) => { chiripa(R, S, P, la('#4a4248'), -0.3); };
  PN.pc_mp_chiripar = (R, L, S, P) => { const p = chiripa(R, S, P, la('#4a4248'), -0.3), rC = raioC(P, 0.04, 0.12); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; p(tubo(S, Array.from({ length: 6 }, (_, j) => { const y = -0.04 - j * 0.045, r = rC(y, a) + 0.035 + 0.12 * (-0.02 - y) + 0.004; return [Math.cos(a) * r, y, -0.004 + Math.sin(a) * r]; }), 0.008, 10), co(C.cru)); } };
  PN.pc_mp_faldas = (R, L, S, P, t) => { t = t === 1; const { p } = novo(R.spine, 'pernas'), rC = raioC(P, 0.04, 0.1); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, r = rC(-0.05, a) + 0.03; p(caixa(0.05, 0.3, 0.012, S), co(t ? '#7a828e' : (i % 2 ? C.couroE : C.couro)), Math.cos(a) * r * S, -0.17 * S, (-0.004 + Math.sin(a) * r) * S, 0, PI / 2 - a, 0); } faixa(p, P, S, 0.01, -0.04, 0.035, co(t ? '#3a3e48' : C.couroE)); };
  PN.pc_mp_faldas_t = (R, L, S, P) => PN.pc_mp_faldas(R, L, S, P, 1);

  /* ---- pés ---- */
  const sandalia = (R, S, m, e) => { for (const G0 of [R.LA, R.LB]) { const b = novo(G0.ft, 'pes'), a = novo(G0.kn, 'pes'); b.p(caixa(0.086, 0.014, 0.18, S), e, 0, -0.008 * S, 0.045 * S); b.p(aro(0.048, 0.006, S, 14, PI * 1.1), m, 0, 0.018 * S, 0.075 * S, 0, 0, PI * 0.95); a.p(aro(0.064, 0.0055, S, 16), m, 0, -0.37 * S, 0, PI / 2); } };
  PS.pc_mp_ojotas = (R, L, S) => sandalia(R, S, co(C.cru), co(C.couroE));
  /* bota de potro: a pele da perna do cavalo, até abaixo do joelho, com os dedos à mostra */
  PS.pc_mp_botas = (R, L, S, P, t) => { t = t === 1; const m = co(t ? '#7a828e' : '#a08060'); for (const G0 of [R.LA, R.LB]) { const a = novo(G0.kn, 'pes'), b = novo(G0.ft, 'pes'); a.p(torno([[-0.04, 0.074], [-0.16, 0.07], [-0.3, 0.06], [-0.4, 0.058]], S, 22, 3, 2), m); b.p(bola(0.056, S, 14, 10), m, 0, 0.03 * S, 0.0, 0, 0, 0, [1, 0.9, 1.1]); a.p(aro(0.076, 0.006, S, 20), co(C.couroE), 0, -0.04 * S, 0, PI / 2); } };
  PS.pc_mp_botas_t = (R, L, S, P) => PS.pc_mp_botas(R, L, S, P, 1);

  /* ---- mãos ---- */
  MA.pc_mp_bracend = (R, L, S, P, t) => { t = t === 1; for (const A of [R.A, R.B]) { const g = novo(A.hand, 'maos'); g.p(torno([[0.03, 0.06], [0.1, 0.066], [0.18, 0.074]], S, 22, 3, 1.5), co(t ? '#7a828e' : C.couro)); for (const y of [0.05, 0.1, 0.15]) g.p(aro(0.064 + y * 0.06, 0.005, S, 20), co(t ? '#3a3e48' : C.couroE), 0, y * S, 0, PI / 2); } };
  MA.pc_mp_bracend_t = (R, L, S, P) => MA.pc_mp_bracend(R, L, S, P, 1);
})();
