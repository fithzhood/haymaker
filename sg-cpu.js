/* Sganassone — avversario. Non conosce scorciatoie: gioca con gli stessi input del giocatore (direzioni e tasti),
   e quello che sa dell'altro lo vede con un ritardo che dipende dal livello (1-7). */
(function (R) {
  const SG = R.SG, T = SG.T, PP = [T.LP, T.MP, T.HP], KK = [T.LK, T.MK, T.HK];
  const SEQ = { '236': [2, 2, 3, 3, 6], '214': [2, 2, 1, 1, 4], '623': [6, 6, 2, 2, 3], '63214': [6, 3, 2, 1, 4], '236236': [2, 3, 6, 2, 3, 6], '360': [6, 3, 2, 1, 4, 7, 8, 9], '720': [6, 3, 2, 1, 4, 7, 8, 9, 6, 3, 2, 1, 4, 7, 8], c46: [6], c28: [8], c4646: [6, 6, 4, 4, 6] };
  // gusti di ognuno: distanza preferita, antiaerea, cosa tira da lontano, cosa entra in combo, da vicino
  const G = {
    brace: { dist: 170, aa: ['maglio'], lontano: ['tizzone'], combo: ['maglio', 'mantice', 'tizzone'], entra: ['mantice'], salto: .5, presa: .5 },
    sestante: { dist: 240, aa: ['cavallone'], lontano: ['onda'], combo: ['speronata', 'onda'], entra: ['speronata'], salto: .3, presa: .5, carica: 1 },
    ida: { dist: 80, aa: ['mattarello'], lontano: ['ciabatta'], combo: ['mattarello', 'panzata'], entra: ['panzata', 'mattarello'], vicino: ['impasto'], salto: .5, presa: .9 },
    zip: { dist: 100, aa: ['impennata'], lontano: ['derapata'], combo: ['impennata', 'derapata'], entra: ['derapata', 'derapata', 'impennata'], salto: 1, presa: .6 },
    filo: { dist: 320, aa: ['forbici'], lontano: ['spilli', 'gessetto', 'spilli'], combo: ['imbastitura', 'spilli'], entra: ['imbastitura'], salto: .15, presa: .3 },
    silenzio: { dist: 190, aa: ['scala'], lontano: ['muro', 'fune', 'fune'], combo: ['fune', 'muro'], entra: ['fune', 'scala'], vicino: ['specchio'], salto: .6, presa: .5 }
  };
  SG.nuovaCpu = liv => ({ liv, coda: [], att: 0, vista: [], par: null, idea: null });
  SG.pensa = (I, n) => {
    const f = I.f[n], o = I.f[1 - n], C = f.cpu, L = C.liv, q = (L - 1) / 6, rnd = I.rnd, g = G[f.id];
    const rit = Math.round(24 - 15 * q); C.vista.push({ st: o.st, m: o.m, t: o.t, x: o.x, y: o.y, vy: o.vy, pr: I.pr.some(p => p.n !== n && p.k !== 'gesso' && p.k !== 'muro' && Math.abs(p.x - f.x) < 210 && (p.x - f.x) * p.dir < 0) }); if (C.vista.length > rit) C.vista.shift(); const v = C.vista[0];
    const av = f.dir > 0 ? 6 : 4, ind = f.dir > 0 ? 4 : 6, gira = d => (f.dir > 0 ? d : d % 3 === 0 ? d - 2 : d % 3 === 1 ? d + 2 : d), D = Math.abs(o.x - f.x), out = (d, b = 0) => ({ d: gira(d), b });
    const S = id => f.c.sp.find(s => s.id === id), prova = p => rnd() < p;
    const mossa = (s, i, sup) => { const seq = SEQ[s.cmd].slice(), b = s.t === 'P' ? PP : KK; C.coda = seq.map(d => [d, 0]); const tasti = sup ? b[2] : i === 3 ? b[0] | b[1] : b[i]; C.coda[C.coda.length - 1][1] = tasti; C.coda.push([seq[seq.length - 1], tasti], [5, 0]); };
    const pronta = s => !/^c/.test(s.cmd) || carico(s.cmd) , carico = c => { const h = SG.legge(f.storia, f.dir), z = c === 'c28' ? [1, 2, 3] : [1, 4, 7]; let k = 0; while (k < 60 && z.includes(h[k])) k++; return k > 39; };
    if (!SG.LOTTATORI[f.id] || I.fase !== 'lotta') { C.coda = []; return out(5); }
    if (f.st === 'stordito') return out(5, I.t % 5 < 2 ? T.LP : 0);
    if (C.coda.length) { if (['colpo', 'volo', 'terra', 'vittima', 'paro'].includes(f.st)) C.coda = []; else { const [d, b] = C.coda.shift(); return out(d, b); } }

    // sciogliersi dalle prese, rialzarsi in fretta
    if (f.st === 'vittima' && o.seq && o.seq.tec && o.t === 5 && prova(.05 + q * .5)) return out(5, T.LP | T.LK);
    if (f.st === 'terra' && f.t === 4 && prova(.5)) return out(5, T.LP);
    if (['colpo', 'volo', 'terra', 'vittima'].includes(f.st)) return out(f.st === 'colpo' || f.st === 'terra' ? 1 : 5);

    // colpo a segno: si prosegue in combo
    if (f.st === 'mossa' && f.contatto && f.m && !f.m.spec && f.m.can && !f.stop && !C.fatto) {
      C.fatto = 1; const preso = o.st === 'colpo' || o.st === 'volo';
      if (preso && prova(.12 + q * .8)) {
        if (f.barra >= 300 && prova(.3 + q * .5) && f.c.sup.cmd !== '720' && f.c.sup.cmd !== 'c4646') { mossa(f.c.sup, 2, 1); return out(5); }
        if (f.c.catena && f.m.tasto && 'LM'.includes(f.m.tasto.replace(/^[cj]/, '')[0])) { const k = f.m.tasto.includes('LP') || f.m.tasto.includes('LK') ? 'M' : 'H'; return out(2, T[k + (prova(.5) ? 'P' : 'K')]); }
        const s = g.combo.map(S).filter(pronta)[prova(.65) ? 0 : 1] || S(g.combo[0]); if (s && pronta(s)) { mossa(s, f.barra >= 100 && prova(q * .5) ? 3 : 1 + (prova(.5) ? 1 : 0)); return out(5); }
      } else if (prova(.25 * (1 - q * .5))) { const s = S(g.combo[g.combo.length - 1]); if (pronta(s)) { mossa(s, 0); return out(5); } }
    }
    if (f.st !== 'mossa') C.fatto = 0; if (f.st === 'mossa') return out(g.carica ? 1 : 5);

    // difesa: si para quello che si e' visto arrivare
    const min = v.pr || (v.st === 'mossa' && v.m && (v.m.fin || v.m.proj) && v.t < (v.m.tot || 40) * .75 && Math.abs(v.x - f.x) < 200 + (v.m.ext || 0) + (v.m.mov ? 120 : 0)) || (o.st === 'mossa' && f.st === 'paro');
    if (min && f.y <= 0) {
      const chi = v.m || o.m; if (!C.par || C.par.m !== chi) { const sa = prova(.2 + q * .72); C.par = { m: chi, si: sa, alto: chi && chi.h === 'o' ? prova(.35 + q * .6) : chi && chi.h === 'b' ? !prova(.45 + q * .52) : prova(.35), presa: prova(q * .4) }; }
      if (v.pr && f.st !== 'paro' && !C.par.fatto && D > 120) {                                // contro i proiettili: attraversare, saltare, rimandare
        C.par.fatto = 1; const s = f.id === 'zip' ? S('sfreccia') : f.id === 'silenzio' ? S('specchio') : f.id === 'ida' ? S('mattarello') : null;
        if (s && prova(.15 + q * .55)) { mossa(s, D > 250 ? 2 : 1); return out(5); } if (D < 380 && prova(.15 + q * .3)) { C.coda = [[9, 0], [9, 0], [9, 0], [9, 0]]; return out(9); }
      }
      if (C.par.si) return out(C.par.alto || o.y > 20 && o.st !== 'mossa' ? 4 : 1);
    } else C.par = null;

    // antiaerea
    if (v.st === 'aria' && o.y > 30 && o.vy < 3 && D < 165 && !C.aa) { C.aa = 1; const s = S(g.aa[0]); if (prova(.08 + q * .8)) { if (pronta(s) && prova(.7)) mossa(s, 1 + (prova(.5) ? 1 : 0)); else C.coda = [[2, 0], [2, T.HP], [2, T.HP], [5, 0]]; return out(5); } if (prova(q)) return out(4); }
    if (o.y <= 0) C.aa = 0;
    // in volo: calcio in discesa
    if (f.y > 0) { if (!C.volo && f.vy < -2 && D < 190) { C.volo = 1; const p = S('picchiata'); if (p && prova(.35)) { mossa(p, 1); return out(5); } if (prova(.55 + q * .4)) return out(5, prova(.5) ? T.HK : prova(.5) ? T.HP : T.MK); } return out(5); } C.volo = 0;

    // punire chi e' scoperto
    if (o.st === 'mossa' && v.st === 'mossa' && v.m && v.m === o.m && o.m.fin && o.t > o.m.fin[o.m.fin.length - 1][1] + 2 && o.m.tot - o.t > 9 && D < 190 && prova(.03 + q * .4)) { if (f.barra >= 300 && D < 150 && f.c.sup.cmd !== 'c4646' && prova(.5)) mossa(f.c.sup, 2, 1); else C.coda = [[2, D < 110 ? T.MP : T.MK], [2, 0]]; return out(5); }

    // piano: ogni tanto si decide cosa fare, e intanto ci si tiene alla propria distanza
    if (--C.att <= 0) {
      C.att = Math.round((26 - 15 * q) * (.6 + rnd() * 1.1)); const r = rnd(), agg = .4 + q * .5; C.idea = 'passo'; const bersaglio = f.id === 'ida' ? 60 : g.dist;
      if (!prova(agg)) { C.idea = prova(.5) ? 'attesa' : 'indietro'; }
      else if (f.barra >= 300 && (f.c.sup.cmd === '720' ? D < 125 : f.c.sup.cmd === 'c4646' ? carico('c46') && D < 420 : f.id === 'filo' && D < 420 && D > 180) && prova(.2 + q * .4) && !['terra', 'rialza', 'volo'].includes(o.st)) { mossa(f.c.sup, 2, 1); return out(5); }
      else if (D < 105) {
        const vic = g.vicino && S(g.vicino[0]);
        if (vic && r < .32 && !['colpo', 'paro', 'volo', 'terra', 'rialza'].includes(o.st)) { mossa(vic, 0); return out(5); }
        if (r < .32 + g.presa * .2 && !['volo', 'terra', 'rialza'].includes(o.st)) { C.coda = [[prova(.4) ? 4 : 5, T.LP | T.LK], [5, T.LP | T.LK], [5, 0]]; return out(5); }
        const k = r < .66 ? [2, prova(.5) ? T.LK : T.LP] : r < .85 ? [2, prova(.6) ? T.MK : T.MP] : [prova(.5) ? 2 : 5, prova(.5) ? T.HP : T.HK]; C.coda = [k, [k[0], k[1]], [g.carica ? 1 : 5, 0], [g.carica ? 1 : 5, 0]]; if (k[1] <= T.LP || k[1] === T.LK) C.coda.push([2, 0], [2, 0], [2, 0], [2, prova(.5) ? T.MP : T.MK], [2, 0]); return out(5);
      }
      else if (D < 200) {
        if (r < .3) { C.coda = [[5, prova(.5) ? T.MK : T.HK], [5, 0]]; return out(5); } if (r < .45) { C.coda = [[2, prova(.6) ? T.MK : T.HK], [2, 0]]; return out(5); }
        if (r < .58) { const s = S(g.entra[rnd() * g.entra.length | 0]); if (pronta(s)) { mossa(s, 1); return out(5); } } if (r < .58 + g.salto * .14) C.idea = 'salto'; else C.idea = D > bersaglio ? 'avanti' : prova(.5) ? 'indietro' : 'attesa';
      } else {
        if (r < (f.id === 'filo' ? .62 : f.id === 'ida' ? .15 : f.id === 'zip' ? .2 : .42)) { const s = S(g.lontano[rnd() * g.lontano.length | 0]); if (pronta(s)) { mossa(s, f.id === 'filo' && s.id === 'gessetto' ? (D > 280 ? 2 : D > 190 ? 1 : 0) : rnd() * 3 | 0); return out(5); } }
        if (f.id === 'filo' && D < 370 && prova(.4)) { C.coda = [[prova(.5) ? 2 : 5, T.HP], [5, 0]]; return out(5); }
        if (r > .8 && D > 330) { C.coda = [[6, 0], [6, 0], [5, 0], [5, 0], [6, 0], [6, 0]]; return out(5); } if (r > 1 - g.salto * .16 && D < 330) C.idea = 'salto'; else C.idea = D > bersaglio + 30 ? 'avanti' : g.carica ? 'attesa' : prova(.4) ? 'indietro' : 'avanti';
      }
      if (C.idea === 'salto') { C.idea = 'attesa'; C.coda = [[9, 0], [9, 0], [9, 0], [9, 0]]; return out(9); }
    }
    return out(C.idea === 'avanti' ? 6 : C.idea === 'indietro' ? 4 : C.idea === 'attesa' ? (g.carica ? 1 : L > 3 ? 1 : 5) : D > g.dist ? 6 : g.carica ? 1 : 5);
  };
})(typeof window !== 'undefined' ? window : globalThis);
