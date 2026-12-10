/* ============================================================
   VARINHAS (v1.288.0) — repaginada da magia, etapa 4: a madeira dá afinidade com um elemento e o núcleo muda o feitiço.
   · Madeira: +10 de força no elemento. Carvalho (Terra), Salgueiro (Água), Bétula (Ar), Oliveira (Luz), Pinheiro (Fogo).
   · Núcleo: pena de coruja (alcance +20%), escama de serpe (a Seta Arcana ricocheteia uma vez), fio de prata (recarga −15%),
     cristal (área +25%), resina (duração +30%).
   · Vale a varinha que está na mochila do mago (como antes). Na Arcanos & Varinhas dá para escolher a madeira (60 de ouro)
     e o núcleo (90 de ouro); a varinha comprada ou achada ainda vem sorteada. Varinhas antigas, de madeiras e núcleos que
     não existem mais, são convertidas uma vez, por sorteio.
   Onde cada núcleo age está em varMul: alcance (Seta Arcana, Chamas, Dissipar, Selo), recarga (todas as magias), área
   (magias combinadas de chão, Selo e o raio das reações entre elementos) e duração (as mesmas combinadas, Selo, Espelho
   Arcano e os estados que o mago causa).
   ============================================================ */
const VAR = { forca: 10, ouroMad: 60, ouroNuc: 90,
  mad: { 'Carvalho': 'earth', 'Salgueiro': 'water', 'Bétula': 'wind', 'Oliveira': 'holy', 'Pinheiro': 'fire' }, elNome: { earth: 'Terra', water: 'Água', wind: 'Ar', holy: 'Luz', fire: 'Fogo' },
  nuc: { 'pena de coruja': { k: 'alc', d: 'alcance +20% (Seta Arcana, Chamas, Dissipar e Selo)' }, 'escama de serpe': { k: 'ric', d: 'a Seta Arcana ricocheteia uma vez para outro inimigo' }, 'fio de prata': { k: 'rec', d: 'recarga −15% em todas as magias' }, 'cristal': { k: 'area', d: 'área +25% (combinadas de chão, Selo e reações)' }, 'resina': { k: 'dur', d: 'duração +30% (combinadas de chão, Selo, Espelho e estados)' } },
  mul: { alc: 1.2, rec: 0.85, area: 1.25, dur: 1.3 } };
function varDe(p) { return p && typeof wandBonus === 'function' ? wandBonus(p) : null; }
function varEl(p) { const I = varDe(p); return I ? VAR.mad[I.w] || null : null; }
function varNuc(p) { const I = varDe(p), N = I && VAR.nuc[I.c]; return N ? N.k : null; }
function varMul(p, asp) { return varNuc(p) === asp ? VAR.mul[asp] : 1; }
function varTxt(I) { const el = VAR.mad[I.w], N = VAR.nuc[I.c]; return I.w + (el ? ' (' + VAR.elNome[el] + ' +' + VAR.forca + ' de força)' : '') + ', núcleo de ' + I.c + (N ? ' (' + N.d + ')' : ''); }

/* ---------------- ANFITRIÃO ---------------- */
function varMigra(p) { const I = p && p.wandInfo; if (!I) return; const M = Object.keys(VAR.mad), N = Object.keys(VAR.nuc); let mudou = false; if (!VAR.mad[I.w]) { I.w = M[Math.floor(Math.random() * M.length)]; mudou = true; } if (!VAR.nuc[I.c]) { I.c = N[Math.floor(Math.random() * N.length)]; mudou = true; }
  if (mudou) { I.dmg = 0; I.mp = 0; if (varDe(p)) tell(p, '🪄 As varinhas mudaram: agora a madeira dá afinidade com um elemento e o núcleo muda o feitiço. A sua virou ' + varTxt(I) + '. Na Arcanos & Varinhas dá para trocar a madeira e o núcleo.'); } }
