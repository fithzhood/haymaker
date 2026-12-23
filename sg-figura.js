/* Sganassone — figura: monta i pezzi dipinti sullo scheletro. Disegna in coordinate del lottatore (rivolto a destra). */
(function () {
  const SG = window.SG, D = Math.PI / 180;
  const atl = {}, caric = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  SG.caricaFigure = async (V) => {
    const q = V || '';
    for (const n in SG.CORPI) for (const l of ['', '-b']) {
      const i = await caric('parti/' + n + l + '.webp' + q), c = document.createElement('canvas');
      c.width = i.width; c.height = i.height; const g = c.getContext('2d');
      g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,14,48,.36)'; g.fillRect(0, 0, c.width, c.height);
      atl[n + l] = { chiaro: i, scuro: c };
    }
    SG.oggetti = await caric('parti/oggetti.webp' + q);
  };

  let g, A, R;                                  // contesto, immagine in uso, rettangoli
  /* Un arto e' un tubo solo: due pezzi raddrizzati, tagliati a fette e piegati attorno al giunto lungo un arco.
     Vicino al giunto le larghezze dei due pezzi si raccordano, cosi' il contorno resta continuo. */
  function fetta(r, s, w, sl, cx, cy, ang, kx, flip, al, be, dentro) { // s,w in pixel di gioco lungo l'asse; al,be: scala e scarto trasversali
    let x0 = r[4] + s * sl, sw = w * sl; const a0 = Math.max(0, x0), a1 = Math.min(r[2], x0 + sw); if (a1 - a0 < .05) return;
    let y0 = 0, y1 = r[3]; if (dentro) { const v = (dentro[1] * flip / kx - be) / al + r[5]; if (dentro[0] * flip > 0) y1 = Math.min(y1, v); else y0 = Math.max(y0, v); if (y1 - y0 < .5) return; }
    g.save(); g.translate(cx, cy); g.rotate(ang); g.scale(1, kx * flip); g.drawImage(A, r[0] + a0, r[1] + y0, a1 - a0, y1 - y0, (a0 - x0) / sl - w / 2, (y0 - r[5]) * al + be, (a1 - a0) / sl, (y1 - y0) * al); g.restore();
  }
  function tubo(n1, n2, a, b, c, k, flip) {
    const r1 = R[n1], r2 = R[n2], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), s1 = (r1[6] - r1[4]) / l1, s2 = (r2[6] - r2[4]) / l2;
    const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(c[1] - b[1], c[0] - b[0]); let dl = a2 - a1; while (dl > Math.PI) dl -= 2 * Math.PI; while (dl < -Math.PI) dl += 2 * Math.PI;
    const t1 = r1[10], b1 = r1[11], t2 = r2[8], b2 = r2[9], tm = (t1 + t2) / 2, bm = (b1 + b2) / 2, hw = (tm + bm) / 2 * k, d = Math.min(hw * .8, l1 * .3, l2 * .3), z = Math.min(15, l1 * .28, l2 * .28), ad = Math.abs(dl), sg = Math.sign(dl) || 1;
    const lega = (t, bb, q) => { const T = t + (tm - t) * q, Q = bb + (bm - bb) * q, al = (T + Q) / (t + bb); return [al, t * al - T]; };       // q=1 sul giunto
    const u1 = [Math.cos(a1), Math.sin(a1)], u2 = [Math.cos(a2), Math.sin(a2)], st = (x) => x * x * (3 - 2 * x), N = 5, C1 = Math.max(12, r1[4] / s1 + 1), C2 = (r2[2] - r2[6]) / s2 + 2;
    const dr1 = (s, w, q) => { const [al, be] = lega(t1, b1, q); fetta(r1, s, w, s1, a[0] + u1[0] * (s + w / 2), a[1] + u1[1] * (s + w / 2), a1, k, flip, al, be); };
    const dr2 = (s, w, q) => { const [al, be] = lega(t2, b2, q); fetta(r2, s, w, s2, b[0] + u2[0] * (s + w / 2), b[1] + u2[1] * (s + w / 2), a2, k, flip, al, be); };
    dr2(d + z, l2 - d - z + C2, 0); for (let i = 0; i < N; i++) dr2(d + z - (i + 1) * z / N - .3, z / N + .7, st((i + .5) / N) * .8);
    dr1(-C1, l1 - d - z + C1, 0); for (let i = 0; i < N; i++) dr1(l1 - d - z + i * z / N - .4, z / N + .7, st((i + .5) / N) * .8);
    // il giunto: un arco tangente ai due segmenti
    const M = Math.max(4, Math.ceil(ad / .13)), q = ad > .04, ro = q ? d / Math.tan(ad / 2) : 0, arco = q ? ro * ad : 2 * d, cx = b[0] - u1[0] * d - u1[1] * ro * sg, cy = b[1] - u1[1] * d + u1[0] * ro * sg, w = arco / M + hw * ad / M * 1.25 + .8;
    for (let i = 0; i < M; i++) {
      const v = (i + .5) / M, an = a1 + dl * v; let x, y; if (q) { x = cx + Math.sin(an) * ro * sg; y = cy - Math.cos(an) * ro * sg; } else { x = b[0] + u1[0] * d * (2 * v - 1); y = b[1] + u1[1] * d * (2 * v - 1); }
      const den = q && ro < hw * 1.2 ? [sg, sg * (ro + 1.2)] : null, s = v * 2 * d - d, m = .8 + .2 * (1 - Math.abs(s) / d);   // s: distanza dal giunto lungo l'arto
      if (s < 0) { const [al, be] = lega(t1, b1, m); fetta(r1, l1 + s - w / 2, w, s1, x, y, an, k, flip, al, be, den); }
      else { const [al, be] = lega(t2, b2, m); fetta(r2, s - w / 2, w, s2, x, y, an, k, flip, al, be, den); const o = 1 - s / d; if (o > .05) { const [a3, b3] = lega(t1, b1, m); g.globalAlpha = o * .75; fetta(r1, l1 - w / 2, w, s1, x, y, an, k, flip, a3, b3, den); g.globalAlpha = 1; } }
    }
  }
  function appeso(r, x, y, ang, kx, ky) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(kx, ky); g.drawImage(A, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); g.restore();
  }
  function arto(s, l, B, f) {
    const br = l === 'N' ? [s.sN, s.eN, s.mN, s.gN] : [s.sD, s.eD, s.mD, s.gD];
    return br;
  }
  function braccio(s, l, B, p, f) {
    const [a, b, c, ang] = arto(s, l, B), h = (p['h' + l] === 'mano' ? 'mano' : 'pugno') + ((l === 'N') === (f > 0) ? 'D' : ''), r = R[h];
    const mano = () => { g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.scale(B.km, B.km * f); g.drawImage(A, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); g.restore(); };
    tubo('up', 'av', a, b, c, B.kb, f);
    if (l === 'N' && p.o && SG.arnese) SG.arnese(g, p.o, c, ang, p.oa, f, B, A, R);
    mano();
  }
  function gamba(s, l, B, f) {
    const h = l === 'N' ? s.pN : s.pD, k = l === 'N' ? s.kN : s.kD, c = l === 'N' ? s.fN : s.fD, ap = l === 'N' ? s.aN : s.aD;
    const as = Math.atan2(c[1] - k[1], c[0] - k[0]) - Math.PI / 2;
    tubo('co', 'st', h, k, c, B.kg, f);
    // piede: il gambale segue lo stinco, la suola segue il piede, in mezzo si piega
    const r = R.piede, y0 = r[5]; let da = ap - as; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; da = Math.max(-.85, Math.min(.85, da));
    const tagli = [[0, y0 - 25, 0]]; for (let i = 0; i < 8; i++) tagli.push([y0 - 30 + i * 6, y0 - 17 + i * 6, (i + 1) / 9]); tagli.push([y0 + 17, r[3], 1]);
    for (const [ya, yb, t] of tagli) {
      if (yb - ya < 1) continue;
      g.save(); g.translate(c[0], c[1]); g.rotate(as + da * t); g.scale(B.kf * f, B.kf);
      g.drawImage(A, r[0], r[1] + ya, r[2], yb - ya, -r[4], ya - y0, r[2], yb - ya); g.restore();
    }
  }
  function busto(s, B, oscilla, V) {
    const r = R.torso, Kx = r[4], Ky = r[5], Px = r[6], Py = r[7], h = Py - Ky, sc = B.T / h, f = Math.sign(s.u || 1), sx = sc * f * Math.max(.62, Math.abs(s.u));
    const fette = [[-Ky, h * .42, 1]];
    for (let i = 0; i < 11; i++) fette.push([h * (.42 + i * .03), h * (.42 + (i + 1) * .03), 1 - (i + .5) / 11]);
    fette.push([h * .75, h * 1.02, 0]);
    const giu = r[3] - Ky; // resto sotto al bacino
    const ng = B.gonna ? 26 : 1, acc = B.gonna && Math.abs(Math.cos(s.ap)) > .8 && Math.cos(s.ap) > 0 && V.terra ? Math.max(.45, Math.min(1, (-s.P[1] - 4) / (giu * sc))) : 1;
    for (let i = 0; i < ng; i++) fette.push([h * 1.02 + (giu - h * 1.02) * i / ng, h * 1.02 + (giu - h * 1.02) * (i + 1) / ng, B.gonna ? -(i + 1) / ng : 0]);
    let gx = s.P[0], gy = s.P[1];
    for (const [ya, yb, t] of fette) {
      const ym = (ya + yb) / 2, v = 1 - ym / h; let ang, x, y, tag = 0;
      if (t >= 0) {
        ang = s.ap + (s.ac - s.ap) * t;
        const W = s.W, up = v > .36, q = up ? (v - .36) / .64 : v / .36, a = up ? W : s.P, b = up ? s.K : W;
        x = a[0] + (b[0] - a[0]) * q; y = a[1] + (b[1] - a[1]) * q;
      } else {
        ang = s.ap; const d = (yb - ya) * sc * acc, sp = Math.tan(Math.max(-.62, Math.min(.62, oscilla - s.ap))) * Math.min(1, -t * 1.3) * d, x0 = gx, y0 = gy; tag = -sp / d * f * sc / Math.abs(sx) * acc;
        gx = x0 - Math.sin(ang) * d - Math.cos(ang) * sp; gy = y0 + Math.cos(ang) * d - Math.sin(ang) * sp; x = (x0 + gx) / 2; y = (y0 + gy) / 2;
      }
      const cx = Kx + (Px - Kx) * (1 - v), e = t < 0 ? 1.2 : 1.2 / sc;
      const s0 = Math.max(0, Ky + ya - e), s1 = Math.min(r[3], Ky + yb + e);
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(sx, t < 0 ? sc * acc : sc); if (tag) g.transform(1, 0, tag, 1, 0, 0);
      g.drawImage(A, r[0], r[1] + s0, r[2], s1 - s0, -cx, s0 - (Ky + ym), r[2], s1 - s0); g.restore();
    }
  }
  function testa(s, B, e) {
    const r = R['t' + (e || 0)] || R.t0, f = Math.sign(s.u || 1);
    g.save(); g.translate(s.K[0] + (s.Kn[0] - s.K[0]), s.Kn[1]); g.rotate(s.ah); g.scale(B.kt * f * Math.max(.6, Math.abs(s.u)), B.kt);
    g.drawImage(A, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); g.restore();
  }

  // Cose che si muovono da sole (treccia, metro da sarta, borsa): catene di punti in coordinate di mondo
  function catena(V, id, x, y, n, passo, grav, fermo) {
    let c = V[id]; if (!c || Math.hypot(c[0].x - x, c[0].y - y) > 160) { c = V[id] = []; for (let i = 0; i < n; i++) c.push({ x, y: y + i * passo, px: x, py: y + i * passo }); }
    if (!fermo) for (let i = 1; i < n; i++) { const p = c[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + grav; }
    c[0].x = c[0].px = x; c[0].y = c[0].py = y;
    for (let k = 0; k < 4; k++) for (let i = 1; i < n; i++) {
      const a = c[i - 1], b = c[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (d - passo) / d;
      if (i === 1) { b.x -= dx * m; b.y -= dy * m; } else { a.x += dx * m * .5; a.y += dy * m * .5; b.x -= dx * m * .5; b.y -= dy * m * .5; }
    }
    for (const p of c) if (p.y > -3) p.y = -3;
    return c;
  }
  // V = stato visivo del lottatore {fx, fy, dir, fermo}; locale = mondo riflesso
  const loc = (V, p) => [(p.x - V.x) * V.dir, p.y - V.y];
  function treccia(V, s, B) {
    const r = R.treccia, ax = s.Kn[0] + (Math.sin(s.ah) * 14 - Math.cos(s.ah) * 13) * Math.sign(s.u || 1), ay = s.Kn[1] - 10 * Math.cos(s.ah);
    const c = catena(V, 'tr', V.x + ax * V.dir, V.y + ay, 6, 11, .75, V.fermo), n = c.length - 1, hh = (r[3] - 4) / n;
    for (let i = n - 1; i >= 0; i--) {
      const a = loc(V, c[i]), b = loc(V, c[i + 1]);
      g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); g.scale(.34, 11 / hh);
      g.drawImage(A, r[0], r[1] + i * hh, r[2], hh + 6, -r[2] / 2, -2, r[2], hh + 6); g.restore();
    }
  }
  function nastro(pt, w, col, segni) {
    g.lineJoin = g.lineCap = 'round'; g.beginPath(); pt.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.strokeStyle = '#1b1210'; g.lineWidth = w + 2.4; g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    if (segni) { g.strokeStyle = '#3a2412'; g.lineCap = 'butt'; g.lineWidth = w * .55; g.setLineDash([.7, 3.1]); g.stroke(); g.setLineDash([]); }
  }
  SG.nastro = (ctx, pt, w, col, segni) => { g = ctx; nastro(pt, w, col, segni); };
  function metro(V, s, B, davanti) {
    const f = Math.sign(s.u || 1), c = Math.cos(s.ac), z = Math.sin(s.ac), q = (dx, dy) => [s.K[0] + dx * f * c - dy * z, s.K[1] + dx * f * z + dy * c];
    for (const [id, dx, n] of [['m1', -17, 6], ['m2', 9, 5]]) {
      const a = q(dx, 14), k = catena(V, id, V.x + a[0] * V.dir, V.y + a[1], n, 11, .6, V.fermo);
      nastro([q(dx * .7, 1), ...k.map(p => loc(V, p))], 4.6, '#e9bd3a', 1);
    }
  }
  function borsa(V, s, B) {
    const r = R.borsa, a = [s.P[0] - 13 * Math.sign(s.u || 1), s.P[1] - 20], c = catena(V, 'bo', V.x + a[0] * V.dir, V.y + a[1], 2, 20, 1.1, V.fermo), b = loc(V, c[1]);
    appeso([r[0], r[1], r[2], r[3], r[2] * .55, r[3] * .3], a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2 + .18, .25, .25);
  }

  // Arnesi in mano
  SG.arnese = (g, o, c, ang, oa, f, B, A, R) => {
    const m = { mattarello: ['mattarello', .33], forbici: ['forbici', .36] }[o];
    g.save(); g.translate(c[0], c[1]); g.rotate(ang); g.translate(B.hand * .5, 0); g.rotate(oa * D);
    if (m) { const r = R[m[0]]; if (r) { g.scale(m[1], m[1] * f); g.drawImage(A, r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]); } }
    else if (o === 'martello') { const r = SG.PARTI.oggetti.martello; g.scale(.3, .3 * f); g.drawImage(SG.oggetti, r[0], r[1], r[2], r[3], -r[2] * .2, -r[3] * .72, r[2], r[3]); }
    g.restore();
  };

  /* Disegna: ctx gia' traslato ai piedi del lottatore e riflesso se guarda a sinistra. */
  SG.figura = (ctx, chi, liv, s, p, V) => {
    g = ctx; const B = SG.CORPI[chi], at = atl[chi + (liv ? '-b' : '')]; if (!at) return;
    R = SG.PARTI[chi]; const f = Math.sign(s.u || 1);
    // la gonna segue le gambe, con un po' di ritardo
    const mg = Math.atan2(-((s.kN[0] + s.kD[0]) / 2 - s.P[0]), (s.kN[1] + s.kD[1]) / 2 - s.P[1]);
    if (V.gonna === undefined) V.gonna = mg; let dg = mg - V.gonna; while (dg > Math.PI) dg -= 2 * Math.PI; while (dg < -Math.PI) dg += 2 * Math.PI;
    if (!V.fermo) { V.vg = ((V.vg || 0) + dg * .12) * .8; V.gonna += V.vg; }
    A = at.scuro;
    if (chi === 'zip') borsa(V, s, B);
    if (chi === 'sestante') { A = at.chiaro; treccia(V, s, B); A = at.scuro; }
    if (!p.z) braccio(s, 'D', B, p, f);
    gamba(s, 'D', B, f);
    A = at.chiaro;
    if (!B.sopra) gamba(s, 'N', B, f);
    busto(s, B, B.gonna ? V.gonna : s.ap, V);
    if (B.sopra) gamba(s, 'N', B, f);
    testa(s, B, p.e);
    if (chi === 'filo') metro(V, s, B);
    if (p.z) braccio(s, 'D', B, p, f);
    braccio(s, 'N', B, p, f);
  };
})();
