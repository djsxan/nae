/* Diagnóstico da sessão: o botão "Copiar diagnóstico" do menu Esc junta versão, papel (anfitrião/convidado), conexão
   (direta ou pelo TURN), latência média e máxima, FPS médio, duração, jogadores no pico e os erros do console, num texto
   para colar no relatório. Carregado logo depois do ganchos.js, para pegar os erros desde o começo. Só observa: não muda o jogo. */
const DIAG = { t0: 0, lat: [], fps: [], peak: 0, errs: {}, nErr: 0, via: '?', dpT: 0, lost: 0 };
function diagErr(t) { t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 140); if (!t) return; DIAG.nErr++; DIAG.errs[t] = (DIAG.errs[t] || 0) + 1; }
(function () { const ce = console.error; console.error = function (...a) { try { diagErr(a.map(x => x && x.message ? x.message : typeof x === 'object' ? (() => { try { return JSON.stringify(x); } catch (e) { return String(x); } })() : String(x)).join(' ')); } catch (e) { } return ce.apply(this, a); };
  if (typeof addEventListener === 'function') { addEventListener('error', e => diagErr('erro: ' + (e.message || '') + (e.filename ? ' (' + String(e.filename).split('/').pop() + ':' + e.lineno + ')' : '')));
    addEventListener('unhandledrejection', e => diagErr('promessa: ' + (e.reason && e.reason.message || e.reason))); } })();
/* tipo de conexão de um canal do PeerJS: host/srflx = direta, relay = TURN */
async function diagVia(c) { const pc = c && (c.peerConnection || c._pc); if (!pc || !pc.getStats) return '?'; const st = await pc.getStats(); let r = '?';
  st.forEach(x => { if (x.type === 'candidate-pair' && x.state === 'succeeded' && (x.nominated || x.selected)) { const l = st.get(x.localCandidateId), rm = st.get(x.remoteCandidateId);
    if (l) r = (l.candidateType === 'relay' || (rm && rm.candidateType === 'relay') ? 'TURN' : 'direta') + ' (' + l.candidateType + '/' + (l.protocol || '?') + ')'; } }); return r; }
async function diagViaAll() { try { if (typeof Net === 'undefined') return; if (!Net.isHost) { DIAG.via = await diagVia(Net.hostRel); return; }
  const L = []; for (const id in (Net.rel || {})) { const p = typeof S !== 'undefined' && S.players && S.players[id]; L.push((p ? p.name : id) + ': ' + await diagVia(Net.rel[id])); } DIAG.via = L.length ? L.join('; ') : 'sem convidados'; } catch (e) { } }
const diagOn = () => typeof G !== 'undefined' && G.started && G.me && typeof WN !== 'undefined' && WN.inWorld;
setInterval(() => { if (!diagOn()) return; const now = Date.now(); if (!DIAG.t0) DIAG.t0 = now; const warm = now - DIAG.t0 < 15000;   /* os primeiros 15 s são carga: FPS e latência não contam */
  if (typeof document === 'undefined' || !document.hidden) { if (G.fps > 0 && !warm) DIAG.fps.push(G.fps); }
  const n = Net.isHost && typeof S !== 'undefined' && S.players ? Object.keys(S.players).length : new Set(Object.keys(G.players || {}).concat([String(G.myId)])).size; if (n > DIAG.peak) DIAG.peak = n;
  if (now >= (DIAG.nextP || 0)) { DIAG.nextP = now + 5000; if (Net.isHost) { if (typeof S !== 'undefined') for (const id in S.players) { const p = S.players[id]; if (id !== Net.myId && p.ping != null && !warm) DIAG.lat.push(p.ping); } }
    else { if (DIAG.dpT) DIAG.lost++; DIAG.dpT = now; Net.send({ t: 'dping', t0: now }); } }
  if (DIAG.fps.length > 7200) DIAG.fps.splice(0, 3600); if (DIAG.lat.length > 4000) DIAG.lat.splice(0, 2000); }, 1000);
setInterval(() => { if (diagOn()) diagViaAll(); }, 15000);
/* resposta do anfitrião ao dping (chamado pelo game.js) */
function diagPong(m) { if (!isFinite(m.t0) || m.t0 !== DIAG.dpT) return; if (m.t0 - DIAG.t0 >= 15000) DIAG.lat.push(Math.max(0, Date.now() - m.t0)); DIAG.dpT = 0; }
function diagText() { const avg = a => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null, mx = a => a.length ? Math.round(Math.max(...a)) : null;
  const dur = DIAG.t0 ? Math.round((Date.now() - DIAG.t0) / 60000) : 0, host = typeof Net !== 'undefined' && Net.isHost;
  const errs = Object.entries(DIAG.errs).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, n]) => '  - ' + (n > 1 ? n + 'x ' : '') + t);
  return ['DIAGNÓSTICO NAE (' + new Date().toLocaleString('pt-BR') + ')',
    'Jogador: ' + (G.me ? G.me.name : '?') + ' · versão ' + (typeof VERSION !== 'undefined' ? VERSION : '?'),
    'Papel: ' + (host ? 'anfitrião' : 'convidado') + (typeof RLM !== 'undefined' && RLM.code ? ' · reino ' + RLM.code : ''),
    'Conexão: ' + DIAG.via,
    'Latência' + (host ? ' (dos convidados)' : '') + ': média ' + (avg(DIAG.lat) ?? '-') + ' ms · máxima ' + (mx(DIAG.lat) ?? '-') + ' ms · ' + DIAG.lat.length + ' medidas' + (DIAG.lost ? ' · ' + DIAG.lost + ' sem resposta' : ''),
    'FPS médio: ' + (avg(DIAG.fps) ?? '-') + (DIAG.fps.length ? ' · abaixo de 30 em ' + Math.round(100 * DIAG.fps.filter(x => x < 30).length / DIAG.fps.length) + '% do tempo' : ''),
    'Duração: ' + dur + ' min · jogadores no pico: ' + DIAG.peak,
    'Erros do console: ' + (DIAG.nErr ? DIAG.nErr : 'nenhum')].concat(errs).join('\n'); }
async function diagCopy() { await diagViaAll(); const t = diagText();
  try { await navigator.clipboard.writeText(t); if (typeof showToast === 'function') showToast('Diagnóstico copiado: cole no relatório.'); return; } catch (e) { }
  /* sem área de transferência: mostra o texto selecionado para Ctrl+C */
  let d = document.getElementById('diag-box'); if (d) d.remove(); d = document.createElement('div'); d.id = 'diag-box';
  d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';
  d.innerHTML = '<div style="background:#1f1913;color:#ece2cf;border:1px solid #6b5d4d;border-radius:10px;padding:14px;width:min(560px,92vw)"><div style="margin-bottom:8px">Selecione e copie (Ctrl+C):</div><textarea style="width:100%;height:240px;font:12px monospace;background:#15110d;color:#ece2cf;border:1px solid #3a2f24"></textarea><button style="margin-top:8px">Fechar</button></div>';
  document.body.appendChild(d); const ta = d.querySelector('textarea'); ta.value = t; ta.focus(); ta.select(); d.querySelector('button').onclick = () => d.remove(); }