function varLoja(p, m, say) { const k = wandOf(p); if (m.a === 'varver') { const I = varDe(p); say(I ? 'A sua varinha: ' + varTxt(I) + '. Troco a madeira por ' + VAR.ouroMad + ' de ouro e o núcleo por ' + VAR.ouroNuc + '.' : 'Você não tem varinha. Compre uma no balcão e eu ajusto a madeira e o núcleo para você.'); return; }
  if (!k || p.cls !== 'mage') { say('Preciso da sua varinha na mão para trabalhar nela.'); return; } if (!p.wandInfo || p.wandInfo.k !== k) p.wandInfo = wandRoll(k); const I = p.wandInfo;
  if (m.a === 'varmad') { const w = String(m.k || ''); if (!VAR.mad[w]) return; if (I.w === w) { say('A sua varinha já é de ' + w + '.'); return; } if (!canPay(p, VAR.ouroMad)) { say('Trocar a madeira custa ' + VAR.ouroMad + ' de ouro.'); return; } payCity(p, VAR.ouroMad); I.w = w; sendStat(p); say('Pronto: madeira de ' + w + '. Você sente o elemento ' + VAR.elNome[VAR.mad[w]] + ' responder mais fácil (+' + VAR.forca + ' de força).'); return; }
  if (m.a === 'varnuc') { const c = String(m.k || ''); if (!VAR.nuc[c]) return; if (I.c === c) { say('O núcleo já é de ' + c + '.'); return; } if (!canPay(p, VAR.ouroNuc)) { say('Trocar o núcleo custa ' + VAR.ouroNuc + ' de ouro.'); return; } payCity(p, VAR.ouroNuc); I.c = c; sendStat(p); say('Pronto: núcleo de ' + c + ': ' + VAR.nuc[c].d + '.'); return; } }
if (typeof Nae !== 'undefined' && typeof S !== 'undefined') {
  if (typeof elemStrength === 'function') Nae.gancho('elemStrength', 'varinhas.madeira', function (next, p, el) { return next(p, el) + (varEl(p) === el ? VAR.forca : 0); }, 39410);
  if (typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'varinhas.ola', function (next, from, m) { const r = next(from, m); if (m && m.t === 'hello') { const p = S.players[from]; if (p) try { varMigra(p); sendStat(p); } catch (e) { } } return r; }, 39410);
  if (typeof npcAction === 'function') Nae.gancho('npcAction', 'varinhas.loja', function (next, p, m) { if (m && m.n === 'st_arcane' && (m.a === 'varver' || m.a === 'varmad' || m.a === 'varnuc')) { const sn = S.npcs.st_arcane; if (!sn || sn.dead || dist(p.x, p.y, sn.x, sn.y) > 4.5) { tell(p, 'Chegue mais perto para conversar.'); return; } try { varLoja(p, m, text => Net.toOne(p.id, { t: 'npc', n: 'st_arcane', text })); } catch (e) { console.warn('varinhas', e); } return; } return next(p, m); }, 39410);
  /* cristal e resina nas combinadas de chão: aumenta o raio e o tempo do campo que acabou de nascer */
  if (typeof comboSkill === 'function') Nae.gancho('comboSkill', 'varinhas.campo', function (next, p, msg) { const antes = new Set(S.cfields || []), r = next(p, msg); try { const ka = varMul(p, 'area'), kd = varMul(p, 'dur'), now = now_(); if (ka > 1 || kd > 1) for (const f of S.cfields || []) if (!antes.has(f) && f.by === p.id && !f.varOk) { f.varOk = 1; if (ka > 1 && f.r) f.r *= ka; if (kd > 1 && f.until > now) f.until = now + (f.until - now) * kd; } } catch (e) { } return r; }, 39320);
}

/* ---------------- CLIENTE ---------------- */
function varDeC(me) { const I = me && me.wi; return I && me.inv && me.inv[I.k] > 0 ? I : null; }
function varElC(me) { const I = varDeC(me); return I ? VAR.mad[I.w] || null : null; }
function varNucC(me) { const I = varDeC(me), N = I && VAR.nuc[I.c]; return N ? N.k : null; }
if (typeof NPC_DIALOG !== 'undefined' && NPC_DIALOG.st_arcane && NPC_DIALOG.st_arcane.opts) { const O = NPC_DIALOG.st_arcane.opts; O.push(['🪄 Minha varinha: o que ela faz?', { a: 'varver' }]); for (const w in VAR.mad) O.push(['Madeira de ' + w + ' (' + VAR.elNome[VAR.mad[w]] + ' +' + VAR.forca + ') — ' + VAR.ouroMad + ' ouro', { a: 'varmad', k: w }]); for (const c in VAR.nuc) O.push(['Núcleo de ' + c + ': ' + VAR.nuc[c].d + ' — ' + VAR.ouroNuc + ' ouro', { a: 'varnuc', k: c }]); }
