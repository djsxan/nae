// ============================================================
//  O MERCADOR DO MAR (v1.384.0, etapa 6 do equipamento histórico). Resumo do dono de 20/12 (etapa 6).
//  Um navio mercante atraca no píer da Baía da Caveira de sábado a segunda (os dias em que a caravana do Rustam não está
//  na cidade) e some por quatro dias. Vende os povos da África e, desde a v1.391.0, os das Américas, em três visitas que se
//  revezam:  1ª  Kush, Cartago e Axum    2ª  Mali, Etiópia, Benim e Zulus    3ª  as Américas (Maias, Astecas, Incas, Tupis,
//  Mapuches e Lakotas)
//  Ele compra de volta tudo o que já vendeu, de qualquer visita, menos o que é munição: dardos, lanças de arremesso,
//  boleadeiras, pedras e dardos de zarabatana.
//  A estrutura é a da caravana (js/oriente.js): morador de passagem, catálogo filtrado pelo povo, desenho por cima do mundo.
// ============================================================
const MAR = { id: 'mar_merc', dias: [5, 6, 0], nome: 'Hano de Cartago, o Mercador do Mar', raio: 40,
  visitas: [{ id: 'norte', get n() { return marNomes(this); }, de: 'do Nilo e do Mar Vermelho', povos: ['kush', 'cartago', 'axum'], pano: ['#4a1238', '#e8dcc0'] }, { id: 'sul', get n() { return marNomes(this); }, de: 'do Sahel e do sul', povos: ['mali', 'etiopia', 'benim', 'zulus'], pano: ['#16365c', '#e0b040'] },
    { id: 'americas', get n() { return marNomes(this); }, de: 'das terras do outro lado do mar', povos: ['maias', 'astecas', 'incas', 'tupis', 'mapuches', 'lakotas'], pano: ['#1e6a4a', '#c8402a'] }],
  merc: [621, 698.3], navio: [620.5, 703], banca: [622.7, 697.6], prancha: [619.2, 699.9] };
if (typeof TRADE !== 'undefined') TRADE.mar_merc = TRADE.mar_merc || { sell: {}, buys: [] };   /* os povos (que carregam antes) já podem ter posto mercadoria */
/* sábado, domingo e segunda */
const marHoje = t => typeof calDia === 'function' && MAR.dias.includes(calDia(t).dow);
/* só os povos que já estão no jogo aparecem no nome da visita */
const marNomes = v => { const L = v.povos.filter(k => typeof POVOS !== 'undefined' && POVOS[k]).map(k => POVOS[k].n); return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]; };
const marTem = v => Object.keys(TRADE.mar_merc.sell).some(k => HIST[k] && MAR.visitas[v].povos.includes(HIST[k].povo));
/* a visita de hoje (ou a próxima): sábado, domingo e a segunda seguinte contam como a mesma. As visitas se revezam por semana;
   visita ainda sem mercadoria é pulada (ele traz a seguinte) */
const marVisita = (t, prox) => { const c = calDia(t), w = Math.floor((c.cd + 2) / 7) + (prox ? 1 : 0), n = MAR.visitas.length; for (let i = 0; i < n; i++) { const v = (((w + i) % n) + n) % n; if (marTem(v)) return v; } return 0; };
/* munição (o que se gasta ao lançar ou soprar) ele não compra de volta; o propulsor, a funda e a zarabatana, sim */
const marArr = k => typeof ARREM !== 'undefined' && Object.values(ARREM).some(D => (D.mun || []).includes(k));
const marCat = v => { const T = TRADE.mar_merc, P = MAR.visitas[v].povos, n = Object.keys(T.sell).length; MAR.cat = MAR.cat && MAR.cat.n === n ? MAR.cat : { n }; if (!MAR.cat[v]) { const sell = {}; for (const k in T.sell) if (HIST[k] && P.includes(HIST[k].povo)) sell[k] = T.sell[k]; MAR.cat[v] = Object.assign({}, T, { sell, buys: T.buys.filter(k => !marArr(k)) }); } return MAR.cat[v]; };
if (typeof tradeCat === 'function' && typeof Nae !== 'undefined') Nae.gancho('tradeCat', 'mar.visitas', function (next, n) { return n && n.kind === 'mar_merc' ? marCat(marVisita()) : next(n); }, 44010);
/* ---------- servidor ---------- */
function marTick() { if (!S.npcs || !S.estate) return; const n = S.npcs[MAR.id], on = marHoje(), v = on ? marVisita() : 0; if (on && n && n.rg !== v) { n.rg = v; if (S.trade) delete S.trade[MAR.id]; }
  if (on && !n) { if (S.trade) delete S.trade[MAR.id]; const [x, y] = MAR.merc, q = { id: MAR.id, kind: 'mar_merc', name: MAR.nome, transient: true, court: 'mar', x, y, z: 0, fl: 0, fb: -1, postX: x, postY: y, hp: 250, maxHp: 250, downed: null, dead: false, dir: 4, rg: v }; S.npcs[q.id] = q; Net.toAll({ t: 'vspawn', v: visPublic(q) });
    if (S._marVisto && typeof sys === 'function') sys('⛵ Um navio mercante atracou no píer da Baía da Caveira! Hano de Cartago traz mercadorias ' + MAR.visitas[v].de + ' (' + MAR.visitas[v].n + '). Ele fica até segunda-feira à noite.'); S._marVisto = 1; }
  else if (!on) { if (n) { visGone(n); if (typeof sys === 'function') sys('⛵ O navio mercante zarpou da Baía da Caveira. Hano volta no sábado com mercadorias ' + MAR.visitas[marVisita(undefined, 1)].de + '.'); } S._marVisto = 1; } }
