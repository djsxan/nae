// ============================================================
//  A TRAVESSIA (30/11, mapa 768, etapa 3; aprovada na página "A Travessia"): o plebeu novo chega pelo mar.
//  O capitão Oren Salgado, do Andorinha-do-Mar, foge do pedágio da Coroa e desembarca os passageiros na Ponta das Gaivotas.
//  Dali o jogador vai a pé até Nae, aprendendo o jogo: convés (falar) · vila (mochila, comer, primeiro trabalho) ·
//  farol (correr, coletar, mapa) · fazenda (primeira luta) · ponte da guarda (regras) · porto · portão. Só depois começa a
//  trilha dos Primeiros Passos. Quem já tem outro herói pode começar direto no porto. Nada é travado: quem quiser corta caminho.
// ============================================================
const TRAV = {
  premio: { 2: 12, 4: 15, 7: 20 }, lobos: 2, loboHp: 18, bicho: 'slime',   /* 01/12: a primeira luta é com dois lodos vivos fracos (o lobo era difícil demais) */
  passos: [null,
    { n: 'O convés', d: 'Fale com o capitão Oren Salgado no píer (F perto dele).' },
    { n: 'Ponta das Gaivotas', d: 'Fale com a Ti Benta, coma o que ela der (abra a mochila com I) e ajude o Zé a puxar a rede no píer.' },
    { n: 'O farol', d: 'Leve duas frutas silvestres ao Velho Simão, no farol da ponta. Os arbustos ficam na trilha (F para colher). Corra com Shift, de olho no fôlego.' },
    { n: 'Campos e fazendas', d: 'Siga a estrada para o norte até o sítio da Viúva Tessa e livre o galinheiro de dois lodos vivos. Saque a adaga do capitão com G. Bata e se afaste: o fôlego manda na luta.' },
    { n: 'A Ponte da Guarda', d: 'Continue pela estrada até a ponte sobre o Canal do Porto e fale com o guarda.' },
    { n: 'O porto', d: 'Atravesse o Bairro do Porto e fale com o capitão Tomás, na Capitania.' },
    { n: 'O portão', d: 'Suba a rua até o portão leste de Nae e entre na cidade.' }] };
const TV_NPCS = [
  { id: 'tv_oren', name: 'Capitão Oren Salgado', kind: 'tv_oren', at: [619.2, 688.5] },
  { id: 'tv_benta', name: 'Ti Benta', kind: 'tv_benta', at: [604.5, 637.5] },
  { id: 'tv_ze', name: 'Zé Gaivota, o Pescador', kind: 'tv_ze', at: [618.6, 676.5] },
  { id: 'tv_simao', name: 'Velho Simão, o Faroleiro', kind: 'tv_simao', at: [636.5, 653.5] },
  { id: 'tv_tessa', name: 'Viúva Tessa', kind: 'tv_tessa', at: [602.5, 556.5] },
  { id: 'tv_guarda', name: 'Guarda Bastião, da Ponte', kind: 'tv_guarda', at: [539.5, 454.5] } ];

// ---------------- SERVIDOR ----------------
const tvOn = p => !!(p && p.feats && p.feats.trav && !p.feats.trav.off && p.feats.trav.s >= 1 && p.feats.trav.s <= 7);
const tvBen = () => { const [x, y] = (typeof GAIVOTAS !== 'undefined' ? GAIVOTAS.ben : [604, 638]); return [x + 0.5, y + 0.5]; };
function tvTp(p, x, y) { Object.assign(p, { x, y, z: 0, fl: 0, fb: -1 }); p.walking = false; Net.toOne(p.id, { t: 'tp', x, y, z: 0, fl: 0, fb: -1 }); }
function tvAlvo(p, T) { const n = id => { const e = S.npcs && S.npcs[id]; return e && !e.dead ? [Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10] : null; };
  switch (T.s) { case 1: return n('tv_oren'); case 2: return !T.benta || !T.ate ? n('tv_benta') : n('tv_ze'); case 3: return n('tv_simao'); case 4: { const w = (T.w || []).map(id => S.monsters[id]).find(m => m && m.hp > 0); return w ? [Math.round(w.x), Math.round(w.y)] : n('tv_tessa'); }
    case 5: return n('tv_guarda'); case 6: return n('po_tomas'); case 7: return typeof CITY_X1 !== 'undefined' ? [CITY_X1 + 2, CENTER + 4.5] : null; } return null; }
