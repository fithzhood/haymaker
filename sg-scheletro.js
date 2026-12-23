/* Sganassone — scheletro: da una posa (numeri) ai punti del corpo. Matematica pura, gira anche in node.
   Origine: a terra, sotto il lottatore. x avanti, y in giu'. Lunghezze in pixel di gioco. */
(function (R) {
  const SG = R.SG = R.SG || {};
  const D = Math.PI / 180;

  // Posa di base: guardia neutra. N = braccio vicino a chi guarda, D = braccio lontano (quello che guida).
  // a = piede vicino, b = piede lontano. Mani in lunghezze di braccio dalla spalla, piedi in lunghezze di gamba.
  const BASE = {
    x: 0, y: .88, t: 6, c: 4, n: 0, w: -.55, h: -.5, r: 0, u: 1,
    N: [.38, .18], D: [.62, -.02], a: [-.36, 0, 0], b: [.34, 0, 0],
    eN: 1, eD: 1, kN: 1, kD: 1, hN: 'fist', hD: 'fist', wN: 0, wD: 0, z: 0, e: 0, ext: 0, o: '', oa: 0
  };
  const VETT = { N: 1, D: 1, a: 1, b: 1 };
  SG.posa = (o, base) => {
    const p = {}; const q = base || BASE;
    for (const k in q) p[k] = VETT[k] ? q[k].slice() : q[k];
    for (const k in o) p[k] = VETT[k] ? [o[k][0], o[k][1], o[k][2] || 0] : o[k];
    return p;
  };
  SG.misto = (A, B, k) => {
    if (k <= 0) return A; if (k >= 1) return B;
    const p = {};
    for (const q in B) {
      const a = A[q], b = B[q];
      if (VETT[q]) p[q] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * k];
      else if (typeof b === 'number' && q !== 'e' && q !== 'z') p[q] = a + (b - a) * k;
      else p[q] = k > .4 ? b : a;
    }
    return p;
  };

  function ik(ax, ay, tx, ty, l1, l2, s) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .001;
    dx /= d; dy /= d;
    d = Math.max(Math.abs(l1 - l2) + 2, Math.min((l1 + l2) * .998, d));
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * s;
    return [[ax + dx * a - dy * h, ay + dy * a + dx * h], [ax + dx * d, ay + dy * d]];
  }

  SG.risolvi = (p, B) => {
    const L = B.L, T = B.T, A = B.A, ah = B.foot * .34;
    const P = [p.x * L, -p.y * L - ah * .6];
    const ap = p.t * .5 * D, ac = (p.t + p.c) * D;
    const W = [P[0] + Math.sin(ap) * T * .36, P[1] - Math.cos(ap) * T * .36];
    const K = [W[0] + Math.sin(ac) * T * .64, W[1] - Math.cos(ac) * T * .64];
    const an = ac * .55 + p.n * .6 * D, ahd = ac * .3 + p.n * D;
    const Kn = [K[0] + Math.sin(an) * B.nk, K[1] - Math.cos(an) * B.nk];
    const Hd = [Kn[0] + Math.sin(ahd) * B.H * .9 + Math.cos(ahd) * B.H * .1, Kn[1] - Math.cos(ahd) * B.H * .9];
    const S = [K[0] - Math.sin(ac) * T * B.sp, K[1] + Math.cos(ac) * T * B.sp];
    const fx = Math.cos(ac), fy = Math.sin(ac);
    const s = {
      P, W, K, Kn, Hd, S,
      sN: [S[0] + fx * B.sw * p.w, S[1] + fy * B.sw * p.w],
      sD: [S[0] - fx * B.sw * p.w, S[1] - fy * B.sw * p.w - 2],
      pN: [P[0] + B.hw * p.h, P[1] + 2], pD: [P[0] - B.hw * p.h, P[1]]
    };
    let q = ik(s.sN[0], s.sN[1], s.sN[0] + p.N[0] * A, s.sN[1] + p.N[1] * A, A * .5, A * .5, p.eN); s.eN = q[0]; s.mN = q[1];
    q = ik(s.sD[0], s.sD[1], s.sD[0] + p.D[0] * A, s.sD[1] + p.D[1] * A, A * .5, A * .5, p.eD); s.eD = q[0]; s.mD = q[1];
    q = ik(s.pN[0], s.pN[1], p.a[0] * L, -p.a[1] * L - ah, L * .5, L * .5, -p.kN); s.kN = q[0]; s.fN = q[1];
    q = ik(s.pD[0], s.pD[1], p.b[0] * L, -p.b[1] * L - ah, L * .5, L * .5, -p.kD); s.kD = q[0]; s.fD = q[1];
    // giro di profilo (u) e rotazione di tutto il corpo (r) attorno al bacino
    const cr = Math.cos(p.r * D), sr = Math.sin(p.r * D), u = p.u;
    for (const k in s) {
      const x = (s[k][0] - P[0]) * u, y = s[k][1] - P[1];
      if (k !== 'P') s[k] = [P[0] + x * cr - y * sr, P[1] + x * sr + y * cr];
    }
    s.ap = ap * u + p.r * D; s.ac = ac * u + p.r * D; s.ah = ahd * u + p.r * D; s.u = u;
    s.aN = (p.a[2] || 0) * D * Math.sign(u || 1) + p.r * D; s.aD = (p.b[2] || 0) * D * Math.sign(u || 1) + p.r * D;
    s.gN = Math.atan2(s.mN[1] - s.eN[1], s.mN[0] - s.eN[0]) + p.wN * D;
    s.gD = Math.atan2(s.mD[1] - s.eD[1], s.mD[0] - s.eD[0]) + p.wD * D;
    s.pugnoN = [s.mN[0] + Math.cos(s.gN) * B.hand * .5, s.mN[1] + Math.sin(s.gN) * B.hand * .5];
    s.pugnoD = [s.mD[0] + Math.cos(s.gD) * B.hand * .5, s.mD[1] + Math.sin(s.gD) * B.hand * .5];
    const pf = (f, a, su) => [f[0] + Math.cos(a) * B.foot * .35 * su - Math.sin(a) * B.foot * .1, f[1] + Math.sin(a) * B.foot * .35 * su + Math.cos(a) * B.foot * .1];
    s.piedeN = pf(s.fN, s.aN, Math.sign(u || 1)); s.piedeD = pf(s.fD, s.aD, Math.sign(u || 1));
    return s;
  };

  // Misure in pixel di gioco. kb/kg/km/kf/kt = scala trasversale di braccia, gambe, mani, piedi, testa.
  SG.CORPI = {
    brace:    { L: 110, T: 80, A: 80,  H: 22, nk: 3, sw: 40, hw: 17, sp: .22, foot: 46, hand: 30, kb: .30, kg: .31, km: .285, kf: .285, kt: .255, gonna: .30 },
    sestante: { L: 116, T: 76, A: 76,  H: 21, nk: 4, sw: 36, hw: 13, sp: .24, foot: 40, hand: 24, kb: .32, kg: .34, km: .29, kf: .31, kt: .26, gonna: 0, sopra: 1 },
    ida:      { L: 95,  T: 84, A: 78,  H: 24, nk: 0, sw: 44, hw: 24, sp: .24, foot: 40, hand: 29, kb: .33, kg: .32, km: .28, kf: .28, kt: .235, gonna: .62 },
    zip:      { L: 106, T: 68, A: 70,  H: 21, nk: 3, sw: 30, hw: 12, sp: .19, foot: 39, hand: 21, kb: .30, kg: .30, km: .25, kf: .28, kt: .235, gonna: 0, sopra: 1 },
    filo:     { L: 124, T: 82, A: 90,  H: 21, nk: 6, sw: 36, hw: 12, sp: .21, foot: 43, hand: 26, kb: .33, kg: .33, km: .285, kf: .30, kt: .25, gonna: 0, sopra: 1 },
    silenzio: { L: 113, T: 74, A: 77,  H: 21, nk: 3, sw: 34, hw: 13, sp: .2,  foot: 39, hand: 23, kb: .33, kg: .32, km: .285, kf: .31, kt: .245,  gonna: 0, sopra: 1 }
  };
  SG.CORPI_M = SG.CORPI;

  // Punto e raggio dell'arto che colpisce
  SG.punta = (s, l, B) => ({
    N: [s.eN, s.pugnoN, B.hand * .55], D: [s.eD, s.pugnoD, B.hand * .55],
    a: [s.kN, s.piedeN, B.foot * .36], b: [s.kD, s.piedeD, B.foot * .36],
    h: [s.Kn, s.Hd, B.H], s: [s.S, s.W, B.T * .36], p: [s.P, s.W, B.T * .4]
  }[l]);
})(typeof window !== 'undefined' ? window : globalThis);
