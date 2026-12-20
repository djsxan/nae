// ============================================================
//  ABAS DO TAB (v1.353.0, formato aprovado pelo dono em 17/12): moldura de couro e bronze com 8 medalhões e, dentro de
//  alguns, uma fileira de partes. As abas antigas continuam existindo com os mesmos nomes internos (GM_TABS, gmShow); aqui
//  só muda como se chega a elas.
//  INVENTÁRIO CLÁSSICO: os espaços do corpo numa grade de quadrados, o herói ao vivo no meio (respira e, de vez em quando,
//  olha em volta e mexe na arma), a mochila e o cinto em janelas. Os botões são os de js/inventario.js, só mudam de lugar:
//  arrastar, escolher, sacar e guardar são os mesmos.
// ============================================================
const AB = {
  grupos: [['heroi', 'Herói', ['char']], ['hab', 'Habilidades', ['prog', 'craft']], ['tal', 'Talentos', ['skills']], ['inv', 'Inventário', ['inv']], ['jor', 'Jornada', ['journal', 'notes']], ['map', 'Mapa', ['map']], ['neg', 'Negócios', ['biz']], ['rei', 'Reino', ['houses', 'infl', 'cron']]],
  partes: { prog: 'Habilidades', craft: 'Receitas e ofícios', journal: 'Missões', notes: 'Avisos', houses: 'As casas', infl: 'Influência', cron: 'A Crônica' },
  ult: {}, /* última parte aberta de cada grupo */
  ic: { heroi: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3.500-8 8-8s8 3 8 8"/>', hab: '<path d="M3 20v-6M9 20V9M15 20v-8M21 20V4M1 20h22"/>', tal: '<path d="M12 3l2.200 5.600L20 9l-4.500 3.800L17 19l-5-3.300L7 19l1.500-6.200L4 9l5.800-.4z"/>', inv: '<path d="M6 9c0-3 2.500-5 6-5s6 2 6 5v11H6z"/><path d="M9 4V2h6v2M6 13h12M10 13v3h4v-3"/>', jor: '<path d="M6 3h12v15a3 3 0 01-3 3H5a2 2 0 002-2V4a1 1 0 00-1-1zM10 8h5M10 12h5"/>', map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', neg: '<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18"/>', rei: '<path d="M4 18L3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16"/>' },
  /* grade do corpo, três por fileira; os lados ficam meio passo abaixo do meio */
  corpo: ['amuleto', 'cabeca', 'mochila', 'principal', 'tronco', 'secundaria', 'maos', 'pernas', 'costas', 'anel1', 'pes', 'anel2'],
  vazio: { amuleto: 'amulet_luck', cabeca: 'pc_elmo_aberto', mochila: 'pk_couro_rustico', principal: 'wp_sword', tronco: 'pc_peitoral', maos: 'pc_luvas_couro', pernas: 'pc_calcas', costas: 'cape_fur', anel1: 'goldring', pes: 'pc_botas', anel2: 'goldring', escondido: 'lockpick' },
  escudo: '<svg class="tb-esc" viewBox="0 0 40 46"><path d="M4 4h32v20c0 11-8 16-16 19C12 40 4 35 4 24z" fill="#8f2626" stroke="#d9a441" stroke-width="3"/><path d="M20 8v27M11 18h18" stroke="#d9a441" stroke-width="4"/></svg>',
  w: 440, h: 770, resp: 14, gesto: 30, passo: 1000 / 14, /* herói ao vivo: tamanho do quadro, quadros da respiração, do gesto e o tempo de cada um */
};
const abGrupo = t => AB.grupos.find(g => g[2].includes(t));

if (typeof document !== 'undefined' && typeof Nae !== 'undefined' && typeof gmBuild === 'function') (() => {   /* bloco próprio: nomes curtos daqui não vazam para o jogo */
  if (!GM_TABS.some(t => t[0] === 'infl')) GM_TABS.splice(GM_TABS.findIndex(t => t[0] === 'cron') + 1, 0, ['infl', 'Influência', '⚜']);

  /* ---------- moldura e medalhões ---------- */
  Nae.gancho('gmBuild', 'abas.moldura', function (next) { const novo = !GM.built, r = next(); if (!novo) return r; try {
    const box = document.querySelector('#pause .pz-box'), partes = box.querySelector('.gm-tabs'); box.classList.add('ab'); partes.classList.add('ab-partes');
    const nav = document.createElement('nav'); nav.className = 'ab-abas'; nav.setAttribute('aria-label', 'Abas do menu');
    nav.innerHTML = AB.grupos.map(([k, n]) => '<button data-ab="' + k + '"><i><svg viewBox="0 0 24 24">' + AB.ic[k] + '</svg></i>' + n + '</button>').join(''); partes.before(nav);
    partes.querySelectorAll('[data-gt]').forEach(b => { const k = b.dataset.gt; if (AB.partes[k]) b.querySelector('span').textContent = AB.partes[k]; });
    nav.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => { const g = AB.grupos.find(q => q[0] === b.dataset.ab); gmShow(AB.ult[g[0]] || g[2][0]); });
    /* exportar e importar o herói mora no menu do Esc, em Configurações */
    const ex = document.getElementById('hero-exp'), io = ex && ex.closest('.wv-acts') && ex.closest('.wv-acts').parentNode, op = document.querySelector('#gm-body [data-pane="opts"]'); if (io && op && !io.dataset.pane) op.appendChild(io);
  } catch (e) { console.warn('abas', e); } return r; }, 90000);
  Nae.gancho('gmShow', 'abas.parte', function (next, tab) { const r = next(tab); try { const t = GM.tab, g = abGrupo(t); if (g) AB.ult[g[0]] = t;
    document.querySelectorAll('#pause [data-ab]').forEach(b => { const on = !!g && b.dataset.ab === g[0]; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    let n = 0; document.querySelectorAll('#pause .ab-partes [data-gt]').forEach(b => { const k = b.dataset.gt, dev = k === 'weaver', v = dev ? gmIsDev() : !!(g && g[2].length > 1 && g[2].includes(k)); b.style.display = v ? '' : 'none'; if (v) n++; }); const P = document.querySelector('#pause .ab-partes'); if (P) P.style.display = n ? '' : 'none';
    if (t === 'infl') { if (typeof gmHouses === 'function') gmHouses(); if (typeof reInfl === 'function') reInfl(); } } catch (e) { console.warn('abas', e); } return r; }, 90000);
  /* Q e E passam de medalhão em medalhão */
  if (typeof gmKey === 'function') Nae.gancho('gmKey', 'abas.qe', function (next, k, e) { if (GM.on && !EM.on && (k === 'q' || k === 'e') && e && !e.repeat) { const g = abGrupo(GM.tab), i = g ? AB.grupos.indexOf(g) : 0, q = AB.grupos[(i + (k === 'e' ? 1 : -1) + AB.grupos.length) % AB.grupos.length]; gmShow(AB.ult[q[0]] || q[2][0]); return true; } return next(k, e); }, 90000);

  /* ---------- o herói ao vivo ----------
     passa pelo mesmo caminho do desenho do mundo (heroSprite3D), então tudo que aparece no corpo aparece aqui; só a câmera,
     a luz e a pose parada são próprias. Cada quadro é desenhado uma vez e guardado enquanto nada muda. */
  const V = { on: false, k: '', f: [], cena: null, cam: null, cap: null, t0: 0, g0: 0, prox: 0, ult: -1, cv: null };
  const sv = u => u * u * (3 - 2 * u), pulso = (f, a, b, c, d) => f <= a || f >= d ? 0 : f < b ? sv((f - a) / (b - a)) : f > c ? sv((d - f) / (d - c)) : 1;
  function cenaViva() { if (V.cena) return; const sc = new THREE.Scene(); sc.environment = R3.scene.environment; sc.add(new THREE.AmbientLight(0xffffff, 0.1));
    const luz = (c, i, x, y, z, s) => { const l = new THREE.DirectionalLight(new THREE.Color(c), i); l.position.set(x, y, z); if (s) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -1.6, right: 1.6, top: 2.5, bottom: -0.4, near: 0.1, far: 20 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.01; } l.target.position.set(0, 1, 0); sc.add(l); sc.add(l.target); };
    luz('#ffe2b8', 1.45, -2.6, 3.6, 3.2, 1); luz('#86aaff', 1.5, 3.2, 2.6, -2.6); luz('#ffb060', 1.2, -3, 1.4, -2.2);
    V.cena = sc; V.cam = new THREE.PerspectiveCamera(21, AB.w / AB.h, 0.1, 40); V.cam.position.set(0, 1.05, 6.95); V.cam.lookAt(0, 0.93, 0); }
  Nae.gancho('applyPose', 'abas.vivo', function (next, R, Q, P, ph) { if (!V.cap || V.cap.ok) return next(R, Q, P, ph); const k = V.cap.q, q = JSON.parse(JSON.stringify(Q)), G0 = AB.gesto, f = k < AB.resp ? -1 : (k - AB.resp) / G0 * 16, r = k < AB.resp ? Math.sin(k / AB.resp * 2 * Math.PI) : Math.sin((k - AB.resp) / G0 * 4 * Math.PI) * 0.6, n = (o, c, i, d) => { if (o[c] && typeof o[c][i] === 'number') o[c][i] += d; else if (i == null) o[c] = (o[c] || 0) + d; };
    n(q, 'tl', null, 0.012 * r); n(q, 'aA', 1, 0.022 * r); n(q, 'aB', 1, 0.022 * r); n(q, 'aA', 2, 0.02 * r); n(q, 'ht', null, -0.02 * r);
    if (f >= 0) { const e = pulso(f, 0, 3, 5, 8), d = pulso(f, 5, 8, 10, 13), g = pulso(f, 8, 11, 12, 16), livre = V.cap.livre; n(q, 'hw', null, 0.95 * e - 0.8 * d); n(q, 'tw', null, 0.14 * e - 0.12 * d); n(q, 'ht', null, 0.05 * (e + d)); n(q, 'sway', null, 0.035 * e - 0.03 * d); if (livre) { n(q, 'aA', 0, 0.42 * g); n(q, 'aA', 2, 0.5 * g); n(q, 'wp', null, 0.75 * g); n(q, 'aB', 0, 0.1 * g); } else { n(q, 'tl', null, 0.02 * g); n(q, 'ht', null, 0.06 * g); } }
    const z = next(R, q, P, ph); if (R.chest) { const s = R.chest.scale; V.cap.esc = [R.chest, s.x, s.y, s.z]; s.set(s.x * (1 + 0.006 * r), s.y * (1 + 0.009 * r), s.z * (1 + 0.014 * r)); } return z; }, 95000);
  Nae.gancho('shoot3D', 'abas.vivo', function (next, R, dir, rx, gs) { const C = V.cap; if (!C) return next(R, dir, rx, gs); cenaViva(); const { renderer, W, H } = R3, sm = renderer.shadowMap, s0 = sm.enabled, t0 = sm.type; C.ok = 1;
    try { R.root.rotation.set(0, 0.35 + C.giro * Math.PI / 4, 0); R.root.position.set(0, 0, 0); R.root.updateMatrixWorld(true); const v = new THREE.Vector3(); let y = Infinity; for (const f of [R.LA.ft, R.LB.ft]) { f.getWorldPosition(v); y = Math.min(y, v.y); } R.root.position.y = -y + 0.045;
      for (const A of [R.A, R.B]) if (A && A.slv && typeof hangWorld === 'function') { hangWorld(A.slv, R, 0); A.slv.scale.set(1, 1, 1); } R.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      V.cena.add(R.root); R.root.updateMatrixWorld(true); sm.enabled = true; sm.type = THREE.PCFSoftShadowMap; renderer.setSize(AB.w, AB.h, false); renderer.render(V.cena, V.cam);
      const c = document.createElement('canvas'); c.width = AB.w; c.height = AB.h; c.getContext('2d').drawImage(renderer.domElement, 0, 0); C.img = c; return c;
    } finally { V.cena.remove(R.root); R.root.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); sm.enabled = s0; sm.type = t0; renderer.setSize(W, H, false); if (C.esc) C.esc[0].scale.set(C.esc[1], C.esc[2], C.esc[3]); } }, 95000);
  Nae.gancho('cache3', 'abas.vivo', function (next, key, make, who, rig) { if (!V.cap) return next(key, make, who, rig); return make(); }, 95000);
  function quadro(me, q) { const e = Object.assign({}, me, { dir: 1, walking: false, running: false, sit: null, downed: false, anim: null, hitAt: 0, fl: 0, rx: 0, ry: 0, _doll: 1, pkc: typeof packCodeOf === 'function' ? packCodeOf(me) : 0, sheaS: !!me.shea, idle: null }), P = heroPoseFor(e, performance.now());
    P.dir = 0; P.walk = -1; P.act = null; P.idle = null; P.sit = false; P.down = false; P.shea = me.shea ? 1 : undefined; if (me.wpn && WEAPONS[me.wpn] && me.wpn !== WPN_DEF[me.cls]) P.wpn = me.wpn; else if (me.wpn) P.wpn = undefined;
    V.cap = { q, giro: ((G.dollDir ?? 1) - 1 + 8) % 8, livre: !me.shea && me.cls !== 'archer' }; try { heroSprite3D(me.cls, me.skin, me.color, P); return V.cap.img || null; } finally { V.cap = null; } }
  function vivoLaco() { if (!V.on) return; const cv = V.cv, me = G.me; if (!cv || !cv.isConnected || !me) { vivoPara(); return; } if (!cv.offsetParent) { vivoPara(); return; }
    requestAnimationFrame(vivoLaco); const now = performance.now(), k = invqChave(me) + '|' + me.stb + '|' + me.color + '|' + (G.dollDir ?? 1) + '|' + (me.eqv || '') + (me.lost || ''); if (k !== V.k) { V.k = k; V.f = []; V.ult = -1; }
    let q; if (V.quieto) q = 0; else { if (!V.t0) { V.t0 = now; V.prox = now + 4500; } const total = AB.resp * AB.passo * 1.0; if (V.g0) { q = AB.resp + Math.floor((now - V.g0) / AB.passo); if (q >= AB.resp + AB.gesto) { V.g0 = 0; V.t0 = now; V.prox = now + 7000 + Math.random() * 5000; q = 0; } } else { const p = (now - V.t0) / (total * 3); q = Math.floor(p * AB.resp) % AB.resp; if (now > V.prox && q === 0) { V.g0 = now; q = AB.resp; } } }
    if (q === V.ult) return; let im = V.f[q]; if (!im) { try { im = V.f[q] = quadro(me, q); } catch (e) { if (!V.erro) { V.erro = 1; console.warn('herói ao vivo', e); } V.quieto = 1; return; } if (!im) return; } V.ult = q; const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0); }
  function vivoLiga(cv) { if (!cv.offsetParent && V.on && V.cv !== cv) return;   /* a tela do inventário se refaz mesmo escondida: não toma o herói da aba que está à vista */ V.cv = cv; V.ult = -1; if (V.on) return; V.on = true; V.t0 = V.g0 = 0; V.quieto = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0; requestAnimationFrame(vivoLaco); }
  function vivoPara() { V.on = false; V.f = []; V.k = ''; V.cv = null; }
  window.abVivo = V;
  Nae.gancho('invqDoll', 'abas.vivo', function (next, cv, me) { if (cv && cv.classList.contains('tb-vivo')) { vivoLiga(cv); return true; } return next(cv, me); }, 90000);

  /* ---------- a tela clássica ---------- */
  const limpo = s => String(s || '').replace(/<[^>]+>/g, '').replace(/^[\s\p{Extended_Pictographic}☀-➿️]+/u, '').trim();
  const ve = (nome, txt, dica) => { const i = document.getElementById('inv-info'); if (i) i.innerHTML = '<b>' + nome + '</b>' + (txt ? ': ' + txt : '') + '<br>' + (dica || ''); };
  window.abProt = function (me) { const Q = (typeof ivEu === 'function' && ivEu()) || G.eq || {}; if (typeof PCA === 'undefined') return 0; let s = 0; for (const e of PCA.esp) { const k = Q[e], p = k && PCA.p[k]; if (!p) continue; const d = Q.d && Q.d[k] != null ? Q.d[k] : 100; s += d <= 0 ? 0 : (PCA.prot && PCA.prot[k] != null ? PCA.prot[k] : PCA.mat[p[1]].prot) * (d < 25 ? 0.5 : 1); } return s / PCA.esp.length; };
  function prot(me) { const s = abProt(me); return s <= 0 ? 'nenhuma' : s < 0.13 ? 'baixa' : s < 0.27 ? 'média' : s < 0.4 ? 'alta' : 'muito alta'; }
  function estados(me) { const L = [], f = me.food ?? 100, a = me.water ?? 100; if (f < 45) L.push([1, f < 20 ? 'faminto' : 'com fome']); if (a < 45) L.push([1, a < 20 ? 'muita sede' : 'com sede']); if ((me.cold || 0) > 45) L.push([1, 'com frio']); if (me.infect) L.push([1, 'com febre']); if (me.sick > 0) L.push([1, 'enjoado']);
    try { let fer = 0, san = 0; for (const k of BODY_PARTS) { if (PART_STATE(me.body[k])) fer++; if (me.bleed && me.bleed[k] > 0) san++; } if (san) L.push([1, 'sangrando']); else if (fer) L.push([1, 'ferido']); } catch (e) { } if (!L.length) L.push([0, 'bem de saúde']); return L; }
  function monta(d, me) { const E = invqEstado(me), nomes = Object.fromEntries(INVQ.esp.concat(INVQ.baixo).map(q => [q[0], q[1]])), inv = document.getElementById('inv'); inv.classList.add('tb');
    /* janela da mochila: fica fora do que se redesenha */
    let bag = document.getElementById('tb-bag'); if (!bag) { bag = document.createElement('div'); bag.id = 'tb-bag'; bag.className = 'jan'; bag.innerHTML = '<h3>Mochila</h3><div class="mi"></div>'; inv.appendChild(bag); } const mi = bag.querySelector('.mi'), pk = document.getElementById('inv-pack'), gr = document.getElementById('inv-grid');
    if (gr && gr.parentNode !== mi) { if (pk) mi.appendChild(pk); mi.appendChild(gr); } const info = document.getElementById('inv-info'); if (info && info.parentNode === inv && inv.lastElementChild !== info) inv.appendChild(info);
    /* espaços do corpo */
    const cx = document.createElement('div'); cx.className = 'jan tb-eq'; cx.innerHTML = '<h3>Equipado</h3><div class="mi"><div class="tb-corpo"></div><div class="tb-ret"></div><div class="tb-cond"></div></div>'; const cp = cx.querySelector('.tb-corpo');
    const poe = (k, onde) => { let b = d.querySelector('.iq-s[data-iq="' + k + '"]'); if (!b) return; const s = E[k] || {}; b.classList.add('tb-s'); const i = b.querySelector(':scope>i'), txt = limpo(s.t); let tem = i.classList.contains('tem');
      if (k === 'principal' && me.cls === 'archer' && me.voc !== 0 && /arco/i.test(txt) && typeof miniTem === 'function' && miniTem('arm_bow')) { i.innerHTML = miniHTML('arm_bow'); i.className = tem = 'tem'; }
      if (k === 'secundaria' && me.cls === 'archer' && !s.vazio && !tem) { const w = invqArmaAtual(me), q = w && ((typeof vsArmaItem === 'function' && vsArmaItem(me, w)) || WEAPONS[w].k); if (q && miniTem(q)) { i.innerHTML = miniHTML(q); i.className = tem = 'tem'; } }
      if (!tem) { if (k === 'secundaria') { i.innerHTML = AB.escudo; if (/^escudo/i.test(txt)) i.className = tem = 'tem'; } else if (AB.vazio[k] && miniTem(AB.vazio[k])) i.innerHTML = miniHTML(AB.vazio[k]); }
      b.classList.toggle('vaz', !tem); b.classList.toggle('gasta', /quebrada|muito gasta/.test(txt)); b.setAttribute('aria-label', nomes[k] + ': ' + (txt || 'vazio'));
      const Q = (typeof ivEu === 'function' && ivEu()) || {}, guarda = tem && Q[k] && IVE.unicos.includes(k); if (guarda) { b.onclick = () => { Net.send({ t: 'eq', a: 'tira', s: k, i: 0 }); G.invqSel = null; }; b.oncontextmenu = ev => { ev.preventDefault(); ivEscolher(k, 0); }; }
      /* v1.376.1: a arma da mão se guarda com um clique, como qualquer peça; o botão direito escolhe outra */
      const daMao = k === 'principal' && !s.vazio && !!invqArmaAtual(me); if (daMao) { b.onclick = () => Net.send({ t: 'eq', a: 'tira', s: k, i: 0 }); b.oncontextmenu = ev => { ev.preventDefault(); if (typeof l29EscolheArma === 'function') l29EscolheArma(); }; }
      b.onmouseenter = () => ve(nomes[k], txt || 'vazio', daMao ? 'Clique para guardar na mochila; botão direito para escolher outra arma. G saca e guarda.' : guarda ? limpo(s.dica).replace(/Clique para escolher.*$/, '').trim() + ' Clique para guardar na mochila; botão direito para trocar.' : s.dica || ''); onde.appendChild(b); };
    for (const k of AB.corpo) poe(k, cp); { const v = document.createElement('div'); v.className = 'tb-meio'; cp.appendChild(v); poe('escondido', v); }
    const mun = typeof TIRO !== 'undefined' && TIRO[me.wpn] && TIRO[me.wpn].mun, pr = cp.querySelector('[data-iq="principal"]'); if (mun && pr) { const n = document.createElement('u'); n.className = 'tb-n'; n.textContent = (me.inv || {})[mun] || 0; pr.appendChild(n); }
    cx.querySelector('.tb-ret').innerHTML = [['Proteção', prot(me)], ...(typeof histConjunto === 'function' ? [['Conjunto', histConjunto((typeof ivEu === 'function' && ivEu()) || G.eq || {})]].filter(r => r[1]) : []), ['Carga', (typeof LOAD_BANDS !== 'undefined' && LOAD_BANDS[me.lb | 0] ? LOAD_BANDS[me.lb | 0].n : 'leve')], ['Ouro', (me.gold | 0).toLocaleString('pt-BR')]].map(q => '<div>' + q[0] + '<b>' + q[1] + '</b></div>').join('');
    cx.querySelector('.tb-cond').innerHTML = estados(me).map(q => '<span' + (q[0] ? ' class="m"' : '') + '>' + q[1] + '</span>').join('');
    /* a cena do herói */
    const cena = document.createElement('div'); cena.className = 'tb-cena'; const cv = document.createElement('canvas'); cv.width = AB.w; cv.height = AB.h; cv.className = 'tb-vivo'; cv.title = 'Clique para girar'; cv.onclick = () => { G.dollDir = ((G.dollDir ?? 1) + 1) % 8; }; cena.appendChild(cv); const bt = document.createElement('div'); bt.className = 'tb-bts'; d.querySelectorAll('.iq-doll .iq-btn').forEach(b => bt.appendChild(b)); cena.appendChild(bt);
    /* cinto, armas guardadas e ferramentas */
    const cin = document.createElement('div'); cin.className = 'jan tb-cin'; cin.innerHTML = '<h3>Cinto e ganchos</h3><div class="mi"></div>'; const cm = cin.querySelector('.mi'), Q = (typeof ivEu === 'function' && ivEu()) || {};
    for (const [k, n, sub] of [['cinto', 'Uso rápido', 'Alt + 1 a 4'], ['armas', 'Armas', 'no corpo'], ['ferr', 'Ferramentas', 'na cintura']]) { const b = d.querySelector('.iq-s[data-iq="' + k + '"]'); if (!b) continue; const l = document.createElement('div'); l.className = 'tb-fila'; l.innerHTML = '<span>' + n + '<small>' + sub + '</small></span>';
      b.querySelectorAll('[data-eqs]').forEach((c, i) => { const it = (Q[k] || [])[i], txt = limpo(c.textContent); c.classList.add('tb-s'); c.classList.toggle('vaz', !it); const q = /×\s*(\d+)\s*$/.exec(txt); if (q) c.insertAdjacentHTML('beforeend', '<u class="tb-n">' + q[1] + '</u>'); if (!c.querySelector('.mini')) c.classList.add('txt'); c.setAttribute('aria-label', n + ' ' + (i + 1) + ': ' + (it ? txt : 'vazio'));
        if (it) { c.onclick = ev => { ev.stopPropagation(); Net.send({ t: 'eq', a: 'tira', s: k, i }); G.invqSel = null; }; c.oncontextmenu = ev => { ev.preventDefault(); ivEscolher(k, i); }; }
        c.onmouseenter = ev => { ev.stopPropagation(); ve(n + ' ' + (i + 1), it ? txt : 'vazio', (limpo((E[k] || {}).dica) + (it ? ' Clique para guardar; botão direito para trocar.' : ' Clique para escolher.'))); }; l.appendChild(c); }); cm.appendChild(l); }
    const esc = document.getElementById('iq-escolha'), raro = d.querySelector('.iq-raro'); d.innerHTML = ''; d.append(cx, cena, cin); if (esc) { esc.className = 'tb-esco'; esc.removeAttribute('style'); d.appendChild(esc); } if (raro) d.appendChild(raro); d.classList.add('tb'); vivoLiga(cv);
    const alvo = k => { const e = k && typeof vsEspaco === 'function' ? (LOOT[k] && LOOT[k].pack ? 'mochila' : CLOAK_BY_ITEM[k] ? 'costas' : vsEspaco(me, k)) : null; inv.querySelectorAll('.alvo').forEach(z => z.classList.remove('alvo')); if (e) inv.querySelectorAll('.tb-s[data-iq="' + e + '"]' + (e === 'ferr' ? ',.tb-s[data-eqs="ferr"]' : '')).forEach(z => z.classList.add('alvo')); };
    if (!gr._tbAlvo) { gr._tbAlvo = 1; gr.addEventListener('dragstart', () => setTimeout(() => alvo(G.pc5Drag), 0)); document.addEventListener('dragend', () => alvo(null)); document.addEventListener('drop', () => setTimeout(() => alvo(null), 0)); } }
  Nae.gancho('invqTela', 'abas.classico', function (next, f) { const r = next(f); try { const d = document.getElementById('inv-eq'), me = G.me; if (d && me && !d.querySelector('.tb-corpo')) monta(d, me); else if (d && me) { const c = d.querySelector('.tb-cond'); if (c) c.innerHTML = estados(me).map(q => '<span' + (q[0] ? ' class="m"' : '') + '>' + q[1] + '</span>').join(''); } } catch (e) { console.warn('inventário clássico', e); } return r; }, 90100);
})();
