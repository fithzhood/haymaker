/* Sganassone — scena: camera, arene, lottatori, effetti d'impatto, HUD. Spazio di gioco 960x540, suolo a y 478. */
(function () {
  const SG = window.SG, W = 960, H = 540, SU = 478, INK = '#17131c', CARTA = '#f3e6c8', ZAF = '#f2a51e', POM = '#d8352a', ZUC = '#3f78a8';
  const img = {}, r = Math.random, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const carica = (k, src) => new Promise(ok => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => ok(); i.src = src; });
  SG.img = img;
  SG.caricaScena = V => Promise.all(SG.ORDINE.flatMap(n => [carica('a' + n, 'img/arena-' + n + '.webp' + V), carica('r' + n, 'img/r-' + n + '.webp' + V), carica('s' + n, 'img/s-' + n + '.webp' + V)]));
  let S, g; const off = document.createElement('canvas'); off.width = off.height = 900; const og = off.getContext('2d');
  SG.nuovaScena = I => { S = { cam: 0, zoom: 1, zy: 330, sc: 0, fx: [], crepe: [], V: [{}, {}], lampo: [0, 0], scie: [[], []], msg: null, combo: [null, null], disp: [1, 1], ko: 0, meteo: [], sup: null, t: 0, flash: 0, tel: 0 }; SG.S = S; };

  /* ---------- effetti ---------- */
  const fx = (k, o) => S.fx.push({ k, t: 0, ...o });
  function gocce(x, y, n, dir, vel, col, gr) { for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, v = vel * (.3 + r()); fx('goccia', { x, y, vx: Math.cos(a) * v * .8 + dir * v * .7, vy: Math.sin(a) * v - vel * .35, r: 1.5 + r() * 4.5, d: 16 + r() * 18, col, gr: gr === undefined ? .5 : gr }); } }
  function polvere(x, n, forza = 1) { for (let i = 0; i < n; i++) fx('polvere', { x: x + (r() - .5) * 34, y: SU - 3 - r() * 6, vx: (r() - .5) * 5 * forza, vy: -r() * 1.4 * forza, r: 6 + r() * 11 * forza, d: 20 + r() * 14 }); }
  const TINTE = { fuoco: ['#ff7a1c', '#ffd24a'], acqua: ['#2ea6a6', '#dff6f0'], vento: ['#f3e6c8', '#ffffff'] };
  const nomeTasto = { counter: 'Counter' };
  SG.eventi = (I, muto) => {
    for (const e of I.eventi) {
      const su = (n, v, q) => muto || SG.suono(n, v, q), fr = (...a) => muto || SG.fruscio(...a), gc = (...a) => muto || SG.grancassa(...a), y = SU - e.y;
      switch (e.k) {
        case 'colpo': {
          const lv = e.lv, m = I.f[1 - e.n].m, sc = m && m.scia, T = TINTE[e.arma === 'tizzone' || e.seq === 'colata' ? 'fuoco' : e.arma === 'onda' || e.arma === 'mare' ? 'acqua' : sc] || ['#f2a51e', '#fff6dc'];
          fx('stella', { x: e.x, y, r: [30, 46, 68, 96][lv] * (e.contro ? 1.2 : 1), d: [9, 11, 14, 18][lv], a: r() * 6.3, n: [7, 9, 11, 14][lv], c: T, seme: r() * 99, dir: e.dir });
          fx('raggi', { x: e.x, y, r: [40, 70, 115, 180][lv], d: [7, 9, 12, 16][lv], n: [4, 7, 11, 18][lv], dir: e.dir, seme: r() * 99 });
          if (lv > 1) fx('anello', { x: e.x, y, r: lv > 2 ? 150 : 90, d: 14, c: T[1] });
          gocce(e.x, y, [3, 6, 11, 18][lv], e.dir, [4, 6, 9, 12][lv], INK); gocce(e.x, y, [2, 4, 7, 12][lv], e.dir, [5, 7, 10, 13][lv], T[0], .3);
          S.sc = Math.max(S.sc, [2.5, 5, 10, 17][lv]); S.lampo[e.n] = [2, 3, 4, 6][lv]; if (lv > 1) S.colpoZoom = lv > 2 ? .075 : .035;
          if (e.contro) S.scritta = { t: 0, n: 1 - e.n, s: 'Counter' };
          if (e.combo > 1) S.combo[1 - e.n] = { n: e.combo, d: I.f[e.n].comboD, t: 0, c: 1 };
          su(['leggero', 'medio', 'forte', 'forte'][lv] + (1 + (r() * (lv > 1 ? 3 : 2) | 0)), [.55, .8, 1, 1][lv], lv > 2 ? .8 : 1); if (lv > 0) gc([0, .3, .6, .9][lv], 100 + lv * 12);
          if (e.arma === 'mattarello') su('legno', .8); if (e.arma === 'forbici' || e.arma === 'spilli') su('lama', .9); if (e.chi === 'brace' && lv > 1) su('ferro', .35, .8); if (sc === 'fuoco' || e.arma === 'tizzone') fr(900, 160, .35, .5, .6); if (T === TINTE.acqua) fr(2400, 300, .4, .5, .5);
          break;
        }
        case 'parato': fx('scudo', { x: e.x, y, d: 11, dir: e.dir, r: 30 + e.lv * 12 }); gocce(e.x, y, 3 + e.lv * 2, -e.dir, 5, ZUC, .3); S.sc = Math.max(S.sc, 1 + e.lv * 1.6); su('parata' + (1 + (r() * 2 | 0)), .7); break;
        case 'stazza': fx('anello', { x: e.x, y, r: 70, d: 12, c: ZAF }); fx('stella', { x: e.x, y, r: 34, d: 9, a: 0, n: 6, c: [CARTA, '#fff'], seme: 3, dir: 1 }); S.lampo[e.n] = 3; S.sc = Math.max(S.sc, 5); su('parata1', 1, .7); gc(.4); break;
        case 'specchio': fx('vetro', { x: e.x, y, d: 26, s: r() * 9 }); fx('anello', { x: e.x, y, r: 130, d: 16, c: '#ffffff' }); S.sc = 8; su('vetro2', 1); break;
        case 'rimbalzo': fx('vetro', { x: e.x, y, d: 22, s: r() * 9 }); S.sc = Math.max(S.sc, 7); su('vetro', .7); break;
        case 'annulla': fx('stella', { x: e.x, y, r: 48, d: 12, a: r() * 6, n: 9, c: [CARTA, '#fff'], seme: r() * 99, dir: 1 }); gocce(e.x, y, 8, 0, 7, INK); su('medio1', .6, 1.3); break;
        case 'mossa': if (e.m.presa) break; if (e.m.scia === 'fuoco') fr(300, 1400, .4, .4, .7); else if (e.m.scia === 'acqua') fr(500, 2600, .45, .45, .5); else fr(e.lv > 1 ? 380 : 700, e.lv > 1 ? 1300 : 1900, e.lv > 1 ? .22 : .13, .16 + e.lv * .07, 1.4); if (e.m.metro) su('stoffa', .6, 1.3); break;
        case 'spara': if (e.p === 'tizzone') { fr(200, 1100, .5, .6, .6); gocce(e.x, y, 8, e.dir, 6, '#ff7a1c', -.05); S.sc = 3; } else if (e.p === 'onda') fr(400, 2200, .6, .5, .4); else if (e.p === 'mare') { fr(120, 1800, 1.4, 1, .3); S.sc = 14; } else if (e.p === 'spilli') su('lama', .4, 1.6); else if (e.p === 'muro') { su('vetro2', .35, .6); } break;
        case 'salto': polvere(e.x, 3, .6); break;
        case 'atterra': polvere(e.x, 5, .8); su('passo', .5); break;
        case 'scatto': polvere(I.f[e.n].x, 4, .8); fr(500, 1200, .15, .12); break;
        case 'tonfo': polvere(e.x, 12, 1.4); S.sc = Math.max(S.sc, 6); su('tonfo', .9, .8); gc(.35, 80); break;
        case 'schianto': polvere(e.x, 20, 2.2); S.crepe.push({ x: e.x, t: 0, s: r() * 99 }); S.sc = 20; su('schianto', 1, .8); gc(1, 90); break;
        case 'muro': polvere(e.x, 8, 1.6); S.sc = Math.max(S.sc, 11); su('schianto', .6); break;
        case 'svincolo': fx('anello', { x: e.x, y, r: 90, d: 14, c: CARTA }); S.scritta = { t: 0, n: 0, s: 'Throw Break', c: 1 }; su('parata2', .9); break;
        case 'stordito': su('vetro2', .4, .6); break;
        case 'ex': fx('anello', { x: I.f[e.n].x, y: SU - 120, r: 120, d: 16, c: ZAF }); S.ex = { n: e.n, t: 0 }; su('campana', .3, 1.5); break;
        case 'super': S.sup = { n: e.n, t: 0, id: I.f[e.n].id }; su('campana', .8, .7); fr(150, 2400, .7, .6, .5); break;
        case 'round': S.msg = { s: e.ultimo ? 'Final Round' : 'Round ' + e.n, t: 0, d: 74 }; S.combo = [null, null]; S.crepe = []; S.fx = []; S.V = [{}, {}]; S.ko = 0; S.disp = [1, 1]; su('campana', .5); break;
        case 'fight': S.msg = { s: 'Fight', t: 0, d: 40, c: POM }; su('ferro', .7, .7); gc(.7); break;
        case 'ko': S.ko = 1; S.sc = 24; S.msg = null; S.attesaKo = 1; su('forte3', 1, .6); su('schianto', .9, .7); gc(1.2, 130); break;
        case 'tempo': S.msg = { s: 'Time Over', t: 0, d: 90 }; su('campana', .7); break;
        case 'vittoria': if (e.perfetto) S.msg = { s: 'Perfect', t: 0, d: 110, c: ZAF, y: 190, q: 92 }; else S.msg = { s: SG.LOTTATORI[I.f[e.n].id].nome + ' vince', t: 0, d: 110, y: 190, q: 72 }; su('campana', .6); break;
        case 'doppioko': S.msg = { s: 'Double K.O.', t: 0, d: 110, c: POM }; break;
        case 'finecombo': if (S.combo[e.n]) S.combo[e.n].fine = 1; break;
      }
    }
  };

  /* ---------- sfondo ---------- */
  function arena(n, cam) {
    const a = img['a' + n]; if (!a) { g.fillStyle = '#3a3140'; g.fillRect(-60, -60, W + 120, H + 120); return; }
    const k = (H + 24) / a.height, iw = a.width * k, py = a.height * .745, m = iw / 2, x0 = W / 2, pa = (iw - W - 30) / 2 / SG.MONDO.cam;
    g.drawImage(a, 0, 0, a.width, py, x0 - m - cam * pa, -12, iw, py * k + 1);
    const n0 = 26, h = a.height - py;                        // pavimento a strisce: le file vicine scorrono di piu'
    for (let i = 0; i < n0; i++) { const q = (i + .5) / n0, sc = 1 + q * .42, dx = cam * (pa + (1 - pa) * q); g.drawImage(a, 0, py + h * i / n0, a.width, h / n0, x0 - m * sc - dx, -12 + (py + h * i / n0) * k, iw * sc, h / n0 * k + 1.2); }
  }
  function meteo(n) {
    const T = { sestante: 'pioggia', zip: 'pioggia', brace: 'braci', ida: 'petali', filo: 'pulviscolo', silenzio: 'pulviscolo' }[n], M = S.meteo, Q = { pioggia: 60, braci: 22, petali: 9, pulviscolo: 20 }[T];
    while (M.length < Q) M.push({ x: r() * W, y: r() * H, s: .4 + r() * .8, f: r() * 6 });
    g.save(); if (T === 'pioggia') { g.strokeStyle = 'rgba(200,220,240,.28)'; g.lineWidth = 1.2; g.beginPath(); for (const p of M) { p.y += 17 * p.s + 7; p.x -= 3; if (p.y > H) { p.y = -20; p.x = r() * (W + 60); } g.moveTo(p.x, p.y); g.lineTo(p.x + 2.4 * p.s, p.y - 17 * p.s); } g.stroke(); }
    else for (const p of M) {
      p.f += .03; if (T === 'braci') { p.y -= .9 * p.s; p.x += Math.sin(p.f) * .8; if (p.y < 0) { p.y = H; p.x = r() * W; } g.fillStyle = `rgba(255,${120 + 80 * p.s | 0},40,${.35 + .4 * Math.sin(p.f * 3) ** 2})`; g.fillRect(p.x, p.y, 2.6 * p.s, 2.6 * p.s); }
      else if (T === 'petali') { p.y += .8 * p.s; p.x += Math.sin(p.f) * 1.1 - .3; if (p.y > H) { p.y = -8; p.x = r() * W; } g.fillStyle = '#d9465a'; g.beginPath(); g.ellipse(p.x, p.y, 4 * p.s, 2 * p.s, p.f, 0, 7); g.fill(); }
      else { p.x += Math.sin(p.f) * .25; p.y += .12; if (p.y > H) p.y = 0; g.fillStyle = `rgba(255,236,200,${.14 + .14 * Math.sin(p.f)})`; g.beginPath(); g.arc(p.x, p.y, 1.8 * p.s, 0, 7); g.fill(); }
    } g.restore();
  }

  /* ---------- lottatori ---------- */
  function corpo(I, f, V, col, a) {                 // normale, oppure con una tinta sopra (lampo, sagoma)
    const fig = c => SG.figura(c, f.id, f.liv, f.sk, f.pos, V);
    if (!col) { fig(g); return; }
    const k = Math.min(2, SG.scala || 1); og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, 900, 900); og.setTransform(k, 0, 0, k, 450, 640); og.globalCompositeOperation = 'source-over'; V.fermo = true; fig(og); og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; og.globalAlpha = a; og.fillStyle = col; og.fillRect(0, 0, 900, 900); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over';
    g.drawImage(off, -450 / k, -640 / k, 900 / k, 900 / k);
  }
  const mira = (f, p) => [f.x + p[0] * f.dir, SU - f.y + p[1]];
  function lottatore(I, f, col, a) {
    const V = S.V[f.n]; V.x = f.x; V.y = -f.y; V.dir = f.dir; V.terra = f.y < 3; V.fermo = f.stop > 0 || I.gelo > 0 || S.fermo;
    let x = f.x, y = SU - f.y; if (f.trema > 0) x += (f.trema % 2 ? 1 : -1) * Math.min(5.5, 1.5 + f.trema * .45);
    const m = f.m; if (f.st === 'mossa' && m.alza && f.t >= m.alza[0] && f.t <= m.alza[1]) y -= m.alza[2] * Math.min(1, (f.t - m.alza[0]) / 4, (m.alza[1] - f.t) / 5);
    g.save(); g.translate(x, y); g.scale(f.dir, 1);
    if (f.st === 'mossa' && m.bici && f.t >= m.bici[0] && f.t <= m.bici[1]) { const o = SG.PARTI.oggetti.bici, b = .64; g.save(); g.translate(8, -6); g.rotate(-.05 + Math.sin(f.t * .9) * .025); g.drawImage(SG.oggetti, o[0], o[1], o[2], o[3], -o[2] * b * .5, -o[3] * b, o[2] * b, o[3] * b); g.restore(); }
    corpo(I, f, V, col, a);
    if (f.id === 'brace' && f.tempra && !col) { g.globalCompositeOperation = 'lighter'; for (const p of [f.sk.pugnoN || f.sk.mN, f.sk.pugnoD || f.sk.mD]) { const q = 15 + f.tempra * 5 + Math.sin(S.t * .3) * 2, G = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], q); G.addColorStop(0, `rgba(255,120,20,${.2 * f.tempra})`); G.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = G; g.fillRect(p[0] - q, p[1] - q, 2 * q, 2 * q); } }
    g.restore();
    if (f.st === 'stordito') for (let i = 0; i < 4; i++) { const q = S.t * .1 + i * 1.57, h = mira(f, f.sk.Hd); stella5(h[0] + Math.cos(q) * 34, h[1] - 32 + Math.sin(q) * 9, 8, ZAF); }
    if (f.lega && f.st === 'colpo') avvolto(f);
  }
  function stella5(x, y, q, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? q * .45 : q; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.closePath(); g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fill(); }
  function avvolto(f) { const K = mira(f, f.sk.K), P = mira(f, f.sk.P); for (let i = 0; i < 3; i++) { const q = .2 + i * .3, x = K[0] + (P[0] - K[0]) * q, y = K[1] + (P[1] - K[1]) * q; SG.nastro(g, [[x - 27, y - 5], [x - 10, y + 5], [x + 12, y + 4], [x + 28, y - 6]], 5, '#e9bd3a', 1); } }
  function gesso(fn, a = .8) { g.save(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 3; g.lineCap = 'round'; g.setLineDash([11, 8]); g.lineDashOffset = -S.t * .25; g.shadowColor = '#fff'; g.shadowBlur = 5; g.beginPath(); fn(); g.stroke(); g.restore(); }

  function attrezzi(I, f) {                         // metro, fune, scala, lacci, scatola
    const m = f.m, o = I.f[1 - f.n], t = f.t, man = l => mira(f, f.sk['pugno' + l] || f.sk['m' + l]);
    if (f.st === 'mossa' && (m.metro || m.fune) && t >= m.s - 5 && t <= m.s + m.a + 9) {
      const A = man(m.lim), e = (m.ext || 150) * (t < m.s ? Math.max(0, (t - m.s + 5) / 5) : t > m.s + m.a ? 1 - (t - m.s - m.a) / 9 : 1), B = m.tira && f.contatto && o.st === 'colpo' ? mira(o, o.sk.W) : [A[0] + e * f.dir, A[1] + (m.su ? -e * .2 : 6)];
      const pt = []; for (let i = 0; i <= 14; i++) { const q = i / 14; pt.push([A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q + Math.sin(q * 11 - t * 1.1) * 13 * Math.sin(q * 3.14) * (t < m.s ? 1.4 : .45)]); }
      if (m.fune) gesso(() => pt.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); else SG.nastro(g, pt, 5.4, '#e9bd3a', 1);
    }
    if (f.st === 'mossa' && m.id === 'scala' && t < 34) gesso(() => { const x = f.x + 24 * f.dir, y0 = SU, y1 = SU - f.y - 150; for (const d of [-14, 14]) { g.moveTo(x + d, y0); g.lineTo(x + d, y1); } for (let y = y0 - 18; y > y1; y -= 26) { g.moveTo(x - 14, y); g.lineTo(x + 14, y); } }, Math.min(.8, (34 - t) / 12));
    if (f.st === 'mossa' && m.specchio && t < m.specchio[1] + 3 && t > 2) { const x = f.x + 50 * f.dir; g.save(); g.fillStyle = 'rgba(214,236,255,.2)'; g.beginPath(); g.ellipse(x, SU - 128, 21, 84, 0, 0, 7); g.fill(); g.restore(); gesso(() => { g.ellipse(x, SU - 128, 21, 84, 0, 0, 7); g.moveTo(x - 8, SU - 160); g.lineTo(x + 8, SU - 184); }); }
    if (f.st === 'guida') {
      const q = f.seq.q;
      if (q.lega && t >= q.lega[0] && t <= q.lega[1]) { const A = man('N'), B = mira(o, o.sk.W), pt = []; for (let i = 0; i <= 12; i++) { const z = i / 12; pt.push([A[0] + (B[0] - A[0]) * z, A[1] + (B[1] - A[1]) * z + Math.sin(z * 3.14) * 16]); } SG.nastro(g, pt, 5.4, '#e9bd3a', 1); avvolto(o); }
      if (q.fx === 'scatola' && t > 18 && t < 113) { const s = t > 84 ? 1 - (t - 84) / 26 * .28 : 1, l = 62 * s, h = 236 * s, x = o.x, y = SU; g.save(); g.fillStyle = 'rgba(230,240,255,.1)'; g.fillRect(x - l, y - h, 2 * l, h); g.restore(); gesso(() => { g.rect(x - l, y - h, 2 * l, h); const d = 22 * s; g.moveTo(x - l, y - h); g.lineTo(x - l + d, y - h - d); g.lineTo(x + l + d, y - h - d); g.lineTo(x + l, y - h); g.moveTo(x + l + d, y - h - d); g.lineTo(x + l + d, y - d); g.lineTo(x + l, y); }, .95); }
      if (q.fx === 'magma' && t > 72 && t < 104) { const z = Math.min(1, (t - 72) / 5) * Math.min(1, (104 - t) / 10), x = o.x, w = 58 * z; g.save(); for (const [c, k] of [['#17131c', 1.16], ['#d8352a', 1], ['#ff8a1c', .68], ['#ffe08a', .34]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, SU + 4); for (let i = 0; i <= 12; i++) g.lineTo(x - w * k * (.75 + .25 * Math.sin(i * 1.7 + S.t * .8)), SU - i * 46); for (let i = 12; i >= 0; i--) g.lineTo(x + w * k * (.75 + .25 * Math.sin(i * 1.9 + S.t * .9 + 2)), SU - i * 46); g.closePath(); g.fill(); } g.restore(); if (!S.fermo) gocce(x, SU - r() * 200, 2, 0, 9, '#ff8a1c', -.1); }
      if (q.arma && t >= q.arma[0] && t <= q.arma[1]) { /* il mattarello e' gia' nella posa */ }
    }
  }
  function scia(I, f) {
    const L = S.scie[f.n], m = f.m; let on = 0;
    if (f.st === 'mossa' && m.fin && !m.metro && !m.fune) { const p = f.stop > 0 || I.gelo ? -1 : m.fin.findIndex(w => f.t >= w[0] - 3 && f.t <= w[1] + 1); if (p >= 0) { const l = m.fin[p][2].lim || m.lim; if ('NDab'.includes(l)) { const [a, b] = SG.punta(f.sk, l, f.B); const A = mira(f, a), B = mira(f, b); L.push([A[0] + (B[0] - A[0]) * .55, A[1] + (B[1] - A[1]) * .55, B[0], B[1], 9]); on = 1; } } }
    else if (f.st === 'guida' && !f.stop) { const [a, b] = SG.punta(f.sk, 'N', f.B), A = mira(f, a), B = mira(f, b); L.push([A[0] + (B[0] - A[0]) * .55, A[1] + (B[1] - A[1]) * .55, B[0], B[1], 7]); }
    if (!S.fermo && f.stop <= 0) for (const q of L) q[4]--; while (L.length && L[0][4] <= 0) L.shift();
    if (L.length > 1) { const c = (TINTE[m && m.scia] || TINTE.vento); g.save(); for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (Math.hypot(p[2] - q[2], p[3] - q[3]) > 190) continue; g.globalAlpha = q[4] / 9 * .62; g.fillStyle = m && m.scia === 'fuoco' ? c[0] : c[1]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(q[2], q[3]); g.lineTo(q[0], q[1]); g.closePath(); g.fill(); } g.restore(); }
    if (f.st === 'mossa' && m.scia && f.stop <= 0 && !I.gelo && !S.fermo && f.t < m.tot * .6) { const [, b] = 'NDab'.includes(m.lim || 'N') ? SG.punta(f.sk, m.lim || 'N', f.B) : [0, f.sk.W], B = mira(f, b); if (m.scia === 'fuoco') fx('fiamma', { x: B[0], y: B[1], vx: -f.dir * 1.2, vy: -1.4, r: 11 + r() * 12, d: 16 }); else if (m.scia === 'acqua') gocce(B[0], B[1], 2, -f.dir, 4, r() > .5 ? '#dff6f0' : '#2ea6a6'); else if (f.t % 2) fx('linea', { x: f.x - f.dir * 20, y: SU - f.y - 40 - r() * 130, l: 50 + r() * 70, dir: -f.dir, d: 9 }); }
  }

  function proiettile(p) {
    const O = SG.PARTI.oggetti, y = SU - p.y, t = p.t, sp = (n, w, h, ax = .5, ay = .5) => { const o = O[n]; g.drawImage(SG.oggetti, o[0], o[1], o[2], o[3], -w * ax, -h * ay, w, h); };
    g.save(); g.translate(p.x, y); g.scale(p.dir, 1);
    if (p.k === 'tizzone') { const c = 1 + p.caldo * .07, s = (.41 + Math.sin(t * .9) * .02) * c; g.scale(1 + Math.sin(t * .7) * .05, 1); sp('fuoco', 339 * s, 181 * s, .76, .5); if (!S.fermo) fx('fiamma', { x: p.x - p.dir * 34, y: y + (r() - .5) * 26, vx: -p.dir * 1.5, vy: -.8, r: 7 + r() * 9, d: 15 }); }
    else if (p.k === 'onda' || p.k === 'mare') { const M = p.k === 'mare', w = M ? 330 : 128, h = M ? 260 : 100, b = Math.sin(t * .35) * (M ? 9 : 4), q = Math.min(1, t / 9); g.translate(0, p.y + 7); g.scale(1, q); if (M) { g.save(); g.globalAlpha = .9; g.translate(-110, 0); g.scale(.9, .78 + Math.cos(t * .3) * .05); sp('onda', w, h, .5, 1); g.restore(); } g.scale(1, 1 + b / 90); sp('onda', w, h, .5, 1); if (!S.fermo) gocce(p.x + (r() - .3) * w * .5, SU - h * (.3 + r() * .6), M ? 3 : 1, -p.dir, M ? 7 : 3.5, r() > .4 ? '#dff6f0' : '#1f8a8c'); }
    else if (p.k === 'ciabatta') { g.rotate(t * .42); sp('ciabatta', 66, 27); }
    else if (p.k === 'spilli') { g.rotate(-Math.atan2(p.vy, Math.abs(p.vx))); for (let i = -1; i < 2; i++) { const a = [i ? -8 : 0, i * 11]; g.lineCap = 'round'; for (const [c, w] of [[INK, 5], ['#e8edf2', 2.2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0] - 24, a[1]); g.lineTo(a[0] + 24, a[1]); g.stroke(); } g.fillStyle = [POM, ZAF, ZUC][i + 1]; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(a[0] - 26, a[1], 5, 0, 7); g.fill(); g.stroke(); } }
    else if (p.k === 'gesso') { const q = Math.min(1, t / 20); g.translate(0, 3); g.scale(1, .3); g.strokeStyle = p.lega > 50 ? '#ffd87a' : '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.setLineDash([16, 12]); g.lineDashOffset = -t * .6; g.beginPath(); g.arc(0, 0, 34, 0, 6.3 * q); g.stroke(); g.setLineDash([]); if (q === 1) { g.globalAlpha = .6 + .4 * Math.sin(t * .12); g.beginPath(); g.moveTo(-17, -17); g.lineTo(17, 17); g.moveTo(17, -17); g.lineTo(-17, 17); g.stroke(); } }
    g.restore();
    if (p.k === 'muro') { const a = Math.min(1, t / 8, p.vita / 30) * (p.colpi / p.tot * .5 + .5); g.save(); g.fillStyle = `rgba(225,240,255,${.13 * a})`; g.fillRect(p.x - 9, SU - 196, 26, 194); g.restore(); gesso(() => { g.rect(p.x - 9, SU - 190, 18, 190); g.moveTo(p.x - 9, SU - 190); g.lineTo(p.x + 3, SU - 204); g.lineTo(p.x + 21, SU - 204); g.lineTo(p.x + 9, SU - 190); g.moveTo(p.x + 21, SU - 204); g.lineTo(p.x + 21, SU - 14); g.lineTo(p.x + 9, SU); }, .85 * a); }
  }

  function effetto(e) {
    const q = e.t / e.d; g.save();
    if (e.k === 'stella') {
      const s = q < .25 ? .55 + q * 1.8 : 1 + (q - .25) * .25, sot = q < .4 ? 1 : 1 - (q - .4) / .6; g.translate(e.x, e.y); g.rotate(e.a);
      const f = (k, k2) => { g.beginPath(); for (let i = 0; i < e.n * 2; i++) { const z = Math.sin(e.seme + i * 12.9) * .5 + .5, l = i % 2 ? e.r * (.3 + z * .1) * k2 : e.r * (.65 + z * .55) * k; g.lineTo(Math.cos(i * Math.PI / e.n) * l * s, Math.sin(i * Math.PI / e.n) * l * s); } g.closePath(); };
      f(1.12 * (.6 + .4 * sot), 1.35 * sot); g.fillStyle = INK; g.fill(); f(.6 + .4 * sot, sot); g.fillStyle = e.c[0]; g.fill(); f(.66 * (.5 + .5 * sot), .8 * sot); g.fillStyle = e.c[1]; g.fill(); if (q < .4) { f(.4, .55); g.fillStyle = '#fff'; g.fill(); }
    } else if (e.k === 'raggi') { g.translate(e.x, e.y); g.lineCap = 'round'; for (let i = 0; i < e.n; i++) { const z = Math.sin(e.seme + i * 78.2) * .5 + .5, a = (e.dir > 0 ? 0 : Math.PI) + (Math.sin(e.seme * 3 + i * 41.7)) * 1.25, l0 = e.r * (.3 + q * 1.1), l1 = l0 + e.r * (.35 + z * .5) * (1 - q); g.strokeStyle = i % 3 ? INK : '#fff'; g.lineWidth = (1 - q) * (2 + z * 4.5); g.beginPath(); g.moveTo(Math.cos(a) * l0, Math.sin(a) * l0); g.lineTo(Math.cos(a) * l1, Math.sin(a) * l1); g.stroke(); } }
    else if (e.k === 'anello') { g.globalAlpha = 1 - q; g.strokeStyle = e.c; g.lineWidth = 9 * (1 - q) + 1; g.beginPath(); g.ellipse(e.x, e.y, e.r * (.3 + .7 * Math.sqrt(q)), e.r * (.3 + .7 * Math.sqrt(q)) * .92, 0, 0, 7); g.stroke(); }
    else if (e.k === 'goccia') { e.x += e.vx; e.y += e.vy; e.vy += e.gr; e.vx *= .96; if (e.y > SU + 14) e.t = e.d; g.fillStyle = e.col; g.beginPath(); g.ellipse(e.x, e.y, e.r * (1 - q) + Math.hypot(e.vx, e.vy) * .35, e.r * (1 - q), Math.atan2(e.vy, e.vx), 0, 7); g.fill(); }
    else if (e.k === 'polvere') { e.x += e.vx; e.y += e.vy; e.vx *= .93; g.globalAlpha = (1 - q) * .42; g.fillStyle = '#d9cbb4'; g.beginPath(); g.arc(e.x, e.y, e.r * (.6 + q), 0, 7); g.fill(); }
    else if (e.k === 'fiamma') { e.x += e.vx; e.y += e.vy; g.globalAlpha = 1 - q; const R = e.r * (1 - q * .7); g.fillStyle = q < .25 ? '#ffe08a' : q < .55 ? '#ff9a2a' : '#c8321c'; g.beginPath(); g.moveTo(e.x, e.y - R * 1.7); g.quadraticCurveTo(e.x + R * 1.2, e.y, e.x, e.y + R); g.quadraticCurveTo(e.x - R * 1.2, e.y, e.x, e.y - R * 1.7); g.fill(); }
    else if (e.k === 'linea') { g.globalAlpha = (1 - q) * .75; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(e.x + e.dir * q * 60, e.y); g.lineTo(e.x + e.dir * (q * 60 + e.l * (1 - q)), e.y); g.stroke(); }
    else if (e.k === 'scudo') { g.translate(e.x, e.y); g.scale(-e.dir, 1); g.globalAlpha = 1 - q; for (let i = 0; i < 3; i++) { g.strokeStyle = [INK, ZUC, '#d9ecff'][i]; g.lineWidth = [11, 7, 2.6][i] * (1 - q * .6); g.beginPath(); g.arc(-e.r * .9, 0, e.r * (1 + q * .7), -.95, .95); g.stroke(); } }
    else if (e.k === 'vetro') { g.translate(e.x, e.y); for (let i = 0; i < 13; i++) { const a = i * .48 + e.s, l = q * 95 * (.5 + (i * 37 % 10) / 12); g.save(); g.translate(Math.cos(a) * l, Math.sin(a) * l + q * q * 60); g.rotate(a + q * 5); g.globalAlpha = 1 - q; g.fillStyle = i % 2 ? 'rgba(236,246,255,.92)' : 'rgba(170,205,235,.85)'; g.strokeStyle = INK; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-9, 5); g.lineTo(3, -13); g.lineTo(9, 7); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
    g.restore(); if (!S.fermo) e.t++;
  }

  /* ---------- HUD ---------- */
  const scrivi = (s, x, y, q, col, al = 'center', sp = q * .16, f = 'Bangers') => { g.font = `${q}px ${f}`; g.textAlign = al; g.lineJoin = 'round'; if (sp) { g.strokeStyle = INK; g.lineWidth = sp; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  const par = (x, y, w, h, k) => { g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w + k, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); };
  function hud(I) {
    const Bw = 336;
    for (const f of I.f) {
      const L = f.n === 0, s = L ? 1 : -1; g.save(); if (!L) { g.translate(W, 0); g.scale(-1, 1); }       // disegno a sinistra, il secondo e' lo specchio
      const x = 88, y = 24, q = cl(f.vita / f.c.vita, 0, 1); S.disp[f.n] = f.combo && I.fase === 'lotta' ? S.disp[f.n] : S.disp[f.n] + (q - S.disp[f.n]) * .09; if (S.disp[f.n] < q) S.disp[f.n] = q;
      g.save(); g.beginPath(); g.rect(14, 14, 64, 64); g.fillStyle = INK; g.fill(); g.restore(); const bad = f.vita / f.c.vita < .25 || f.st === 'colpo' || f.st === 'volo' || f.st === 'vittima', im = img[(bad ? 's' : 'r') + f.id]; g.save(); const sx = f.lampo ? 0 : 0; if (im) g.drawImage(im, 60, 0, 264, 264, 17 + sx, 17, 58, 58); g.restore();
      par(x - 4, y - 4, Bw + 8, 30, -8); g.fillStyle = INK; g.fill(); par(x, y, Bw, 22, -7); g.fillStyle = '#4b2230'; g.fill();
      const da = v => x + Bw * (1 - v);                       // l'energia si consuma verso l'esterno
      par(da(S.disp[f.n]), y, Bw * S.disp[f.n], 22, -7); g.fillStyle = CARTA; g.fill(); if (q > 0) { par(da(q), y, Bw * q, 22, -7); g.fillStyle = q < .25 ? (S.t % 24 < 12 ? POM : '#ff6a4a') : ZAF; g.fill(); par(da(q), y, Bw * q, 7, -2.3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); }
      for (let i = 0; i < I.max; i++) { g.beginPath(); g.arc(x + Bw - 14 - i * 24, 64, 8, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + Bw - 14 - i * 24, 64, 5, 0, 7); g.fillStyle = f.vinti > i ? ZAF : '#4a4152'; g.fill(); }
      if (f.id === 'brace') for (let i = 0; i < 3; i++) { par(x + 150 + i * 25, 59, 20, 10, -4); g.fillStyle = INK; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); if (f.tempra > i) { g.fillStyle = ['#c8541c', '#ff7a1c', '#ffd24a'][i]; g.fill(); } }
      // barra delle super
      const by = 508, bw = 264; par(22 - 4, by - 4, bw + 8, 22, 6); g.fillStyle = INK; g.fill();
      for (let i = 0; i < 3; i++) { const v = cl(f.barra / 100 - i, 0, 1), xx = 22 + i * (bw / 3), ww = bw / 3 - 4; par(xx, by, ww, 14, 4); g.fillStyle = '#39323f'; g.fill(); if (v > 0) { par(xx, by, ww * v, 14, 4); g.fillStyle = f.barra >= 300 ? (S.t % 20 < 10 ? '#fff0b8' : ZAF) : v === 1 ? ZAF : ZUC; g.fill(); } }
      g.restore();
      scrivi(SG.LOTTATORI[f.id].nome, L ? 90 : W - 90, 73, 22, CARTA, L ? 'left' : 'right', 4);
      if (f.barra >= 300) scrivi('Super', L ? 300 : W - 300, 523, 22, S.t % 20 < 10 ? '#fff0b8' : ZAF, L ? 'left' : 'right', 4);
      const c = S.combo[f.n]; if (c) { c.t++; const z = c.t < 6 ? 1.5 - c.t * .083 : 1, xx = L ? 34 : W - 34; if (c.fine) c.f = (c.f || 0) + 1; g.save(); g.globalAlpha = c.f > 45 ? Math.max(0, 1 - (c.f - 45) / 14) : 1; scrivi(c.n, xx, 176, 62 * z, ZAF, L ? 'left' : 'right', 11); g.font = '62px Bangers'; const w = g.measureText(c.n).width + 12; scrivi('Combo', L ? xx + w : xx - w, 176, 28, CARTA, L ? 'left' : 'right', 6); scrivi(c.d + ' damage', xx, 204, 19, CARTA, L ? 'left' : 'right', 5, 'Chakra'); g.restore(); if (c.f > 58) S.combo[f.n] = null; }
    }
    par(W / 2 - 35, 13, 70, 54, 0); g.fillStyle = INK; g.fill(); scrivi(I.allen ? '∞' : Math.ceil(I.tempo / 60), W / 2, 57, 46, !I.allen && I.tempo < 600 ? POM : CARTA, 'center', 0);
    const s = S.scritta; if (s) { s.t++; const L = s.n === 0, z = s.t < 6 ? 1.6 - s.t * .1 : 1; g.save(); g.globalAlpha = s.t > 40 ? 1 - (s.t - 40) / 12 : 1; scrivi(s.s, s.c ? W / 2 : L ? 34 : W - 34, s.c ? 170 : 116, 34 * z, s.c ? CARTA : POM, s.c ? 'center' : L ? 'left' : 'right', 7); g.restore(); if (s.t > 51) S.scritta = null; }
    const m = S.msg; if (m) { m.t++; const z = m.t < 8 ? 2.6 - m.t * .2 : 1 + (m.t - 8) * .0006, a = m.t < 4 ? m.t / 4 : m.t > m.d - 10 ? Math.max(0, (m.d - m.t) / 10) : 1; g.save(); g.globalAlpha = a; g.translate(W / 2, m.y || 270); g.rotate(-.045); g.scale(z, z); if (m.t < 8) S.sc = Math.max(S.sc, 3); scrivi(m.s, 5, 7, m.q || 104, INK); scrivi(m.s, 0, 0, m.q || 104, m.c || CARTA); g.restore(); if (m.t >= m.d) S.msg = null; }
  }
  function superbo(I) {                               // presentazione della super: tutto fermo, ritratto e nome
    const s = S.sup; if (!s) return; s.t++; const f = I.f[s.n], t = s.t, L = s.n === 0; if (t > 52) { S.sup = null; return; }
    const e = t < 9 ? 1 - (1 - t / 9) ** 3 : t > 42 ? 1 - ((t - 42) / 10) ** 2 : 1; g.save();
    g.save(); g.beginPath(); g.moveTo(0, 270 - 92 * e); g.lineTo(W, 232 - 92 * e); g.lineTo(W, 232 + 104 * e); g.lineTo(0, 270 + 104 * e); g.closePath(); g.fillStyle = SG.LOTTATORI[f.id].tinta; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.clip();
    g.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 22; i++) { const y = 130 + i * 13, x = ((i * 173 + t * 46) % 1300) - 150; g.lineWidth = 2 + i % 3 * 2; g.beginPath(); g.moveTo(L ? W - x : x, y); g.lineTo(L ? W - x + 170 : x - 170, y); g.stroke(); }
    const im = img['r' + f.id]; if (im) { g.save(); const x = L ? -40 + e * 60 + t * .7 : W + 40 - e * 60 - t * .7; g.translate(x, 98); if (!L) g.scale(-1, 1); g.beginPath(); g.rect(0, 0, 318, 318); g.clip(); g.drawImage(im, 0, 0, 318, 318); g.restore(); } g.restore();
    const nm = f.c.sup.nome; g.translate(L ? 640 : 320, 278); g.rotate(-.04); g.scale(t < 9 ? 2 - t / 9 : 1, t < 9 ? 2 - t / 9 : 1); g.globalAlpha = Math.min(1, t / 5) * e; const q = Math.min(66, 1000 / nm.length); scrivi(nm, 0, 0, q, CARTA, 'center', 13); g.restore();
  }

  /* ---------- fotogramma ---------- */
  SG.disegna = (ctx, I, opz = {}) => {
    g = ctx; S.t++; S.fermo = opz.fermo; const [a, b] = I.f, mx = (a.x + b.x) / 2, vicino = Math.abs(a.x - b.x);
    let zt = 1 + (1 - cl((vicino - 180) / 420, 0, 1)) * .1; const alto = Math.max(a.y, b.y); zt -= cl((alto - 90) / 260, 0, 1) * .09; let ct = cl(mx, -SG.MONDO.cam, SG.MONDO.cam);
    if (I.gelo > 8 && S.sup) { zt = 1.22; ct = cl(I.f[S.sup.n].x, -SG.MONDO.cam - 60, SG.MONDO.cam + 60); } if (S.ko && I.ft < 60) zt += .16;
    if (vicino > 760) zt = Math.min(zt, .96);
    if (!S.fermo) { S.cam += (ct - S.cam) * .13; S.zoom += (Math.max(1, zt) - S.zoom) * .08; S.colpoZoom = (S.colpoZoom || 0) * .82; S.sc *= .86; }
    const z = S.zoom + (S.colpoZoom || 0), sx = (r() - .5) * S.sc, sy = (r() - .5) * S.sc;
    g.save(); g.translate(W / 2 + sx, SU + sy); g.scale(z, z); g.translate(-W / 2, -SU + (alto > 150 ? (alto - 150) * .3 : 0));
    const due = S.ko && I.ft < 46;
    if (due) { S.fermo2 = 1; g.fillStyle = I.ft % 60 < 5 ? '#fff' : POM; g.fillRect(-100, -120, W + 200, H + 240); const o = I.vince < 2 ? I.f[1 - I.vince] : a, x = o.x - S.cam + W / 2, y = SU - o.y - 100; g.fillStyle = INK; for (let i = 0; i < 26; i++) { const q = i * .2417 + .1, w = .012 + (i * 7 % 5) * .006; g.beginPath(); g.moveTo(x + Math.cos(q) * 190, y + Math.sin(q) * 190); g.lineTo(x + Math.cos(q - w) * 1400, y + Math.sin(q - w) * 1400); g.lineTo(x + Math.cos(q + w) * 1400, y + Math.sin(q + w) * 1400); g.fill(); } }
    else { arena(I.arena, S.cam); meteo(I.arena); if (I.gelo > 8 || S.sup) { g.fillStyle = 'rgba(12,8,20,.66)'; g.fillRect(-100, -120, W + 200, H + 240); } }
    g.translate(W / 2 - S.cam, 0);
    for (const c of S.crepe) { c.t++; g.save(); g.globalAlpha = Math.max(0, 1 - c.t / 200); g.strokeStyle = INK; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = i * .7 + c.s; let x = c.x, y = SU + 4; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 4; k++) { x += Math.cos(q + Math.sin(c.s + i * k) * .6) * 27; y += Math.sin(q + Math.sin(c.s + i * k) * .6) * 7; g.lineTo(x, y); } g.stroke(); } g.restore(); } S.crepe = S.crepe.filter(c => c.t < 200);
    if (!due) for (const f of I.f) { const k = cl(1 - f.y / 420, .35, 1), x = f.x + (f.sk ? (f.sk.P[0] * f.dir) : 0); g.fillStyle = `rgba(14,8,20,${.42 * k})`; g.beginPath(); g.ellipse(x, SU + 3, 62 * k * (f.st === 'terra' ? 1.5 : 1), 11 * k, 0, 0, 7); g.fill(); }
    for (const p of I.pr) if (p.k === 'gesso' || p.k === 'muro') proiettile(p);
    const agg = f => f.st === 'mossa' || f.st === 'guida' ? 1 : 0, ord = agg(a) > agg(b) ? [b, a] : [a, b]; if (agg(a) === agg(b) && a.st === 'colpo') ord.reverse();
    if (a.st === 'guida' || b.st === 'guida') { const gd = a.st === 'guida' ? a : b, q = gd.seq.q; if (q.fx === 'magma') { attrezzi(I, gd); } }
    for (const f of ord) {
      if (due) { lottatore(I, f, f.n === I.vince ? INK : CARTA, 1); continue; } scia(I, f);
      const lam = S.lampo[f.n] > 0; if (lam && !S.fermo) S.lampo[f.n]--; const ex = f.m && f.m.ex && f.t < 26, inc = f.arm > 0 && f.st === 'mossa';
      if (lam) lottatore(I, f, '#fff', .82); else if (ex) lottatore(I, f, S.t % 6 < 3 ? ZAF : '#fff', .4); else if (inc && S.t % 8 < 4) lottatore(I, f, ZAF, .3); else if (f.m && f.m.sup && f.t < 14) lottatore(I, f, '#fff', S.t % 8 < 4 ? .35 : 0.01); else lottatore(I, f);
      if (!(f.st === 'guida' && f.seq.q.fx === 'magma')) attrezzi(I, f);
    }
    for (const p of I.pr) if (p.k !== 'gesso' && p.k !== 'muro') proiettile(p);
    for (const e of S.fx) effetto(e); S.fx = S.fx.filter(e => e.t < e.d); if (S.fx.length > 260) S.fx.splice(0, S.fx.length - 260);
    if (opz.scatole) for (const f of I.f) { const R = (c, q) => { g.fillStyle = c; g.fillRect(q[0], SU - q[3], q[2] - q[0], q[3] - q[1]); }; for (const q of SG.carne(f)) R('rgba(60,140,255,.32)', q); const L = SG.lama(f); if (L) R('rgba(255,40,40,.5)', L); } if (opz.scatole) for (const p of I.pr) { const q = SG.ingombro(p); g.fillStyle = 'rgba(255,40,40,.4)'; g.fillRect(q[0], SU - q[3], q[2] - q[0], q[3] - q[1]); }
    g.restore();
    if (S.attesaKo && I.ft > 44) { S.attesaKo = 0; S.msg = { s: 'K.O.', t: 0, d: 74, c: POM, q: 190 }; }
    if (!due) hud(I); superbo(I);
  };
  SG.scrivi = (ctx, ...a) => { g = ctx; scrivi(...a); };
})();
