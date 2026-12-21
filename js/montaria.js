// ============================================================
//  MONTARIAS, ETAPA 8 — ENTREGA 1: BASE A CAVALO (v1.397.0, 21/12)
//  · Investida: no galope ou na disparada, o golpe de uma lança de uma mão causa +30% de dano e gasta do cavalo o
//    fôlego de 2 s da andadura (o dobro do que ele gasta num segundo). Depois, a investida só volta em 6 s. Vale para
//    todos, com qualquer lança de uma mão; não soma com a justa (na Liça a lança é outra).
//  · Bardas em 4 degraus e sela sem estribo: js/racas.js (regras) e js/cavalo3d.js (desenho).
//  · Arqueiro montado: puxa a corda e vira na sela para o lado do tiro; escudos grandes vão pendurados do lado do
//    cavalo (js/cavalo.js, cavRiderPose e cavSpriteMontado).
// ============================================================
const IVC = { dano: 1.3, cd: 6000, fol: 2, minN: 3 };
/* lança de uma mão: a lança comum e as lanças dos povos (base 'spear'), sem as de duas mãos */
function ivcLanca(k) { const W = typeof WEAPONS !== 'undefined' && WEAPONS[k]; return !!W && !W.two && (k === 'spear' || W.base === 'spear' || W.model === 'spear'); }

/* ================= SERVIDOR ================= */
function ivcPode(p) { if (!p || !p.cav || p.ju || !p.atk || typeof S === 'undefined' || !S.cvR) return false; const r = S.cvR[p.cav]; return !!(r && (r.n | 0) >= IVC.minN) && ivcLanca(wpnKey(p)); }
/* devolve o multiplicador da investida para este golpe (o mesmo golpe vale para todos os alvos que pegar) */
function ivcGolpe(p) { if (p._invAtk && p._invAtk === p.atk) return IVC.dano; if (!ivcPode(p)) return 1; const now = now_(); if (now < (p._invT || 0)) return 1;
  p._invT = now + IVC.cd; p._invAtk = p.atk; const r = S.cvR[p.cav], L = typeof cvRec === 'function' ? cvRec() : null, h = L && L.h[p.cav];
  if (h && typeof CAVJ !== 'undefined') { const d = Math.abs(CAVJ.fol.d[r.n | 0] || 0); h.fol = Math.max(0, (h.fol || 0) - d * IVC.fol); }
  try { Net.toOne(p.id, { t: 'ivc', ate: IVC.cd }); } catch (e) { } return IVC.dano; }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined' && typeof roll === 'function')
  Nae.gancho('roll', 'montaria.investida', function (next, p, mult, ...r) { try { if (p && p.atk && p.cav) mult *= ivcGolpe(p); } catch (e) { } return next(p, mult, ...r); }, 44112);

/* ================= CLIENTE ================= */
/* a investida treme a tela de leve e marca a barra; nada escrito em cima do herói */
if (typeof Nae !== 'undefined' && typeof G !== 'undefined' && typeof progEvent === 'function')
  Nae.gancho('progEvent', 'montaria.inv', function (next, m, now) { if (m && m.t === 'ivc') { G.invAte = performance.now() + (m.ate || IVC.cd); G.shake = Math.max(G.shake || 0, 4); return true; } return next(m, now); }, 44113);

/* Enciclopédia (historia.js carrega antes deste arquivo) */
if (typeof histPoe === 'function') {
  histPoe('sela_n', { epoca: 'Antiguidade', regiao: 'Grécia, Roma, Gália e Bretânia', frase: 'Gregos, romanos e celtas montavam sem estribo; ele chegou à Europa por volta do século VIII.' });
}
