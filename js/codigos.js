// ============================================================
//  CÓDIGOS DO CHAT (12/12, pedido do dono; ficam até ele mandar retirar): digitar no chat dá recursos na hora.
//    1515OURO <valor>        ouro na bolsa            1515TORA <quantidade>      toras
//    1515MINERIO <quantidade> minério                 1515VIDA                   vida cheia, feridas e membros de volta
//    1515TEMPLO              vai para a frente do templo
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
/* devolve true se o texto era um código */
function codChat(p, texto) {
  const m = COD_RE.exec(String(texto || '').trim()); if (!m) return false; const c = m[1].toUpperCase().replace('É', 'E');
  if (c === 'VIDA') { codVida(p); return true; } if (c === 'TEMPLO') { codTemplo(p); return true; }
  const n = /^[\d.]+$/.test(m[2] || '') ? +m[2].replace(/\./g, '') : 0, nome = c === 'OURO' ? '1515OURO' : /^TORA/.test(c) ? '1515TORA' : '1515MINERIO';
  if (!(n > 0)) { tell(p, 'Diga quanto, por exemplo: ' + nome + ' ' + (c === 'OURO' ? 500 : 20)); return true; }
  if (c === 'OURO') { const a = p.gold || 0, b = Math.max(a, Math.min(COD_MAX.gold, a + n)); p.gold = b; info(p, '+' + (b - a).toLocaleString('pt-BR') + ' de ouro.'); }
  else { const k = /^TORA/.test(c) ? 'log' : 'ore', a = p.inv[k] || 0, b = Math.max(a, Math.min(COD_MAX[k], a + n)); p.inv[k] = b; info(p, '+' + (b - a).toLocaleString('pt-BR') + (k === 'log' ? ' de tora.' : ' de minério.')); }
  sendStat(p); return true; }
if (typeof Nae !== 'undefined' && typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'codigos.chat', function (next, from, m) {
  if (m && m.t === 'chat') { const p = S.players && S.players[from]; if (p && codChat(p, m.text)) return; } return next(from, m); }, 42000);
