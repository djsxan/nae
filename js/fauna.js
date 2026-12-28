// ============================================================================================================
//  FAUNA VIVA (lista 31, etapa 6B, v1.313.0): os bichos têm rotina e caçam uns aos outros.
//  · Cervos, coelhos e javalis pastam (cabeça baixa) entre um passeio e outro; com sede vão beber no rio ou no lago
//    mais perto da toca; à noite juntam-se em bando no ponto do mais velho da manada e dormem deitados.
//  · Cervos e coelhos fogem de gente que chega perto (agachado chega mais perto; dormindo percebem menos).
//  · Lobos e ursos sentem fome de tempos em tempos e caçam cervos e coelhos de verdade: correm atrás, a presa foge e
//    cansa, a mordida mata, e o caçador fica comendo a carcaça. O corpo fica no chão para quem quiser esfolar.
//  · Lobos dormem em matilha no meio do dia (caçam de noite e no crepúsculo); ursos dormem à noite.
//  · Urso-Pardo (novo, Pinhal e Mata Antiga): manso de longe, mas ataca quem chega colado nele.
//  · Coelho (novo, campos, olivais e matas): foge de tudo.
//  Servidor: gancho no monsterThink. Cliente: o bit m.ac (1 = cabeça baixa, 2 = deitado) vem na linha do monstro.
// ============================================================================================================
const FNA = {
  presas: ['deer', 'rabbit'], herb: ['deer', 'rabbit', 'boar', 'boarf'], caca: ['wolf', 'bear'],
  medo: { deer: 7, rabbit: 5.5 },           /* distância em que fogem de gente em pé */
  sede: [240000, 480000], aguaR: 26, bebe: 7000,
  fome: { wolf: [140000, 280000], bear: [220000, 400000] }, cacaR: { wolf: 16, bear: 11 }, cacaMax: 22000, come: 10000,
  morde: { wolf: [14, 22], bear: [30, 46] }, sprint: { wolf: 1.9, bear: 1.8 },
  cansa: 5000,                              /* a presa perseguida cansa depois disso e perde velocidade aos trancos */
  bandoR: 16, longe: 55, ursoPerto: 2.4,
};
function fnaFase() { const ph = (gameNow() % ESTATE_DAY_MS) / ESTATE_DAY_MS, s = Math.cos(ph * Math.PI * 2); return s < -0.25 ? 'noite' : s > 0.55 ? 'pino' : 'dia'; }
const fnaRnd = (a) => a[0] + Math.random() * (a[1] - a[0]);
const fnaOk = p => p && !p.dev && !p.devHidden && !(p.fl || 0) && (p.z || 0) < 0.5;
function fnaAgua(m) {   /* água mais perto da toca (calculada uma vez por bicho) */
  if (m.fnaAg !== undefined) return m.fnaAg;
  const hx = Math.round(m.homeX), hy = Math.round(m.homeY), R = FNA.aguaR; let best = null, bd = 1e9;
  for (let y = hy - R; y <= hy + R; y++) for (let x = hx - R; x <= hx + R; x++) {
    if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) continue; const g = WORLD.ground[y * MAP_W + x]; if (g !== T.WATER && g !== T.SHALLOW) continue;
    const d = (x - hx) ** 2 + (y - hy) ** 2; if (d >= bd) continue;
    for (const [a, c] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const sx = x + a, sy = y + c, gg = WORLD.ground[sy * MAP_W + sx]; if (gg !== T.WATER && gg !== T.SHALLOW && canStand(sx, sy, 0, 0.3)) { best = [sx, sy, x, y]; bd = d; break; } }
  }
  return (m.fnaAg = best);
}
function fnaBando(m) {   /* ponto de dormir: a toca do mais velho (menor id) da mesma espécie por perto */
  let lid = m.id, L = m;
  for (const q of Object.values(S.monsters)) { if ((q.type !== m.type && !(/^boar/.test(q.type) && /^boar/.test(m.type)) /* v1.418: a fêmea dorme com o macho */) || q.hp <= 0 || q.bs || dist(q.homeX, q.homeY, m.homeX, m.homeY) > FNA.bandoR) continue; if (+q.id < +lid) { lid = q.id; L = q; } }
  const h = (m._h ?? (m._h = [...String(m.id)].reduce((a, c) => a + c.charCodeAt(0), 0))), a = h * 2.4;
  const x = L.homeX + (L === m ? 0 : Math.cos(a) * (0.9 + (h % 3) * 0.35)), y = L.homeY + (L === m ? 0 : Math.sin(a) * (0.9 + (h % 3) * 0.35));
  return canStand(x, y, 0, 0.3) ? [x, y] : [L.homeX, L.homeY];
}
function fnaVai(m, x, y, k, now, dt) { const d = MON[m.type], step = d.speed * k * dt; if (dist(m.x, m.y, x, y) < 0.4) return true;
  if (!moveToward(m, x, y, step)) { if (!m.path || now > m.pathT) { m.path = tilePath(m.x, m.y, x, y); m.pathT = now + 700; } if (m.path && m.path.length) { const [wx, wy] = m.path[0]; moveToward(m, wx, wy, step); if (dist(m.x, m.y, wx, wy) < 0.25) m.path.shift(); } }
  const sdx = (x - m.x) - (y - m.y); if (Math.abs(sdx) > 0.05) m.face = sdx > 0 ? 1 : -1;
  const dd = dist(m.x, m.y, x, y), E = m.fnaEm; if (!E || E.x !== x || E.y !== y || dd < E.best - 0.2) m.fnaEm = { x, y, best: dd, t: now }; else if (now - E.t > 3000 && dd < 4) return true;   /* não chega mais perto: fica por ali mesmo */
  return dd < 0.4; }