function tvView(p) { const T = p.feats.trav; return { s: T.s, off: T.off ? 1 : 0, alvo: tvOn(p) ? tvAlvo(p, T) : null, sub: T.s === 2 ? [T.benta ? 1 : 0, T.ate ? 1 : 0, Math.min(3, T.rede || 0)] : T.s === 4 ? [Math.min(TRAV.lobos, Math.max(T.k || 0, (T.w || []).filter(id => !(S.monsters[id] && S.monsters[id].hp > 0)).length)), TRAV.lobos] : null }; }
function tvSend(p) { const v = tvView(p), k = JSON.stringify(v); if (k === p._tvK) return; p._tvK = k; Net.toOne(p.id, { t: 'trav', v }); }
function tvNext(p, extra) { const T = p.feats.trav, s = T.s, pr = TRAV.premio[s] || 0; let got = 0; if (pr) { got = s === 2 || typeof coroaPay !== 'function' ? pr : coroaPay(pr);   /* a rede o Zé paga do bolso; o resto, o tesouro da Coroa */ p.gold = (p.gold || 0) + got; }
  T.s = s + 1; T.t = T.t || []; T.t[s] = Math.round((Date.now() - (T.st || Date.now())) / 1000);
  tell(p, '⚓ A Travessia: ' + TRAV.passos[s].n + ' ✔' + (got ? ' (+' + got + ' de ouro)' : '') + (T.s <= 7 ? ' · Agora: ' + TRAV.passos[T.s].n + '.' : '') + (extra ? ' ' + extra : ''));
  if (T.s > 7) tvFim(p); sendStat(p); p._tvK = null; tvSend(p); }
function tvFim(p, pulou) { const T = p.feats.trav; T.s = 8; if (pulou) T.off = 1; for (const id of T.w || []) if (S.monsters[id] && !S.monsters[id].aggro) delete S.monsters[id];
  if (!pulou) tell(p, '⚓ Você chegou a Nae. Começam os seus primeiros passos na cidade.');
  if (typeof trStart === 'function' && p.voc === 0 && !(p.feats.tr && p.feats.tr.s > 1)) { trStart(p); p._trK = null; if (typeof trSend === 'function') setTimeout(() => { if (S.players[p.id]) trSend(p); }, 800); } }
function tvStart(p) { p.feats = p.feats || {}; p.feats.trav = { s: 1, st: Date.now(), t: [] }; delete p.feats.tr; tvTp(p, 620.6, 686.5); p._tvK = null;
  setTimeout(() => { if (!S.players[p.id]) return; tell(p, '⚓ O Andorinha-do-Mar ancorou na Ponta das Gaivotas, longe do porto de Nae. O capitão chama os passageiros no píer.'); tvSend(p); }, 2500); }
function tvLobos(p, T) { const F = typeof ARR !== 'undefined' && ARR.farms ? ARR.farms[7] : [598, 556]; T.w = [];
  for (let k = 0; k < TRAV.lobos; k++) { let x = F[0] + 7 + k * 2, y = F[1] + 3 - k * 3; for (let t = 0; t < 20 && !canStand(x, y, 0); t++) { x = F[0] + 5 + Math.random() * 6; y = F[1] - 4 + Math.random() * 8; }
    const id = S.nextMid++; S.monsters[id] = { id, type: TRAV.bicho, zone: zoneAt(Math.round(x), Math.round(y)), x, y, homeX: x, homeY: y, hp: TRAV.loboHp, nextAtk: 0, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: 1, path: null, pathT: 0, wander: null, waitUntil: 0, trav: p.id }; T.w.push(id); } }
