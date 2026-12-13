/* As cenas das fotos do guia (o cabeçalho e as ajudas estão em fotos-guia.js). Cada cena grava a foto e as marcações. */
const fs = require('fs'), { abrir, ir, cen, ent, foto, quer, W, M, MARCAS, VW, VH } = require('./fotos-guia.js');
const pct = r => r ? [Math.round(r[0] * 10) / 10, Math.round(r[1] * 10) / 10] : null;
/* um lugar fora da cidade, livre, a leste (campos) */
const FORA = p => p.evaluate(() => { for (let r = 6; r < 70; r++) for (let a = 0; a < 16; a++) { const x = Math.round(CENTER + 95 + Math.cos(a / 16 * 6.283) * r), y = Math.round(CENTER + Math.sin(a / 16 * 6.283) * r); if (REACH[y * MAP_W + x] && !inSafe(x, y) && monStand(x, y, null) && monStand(x + 2, y + 1, null) && monStand(x + 3, y + 2, null)) { let tree = false; for (let j = -7; j <= 7 && !tree; j++) for (let i = -7; i <= 7; i++) if (WORLD.obj[(y + j) * MAP_W + x + i] === O.TREE) { tree = true; break; } if (!tree) return [x + 0.5, y + 0.5]; } } return null; });
const limpar = p => p.evaluate(() => { for (const id in S.monsters) if (dist(S.monsters[id].x, S.monsters[id].y, G.me.x, G.me.y) < 14) delete S.monsters[id]; });
/* centro de elementos da página em % da tela, avaliado dentro do jogo */
const CEN = `const fimTxt = el => { if (!el) return null; const R = document.createRange(); R.selectNodeContents(el); const r = R.getBoundingClientRect(); if (!r.width) return null; return [Math.round(1000 * (r.right + 16) / innerWidth) / 10, Math.round(1000 * (r.y + r.height / 2) / innerHeight) / 10]; }; const esq = el => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(1000 * (r.x - 4) / innerWidth) / 10, Math.round(1000 * (r.y + r.height / 2) / innerHeight) / 10]; }; const c = el => { if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width) return null; return [Math.round(1000 * (r.x + r.width / 2) / innerWidth) / 10, Math.round(1000 * (r.y + r.height / 2) / innerHeight) / 10]; };`;
const telaDe = (p, js) => p.evaluate(js => { const c = document.getElementById('game'), r = c.getBoundingClientRect(); return eval(js).map(e => { const q = iso(e.x, e.y); return [Math.round(1000 * (r.x + (q.sx + G.view.ox) * SCALE * r.width / c.width) / innerWidth) / 10, Math.round(1000 * (r.y + (q.sy + G.view.oy) * SCALE * r.height / c.height) / innerHeight) / 10]; }); }, js);
(async () => {
  /* ---------- 1. personagem novo (plebeu, com a trilha) ---------- */
  if (['tela', 'medalhoes', 'painel', 'conversa', 'trilha'].some(quer)) {
    const N = await abrir(9971, 'Lia', false), p = N.p;
    const nasc = await p.evaluate(() => [G.me.x, G.me.y]);
    if (quer('tela') || quer('medalhoes')) {
      await ir(p, nasc[0], nasc[1], { dir: 2 }); await W(6000);
      if (quer('tela')) {
        await foto(p, 'tela');
        const seta = await p.evaluate(() => { const T = G.trilha && G.trilha.alvo; if (!T) return null; const q = iso(T[0], T[1]), sx = (q.sx + G.view.ox) * SCALE, sy = (q.sy + G.view.oy) * SCALE, cx = innerWidth / 2, cy = innerHeight / 2, a = Math.atan2(sy - cy, sx - cx), rr = Math.min(innerWidth, innerHeight) / 2 - 30 * SCALE;
          return [Math.round(1000 * (cx + Math.cos(a) * rr) / innerWidth) / 10, Math.round(1000 * (cy + Math.sin(a) * rr) / innerHeight) / 10]; });
        M.tela = { medalhoes: pct(await cen(p, '#surv-medals')), chat: pct(await cen(p, '#chat-log')), atalhos: pct(await cen(p, '#topbtns')), trilha: pct(await cen(p, '#trilha')), seta, voce: pct(await ent(p, 'G.me')) };
      }
      if (quer('medalhoes')) {
        const R = await p.evaluate(() => { const e = document.getElementById('surv-medals').getBoundingClientRect(); return { x: e.x, y: e.y, w: e.width, h: e.height, k: [...document.querySelectorAll('#surv-medals > *')].map(c => { const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, c.id || c.className]; }) }; });
        const clip = { x: Math.max(0, R.x - 10), y: Math.max(0, R.y - 14), width: R.w + 70, height: R.h + 28 }; await foto(p, 'medalhoes', clip);
        M.medalhoes = { itens: R.k.map(([x, y, n]) => [Math.round(1000 * (x - clip.x) / clip.width) / 10, Math.round(1000 * (y - clip.y) / clip.height) / 10, String(n)]) };
      }
    }
    if (quer('painel')) {
      await p.evaluate(() => gmToggle('char')); await W(2500); await foto(p, 'painel');
      M.painel = await p.evaluate("(() => {" + CEN + `const P = document.querySelector('.gm-pane[data-pane="char"]'), all = [...P.querySelectorAll('*')], byTxt = t => all.find(h => h.children.length === 0 && h.textContent.trim().toLowerCase() === t);
        return { abas: c(document.querySelector('.gm-tabs')), barras: c(all.find(e => /150 \\/ 150|\\d+ \\/ \\d+/.test(e.textContent) && e.children.length === 0)), corpo: fimTxt(byTxt('corpo')), sobrev: fimTxt(byTxt('sobrevivência')), mochila: fimTxt(byTxt('inventário')) }; })()`);
      await p.evaluate(() => gmToggle()); await W(800);
    }
    if (quer('conversa')) {
      await p.evaluate(() => { const n = G.npcs.merchant; Object.assign(S.players[G.myId], { x: n.x + 1, y: n.y + 0.6, fl: 0, fb: -1 }); Object.assign(G.me, { x: n.x + 1, y: n.y + 0.6, rx: n.x + 1, ry: n.y + 0.6 }); }); await W(4500);
      await p.evaluate(() => openDialog('merchant')); await W(2500); await foto(p, 'conversa');
      M.conversa = await p.evaluate("(() => {" + CEN + `const O = [...document.querySelectorAll('#dlg-opts > *')], f = re => esq(O.find(o => re.test(o.textContent)));
        return { nome: fimTxt(document.getElementById('dlg-name')), opiniao: fimTxt([...document.querySelectorAll('#dialog *')].find(e => e.children.length === 0 && /Neutro|Amig|Hostil|Conhecid/.test(e.textContent))), ouro: c(document.getElementById('dlg-gold')), negociar: f(/Negociar/), turno: f(/turno/), ajuda: f(/ajuda/) }; })()`);
      await p.evaluate(() => closeDialog());
    }
    if (quer('trilha')) {   /* o quadro de avisos com o marcador da trilha e o painel */
      const nb = await p.evaluate(() => [NOTICE.x, NOTICE.y]); await ir(p, nb[0] - 1, nb[1] + 1.8, { dir: 4, z: 3.6 }); await W(6000); await foto(p, 'trilha');
      M.trilha = { painel: pct(await cen(p, '#trilha')), pular: pct(await cen(p, '#trilha [data-tr="pular"]')), quadro: (await telaDe(p, '[{ x: NOTICE.x + 0.5, y: NOTICE.y + 0.5 }]'))[0], voce: pct(await ent(p, 'G.me')) };
    }
    console.log('erros (novo): ' + (JSON.stringify(N.errs) === '{}' ? 'nenhum' : JSON.stringify(N.errs))); await N.b.close(); N.ed.kill();
  }

  /* ---------- 2. veteranos: cavaleiro, arqueiro e mago de nível 10 ---------- */
  for (const cls of ['knight', 'archer', 'mage']) {
    const nome = { knight: 'Kael', archer: 'Wren', mage: 'Orin' }[cls], arq = { knight: 'voc-cavaleiro', archer: 'voc-atirador', mage: 'voc-mago' }[cls];
    if (!(quer(arq) || (cls === 'knight' && ['combate', 'coleta', 'pousada', 'trono', 'capa'].some(quer)))) continue;
    const V = await abrir(9972, nome, cls), p = V.p;
    await p.evaluate(() => { if (G.me.shea) Net.send({ t: 'sheathe' }); }); await W(1500);
    const fora = await FORA(p);
    if (quer(arq)) {
      await ir(p, fora[0], fora[1], { z: 6.5, dir: 2 }); await limpar(p); await p.mouse.move(VW / 2 + 40, VH - 20); await W(6000);
      const e = await ent(p, 'G.me'), cx = e[0] * VW / 100, cy = e[1] * VH / 100; await foto(p, arq, { x: cx - 200, y: cy - 350, width: 400, height: 400 });
    }
    if (cls === 'knight' && quer('combate')) {
      await ir(p, fora[0], fora[1], { z: 4, dir: 2 }); await limpar(p); await W(3000);
      await p.evaluate(() => { const me = S.players[G.myId], D = MON.goblin; [[1.6, 0.7], [1.9, -0.2], [2.4, 1.3]].forEach(([dx, dy]) => { const id = S.nextMid++; S.monsters[id] = { id, type: 'goblin', zone: zoneAt(me.x | 0, me.y | 0), x: me.x + dx, y: me.y + dy, homeX: me.x + dx, homeY: me.y + dy, hp: D.hp, nextAtk: 9e15, stunUntil: 0, slowUntil: 0, taunt: null, aggro: null, returning: false, face: -1, path: null, pathT: 0, wander: null, waitUntil: 9e15 }; }); });
      await W(3000);
      const g = await telaDe(p, 'Object.values(G.monsters).filter(m => dist(m.rx, m.ry, G.me.x, G.me.y) < 4).map(m => ({ x: m.rx, y: m.ry }))');
      const ax = g.reduce((s, v) => s + v[0], 0) / g.length * VW / 100, ay = g.reduce((s, v) => s + v[1], 0) / g.length * VH / 100 - 20;
      await p.mouse.move(ax, ay); await p.evaluate(() => barTroca(1, 1)); await W(400); await p.keyboard.down('1'); await W(700); await foto(p, 'combate');   /* 13/12: o golpe sai da barra Arma */
      M.combate = { voce: pct(await ent(p, 'G.me')), alvos: g, mira: [Math.round(1000 * ax / VW) / 10, Math.round(1000 * ay / VH) / 10] };
      await p.keyboard.up('1'); await W(1500); await limpar(p);
    }
    if (cls === 'knight' && quer('coleta')) {
      const t = await p.evaluate(f => { let best = null, bd = 1e9; for (let y = (f[1] | 0) - 25; y < (f[1] | 0) + 25; y++) for (let x = (f[0] | 0) - 25; x < (f[0] | 0) + 25; x++) { const i = y * MAP_W + x; if (WORLD.obj[i] === O.TREE && !inSafe(x, y)) for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (REACH[(y + dy) * MAP_W + x + dx]) { const d = Math.hypot(x - f[0], y - f[1]); if (d < bd) { bd = d; best = [x, y, x + dx + 0.5, y + dy + 0.5]; } } } return best; }, fora);
      if (t) { await ir(p, t[2], t[3], { z: 4.5 }); await W(3000); await p.keyboard.press('f'); await W(2400); await foto(p, 'coleta'); } else console.log('coleta: nenhuma árvore perto');
    }
    if (cls === 'knight' && quer('pousada')) {
      const c = await p.evaluate(() => { const b = BUILDINGS.find(b => /Javali/.test(b.name)); for (let r = 0; r < 4; r++) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { const x = Math.floor(b.x + b.w / 2) + dx * r, y = Math.floor(b.y + b.h / 2) + dy * r; if (REACH[y * MAP_W + x]) return [x + 0.5, y + 0.5]; } return [b.x + b.w / 2, b.y + b.h / 2]; });
      await ir(p, c[0], c[1], { z: 3.2 }); await W(6000); await foto(p, 'pousada');
    }
    if (cls === 'knight' && quer('trono')) {
      const c = await p.evaluate(() => { const b = BUILDINGS.find(b => /Castelo/.test(b.name)), f = interiorLayout(b, 0).F.find(f => f.t === 'swordthrone'); const [x, y] = bLocal(b, f.i + 1, f.j + 4); return [x + 0.5, y + 0.5]; });
      await ir(p, c[0], c[1], { z: 2.8, dir: 6 }); await W(6000); await foto(p, 'trono');
    }
    if (cls === 'knight' && quer('capa')) {
      const c = await p.evaluate(() => [NOTICE.x - 4, NOTICE.y - 6]); await ir(p, c[0], c[1], { z: 2.2, h: 9 });
      await p.evaluate(() => { for (const s of ['#hud', '#trilha', '#surv-medals', '#chat', '#topbtns']) { const e = document.querySelector(s); if (e) e.style.visibility = 'hidden'; } }); await W(7000); await foto(p, 'capa');
    }
    console.log('erros (' + cls + '): ' + (JSON.stringify(V.errs) === '{}' ? 'nenhum' : JSON.stringify(V.errs))); await V.b.close(); V.ed.kill();
  }
  fs.writeFileSync(process.env.VER === '1' ? MARCAS.replace('.json', '.ver.json') : MARCAS, JSON.stringify(M, null, 1));
  console.log(JSON.stringify(M));
})();
