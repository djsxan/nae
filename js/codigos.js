// ============================================================
//  CÓDIGOS DO CHAT (12/12, pedido do dono; ficam até ele mandar retirar): digitar no chat dá recursos na hora.
//    1515OURO <valor>        ouro na bolsa            1515TORA <quantidade>      toras
//    1515MINERIO <quantidade> minério                 1515VIDA                   vida cheia, feridas e membros de volta
//    1515TEMPLO              vai para a frente do templo
//    1515<nome do item> <quantidade>   qualquer item do jogo (v1.336), com ou sem acento: 1515 machado de guerra 1, 1515vinho da herdade 10
//  O texto não aparece no chat de ninguém. Quem executa é o anfitrião. Para retirar: apagar este arquivo, a linha dele no
//  index.html e o teste tools/testes/codtest.js. O código do Tecelão (1515NAE) fica em server.js e não depende daqui.
// ============================================================
const COD_RE = /^1515\s*(OURO|TORAS?|MIN[EÉ]RIOS?|VIDA|TEMPLO)(?:\s+(\S+))?\s*$/i;
const COD_MAX = { gold: 1e7, log: 9999, ore: 9999 };   /* 10 milhões de ouro é o teto que o jogo já usa ao entrar */
function codVida(p) {
  if (p.downed) revivePlayer(p, 1);
  p.lost = 0; p.pro = 0; p.decap = false; if (p.body) for (const k of BODY_PARTS) { p.body[k] = 100; if (p.bleed) p.bleed[k] = 0; }
  p.infect = 0; p.infT = 0; if (p.arrows && p.arrows.length) { p.arrows = []; near(p.x, p.y, { t: 'unstick', k: 'p', id: p.id, all: 1 }); }
  p.maxHp = maxHpOf(p); p.hp = p.maxHp; aoe('heal', p.x, p.y, { id: p.id }); sendStat(p); info(p, 'Vida cheia, feridas fechadas e membros de volta.'); }
function codTemplo(p) {
  if (p.downed) { tell(p, 'Você está caído. Use 1515VIDA antes.'); return; }
  if (p.carriedBy && S.players[p.carriedBy]) { const c = S.players[p.carriedBy]; c.carrying = null; near(c.x, c.y, { t: 'carry', by: c.id, id: null }); } p.carriedBy = null; p.bound = null; p.dragBy = null;
  if (p.aff && typeof affEnd === 'function') affEnd(p); if (p.bath) bathEnd(p);
  if (p.jang && typeof rioDesce === 'function') rioDesce(p, 1); if (p.carona && typeof cvCaronaDesce === 'function') cvCaronaDesce(p); if (p.cav && typeof cvDesmonta === 'function') cvDesmonta(p);
  if (p.kjail && typeof kjailFree === 'function') kjailFree(p, 'Você saiu da masmorra.'); if (p.jailUntil > now_()) releasePlayer(p, 'Você saiu da cela.');
  p.sit = null; p.sleep = null; p.atk = null; p.nado = 0; p.lastMv = now_(); const s = townSpot(); Object.assign(p, { x: s.x, y: s.y, z: 0, fl: 0, fb: -1 });
  Net.toOne(p.id, { t: 'tp', x: p.x, y: p.y, z: 0, fl: 0, fb: -1 }); sendStat(p); info(p, 'Você está na frente do templo.'); }