if (typeof estateTick === 'function' && typeof S !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estateTick', 'mar.navio', function (next, now) { const r = next(now); try { marTick(); } catch (e) { if (!S.marErr) { S.marErr = 1; console.warn('mar', e); } } return r; }, 44011);
/* ---------- tela ---------- */
if (typeof TRADE_KINDS !== 'undefined' && TRADE_KINDS.add) TRADE_KINDS.add('mar_merc');
if (typeof NPC_DIALOG !== 'undefined') NPC_DIALOG.mar_merc = { greet: 'Bons ventos! Dei a volta na África inteira e cruzei o grande mar do oeste para chegar aqui; o mundo é maior do que qualquer mapa admite. Olhe à vontade; só não pise nas presas de marfim.', opts: [
  ['O que você trouxe desta vez?', { get local() { const F = { kush: 'arcos e couro de Kush', cartago: 'linho e bronze de Cartago', axum: 'incenso e ouro de Axum', mali: 'algodão do Mali', etiopia: 'prata da Etiópia', benim: 'latão do Benim', zulus: 'couro de boi dos zulus', maias: 'jade e algodão dos maias', astecas: 'penas e obsidiana dos astecas', incas: 'lã e ouro dos incas', tupis: 'penas e urucum dos tupis', mapuches: 'prata e couro dos mapuches', lakotas: 'camurça e penas de águia dos lakotas' }, v = marVisita(), p = marVisita(undefined, 1); return 'Coisas ' + MAR.visitas[v].de + ': ' + MAR.visitas[v].povos.filter(k => POVOS[k]).map(k => F[k]).join(', ') + '.' + (p !== v ? ' Na próxima visita, trago mercadorias ' + MAR.visitas[p].de + '.' : ''); } }],
  ['Quando você vem?', { local: 'Atraco no sábado e zarpo na segunda à noite, toda semana. Se não me achar, o ferreiro e a alfaiate da cidade sabem fazer quase tudo o que eu trago.' }],
  ['E as armas e as armaduras pesadas?', { local: 'Ferro pesa, e navio pesado afunda. O Hrodgar, na Forja, faz as armas de mão e as peças de elite; os arcos ficam com a Guilda dos Arqueiros.' }],
  ['Você compra de volta?', { local: 'Compro tudo o que já vendi, de qualquer viagem. Menos dardo, lança de arremesso e o que se gasta no tiro: esses voltam tortos, ou não voltam.' }],
  ['Por que a Baía da Caveira?', { local: 'Porque aqui ninguém cobra imposto, amigo. E os piratas daqui são fregueses: pagam em ouro e não perguntam de onde veio.' }]] };
if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function') { NPC_LOOKS.mar_merc = () => Object.assign(heroLook('archer', 'scout~p' + pcaCode({ tronco: 'pc_gr_himacio', pes: 'pc_rm_caligas' }), '#7a1f5a'), { weapon: null, shield: null, cape: false, hair: tone('#16100c'), beard: tone('#16100c'), skin: tone('#9a6a44') }); if (typeof NPC_CLS !== 'undefined') NPC_CLS.mar_merc = 'archer'; }
const marLa = () => typeof G !== 'undefined' && !!(G.npcs && G.npcs[MAR.id]);
/* a banca dele no píer: toldo listrado com a cor da visita, caixotes, ânforas e duas presas de marfim */
function marBanca(v) { const g = new THREE.Group(), Z = MAR.visitas[v || 0], M = (h, k) => mat(h, k || 'wood'), md = M('#6a4a2a'), me = M('#4a321c'), add = (ge, m, x, y, z, rx, rz) => { const o = mesh(ge, m, x, y, z); if (rx) o.rotation.x = rx; if (rz) o.rotation.z = rz; g.add(o); return o; };
  for (const [x, z] of [[-0.62, -0.42], [0.62, -0.42], [-0.62, 0.42], [0.62, 0.42]]) add(cylG(0.035, 0.04, 1.75, 6), me, x, 0.875, z);
  for (let i = 0; i < 6; i++) add(boxG(0.235, 0.03, 0.98), M(Z.pano[i % 2], 'cloth'), -0.59 + i * 0.236, 1.78 + (i % 2) * 0.004, 0, 0.12);
  add(boxG(1.2, 0.06, 0.5), md, 0, 0.62, -0.15); for (const x of [-0.5, 0.5]) add(boxG(0.06, 0.6, 0.44), me, x, 0.3, -0.15);
  for (const [x, y, z, s] of [[-0.35, 0.82, -0.15, 0.3], [0.1, 0.8, -0.2, 0.26], [0.75, 0.2, 0.5, 0.4], [0.95, 0.17, 0.05, 0.34], [0.8, 0.56, 0.48, 0.3]]) { add(boxG(s, s, s), md, x, y, z); add(boxG(s * 1.03, s * 0.12, s * 1.03), me, x, y + s * 0.3, z); }
  for (const [x, z] of [[-0.85, 0.5], [-1.05, 0.2], [-0.8, 0.12]]) { add(new THREE.LatheGeometry([[0.03, 0], [0.11, 0.12], [0.15, 0.3], [0.1, 0.46], [0.05, 0.52], [0.065, 0.6]].map(q => new THREE.Vector2(q[0], q[1])), 10), M('#a8643a', 'cloth'), x, 0, z); }
  for (const s of [-1, 1]) { const P = [[0, 0.66, 0.02], [s * 0.1, 0.78, 0.05], [s * 0.26, 0.84, 0.06], [s * 0.4, 0.8, 0.05]].map(q => new THREE.Vector3(...q)); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 10, 0.03, 6), M('#e8e0c8', 'bone'), 0.32, 0, -0.05); }
  return g; }