/* a adaga do capitão: o plebeu saca com G e bate mais forte que com os punhos (some da conta quando ele entra numa guilda) */
function tvAdaga(p) { if (p.inv.tv_adaga || p.voc !== 0) return false; p.inv.tv_adaga = 1; sendStat(p); return true; }
/* conta a morte de verdade: o bicho da missão (morto por qualquer um) ou qualquer lodo que o jogador mate perto do sítio */
if (typeof killMonster === 'function' && typeof S !== 'undefined') { const _kmTV = killMonster; killMonster = function (m, p) { try { const o = m && m.trav ? S.players[m.trav] : null, F = typeof ARR !== 'undefined' && ARR.farms ? ARR.farms[7] : [598, 556];
  const conta = q => { if (q && tvOn(q) && q.feats.trav.s === 4 && q.feats.trav.w && q.feats.trav.w.length) { q.feats.trav.k = (q.feats.trav.k || 0) + 1; q._tvK = null; } };
  if (o) conta(o); else if (p && m.type === TRAV.bicho && dist(m.x, m.y, F[0], F[1]) < 30) conta(p); } catch (e) { } return _kmTV.apply(this, arguments); }; }
function tvCheck(p) { if (p.voc !== 0 && p.wpn === 'dagger') delete p.wpn; const T = p.feats.trav;
  if (T.s === 2 && T.benta && T.ate && (T.rede || 0) >= 3) tvNext(p, 'O Zé aponta o farol na ponta: o Velho Simão conhece a estrada.');
  if (T.s === 4 && T.w && T.w.length && !T.lobosOk && ((T.k || 0) >= TRAV.lobos || T.w.every(id => !(S.monsters[id] && S.monsters[id].hp > 0)))) { T.lobosOk = 1; tell(p, 'O galinheiro está limpo. Fale de novo com a Viúva Tessa.'); }
  if (T.s === 7 && typeof CASTLE !== 'undefined' && p.x > CASTLE.x0 && p.x < CITY_X1 && p.y > CASTLE.y0 && p.y < CASTLE.y1) tvNext(p); }
