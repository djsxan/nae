/* Etapa 8, entrega 4 (v1.400.0): camelo (Rustam, monta, galope −10%, alforje +50%, fôlego na areia, assusta cavalos a 6
   casas) e lhama de carga (Hano nas Américas, não se monta, segue o dono a passo, carga de 20 tipos, solta junto do cavalo). */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('WARN ' + a.map(x => x && x.stack ? x.stack.slice(0, 300) : x).join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t), msgs = [], sent = [];
  Net.toOne = (id, m) => { if (m && (m.t === 'err' || m.t === 'npc')) msgs.push(m.text); sent.push(m); }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } sys = t => msgs.push(t); tell = (p, t) => msgs.push(t);
  initNpcs(); estateLoad(); const L = cvRec(), st = cvEstabulo();
  hostOnClient('B', { t: 'hello', name: 'Brites', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const B = S.players.B; B.gold = 30000; Object.assign(B, { x: st.x, y: st.y, fl: 0 });
  /* 1. tabela e lojas */
  ok(CVRACA.camelo.preco === 700 && CVRACA.lhama.preco === 250 && Math.abs(CVRACA.camelo.galope - 0.9) < 1e-9 && CVRACA.camelo.alf === 1.5 && CVRACA.lhama.carga, 'camelo 700 (galope −10%, alforje +50%); lhama 250, só carga');
  cvMsg(B, { a: 'comprar', pel: 'camelo', raca: 'sela' }); ok(!Object.values(L.h).some(h => h.dono === estOwner(B)), 'não se compra um cavalo comum com a pelagem do camelo');
  sent.length = 0; cvPainel(B); const P = sent.find(m => m.t === 'cvpainel'); ok(P && !P.pel.camelo && !P.pel.lhama && P.pel.baio && !P.racas.camelo && !P.racas.lhama, 'o Estábulo não lista camelo nem lhama');
  const rn = { id: 'rs_merc', kind: 'rs_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.rs_merc = rn; const _rv = cvRustamVisita; cvRustamVisita = () => 'leste'; const s0 = L.seq; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'camelo' }); ok(L.seq === s0, 'no Extremo Oriente, sem camelo');
  cvRustamVisita = () => 'sul'; npcAction(B, { n: 'rs_merc', a: 'cvrustam', r: 'camelo' }); const hc = L.h['cv' + L.seq]; ok(hc && hc.raca === 'camelo' && hc.pel === 'camelo' && hc.est === 'estabulo', 'na Índia e Pérsia, o Rustam vende o camelo'); cvRustamVisita = _rv; delete S.npcs.rs_merc;
  const hn = { id: 'mar_merc', kind: 'mar_merc', x: B.x + 1, y: B.y, fl: 0 }; S.npcs.mar_merc = hn; const _hv = cvHanoVisita; cvHanoVisita = () => 'americas'; npcAction(B, { n: 'mar_merc', a: 'cvhano', r: 'lhama' }); const hl = L.h['cv' + L.seq]; ok(hl && hl.raca === 'lhama' && hl.pel === 'lhama', 'nas Américas, o Hano vende a lhama'); cvHanoVisita = _hv; delete S.npcs.mar_merc;
  ok(NPC_DIALOG.rs_merc.opts.some(o => o[1] && o[1].r === 'camelo') && NPC_DIALOG.mar_merc.opts.some(o => o[1] && o[1].r === 'lhama'), 'opções de compra no Rustam e no Hano');
  /* 2. soltos juntos: o camelo como montaria e a lhama de carga */
  Object.assign(B, { x: st.x, y: st.y }); cvMsg(B, { a: 'retirar', id: hc.id }); cvMsg(B, { a: 'retirar', id: hl.id });
  ok(hc.est === 'solto' && hl.est === 'solto', 'retirar a lhama não guarda o camelo: os dois ficam soltos'); ok(cvSolto(B) === hc && cvSoCarga(hl) && !cvSoCarga(hc), 'o animal de montar é o camelo; a lhama fica de fora');
  const rc = cvRt(hc); Object.assign(B, { x: rc.x + 0.5, y: rc.y }); cvMsg(B, { a: 'montar' }); ok(B.cav === hc.id, 'monta no camelo'); cvMsg(B, { a: 'desmontar' });
  /* 3. a lhama segue */
  const rl = cvRt(hl); Object.assign(rl, { x: B.x + 4, y: B.y }); S._cvLhT = now_(); B.fl = 0; let t = now_(); for (let k = 0; k < 10; k++) { t += 200; cvCargaTick(t); }
  const d1 = dist(rl.x, rl.y, B.x, B.y); ok(d1 < 3.2 && d1 >= CVLH.perto * 0.75, 'a lhama vem atrás do dono e para perto (' + d1.toFixed(2) + ')');
  Object.assign(rl, { x: B.x + 10, y: B.y }); S._cvLhT = t; cvCargaTick(t + 500); ok(rl.n === 2, 'longe, ela vem a trote');
  Object.assign(rl, { x: B.x + 30, y: B.y }); msgs.length = 0; cvCargaTick(t + 1000); ok(rl.n === 0 && msgs.some(t2 => /ficou para trás/.test(t2)), 'longe demais, ela fica e avisa');
  /* 4. carga */
  Object.assign(rl, { x: B.x + 1, y: B.y }); sent.length = 0; a26Msg(B, { a: 'a26ver', id: hl.id }); const A = sent.filter(m => m.t === 'a26').pop(); ok(A && A.cap === 20 && !L26.alf.carga_lhama && !hl.alf, 'a lhama leva 20 tipos, sem alforje (' + (A && A.cap) + ')');
  msgs.length = 0; B.inv.alforje_p = 1; a26Msg(B, { a: 'a26equipa', id: hl.id, k: 'alforje_p' }); ok(B.inv.alforje_p === 1 && msgs.some(t2 => /não usa alforje/.test(t2)), 'não aceita alforje');
  hc.alf = 'alforje_p'; hc.alfInv = {}; Object.assign(B, { x: rc.x + 0.5, y: rc.y }); sent.length = 0; a26Msg(B, { a: 'a26ver', id: hc.id }); const A2 = sent.filter(m => m.t === 'a26').pop(); ok(A2 && A2.cap === 12 && L26.alf.alforje_p.cap === 8, 'alforje pequeno no camelo: 12 tipos (' + (A2 && A2.cap) + ')');
  /* 5. o camelo assusta */
  const hcav = { id: 'cvz', dono: 'x', nome: 'Zé', pel: 'baio', raca: 'sela', est: 'solto', x: 0, y: 0, fol: 100, vida: 100, vinc: 0 }; L.h.cvz = hcav; const rz = cvRt(hcav); Object.assign(rz, { x: rc.x + 3, y: rc.y, st: 'ok' }); let assustou = 0; const _s = cvSusto; cvSusto = (h) => { if (h === hcav) assustou++; return false; };
  cvCargaTick(now_()); cvCargaTick(now_()); ok(assustou === 1, 'um cavalo a 3 casas do camelo sorteia o susto uma vez'); Object.assign(rz, { x: rc.x + 9 }); cvCargaTick(now_()); Object.assign(rz, { x: rc.x + 4 }); cvCargaTick(now_()); ok(assustou === 2, 'saiu e voltou: novo sorteio');
  Object.assign(rz, { x: rc.x + 8 }); rz.viuCam = null; cvCargaTick(now_()); ok(assustou === 2, 'a 8 casas, não'); cvSusto = _s; delete L.h.cvz;
  /* 6. areia e desenho */
  const i = Math.round(rc.y) * MAP_W + Math.round(rc.x), g = WORLD.ground[i]; WORLD.ground[i] = T.SAND; const kA = cvFolRaca(hc); WORLD.ground[i] = g; ok(Math.abs(kA - 1.15) < 1e-9, 'camelo: 15% mais fôlego na areia');
  ok(CAV.racas.camelo.corcova && CAV.racas.lhama.fitas && CAV.pelagens.camelo && typeof cavExtras === 'function' && HIST && CVRH.lhama.frase, 'desenho: corcova, fitas e carga; Enciclopédia');
  const bad = out.filter(l => l.startsWith('FAIL')); console.log(out.join('\\n')); console.log(bad.length ? '\\n' + bad.length + ' FALHA(S)' : '\\ntudo ok');
})();`);
