/* v1.319.0: códigos do chat (1515OURO, 1515TORA, 1515MINERIO, 1515VIDA, 1515TEMPLO). Sai junto com js/codigos.js. */
const { carregarJogo } = require('../carregar-jogo');
const J = carregarJogo();
J.ctx.console = { log: (...a) => process.stdout.write(a.join(' ') + '\n'), warn: (...a) => process.stdout.write('AVISO ' + a.join(' ') + '\n'), error() { }, info() { }, debug() { } };
J.run(`(function () {
  const out = [], ok = (c, t) => out.push((c ? 'ok   ' : 'FAIL ') + t); try {
  const env = []; Net.toOne = (id, m) => env.push(m); Net.toAll = m => env.push(m); Net.toOthers = () => { }; initNpcs(); estateLoad();
  hostOnClient('C', { t: 'hello', name: 'Cora', cls: 'archer', lvl: 5, skin: '', ver: VERSION }); const p = S.players.C, diz = t => { env.length = 0; hostOnClient('C', { t: 'chat', text: t }); }, falou = () => env.some(m => m.t === 'chat' && m.name === 'Cora');
  let g = p.gold; diz('1515OURO 500'); ok(p.gold === g + 500 && !falou(), '1515OURO 500 soma 500 e não aparece no chat'); ok(env.some(m => m.t === 'stat' || m.t === 'me' || m.gold != null || (m.s && m.s.gold != null)), 'a bolsa na tela é atualizada');
  g = p.gold; diz('1515ouro 1.000'); ok(p.gold === g + 1000, 'aceita minúsculas e ponto de milhar'); g = p.gold; diz('1515OURO'); ok(p.gold === g && env.some(m => m.t === 'err' && /Diga quanto/.test(m.text)) && !falou(), 'sem valor: explica como usar');
  diz('1515OURO -50'); ok(p.gold === g, 'valor negativo não tira ouro'); diz('1515OURO 99999999999'); ok(p.gold === 1e7, 'para no teto de 10 milhões');
  const l = p.inv.log || 0, o = p.inv.ore || 0; diz('1515TORA 20'); ok(p.inv.log === l + 20, '1515TORA 20 dá 20 toras'); diz('1515MINERIO 15'); ok(p.inv.ore === o + 15, '1515MINERIO 15 dá 15 minérios'); diz('1515MINÉRIO 5'); ok(p.inv.ore === o + 20, 'com acento também');
  p.lost = LOST.armA | LOST.legL; p.pro = LOST.legL; p.body.torso = 20; p.bleed.torso = 2; p.hp = 5; p.infect = 1; diz('1515VIDA'); ok(p.hp === p.maxHp && p.lost === 0 && p.pro === 0 && BODY_PARTS.every(k => p.body[k] === 100 && !p.bleed[k]) && !p.infect, '1515VIDA: vida cheia, membros de volta, sem sangrar nem infecção');
  goDown(p, null); ok(!!p.downed, 'caído'); diz('1515TEMPLO'); ok(env.some(m => /1515VIDA/.test(m.text || '')), 'caído: o templo pede a vida antes'); diz('1515VIDA'); ok(!p.downed && p.hp === p.maxHp, '1515VIDA levanta quem está caído');
  Object.assign(p, { x: 300, y: 300, fl: 0, sit: 'c' }); diz('1515TEMPLO'); ok(dist(p.x, p.y, TEMPLE_SPAWN.x, TEMPLE_SPAWN.y) < 3 && !p.sit && env.some(m => m.t === 'tp'), '1515TEMPLO leva para a frente do templo');
  p.jailUntil = now_() + 60000; p.cell = 0; diz('1515TEMPLO'); ok(!(p.jailUntil > now_()) && dist(p.x, p.y, TEMPLE_SPAWN.x, TEMPLE_SPAWN.y) < 3, 'da cela também sai');
  diz('oi 1515OURO 5'); ok(falou(), 'conversa comum continua no chat'); diz('1515NAE'); ok(p.dev === true, '1515NAE continua valendo');
  } catch (e) { ok(false, 'erro: ' + e.stack); } console.log(out.join('\\n')); console.log('FALHAS: ' + out.filter(l => l.startsWith('FAIL')).length); })()`);
process.exit(0);