/* conversa com cada morador da Travessia, conforme o passo */
function tvTalk(p, id, say) { const T = p.feats.trav || {}, s = tvOn(p) ? T.s : 0;
  if (id === 'tv_oren') { if (s === 1) { tvAdaga(p); say('Bom dia, passageiro! Mudança de planos: não pago o pedágio da Coroa no porto real nem que me enforquem. Daqui até Nae é uma manhã a pé pela costa. Tome esta adaga de pescador, que a estrada tem bicho (G saca e guarda). A Ti Benta, ali na vila, dá um prato a quem chega. Boa sorte!'); tvNext(p); return; }
    say(['A maré sobe à tarde e eu zarpo para o sul. Siga a estrada para o norte: você chega ao porto.', 'Pedágio é coisa de quem tem dinheiro sobrando. Eu tenho é casco para remendar.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_benta') { if (s === 2 && !T.benta) { T.benta = 1; p.inv.sardinha = (p.inv.sardinha || 0) + 1; sendStat(p); say('Chegou com a roupa do corpo, coitado? Tome, uma sardinha assada. Abra a mochila (I) e coma. Depois o Zé, no píer, paga uns trocados a quem ajuda a puxar a rede.'); return; }
    if (s === 2 && !T.ate) { say('Coma a sardinha primeiro! Mochila (I), clique nela.'); return; }
    say(['Se cair por aí, a gente te cuida aqui na vila. Já vi muito forasteiro voltar machucado.', 'Nae é grande e barulhenta. Aqui é só o mar, as gaivotas e o cheiro do defumadouro.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_ze') { if (s === 2 && (T.rede || 0) < 3) { say(T.benta ? 'Quer ganhar uns trocados? Puxe a rede comigo: três puxadas fortes.' : 'Primeiro passe na Ti Benta, que ela não deixa ninguém trabalhar de barriga vazia.'); return; }
    say(['Dia bom de peixe. O mar está manso.', 'Na cidade pagam melhor, mas aqui ninguém me apressa.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_simao') { if (s === 3) { if ((p.inv.berries || 0) >= 2) { p.inv.berries -= 2; if (p.inv.berries <= 0) delete p.inv.berries; sendStat(p); say('Frutinhas! Tome o mapa da costa: aperte M para ver onde está. A estrada sobe para o norte; passe no sítio da Viúva Tessa, que ela anda com problema de lobos.'); tvNext(p); return; }
      say('Quer ir a Nae? Me traga duas frutas silvestres dos arbustos da trilha (F perto deles) que eu te dou o mapa da costa. Pode correr com Shift, mas olho no fôlego.'); return; }
    say(['Daqui de cima se vê o porto, a barca e, num dia claro, as torres do castelo.', 'Faz quarenta anos que acendo este farol. Nunca um barco bateu na ponta.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_tessa') { if (s === 4) { if (!T.w || !T.w.length) { const deu = tvAdaga(p); tvLobos(p, T); say('Graças aos céus, alguém! Dois lodos vivos subiram do brejo e estão comendo a ração das galinhas. Você me ajuda? ' + (deu ? 'Tome a adaga do meu falecido. ' : '') + 'Saque a adaga com G, bata e se afaste, olho no fôlego. Estão ali atrás da cerca.'); p._tvK = null; tvSend(p); return; }
      if (T.lobosOk) { p.inv.bread = (p.inv.bread || 0) + 2; say('Você é corajoso! Tome dois pães e uns trocados. Siga a estrada para o norte até a Ponte da Guarda, sobre o canal; depois é o porto.'); tvNext(p); return; }
      say('Ainda tem lodo no galinheiro! Cuidado, eles grudam.'); return; }
    say(['O trigo vai bem este ano. Os bichos do brejo é que não me deixam dormir.', 'Meu falecido dizia: quem planta perto da floresta divide a colheita com ela.'][Math.floor(Math.random() * 2)]); return; }
  if (id === 'tv_guarda') { if (s === 5) { say('Alto! Quem vem lá? Ah, um recém-chegado... uma carta lacrada para alguém na cidade? Não é da minha conta. Regras de Nae: arma guardada dentro dos muros (G guarda e saca), nada de briga nem roubo, senão é cadeia. Trabalho tem no quadro de avisos da praça do mercado. Pode passar.'); tvNext(p); return; }
    say(['A Coroa me paga para vigiar a ponte, e eu vigio. Até as gaivotas.', 'Contrabandista não passa por aqui. Passa pelas falésias do leste, de noite.'][Math.floor(Math.random() * 2)]); return; } }
if (typeof npcAction === 'function' && typeof S !== 'undefined') { const _naTV = npcAction; npcAction = function (p, m) {
  if (m && m.n === 'po_tomas' && m.a === 'potalk' && tvOn(p) && p.feats.trav.s === 6) { const sn = S.npcs.po_tomas; if (sn && dist(p.x, p.y, sn.x, sn.y) <= 3.5) { Net.toOne(p.id, { t: 'npc', n: 'po_tomas', text: 'Veio a pé da Ponta das Gaivotas? Coisa do Oren Salgado, aposto. O portão leste da cidade fica subindo a rua do porto. Bem-vindo a Nae.' }); tvNext(p); return; } }
  const d = m && TV_NPCS.find(q => q.id === m.n); if (!d || !/^tv/.test(m.a || '')) return _naTV.apply(this, arguments);
  const sn = S.npcs && S.npcs[d.id]; if (!sn) return; if (dist(p.x, p.y, sn.x, sn.y) > 3.5) { tell(p, 'Chegue mais perto para conversar.'); return; } p.feats = p.feats || {};
  const say = text => Net.toOne(p.id, { t: 'npc', n: d.id, text });
  if (m.a === 'tvtalk') { tvTalk(p, d.id, say); near(sn.x, sn.y, { t: 'anim', w: 'n', id: d.id, a: 'talk', txt: '💬', ms: 1 }); return; }
  if (m.a === 'tvrede' && d.id === 'tv_ze') { const T = p.feats.trav; if (!tvOn(p) || T.s !== 2) { say('A rede já está no barco. Obrigado!'); return; } if (!T.benta) { say('Primeiro passe na Ti Benta.'); return; } const now = now_(); if (now < (p._tvRede || 0)) { say('Calma, respira! Puxa de novo daqui a pouco.'); return; } p._tvRede = now + 2200;
    T.rede = (T.rede || 0) + 1; near(p.x, p.y, { t: 'anim', w: 'p', id: p.id, a: 'kneelput', ms: 1600 }); if (typeof gainXp === 'function') gainXp(p, 3);
    say(T.rede >= 3 ? 'Isso! A rede veio cheia. Aqui estão as suas moedas, as primeiras em Nae.' : ['Força! Mais uma.', 'Está vindo! Puxa de novo.'][T.rede - 1] || 'Mais uma!'); p._tvK = null; tvSend(p); return; }
  return _naTV.apply(this, arguments); }; }
/* comer conta no passo da vila */
if (typeof useItem === 'function' && typeof S !== 'undefined') { const _uiTV = useItem; useItem = function (p, k) { const n0 = p && p.inv ? p.inv[k] || 0 : 0, r = _uiTV.apply(this, arguments);
  try { const T = p && p.feats && p.feats.trav; if (tvOn(p) && T.s === 2 && FOOD[k] && (p.inv[k] || 0) < n0) { T.ate = 1; p._tvK = null; tvSend(p); } } catch (e) { } return r; }; }
/* quem cai antes de chegar à cidade acorda na vila */
if (typeof respawnTemple === 'function' && typeof S !== 'undefined') { const _rtTV = respawnTemple; respawnTemple = function (p) { const r = _rtTV.apply(this, arguments); try { if (tvOn(p) && S.players[p.id]) { const [x, y] = tvBen(); tvTp(p, x, y); tell(p, 'Você acorda na casa da Ti Benta, na Ponta das Gaivotas. "Descansa, que o mar não foge."'); } } catch (e) { } return r; }; }
if (typeof affTick === 'function' && typeof S !== 'undefined') Nae.gancho('affTick', 'travessia.passos', function (next, now) { next(now); if (now - (S.tvT || 0) < 1000) return; S.tvT = now;
  for (const p of Object.values(S.players)) { try { if (tvOn(p)) { tvCheck(p); if (tvOn(p)) tvSend(p); } } catch (e) { console.warn('travessia', e); } } }, 9320);
if (typeof hostOnClient === 'function' && typeof S !== 'undefined') { const _hoTV = hostOnClient; hostOnClient = function (from, m) {
  if (m && m.t === 'sheathe' && S.players[from] && S.players[from].voc === 0 && S.players[from].inv.tv_adaga && !S.players[from].duel) { const p = S.players[from]; p.wpn = 'dagger'; p.autoShea = false; sheatheToggle(p); return; }   /* plebeu com a adaga do capitão: G saca e guarda */
  if (m && m.t === 'trilha' && m.a === 'pular') { const p = S.players[from]; if (p && tvOn(p)) { tvFim(p, 1); tvTp(p, 596.5, 436.5); tell(p, 'Travessia dispensada: você está no Bairro do Porto. O portão leste da cidade fica subindo a rua.'); p._tvK = null; Net.toOne(p.id, { t: 'trav', v: tvView(p) }); return; } }
  const r = _hoTV.apply(this, arguments);
  if (m && m.t === 'hello' && typeof MAP_W !== 'undefined' && MAP_W >= 768) { const p = S.players[from]; if (p) { p.feats = p.feats || {}; const f0 = m.feats && typeof m.feats === 'object' ? m.feats : {}, t0 = f0.trav;
    if (t0 && typeof t0 === 'object' && isFinite(t0.s)) { p.feats.trav = { s: clamp(t0.s | 0, 1, 8), off: t0.off ? 1 : 0, st: Date.now(), t: Array.isArray(t0.t) ? t0.t.slice(0, 8).map(x => +x || 0) : [], benta: t0.benta ? 1 : 0, ate: t0.ate ? 1 : 0, rede: clamp(t0.rede | 0, 0, 3) };
      if (tvOn(p)) { if (!f0.tr) delete p.feats.tr; if (!isFinite(m.px)) { const [x, y] = tvBen(); tvTp(p, x, y); } } }
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 1) tvStart(p);   /* herói novo: chega pelo mar */
    else if (!f0.tr && p.voc === 0 && !(p.lvl > 1) && m.trav === 0) { p.feats.trav = { s: 8, off: 1, t: [] }; if (!isFinite(m.px)) tvTp(p, 596.5, 436.5); }   /* quem já tem herói pode começar no porto */
    setTimeout(() => { const q = S.players[from]; if (q && q.feats && q.feats.trav) { q._tvK = null; Net.toOne(q.id, { t: 'trav', v: tvView(q) }); } }, 1600); } }
  return r; }; }
if (typeof LOOT !== 'undefined') LOOT.tv_adaga = { name: 'Adaga de Pescador', price: 30, icon: '🔪', color: '#b8bcc4', desc: 'Presente do capitão Oren. Com ela na mão (G saca e guarda), o plebeu bate bem mais forte que com os punhos. Quem entra numa guilda troca pela arma da vocação.' };
/* moradores da Travessia */
if (typeof NPCS !== 'undefined' && typeof MAP_W !== 'undefined' && MAP_W >= 768) for (const d of TV_NPCS) { if (NPCS.some(q => q.id === d.id)) continue; const def = { id: d.id, name: d.name, kind: d.kind, x: d.at[0], y: d.at[1] }; NPCS.push(def);
  if (typeof G !== 'undefined' && G.npcs && typeof mkEnt === 'function' && !G.npcs[d.id]) G.npcs[d.id] = mkEnt({ ...def, isNpc: true, visible: true, dir: 0 }); }

// ---------------- CLIENTE ----------------
if (typeof G !== 'undefined' && typeof document !== 'undefined') {
  G.trav = null;
  if (typeof helloMsg === 'function') { const _hmTV = helloMsg; helloMsg = function () { const m = _hmTV.apply(this, arguments); try { if (m && !m.feats) m.trav = G.travPular ? 0 : 1; } catch (e) { } return m; }; }   /* herói novo (nada salvo): pela Travessia, ou pelo porto se pediu */
  if (typeof clientOnServer === 'function') { const _coTV = clientOnServer; clientOnServer = function (m) {
    if (m && m.t === 'trav') { G.trav = m.v; if (G.me) { G.me.feats = G.me.feats || {}; const o = G.me.feats.trav || (G.me.feats.trav = {}); o.s = m.v.s; o.off = m.v.off; if (m.v.sub && m.v.s === 2) { o.benta = m.v.sub[0]; o.ate = m.v.sub[1]; o.rede = m.v.sub[2]; } }
      if (m.v.s <= 7 && !m.v.off) G.trilha = { s: 1, off: 0, alvo: m.v.alvo, trav: 1 }; else if (G.trilha && G.trilha.trav) G.trilha = null;
      if (typeof trRender === 'function') trRender(); return; }
    return _coTV.apply(this, arguments); }; }
  if (typeof trRender === 'function') { const _trTV = trRender; globalThis.trRender = function () { const T = G.trav; if (!T || T.off || T.s > 7) return _trTV.apply(this, arguments);
    let d = document.getElementById('trilha'); if (!d) { _trTV.apply(this, arguments); d = document.getElementById('trilha'); } if (!d) return; d.classList.remove('hidden');
    if (G.trMin) { d.innerHTML = '<button class="tr-mini" data-tr="min">⚓ A Travessia · ' + T.s + ' de 7</button>'; return; }
    const P = TRAV.passos; let h = '<div class="tr-head"><b>⚓ A Travessia</b><span>' + T.s + ' de 7</span><button data-tr="min" title="Recolher">–</button></div><ol>';
    for (let i = 1; i <= 7; i++) { const st = i < T.s ? 'ok' : i === T.s ? 'cur' : ''; h += '<li class="' + st + '">' + (i < T.s ? '✔ ' : i === T.s ? '▶ ' : '· ') + P[i].n;
      if (i === T.s) { h += '<div class="tr-d">' + P[i].d + '</div>'; if (T.sub && i === 2) h += '<div class="tr-sub">' + ['Ti Benta', 'Comer', 'Rede ' + T.sub[2] + '/3'].map((n, k) => (k < 2 ? T.sub[k] : T.sub[2] >= 3) ? '✔ ' + n : '○ ' + n).join(' · ') + '</div>';
        if (T.sub && i === 4) h += '<div class="tr-sub">Lobos: ' + T.sub[0] + ' de ' + T.sub[1] + '</div>'; if (TRAV.premio[i]) h += '<div class="tr-pr">Recompensa: ' + TRAV.premio[i] + ' de ouro</div>'; }
      h += '</li>'; }
    d.innerHTML = h + '</ol><button class="tr-skip" data-tr="pular">Pular a Travessia</button>'; }; }
  if (typeof NPC_LOOKS !== 'undefined' && typeof heroLook === 'function' && typeof tone === 'function') {
    const look = (cls, sk, c1, c2, o) => () => Object.assign(heroLook(cls, sk, c1), { body: tone(c1), body2: tone(c2), accent: tone(c2), trim: tone(o.trim || c2), weapon: null, shield: null, cape: false, quiver: false, extra: null }, o.x || {});
    Object.assign(NPC_LOOKS, {
      tv_oren: look('archer', 'scout', '#2a2a3a', '#a8402a', { x: { armor: 'vest', hair: tone('#1a1414'), beard: tone('#2a1a14'), skin: tone('#b88a68'), head: 'cap', headTone: tone('#a8402a') } }),
      tv_benta: look('mage', 'adept~f', '#3a3a3a', '#e8dcc0', { x: { armor: 'robe', hairStyle: 'bun', hair: tone('#c8c8c8'), skin: tone('#c89870'), head: 'hood', headTone: tone('#2a2a2a') } }),
      tv_ze: look('archer', 'scout', '#e8dcc0', '#3a5a7a', { x: { armor: 'vest', hair: tone('#3a2416'), skin: tone('#a87a58'), head: 'none' } }),
      tv_simao: look('mage', 'adept', '#1e2a4a', '#e8dcc0', { x: { armor: 'robe', hair: tone('#e8e8e8'), beard: tone('#f0f0f0'), skin: tone('#d8a880'), head: 'cap', headTone: tone('#1e2a4a') } }),
      tv_tessa: look('mage', 'adept~f', '#5a4a2a', '#e8dcc0', { x: { armor: 'robe', hairStyle: 'braid', hair: tone('#6a4a2a'), skin: tone('#e0b896'), head: 'hood', headTone: tone('#3a3020') } }),
      tv_guarda: look('knight', 'iron', '#8a2a24', '#c8a050', { x: { armor: 'chain', hair: tone('#3a2416'), skin: tone('#d8a880'), head: 'helm' } }) });
    if (typeof NPC_CLS !== 'undefined') Object.assign(NPC_CLS, { tv_oren: 'archer', tv_benta: 'mage', tv_ze: 'archer', tv_simao: 'mage', tv_tessa: 'mage', tv_guarda: 'knight' });
    if (typeof FEM_KINDS !== 'undefined') for (const k of ['tv_benta', 'tv_tessa']) FEM_KINDS.add(k); }
  if (typeof NPC_DIALOG !== 'undefined') { const talk = ['Conversar', { a: 'tvtalk' }];
    Object.assign(NPC_DIALOG, {
      tv_oren: { greet: 'Ei, passageiro! Venha cá, preciso dar uma notícia a todos.', opts: [talk] },
      tv_benta: { greet: 'Bem-vindo à Ponta das Gaivotas, filho.', opts: [talk] },
      tv_ze: { greet: 'Opa! Cuidado com o anzol.', opts: [['🎣 Puxar a rede', { a: 'tvrede' }], talk] },
      tv_simao: { greet: 'Hum? Visita no farol? Faz tempo.', opts: [talk] },
      tv_tessa: { greet: 'Ah, um viajante! Será que você pode me ajudar?', opts: [talk] },
      tv_guarda: { greet: 'Ponte da Guarda, a serviço da Coroa.', opts: [talk] } }); }
}
