// ============================================================
//  REDE LISA (lista 33, v1.321.0) — para quem joga no reino de outra pessoa
//  · Cada retrato do mundo leva número e a hora do anfitrião: o que chega fora de ordem é jogado fora (os bonecos voltavam
//    um passo) e o movimento é montado pela hora em que aconteceu, não pela hora em que chegou. Uma travada na tela do
//    anfitrião ou um atraso na internet deixa de virar tranco.
//  · A folga da suavização se ajusta à conexão de cada um: 110 ms numa conexão boa, até 320 ms numa irregular.
//  · A cópia do mundo (para reabrir o reino depois) vai comprimida, aos poucos e só quando mudou.
//  · Conexão ruim aparece num aviso pequeno, com o tempo de resposta e se passa pelo servidor intermediário.
// ============================================================
const REDE = { folga: 110, folgaMax: 320, margem: 25, jan: 60, copiaMs: 120000, pedaco: 12000, pausa: 60, avisa: 220, q: -1, min: null, lates: [], velhos: 0, folgaAt: 110 };
function redeZera() { REDE.q = -1; REDE.min = null; REDE.lates = []; REDE.folgaAt = REDE.folga; }
/* devolve a hora local do retrato, ou null se ele é velho */
function redeHora(m, now) { if (m.h == null) return now; if (m.q <= REDE.q && REDE.q - m.q < 600) { REDE.velhos++; if (REDE.min != null) { REDE.lates.push(Math.min(150, Math.max(0, now - m.h - REDE.min))); if (REDE.lates.length > REDE.jan) REDE.lates.shift(); } return null; } if (m.q < REDE.q) redeZera(); REDE.q = m.q; const off = now - m.h; if (REDE.min == null || Math.abs(off - REDE.min) > 5000) { REDE.min = off; REDE.lates = []; } else REDE.min = Math.min(off, REDE.min + 0.25);   /* o menor atraso visto; sobe devagar para acompanhar uma rota que piorou */
  const L = REDE.lates; L.push(off - REDE.min); if (L.length > REDE.jan) L.shift(); const s = L.slice().sort((a, b) => a - b), alvo = Math.max(REDE.folga, Math.min(REDE.folgaMax, 85 + s[Math.max(0, s.length - 2)]   /* o segundo maior atraso recente: um soluço isolado não conta */ + REDE.margem)); REDE.folgaAt += (alvo - REDE.folgaAt) * (alvo > REDE.folgaAt ? 0.12 : 0.02); if (typeof G !== 'undefined') G.interpMs = REDE.folgaAt; return m.h + REDE.min; }
if (typeof applySnapshot === 'function' && typeof Nae !== 'undefined') Nae.gancho('applySnapshot', 'rede.ordem', function (next, m, now) { if (typeof Net === 'undefined' || Net.isHost || !m) return next(m, now); const t = redeHora(m, now); if (t == null) return; return next(m, t); }, 42000);

/* cópia do mundo: comprimida e aos poucos */
const redeZip = () => typeof CompressionStream !== 'undefined' && typeof Response !== 'undefined' && typeof Blob !== 'undefined';
async function redeFecha(txt) { const b = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
async function redeAbre(d) { const s = atob(d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
async function redeCopia() { if (typeof Net === 'undefined' || !Net.isHost || Net.offline || REDE.mandando) return; const ids = Object.keys(Net.rel || {}).filter(id => Net.rel[id].open); if (!ids.length) return; if (!redeZip()) { worldBroadcast(); return; }
  REDE.mandando = 1; try { if (S.wid && typeof worldTouch === 'function') worldTouch(S.wid, S.wname, (S.players[Net.myId] || {}).name || '', true); const txt = JSON.stringify(worldSnap(), (k, v) => k === 'log' ? undefined : v), novos = ids.filter(id => (REDE.tem || {})[id] !== txt.length + ':' + txt.slice(-200)); if (!novos.length) return;
    const d = await redeFecha(txt), n = Math.ceil(d.length / REDE.pedaco), id = Date.now(); for (let i = 0; i < n; i++) { for (const p of novos) { const c = Net.rel[p]; if (c && c.open) c.send({ t: 'wsp', id, i, n, z: 1, d: d.slice(i * REDE.pedaco, (i + 1) * REDE.pedaco) }); } if (i < n - 1) await new Promise(r => setTimeout(r, REDE.pausa)); }
    REDE.tem = {}; for (const p of ids) REDE.tem[p] = txt.length + ':' + txt.slice(-200); } catch (e) { console.warn('cópia do mundo', e); } finally { REDE.mandando = 0; } }

/* v1.416.1: quem entra recebe a primeira cópia em 15 s (antes só na volta dos 2 minutos: se o anfitrião saísse antes, o convidado ficava sem o mundo) */
if (typeof Nae !== 'undefined' && typeof hostOnClient === 'function') Nae.gancho('hostOnClient', 'rede.copiaCedo', function (next, from, m) { const r = next(from, m); try { if (m && m.t === 'hello' && from !== Net.myId && typeof setTimeout === 'function') setTimeout(() => { try { redeCopia(); } catch (e) { } }, 15000); } catch (e) { } return r; }, 99980);

/* aviso de conexão ruim (convidado) */
if (typeof document !== 'undefined' && typeof setInterval === 'function' && typeof DIAG !== 'undefined') setInterval(() => { try { let el = document.getElementById('rede-av'); const L = DIAG.lat.slice(-4), ms = L.length >= 2 ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : 0, ruim = typeof Net !== 'undefined' && !Net.isHost && G.started && (ms > REDE.avisa || REDE.folgaAt > 260);
    if (!ruim) { if (el) el.remove(); return; } if (!el) { el = document.createElement('div'); el.id = 'rede-av'; el.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);font:600 12.5px Alegreya Sans,Georgia,sans-serif;padding:3px 11px;border-radius:999px;background:rgba(20,14,8,.7);color:#f0c070;pointer-events:none;z-index:30'; document.body.appendChild(el); }
    el.textContent = '📶 Conexão lenta com o anfitrião: ' + (ms || '?') + ' ms' + (/^TURN/.test(DIAG.via) ? ' · por servidor intermediário' : ''); } catch (e) { } }, 3000);
if (typeof diagText === 'function') { const _dtR = diagText; diagText = function () { const t = _dtR.apply(this, arguments); return Net.isHost ? t : t + '\nSuavização: ' + Math.round(REDE.folgaAt) + ' ms · retratos fora de ordem: ' + REDE.velhos; }; }
