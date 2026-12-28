/* Retrato da caça (v1.418, monstros): um herói caça sozinho nos Campos de Nae e nos Olivais (Anel 1) por MIN minutos reais.
   Anda até a presa mais perto (3 casas/s, em linha reta, sem desviar de obstáculo), luta (Cavaleiro: golpe lateral sem defender; Arqueiro e Mago: ataque
   automático), saqueia o corpo e segue. Abaixo de 45% de vida, sem ninguém em cima, para e se cura com poções compradas (o custo é descontado).
   Conta o ouro e o preço de venda do saque (preço do mercador, sem impostos) por hora. Meta do plano: perto da coleta, 3.300 a 3.600 por hora.
   ZONA='Pinhal do Norte,Terras do Oeste' mede outras zonas (v1.419, Anel 2).
   Uso: CLS=knight LVL=10 MIN=10 HORA=dia|noite node tools/retrato-caca.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
Object.assign(J.ctx, { __MIN: +(process.env.MIN || 10), __CLS: process.env.CLS || 'knight', __LVL: +(process.env.LVL || 10), __NOITE: process.env.HORA === 'noite', __ZONA: process.env.ZONA || '', __FLECHA: process.env.FLECHA || 'flecha', __VOLTA: process.env.VOLTA });
J.run(`(function () {
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad(); if (typeof SARQ !== 'undefined') SARQ.alcance = 0;
  const erros = {}, passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { erros[e.message] = 1; } };
  const DIA = ESTATE_DAY_MS, fixa = () => simSet((Math.floor(gameNow() / DIA)) * DIA + (__NOITE ? 0.5 : 0.2) * DIA, 1, false); fixa(); for (let k = 0; k < 30; k++) passo();
  const TIPOS = ['wolf', 'boar', 'boarf', 'bandit', 'saltesc', 'besteiro', 'saltlider', 'rat', 'trasgo', 'deer', 'rabbit', 'bear', 'deserter', 'desesc', 'spider', 'kappa', 'swampwitch', 'estepe', 'draugr', 'ghul', 'trollm', 'harpia', 'kishi', 'impundulu', 'mapinguari', 'rakshasa', 'jiangshi', 'taoista', 'vetala', 'nian', 'orc', 'kooni', 'orcshaman'], longe = __CLS === 'knight' ? new Set(['deer', 'rabbit', 'trasgo']) : new Set(['trasgo']);
  const zonas = new Set(__ZONA ? __ZONA.split(',') : ['Campos de Nae', 'Olivais e Vinhas']), naZona = m => { const z = ZONES[zoneAt(m.x, m.y)]; return z && zonas.has(z.name); };
  hostOnClient('C', { t: 'hello', name: 'Cacador', cls: __CLS, lvl: __LVL, skin: '', ver: VERSION }); const p = S.players.C; p.inv = {}; if (__VOLTA != null) AFOGO.volta = +__VOLTA; p.pk = p.pk || null;
  let m0 = Object.values(S.monsters).filter(m => naZona(m) && !inSafe(m.x, m.y) && TIPOS.includes(m.type))[0]; Object.assign(p, { x: m0.x + 6, y: m0.y, z: 0, fl: 0, fb: -1, sheathed: false }); p.gold = 0; p.hp = p.maxHp;
  try { hostOnClient('C', { t: 'auto', on: 1 }); } catch (e) { }
  const t0 = getT(), mortos = {}, saque = {}; let feixes = 0, quedas = 0, pocoes = 0, ouro = 0, bens = 0, luta = 0, parado = 0, alvoId = null, alvoT = 0; const evita = {};
  const PC = ITEMS.hp.price;   /* poção de vida: 35% da vida, preço do mercador */
  while (getT() - t0 < __MIN * 60000) {
    if (((getT() - t0) / 100) % 600 === 0) fixa();
    if (p.downed || p.gpMorto || p.hp <= 0) { quedas++; for (let i = 0; i < 300 && (p.downed || p.gpMorto || p.hp <= 0); i++) { if (p.downed && i === 100) { p.downed = null; p.hp = p.maxHp; } passo(); } p.hp = p.maxHp; for (const k of BODY_PARTS) { p.body[k] = 100; p.bleed[k] = 0; } p.knockUntil = 0; alvoId = null;
      const a = Object.values(S.monsters).filter(m => naZona(m) && !inSafe(m.x, m.y) && TIPOS.includes(m.type)); const q = a[Math.floor(Math.random() * a.length)]; if (q) { p.x = q.x + 8; p.y = q.y; p.z = 0; p.fl = 0; p.fb = -1; } p.sheathed = false; for (let i = 0; i < 600; i++) { setT(getT() + 100); } continue; }   /* cair custa 1 minuto a mais (voltar do templo) */
    p.food = 100; p.water = 100; p.sheathed = false; if (__CLS !== 'knight' && !p.autoAtk) hostOnClient('C', { t: 'auto', on: 1 });   /* v1.427: cair desliga o ataque automático; antes o Arqueiro e o Mago ficavam parados até o fim da medição */
    if (__CLS === 'archer' && flTotal(p) <= 20) { p.inv[__FLECHA] = (p.inv[__FLECHA] || 0) + 20; feixes++; } if (__CLS === 'archer') { p.feats = p.feats || {}; p.feats.flt = __FLECHA; }   /* v1.427: antes o Arqueiro ficava sem flecha depois das primeiras 60 */
    const emCima = Object.values(S.monsters).filter(m => m.hp > 0 && m.aggro === 'C' && dist(m.x, m.y, p.x, p.y) < 12);
    if (!emCima.length && p.hp < p.maxHp * 0.45) { const n = Math.ceil((p.maxHp - p.hp) / (p.maxHp * 0.35)); pocoes += n; for (let i = 0; i < n * 10; i++) passo(); p.hp = p.maxHp; for (const k of BODY_PARTS) { p.body[k] = 100; p.bleed[k] = 0; } parado += n; continue; }
    let al = alvoId != null ? S.monsters[alvoId] : null; if (al && getT() - alvoT > 45000) { evita[alvoId] = 1; al = null; }
    if (!al || !(al.hp > 0)) { alvoId = null; let bd = 1e9; for (const id in S.monsters) { const m = S.monsters[id]; if (!(m.hp > 0) || evita[id] || !TIPOS.includes(m.type) || (longe.has(m.type) && m.aggro !== 'C') || !naZona(m) || inSafe(m.x, m.y) || m.stR) continue; const d = dist(m.x, m.y, p.x, p.y) - (m.aggro === 'C' ? 30 : 0); if (d < bd) { bd = d; al = m; } } if (al) { alvoId = al.id; alvoT = getT(); } }
    if (!al) { passo(); continue; }
    const d = dist(p.x, p.y, al.x, al.y), alc = __CLS === 'knight' ? 1.25 : 6, solto = getT() >= (p.knockUntil || 0) && getT() >= (p.stunUntil || 0) && getT() >= (p.flungUntil || 0) && !p.gar && !p.dragBy;
    if (p.gar && typeof hostOnClient === 'function') hostOnClient('C', { t: 'struggle' });
    if (solto && d > alc && !p.atk) { p.x += (al.x - p.x) / d * Math.min(0.3, d - alc * 0.9); p.y += (al.y - p.y) / d * Math.min(0.3, d - alc * 0.9); p.z = 0; p.walking = true; p.lastMv = getT(); } else p.walking = false;
    if (solto && d < alc + 3) { luta++; p.dir = dirFromVecS(al.x - p.x, al.y - p.y); if (__CLS === 'knight') { if (!p.atk && d <= 1.5 && (p.cst ?? 0) >= STRIKES.slashL.st) try { playerStrike(p, luta % 2 ? 'slashL' : 'slashR', Math.atan2(al.y - p.y, al.x - p.x), getT()); } catch (e) { } } else p.target = al.id; }
    const vivos = {}; for (const id in S.monsters) if (S.monsters[id].hp > 0 && dist(S.monsters[id].x, S.monsters[id].y, p.x, p.y) < 14) vivos[id] = S.monsters[id].type;
    passo();
    for (const id in vivos) if (!S.monsters[id] && S.corpses && S.corpses[id] && !S.corpses[id].__c) { const c = S.corpses[id]; c.__c = 1; mortos[vivos[id]] = (mortos[vivos[id]] || 0) + 1; ouro += c.gold || 0; for (const k of c.items || []) { saque[k] = (saque[k] || 0) + 1; bens += (LOOT[k] && LOOT[k].price) || 0; } for (let i = 0; i < 8; i++) passo(); }
  }
  const h = (getT() - t0) / 3600000, fl = feixes * LOOT[Object.keys(FLECHA.feixe).find(k => FLECHA.feixe[k] === __FLECHA)].price, custo = pocoes * PC + fl;
  console.log(__CLS + ' nível ' + __LVL + (__NOITE ? ' de noite' : ' de dia') + ', ' + (h * 60).toFixed(0) + ' min: bruto ' + Math.round((ouro + bens) / h) + '/h (ouro ' + Math.round(ouro / h) + ', saque ' + Math.round(bens / h) + '), poções ' + Math.round(pocoes * PC / h) + '/h, flechas ' + Math.round(fl / h) + '/h, LÍQUIDO ' + Math.round((ouro + bens - custo) / h) + '/h · quedas ' + quedas);
  console.log('   mortos: ' + JSON.stringify(mortos) + ' · saque: ' + JSON.stringify(saque) + (Object.keys(erros).length ? ' · erros: ' + Object.keys(erros).join('; ') : ''));
})();`);
