/* ============================================================
   COLHEITA DO MATO (v1.438.0): as plantas novas que dão fruto, flor ou cogumelo se colhem com F, sem ferramenta, como as
   frutas silvestres. Só dá o que se vê na planta naquela estação. O arbusto colhido fica no lugar, sem os frutos, e volta a
   dar depois de uns minutos. Quem decide é o anfitrião; a planta de cada casa sai do mesmo sorteio do desenho (natureza2.js).
   ============================================================ */
if (typeof O !== 'undefined') { O.COLHIDA = 93; O.COLHIDAF = 94; }   /* arbusto e canteiro já colhidos */
const COLHE = { volta: 360000, cogVolta: 480000, longe: 1.8,
  plantas: {
    macieira: [{ est: ['summer', 'autumn'], it: 'apple', n: [2, 3], v: 'colher maçãs' }],
    amoreira: [{ est: ['summer', 'autumn'], it: 'berries', n: [2, 3], v: 'colher amoras' }],
    aveleira: [{ est: ['autumn'], it: 'avela', n: [2, 3], v: 'colher avelãs' }],
    sabugueiro: [{ est: ['autumn'], it: 'sabugo', n: [2, 3], v: 'colher bagas de sabugueiro' }],
    roseira: [{ est: ['spring', 'summer'], it: 'rosa_brava', n: [1, 3], v: 'colher rosas-bravas' }, { est: ['autumn', 'winter'], it: 'cinorrodo', n: [2, 3], v: 'colher bagas de roseira' }],
    lavanda: [{ est: ['spring', 'summer', 'autumn'], it: 'lavanda', n: [1, 2], v: 'colher lavanda' }],
    alecrim: [{ est: ['spring', 'summer', 'autumn', 'winter'], it: 'alecrim', n: [1, 2], v: 'colher alecrim' }],
    cogumelo: [{ est: ['spring', 'summer', 'autumn'], it: 'cogumelo', n: [1, 2], v: 'colher cogumelos' }],
    amanita: [{ est: ['spring', 'summer', 'autumn'], it: 'amanita', n: [1, 2], v: 'colher o cogumelo vermelho' }] } };
if (typeof LOOT !== 'undefined') Object.assign(LOOT, {
  avela: { name: 'Avelã', price: 3, icon: '🌰', color: '#9a6a34', kg: 0.1, desc: 'Da aveleira, no outono. Mata um pouco a fome; com maçã e trigo vira torta. Clique para comer.' },
  sabugo: { name: 'Bagas de Sabugueiro', price: 3, icon: '🫐', color: '#3a2440', kg: 0.1, desc: 'Cachos escuros do sabugueiro, no outono. Cruas não se comem: cozidas viram xarope.' },
  rosa_brava: { name: 'Rosa-brava', price: 2, icon: '🌸', color: '#e0a0ac', kg: 0.05, desc: 'Flor da roseira do mato, na primavera e no verão. Serve de presente e, com frutas silvestres, vira geleia.' },
  cinorrodo: { name: 'Baga de Roseira', price: 3, icon: '🔴', color: '#b83a1e', kg: 0.05, desc: 'O fruto da rosa-brava, no outono e no inverno. Azedinho: mata um pouco a fome e entra no xarope. Clique para comer.' },
  lavanda: { name: 'Lavanda', price: 3, icon: '🪻', color: '#8e6ec0', kg: 0.05, desc: 'Cheira longe. Da primavera ao outono, nos olivais e nas charnecas. No fogão vira chá.' },
  alecrim: { name: 'Alecrim', price: 3, icon: '🌿', color: '#587050', kg: 0.05, desc: 'Verde o ano inteiro. Tempera a carne e a sopa.' },
  cogumelo: { name: 'Cogumelo do Mato', price: 3, icon: '🍄', color: '#8a5a34', kg: 0.1, desc: 'Boletos, cantarelos e outros que se comem. No inverno não há. Clique para comer ou faça sopa.' },
  amanita: { name: 'Amanita', price: 5, icon: '🍄', color: '#c03a20', kg: 0.1, desc: 'Chapéu vermelho de pintas brancas: é veneno, não coma. A alquimista Morgana compra.' },
  xarope_sabugo: { name: 'Xarope de Sabugueiro', price: 18, icon: '🍯', color: '#5a2038', kg: 0.4, desc: 'Baixa a febre de vez e tira o frio por 5 minutos. Clique para beber.' },
  cha_lavanda: { name: 'Chá de Lavanda', price: 8, icon: '☕', color: '#a890c8', kg: 0.3, desc: 'Mata a sede, passa o enjoo e devolve um pouco de mana. Clique para beber.' },
  sopa_cogumelo: { name: 'Sopa de Cogumelos', price: 13, icon: '🍲', color: '#a88a5e', kg: 0.6, desc: 'Cogumelos com alecrim: sacia muito e mata a sede. Clique para comer.' },
  assado_alecrim: { name: 'Assado com Alecrim', price: 14, icon: '🍖', color: '#8a4a24', kg: 0.5, desc: 'Carne assada com ramos de alecrim. Sacia muito. Clique para comer.' },
  torta_avela: { name: 'Torta de Avelã', price: 15, icon: '🥧', color: '#b8803e', kg: 0.6, desc: 'Avelãs, maçã e trigo. Doce e farta. Clique para comer.' },
  geleia_rosa: { name: 'Geleia de Rosa-brava', price: 12, icon: '🍯', color: '#c84e6a', kg: 0.3, desc: 'Pétalas e frutas silvestres. Mata a fome e cura um pouco. Clique para comer.' } });
