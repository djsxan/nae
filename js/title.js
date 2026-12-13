// ============================================================
//  NAE — tela inicial: o porão à noite (vela, chuva, gato)
//  e menu minimalista. Os painéis (jogar, personagens, reinos) reaproveitam o lobby.
// ============================================================
const TITLE = { on: false };
// fundo da tela inicial (11/12): porão de pedra à noite (imagem do dono, 2576×1449) com a animação do protótipo aprovado —
// vela, chuva na janela, tocha, lareira, vapor da caneca, gato respirando, poeira e câmera lenta. Sempre noite.
function titlePhoto() {
  const cv = document.createElement('canvas'); cv.id = 'title3d'; document.body.insertBefore(cv, document.body.firstChild);
  const ctx = cv.getContext('2d'), img = new Image();
  const W = 2576, H = 1449;   /* tamanho da imagem; tudo abaixo está nessas coordenadas */
  const FLAME = { x: 1072, y: 655, sx: 1030, sy: 560, sw: 84, sh: 104 }, WIN = [1808, 0, 378, 322], TORCH = { x: 2148, y: 62 }, FIRE = { x: 2590, y: 960 }, MUG = { x: 1700, y: 812 }, CAT = { x: 1925, y: 995, w: 480, h: 235 };
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leve = () => typeof SET !== 'undefined' && ['min', 'vlow', 'low'].includes(SET.quality);   /* gráfico baixo: sem poeira, vapor e respiração do gato */
  let ready = false, catPatch = null, flamePatch = null, vw = 0, vh = 0, dpr = 1;
  let rain = [], motes = [], steam = []; const sorteia = () => { rain = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: .9 + Math.random() * .8, l: 18 + Math.random() * 26 }));
  motes = Array.from({ length: 60 }, () => ({ x: 500 + Math.random() * 1500, y: 300 + Math.random() * 900, s: 1 + Math.random() * 2.2, p: Math.random() * 6.28 }));
  steam = Array.from({ length: 30 }, (_, i) => ({ a: i / 30, p: Math.random() * 6.28, w: 20 + Math.random() * 18, v: .05 + Math.random() * .025, d: Math.random() * 2 - 1, b: Math.random() * 2 - 1, o: .6 + Math.random() * .6 })); };   /* sorteado só quando a imagem chega (não mexe nos números aleatórios do jogo ao abrir) */
  const fit = () => { dpr = Math.min(1.5, devicePixelRatio || 1); vw = innerWidth; vh = innerHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; if (still && ready) frame(0); };
  const prep = () => { catPatch = document.createElement('canvas'); catPatch.width = CAT.w; catPatch.height = CAT.h; const g = catPatch.getContext('2d');
    g.drawImage(img, CAT.x, CAT.y, CAT.w, CAT.h, 0, 0, CAT.w, CAT.h); g.globalCompositeOperation = 'destination-in';
    const m = g.createRadialGradient(CAT.w / 2, CAT.h * .55, CAT.h * .2, CAT.w / 2, CAT.h * .55, CAT.w * .52); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, CAT.w, CAT.h);
    flamePatch = document.createElement('canvas'); flamePatch.width = FLAME.sw; flamePatch.height = FLAME.sh; const f = flamePatch.getContext('2d');
    f.drawImage(img, FLAME.sx, FLAME.sy, FLAME.sw, FLAME.sh, 0, 0, FLAME.sw, FLAME.sh); f.globalCompositeOperation = 'destination-in'; f.translate(FLAME.sw / 2, FLAME.sh * .52); f.scale(.42, 1);
    const n = f.createRadialGradient(0, 0, FLAME.sh * .2, 0, 0, FLAME.sh * .5); n.addColorStop(0, 'rgba(0,0,0,1)'); n.addColorStop(.6, 'rgba(0,0,0,1)'); n.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = n; f.fillRect(-FLAME.sw * 2, -FLAME.sh, FLAME.sw * 4, FLAME.sh * 2); };
  const glow = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col + a + ')'); g.addColorStop(1, col + '0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const frame = ms => {
    if (!TITLE.on) { cv.remove(); return; } if (!ready) { if (!still) requestAnimationFrame(frame); return; } const t = ms / 1000, lv = leve();
    const fl = still ? 1 : .9 + .05 * Math.sin(t * 7.3) + .035 * Math.sin(t * 13.7 + 1) + .03 * Math.sin(t * 23.1 + 2) - (Math.sin(t * .31) > .988 ? .14 : 0);
    const ff = still ? 1 : .85 + .09 * Math.sin(t * 4.1) + .06 * Math.sin(t * 9.7 + 2);
    /* câmera: cobre a tela, com aproximação e deriva muito lentas */
    const zoom = 1.03 + (still ? 0 : .012 * Math.sin(t * .04)), sc = Math.max(vw / W, vh / H) * zoom;
    const estreita = vw / vh < .85, ox = (estreita ? vw * .5 - 1180 * sc : (vw - W * sc) * .5) + (still ? 0 : Math.sin(t * .05) * 8), oy = (vh - H * sc) * .5 + (still ? 0 : Math.cos(t * .037) * 5);
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(img, 0, 0, W, H);
    if (catPatch && !still && !lv) { const b = 1 + .012 * (.5 + .5 * Math.sin(t * 1.25)); ctx.drawImage(catPatch, CAT.x, CAT.y + CAT.h - CAT.h * b, CAT.w, CAT.h * b); }   /* o gato respira */
    if (flamePatch && !still) { const k = .95 + fl * .09, skew = Math.sin(t * 5.1) * .05 + Math.sin(t * 11.3) * .03; ctx.save(); ctx.translate(FLAME.x, FLAME.y); ctx.transform(1, 0, -skew, k, 0, 0); ctx.drawImage(flamePatch, FLAME.sx - FLAME.x, FLAME.sy - FLAME.y, FLAME.sw, FLAME.sh); ctx.restore(); }
    ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0, (1 - fl) * .55) + ')'; ctx.fillRect(0, 0, W, H);   /* a sala escurece um fio quando a chama cai */
    ctx.save(); ctx.beginPath(); ctx.rect(WIN[0], WIN[1], WIN[2], WIN[3]); ctx.clip(); ctx.strokeStyle = 'rgba(200,215,235,.22)'; ctx.lineWidth = 1.6;   /* chuva na janela */
    for (const d of rain) { if (!still) { d.y += d.v * .022; if (d.y > 1.1) { d.y = -.1; d.x = Math.random(); } } const x = WIN[0] + d.x * WIN[2], y = WIN[1] + d.y * WIN[3]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - d.l * .18, y + d.l); ctx.stroke(); }
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter';
    glow(TORCH.x, TORCH.y, 170, 'rgba(255,150,60,', .16 * ff);
    glow(FIRE.x, FIRE.y, 620, 'rgba(255,110,30,', .13 * ff); glow(FIRE.x, FIRE.y, 260, 'rgba(255,170,80,', .14 * ff);
    glow(FLAME.x, FLAME.y - 40, 760 * fl, 'rgba(255,160,70,', .12 * fl); glow(FLAME.x, FLAME.y - 46, 150, 'rgba(255,205,130,', .3 * fl);
    if (!lv) { for (const s of steam) { const a = still ? s.a : (s.a + t * s.v) % 1, e = a * a * .4 + a * .6, y = MUG.y - e * 300,   /* vapor da caneca */
        x = MUG.x + s.b * 40 * (1 - a * .45) + Math.sin(a * 4.2 + s.p + t * .35) * (6 + a * 56) + Math.sin(a * 9 + s.p * 2 + t * .6) * a * 9 + a * a * 46 * s.d,
        r = s.w * (.5 + a * 2), al = Math.pow(Math.sin(Math.min(1, a * .85 + .13) * Math.PI), 1.3) * .125 * s.o;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(a * 5 + s.p) * .5); ctx.scale(.62, 1.35); glow(0, 0, r, 'rgba(228,226,232,', al); ctx.restore(); }
    for (const m of motes) { if (!still) { m.x += Math.sin(t * .3 + m.p) * .2 + .08; m.y -= .1 * m.s; if (m.y < 250) { m.y = 1250; m.x = 500 + Math.random() * 1500; } }   /* poeira na luz da vela */
      const d = Math.hypot(m.x - FLAME.x, m.y - FLAME.y), a = Math.max(0, 1 - d / 760) * .45 * (.55 + .45 * Math.sin(t * 1.7 + m.p)); if (a > .01) { ctx.fillStyle = 'rgba(255,225,180,' + a + ')'; ctx.beginPath(); ctx.arc(m.x, m.y, m.s, 0, 7); ctx.fill(); } } }
    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);   /* moldura escura e a sombra à esquerda, atrás do menu */
    const vg = ctx.createRadialGradient(vw * .56, vh * .5, Math.min(vw, vh) * .3, vw * .56, vh * .5, Math.max(vw, vh) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.72)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, vw, vh);
    const lf = ctx.createLinearGradient(0, 0, Math.min(vw * .46, 640), 0); lf.addColorStop(0, 'rgba(3,2,1,.86)'); lf.addColorStop(.55, 'rgba(3,2,1,.45)'); lf.addColorStop(1, 'rgba(3,2,1,0)'); if (!estreita) { ctx.fillStyle = lf; ctx.fillRect(0, 0, vw, vh); }
    if (estreita) { const bf = ctx.createLinearGradient(0, vh * .4, 0, vh); bf.addColorStop(0, 'rgba(3,2,1,0)'); bf.addColorStop(.45, 'rgba(3,2,1,.7)'); bf.addColorStop(1, 'rgba(3,2,1,.92)'); ctx.fillStyle = bf; ctx.fillRect(0, 0, vw, vh); }   /* celular em pé: sombra embaixo, onde fica o menu */
    if (!still) requestAnimationFrame(frame);
  };
  img.onload = () => { sorteia(); ready = true; prep(); if (still) frame(0); };
  img.src = 'img/lobby/porao.jpg'; addEventListener('resize', fit); fit();
  TITLE.on = true; ctx.fillStyle = '#050403'; ctx.fillRect(0, 0, cv.width, cv.height); if (!still) requestAnimationFrame(frame);
}
function titleScene() { return titlePhoto(); }   /* a cena 3D antiga (floresta e castelo) foi removida em 11/12 */
function realmScreen() { realmWorlds(); realmScan(); }
function realmWorlds() {
  const box = document.getElementById('nae-rworlds'); if (!box || typeof worldsList !== 'function') return; const L = worldsList(), esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const dt = t => { if (!t) return 'antigo'; const d = new Date(t); return d.toLocaleDateString('pt-BR') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  /* o último mundo jogado fica no topo (e já vem marcado); "Mundo novo" fica separado embaixo */
  box.innerHTML = (L.length ? '<div class="nae-rwh">Mundos guardados</div>' : '')
    + L.map((w, i) => `<label class="nae-rw${i === 0 ? ' last' : ''}"><input type="radio" name="nae-rw" value="${esc(w.id)}"${i === 0 ? ' checked' : ''}><span><b>${esc(w.n)}${i === 0 ? ' <em class="nae-rwtag">último jogado</em>' : ''}</b><small>${w.own ? 'seu mundo' : 'cópia do reino de ' + esc(w.h || '?')} · salvo em ${dt(w.t)}</small></span>${w.id !== 'legacy' ? `<button class="nae-link" data-wexp="${esc(w.id)}" title="Baixar este mundo num arquivo, para guardar ou levar a outro computador">exportar</button><button class="nae-link" data-wdel="${esc(w.id)}" title="Apagar este mundo">apagar</button>` : ''}</label>`).join('')
    ;
  let nw = document.getElementById('nae-rwnewbox'); if (!nw) { nw = document.createElement('div'); nw.id = 'nae-rwnewbox'; box.after(nw); }   /* "Mundo novo" fora da lista rolável, sempre à vista */
  nw.innerHTML = '<div class="nae-rwh">' + (L.length ? 'Ou comece do zero' : 'Mundo') + '</div><label class="nae-rw nae-rwnew"><input type="radio" name="nae-rw" value="new"' + (L.length ? '' : ' checked') + '><span><b>✦ Mundo novo</b><small>Cidade do zero: ninguém tem casa nem negócio, economia nova.</small></span></label><label class="nae-link" style="cursor:pointer;display:inline-block;margin-top:8px" title="Traz um mundo exportado de outro computador">Importar mundo (.json)<input type="file" id="nae-wimp" accept=".json,application/json" style="display:none"></label>';
  { const im = nw.querySelector('#nae-wimp'); if (im) im.onchange = () => { const f = im.files && im.files[0]; if (f) worldImport(f, (ok, why) => { setStatus(ok ? 'Mundo importado: ' + ok + '. Ele já está no topo da lista.' : why === 'old' ? 'Esse mundo é de uma versão antiga do jogo (antes da ' + WORLD_MIN_VER + ') e não vale mais.' : 'Arquivo de mundo inválido.', !ok); realmWorlds(); }); }; }
  box.querySelectorAll('[data-wexp]').forEach(b => b.onclick = e => { e.preventDefault(); worldExport(b.dataset.wexp); });
  box.querySelectorAll('[data-wdel]').forEach(b => b.onclick = e => { e.preventDefault(); if (b.dataset.sure) { worldDelete(b.dataset.wdel); realmWorlds(); } else { b.dataset.sure = 1; b.textContent = 'confirmar?'; } });
}
/* levar um mundo guardado para outro computador: tudo o que o anfitrião salvou daquele mundo vai num arquivo .json */
function worldExport(id) { const pre = worldPre(id), ix = worldsIndex(); if (!pre || !ix[id]) return; hsDump(pre, keys => worldExport2(id, ix, keys)); }   /* etapa A: lê também o IndexedDB */
function worldExport2(id, ix, keys) { try {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ naeWorld: 1, at: Date.now(), ver: VERSION, id, meta: ix[id], keys })], { type: 'application/json' })); a.download = 'nae-mundo-' + String(ix[id].n || 'nae').replace(/[^\wÀ-ÿ-]+/g, '_') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); setStatus('Mundo exportado. Leve o arquivo e use "Importar mundo" no outro computador.'); } catch (e) { setStatus('Não foi possível exportar o mundo.', true); } }
function worldImport(file, done) { const r = new FileReader(); r.onerror = () => done(null); r.onload = () => { try { const d = JSON.parse(r.result); if (!d || d.naeWorld !== 1 || !d.keys || !/^w[a-z0-9]+$/i.test(String(d.id || ''))) throw 0; if (worldOld({ v: d.ver })) { done(null, 'old'); return; } const pre = worldPre(d.id);
  hsImport(pre, d.keys, okI => { if (!okI) { done(null); return; }   /* se já existia aqui, o arquivo vale; vai para o IndexedDB (e o localStorage enquanto couber) */
    const ix = worldsIndex(), m = d.meta || {}; ix[d.id] = { n: String(m.n || 'Nae').slice(0, 28), t: Date.now(), h: String(m.h || ''), own: !!m.own, v: d.ver }; worldsSave(ix); done(ix[d.id].n); }); } catch (e) { done(null); } }; r.readAsText(file); }
