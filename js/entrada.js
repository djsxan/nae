// ============================================================
//  ENTRADA (30/11): a tela de "Jogar" repaginada, minimalista. Sem as vocações: todo personagem novo é plebeu.
//  Três passos na mesma tela, com o herói grande no meio:
//    1. Heróis   — os seus personagens (cartões) + "Novo plebeu"; Jogar continua com o escolhido.
//    2. Novo     — nome, corpo, roupa e cores, brasão; "Ajuste do corpo" fechado por padrão.
//    3. Reino    — os Reinos Online (abertos, código, criar com mundo guardado), o mesmo painel de antes, trazido para cá.
//  Reaproveita os controles do lobby antigo (nome, #bodysel, #rp-lobby, #swatches, #bodycfg, #nae-realm) movendo-os para cá,
//  então tudo que já funcionava (salvar, entrar, criar reino) continua igual. Esc volta um passo.
// ============================================================
(function () {
  if (typeof document === 'undefined' || typeof G === 'undefined') return;
  const $e = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ENT = { modo: null, sel: null, raf: 0, t0: performance.now() };
  const css = `
#ent{position:fixed;inset:0;z-index:60;display:grid;grid-template-columns:minmax(330px,400px) 1fr;color:#e9dfc8;font-family:Alegreya,Georgia,serif}
#ent.hidden{display:none}
#ent:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,7,6,.94) 0,rgba(8,7,6,.86) 340px,rgba(8,7,6,.35) 60%,rgba(8,7,6,.55) 100%);pointer-events:none}
#ent .ep{position:relative;display:flex;flex-direction:column;min-height:0;padding:34px 30px 26px 40px;border-right:1px solid rgba(226,214,188,.14)}
#ent .eh{font-family:'IM Fell English SC',Cinzel,serif;font-size:13px;letter-spacing:.32em;color:rgba(226,214,188,.55);margin:0 0 4px}
#ent h2{font-family:'IM Fell English SC',Cinzel,serif;font-weight:400;font-size:30px;letter-spacing:.08em;margin:0 0 18px;color:#f1e6cc;text-shadow:0 1px 6px #000}
#ent .eback{all:unset;cursor:pointer;font-family:'Alegreya Sans SC',sans-serif;font-size:13px;letter-spacing:.16em;color:rgba(226,214,188,.6);margin-bottom:26px;align-self:flex-start}
#ent .eback:hover{color:#f1e6cc}
#ent .escroll{flex:1;min-height:0;overflow:auto;margin-right:-12px;padding-right:12px;scrollbar-width:thin;scrollbar-color:rgba(226,214,188,.25) transparent}
#ent .ecard{all:unset;box-sizing:border-box;display:block;width:100%;cursor:pointer;padding:12px 14px 12px 18px;margin:0 0 8px;border:1px solid rgba(226,214,188,.12);border-radius:3px;background:rgba(255,248,230,.025);position:relative;transition:background .2s,border-color .2s}
#ent .ecard:hover{background:rgba(255,248,230,.06);border-color:rgba(226,214,188,.28)}
#ent .ecard.on{border-color:rgba(226,214,188,.45);background:rgba(255,248,230,.07)}
#ent .ecard.on:before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:2px;background:#c8402e}
#ent .ecard b{display:block;font-family:'IM Fell English SC',Cinzel,serif;font-weight:400;font-size:21px;letter-spacing:.05em;color:#f1e6cc}
#ent .ecard small{display:block;font-size:15px;color:rgba(226,214,188,.62);margin-top:2px}
#ent .ecard.novo{border-style:dashed;text-align:left}
#ent .ecard.novo b{font-size:18px;color:rgba(241,230,204,.86)}
#ent .epular{display:flex;gap:8px;align-items:center;margin-top:14px;font-size:14px;color:rgba(241,230,204,.8);cursor:pointer}#ent .epular input{accent-color:#c9a24a;width:16px;height:16px}
#ent .eact{display:flex;align-items:center;gap:16px;margin-top:18px;flex-wrap:wrap}
#ent .ego{all:unset;cursor:pointer;font-family:'IM Fell English SC',Cinzel,serif;font-size:22px;letter-spacing:.14em;color:#f1e6cc;padding:10px 26px;border:1px solid rgba(200,64,46,.75);background:rgba(140,30,20,.55);border-radius:2px;transition:background .2s}
#ent .ego:hover{background:rgba(170,40,26,.8)}
#ent .elink{all:unset;cursor:pointer;font-size:15px;color:rgba(226,214,188,.55);border-bottom:1px solid rgba(226,214,188,.2)}
#ent .elink:hover{color:#f1e6cc}
#ent .elink.perigo:hover{color:#e8866e}
#ent .emsg{min-height:20px;font-size:15px;color:#e8a080;margin-top:8px}
#ent .ef label{display:block;font-family:'Alegreya Sans SC',sans-serif;font-size:13px;letter-spacing:.18em;color:rgba(226,214,188,.6);margin:16px 0 7px;text-transform:none}
#ent .ef #name{all:unset;box-sizing:border-box;width:100%;font-family:'IM Fell English SC',Cinzel,serif;font-size:24px;letter-spacing:.05em;color:#f1e6cc;padding:4px 0 6px;border-bottom:1px solid rgba(226,214,188,.3)}
#ent .ef #name:focus{border-bottom-color:#c8402e}
#ent .ef #name::placeholder{color:rgba(226,214,188,.3)}
#ent .ef details{margin-top:16px;border-top:1px solid rgba(226,214,188,.12);padding-top:10px}
#ent .ef summary{cursor:pointer;font-family:'Alegreya Sans SC',sans-serif;font-size:13px;letter-spacing:.18em;color:rgba(226,214,188,.6);list-style:none}
#ent .ef summary:before{content:"+ "}#ent .ef details[open] summary:before{content:"− "}
#ent .ef details > label{display:none}
#ent #bodysel{display:flex;gap:8px}
#ent #bodysel button{flex:1}
#ent .ec{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:7vh;pointer-events:none}
#ent #ent-cv{width:min(56vh,520px);height:min(68vh,640px);filter:drop-shadow(0 18px 24px rgba(0,0,0,.6))}
#ent .enome{font-family:'IM Fell English SC',Cinzel,serif;font-size:34px;letter-spacing:.12em;color:#f1e6cc;text-shadow:0 2px 10px #000;margin-top:6px;min-height:42px}
#ent .esub{font-size:17px;letter-spacing:.06em;color:rgba(226,214,188,.72);text-shadow:0 1px 6px #000;min-height:24px}
#ent .efoot{position:absolute;right:26px;bottom:18px;font-size:13px;color:rgba(226,214,188,.4);pointer-events:auto}
#ent #nae-realm{display:block!important;position:static!important;width:auto!important;max-width:none!important;background:none!important;border:0!important;padding:0!important;margin:0!important;box-shadow:none!important}
#ent #nae-realm > h2, #ent #nae-realm > .nae-back{display:none}
#ent #nae-realm .hint{color:rgba(226,214,188,.62)}
#ent #nae-realm,#ent #nae-realm *{font-family:Alegreya,Georgia,serif}
#ent #nae-realm .nae-rsec{border:1px solid rgba(226,214,188,.12);background:rgba(255,248,230,.025);border-radius:3px;padding:14px 16px;margin:0 0 14px}
#ent #nae-realm .nae-rhead b,#ent #nae-realm .nae-rrow b,#ent #nae-realm .nae-rw b{font-family:'IM Fell English SC',Cinzel,serif!important;font-weight:400;letter-spacing:.05em;color:#f1e6cc}
#ent #nae-realm .nae-rhead b{font-size:19px}
#ent #nae-realm input:not([type=radio]):not([type=file]){all:unset;box-sizing:border-box;width:100%;font-size:17px;color:#f1e6cc;padding:5px 0 6px;border-bottom:1px solid rgba(226,214,188,.3)}
#ent #nae-realm input:not([type=radio]):focus{border-bottom-color:#c8402e}
#ent #nae-realm input::placeholder{color:rgba(226,214,188,.32)}
#ent #nae-realm label{color:rgba(226,214,188,.6);font-size:14px;letter-spacing:.06em}
#ent #nae-realm .btn{all:unset;cursor:pointer;font-family:'IM Fell English SC',Cinzel,serif!important;font-size:16px;letter-spacing:.1em;color:#f1e6cc;padding:6px 14px;border:1px solid rgba(226,214,188,.3);border-radius:2px;background:rgba(255,248,230,.05);white-space:nowrap;text-align:center}
#ent #nae-realm .btn:hover{border-color:rgba(226,214,188,.6)}
#ent #nae-realm .btn.gold{display:block;margin-top:14px;font-size:20px;padding:9px 22px;border-color:rgba(200,64,46,.75);background:rgba(140,30,20,.55)}
#ent #nae-realm .btn.gold:hover{background:rgba(170,40,26,.8)}
#ent #nae-realm .nae-rcode{display:flex;gap:12px;align-items:flex-end;margin-top:12px}
#ent #nae-realm .nae-rcode input{flex:1}
#ent #nae-realm .nae-rrow{background:rgba(255,248,230,.04)!important;border:1px solid rgba(226,214,188,.12)!important;border-radius:3px}
#ent #nae-realm .nae-rw{background:rgba(255,248,230,.03)!important;border-color:rgba(226,214,188,.18)!important}
#ent #nae-realm .nae-rwh{font-family:'Alegreya Sans SC',sans-serif!important;letter-spacing:.18em;color:rgba(226,214,188,.6)!important}
#ent #nae-realm .nae-link{color:rgba(226,214,188,.6)!important}
#ent #nae-realm .nae-rlbl-mundo{display:none}
body.ent-on #title-menu,body.ent-on #lobby .scroll{visibility:hidden}
@media (max-width:760px){#ent{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#ent .ec{order:-1;padding:10px 0 0}#ent #ent-cv{width:min(60vw,260px);height:28vh}#ent .enome{font-size:26px;min-height:30px}#ent .esub{font-size:15px;padding:0 14px;text-align:center}#ent .efoot{display:none}#ent .ep{min-width:0;padding:14px 18px 16px;border-right:0;border-top:1px solid rgba(226,214,188,.14)}#ent:before{background:linear-gradient(180deg,rgba(8,7,6,.35) 0,rgba(8,7,6,.6) 34%,rgba(8,7,6,.94) 46%,rgba(8,7,6,.96) 100%)}#ent h2{font-size:24px;margin-bottom:12px}#ent .eback{margin-bottom:12px}}
`;
  /* ---------- prévia grande do herói (gira devagar) ---------- */
  function heroi() { const m = ENT.modo, ch = ENT.sel;
    if (m === 'novo' || !ch) return { cls: 'knight', skin: typeof skinSel === 'function' ? skinSel('knight') : null, color: typeof chosenColor !== 'undefined' ? chosenColor : null, cas: typeof roupaSaved === 'function' ? roupaSaved() : null };
    const pleb = !ch.voc; return { cls: ch.cls, skin: ch.skin || (typeof skinSel === 'function' ? skinSel(ch.cls) : null), color: ch.color, cas: pleb ? (ch.cas || (typeof roupaSaved === 'function' ? roupaSaved() : null)) : null }; }
  function desenha() { ENT.raf = 0; const cv = $e('ent-cv'); if (!cv || $e('ent').classList.contains('hidden')) return; ENT.raf = requestAnimationFrame(desenha);
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    try { const h = heroi(), now = performance.now(), dir = Math.floor(((now - ENT.t0) / 2200)) % 8, P = { view: 'S', dir, walk: -1 }; if (h.cas) P.cas = h.cas;
      const spr = anySprite(h.cls, h.skin, h.color, P); if (!spr || !spr.c) return; const k = Math.min(W / spr.w, H / spr.h) * 0.98;
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(W / 2, H - 6 * dpr, W * 0.2, 9 * dpr, 0, 0, 7); x.fill();
      x.drawImage(spr.c, W / 2 - spr.ax * k, H - 4 * dpr - spr.ay * k, spr.w * k, spr.h * k); } catch (e) { } }
  /* ---------- montagem ---------- */
  function monta() { if ($e('ent')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'ent'; d.className = 'hidden';
    d.innerHTML = '<div class="ep" id="ent-p"></div><div class="ec"><canvas id="ent-cv"></canvas><div class="enome" id="ent-nome"></div><div class="esub" id="ent-sub"></div><div class="efoot" id="ent-ver"></div></div>';
    document.body.appendChild(d);
    document.addEventListener('keydown', e => { if (e.key !== 'Escape' || d.classList.contains('hidden') || G.started) return; e.stopPropagation(); if (ENT.modo === 'reino') mostra(ENT.volta || 'lista'); else if (ENT.modo === 'novo' && lista().length) mostra('lista'); else fecha(); }, true);
    const nb = document.querySelector('#title-menu [data-p="heroes"]'); if (nb) nb.onclick = () => abre();
    const cb = $e('nae-contb'); if (cb) cb.onclick = () => reino();
    const iv = setInterval(() => { if (G.started) { clearInterval(iv); if (!d.classList.contains('hidden')) fecha(); } }, 300);   /* entrou no jogo: a tela sai */   /* "Atualizar e reabrir" clica nele para voltar direto aos reinos */
  }
  const lista = () => { const all = typeof loadChars === 'function' ? loadChars() : {}; return Object.entries(all).filter(([, ch]) => ch && ch.name && CLASSES[ch.cls]).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)); };
  const subDe = ch => (!ch.voc ? 'Plebeu' : CLASSES[ch.cls].name) + ' · nível ' + (ch.lvl || 1) + (ch.gold != null ? ' · ' + ch.gold + ' de ouro' : '');
  function rotulo() { const n = $e('ent-nome'), s = $e('ent-sub');
    if (ENT.modo === 'novo') { const v = ($e('name').value || '').trim(); n.textContent = v || 'Novo plebeu'; s.textContent = 'Chega a Nae com a roupa do corpo e alguns trocados'; return; }
    const ch = ENT.sel; n.textContent = ch ? ch.name : ''; s.textContent = ch ? subDe(ch) : ''; }
  function abre() { monta(); document.body.classList.add('ent-on'); $e('ent').classList.remove('hidden'); const v = $e('version'); $e('ent-ver').textContent = (v && v.textContent) || (typeof VERSION !== 'undefined' ? VERSION : '');
    mostra(lista().length ? 'lista' : 'novo'); }
  function fecha() { $e('ent').classList.add('hidden'); document.body.classList.remove('ent-on', 'tp-open', 'nae-playing'); devolve(); }
  /* devolve os controles emprestados ao lobby antigo (para nada sumir se a tela fechar) */
  function devolve() { const sec = document.querySelector('#lobby .lobby-grid section'), sc = document.querySelector('#lobby .scroll'); if (!sec) return;
    for (const id of ['name', 'bodysel', 'rp-lobby', 'bodycfg', 'swatches']) { const el = $e(id); if (el && el.closest('#ent')) sec.appendChild(el); }
    const rl = $e('nae-realm'); if (rl && rl.closest('#ent') && sc) sc.appendChild(rl); }
  function mostra(m) { ENT.modo = m; const P = $e('ent-p'); devolve();
    if (m === 'lista') { const L = lista(); if (!ENT.sel || !L.some(([, c]) => c === ENT.sel || (c.name === ENT.sel.name && c.cls === ENT.sel.cls))) ENT.sel = L.length ? L[0][1] : null;
      P.innerHTML = '<button class="eback" id="ent-menu">← Menu</button><div class="eh">Jogar</div><h2>Seus heróis</h2><div class="escroll" id="ent-l"></div>'
        + '<div class="eact"><button class="ego" id="ent-go">Jogar</button><button class="elink perigo" id="ent-del">Apagar herói</button></div><div class="emsg" id="ent-msg"></div>';
      const box = $e('ent-l');
      L.forEach(([key, ch]) => { const b = document.createElement('button'); b.className = 'ecard' + (ENT.sel && ch.name === ENT.sel.name && ch.cls === ENT.sel.cls ? ' on' : ''); b.innerHTML = '<b>' + esc(ch.name) + '</b><small>' + esc(subDe(ch)) + '</small>'; b.onclick = () => { ENT.sel = ch; mostra('lista'); }; b.ondblclick = () => { ENT.sel = ch; reino(); }; b.dataset.k = key; box.appendChild(b); });
      const nv = document.createElement('button'); nv.className = 'ecard novo'; nv.innerHTML = '<b>+ Novo plebeu</b><small>Todo herói chega a Nae pelo mar, com a roupa do corpo</small>'; nv.onclick = () => novo(); box.appendChild(nv);
      $e('ent-menu').onclick = fecha; $e('ent-go').onclick = () => reino();
      $e('ent-del').onclick = ev => { const ch = ENT.sel; if (!ch) return; const bt = ev.currentTarget; if (!bt.dataset.sure) { bt.dataset.sure = 1; bt.textContent = 'Apagar ' + ch.name + ' para sempre? Clique de novo'; return; }
        const A = loadChars(), ent = lista().find(([, c]) => c === ch) || lista().find(([, c]) => c.name === ch.name && c.cls === ch.cls && (c.t || 0) === (ch.t || 0)), k = ent ? ent[0] : charKey(ch.name, ch.cls); delete A[k];   /* 01/12: apaga pela chave real (cópias '~antigo' da guilda não apagavam) */ try { localStorage.setItem(SAVE_KEY, JSON.stringify(A)); } catch (e) { } if (typeof renderSavedChars === 'function') renderSavedChars(); ENT.sel = null; mostra(lista().length ? 'lista' : 'novo'); };
    } else if (m === 'novo') {
      P.innerHTML = '<button class="eback" id="ent-menu">← ' + (lista().length ? 'Seus heróis' : 'Menu') + '</button><div class="eh">Novo herói</div><h2>Plebeu</h2><div class="escroll ef" id="ent-f"></div>'
        + '<div class="eact"><button class="ego" id="ent-go">Criar e jogar</button></div><div class="emsg" id="ent-msg"></div>';
      const f = $e('ent-f'), add = (rot, el) => { if (!el) return; const l = document.createElement('label'); l.textContent = rot; f.append(l, el); };
      add('Nome', $e('name')); add('Corpo', $e('bodysel')); add('Roupa e cores', $e('rp-lobby')); /* lista 33: a cor do brasão deixou de ser escolhida (sai do nome) */
      const bc = $e('bodycfg'); if (bc) { const dt = document.createElement('details'); dt.innerHTML = '<summary>Ajuste do corpo</summary>'; dt.appendChild(bc); f.appendChild(dt); }
      $e('name').oninput = () => { rotulo(); if (typeof updateSavedInfo === 'function') updateSavedInfo(); };
      if (lista().length) { const lb = document.createElement('label'); lb.className = 'epular'; lb.innerHTML = '<input type="checkbox" id="ent-pular"> Pular a Travessia e começar no Bairro do Porto'; f.appendChild(lb); }   /* só quem já tem herói pode pular a chegada pelo mar */
      $e('ent-menu').onclick = () => lista().length ? mostra('lista') : fecha(); $e('ent-go').onclick = () => criar();
      setTimeout(() => $e('name').focus(), 50);
    } else if (m === 'reino') {
      const ch = ENT.sel, nm = ($e('name').value || '').trim();
      P.innerHTML = '<button class="eback" id="ent-menu">← ' + (ENT.volta === 'novo' ? 'Voltar' : 'Trocar de herói') + '</button><div class="eh">' + esc(nm) + '</div><h2>Reinos</h2><div class="escroll" id="ent-r"></div>';
      const rl = $e('nae-realm'); if (rl) { $e('ent-r').appendChild(rl); rl.querySelectorAll('.nae-rform > label').forEach(l => { if (l.textContent.trim() === 'Mundo') l.classList.add('nae-rlbl-mundo'); }); }
      const w = $e('nae-rwho'); if (w) w.textContent = 'Entre no reino de alguém ou crie o seu: cada reino tem o mundo do seu anfitrião.';
      const rn = $e('nae-rname'); if (rn) rn.placeholder = 'Reino de ' + nm; const rc = $e('nae-rcode'); if (rc) rc.placeholder = 'Código (ex.: S2)';
      $e('ent-menu').onclick = () => mostra(ENT.volta || 'lista'); if (typeof realmScreen === 'function') realmScreen(); void ch;
    }
    rotulo(); if (!ENT.raf) desenha(); }
  function novo() { $e('name').value = ''; if (typeof chosenColor !== 'undefined' && typeof HERALDRY !== 'undefined') { chosenColor = HERALDRY[0]; for (const el of $e('swatches').children) el.classList.toggle('sel', el.dataset.col === chosenColor); }
    if (typeof selectClass === 'function') selectClass('knight'); if (typeof updateSavedInfo === 'function') updateSavedInfo(); ENT.sel = null; mostra('novo'); }
  function criar() { const nm = ($e('name').value || '').trim(), msg = $e('ent-msg'); if (!nm) { msg.textContent = 'Dê um nome ao seu herói.'; $e('name').focus(); return; }
    if (lista().some(([, c]) => c.name.trim().toLowerCase() === nm.toLowerCase())) { msg.textContent = 'Você já tem um herói chamado ' + nm + '. Escolha outro nome.'; return; }
    G.travPular = !!($e('ent-pular') && $e('ent-pular').checked); if (typeof chosenColor !== 'undefined' && typeof HERALDRY !== 'undefined') { let h = 0; for (const c of nm) h = (h * 31 + c.charCodeAt(0)) >>> 0; chosenColor = HERALDRY[h % HERALDRY.length]; } if (typeof selectClass === 'function') selectClass('knight'); ENT.volta = 'novo'; mostra('reino'); }
  function reino() { monta(); if ($e('ent').classList.contains('hidden')) { document.body.classList.add('ent-on'); $e('ent').classList.remove('hidden'); }
    if (ENT.modo !== 'novo') { if (!ENT.sel) { const L = lista(); if (!L.length) { mostra('novo'); return; } const nm0 = ($e('name').value || '').trim().toLowerCase(), m0 = L.find(([, c]) => c.name.trim().toLowerCase() === nm0); ENT.sel = (m0 || L[0])[1]; }   /* Atualizar e reabrir: fica o herói que já estava no nome */ if (typeof pickChar === 'function') pickChar(ENT.sel); ENT.volta = 'lista'; }
    if (!($e('name').value || '').trim()) { mostra('novo'); return; } mostra('reino'); }
  /* depois que o menu do título existe (title.js monta no DOMContentLoaded) */
  const ini = () => setTimeout(monta, 0); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ini); else ini();
  globalThis.entAbre = abre;
})();
