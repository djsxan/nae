/* Funções já migradas para o registro de ganchos (js/ganchos.js) não podem mais ser embrulhadas no estilo antigo
   (const velha = alvo; alvo = function …). Roda no tools/checar.sh. Ao migrar uma função, acrescente-a em MIGRADAS. */
const fs = require('fs'), path = require('path');
const MIGRADAS = ['velMenu', 'affTick', 'velTick', 'velMsg',
  /* 29/11: todas as funções que os arquivos do veludo e do afeto embrulhavam (tools/migrar-ganchos.js) */
  'af3Start', 'affBuild', 'affBuild2', 'affEnd', 'affFree', 'affLook', 'affMsg', 'affPairSprite', 'affPairSprite2', 'affPick', 'affPin', 'affPose', 'affRigOf', 'affSend', 'affSin', 'affStart', 'applyNpcRows', 'applySnapshot', 'buildPose', 'closeEmoteWheel', 'drawBath', 'drawHeroEntity', 'drawVlTrays', 'emoteList', 'empSay', 'furnX', 'handleMove', 'heroPoseFor', 'liftFloorName', 'luzInside', 'luzMapDraw', 'mNoble', 'mr2BmAnswer', 'pose3Key', 'progEvent', 'thNoblePost', 'updateLocal', 'updateNpcMotion', 'velHint', 'velNear', 'velNoblePost', 'velShowMenu', 'velSpawn', 'velStaffNear', 'velvetInterior', 'velvetUpper', 'visGone', 'vl4NN', 'vl4Tick', 'vl5Free', 'vl5GirlDo', 'vl5OfferFor', 'vl5ServeNext', 'vl6End', 'vl6Msg', 'vl6Rot', 'vl6Tick', 'vl7MercTick', 'vl8Bed', 'vl8Call', 'vlAllowed', 'vlBedOk', 'vlBooths', 'vlGuard', 'vlGuestsSpawn', 'vlInside', 'vlPost', 'vlRoomAt', 'vlUpGuard'];
const JS = path.resolve(__dirname, '../js');
let erros = 0;
for (const f of fs.readdirSync(JS).filter(x => x.endsWith('.js') && x !== 'ganchos.js')) {
  const L = fs.readFileSync(path.join(JS, f), 'utf8').split('\n');
  L.forEach((l, i) => { for (const a of MIGRADAS) { const re = new RegExp('(^|[^\\w$.])' + a + '\\s*=(?!=)'); if (re.test(l)) { erros++; console.log('EMBRULHO ANTIGO em função migrada: ' + a + ' em ' + f + ':' + (i + 1) + ' (use Nae.gancho)'); } } });
}
console.log('ganchos: ' + MIGRADAS.length + ' função(ões) migrada(s) (' + MIGRADAS.join(', ') + ') | embrulhos antigos: ' + erros);
process.exit(erros ? 1 : 0);