function fnaMata(q, by) {   /* morte por caçador: o corpo fica para esfolar, ninguém ganha experiência */
  delete S.monsters[q.id]; near(q.x, q.y, { t: 'mdie', id: q.id, d: 0 });
  for (const id in S.players) if (S.players[id].target === q.id) S.players[id].target = null;
  const drops = []; for (const [k, ch] of MON_LOOT[q.type] || []) if (Math.random() < ch * 0.8) drops.push(k);   /* o caçador comeu parte */
  (S.corpses = S.corpses || {})[q.id] = { lost: 0, id: q.id, type: q.type, x: q.x, y: q.y, z: 0, gold: 0, items: drops, looted: !drops.length, until: now_() + 1800000, ix: q.x - by.x, iy: q.y - by.y, presa: by.type };
}
/* um passo da rotina; devolve true quando a rotina cuidou do bicho neste tick (o resto do monsterThink não roda) */
function fnaPensa(m, players, now, dt) {
  const d = MON[m.type], herb = FNA.herb.includes(m.type), cac = FNA.caca.includes(m.type);
  m.ac = 0;
  if ((!herb && !cac) || m.bs || m.patrol || m.hp <= 0 || m.aggro || m.taunt || m.returning || m.atk || m.dragging || m.carrying || m.gripBy || m.leadP || (m.z || 0) >= 0.5 || now < (m.stunUntil || 0)) { if (m.fna) m.fna.st = 'anda'; return false; }
  if (m.flee && m.flee.until > now) { if (m.fna) m.fna.st = 'anda'; return false; }
  let perto = null, pd = 1e9; for (const p of players) { if (!fnaOk(p)) continue; const dd = dist(m.x, m.y, p.x, p.y); if (dd < pd) { pd = dd; perto = p; } }
  if (pd > FNA.longe) return false;   /* longe de todo mundo: o passeio de sempre basta */
  const F = m.fna || (m.fna = { st: 'anda', sede: now + fnaRnd(FNA.sede) * Math.random(), fome: now + (FNA.fome[m.type] ? fnaRnd(FNA.fome[m.type]) * Math.random() : 0) }), fase = fnaFase();
  const dorme = (herb || m.type === 'bear') ? fase === 'noite' : fase === 'pino';
  /* medo de gente: cervo e coelho fogem; urso acuado ataca */
  if (FNA.medo[m.type] && perto && !perto.downed) { const r = FNA.medo[m.type] * (perto.crouch ? 0.45 : 1) * (F.st === 'dorme' ? 0.6 : 1); if (pd < r) { m.flee = { from: perto.id, until: now + 3500 }; m.fna.st = 'anda'; m.wander = null; return false; } }
  if (m.type === 'bear' && perto && !perto.downed && !((m.calmUntil || 0) > now) /* v1.419: acabou de comer o que lhe deram (js/urso.js) */ && pd < FNA.ursoPerto * (perto.crouch ? 0.6 : 1)) { m.aggro = perto.id; m.fna.st = 'anda'; return false; }
  /* caçada */
  if (cac && F.st === 'caca') {
    const q = S.monsters[F.alvo];
    if (!q || q.hp <= 0 || now > F.ate || dist(m.x, m.y, q.x, q.y) > FNA.cacaR[m.type] * 1.7) { F.st = 'anda'; F.fome = now + 60000; return false; }
    q.flee = { x: m.x, y: m.y, until: now + 2500 }; if (q.fna) q.fna.st = 'anda';
    if (now - F.desde > FNA.cansa && Math.random() < 0.08) q.slowUntil = Math.max(q.slowUntil || 0, now + 700);   /* a presa cansa */
    const dd = dist(m.x, m.y, q.x, q.y);
    if (dd <= 1.25) { if (now >= (m.nextAtk || 0)) { m.nextAtk = now + 900; anim('m', m, 'bite', q.x, q.y); const dmg = rint(FNA.morde[m.type][0], FNA.morde[m.type][1]); q.hp -= dmg; near(q.x, q.y, { t: 'hit', k: 'm', id: q.id, x: q.x, y: q.y, dmg, d: 0, ax: m.x, ay: m.y }); if (q.hp <= 0) { fnaMata(q, m); F.st = 'come'; F.ate = now + FNA.come; F.cx = q.x; F.cy = q.y; } } }
    else fnaVai(m, q.x, q.y, FNA.sprint[m.type], now, dt);
    m.wander = null; return true;
  }
  if (cac && F.st === 'come') { if (now > F.ate) { F.st = 'anda'; F.fome = now + fnaRnd(FNA.fome[m.type]); return false; } m.ac = 1; const sdx = (F.cx - m.x) - (F.cy - m.y); if (Math.abs(sdx) > 0.05) m.face = sdx > 0 ? 1 : -1; return true; }
  /* dormir em bando */
  if (dorme) {
    if (F.st !== 'dorme') { F.st = 'dorme'; F.pt = fnaBando(m); }
    if (fnaVai(m, F.pt[0], F.pt[1], 0.7, now, dt)) m.ac = 2;
    m.wander = null; return true;
  }
  if (F.st === 'dorme') F.st = 'anda';
  /* fome: procura presa */
  if (cac && now > F.fome && now > (F.olha || 0)) {
    F.olha = now + 2000; let alvo = null, bd = FNA.cacaR[m.type];
    for (const q of Object.values(S.monsters)) { if (!FNA.presas.includes(q.type) || q.hp <= 0 || q.bs || (q.z || 0) >= 0.5) continue; const dd = dist(m.x, m.y, q.x, q.y); if (dd < bd) { bd = dd; alvo = q; } }
    if (alvo) { F.st = 'caca'; F.alvo = alvo.id; F.desde = now; F.ate = now + FNA.cacaMax; for (const o of Object.values(S.monsters)) if (o !== m && o.type === m.type && o.hp > 0 && !o.aggro && dist(o.x, o.y, m.x, m.y) < 8 && o.fna && o.fna.st === 'anda') Object.assign(o.fna, { st: 'caca', alvo: alvo.id, desde: now, ate: now + FNA.cacaMax });   /* a matilha vai junto */
      return true; }
  }
  /* sede: vai beber */
  if (herb && (F.st === 'agua' || F.st === 'bebe' || now > F.sede)) {
    const A = fnaAgua(m); if (!A) { F.sede = now + 600000; return false; }
    if (F.st !== 'agua' && F.st !== 'bebe') F.st = 'agua';
    if (F.st === 'agua') { if (fnaVai(m, A[0], A[1], 0.55, now, dt)) { F.st = 'bebe'; F.ate = now + FNA.bebe; } m.wander = null; return true; }
    m.ac = 1; const sdx = (A[2] - m.x) - (A[3] - m.y); if (Math.abs(sdx) > 0.05) m.face = sdx > 0 ? 1 : -1;
    if (now > F.ate) { F.st = 'anda'; F.sede = now + fnaRnd(FNA.sede); m.waitUntil = now + 800; }
    return true;
  }
  return false;
}
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof monsterThink === 'function') {
  Nae.gancho('monsterThink', 'fauna.rotina', function (next, m, players, now, dt) {
    let feito = false; try { feito = fnaPensa(m, players, now, dt); } catch (e) { m.fna = null; }
    if (feito) return;
    const r = next(m, players, now, dt);
    try { if (S.monsters[m.id] && FNA.herb.includes(m.type) && !m.ac && !m.wander && now < (m.waitUntil || 0) && !(m.flee && m.flee.until > now) && !m.aggro) m.ac = 1; } catch (e) { }   /* parado entre um passeio e outro: pastando */
    return r;
  }, 39530);
}
/* itens novos: peso na mochila e quem compra */
if (typeof ITEM_KG !== 'undefined') Object.assign(ITEM_KG, { couro_javali: 1.5, presa_lobo: 0.1, pele_alfa: 1.5, pele_coelho: 0.2, pele_urso: 4, garra_urso: 0.2, fiandeira: 0.3, agua_kappa: 0.5, figa_meiga: 0.1, anel_tumulo: 0.1, bolsa_viajante: 0.5, pedra_troll: 2, chama_fria: 0.2, pele_lobis: 3, pena_harpia: 0.1, colar_kishi: 0.2, pena_raio: 0.1, couro_mapinguari: 4, presa_rakshasa: 0.2, talisma_tao: 0.05, cranio_vetala: 0.8, chifre_nian: 3, tambor_ano: 2, vela_compana: 0.2, prata: 0.8, laco_estepe: 0.8, arreio_estepe: 2.5, carne_coelho: 0.4, carne_urso: 1.5 });
if (typeof TRADE !== 'undefined') { const add = (k, its) => { const t = TRADE[k]; if (t && Array.isArray(t.buys)) for (const i of its) if (!t.buys.includes(i)) t.buys.push(i); };
  add('innkeeper', ['carne_coelho', 'carne_urso']); add('st_tailor', ['pele_coelho', 'pele_urso', 'couro_javali', 'pele_alfa', 'presa_lobo', 'fiandeira']); add('st_witch', ['agua_kappa', 'figa_meiga']); add('st_apoth', ['agua_kappa']); add('st_tailor', ['figa_meiga']); add('st_tailor', ['laco_estepe']); add('smith', ['arreio_estepe']); add('merchant', ['laco_estepe', 'arreio_estepe', 'anel_tumulo']); add('smith', ['anel_tumulo', 'pedra_troll', 'prata']); add('st_tailor', ['pele_lobis', 'pena_harpia', 'couro_mapinguari', 'pena_raio']); add('merchant', ['pele_lobis', 'pena_harpia', 'colar_kishi', 'pena_raio', 'couro_mapinguari']); add('st_witch', ['pena_raio', 'colar_kishi', 'talisma_tao', 'cranio_vetala']); add('merchant', ['presa_rakshasa', 'talisma_tao', 'cranio_vetala']); add('st_tailor', ['presa_rakshasa']); add('merchant', ['chifre_nian']); add('st_witch', ['chifre_nian']); add('merchant', ['bolsa_viajante']); add('st_tailor', ['bolsa_viajante']); add('st_witch', ['chama_fria', 'vela_compana']); }   /* v1.419: a água do kappa vai para a curandeira e o boticário */
