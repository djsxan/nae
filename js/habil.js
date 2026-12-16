// ============================================================
//  HABILIDADES (lista 42, 16/12): a aba Habilidades num formato só. Uma linha por arma, as magias, a defesa, o corpo, a
//  sobrevivência e os ofícios: ícone, nome, nível, barra e a porcentagem do que a habilidade melhora. Os ofícios saem da
//  Jornada e das Receitas: passam a existir só aqui.
// ============================================================
const HAB = {
  grupos: [
    ['Armas', '⚔', ['sword', 'waraxe', 'mace', 'bow', 'besta', 'canhao', 'dagger', 'greatsword', 'halberd', 'spear', 'staff', 'fist']],
    ['Magias', '✦', ['intel', 'magic', 'el_fire', 'el_water', 'el_wind', 'el_earth', 'el_holy']],
    ['Defesa', '🛡', ['parry', 'dodge', 'vigor']], ['Corpo', '🏃', ['run', 'breath']], ['Sobrevivência', '🏕', ['skin', 'cook', 'aid']]],
  /* ícone: miniatura do item (i) ou sinal (s); oq = o que a porcentagem melhora */
  ic: { sword: ['wp_sword', 'dano'], waraxe: ['wp_waraxe', 'dano'], mace: ['wp_mace', 'dano'], bow: ['bow', 'dano', '🏹'], besta: ['wp_besta', 'dano', '🏹'], canhao: ['wp_canhao', 'dano', '💥'], dagger: ['wp_dagger', 'dano'], greatsword: ['wp_greatsword', 'dano'], halberd: ['wp_halberd', 'dano'], spear: ['wp_spear', 'dano'], staff: ['wp_staff', 'dano'], fist: ['', 'dano', '👊'],
    intel: ['book', 'dano das magias', '📖'], magic: ['wand_arcane', 'dano'], el_fire: ['', 'fogo', '🔥'], el_water: ['', 'alcance', '💧'], el_wind: ['', 'distância', '🌬'], el_earth: ['', 'flores', '🌿'], el_holy: ['', 'cura', '☀'],
    parry: ['', 'defesa', '🛡'], dodge: ['', 'fôlego poupado', '🤸'], vigor: ['', 'vida', '❤'], run: ['', 'estamina', '🏃'], breath: ['', 'volta do fôlego', '💨'], skin: ['', 'achados', '🦌'], cook: ['cookedmeat', 'saciedade', '🍖'], aid: ['ointment', 'cura', '✚'] },
  /* ofícios: o efeito de verdade de cada nível, comparado com o nível 1 */
  of: { lenhador: ['axe', 'mais rápido', l => 6 * (l - 1)], minerador: ['pickaxe', 'mais rápido', l => 6 * (l - 1)], herbalista: ['sickle', 'mais rápido', l => 6 * (l - 1)], artesao: ['hardwood', 'por turno', l => 20 * (l - 1), '🪚'], ferreiro: ['ore', 'peça fina', l => 5 * l, '🔨'], comerciante: ['', 'por turno', l => 20 * (l - 1), '⚖'], mensageiro: ['', 'por entrega', null, '✉'], biscateiro: ['', 'por bico', l => Math.round(100 * (l - 1) / 11), '🧹'] } };