/* v1.336: qualquer item pelo nome */
const codNorma = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const codSing = s => s.split(' ').map(w => w.length > 3 ? w.replace(/s$/, '') : w).join(' ');
const COD_POTE = { hp: 'Poção de Vida', mp: 'Poção de Mana', band: 'Bandagem' };
function codLista() { const L = Object.keys(COD_POTE).map(k => ({ k, pot: 1, n: COD_POTE[k] })); for (const k in LOOT) L.push({ k, n: LOOT[k].name }); for (const o of L) { o.a = codNorma(o.n); o.s = codSing(o.a); o.c = codNorma(o.k); } return L; }
/* devolve os itens que servem: um só quando o nome bate inteiro */
function codAcha(txt) { const L = codLista(), q = codNorma(txt), s = codSing(q); if (!q) return []; { const c = String(txt).trim().toLowerCase(), r = L.find(o => o.n.toLowerCase() === c); if (r) return [r]; const I = L.filter(o => o.a === q); if (new Set(I.map(o => o.n)).size > 1) return I; }   /* Maça e Maçã: sem o acento, pergunta qual */ for (const f of [o => o.a === q, o => o.c === q, o => o.s === s]) { const r = L.find(f); if (r) return [r]; } for (const f of [o => o.s.startsWith(s + ' '), o => o.s.startsWith(s), o => (' ' + o.s).includes(' ' + s), o => s.split(' ').every(w => o.s.includes(w))]) { const r = L.filter(f); if (r.length) return r; } return []; }
function codItem(p, resto) { const m = /^(.*?)(?:\s+x?\s*(-?[\d.]+))?\s*$/.exec(String(resto || '').trim()), nome = m ? m[1] : '', q = m && m[2] != null ? Math.floor(+m[2].replace(/\./g, '')) : 1; if (!codNorma(nome)) { tell(p, 'Escreva o nome do item e a quantidade. Por exemplo: 1515 corda 2'); return; }
  if (!(q > 0)) { tell(p, 'Diga quanto, por exemplo: 1515 ' + nome + ' 5'); return; } const A = codAcha(nome); if (!A.length) { tell(p, 'Não há item chamado "' + nome + '". Use o nome que aparece no inventário.'); return; }
  if (A.length > 1) { tell(p, 'Qual deles? ' + A.slice(0, 8).map(o => o.n).join(' · ') + (A.length > 8 ? ' · e mais ' + (A.length - 8) : '')); return; }
  const o = A[0], B = o.pot ? (p.pots = p.pots || {}) : p.inv, a = B[o.k] || 0, b = Math.max(a, Math.min(9999, a + q)); B[o.k] = b; if (!o.pot && typeof WANDS !== 'undefined' && WANDS[o.k] && !a && typeof wandOf === 'function' && wandOf(p) === o.k) p.wandInfo = wandRoll(o.k);
  info(p, '+' + (b - a).toLocaleString('pt-BR') + ' × ' + o.n + '.'); sendStat(p); if (typeof ivManda === 'function') ivManda(p); }
/* devolve true se o texto era um código */
function codChat(p, texto) {
  const t = String(texto || '').trim(), m = COD_RE.exec(t); if (!m) { if (!/^1515/.test(t) || /^1515\s*NAE$/i.test(t)) return false; codItem(p, t.slice(4)); return true; } const c = m[1].toUpperCase().replace('É', 'E');
  if (c === 'VIDA') { codVida(p); return true; } if (c === 'TEMPLO') { codTemplo(p); return true; }
  const n = /^[\d.]+$/.test(m[2] || '') ? +m[2].replace(/\./g, '') : 0, nome = c === 'OURO' ? '1515OURO' : /^TORA/.test(c) ? '1515TORA' : '1515MINERIO';
  if (!(n > 0)) { tell(p, 'Diga quanto, por exemplo: ' + nome + ' ' + (c === 'OURO' ? 500 : 20)); return true; }
  if (c === 'OURO') { const a = p.gold || 0, b = Math.max(a, Math.min(COD_MAX.gold, a + n)); p.gold = b; info(p, '+' + (b - a).toLocaleString('pt-BR') + ' de ouro.'); }
  else { const k = /^TORA/.test(c) ? 'log' : 'ore', a = p.inv[k] || 0, b = Math.max(a, Math.min(COD_MAX[k], a + n)); p.inv[k] = b; info(p, '+' + (b - a).toLocaleString('pt-BR') + (k === 'log' ? ' de tora.' : ' de minério.')); }
  sendStat(p); return true; }
if (typeof Nae !== 'undefined' && typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'codigos.chat', function (next, from, m) {
  if (m && m.t === 'chat') { const p = S.players && S.players[from]; if (p && codChat(p, m.text)) return; } return next(from, m); }, 42000);
