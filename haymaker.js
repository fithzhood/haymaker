/* Haymaker — ingresso: comandi (tastiera, gamepad, tocco), schermate, ciclo di gioco. */
(function () {
  const SG = window.SG, V = SG.V = ((document.currentScript && document.currentScript.src || '').match(/\?v=\d+/) || [''])[0], VERSIONE = (V.match(/\d+/) || ['dev'])[0];
  const $ = s => document.querySelector(s), ui = $('#ui'), tela = $('#tela'), ctx = tela.getContext('2d'), T = SG.T, L = SG.LOTTATORI, O = SG.ORDINE;
  // copia vecchia in cache: si ricarica una volta sola con la revisione giusta
  if (V && /^http/.test(location.protocol)) fetch('versione.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { if (String(j.v) !== VERSIONE && sessionStorage.getItem('sg-rev') !== String(j.v)) { sessionStorage.setItem('sg-rev', j.v); location.replace(location.pathname + '?r=' + j.v); } }).catch(() => { });

  /* ---------- memoria ---------- */
  let M = { liv: 3, a: 'brace', b: 'ida', finali: {} }; try { M = { ...M, ...JSON.parse(localStorage.getItem('haymaker') || localStorage.getItem('sganassone') || '{}') }; } catch (e) { }
  const salva = () => { try { localStorage.setItem('haymaker', JSON.stringify(M)); } catch (e) { } };

  /* ---------- palco ---------- */
  function misura() { const k = Math.min(innerWidth / 960, innerHeight / 540); $('#palco').style.transform = `scale(${k}) translate(-50%,-50%)`; const d = Math.min(2, Math.max(1, k * (devicePixelRatio || 1))); if (Math.abs((SG.scala || 0) - d) > .01) { SG.scala = d; tela.width = Math.round(960 * d); tela.height = Math.round(540 * d); } $("#tpausa").style.top = (innerHeight - 540 * k) / 2 + 68 * k + "px"; tasti(); }
  addEventListener('resize', misura);

  /* ---------- tastiera ---------- */
  const giu = new Set(), F6 = [T.LP, T.MP, T.HP, T.LK, T.MK, T.HK];
  const mappa = (dir, b) => { const m = {}; dir.forEach((k, i) => m[k] = ['s', 'g', 'a', 'd'][i]); b.forEach((k, i) => m[k] = F6[i]); return m; };
  const SOLO = { ...mappa(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], ['KeyU', 'KeyI', 'KeyO', 'KeyJ', 'KeyK', 'KeyL']), KeyW: 's', KeyS: 'g', KeyA: 'a', KeyD: 'd', Space: T.LP | T.LK };
  const DUE = [mappa(['KeyW', 'KeyS', 'KeyA', 'KeyD'], ['KeyT', 'KeyY', 'KeyU', 'KeyG', 'KeyH', 'KeyJ']), mappa(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], ['Numpad4', 'Numpad5', 'Numpad6', 'Numpad1', 'Numpad2', 'Numpad3'])];
  const unisci = (su, gi, sx, dx, b) => { if (sx && dx) sx = dx = 0; if (su) gi = 0; return { d: 5 + (dx ? 1 : 0) - (sx ? 1 : 0) + (su ? 3 : gi ? -3 : 0), b }; };
  function daTasti(m) { let s = 0, g = 0, a = 0, d = 0, b = 0; for (const k of giu) { const v = m[k]; if (v === 's') s = 1; else if (v === 'g') g = 1; else if (v === 'a') a = 1; else if (v === 'd') d = 1; else if (v) b |= v; } return unisci(s, g, a, d, b); }
  /* ---------- gamepad ---------- */
  const PAD = { 2: T.LP, 3: T.MP, 5: T.HP, 0: T.LK, 1: T.MK, 7: T.HK, 4: T.LP | T.LK, 6: T.LP | T.MP };
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected);
  const premuto = (p, i) => { const q = p.buttons[i]; return !!q && (q.pressed || q.value > .45); };
  // ogni joystick puo' avere i suoi tasti: M.pad[id] = [LP, MP, HP, LK, MK, HK, pausa]
  const tastiPad = p => { const m = M.pad && M.pad[p.id]; if (!m) return PAD; const r = {}; m.slice(0, 6).forEach((i, k) => r[i] = (r[i] || 0) | F6[k]); for (const i of [4, 5, 6, 7]) if (!m.includes(i) && p.mapping === 'standard' && i === 4) r[i] = PAD[i]; return r; };
  const pausaPad = p => { const m = M.pad && M.pad[p.id]; return premuto(p, m ? m[6] : 9); };
  function daPad(p) {
    if (!p) return null; const on = i => premuto(p, i), t = tastiPad(p), ax = p.axes; let b = 0; for (const k in t) if (on(k)) b |= t[k]; let su = ax[1] < -.5, gi = ax[1] > .5, sx = ax[0] < -.45, dx = ax[0] > .45;
    if (p.mapping === 'standard' || p.buttons.length > 15) { su = su || on(12); gi = gi || on(13); sx = sx || on(14); dx = dx || on(15); }
    if (p.mapping !== 'standard') {                       // croce letta come assi (6 e 7) o come selettore a otto posizioni (9)
      if (ax.length === 8) { su = su || ax[7] < -.5; gi = gi || ax[7] > .5; sx = sx || ax[6] < -.5; dx = dx || ax[6] > .5; }
      if (ax.length > 9 && Math.abs(ax[9]) <= 1.01 && !(ax[9] === 0)) { const h = Math.round((ax[9] + 1) * 3.5); su = su || h === 0 || h === 1 || h === 7; dx = dx || h > 0 && h < 4; gi = gi || h > 2 && h < 6; sx = sx || h > 4 && h < 8; }
    }
    return unisci(su, gi, sx, dx, b);
  }
  let conf = null;                                        // configurazione guidata in corso
  function avviso(t) { const o = document.querySelector('.avviso'); if (o) o.remove(); const e = el(`<div class="avviso">${t}</div>`); $('#palco').append(e); setTimeout(() => e.remove(), 2600); }
  addEventListener('gamepadconnected', e => { avviso('Joystick connected'); if (stato === 'titolo') titolo(); });
  addEventListener('gamepaddisconnected', () => { avviso('Joystick disconnected'); if (inLotta()) pausa(); });
  /* ---------- tocco ---------- */
  const dita = new Map(); let leva = null, tocco = false; const TT = [];
  function tasti() {
    const h = innerHeight, w = innerWidth, R = Math.max(27, Math.min(38, h * .088)), p = R * 2.3, box = $('#tasti'); box.innerHTML = ''; TT.length = 0; const sr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sar')) || 0;
    ['LP', 'MP', 'HP', 'LK', 'MK', 'HK'].forEach((n, i) => { const c = i % 3, r = i / 3 | 0, x = w - sr - R - 14 - (2 - c) * p, y = h - R - 14 - (1 - r) * p - [0, 20, 26][c] * R / 32; const e = document.createElement('div'); e.className = 'tt ' + n[1]; e.textContent = n; e.style.cssText = `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px`; box.append(e); TT.push({ x, y, b: T[n], e, R }); });
  }
  function daTocco() {
    let b = 0, d = 5; for (const q of dita.values()) if (!q.leva) for (const t of TT) if (Math.hypot(q.x - t.x, q.y - t.y) < t.R * 1.42) b |= t.b;      // fra due tasti li prende entrambi: prese ed EX con un dito
    for (const t of TT) t.e.classList.toggle('giu', !!(b & t.b));
    if (leva) { const x = leva.x - leva.bx, y = leva.y - leva.by, r = Math.hypot(x, y); if (r > 15) d = [6, 9, 8, 7, 4, 1, 2, 3][(Math.round(Math.atan2(-y, x) / (Math.PI / 4)) + 8) % 8]; }
    return { d, b };
  }
  const inLotta = () => stato === 'lotta';
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') { if (!tocco) { tocco = true; mostraTocco(); } } else if (e.pointerType === 'mouse' && tocco) { tocco = false; mostraTocco(); }
    if (!inLotta() || e.target.closest && e.target.closest('button')) return; if (e.pointerType !== 'touch') return; const q = { x: e.clientX, y: e.clientY };
    if (e.clientX < innerWidth * .46 && !leva) { q.leva = 1; leva = q; q.bx = q.x; q.by = q.y; const l = $('#leva'); l.style.cssText = `left:${q.x}px;top:${q.y}px;bottom:auto;translate:none;margin:0`; } dita.set(e.pointerId, q);
  }, { passive: true });
  addEventListener('pointermove', e => { const q = dita.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; if (q === leva) { const x = q.x - q.bx, y = q.y - q.by, r = Math.hypot(x, y), m = 48; if (r > m) { q.bx += x * (1 - m / r); q.by += y * (1 - m / r); const l = $('#leva'); l.style.left = q.bx + 'px'; l.style.top = q.by + 'px'; } $('#leva i').style.transform = `translate(${q.x - q.bx}px,${q.y - q.by}px)`; } }, { passive: true });
  const via = e => { const q = dita.get(e.pointerId); if (q && q === leva) { leva = null; $('#leva i').style.transform = ''; } dita.delete(e.pointerId); }; addEventListener('pointerup', via); addEventListener('pointercancel', via);
  document.addEventListener('touchmove', e => { if (!e.target.closest('.elenco')) e.preventDefault(); }, { passive: false }); document.addEventListener('contextmenu', e => e.preventDefault());
  const mostraTocco = () => { $('#tocco').hidden = !(tocco && inLotta()); };
  const schermo = () => { if (!tocco || /Capacitor/.test(navigator.userAgent) || window.Capacitor) return; const d = document.documentElement; try { if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { } };

  /* ---------- schermate e navigazione ---------- */
  let stato = 'carico', indietro = null, I = null, G = null;      // G = {modo, ...}
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  function schermata(nome, html, az = {}, back) {
    stato = nome; indietro = back || null; ui.innerHTML = ''; if (html) { const e = el(html); ui.append(e); for (const b of e.querySelectorAll('[data-a]')) { b.onclick = ev => { ev.stopPropagation(); scegli(b, 1); SG.suono('scelta', .5); const [k, v] = b.dataset.a.split(':'); az[k] && az[k](v, b); }; b.onpointerenter = () => { if (!tocco) scegli(b); }; } const s = e.querySelector('[data-su]') || e.querySelector('[data-a]:not([disabled])'); if (s) scegli(s, 1); }
    mostraTocco(); dita.clear(); leva = null; return ui.firstElementChild;
  }
  function scegli(b, zitto) { const p = ui.querySelector('.su'); if (p === b) return; if (b.closest('.griglia')) { } ui.querySelectorAll('.su').forEach(x => x.classList.remove('su')); b.classList.add('su'); b.scrollIntoView({ block: 'nearest' }); if (!zitto) SG.suono('voce', .5); if (b.onsu) b.onsu(); }
  function muovi(dx, dy) {
    const c = ui.querySelector('.su'), B = [...ui.querySelectorAll('[data-a]:not([disabled])')]; if (!B.length) return; if (!c) return scegli(B[0]); const r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let m = null, md = 1e9;
    for (const b of B) { if (b === c) continue; const q = b.getBoundingClientRect(), ax = q.left + q.width / 2 - x, ay = q.top + q.height / 2 - y, lungo = ax * dx + ay * dy, largo = Math.abs(ax * dy) + Math.abs(ay * dx); if (lungo < 4) continue; const d = lungo + largo * 2.2; if (d < md) { md = d; m = b; } }
    const li = ui.querySelector('.elenco'); if (dy && li && li.scrollHeight > li.clientHeight + 4 && (dy > 0 ? !m && li.scrollTop < li.scrollHeight - li.clientHeight - 2 : li.scrollTop > 2)) { li.scrollTop += dy * 150; return; }
    if (!m && dy) { m = dy > 0 ? B[0] : B[B.length - 1]; } if (m) scegli(m);
  }
  const premi = () => { const c = ui.querySelector('.su'); if (c) c.click(); else ui.firstElementChild && ui.firstElementChild.click(); };
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; giu.add(e.code); if (/^(Arrow|Space|Numpad|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (tocco) { tocco = false; mostraTocco(); }
    if (inLotta()) { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'KeyP') pausa(); return; }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[e.code]; if (d) muovi(...d); else if (/^(Enter|Space|KeyU|KeyJ|Numpad4|NumpadEnter)$/.test(e.code)) { e.preventDefault(); premi(); } else if (/^(Escape|Backspace)$/.test(e.code) && indietro) indietro();
  });
  addEventListener('keyup', e => giu.delete(e.code)); addEventListener('blur', () => { giu.clear(); if (inLotta() && G) pausa(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && inLotta()) pausa(); });
  let pp = { d: 5, b: 0, s: 0 };
  function padMenu() {
    const p = pads(); if (!p.length) return;
    if (conf) { let q = null; for (const x of p) for (let i = 0; i < x.buttons.length; i++) if (premuto(x, i) && !(x.mapping === 'standard' && i > 11)) q = [x, i]; if (!q) conf.libero = 1; else if (conf.libero && (!conf.id || conf.id === q[0].id) && !conf.m.includes(q[1])) { conf.libero = 0; conf.id = q[0].id; conf.m.push(q[1]); conf.avanti(); } pp = { d: 5, b: 63, s: 1 }; return; }
    if (tocco && p.some(x => { const y = daPad(x); return y.b || y.d !== 5; })) { tocco = false; mostraTocco(); }
    let q = { d: 5, b: 0 }, st = 0; for (const x of p) { const y = daPad(x); if (y.d !== 5) q.d = y.d; q.b |= y.b; if (pausaPad(x)) st = 1; } if (q.d !== pp.d && q.d !== 5) { if (!inLotta()) muovi(...{ 8: [0, -1], 2: [0, 1], 4: [-1, 0], 6: [1, 0] }[q.d] || [0, 0]); } if (!inLotta() && (q.b & ~pp.b & T.LK || st && !pp.s)) premi(); else if (!inLotta() && q.b & ~pp.b & T.MK && indietro) indietro(); else if (inLotta() && st && !pp.s) pausa(); pp = { ...q, s: st }; }

  /* ---------- frecce ---------- */
  const fr = d => { const a = { 6: 0, 3: 45, 2: 90, 1: 135, 4: 180, 7: 225, 8: 270, 9: 315 }[d]; return `<svg viewBox="0 0 24 24"><path d="M3 9h9V3.5L22 12l-10 8.5V15H3z" fill="#f3e6c8" transform="rotate(${a} 12 12)"/></svg>`; };
  const tondo = '<svg viewBox="0 0 24 24"><path d="M19 7a8.6 8.6 0 1 0 1.6 5" fill="none" stroke="#f3e6c8" stroke-width="3.4"/><path d="M22.5 3v8h-8z" fill="#f3e6c8"/></svg>';
  const cmd = (s) => { const c = s.cmd, t = s.t; let h = c === '360' ? tondo : c === '720' ? tondo + tondo : c[0] === 'c' ? '<small>hold</small>' + fr(c[1]) + [...c.slice(2)].map(fr).join('') : [...c].map(fr).join(''); return `<span class="cmd">${s.aria ? '<small>in the air</small>' : ''}${h}<b class="t ${t}">${t === 'P' ? 'Punch' : 'Kick'}</b></span>`; };
  const elenco = id => { const c = L[id]; return `<div class="elenco"><h3>${c.nome}</h3><p>${c.indole}</p>${c.sp.map(s => `<div class="mossa"><span>${s.nome}</span>${cmd(s)}</div>`).join('')}<div class="mossa sup"><span>${c.sup.nome}</span>${cmd(c.sup)}</div><p style="margin-top:12px">Arrows assume you face right. Two punches or two kicks together: EX version, costs a third of the meter. The super needs a full meter.</p><div class="mossa"><span>Throw</span><span class="cmd"><b class="t">LP</b><b class="t K">LK</b><small style="margin-left:8px">up close, hold back to throw behind you</small></span></div><div class="mossa"><span>Dash</span><span class="cmd">${fr(6)}${fr(6)}<small>or</small>${fr(4)}${fr(4)}</span></div></div>`; };

  /* ---------- titolo ---------- */
  function titolo() {
    I = null; G = null; const due = !tocco || pads().length;
    const e = schermata('titolo', `<div class="velo titolo"><h1 class="ink">Haymaker</h1><nav><button class="voce" data-a="gioca:arcade" data-su>Arcade</button><button class="voce" data-a="gioca:cpu">Versus CPU</button>${due ? '<button class="voce" data-a="gioca:due">Two Players</button>' : ''}<button class="voce" data-a="gioca:allen">Training</button></nav><div class="lato"><button class="voce" data-a="liv">Difficulty <small></small></button><button class="voce" data-a="suoni">Sound <small></small></button><button class="voce" data-a="gal">Endings <small>${Object.keys(M.finali).length} of 6</small></button><button class="voce" data-a="com">Controls</button></div><div class="ver">v${VERSIONE}</div></div>`,
      { gioca: m => { schermo(); scelta(m); }, liv: () => { M.liv = M.liv % 7 + 1; salva(); agg(); }, suoni: () => { SG.suoni(!SG.suoniAccesi); agg(); }, gal: galleria, com: comandi });
    const agg = () => { e.querySelector('[data-a=liv] small').textContent = `${M.liv} · ${SG.LIVELLI[M.liv - 1]}`; e.querySelector('[data-a=suoni] small').textContent = SG.suoniAccesi ? 'on' : 'off'; }; agg();
  }
  function comandi() {
    schermata('comandi', `<div class="velo pannello" style="background:var(--ink)"><div class="col"><h2>Controls</h2><button class="voce" data-a="via">Back to title</button><button class="voce" data-a="joy">Set up joystick</button></div><div class="elenco"><h3>Six buttons</h3><p>LP, MP, HP: light, medium, heavy punch. LK, MK, HK: kicks. Heavier means stronger and slower.</p><h3>Keyboard</h3><table><tr><td>Move</td><td>arrows or W A S D</td></tr><tr><td>Punches</td><td>U I O</td></tr><tr><td>Kicks</td><td>J K L</td></tr><tr><td>Throw</td><td>U + J, or Space</td></tr><tr><td>Pause</td><td>Esc</td></tr><tr><td>Two players</td><td>first: W A S D, T Y U, G H J<br>second: arrows, numpad 4 5 6 and 1 2 3</td></tr></table><h3 style="margin-top:12px">Joystick</h3><p>Plug it in by USB or pair it by Bluetooth, even mid-match. If the buttons are wrong, choose Set up joystick. With two players and one joystick, player two holds it.</p><table><tr><td>Punches</td><td>X, Y, RB</td></tr><tr><td>Kicks</td><td>A, B, RT</td></tr><tr><td>Throw</td><td>LB</td></tr><tr><td>Two punches</td><td>LT</td></tr><tr><td>Pause</td><td>Start</td></tr></table><h3 style="margin-top:12px">Touch</h3><p>The stick appears where your left thumb lands. Your right thumb between two buttons presses both: that’s how you throw and do EX moves.</p><h3>Defence</h3><p>Hold back to block. Block low hits crouching and overheads standing. Throws can’t be blocked: press throw right after to break free.</p></div></div>`, { via: titolo, joy: configura }, titolo);
  }
  function configura() {
    const N = ['LP, light punch', 'MP, medium punch', 'HP, heavy punch', 'LK, light kick', 'MK, medium kick', 'HK, heavy kick', 'Pause'], fuori = () => { conf = null; comandi(); };
    const e = schermata('configura', `<div class="velo pannello" style="background:var(--ink)"><div class="col"><h2>Joystick</h2><button class="voce" data-a="via">Cancel setup</button><button class="voce" data-a="serie">Default buttons</button></div><div class="elenco"><h3></h3><p></p><div class="fatti"></div></div></div>`, { via: fuori, serie: () => { delete M.pad; salva(); avviso('Default buttons restored'); fuori(); } }, fuori);
    const agg = () => { const k = conf.m.length; e.querySelector('h3').textContent = pads().length ? 'Press the button for: ' + N[k] : 'No joystick detected'; e.querySelector('p').textContent = pads().length ? 'Button ' + (k + 1) + ' of 7' : 'Connect it and press any button: the browser only sees it after that.'; e.querySelector('.fatti').innerHTML = conf.m.map((b, i) => `<div class="mossa"><span>${N[i]}</span><span class="cmd"><small>button ${b + 1}</small></span></div>`).join(''); };
    conf = { m: [], libero: 0, avanti: () => { if (conf.m.length === 7) { M.pad = { ...M.pad, [conf.id]: conf.m }; salva(); avviso('Joystick ready'); fuori(); } else agg(); } }; agg(); const tm = setInterval(() => { if (!conf || !e.isConnected) return clearInterval(tm); if (!conf.m.length) agg(); }, 500);
  }
  function galleria() {
    schermata('galleria', `<div class="velo galleria"><h2>Endings</h2><button class="voce indietro" data-a="via">Back to title</button><div class="g">${O.map(c => M.finali[c] ? `<button data-a="v:${c}"><img src="img/finale-${c}.webp${V}" alt=""><b>${L[c].nome}</b></button>` : `<button class="no" data-a="v:${c}" disabled><span>Win Arcade with ${L[c].nome}</span><b>${L[c].nome}</b></button>`).join('')}</div></div>`, { via: titolo, v: c => finale(c, galleria) }, titolo);
  }

  /* ---------- scelta del lottatore ---------- */
  function scelta(modo) {
    let turno = 0; const sc = [M.a, modo === 'arcade' ? null : M.b], secondo = modo !== 'arcade';
    const e = schermata('scelta', `<div class="velo scelta"><div class="grande a"></div>${secondo ? '<div class="grande b"></div>' : ''}<h2></h2><div class="griglia">${O.map(c => `<button data-a="c:${c}" data-c="${c}"><img src="img/r-${c}.webp${V}" alt="${L[c].nome}"></button>`).join('')}</div><div class="barra"></div><div class="sotto"><button class="voce" data-a="caso">Random fighter</button><button class="voce" data-a="via">Go back</button></div></div>`,
      { c: c => conferma(c), caso: () => conferma(O[Math.random() * 6 | 0]), via: () => ind() }, () => ind());
    const ind = () => { if (turno) { turno = 0; dis(sc[0]); } else titolo(); };
    const carta = (q, c) => { q.innerHTML = `<img src="img/r-${c}.webp${V}" alt=""><div><h3>${L[c].nome}</h3><em>${L[c].mestiere}</em>${L[c].indole}</div>`; };
    const dis = c => { sc[turno] = c; e.querySelector('h2').textContent = turno ? (modo === 'due' ? 'Player 2' : 'Opponent') : modo === 'due' ? 'Player 1' : 'Choose your fighter'; carta(e.querySelector('.a'), sc[0]); if (secondo) { const b = e.querySelector('.b'); carta(b, sc[1]); b.style.opacity = turno ? 1 : .45; }
      e.querySelectorAll('.griglia b').forEach(x => x.remove()); e.querySelectorAll('.griglia button').forEach(b => { b.style.setProperty('--c', turno ? 'var(--zuc)' : 'var(--pom)'); if (b.dataset.c === sc[0]) b.insertAdjacentHTML('beforeend', `<b class="p1">1</b>`); if (secondo && b.dataset.c === sc[1]) b.insertAdjacentHTML('beforeend', `<b class="p2">2</b>`); });
      e.querySelector('.barra').innerHTML = `Super: <b style="font:22px Bangers;color:var(--zaf)">${L[c].sup.nome}</b>`; };
    e.querySelectorAll('.griglia button').forEach(b => { b.onsu = () => dis(b.dataset.c); });
    let ultimo = null;
    const conferma = c => { if (tocco && ultimo !== c && sc[turno] !== c) { } dis(c); if (!turno && secondo) { M.a = c; turno = 1; const b = e.querySelector(`[data-c=${sc[1]}]`); ui.querySelectorAll('.su').forEach(x => x.classList.remove('su')); b.classList.add('su'); dis(sc[1]); return; } if (turno) M.b = c; else M.a = c; salva(); inizia(modo, sc[0], sc[1]); };
    const p = e.querySelector(`[data-c=${sc[0]}]`); ui.querySelectorAll('.su').forEach(x => x.classList.remove('su')); p.classList.add('su'); dis(sc[0]);
  }
  function inizia(modo, a, b) {
    G = { modo, a, b, man: 'fermo', box: 0, tappa: 0 };
    if (modo === 'arcade') { const r = SG.RIVALI[a][0], altri = O.filter(c => c !== a && c !== r).sort(() => Math.random() - .5); G.giro = [...altri, r]; G.b = G.giro[0]; }
    versus();
  }
  function versus() {
    const { a, b, modo } = G, ult = modo === 'arcade' && G.tappa === 4, dial = ult ? SG.RIVALI[a][1] : null; let i = 0;
    const e = schermata('versus', `<div class="velo versus"><div class="meta m1" style="background:${L[a].tinta}"><img src="img/r-${a}.webp${V}" alt=""><h2 class="ink">${L[a].nome}</h2></div><div class="meta m2" style="background:${L[b].tinta}"><img src="img/r-${b}.webp${V}" alt=""><h2 class="ink">${L[b].nome}</h2></div><div class="vs fb ink">VS</div>${modo === 'arcade' ? `<div class="tappa ink">${ult ? 'Tournament Final' : 'Match ' + (G.tappa + 1) + ' of 5'}</div>` : ''}<div class="batt"></div></div>`, {});
    const bt = e.querySelector('.batt'), scrivi = () => { bt.innerHTML = dial ? `<b>${L[dial[i][0]].nome}</b><span>${dial[i][1]}</span>` : `<span>${L[b].mestiere}. ${L[b].indole.split('. ')[0].replace(/\.$/, '')}.</span>`; if (dial) SG.suono('voce', .5); }; scrivi();
    let tm; const av = () => { if (stato !== 'versus' || !e.isConnected) return; clearTimeout(tm); if (dial && ++i < dial.length) { scrivi(); tm = setTimeout(av, 2600); } else lotta(); }; e.onclick = av; tm = setTimeout(av, dial ? 2600 : 2400);
  }
  function lotta() {
    I = SG.incontro(G.a, G.b, { allen: G.modo === 'allen', seme: Date.now() & 0xffffff, arena: G.modo === 'arcade' ? L[G.b].arena : L[G.b].arena }); const liv = G.modo === 'arcade' ? Math.min(7, Math.max(1, M.liv + [-1, 0, 0, 1, 1][G.tappa])) : M.liv;
    if (G.modo === 'arcade' || G.modo === 'cpu') I.f[1].cpu = SG.nuovaCpu(liv); if (G.modo === 'allen') { I.fase = 'lotta'; I.f[1].cpu = SG.nuovaCpu(M.liv); } SG.nuovaScena(I); storia.length = 0; riprendi();
  }
  function riprendi() { schermata('lotta', ''); if (G.modo === 'allen') { ui.append(el('<div id="storia"></div>'), el('<div id="ultima"></div>')); } prima = 0; acc = 0; }
  function pausa() {
    if (!I) return; const al = G.modo === 'allen', M2 = { fermo: 'stands', para: 'blocks', salta: 'jumps', cpu: 'fights' };
    const vista = id => { ui.querySelector('.elenco').outerHTML = elenco(id); }; let chi = G.a;
    const e = schermata('pausa', `<div class="velo pannello"><div class="col"><h2>${al ? 'Training' : 'Paused'}</h2><button class="voce" data-a="riprendi" data-su>Resume fight</button>${al ? '<button class="voce" data-a="man"></button><button class="voce" data-a="box"></button>' : ''}<button class="voce" data-a="altro"></button><button class="voce" data-a="suoni"></button><button class="voce" data-a="cambia">Change fighter</button><button class="voce" data-a="esci">Quit to title</button></div>${elenco(G.a)}</div>`,
      { riprendi, man: () => { const k = Object.keys(M2); G.man = k[(k.indexOf(G.man) + 1) % k.length]; agg(); }, box: () => { G.box ^= 1; agg(); }, altro: () => { chi = chi === G.a ? G.b : G.a; vista(chi); agg(); }, suoni: () => { SG.suoni(!SG.suoniAccesi); agg(); }, cambia: () => scelta(G.modo), esci: titolo }, riprendi);
    const agg = () => { const s = (k, t) => { const b = e.querySelector(`[data-a=${k}]`); if (b) b.textContent = t; }; s('man', 'Opponent ' + M2[G.man]); s('box', 'Hitboxes ' + (G.box ? 'shown' : 'hidden')); s('altro', L[chi === G.a ? G.b : G.a].nome + ' moves'); s('suoni', 'Sound ' + (SG.suoniAccesi ? 'on' : 'off')); }; agg();
  }
  $('#tpausa').onclick = () => { if (inLotta()) pausa(); };

  /* ---------- fine incontro ---------- */
  function fineIncontro() {
    const v = I.vincitore, w = I.f[v].id, l = I.f[1 - v].id, d = L[w].detto, arc = G.modo === 'arcade', mio = v === 0;
    const nav = arc ? (mio ? `<button class="voce" data-a="avanti">${G.tappa === 4 ? 'Claim the belt' : 'Next match'}</button>` : '<button class="voce" data-a="ancora">Fight again</button><button class="voce" data-a="cambia">Change fighter</button><button class="voce" data-a="esci">Quit to title</button>') : '<button class="voce" data-a="ancora">Rematch</button><button class="voce" data-a="cambia">Change fighter</button><button class="voce" data-a="esci">Quit to title</button>';
    schermata('fine', `<div class="velo fine"><img class="vv" src="img/r-${w}.webp${V}" alt=""><img class="pp" src="img/s-${l}.webp${V}" alt=""><h2>${L[w].nome} wins</h2><blockquote>${d[Math.random() * d.length | 0]}</blockquote><nav>${nav}</nav></div>`,
      { avanti: () => { if (++G.tappa > 4) { M.finali[G.a] = 1; salva(); finale(G.a, titolo); } else { G.b = G.giro[G.tappa]; versus(); } }, ancora: () => lotta(), cambia: () => scelta(G.modo), esci: titolo });
  }
  function finale(c, poi) {
    const F = SG.FINALI[c]; let i = 0; I = null; const e = schermata('finale', `<div class="velo finale"><img src="img/finale-${c}.webp${V}" alt=""><h2 class="ink">${L[c].nome}</h2><p></p></div>`, {}, poi), p = e.querySelector('p'); p.textContent = F[0]; e.onclick = () => { if (++i >= F.length) return poi(); p.textContent = F[i]; SG.suono('voce', .5); };
  }

  /* ---------- allenamento: storia dei comandi e avversario ---------- */
  const storia = [];
  function registra(q) { const s = storia[0]; if (s && s.d === q.d && s.b === q.b) { s.n = Math.min(99, s.n + 1); } else { storia.unshift({ ...q, n: 1 }); storia.length = Math.min(storia.length, 10); } const N = { 1: 'LP', 2: 'MP', 4: 'HP', 8: 'LK', 16: 'MK', 32: 'HK' }, e = $('#storia'); if (e) e.innerHTML = storia.map(s => `<div><i>${s.n}</i>${s.d === 5 ? '<svg></svg>' : fr(s.d)}${Object.keys(N).filter(k => s.b & k).map(k => N[k]).join('+')}</div>`).join(''); }
  function manichino() {
    const f = I.f[1], o = I.f[0], ind = f.x > o.x ? 1 : -1; if (G.man === 'cpu') return SG.pensa(I, 1); if (G.man === 'salta') return { d: 8, b: 0 };
    if (G.man === 'para') { const min = o.st === 'mossa' || I.pr.some(p => p.n === 0) || f.st === 'paro', b = o.m && o.m.h === 'b'; return { d: min ? (ind > 0 ? 6 : 4) - (b ? 3 : 0) : 5, b: 0 }; } return { d: 5, b: 0 };
  }

  /* ---------- ciclo ---------- */
  let prima = 0, acc = 0, lento = 0; const vuoto = { d: 5, b: 0 };
  function ingressi() {
    const p = pads(), somma = (...q) => { const r = { d: 5, b: 0 }; for (const x of q) if (x) { if (r.d === 5) r.d = x.d; r.b |= x.b; } return r; };
    if (G.modo === 'due') return [somma(daTasti(DUE[0]), p.length > 1 && daPad(p[0]), tocco && daTocco()), somma(daTasti(DUE[1]), daPad(p.length > 1 ? p[1] : p[0]))];
    return [somma(daTasti(SOLO), ...p.map(daPad), tocco && daTocco()), null];
  }
  function tic() {
    const [a, b0] = ingressi(), b = G.modo === 'due' ? b0 : G.modo === 'allen' ? manichino() : SG.pensa(I, 1); let fermo = false;
    if (I.lento > 0 && !I.gelo) { I.lento--; if (I.lento % 3) fermo = true; }
    if (!fermo) { SG.passo(I, a, b); SG.eventi(I); if (G.modo === 'allen') { registra(a); for (const e of I.eventi) if (e.k === 'mossa' && e.n === 0 && e.m.nome) $('#ultima') && ($('#ultima').textContent = e.m.nome + (e.m.ex ? ' EX' : '')); } if (I.fase === 'finito') { fineIncontro(); return false; } }
    return !fermo;
  }
  function giro(t) {
    requestAnimationFrame(giro); padMenu(); if (!inLotta() || !I) return; if (!prima) prima = t; acc = Math.min(acc + t - prima, 90); prima = t; let n = 0, mosso = false;
    while (acc >= 16.6 && inLotta() && n < 4) { acc -= 1000 / 60; n++; mosso = tic() || mosso; } if (acc < 0) acc = 0;
    if (n && I && inLotta()) { ctx.setTransform(SG.scala, 0, 0, SG.scala, 0, 0); SG.disegna(ctx, I, { fermo: !mosso, scatole: G.box }); }
  }
  // per i collaudi: avanza senza orologio
  SG.collaudo = { tic: (n = 1) => { while (n-- && inLotta()) { tic(); if (inLotta()) { ctx.setTransform(SG.scala, 0, 0, SG.scala, 0, 0); SG.disegna(ctx, I, { scatole: G.box }); } } return stato; }, get I() { return I; }, get G() { return G; }, get stato() { return stato; }, inizia, lotta, finale, titolo, scelta, pausa, versus, giu };

  misura(); if (matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches) tocco = true;
  schermata('carico', '<div class="velo" style="display:flex;align-items:center;justify-content:center;font:40px Bangers">Loading…</div>');
  Promise.all([SG.caricaFigure(V), SG.caricaScena(V), document.fonts.load('20px Bangers'), document.fonts.load('20px Chakra')]).then(() => { titolo(); requestAnimationFrame(giro); }).catch(() => { ui.innerHTML = '<div class="velo" style="display:flex;align-items:center;justify-content:center;text-align:center;padding:40px;font-size:26px">The images didn’t load. Check your connection and reload the page.</div>'; });
})();
