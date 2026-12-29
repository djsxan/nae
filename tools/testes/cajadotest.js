/* v1.433: empunhar outra arma não faz a da vocação sumir; Q/E e G sacam com um toque */
const { carregarJogo } = require('../carregar-jogo'); const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn(...a) { process.stdout.write('AVISO ' + a.join(' ') + '\n'); }, error(...a) { process.stdout.write('FAIL console.error ' + a.join(' ') + '\n'); }, info() { }, debug() { } };
J.run(`(function () { const ok = (c, t) => console.log((c ? 'ok   ' : 'FAIL ') + t); try { Net.toOne = () => { }; Net.toAll = () => { }; Net.toOthers = () => { }; try { Net.myId = 'HOST'; } catch (e) { } initNpcs(); estateLoad();
  const entra = (id, cls) => { hostOnClient(id, { t: 'hello', name: id, cls, lvl: 10, voc: 1, skin: '', uid: id + '123', ver: VERSION }); const p = S.players[id]; Object.assign(p, { atk: null, downed: false, sheT: 0 }); return p; }, vai = (p, m) => { p.atk = null; p.sheT = 0; p.useT = 0; hostOnClient(p.id, m); };
  const M = entra('Lia', 'mage'); M.inv = { wp_katana: 1 }; ivRec(M); M.eq.armas = [];
  vai(M, { t: 'wpn', k: 'katana' }); ok(wpnKey(M) === 'katana', 'o Mago empunha a katana'); ok(M.eq.armas.includes('staff'), 'o cajado fica preso ao corpo, à vista'); ok(!vsLivre(M).wp_katana, 'a katana sai da grade da mochila');
  vai(M, { t: 'wpn' }); ok(wpnKey(M) === 'staff' && M.eq.armas.includes('katana'), 'O troca de volta: cajado na mão, katana no corpo'); vai(M, { t: 'wpn' }); ok(wpnKey(M) === 'katana' && M.eq.armas.includes('staff'), 'e de novo');
  vai(M, { t: 'wpn', k: 'staff' }); ivRec(M); vai(M, { t: 'eq', a: 'tira', s: 'principal', i: 0 }); ok(maoVazia(M) && M.inv.voc_staff === 1, 'cajado guardado na mochila');
  vai(M, { t: 'wpn', k: 'katana' }); ok(wpnKey(M) === 'katana' && !maoVazia(M) && !M.inv.voc_staff && ivRec(M).armas.includes('staff'), 'empunhar a katana com o cajado na mochila: ele vai para o corpo, não some');
  const N = entra('Bia', 'mage'); N.inv = { wp_katana: 1, wp_mace: 1, wp_spear: 1, wp_dagger: 1 }; ivRec(N); N.eq.armas = ['mace', 'spear', 'dagger']; vai(N, { t: 'wpn', k: 'katana' }); ok(N.eq.armas.length === 3 && N.eq.armas[0] === 'staff', 'espaços cheios: o cajado tem lugar'); ok(vsLivre(N).wp_dagger === 1, 'e a adaga volta para a mochila');
  const K = entra('Kael', 'knight'); K.inv = { wp_mace: 1 }; ivRec(K); K.eq.armas = []; vai(K, { t: 'wpn', k: 'mace' }); ok(ivRec(K).armas.includes('sword'), 'Cavaleiro: a espada também fica no corpo');
  } catch (e) { console.log('FAIL exceção: ' + e.stack); } })();`);