/* ninguém atravessa a banca nem o casco */
const marBate = (x, y) => (Math.abs(x - MAR.banca[0]) < 0.75 && Math.abs(y - MAR.banca[1]) < 0.6) || (Math.abs(x - MAR.navio[0]) < 6 && Math.abs(y - MAR.navio[1]) < 2.5);
if (typeof freeAt === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('freeAt', 'mar.banca', function (next, x, y, z) { const r = next(x, y, z); if (!r || Math.abs(x - MAR.navio[0]) > 8 || Math.abs(y - MAR.navio[1]) > 8 || !marLa() || (G.me && (G.me.fl || 0))) return r; return !marBate(x, y) || (G.me && marBate(G.me.x, G.me.y)); }, 44018);
function marItens(items, ox, oy) { if (!marLa() || !G.me || (G.me.fl || 0) || Math.abs(G.me.x - MAR.navio[0]) > MAR.raio || Math.abs(G.me.y - MAR.navio[1]) > MAR.raio || typeof scen3 !== 'function') return; const v = marVisita(), poe = (x, y, d, s) => { if (!s) return; const p = iso(x, y); items.push({ d, k: 0, o: O.HDPROTO, x: Math.round(x), y: Math.round(y), sx: p.sx + ox, sy: p.sy + oy, spr: s }); };
  if (typeof natureSprite === 'function' && typeof NATURE !== 'undefined' && NATURE.bomganho) poe(MAR.navio[0], MAR.navio[1], MAR.navio[0] + MAR.navio[1] + 1, natureSprite('bomganho', 2));
  if (NATURE.plprancha) poe(MAR.prancha[0], MAR.prancha[1], MAR.navio[0] + MAR.navio[1] + 1.2, scen3('mar|prancha', () => { const g = new THREE.Group(), m = NATURE.plprancha[0](0); m.rotation.y += Math.PI / 2; g.add(m); return g; }));
  poe(MAR.banca[0], MAR.banca[1], MAR.banca[0] + MAR.banca[1] + 0.6, scen3('mar|banca|' + MAR.visitas[v].id, () => marBanca(v)));
  const dia = typeof dayInfo === 'function' ? dayInfo() : {}; if (G.lights && (dia.night || dia.dusk > 0.3)) { const l = iso(MAR.banca[0], MAR.banca[1]); G.lights.push({ x: l.sx + ox, y: l.sy + oy - 30, r: 110, c: '255,190,110', a: 0.6, flick: 1 }); } }
if (typeof estSignItems === 'function' && typeof G !== 'undefined' && typeof Nae !== 'undefined') Nae.gancho('estSignItems', 'mar.desenho', function (next, items, ox, oy) { next(items, ox, oy); try { marItens(items, ox, oy); } catch (e) { if (!G.marErr) { G.marErr = 1; console.warn('mar', e); } } }, 44012);
/* o dia em que ele está no píer aparece embaixo do relógio */
if (typeof calRotulo === 'function' && typeof Nae !== 'undefined') Nae.gancho('calRotulo', 'mar.navio', function (next) { return next() + (marHoje() ? ' · navio: ' + MAR.visitas[marVisita()].n : ''); }, 44013);
