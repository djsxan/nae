/* Retrato dos negócios de jogador (fase de melhorias): cada loja/oficina/pousada é comprada por um jogador de teste
   (fluxo normal de compra), com a reposição automática ligada e o dono online, e o servidor roda DIAS dias.
   Mede, por negócio: preço pago, receita e custo médios por dia (sem o 1º dia) e em quantos dias se paga.
   Só mede. Determinístico (tools/carregar-jogo.js).
   Uso: DIAS=8 node tools/retrato-negocios.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__DIAS = +(process.env.DIAS || 8);
J.run(`(function () {
  const out = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); const E = estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 30; k++) passo();
  const alvo = PROPS.filter(P => P.kind !== 'house' && P.kind !== 'bank' && P.buy > 0);
  const donos = []; let n = 0;
  for (const P of alvo) { const id = 'N' + (++n); hostOnClient(id, { t: 'hello', name: 'Dono' + n, cls: 'knight', lvl: 20, skin: '', ver: VERSION }); const p = S.players[id]; if (!p) continue; p.gold = 1e6; p.x = CENTER; p.y = CENTER + 20;
    const g0 = p.gold; try { hostOnClient(id, { t: 'estate', a: 'buy', pid: P.id }); } catch (e) { out.push('compra erro ' + P.name + ': ' + e.message); }
    const r = E.r[P.id]; if (!r || r.owner !== estOwner(p)) { out.push('não comprou: ' + P.name); continue; }
    try { if (r.biz && !r.biz.rsOn) hostOnClient(id, { t: 'biz', a: 'rson', pid: P.id }); } catch (e) { }
    if (r.biz) { r.biz.cofre = (r.biz.cofre || 0) + 400; p.gold -= 400; }   /* capital inicial (como um depósito no banco) */
    { const BK = bankLoad(); BK.acc[estOwner(p)] = Object.assign(BK.acc[estOwner(p)] || {}, { g: 20000 }); }   /* o dono tem dinheiro no banco (a reposição automática paga por ele) */
    try { const CP = staffCaps(P) || { x: 1 }; for (const ro of Object.keys(CP)) { hostOnClient(id, { t: 'biz', a: 'cands', pid: P.id }); hostOnClient(id, { t: 'biz', a: 'hire', pid: P.id, i: 0, ro }); } } catch (e) { out.push('contratar erro ' + P.name + ': ' + e.message); }
    donos.push({ P, p, r, preco: g0 - p.gold - 400, h0: (r.biz && r.biz.hist || []).length, equipe: (r.biz && r.biz.staff || []).length }); }
  const d0 = estDay(), estoque = B => Object.entries(Object.assign({}, B.stock || {}, B.store || {})).reduce((t, [g, q]) => t + (GOODS[g] ? GOODS[g].p * Math.max(0, q) : 0), 0) + (B.orders || []).reduce((t, o) => t + (GOODS[o.g] ? Math.ceil(GOODS[o.g].p * o.q) : 0), 0),   /* + encomendas já pagas a caminho */ caixa = D => (bankLoad().acc[estOwner(D.p)] || {}).g + ((D.r.biz || {})._vc ? 0 : ((D.r.biz || {}).cofre || 0)) + estoque(D.r.biz || {});   /* banco + cofre (o do negócio de jogador é espelho do banco: não soma duas vezes) + valor do estoque */
  for (let d = 0; d < __DIAS; d++) { if (d === 1) for (const D of donos) D.c1 = caixa(D); for (let k = 0; k < ESTATE_DAY_MS / 100; k++) { passo(); if (k % 600 === 0) for (const D of donos) { D.p.lastMv = getT(); D.r.seen = Date.now(); } } }
  out.push('== negócios de jogador: ' + __DIAS + ' dias com o dono online e reposição automática ligada (média por dia, sem o 1º dia)');
  out.push('negócio [funcionários]'.padEnd(30) + 'preço   receita/dia  custo/dia  lucro/dia  dias para se pagar');
  const L = [];
  for (const D of donos) { const B = D.r.biz || {}, H = (B.hist || []).slice(D.h0 + 1); const dd = Math.max(1, H.length), rev = H.reduce((a, h) => a + (h.rev || 0), 0) / dd, cost = H.reduce((a, h) => a + (h.cost || 0), 0) / dd, lucro = (caixa(D) - (D.c1 ?? caixa(D))) / Math.max(1, __DIAS - 1);   /* lucro de verdade: o que entrou no banco e no cofre do dono (inclui aluguéis dos apartamentos do dojô; estoque comprado conta como custo) */
    L.push({ eq: D.equipe, nome: D.P.name, tipo: D.P.kind + (D.P.wk ? '/' + D.P.wk : '') + (D.P.shopType ? '/' + D.P.shopType : ''), preco: D.preco, rev, cost, lucro, dias: lucro > 0 ? D.preco / lucro : Infinity }); }
  L.sort((a, b) => a.dias - b.dias);
  for (const x of L) out.push((x.nome.slice(0, 24) + ' [' + x.eq + ']').padEnd(30) + String(Math.round(x.preco)).padStart(5) + String(Math.round(x.rev)).padStart(12) + String(Math.round(x.cost)).padStart(11) + String(Math.round(x.lucro)).padStart(11) + '   ' + (isFinite(x.dias) ? x.dias.toFixed(1) : 'nunca (prejuízo)'));
  const fin = L.filter(x => isFinite(x.dias)).map(x => x.dias).sort((a, b) => a - b);
  out.push('mediana: ' + (fin.length ? fin[fin.length >> 1].toFixed(1) : '-') + ' dias · se pagam em até 10 dias: ' + L.filter(x => x.dias <= 10).length + '/' + L.length + ' · nunca se pagam: ' + L.filter(x => !isFinite(x.dias)).length);
  console.log(out.join(String.fromCharCode(10)));
})();`);