function habIc(k, s) { return '<i class="hb-ic">' + (k && typeof miniTem === 'function' && miniTem(k) ? miniHTML(k) : s || (LOOT[k] && LOOT[k].icon) || '•') + '</i>'; }
function habLinha(o) { return '<div class="hb-l' + (o.n ? '' : ' zero') + '" title="' + String(o.d || '').replace(/"/g, '&quot;') + '">' + habIc(o.i, o.s) + '<span class="hb-n">' + o.nome + '</span><b class="hb-v">' + o.n + '</b><div class="hb-b"><i style="width:' + o.w + '%"></i></div><span class="hb-p">' + (o.p == null ? '' : '<b>+' + String(o.p).replace('.', ',') + '%</b> ') + o.oq + '</span></div>'; }
function habHtml() { const me = G.me; if (!me) return ''; let h = '<div class="hb-g">';
  for (const [g, s, L] of HAB.grupos) { const ks = L.filter(k => USE[k]); if (!ks.length) continue; h += '<section class="hb-s"><h4>' + s + ' ' + g + '</h4>' + ks.map(k => { const l = useLvl(me, k), I = HAB.ic[k] || ['', '']; return habLinha({ i: I[0], s: I[2], nome: USE[k].name, n: l, w: l, p: Math.round(useBonus(me, k) * 1000) / 10, oq: I[1], d: USE[k].desc }); }).join('') + '</section>'; }
  h += '<section class="hb-s"><h4>⚒ Ofícios</h4>' + Object.keys(PROFS).map(k => { const xp = (me.prof || {})[k] || 0, l = profLv(xp), a = 25 * (l - 1) ** 2, b = 25 * l ** 2, I = HAB.of[k] || ['', '']; return habLinha({ i: I[0], s: I[3], nome: PROFS[k], n: l, w: l >= 10 ? 100 : Math.round((xp - a) / (b - a) * 100), p: I[2] ? I[2](l) : null, oq: I[1], d: l >= 10 ? 'Nível máximo.' : 'Faltam ' + Math.ceil(b - xp) + ' de prática para o nível ' + (l + 1) + '.' }); }).join('') + '</section>';
  return h + '</div><div class="gp-note">As habilidades vão de 0 a 100 e sobem conforme você usa: no 100, +15% no que cada uma melhora. Os ofícios vão de 1 a 10 e sobem trabalhando; a barra deles mostra quanto falta para o próximo nível. Passe o mouse para ver o que faz subir.</div>'; }
if (typeof document !== 'undefined' && typeof G !== 'undefined') {
  useHtml = habHtml;
  /* os ofícios ficam só aqui: saem da Jornada (a reputação continua lá) e das Receitas */
  const corta = h => String(h).replace(/<div class="gp-sub">(Seus ofícios|Ofícios)<\/div><div class="jb-profs">[\s\S]*?<\/i><\/div><\/div>(?!<div><span>)/, '');
  if (typeof profsHtml === 'function') { const _ph = profsHtml; profsHtml = function () { return corta(_ph.apply(this, arguments)); }; }
  if (typeof gmCraftHtml === 'function') { const _gc = gmCraftHtml; gmCraftHtml = function () { return corta(_gc.apply(this, arguments)); }; }
  if (typeof l25ProfHtml === 'function') l25ProfHtml = () => '';
  { const s = document.createElement('style'); s.textContent = '.hb-g{columns:2 400px;column-gap:26px}.hb-s{break-inside:avoid;margin:0 0 14px}.hb-s h4{margin:0 0 4px;padding-bottom:3px;border-bottom:1px solid rgba(201,162,74,.35);color:#e8c870;font:700 15px Cinzel,serif}.hb-l{display:grid;grid-template-columns:34px minmax(84px,1fr) 30px minmax(50px,1.1fr) minmax(118px,auto);align-items:center;gap:8px;min-height:36px;padding:1px 4px;border-radius:6px;font-size:14px}.hb-l:hover{background:rgba(201,162,74,.12)}.hb-ic{width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:19px;border:1px solid #5a4424;border-radius:6px;background:#1c150e;overflow:hidden}.hb-ic>*{max-width:30px;max-height:30px}.hb-v{text-align:right;color:#f0e0b0;font-size:15px}.hb-b{height:8px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden}.hb-b i{display:block;height:100%;background:linear-gradient(90deg,#8a6a2a,#e8c45a)}.hb-p{font-size:12.5px;color:#b8a888}.hb-p b{color:#9ad07a}.hb-l.zero .hb-n,.hb-l.zero .hb-v{opacity:.6}@media(max-width:560px){.hb-l{grid-template-columns:34px 1fr 28px}.hb-b{grid-column:2/4}.hb-p{grid-column:2/4}}'; document.head.appendChild(s); }
}