function realmScan() {
  const box = document.getElementById('nae-rlist'); if (!box || typeof Net === 'undefined') return; box.innerHTML = '<div class="sv-empty">Procurando reinos...</div>';
  Net.scan(list => { const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    if (!list.length) { box.innerHTML = '<div class="sv-empty">Nenhum reino aberto agora. Crie o seu abaixo!</div>'; return; }
    box.innerHTML = list.map(r => { const ok = !r.ver || r.ver === VERSION; return `<div class="nae-rrow${ok ? '' : ' off'}"><div><b>${esc(r.realm || 'Reino de ' + (r.name || '?'))}${r.lock ? ' 🔒' : ''}</b><small>anfitrião ${esc(r.name || '?')} · ${r.n || 0} jogador${r.n === 1 ? '' : 'es'} · código ${esc(r.code)}${ok ? '' : ' · versão ' + esc(r.ver) + ' (diferente da sua)'}</small></div><button class="btn" data-rjoin="${esc(r.code)}" ${ok ? '' : 'disabled'}>Entrar</button></div>`; }).join('');
    box.querySelectorAll('[data-rjoin]').forEach(b => b.onclick = () => devGate(() => realmJoin(b.dataset.rjoin))); });
}
// ---------- menu minimalista ----------
function titleMenu() {
  const lob = document.getElementById('lobby'); if (!lob) return;
  document.body.classList.add('nae');
  const m = document.createElement('div'); m.id = 'title-menu';
  m.innerHTML = '<h1 class="nae-logo nae-logo-img"><img src="img/lobby/nae-logo.png" alt="Nae" width="1200" height="417"></h1><nav class="nae-nav nae-nav2">' + [['heroes', 'Jogar'], ['opts', 'Configurações'], ['guide', 'Enciclopédia'], ['road', 'Roadmap'], ['quit', 'Sair']].map(([k, n]) => '<button data-p="' + k + '"' + (k === 'heroes' ? ' class="jogar"' : k === 'guide' || k === 'road' || k === 'quit' ? ' class="menor"' : '') + '>' + n + '</button>').join('') + '</nav><nav class="nae-nav" style="display:none">' + '<a class="nae-guide" href="guia.html" target="_blank" rel="noopener">Guia do jogo</a><a class="nae-guide" href="roadmap.html" target="_blank" rel="noopener">Roadmap</a></nav><div class="nae-ver" id="nae-ver"></div>';
  lob.appendChild(m);
  const v = document.getElementById('version'); if (v) document.getElementById('nae-ver').textContent = v.textContent || (typeof VERSION !== 'undefined' ? VERSION : '');
  const opts = document.createElement('section'); opts.id = 'nae-opts'; opts.className = 'nae-opts';
  opts.innerHTML = '<h2>Configurações</h2><label>Qualidade gráfica</label><div class="nae-row" id="nae-q" style="flex-wrap:wrap"><button data-q="auto">Automática</button><button data-q="min">Mínima</button><button data-q="vlow">Muito baixa</button><button data-q="low">Baixa</button><button data-q="med">Média</button><button data-q="high">Alta</button><button data-q="ultra">Ultra</button></div><p class="hint">As demais opções ficam no menu de pausa, dentro do jogo (Esc).</p>';
  lob.querySelector('.scroll').appendChild(opts);
  { // importar herói de um arquivo exportado em outro navegador
    const box = document.createElement('div'); box.className = 'nae-dev';
    box.innerHTML = '<label>Importar herói</label><div class="nae-row"><label class="btn ghost" style="cursor:pointer">Escolher arquivo .json<input type="file" id="title-imp" accept=".json,application/json" style="display:none"></label></div><small id="title-imp-st">Use o arquivo de “Exportar herói” (menu do jogo → Progresso).</small>';
    opts.appendChild(box);
    box.querySelector('#title-imp').onchange = ev => { const f = ev.target.files && ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!d || !d.heroes) throw 0; const all = loadChars(); let n = 0, last = null; for (const k in d.heroes) if (d.heroes[k] && d.heroes[k].name) { all[k] = d.heroes[k]; n++; last = d.heroes[k]; } localStorage.setItem(SAVE_KEY, JSON.stringify(all)); box.querySelector('#title-imp-st').textContent = n + ' herói(s) importado(s).'; if (last) { document.getElementById('name').value = last.name; chosenClass = last.cls; if (window.naeQuick) window.naeQuick(); } } catch (e) { box.querySelector('#title-imp-st').textContent = 'Arquivo inválido.'; } }; r.readAsText(f); };
  }
  { // senha do criador: fica salva neste navegador; ao entrar, pergunta se é o Tecelão ou um herói normal
    const box = document.createElement('div'); box.className = 'nae-dev';
    box.innerHTML = '<label>Senha do Criador</label><div class="nae-row"><input id="nae-devpw" type="password" maxlength="24" placeholder="(opcional)" autocomplete="off"><button id="nae-devsave">Salvar</button><button id="nae-devclr">Apagar</button></div><small id="nae-devst"></small>';
    opts.appendChild(box);
    const st = () => { let has = false; try { has = !!localStorage.getItem('nae-dev'); } catch (e) { } box.querySelector('#nae-devst').textContent = has ? 'Senha salva neste navegador. Ao entrar você escolhe: Tecelão ou herói normal.' : 'Nenhuma senha salva.'; };
    box.querySelector('#nae-devsave').onclick = () => { const v = box.querySelector('#nae-devpw').value.trim(); if (!v) return; try { localStorage.setItem('nae-dev', v.toUpperCase()); } catch (e) { } box.querySelector('#nae-devpw').value = ''; st(); };
    box.querySelector('#nae-devclr').onclick = () => { try { localStorage.removeItem('nae-dev'); } catch (e) { } st(); };
    st();
  }
  { // Jogar = continuar rápido com o herói atual; Personagens = escolher/criar/editar heróis
    const scroll = lob.querySelector('.scroll'), start = scroll.querySelector('.start');
    const q = document.createElement('section'); q.id = 'nae-quick'; q.className = 'nae-quick'; scroll.insertBefore(q, start);
    const tp = document.createElement('div'); tp.id = 'nae-toplay'; tp.className = 'nae-toplay'; tp.innerHTML = '<button class="btn gold">Jogar com este herói ▸</button>'; scroll.insertBefore(tp, start);
    tp.querySelector('button').onclick = () => open('play');
    window.naeQuick = () => {
      const nm = (document.getElementById('name') || {}).value || '', cls = typeof chosenClass !== 'undefined' ? chosenClass : 'knight';
      let sv = null; try { sv = nm.trim() && typeof loadChars === 'function' ? loadChars()[charKey(nm, cls)] : null; } catch (e) { }
      const cn = typeof CLASSES !== 'undefined' && CLASSES[cls] ? CLASSES[cls].name : cls;
      q.innerHTML = nm.trim() ? '<div class="nq-card"><div class="nq-who"><b>' + nm.replace(/</g, '') + '</b><span>' + cn + (sv ? ' · nível ' + (sv.lvl || 1) + ' · ' + (sv.gold || 0) + ' ouro' : ' · herói novo') + '</span></div><button class="btn ghost" id="nq-change">Trocar herói</button></div>'
        : '<div class="nq-card"><div class="nq-who"><b>Nenhum herói ainda</b><span>Crie o seu em Personagens.</span></div><button class="btn gold" id="nq-change">Criar herói</button></div>';
      q.querySelector('#nq-change').onclick = () => open('chars');
      if (nm.trim()) { const e = document.createElement('div'); e.className = 'nq-enter'; e.innerHTML = '<button class="btn gold" id="nq-enter">Entrar no reino ▸</button><small>Entra no reino aberto ou abre um com você de anfitrião. Outros reinos e código de sala em Reinos online.</small>'; q.appendChild(e); e.querySelector('button').onclick = ev => quickEnter(ev.currentTarget); }
    };
  }
  document.body.classList.add('nae-ready');
  const markQ = () => opts.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('on', (typeof SET !== 'undefined' && (SET.quality || 'auto')) === b.dataset.q));
  opts.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { if (typeof SET !== 'undefined') { SET.quality = b.dataset.q; try { saveSettings(); } catch (e) { } } markQ(); }); markQ();
  // painel de heróis: depois de escolher, "Continuar" leva aos Reinos Online
  { const sc = lob.querySelector('.scroll'), cont = document.createElement('div'); cont.id = 'nae-cont'; cont.innerHTML = '<button class="btn gold" id="nae-contb">Continuar com este herói ▸</button><small id="nae-cont-st"></small>'; sc.appendChild(cont);
    const rl = document.createElement('section'); rl.id = 'nae-realm'; rl.innerHTML = '<button class="nae-back" id="nae-rback">← Trocar de herói</button><h2>Reinos Online</h2><p class="hint" id="nae-rwho"></p><div id="nae-rmsg" class="nae-rmsg hidden"></div>'
      + '<div class="nae-rsec"><div class="nae-rhead"><b>Reinos abertos</b><button class="nae-link" id="nae-rscan">Procurar de novo</button></div><div id="nae-rlist" class="nae-rlist"><div class="sv-empty">Procurando reinos...</div></div>'
      + '<div class="nae-rcode"><input id="nae-rcode" maxlength="8" placeholder="Código do reino (ex.: S2)" autocomplete="off"><button class="btn" id="nae-rjoin">Entrar pelo código</button></div></div>'
      + '<div class="nae-rsec"><div class="nae-rhead"><b>Criar reino</b></div><div class="nae-rform"><label>Nome do reino<input id="nae-rname" maxlength="28" placeholder="Reino de ..."></label><label>Senha (opcional)<input id="nae-rpw" maxlength="24" type="password" placeholder="sem senha: qualquer um entra" autocomplete="new-password"></label>'
      + '<label>Mundo</label><div id="nae-rworlds" class="nae-rworlds"></div><button class="btn gold" id="nae-rcreate">Criar reino ▸</button></div></div>'; sc.appendChild(rl);
    cont.querySelector('#nae-contb').onclick = () => { const nm = (document.getElementById('name') || {}).value || ''; if (!nm.trim()) { document.getElementById('nae-cont-st').textContent = 'Escolha um herói ou crie um novo (dê um nome).'; return; }
      const cn = typeof CLASSES !== 'undefined' && CLASSES[chosenClass] ? CLASSES[chosenClass].name : ''; document.getElementById('nae-rwho').textContent = 'Você entra como ' + nm.trim() + (cn ? ', ' + cn : '') + '. Entre no reino de alguém ou crie o seu: cada reino tem o mundo do seu anfitrião.'; document.getElementById('nae-rname').placeholder = 'Reino de ' + nm.trim(); realmScreen(); open('realm'); };
    rl.querySelector('#nae-rback').onclick = () => open('heroes');
    rl.querySelector('#nae-rscan').onclick = () => realmScan();
    rl.querySelector('#nae-rjoin').onclick = () => devGate(() => realmJoin(document.getElementById('nae-rcode').value));
    rl.querySelector('#nae-rcreate').onclick = () => { const sel = document.querySelector('input[name=nae-rw]:checked'); devGate(() => realmCreate({ name: document.getElementById('nae-rname').value, pw: document.getElementById('nae-rpw').value, wid: sel && sel.value !== 'new' ? sel.value : null })); };
    try { const msg = sessionStorage.getItem('nae-realm-msg'); if (msg) { sessionStorage.removeItem('nae-realm-msg'); const b = document.getElementById('nae-rmsg'); b.textContent = msg; b.classList.remove('hidden'); setTimeout(() => document.getElementById('nae-contb') && document.getElementById('name').value.trim() && document.getElementById('nae-contb').click(), 400); } } catch (e) { } }
  const open = k => {
    if (k === 'guide') { window.open('enciclopedia.html', '_blank', 'noopener'); return; }
    if (k === 'road') { window.open('roadmap.html', '_blank', 'noopener'); return; }
    if (k === 'quit') { window.close(); setTimeout(() => { if (!document.hidden) { const d = document.getElementById('nae-quitmsg') || Object.assign(document.createElement('div'), { id: 'nae-quitmsg' }); d.textContent = 'O navegador não deixou o jogo fechar a aba sozinho. Feche a aba normalmente (Ctrl+W).'; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); } }, 300); return; }
    document.body.classList.toggle('nae-playing', k === 'heroes' || k === 'realm');
    const same = document.body.dataset.tp === k && document.body.classList.contains('tp-open');
    m.querySelectorAll('button').forEach(b => b.classList.toggle('on', !same && b.dataset.p === k));
    if (same) { document.body.classList.remove('tp-open'); return; }
    document.body.dataset.tp = k; document.body.classList.add('tp-open'); if (k === 'play' && window.naeQuick) window.naeQuick();
    if (k === 'chars' || k === 'heroes') { const s = document.getElementById('saved'); if (s) s.scrollIntoView({ block: 'center' }); }
    if (k === 'realms' && typeof scanServers === 'function') scanServers();
  };
  m.querySelectorAll('button').forEach(b => b.onclick = () => open(b.dataset.p));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('tp-open') && !G.started) { document.body.classList.remove('tp-open', 'nae-playing'); m.querySelectorAll('button').forEach(b => b.classList.remove('on')); } });
}
(function () {
  const go = () => { document.title = GAME_NAME; titleMenu(); titleScene(); const iv = setInterval(() => { if (typeof G !== 'undefined' && G.started) { TITLE.on = false; document.body.classList.remove('nae', 'tp-open'); clearInterval(iv); } }, 300); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
