/* Retrato da coleta x turno (fase de melhorias): um lenhador, um minerador e um herbalista de nível 0 trabalham
   MIN minutos reais seguidos fora da cidade: andam até o recurso mais perto (2,5 casas/s) e coletam sempre que o servidor
   deixa. Conta o ouro do que juntaram (preço do mercador), o desgaste da ferramenta e compara com o turno de trabalho
   (32 de ouro a cada 75 s no nível 0). Só mede. Determinístico (tools/carregar-jogo.js).
   Uso: MIN=10 node tools/retrato-coleta.js */
const { carregarJogo } = require('./carregar-jogo');
const J = carregarJogo();
if (J.loadErr.length) console.log('falhas ao carregar: ' + J.loadErr.join(' | '));
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn() { }, error() { }, info() { }, debug() { } };
J.ctx.__MIN = +(process.env.MIN || 10);
J.run(`(function () {
  const out = [];
  Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { }
  initNpcs(); estateLoad();
  const passo = () => { setT(getT() + 100); for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= getT()) { const t = timers.splice(i, 1)[0]; try { t.f(); } catch (e) { } } try { hostTick(); } catch (e) { } };
  for (let k = 0; k < 30; k++) passo();
  const turnoH = 32 * 3600 / 75;
  out.push('turno de trabalho, nível 0: ' + Math.round(turnoH) + ' de ouro por hora real (32 a cada 75 s)');
  out.push('ofício      | coletas  itens  ouro bruto/h  desgaste/h  líquido/h  x turno  | fôlego mínimo');
  const OF = [['lenhador', 'axe', o => o === O.TREE || o === O.PINE || o === O.BIRCH || o === O.WILLOW], ['minerador', 'pickaxe', o => o === O.ROCK], ['herbalista', 'sickle', o => o === O.TALLGRASS || o === O.WHEAT]];
  let n = 0;
  for (const [prof, tool, ok] of OF) {
    const id = 'C' + (++n); hostOnClient(id, { t: 'hello', name: prof, cls: 'knight', lvl: 1, skin: '', ver: VERSION }); const p = S.players[id];
    p.inv = { [tool]: 1 }; p.gold = 0; p.prof = {}; p.sheathed = true; p.cst = cstMaxOf(p); p.food = 100; p.water = 100;
    /* começa perto de um recurso do tipo, fora da cidade */
    let best = null, bd = 1e9; for (let i = 0; i < WORLD.obj.length; i++) { if (!ok(WORLD.obj[i])) continue; const x = i % MAP_W, y = Math.floor(i / MAP_W), d = Math.hypot(x - CENTER - 60, y - CENTER); if (d < bd) { bd = d; best = [x, y]; } }
    if (!best) { out.push(prof + ': nenhum recurso'); continue; } p.x = best[0] + 0.5; p.y = best[1] + 1.5;
    let coletas = 0, ferr = 0, cmin = p.cst; const inv0 = JSON.stringify(p.inv);
    for (let k = 0; k < __MIN * 600; k++) {
      if (!p.inv[tool]) { ferr++; p.inv[tool] = 1; }   /* quebrou: compra outra (conta como desgaste) */
      let alvo = null, ad = 1e9; const R = 40; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const x = Math.floor(p.x) + dx, y = Math.floor(p.y) + dy; if (!inBounds(x, y)) continue; const i = y * MAP_W + x; if (!ok(WORLD.obj[i])) continue; const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y); if (d < ad) { ad = d; alvo = [x, y, i]; } }
      if (alvo) { if (ad > 0.9) { p.x += (alvo[0] + 0.5 - p.x) / ad * 0.25; p.y += (alvo[1] + 0.5 - p.y) / ad * 0.25; }
        else { const it0 = Object.values(p.inv).reduce((a, b) => a + b, 0); try { gather(p, { i: alvo[2] }); } catch (e) { } if (Object.values(p.inv).reduce((a, b) => a + b, 0) > it0) coletas++; } }
      passo(); cmin = Math.min(cmin, p.cst ?? cmin); p.food = 100; p.water = 100; }
    let ouro = 0, itens = 0; for (const k in p.inv) { if (k === tool) continue; itens += p.inv[k]; ouro += (LOOT[k] ? LOOT[k].price : 0) * p.inv[k]; }
    const h = __MIN / 60, bruto = ouro / h, desg = ferr * (LOOT[tool] ? LOOT[tool].price : 25) / h, liq = bruto - desg;
    out.push(prof.padEnd(11) + ' | ' + String(coletas).padStart(7) + String(itens).padStart(7) + String(Math.round(bruto)).padStart(14) + String(Math.round(desg)).padStart(12) + String(Math.round(liq)).padStart(11) + ('  ' + (liq / turnoH).toFixed(2) + 'x').padStart(9) + '  | ' + Math.round(100 * cmin / cstMaxOf(p)) + '%');
    try { hostOnLeave(id, true); } catch (e) { } }
  console.log(out.join(String.fromCharCode(10)));
})();`);