if (typeof FOOD !== 'undefined') Object.assign(FOOD, { avela: 10, cinorrodo: 6, cogumelo: 8, sopa_cogumelo: 48, assado_alecrim: 50, torta_avela: 45, geleia_rosa: 24 });
if (typeof RECIPES !== 'undefined') Object.assign(RECIPES, {
  sopa_cogumelo: { name: 'Sopa de Cogumelos', need: { cogumelo: 3, alecrim: 1 }, out: 'sopa_cogumelo', desc: 'Sacia muito e mata a sede.' },
  assado_alecrim: { name: 'Assado com Alecrim', need: { meat: 1, alecrim: 1 }, out: 'assado_alecrim', desc: 'Carne temperada: sacia mais que a carne assada.' },
  torta_avela: { name: 'Torta de Avelã', need: { avela: 3, apple: 1, wheat: 1 }, out: 'torta_avela', desc: 'Doce e farta.' },
  geleia_rosa: { name: 'Geleia de Rosa-brava', need: { rosa_brava: 3, berries: 2 }, out: 'geleia_rosa', desc: 'Mata a fome e cura um pouco.' },
  xarope_sabugo: { name: 'Xarope de Sabugueiro', need: { sabugo: 3, cinorrodo: 2 }, out: 'xarope_sabugo', desc: 'Baixa a febre de vez e tira o frio.' },
  cha_lavanda: { name: 'Chá de Lavanda', need: { lavanda: 2 }, out: 'cha_lavanda', desc: 'Mata a sede, passa o enjoo e devolve um pouco de mana.' } });
if (typeof TRADE !== 'undefined') for (const [q, L] of [['fruit', ['avela', 'cogumelo', 'rosa_brava']], ['innkeeper', ['avela', 'cogumelo', 'alecrim']], ['st_apoth', ['sabugo', 'cinorrodo', 'lavanda', 'alecrim']], ['st_witch', ['amanita', 'lavanda']]]) if (TRADE[q] && Array.isArray(TRADE[q].buys)) TRADE[q].buys.push(...L);
if (typeof L8_GIFT !== 'undefined') Object.assign(L8_GIFT, { rosa_brava: 2, lavanda: 2, geleia_rosa: 3, torta_avela: 3 });

const colheEst = () => window.natEstForce || seasonNow().k;
/* que planta está nesta casa, com a lavanda e o cogumelo separados pela forma que se vê */
function colhePlanta(o, x, y) { const q = n2Planta(o, x, y); if (!q) return null; return q[0] === 'lavanda' && q[1] === 2 ? 'alecrim' : q[0] === 'cogumelo' && q[1] === 0 ? 'amanita' : q[0]; }
/* o que se colhe nesta casa agora, ou null */
function colheQue(i) { const o = WORLD.obj[i]; if (o !== O.BUSH && o !== O.FLOWER && o !== O.MUSHROOM && o !== O.SHROOMS || WORLD.bld[i] >= 0 || typeof n2Planta !== 'function') return null;
  const k = colhePlanta(o, i % MAP_W, Math.floor(i / MAP_W)), L = k && COLHE.plantas[k]; if (!L) return null; const e = colheEst(); return L.find(q => q.est.includes(e)) || null; }
