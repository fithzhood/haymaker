/* Sganassone — motore dell'incontro. Nessun disegno: gira anche in node per i collaudi.
   Ogni passo dura 1/60 di secondo. Gli eventi per grafica e suoni finiscono in I.eventi. */
(function (R) {
  const SG = R.SG = R.SG || {};
  const P1 = 1, P2 = 2, P3 = 4, K1 = 8, K2 = 16, K3 = 32; SG.T = { LP: P1, MP: P2, HP: P3, LK: K1, MK: K2, HK: K3 };
  const NOMI = [['LP', P1], ['MP', P2], ['HP', P3], ['LK', K1], ['MK', K2], ['HK', K3]], PP = 7, KK = 56;
  const MONDO = SG.MONDO = { meta: 720, cam: 240 };
  const FERMO = [8, 11, 14, 18], STORD = [13, 17, 22, 26], PARO = [10, 14, 18, 20], SPINTA = [5.2, 7.4, 9.6, 11], BOTTA = [6, 11, 17, 18];
  const SCALA = [1, 1, .85, .75, .65, .55, .48, .42, .36, .3];
  const curva = { out: t => 1 - (1 - t) * (1 - t), snap: t => t * t * t, io: t => t * t * (3 - 2 * t), lin: t => t };

  /* ---------- riconoscimento degli input ---------- */
  // storia[0] e' il fotogramma corrente: direzione da tastierino numerico, assoluta; dir = verso in cui guarda
  const spec = d => (d % 3 === 0 ? d - 2 : d % 3 === 1 ? d + 2 : d);
  function legge(st, dir) { return dir > 0 ? st : st.map(spec); }
  function passi(h, seq, primo, gap) {        // cerca all'indietro i passi della sequenza
    let i = 0, lim = primo;
    for (let k = seq.length - 1; k >= 0; k--) {
      let ok = -1; for (let j = i; j < h.length && j <= lim; j++) if (seq[k].includes(h[j])) { ok = j; break; }
      if (ok < 0) return -1; i = ok; lim = ok + gap;
    }
    return i;
  }
  function carica(h, da, verso, durata, primo) {
    let i = -1; for (let j = 0; j <= primo; j++) if (verso.includes(h[j])) { i = j; break; } if (i < 0) return false;
    while (i < h.length && verso.includes(h[i]) && !da.includes(h[i])) i++;
    let s = i; while (s < h.length && s < i + 11 && !da.includes(h[s])) s++;
    let n = 0; while (s < h.length && da.includes(h[s])) { n++; s++; } return n >= durata;
  }
  function giro(h, gradi, entro) {
    const A = { 6: 0, 9: 45, 8: 90, 7: 135, 4: 180, 1: 225, 2: 270, 3: 315 }; let u = null, tot = 0, max = 0;
    for (let i = 0; i < Math.min(h.length, entro); i++) {
      const a = A[h[i]]; if (a === undefined) continue;
      if (u !== null && a !== u) { let d = a - u; if (d > 180) d -= 360; if (d < -180) d += 360; if (Math.abs(d) > 95) { tot = 0; } else { if (tot && Math.sign(d) !== Math.sign(tot)) tot = 0; tot += d; } max = Math.max(max, Math.abs(tot)); if (max >= gradi) return true; }
      u = a;
    }
    return false;
  }
  SG.MOTI = {
    '236': h => passi(h, [[2], [3], [6]], 9, 10) >= 0, '214': h => passi(h, [[2], [1], [4]], 9, 10) >= 0,
    '623': h => h[0] !== 6 && passi(h, [[6], [2], [3]], 7, 9) >= 0 || h[0] !== 6 && passi(h, [[3], [2, 1, 5], [3]], 3, 7) >= 0 && passi(h, [[6], [2, 3], [3]], 6, 9) >= 0,
    '63214': h => passi(h, [[6], [3, 2], [2, 1], [4]], 9, 9) >= 0,
    '236236': h => passi(h, [[2], [3, 6], [6], [2], [3], [6]], 10, 12) >= 0,
    '360': h => giro(h, 225, 34) && [4, 6, 2].every(d => h.slice(0, 34).includes(d)) && h.slice(0, 34).some(d => d > 6), '720': h => giro(h, 585, 72),
    'c46': h => carica(h, [1, 4, 7], [6, 3, 9], 38, 8), 'c28': h => carica(h, [1, 2, 3], [7, 8, 9], 38, 8),
    'c4646': h => { const i = passi(h, [[4, 1], [6], [4, 1], [6]], 10, 12); if (i < 0) return false; let n = 0, j = i; while (j < h.length && [1, 4, 7].includes(h[j])) { n++; j++; } return n >= 38; }
  };
  const PRIOR = ['720', '236236', 'c4646', '360', '63214', '623', 'c28', 'c46', '214', '236'];

  /* ---------- lottatore ---------- */
  function nuovo(id, n, liv) {
    const c = SG.LOTTATORI[id];
    return { n, id, c, B: SG.CORPI_M[id], liv, vita: c.vita, rossa: c.vita, barra: 0, vinti: 0, tempra: 0, storia: Array(90).fill(5), tasti: 0, prec: 0, coda: null, cpu: null };
  }
  function azzera(f, x, dir) {
    Object.assign(f, { x, y: 0, vx: 0, vy: 0, dir, st: 'fermo', t: 0, m: null, vita: f.c.vita, rossa: f.c.vita, stop: 0, stord: 0, stordT: 0, combo: 0, comboD: 0, comboV: 0, inv: 0, jg: 0, fase: 0, tempra: 0, colpito: {}, da: null, seq: null, coda: null, contatto: 0, parata: 0, para: false, lega: 0, spinta: 0, trema: 0 });
    f.storia.fill(5); f.pos = SG.posaDi(f.id, 'guardia'); f.sk = SG.risolvi(f.pos, f.B);
  }
  SG.incontro = (a, b, o = {}) => {
    const I = { f: [nuovo(a, 0, 0), nuovo(b, 1, a === b ? 1 : 0)], pr: [], t: 0, tempo: 99 * 60, round: 1, fase: 'intro', ft: 0, gelo: 0, geloDi: -1, eventi: [], arena: o.arena || SG.LOTTATORI[b].arena, allen: !!o.allen, max: o.round || 2, seme: o.seme || 12345, lento: 0, vince: -1 };
    I.rnd = () => { I.seme = (I.seme * 1103515245 + 12345) & 0x7fffffff; return I.seme / 0x7fffffff; };
    inizio(I); return I;
  };
  function inizio(I) {
    azzera(I.f[0], -150, 1); azzera(I.f[1], 150, -1); I.pr = []; I.tempo = 99 * 60; I.fase = 'intro'; I.ft = 0; I.vince = -1; I.lento = 0;
    ev(I, 'round', { n: I.round, ultimo: I.f[0].vinti === I.max - 1 && I.f[1].vinti === I.max - 1 });
  }
  const ev = (I, k, o) => I.eventi.push({ k, ...o });
  const altro = (I, f) => I.f[1 - f.n];
  const aTerra = f => f.y <= 0;
  const LIBERO = { fermo: 1, avanti: 1, indietro: 1, giu: 1, atterra: 1 };
  const barra = (f, q) => { f.barra = Math.max(0, Math.min(300, f.barra + q)); };
  function stato(f, st) { f.st = st; f.t = 0; f.da = f.pos; if (st !== 'mossa') f.m = null; }
  function volta(I, f) { const o = altro(I, f); if (Math.abs(o.x - f.x) > 4) f.dir = o.x > f.x ? 1 : -1; }

  /* ---------- scelta della mossa al momento della pressione ---------- */
  function cerca(I, f, premuti) {
    const h = legge(f.storia, f.dir), aria = !aTerra(f), out = [];
    const forza = q => q & (P3 | K3) ? 2 : q & (P2 | K2) ? 1 : 0;
    for (const mt of PRIOR) for (const s of [f.c.sup, ...f.c.sp]) {
      if (s.cmd !== mt || !!s.aria !== aria) continue; const q = premuti & (s.t === 'P' ? PP : KK); if (!q || !SG.MOTI[mt](h)) continue;
      if (s === f.c.sup) { if (f.barra >= 300) out.push({ sup: 1 }); continue; }
      const due = (f.tasti & (s.t === 'P' ? PP : KK)); const n = [...due.toString(2)].filter(c => c === '1').length;
      out.push({ s, i: n >= 2 && f.barra >= 100 ? 3 : forza(q) });
    }
    const g = f.tasti; if ((g & P1) && (g & K1) && (premuti & (P1 | K1)) && !aria) out.push({ presa: h[0] === 4 || h[0] === 1 || h[0] === 7 ? 'ribalta' : 'lancio' });
    let nome = null; for (const [n, b] of NOMI) if (premuti & b) nome = n;
    if (nome) out.push({ n: nome, giu: h[0] <= 3 });
    return out;
  }
  function parti(I, f, q) {                       // avvia quello che il bottone ha chiesto; torna vero se e' partito
    if (q.sup) { if (f.barra < 300) return false; if (!I.allen) f.barra = 0; volta(I, f); avvia(I, f, SG.superDi(f.id)); I.gelo = 46; I.geloDi = f.n; ev(I, 'super', { n: f.n }); return true; }
    if (q.s) {
      if (q.i === 3) { if (f.barra < 100) q.i = 2; else if (!I.allen) f.barra -= 100; }
      if (q.s.id === 'gessetto') I.pr = I.pr.filter(p => !(p.n === f.n && p.k === 'gesso'));
      const pj = SG.speciale(f.id, q.s, q.i).proj; if (pj && pj.k !== 'gesso' && I.pr.some(p => p.n === f.n && p.k === pj.k)) { if (q.i === 3 && !I.allen) f.barra += 100; return false; }
      if (aTerra(f)) volta(I, f); avvia(I, f, SG.speciale(f.id, q.s, q.i)); if (q.i === 3) { I.gelo = Math.max(I.gelo, 6); ev(I, 'ex', { n: f.n }); } else barra(f, 4); return true;
    }
    if (q.presa) { volta(I, f); avvia(I, f, { id: 'presa', tot: 28, anim: [[4, 'afferra', 'snap'], [10, 'afferra'], [28, 'guardia', 'io']], presa: { f: 4, r: 40, seq: q.presa, d: 130, tec: 1 }, lv: 0 }); return true; }
    const k = (aTerra(f) ? (q.giu ? 'c' : '') : 'j') + q.n; avvia(I, f, SG.normale(f.id, k)); return true;
  }
  function avvia(I, f, m) { stato(f, 'mossa'); f.m = m; f.colpito = {}; f.contatto = 0; f.arm = m.ass || 0; f.vx = aTerra(f) ? 0 : f.vx; f.colpiMessi = 0; f.sparato = 0; f.riflesso = 0; ev(I, 'mossa', { n: f.n, id: m.id, lv: m.lv, spec: m.spec, m }); }
  const rango = k => 'LMH'.indexOf(k.replace(/^[cj]/, '')[0]);
  function puo(I, f, q) {                          // la mossa in corso si puo' interrompere con questa?
    if (LIBERO[f.st] || f.st === 'presalto' && !q.n) return true;
    if (f.st === 'aria') return q.s ? !!q.s.aria : !!q.n;
    if (f.st !== 'mossa' || !f.m) return false;
    const m = f.m;
    if (f.t <= 3 && !f.contatto) {                // due tasti quasi insieme: EX, presa
      if (q.i === 3 && m.spec && m.forza !== 3 && !m.sup || q.presa && !m.spec && m.id !== 'presa' && aTerra(f)) return true;
      if (q.s && !m.spec && f.t <= 2 && !q.s.aria === aTerra(f)) return true;
    }
    if (f.contatto) {
      if (q.sup) return (m.can || m.spec && !m.sup) && f.contatto < 20 && aTerra(f);
      if (q.s) return !q.s.aria && m.can && f.contatto < 16 && aTerra(f);
      if (q.n && f.c.catena && m.tasto && m.tasto[0] !== 'j' && f.contatto < 16) { const k = (q.giu ? 'c' : '') + q.n; return rango(k) > rango(m.tasto) || rango(k) === rango(m.tasto) && k[k.length - 1] === 'K' && m.tasto.slice(-1) === 'P'; }
      if (q.n && !m.spec && rango(q.n) === 0 && m.tasto && rango(m.tasto) === 0 && m.tasto[0] !== 'j' && f.contatto < 12 && f.t > m.s + m.a) return true;
    }
    return false;
  }

  /* ---------- passo ---------- */
  SG.passo = (I, in1, in2) => {
    I.eventi.length = 0; I.t++;
    const gio = I.fase === 'lotta', ing = [in1, in2];
    for (const f of I.f) {
      const q = gio ? ing[f.n] : { d: 5, b: 0 }; f.prec = f.tasti; f.tasti = q.b; f.storia.unshift(q.d); f.storia.length = 90;
      const pr = q.b & ~f.prec; f.premuti = pr;
      if (pr && gio) { const l = cerca(I, f, pr); if (l.length) f.coda = { l, t: l[0].sup ? 10 : l[0].s ? 7 : 5 }; }
    }
    if (I.gelo > 0) { I.gelo--; if (!I.gelo) I.geloDi = -1; for (const f of I.f) f.trema = 0; return; }
    I.ft++;
    if (I.fase === 'intro' && I.ft > 110) { I.fase = 'lotta'; I.ft = 0; ev(I, 'fight'); }
    for (const f of I.f) if (f.coda && !f.stop) { if (f.coda.t-- <= 0) f.coda = null; }
    for (const f of I.f) agisci(I, f);
    for (const f of I.f) if (!f.stop) muovi(I, f);
    corpi(I);
    for (const f of I.f) posa(I, f);
    if (gio || I.fase === 'fine') { proiettili(I); prese(I); colpi(I); }
    for (const f of I.f) { if (f.stop > 0) f.stop--; if (f.trema > 0) f.trema--; if (f.inv > 0) f.inv--; ripresa(I, f); }
    if (gio && !I.allen && I.tempo > 0) { I.tempo--; }
    if (gio) giudica(I);
    if (I.fase === 'fine') finale(I);
    if (I.allen && gio) for (const f of I.f) { f.barra = 300; const o = altro(I, f); if (LIBERO[f.st] && f.t > 40 && !f.combo) f.vita = Math.min(f.c.vita, f.vita + 25); if (o) { } }
  };
  function ripresa(I, f) {
    if (f.rossa > f.vita && !f.combo) f.rossa = Math.max(f.vita, f.rossa - 7);
    if (f.stordT > 0) f.stordT--; else if (f.stord > 0 && f.st !== 'stordito') f.stord = Math.max(0, f.stord - .22);
    const o = altro(I, f); // la combo subita finisce quando il lottatore torna padrone di se'
    if (f.combo && !['colpo', 'volo', 'terra', 'stordito', 'vittima'].includes(f.st)) { ev(I, 'finecombo', { n: o.n, c: f.combo, d: f.comboD }); f.combo = 0; f.comboD = 0; f.jg = 0; }
  }
  const tiene = (f, l) => l.includes(legge(f.storia.slice(0, 1), f.dir)[0]);

  function agisci(I, f) {
    if (f.stop > 0) return;
    f.t++; if (f.contatto) f.contatto++;
    const d = legge(f.storia.slice(0, 1), f.dir)[0], o = altro(I, f), gio = I.fase === 'lotta';
    if (gio && f.coda) for (const q of f.coda.l) if (puo(I, f, q)) { if (parti(I, f, q)) { f.coda = null; return; } }
    switch (f.st) {
      case 'fermo': case 'avanti': case 'indietro': case 'giu': case 'atterra': {
        if (f.st === 'atterra' && f.t < 4) { f.vx = 0; break; }
        if (I.fase === 'fine') { if (f.st !== 'fermo') stato(f, 'fermo'); f.vx = 0; break; }
        volta(I, f);
        if (gio && doppio(f, 6)) { stato(f, 'scatto'); f.storia.fill(5); ev(I, 'scatto', { n: f.n }); break; }
        if (gio && doppio(f, 4)) { stato(f, 'ritirata'); f.storia.fill(5); ev(I, 'scatto', { n: f.n }); break; }
        const gira = d > 6 && f.c.sp.some(s => s.cmd === '360') && giro(legge(f.storia, f.dir), 135, 16);  // chi sta ruotando la leva non salta subito
        const v = gira ? (f.st === 'giu' ? 'giu' : 'fermo') : d > 6 ? 'presalto' : d < 4 ? 'giu' : d === 6 ? 'avanti' : d === 4 ? 'indietro' : 'fermo';
        if (v !== f.st) { stato(f, v); if (v === 'presalto') f.sd = d === 9 ? 1 : d === 7 ? -1 : 0; }
        f.vx = v === 'avanti' ? f.c.va * f.dir : v === 'indietro' ? -f.c.vi * f.dir : 0;
        if (v === 'avanti' || v === 'indietro') f.fase += Math.abs(f.vx) * .6 / (2 * SG.PASSO * f.B.L) * (v === 'avanti' ? 1 : -1);
        break;
      }
      case 'presalto': f.vx = 0; if (d > 6) f.sd = d === 9 ? 1 : d === 7 ? -1 : f.sd; if (f.t >= 4) { stato(f, 'aria'); f.vy = f.c.vy; f.vx = f.sd * f.c.vx * f.dir; f.y = .1; ev(I, 'salto', { x: f.x }); } break;
      case 'scatto': f.vx = f.dir * (f.t < 12 ? 8.6 : 4) * (f.c.va / 3.3); if (f.t > 17) stato(f, 'fermo'); break;
      case 'ritirata': f.vx = -f.dir * (f.t < 12 ? 7.6 : 3) * (f.c.vi / 2.5); if (f.t > 20) stato(f, 'fermo'); break;
      case 'paro': f.vx = 0; if (f.t >= f.parata) { f.lega = 0; stato(f, d < 4 ? 'giu' : 'fermo'); } break;
      case 'colpo': f.vx = 0; if (f.t >= f.parata) { f.lega = 0; if (f.stord >= f.c.stordi && gio) { stato(f, 'stordito'); f.stordito = 190; f.stord = 0; ev(I, 'stordito', { n: f.n, x: f.x }); } else stato(f, d < 4 ? 'giu' : 'fermo'); } break;
      case 'stordito': f.vx = 0; f.stordito -= 1 + (f.premuti ? 5 : 0); if (f.stordito <= 0) stato(f, 'fermo'); break;
      case 'terra': f.vx *= .86; if (f.t > (f.presto ? 12 : 30) && f.vita > 0) { stato(f, 'rialza'); f.inv = 24; f.jg = 0; } else if (f.premuti && f.t < 10) f.presto = 1; break;
      case 'rialza': f.vx = 0; if (f.t > 20) { volta(I, f); stato(f, 'fermo'); f.stord = f.stord >= f.c.stordi ? 0 : f.stord; } break;
      case 'mossa': mossa(I, f); break;
      case 'guida': guida(I, f); break;
      case 'vince': f.vx = 0; break;
    }
  }
  function doppio(f, v) { const h = legge(f.storia, f.dir); if (h[0] !== v || h[1] === v) return false; let i = 1; while (i < 9 && h[i] === 5) i++; if (i > 8 || h[i] !== v) return false; let j = i; while (j < i + 9 && h[j] === v) j++; return j < i + 9 && h[j] === 5; }

  function mossa(I, f) {
    const m = f.m, t = f.t, tr = f.dir;
    if (m.inv && t >= m.inv[0] && t <= m.inv[1]) f.inv = Math.max(f.inv, 1);
    if (aTerra(f)) f.vx = 0;
    if (m.mov) for (const [a, b, v] of m.mov) if (t >= a && t <= b && !(f.contatto && m.seq)) f.vx = v * tr * (f.contatto && !m.bici && !m.gira ? .35 : 1);
    if (m.salto && t === m.salto.f) { f.vy = -m.salto.vy; f.vx = m.salto.vx * tr; f.y = .1; }
    if (m.sale) { const s = m.sale; if (t >= s.f && t < s.fino) { f.y = Math.max(f.y, .1); f.vy = -s.vy; f.vx = s.vx * tr; } if (t === s.fino) { f.vy = -s.poi; f.vx = s.vx * tr * .8; } }
    if (m.tuffo && t >= m.tuffo.f && !f.contatto) { f.vy = -m.tuffo.vy; f.vx = m.tuffo.vx * tr; }
    if (m.proj && t === m.proj.f && !f.sparato) { f.sparato = 1; spara(I, f, m.proj); }
    if (m.aria === undefined && aTerra(f) && t >= m.tot && !m.tuffo) { stato(f, tiene(f, [1, 2, 3]) ? 'giu' : 'fermo'); if (m.passa) volta(I, f); }
  }
  function spara(I, f, p) {
    let d = p.d, colpi = p.colpi; if (f.id === 'brace' && f.tempra === 3) { d *= 1.1; colpi++; }
    const x = p.k === 'gesso' ? Math.max(-MONDO.meta + 30, Math.min(MONDO.meta - 30, f.x + p.x * f.dir)) : f.x + p.x * f.dir;
    if (p.k === 'muro') I.pr = I.pr.filter(q => !(q.n === f.n && q.k === 'muro'));
    I.pr.push({ k: p.k, n: f.n, x, y: p.y, vx: p.v * f.dir, vy: -(p.vy || 0), g: p.g || 0, dir: f.dir, d, colpi, tot: colpi, lv: p.lv, kd: p.kd, torna: p.torna, x0: x, t: 0, attesa: 0, vita: p.vita || (p.k === 'gesso' ? 720 : 400), tieni: p.tieni, lega: p.lega, caldo: f.id === 'brace' ? f.tempra : 0, liv: f.liv });
    ev(I, 'spara', { p: p.k, x, y: p.y, dir: f.dir });
  }

  function muovi(I, f) {
    if (f.st === 'guida' || f.st === 'vittima') return;
    if (f.spinta) { f.x += f.spinta; f.spinta *= .86; if (Math.abs(f.spinta) < .25) f.spinta = 0; const w = MONDO.meta - f.c.largo; if (Math.abs(f.x) > w && f.rinculo) { const o = altro(I, f); if (aTerra(o)) o.x -= (f.x - Math.sign(f.x) * w); } }
    f.x += f.vx;
    if (!aTerra(f) || f.vy > 0) {
      f.y += f.vy; f.vy -= f.st === 'volo' ? .72 : f.c.g;
      if (f.y <= 0) {
        f.y = 0; const v = f.vy; f.vy = 0;
        if (f.st === 'aria') { stato(f, 'atterra'); f.vx = 0; ev(I, 'atterra', { x: f.x }); }
        else if (f.st === 'mossa') { const n = f.m.atterra || 0; f.vx = 0; ev(I, 'atterra', { x: f.x }); if (n) { stato(f, 'colto'); f.colto = n; } else stato(f, 'atterra'); }
        else if (f.st === 'volo') { ev(I, 'tonfo', { x: f.x, v: -v, n: f.n }); if (-v > 13 && !f.rimb) { f.rimb = 1; f.vy = 5.5; f.y = .1; f.vx *= .5; } else { stato(f, 'terra'); f.presto = 0; f.vx *= .6; f.rimb = 0; } }
      }
    }
    if (f.st === 'colto') { f.vx = 0; if (f.t >= f.colto) stato(f, 'fermo'); }
  }
  // 'colto' avanza anche se non e' in agisci
  function corpi(I) {
    const [a, b] = I.f, w = f => MONDO.meta - f.c.largo;
    // muro del mimo: non si attraversa
    for (const p of I.pr) if (p.k === 'muro') { const f = I.f[1 - p.n]; if (f.y < 190 && f.st !== 'vittima') { const s = f.x > p.x ? 1 : -1, l = f.c.largo + 6; if (p.lato === undefined) p.lato = s; if (Math.abs(f.x - p.x) < l || (p.lato !== s)) { if (f.st === 'volo' && Math.abs(f.vx) > 1.5 && Math.sign(f.vx) === -p.lato) { f.vx *= -.55; f.vy = 9.5; f.jg = Math.max(0, f.jg - 1); p.colpi--; ev(I, 'rimbalzo', { x: p.x, y: f.y + 90 }); } f.x = p.x + p.lato * l; f.spinta = 0; } } }
    for (const f of I.f) { if (Math.abs(f.x) > w(f)) { if (f.st === 'volo' && f.murata && Math.abs(f.vx) > 7) { ev(I, 'muro', { x: f.x, y: f.y + 80 }); f.vx *= -.3; f.murata = 0; } f.x = Math.sign(f.x) * w(f); } }
    const sospesi = f => ['guida', 'vittima', 'terra'].includes(f.st) || f.st === 'volo' && f.y > 40;
    const passa = f => f.m && f.m.passa && f.t >= f.m.passa[0] && f.t <= f.m.passa[1];
    if (!sospesi(a) && !sospesi(b) && !passa(a) && !passa(b)) {
      const hA = a.y, hB = b.y, min = a.c.largo + b.c.largo; const d = b.x - a.x;
      if (Math.abs(d) < min && Math.abs(hA - hB) < 120) {
        const s = d === 0 ? (a.dir || 1) : Math.sign(d), q = (min - Math.abs(d)) / 2, k = Math.min(q, 7); a.x -= s * k; b.x += s * k;
        for (const [f, o] of [[a, b], [b, a]]) if (Math.abs(f.x) > w(f)) { const e = f.x - Math.sign(f.x) * w(f); f.x -= e; o.x -= e; }
      }
    }
    // non ci si allontana piu' della telecamera
    const D = b.x - a.x, M = 880; if (Math.abs(D) > M) { const e = (Math.abs(D) - M) / 2 * Math.sign(D); if (a.st !== 'volo') a.x += e; if (b.st !== 'volo') b.x -= e; }
  }

  /* ---------- pose ---------- */
  function daChiavi(c, K, t, da) {
    let pf = 0, pp = da; for (const [f, n, e] of K) { const q = SG.posaDi(c, n); if (t < f) return SG.misto(pp, q, curva[e || 'lin']((t - pf) / (f - pf))); pf = f; pp = q; } return pp;
  }
  function posa(I, f) {
    if (f.stop > 0 && f.st !== 'vittima') return; const id = f.id, P = n => SG.posaDi(id, n), t = f.t; let p, k = .34;
    const verso = (n, kk) => SG.misto(f.pos, P(n), kk || k);
    switch (f.st) {
      case 'fermo': { const g = SG.guardia(id), o = Math.sin(I.t * (id === 'zip' ? .2 : id === 'ida' ? .07 : .1)) * .5 + .5, q = SG.posa({}, g); q.y -= o * (id === 'zip' ? .035 : .018); q.N[1] += o * .035; q.D[1] += o * .03; q.t += o * 1.4; p = SG.misto(f.pos, q, .26); break; }
      case 'avanti': case 'indietro': p = SG.misto(f.pos, SG.camminata(id, f.fase, f.st === 'indietro'), .45); break;
      case 'giu': p = verso('accuccia', .4); break;
      case 'atterra': p = verso('atterra', .6); break;
      case 'colto': p = verso(t < f.colto * .55 ? 'atterra' : 'guardia', .3); break;
      case 'presalto': p = verso('presalto', .55); break;
      case 'aria': if (f.sd && Math.abs(f.vx) > 2 && id !== 'ida') { const T = 2 * f.c.vy / f.c.g, q = t / T; if (q > .22 && q < .78) { const z = (q - .22) / .56, b = SG.posa({}, P('capriola1')); b.r = 360 * z * f.sd; p = SG.misto(f.pos, b, 1); p = { ...b }; f.rr = b.r; } else { if (f.rr) { f.pos = { ...f.pos, r: 0 }; f.rr = 0; } p = verso(q <= .22 ? 'sale' : 'scende', .3); } } else p = verso(f.vy > 4 ? 'sale' : f.vy > -5 ? 'cima' : 'scende', .18); break;
      case 'scatto': p = verso(t < 13 ? 'scatto' : 'guardia', .4); break;
      case 'ritirata': p = verso(t < 14 ? 'ritirata' : 'guardia', .4); break;
      case 'paro': p = verso(f.basso ? 'paratab' : 'parata', .6); break;
      case 'colpo': { const q = f.reaz; const a = P(q[0]), b = P(q[1]), n = f.parata; p = t <= 1 ? a : t < 5 ? SG.misto(a, b, (t - 1) / 4) : t < n * .55 ? b : SG.misto(b, SG.posaDi(id, f.basso ? 'accuccia' : 'guardia'), curva.io(Math.min(1, (t - n * .55) / (n * .45)))); break; }
      case 'volo': { const a = f.vy > 3 ? 'volo1' : f.vy > -5 ? 'volo2' : 'volo3'; p = SG.misto(f.pos, P(a), .22); break; }
      case 'terra': p = verso('terra', .5); break;
      case 'rialza': p = t < 11 ? verso('rialza1', .3) : verso('guardia', .3); break;
      case 'stordito': p = SG.misto(P('stordito1'), P('stordito2'), Math.sin(t * .09) * .5 + .5); p = SG.misto(f.pos, p, .3); break;
      case 'mossa': { const m = f.m; p = daChiavi(id, m.anim, t, f.da); if (m.gira && t >= m.gira[0] && t <= m.gira[1]) { const z = (t - m.gira[0]) / (m.gira[1] - m.gira[0]) * m.gira[2] * 2 * Math.PI; p = SG.posa({}, p); p.u = Math.cos(z); if (Math.abs(p.u) < .2) p.u = .2 * (Math.sign(p.u) || 1); } if (m.specchio && f.riflesso) p = SG.misto(P('riflesso'), P('guardia'), Math.max(0, (f.riflesso - 18) / 12)); break; }
      case 'guida': p = daChiavi(id, f.seq.q.A, t, f.da); if (f.seq.q.giro && t >= f.seq.q.giro[0] && t <= f.seq.q.giro[1]) { const g = f.seq.q.giro, z = (t - g[0]) / (g[1] - g[0]) * g[2] * 2 * Math.PI; p = SG.posa({}, p); p.u = Math.cos(z); if (Math.abs(p.u) < .25) p.u = .25 * (Math.sign(p.u) || 1); } break;
      case 'vittima': p = f.posV || f.pos; break;
      case 'vince': p = t < 40 ? verso('vittoria1', .16) : SG.misto(P('vittoria1'), P('vittoria2'), Math.sin((t - 40) * .09) * .5 + .5); p = SG.misto(f.pos, p, .16); break;
      case 'perde': p = verso('ko', .1); break;
      default: p = verso('guardia');
    }
    f.pos = p; f.sk = SG.risolvi(p, f.B);
  }

  /* ---------- contatti ---------- */
  const mondo = (f, p) => [f.x + p[0] * f.dir, f.y - p[1]];
  const cassa = (a, b, r) => [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r];
  const tocca = (p, q) => p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1];
  function carne(f) {                             // dove si puo' essere colpiti
    const s = f.sk, B = f.B, l = f.c.largo, q = [cassa(mondo(f, s.Hd), mondo(f, s.Hd), B.H * .95), cassa(mondo(f, s.K), mondo(f, s.P), l * .72)];
    q.push(cassa(mondo(f, s.P), mondo(f, s.fN), 9), cassa(mondo(f, s.P), mondo(f, s.fD), 9));
    if (f.st === 'mossa' && f.m.lim && f.t > f.m.s - 3 && f.m.lim.length === 1 && 'NDab'.includes(f.m.lim)) { const [a, b, r] = SG.punta(s, f.m.lim, B); q.push(cassa(mondo(f, a), mondo(f, b), r * .7)); }
    return q;
  }
  SG.carne = carne;
  function lama(f, w) {                           // dove si colpisce
    const m = f.m, l = w.lim || m.lim, [a, b, r] = SG.punta(f.sk, l, f.B), A = mondo(f, a), Bb = mondo(f, b), e = w.ext !== undefined ? w.ext : m.ext || 0;
    const c = l === 's' ? cassa(mondo(f, f.sk.K), mondo(f, f.sk.P), 26) : cassa([A[0] + (Bb[0] - A[0]) * .25, A[1] + (Bb[1] - A[1]) * .25], Bb, r + 5);
    if (l === 's') { if (f.dir > 0) c[2] += 16; else c[0] -= 16; }
    if (l !== 's') { if (f.dir > 0) c[0] = Math.min(c[0], f.x); else c[2] = Math.max(c[2], f.x); }  // da vicino non si passa attraverso
    if (m.su || m.salto && l === 'N' || m.salto && l === 'a') {  // i montanti prendono tutta la colonna davanti a chi li tira
      const pet = f.y - f.sk.K[1] - 46; c[1] = Math.min(c[1], pet); const av = f.x + f.dir * (f.c.largo + 62); if (f.dir > 0) c[2] = Math.max(c[2], av); else c[0] = Math.min(c[0], av);
    }
    if (e) { if (m.su) c[3] += e; else if (f.dir > 0) c[2] += e; else c[0] -= e; }
    c.y = Bb[1]; return c;
  }
  SG.lama = f => { if (f.st !== 'mossa' || !f.m || !f.m.fin) return null; for (const w of f.m.fin) if (f.t >= w[0] && f.t <= w[1]) return lama(f, w[2]); return null; };
  const protetto = f => f.inv > 0 || f.st === 'terra' || f.st === 'rialza' || f.st === 'vittima' || f.st === 'guida' || f.st === 'vince' || f.st === 'perde';

  function paraOk(f, h, dalla) {                   // sta parando? si para tenendo indietro rispetto a chi colpisce
    if (!aTerra(f) || !(LIBERO[f.st] || f.st === 'paro')) return false;
    const d = dalla > f.x ? f.storia[0] : spec(f.storia[0]);  // 4 = lontano dall'attacco
    if (f.cpuPara !== undefined) { }
    if (d === 4) return h !== 'b'; if (d === 1) return h !== 'o'; return false;
  }
  function colpi(I) {
    const lista = [];
    for (const f of I.f) {
      if (f.st !== 'mossa' || !f.m.fin || f.stop > 0) continue; const o = altro(I, f), m = f.m;
      m.fin.forEach((w, i) => {
        if (f.t < w[0] || f.t > w[1] || f.colpito[i]) return; const L = lama(f, w[2]);
        if (m.para) for (const p of I.pr) if (p.n !== f.n && p.k !== 'gesso' && p.k !== 'muro' && tocca(L, ingombro(p))) { p.colpi = 0; ev(I, 'annulla', { x: p.x, y: p.y }); }
        for (const p of I.pr) if (p.k === 'muro' && p.n !== f.n && tocca(L, ingombro(p))) { p.colpi--; f.colpito[i] = 1; f.stop = 8; ev(I, 'rimbalzo', { x: p.x, y: 120 }); return; }
        if (protetto(o)) return; if (o.st === 'volo' && (o.jg >= 3 || !(m.jg || o.jg === 0 && o.combo && m.spec) || m.jg && m.jg < 9 && o.jg >= m.jg + 1)) return;
        const c = carne(o).find(b => tocca(L, b)); if (c) lista.push([f, o, i, w[2], L, c]);
      });
    }
    for (const [f, o, i, w, L, c] of lista) {
      f.colpito[i] = 1; const m = f.m || f.ultima, tr = (v, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
      const x = tr(o.x - f.dir * 14, Math.max(L[0], c[0]), Math.min(L[2], c[2])), y = tr(L.y, Math.max(L[1], c[1]), Math.min(L[3], c[3]));
      f.ultima = m; colpisci(I, f, o, { ...m, ...w, x, y });
    }
  }
  function ferma(I, a, b, n) { if (a) a.stop = Math.max(a.stop, n); b.stop = Math.max(b.stop, n); b.trema = n; }

  function colpisci(I, f, o, m, p) {               // f colpisce o con m (p = proiettile)
    const lv = m.lv || 0, dirC = p ? p.dir : f.dir, dalla = p ? p.x - p.dir * 40 : f.x;
    // specchio
    if (o.st === 'mossa' && o.m.specchio && o.t >= o.m.specchio[0] && o.t <= o.m.specchio[1] && !o.riflesso) {
      o.riflesso = 1; o.t = o.m.specchio[1] + 1; o.inv = 24; ev(I, 'specchio', { x: o.x + o.dir * 46, y: 130, n: o.n }); I.gelo = 14;
      if (p) { p.n = o.n; p.dir *= -1; p.vx *= -1.25; p.d *= 1.2; p.torna = 0; p.x0 = p.x; p.attesa = 0; return; }
      if (f.st !== 'volo') colpisci(I, o, f, { ...o.m, kd: 1, lan: [8, -8], h: 'm', x: f.x, y: 130, spec: 1, nopara: 1 }); return;
    }
    // stazza: incassa e tira dritto
    if (o.st === 'mossa' && o.arm > 0 && !m.sup && !m.seq && o.t <= (o.m.s || 0) + (o.m.a || 0)) {
      o.arm--; const d = m.d * .7; danno(I, o, d); if (!p) f.contatto = 1; ferma(I, p ? null : f, o, FERMO[lv]); ev(I, 'stazza', { x: m.x, y: m.y, lv, n: o.n }); if (o.vita <= 0) morte(I, f, o, m); return;
    }
    if (!p) f.contatto = 1;
    const hStop = FERMO[Math.min(3, lv + (m.sup ? 1 : 0))];
    if (!m.nopara && paraOk(o, m.h || 'm', dalla)) {
      o.basso = legge([o.storia[0]], o.dir)[0] < 4; stato(o, 'paro'); o.parata = PARO[lv]; o.spinta = dirC * SPINTA[lv] * .92; o.rinculo = !p; ferma(I, p ? null : f, o, Math.round(hStop * .8));
      if (m.spec) danno(I, o, m.d * .14, 1); barra(f, m.d * .12); barra(o, m.d * .1); ev(I, 'parato', { x: m.x, y: m.y, lv, dir: dirC, n: o.n }); if (o.vita <= 0) morte(I, f, o, m); return;
    }
    const contro = o.st === 'mossa' && o.m && (!o.m.s || o.t < o.m.s + (o.m.a || 0)) && !o.combo;
    let d = m.d * (f.c.forza || 1); if (f.id === 'brace' && m.spec) { if (f.tempra === 3) d *= 1.12; }
    if (f.id === 'brace' && m.spec) f.tempra = Math.min(3, f.tempra + 1);
    o.combo++; d *= SCALA[Math.min(9, o.combo - 1)] * (contro ? 1.2 : 1); if (m.sup) d = Math.max(d, m.d * .5);
    o.comboD += Math.round(d); barra(f, m.sup ? 0 : m.d * (m.ex ? .1 : .3)); barra(o, m.d * .2);
    o.stord += BOTTA[lv] * (contro ? 1.3 : 1); o.stordT = 80;
    const alto = m.y > o.y + (o.sk ? -(o.sk.K[1]) - 12 : 150);
    ev(I, 'colpo', { x: m.x, y: m.y, lv: m.kd || m.sup ? Math.max(2, lv) : lv, dir: dirC, n: o.n, d, contro, spec: m.spec, sup: m.sup, chi: f.id, arma: m.arma || (p && p.k), alto, combo: o.combo });
    danno(I, o, d);
    if (m.seq && o.vita > 0 || m.seq) { cattura(I, f, o, m.seq, 1); return; }
    const inAria = !aTerra(o) || o.st === 'volo';
    if (o.vita <= 0 || m.kd || inAria) {
      if (inAria) o.jg++; const l = m.lan || (inAria ? [m.tieni ? 2.4 : 4.2, m.tieni ? -6 : -7.5] : [4.6, -8]); o.st === 'mossa' && (o.m = null);
      const te = m.tieni && !inAria && o.vita > 0;
      if (te && m.tieni === 2) { colpoTerra(o, lv, alto, 26); o.spinta = dirC * 11; }
      else { stato(o, 'volo'); o.vx = l[0] * dirC; o.vy = -l[1]; if (inAria && !m.lan) o.vy = Math.max(6.5, o.vy); o.y = Math.max(o.y, .1); o.rimb = 0; o.murata = lv >= 2; o.dir = -dirC; o.spinta = 0; }
      ferma(I, p ? null : f, o, hStop + (o.vita <= 0 ? 6 : 0));
      if (o.vita <= 0) morte(I, f, o, m); return;
    }
    volta(I, o); colpoTerra(o, lv, alto, STORD[lv] + (contro ? 5 : 0) + (m.lega || 0));
    o.lega = m.lega ? 1 : 0; o.spinta = m.lega ? 0 : dirC * SPINTA[lv] * (m.tieni ? .35 : 1); o.rinculo = !p; ferma(I, p ? null : f, o, hStop + (contro ? 3 : 0));
    if (m.tira) { o.spinta = -dirC * Math.min(26, Math.max(0, Math.abs(o.x - f.x) - 92) * .145); o.parata = 26; }
  }
  function colpoTerra(o, lv, alto, n) { const giu = o.st === 'giu' || o.basso && o.st === 'paro' || o.st === 'mossa' && o.m && o.m.tasto && o.m.tasto[0] === 'c'; o.basso = giu; o.reaz = giu ? ['basso1', 'basso1'] : alto ? (lv ? ['testa1', 'testa2'] : ['testa1', 'testa1']) : (lv ? ['pancia1', 'pancia2'] : ['pancia1', 'pancia1']); stato(o, 'colpo'); o.parata = n; }
  function danno(I, o, d, chip) { if (I.fase !== 'lotta') return; d = Math.max(1, Math.round(d)); o.vita = Math.max(I.allen ? 1 : chip ? 0 : 0, o.vita - d); }
  function morte(I, f, o, m) {
    if (I.fase !== 'lotta') return; I.fase = 'fine'; I.ft = 0; I.vince = f.n; I.lento = 70;
    if (o.st !== 'vittima' && o.st !== 'volo') { stato(o, 'volo'); o.vx = 5 * (o.x > f.x ? 1 : -1); o.vy = 9; o.y = .1; o.rimb = 0; o.dir = o.x > f.x ? -1 : 1; o.stop = Math.max(o.stop, 16); f.stop = Math.max(f.stop, 16); }
    ev(I, 'ko', { n: o.n, x: o.x, y: o.y + 110, sup: m && m.sup });
  }

  /* ---------- prese e sequenze guidate ---------- */
  function prese(I) {
    for (const f of I.f) {
      if (f.st !== 'mossa' || !f.m.presa || f.stop) continue; const p = f.m.presa, o = altro(I, f); if (f.t < p.f || f.t > p.f + 2 || f.colpito.p) continue;
      const dist = Math.abs(o.x - f.x) - f.c.largo - o.c.largo; if (dist > p.r || !aTerra(o) || (o.x - f.x) * f.dir < 0) continue;
      if (protetto(o) || ['colpo', 'paro', 'presalto', 'volo'].includes(o.st) && !(o.st === 'colpo' && f.m.sup && 0)) continue;
      if (o.st === 'mossa' && o.m.presa && o.m.presa.tec && p.tec) { f.colpito.p = o.colpito.p = 1; svincola(I, f, o); return; }
      f.colpito.p = 1; cattura(I, f, o, p.seq, 0, p.d, p.tec); return;
    }
  }
  function svincola(I, f, o) { for (const [a, b] of [[f, o], [o, f]]) { stato(a, 'paro'); a.basso = false; a.parata = 16; a.spinta = (a.x > b.x ? 1 : -1) * 12; a.rinculo = false; a.y = 0; } ev(I, 'svincolo', { x: (f.x + o.x) / 2, y: 150 }); }
  function cattura(I, f, o, nome, colpo, d, tec) {
    const q = SG.SEQ[nome]; stato(f, 'guida'); f.vx = f.vy = 0; f.y = 0; f.stop = 0; f.seq = { nome, q, d, tec, x0: f.x, off0: Math.abs(o.x - f.x), i: 0 };
    stato(o, 'vittima'); o.vx = o.vy = 0; o.spinta = 0; o.stop = 0; o.dir = -f.dir; o.combo = o.combo || 0; f.dirV = f.dir; if (!colpo) ev(I, 'preso', { x: o.x, y: 140, n: o.n });
    if (q.gira || q.fx === 'scatola' || nome === 'pranzo') { }
  }
  function guida(I, f) {
    const s = f.seq, q = s.q, o = altro(I, f), t = f.t; if (!q) return;
    if (s.tec && t < 9 && (o.tasti & P1) && (o.tasti & K1) && o.premuti) { svincola(I, f, o); return; }
    if (q.y) { let a = [0, 0]; for (const k of q.y) { if (t < k[0]) { const z = (t - a[0]) / (k[0] - a[0]); f.y = a[1] + (k[1] - a[1]) * (k[1] > a[1] ? curva.out(z) : z * z); break; } a = k; f.y = k[1]; } }
    if (o.st === 'vittima') {
      let a = q.V[0]; const P = (n, k) => k === null ? s.off0 : k; let b = a, z = 0;
      for (const k of q.V) { if (t < k[0]) { b = k; z = (t - a[0]) / (k[0] - a[0]); break; } a = b = k; }
      const xa = P(0, a[1]), xb = P(0, b[1]), e = z * z * (3 - 2 * z), mx = xa + (xb - xa) * e, ru = q.giro && t >= q.giro[0] && t <= q.giro[1] ? f.pos.u : 1;
      const w = MONDO.meta - o.c.largo; let nx = f.x + mx * f.dir * ru; if (Math.abs(nx) > w) { const ex = nx - Math.sign(nx) * w; f.x -= ex; nx -= ex; } o.x = nx; o.y = f.y + a[2] + (b[2] - a[2]) * e; o.dir = -f.dir * (Math.sign(ru) || 1);
      const p = SG.posa({}, SG.misto(SG.posaDi(o.id, a[4]), SG.posaDi(o.id, b[4]), e)); p.r += a[3] + (b[3] - a[3]) * e; o.posV = p;
    }
    for (const [i, c] of q.col.entries()) if (t === c[0]) {
      let d = c[1] <= 1 ? c[1] * s.d : c[1]; if (s.tec) d = s.d; o.combo++; o.comboD += Math.round(d); danno(I, o, d);
      if (!q.fx && s.nome !== 'misura') barra(f, s.d && s.nome !== 'pranzo' ? 22 : 0); barra(o, d * .15);
      const cx = o.x, cy = o.y + (o.y > 24 ? 64 : o.pos.r && Math.abs(o.pos.r) > 60 ? 40 : 130); ev(I, 'colpo', { x: cx - f.dir * 14, y: cy, lv: c[2], dir: f.dir, n: o.n, d, spec: 1, sup: !s.tec && s.nome !== 'impasto', chi: f.id, seq: s.nome, combo: o.combo, alto: 1 });
      const fm = [6, 9, 13, 20][c[2]]; f.stop = fm; o.trema = fm; o.stop = 0; if (c[2] >= 3) ev(I, 'schianto', { x: cx, y: f.y });
      o.stord += i === q.col.length - 1 ? 14 : 3; o.stordT = 80;
    }
    if (t === q.fine[0] && o.st === 'vittima') { stato(o, 'volo'); o.vx = q.fine[1] * f.dir; o.vy = -q.fine[2]; o.y = Math.max(.1, o.y); o.jg = 1; o.rimb = 0; o.murata = 1; if (o.vita <= 0) morte(I, f, o, { sup: !s.tec }); }
    if (t >= q.dur) { f.y = 0; f.seq = null; stato(f, 'fermo'); volta(I, f); }
  }

  /* ---------- proiettili ---------- */
  const TAGLIA = { tizzone: [34, 26], onda: [36, 40], mare: [78, 110], ciabatta: [22, 16], spilli: [30, 12], gesso: [26, 8], muro: [8, 95] };
  function ingombro(p) { const [w, h] = TAGLIA[p.k], y = p.k === 'gesso' ? 6 : p.k === 'muro' ? 95 : p.k === 'onda' ? 36 : p.y; return [p.x - w, y - h, p.x + w, y + h]; }
  SG.ingombro = ingombro;
  function proiettili(I) {
    for (const p of I.pr) {
      p.t++; if (p.attesa > 0) { p.attesa--; if (p.k !== 'mare') continue; }
      p.x += p.vx; p.y += p.vy; if (p.g) p.vy -= p.g;
      if (p.torna && Math.abs(p.x - p.x0) > p.torna && !p.tornata) { p.vx *= .82; if (Math.abs(p.vx) < .6) { p.tornata = 1; p.dir *= -1; p.vx = p.dir * 7.4; p.colpi = Math.max(p.colpi, 1); p.d *= .6; ev(I, 'risacca', { x: p.x }); } }
      if (p.tornata && Math.abs(p.x - p.x0) < 30) p.colpi = 0;
      if (p.g && p.y < 10) { p.colpi = 0; ev(I, 'annulla', { x: p.x, y: 10 }); }
      if (--p.vita <= 0 || Math.abs(p.x) > MONDO.meta + 120) p.colpi = 0;
      const o = I.f[1 - p.n], f = I.f[p.n]; if (p.colpi <= 0) continue;
      for (const q of I.pr) if (q !== p && q.n !== p.n && q.colpi > 0 && q.k !== 'gesso' && p.k !== 'gesso' && tocca(ingombro(p), ingombro(q)) && !(p.k === 'muro' && q.k === 'muro')) { const n = p.k === 'mare' || q.k === 'mare' ? 1 : 1; p.colpi -= n; q.colpi -= n; ev(I, 'annulla', { x: (p.x + q.x) / 2, y: Math.max(p.y, 60) }); if (p.colpi > 0) p.attesa = 6; if (q.colpi > 0) q.attesa = 6; }
      if (p.colpi <= 0 || p.k === 'muro' && !p.vx) continue;
      if (p.k === 'muro') { if (Math.abs(o.x - p.x) < o.c.largo + 14 && o.y < 180 && !protetto(o)) o.spinta = Math.max(Math.abs(o.spinta), 5) * p.dir; continue; }
      if (p.t < 2 || p.attesa > 0 || protetto(o)) continue;
      const mo = o.st === 'mossa' && o.m; if (mo && mo.invp && o.t >= mo.invp[0] && o.t <= mo.invp[1]) continue;
      if (p.k === 'gesso' && (!aTerra(o) || p.t < 24)) continue; if (o.st === 'volo' && p.k !== 'mare') continue;
      const b = ingombro(p), c = carne(o).find(q => tocca(b, q)); if (!c) continue;
      p.colpi--; p.attesa = p.colpi > 0 ? (p.k === 'mare' ? 7 : 9) : 0; const su = p.k === 'mare', ult = p.colpi <= 0;
      colpisci(I, f, o, { d: p.d, lv: su && ult ? 2 : p.lv, h: 'm', kd: (p.kd && ult) || (su && ult), lan: su && ult ? [9, -12] : p.kd ? [5, -8] : null, tieni: su && !ult ? 2 : 0, lega: p.lega, spec: 1, sup: su, x: (Math.max(b[0], c[0]) + Math.min(b[2], c[2])) / 2, y: (Math.max(b[1], c[1]) + Math.min(b[3], c[3])) / 2 }, p);
      if (su && !ult && o.st === 'colpo') o.spinta = p.dir * 9; if (su) { o.stop = Math.min(o.stop, 5); f.stop = 0; }
    }
    for (const p of I.pr) if (p.colpi <= 0) ev(I, 'sparisce', { p: p.k, x: p.x, y: p.y }); I.pr = I.pr.filter(p => p.colpi > 0);
  }

  /* ---------- fine round ---------- */
  function giudica(I) {
    if (I.tempo <= 0 && !I.allen && I.fase === 'lotta') { const [a, b] = I.f, r = a.vita / a.c.vita - b.vita / b.c.vita; I.fase = 'fine'; I.ft = 0; I.vince = Math.abs(r) < .001 ? 2 : r > 0 ? 0 : 1; I.scaduto = 1; ev(I, 'tempo'); }
  }
  function finale(I) {
    const v = I.f[I.vince], l = I.vince < 2 ? I.f[1 - I.vince] : null;
    if (I.f[0].vita <= 0 && I.f[1].vita <= 0) I.vince = 2;
    if (I.ft > 80 && !I.assegnato) {
      const pronti = I.vince === 2 || (LIBERO[v.st] || I.ft > 260) && (I.scaduto || l.st === 'terra' || I.ft > 260);
      if (pronti) { I.assegnato = I.ft; if (I.vince < 2) { v.vinti++; stato(v, 'vince'); v.vx = 0; if (I.scaduto && LIBERO[l.st]) stato(l, 'perde'); ev(I, 'vittoria', { n: v.n, perfetto: v.vita >= v.c.vita, tempo: I.scaduto }); } else { I.f[0].vinti++; I.f[1].vinti++; ev(I, 'doppioko'); } }
    }
    if (I.assegnato && I.ft > I.assegnato + 170) {
      I.assegnato = 0; I.scaduto = 0; const [a, b] = I.f;
      if (a.vinti >= I.max || b.vinti >= I.max) { if (a.vinti === b.vinti) { a.vinti = b.vinti = I.max - 1; I.round++; inizio(I); return; } I.fase = 'finito'; I.vincitore = a.vinti > b.vinti ? 0 : 1; ev(I, 'finito', { n: I.vincitore }); }
      else { I.round++; inizio(I); }
    }
  }
  SG.legge = legge;
})(typeof window !== 'undefined' ? window : globalThis);