/* anfitrião: true se o pedido era desta colheita */
function colheFaz(p, i) { const Q = colheQue(i); if (!Q) return false; const x = i % MAP_W, y = Math.floor(i / MAP_W), o = WORLD.obj[i], now = now_(); if (p.downed || (p.fl || 0) || dist(p.x, p.y, x, y) > COLHE.longe || now < (p.colheT || 0)) return true;
  if ((S.objBack || []).some(q => q.i === i)) { tell(p, 'Esta planta ainda está brotando.'); return true; }   /* pé de fruta silvestre já colhido, ou flor de magia */
  if (!p.inv[Q.it] && Object.keys(p.inv).length >= invCapOf(p)) { tell(p, 'Inventário cheio.'); return true; }
  p.colheT = now + 500; const n = rint(Q.n[0], Q.n[1]) + (Math.random() < useBonus(p, 'skin') * 2 ? 1 : 0); p.inv[Q.it] = (p.inv[Q.it] || 0) + n; useGain(p, 'skin', 1); profGain(p, 'herbalista', 3); gainXp(p, 2);
  setObj(i, o === O.BUSH ? O.COLHIDA : o === O.FLOWER ? O.COLHIDAF : O.NONE); (S.objBack = S.objBack || []).push({ i, o, at: now + (o === O.BUSH || o === O.FLOWER ? COLHE.volta : COLHE.cogVolta) });
  near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'gather', tx: x, ty: y, ms: 900 }); Net.toOne(p.id, { t: 'loot', k: Q.it }); if (typeof empGather === 'function') empGather(p, Q.it, x, y, 'gather'); sendStat(p); return true; }

if (typeof useItem === 'function' && typeof Nae !== 'undefined') Nae.gancho('useItem', 'colheita.usar', function (next, p, k) {
  if (!['amanita', 'xarope_sabugo', 'cha_lavanda', 'sopa_cogumelo', 'geleia_rosa', 'sabugo', 'lavanda', 'alecrim', 'rosa_brava'].includes(k)) return next(p, k);
  const now = now_(); if (!p || p.downed || now < (p.useT || 0) || !(p.inv[k] > 0)) return;
  if (k === 'sopa_cogumelo' || k === 'geleia_rosa') { next(p, k); if (k === 'sopa_cogumelo') p.water = Math.min(100, (p.water ?? 100) + 20); else p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.08)); sendStat(p); return; }
  p.useT = now + 600; const tira = () => { if (--p.inv[k] <= 0) delete p.inv[k]; };
  if (k === 'amanita') { tira(); p.sickUntil = now + 120000; p.hp = Math.max(1, p.hp - Math.round(p.maxHp * 0.15)); tell(p, 'Era veneno! A barriga queima e o mundo gira. Você está enjoado (sede dobrada por 2 min).'); }
  else if (k === 'xarope_sabugo') { tira(); p.infect = 0; p.infT = 0; p.cold = 0; if (p.doenca) p.doenca = null; p.buffs.warm = Math.max(p.buffs.warm || 0, now + 300000); tell(p, 'O xarope desce grosso e quente: a febre passa e o frio vai embora por 5 minutos.'); }
  else if (k === 'cha_lavanda') { tira(); p.water = Math.min(100, (p.water ?? 100) + 35); p.sickUntil = 0; p.mp = Math.min(p.maxMp, (p.mp || 0) + Math.round(p.maxMp * 0.15)); tell(p, 'O chá perfumado acalma o corpo e a cabeça.'); }
  else { tell(p, { sabugo: 'Cruas fazem mal. No fogão, com bagas de roseira, viram xarope.', lavanda: 'No fogão, duas viram um chá.', alecrim: 'Serve de tempero: leve ao fogão com carne ou cogumelos.', rosa_brava: 'Dê de presente, ou faça geleia no fogão.' }[k]); return; }
  sendStat(p); }, 41438);
