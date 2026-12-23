/* Sganassone — lottatori e mosse. Tempi in fotogrammi a 60 al secondo.
   s = preparazione, a = attivi, r = recupero, d = danno, lv = 0 leggero 1 medio 2 pesante,
   lim = arto che colpisce, h = m (medio) b (basso) o (alto, si para in piedi). */
(function (R) {
  const SG = R.SG = R.SG || {};
  const n = (posa, s, a, r, d, lv, lim, x) => ({ posa, s, a, r, d, lv, lim, h: 'm', ...x });
  const base = {
    LP: n('diretto', 4, 3, 7, 30, 0, 'D', { can: 1 }), MP: n('incrociato', 6, 4, 12, 65, 1, 'N', { can: 1 }), HP: n('sventola', 9, 4, 19, 105, 2, 'N'),
    LK: n('stinco', 5, 3, 8, 35, 0, 'b', { can: 1 }), MK: n('laterale', 7, 4, 14, 70, 1, 'a'), HK: n('alto', 10, 4, 19, 115, 2, 'a'),
    cLP: n('cdiretto', 4, 3, 7, 28, 0, 'D', { can: 1 }), cMP: n('cincro', 6, 4, 11, 62, 1, 'N', { can: 1 }), cHP: n('montante', 6, 6, 21, 105, 2, 'N', { can: 1, su: 1 }),
    cLK: n('cstinco', 4, 3, 8, 25, 0, 'b', { h: 'b', can: 1 }), cMK: n('claterale', 7, 4, 13, 60, 1, 'b', { h: 'b', can: 1 }), cHK: n('spazzata', 8, 4, 23, 95, 2, 'a', { h: 'b', kd: 1 }),
    jLP: n('adiretto', 4, 10, 6, 40, 0, 'D', { h: 'o' }), jMP: n('aincro', 5, 7, 6, 65, 1, 'N', { h: 'o' }), jHP: n('amart', 7, 6, 6, 95, 2, 'N', { h: 'o' }),
    jLK: n('aginoc', 4, 12, 6, 40, 0, 'b', { h: 'o' }), jMK: n('alater', 6, 8, 6, 65, 1, 'a', { h: 'o' }), jHK: n('aspacca', 7, 7, 6, 95, 2, 'a', { h: 'o' })
  };
  const LIV = '0123';
  const C = SG.LOTTATORI = {
    brace: {
      nome: 'Brace', mestiere: 'Blacksmith', vita: 960, va: 3.3, vi: 2.5, vy: 15.2, vx: 5.4, g: .76, largo: 30, stordi: 100, tinta: '#e8702a', arena: 'brace',
      detto: ['Strike while the iron is hot. You’ve already gone cold.', 'Come back when you’ve got some temper.', 'I’ve straightened gates tougher than you.'],
      indole: 'Temper: every special that lands heats up his gloves. At three notches specials hit harder and Firebrand strikes twice.',
      n: { ...base, HK: n('alto', 11, 4, 20, 120, 2, 'a'), jHP: n('amart', 7, 6, 6, 100, 2, 'N', { h: 'o' }) },
      sp: [
        { id: 'tizzone', nome: 'Firebrand', cmd: '236', t: 'P', f: i => ({ anim: [[7, 'soffio_c', 'out'], [12, 'soffio_p', 'snap'], [30, 'soffio_p'], [44, 'guardia', 'io']], tot: 44 - (i === 3 ? 6 : 0), proj: { f: 12, k: 'tizzone', v: [6.4, 7.8, 9.4, 10.5][i], d: [58, 63, 68, 52][i], colpi: i === 3 ? 2 : 1, lv: 1, kd: i === 3, x: 78, y: 122 } }) },
        { id: 'maglio', nome: 'Power Hammer', cmd: '623', t: 'P', f: i => ({ anim: [[3, 'maglio_c', 'out'], [5, 'maglio_p', 'snap'], [26, 'maglio_p'], [40, 'scende', 'io']], s: 5, a: 11, lim: 'N', d: [110, 130, 150, 90][i], lv: 2, h: 'm', kd: 1, lan: [3.2, [-11, -12.5, -14, -13][i]], inv: [0, [5, 6, 7, 9][i]], salto: { f: 5, vx: [1.6, 2.4, 3.2, 3.2][i], vy: [-11.5, -13.5, -15.5, -15.5][i] }, atterra: 16, scia: 'fuoco', jg: 1, fin: i === 3 ? [[5, 7, { d: 80, lan: [3, -13] }], [9, 16, { d: 90, lan: [3.4, -13] }]] : null }) },
        { id: 'mantice', nome: 'Bellows Kick', cmd: '214', t: 'K', f: i => { const g = [1, 2, 3, 3][i], T0 = 9, L = 14; return { anim: [[8, 'alto_c', 'out'], [10, 'mantice1', 'snap'], [T0 + g * L, 'mantice1'], [T0 + g * L + 14, 'guardia', 'io']], tot: T0 + g * L + 14, gira: [T0, T0 + g * L, g], lim: 'a', lv: 1, h: 'm', d: [70, 45, 40, 48][i], fin: Array.from({ length: g }, (_, k) => [T0 + k * L + 1, T0 + k * L + 6, k === g - 1 ? { kd: 1, lan: [5, -7], lv: 2 } : { tieni: 1 }]), mov: [[T0, T0 + g * L, [5.2, 5.8, 6.2, 7][i]]], alza: [T0, T0 + g * L, 26], invp: [T0, T0 + g * L], scia: 'fuoco', jg: 1 }; } }
      ],
      sup: { id: 'colata', nome: 'Molten Pour', cmd: '236236', t: 'P', f: () => ({ anim: [[4, 'incrociato_c', 'out'], [7, 'incrociato_p', 'snap'], [18, 'incrociato_p'], [44, 'guardia', 'io']], s: 7, a: 10, tot: 44, lim: 'N', d: 60, lv: 2, h: 'm', mov: [[2, 16, 13]], inv: [0, 9], seq: 'colata', scia: 'fuoco', jg: 9 }) }
    },
    sestante: {
      nome: 'Sestante', mestiere: 'Tugboat captain', forza: .88, vita: 910, va: 3.3, vi: 2.6, vy: 15.4, vx: 5.5, g: .76, largo: 27, stordi: 100, tinta: '#2fa3a0', arena: 'sestante',
      detto: ['I’ve met rogue waves with better manners.', 'Try another course next time.', 'If you can’t wait for the tide, you drink it.'],
      indole: 'Undertow: her wave runs its course, then comes back and hits from behind too.',
      n: { ...base, MP: n('gomito', 5, 4, 13, 70, 1, 'N', { can: 1 }), HP: n('sventola', 8, 4, 18, 100, 2, 'N', { can: 1 }), MK: n('ginocchio', 6, 5, 13, 65, 1, 'a', { mov: [[2, 9, 4]] }), HK: n('alto', 9, 4, 20, 112, 2, 'a'), jHK: n('atuffo', 6, 8, 6, 95, 2, 'a', { h: 'o' }) },
      sp: [
        { id: 'onda', nome: 'Long Swell', cmd: 'c46', t: 'P', f: i => ({ anim: [[6, 'onda_c', 'out'], [10, 'onda_p', 'snap'], [24, 'onda_p'], [35, 'guardia', 'io']], tot: 35, proj: { f: 10, k: 'onda', v: [5, 6.6, 8.4, 9][i], d: [45, 50, 55, 45][i], colpi: i === 3 ? 2 : 1, lv: 1, x: 66, y: 34, torna: [300, 380, 470, 560][i] } }) },
        { id: 'cavallone', nome: 'Breaker', cmd: 'c28', t: 'K', f: i => ({ anim: [[4, 'cavallone1', 'snap'], [13, 'cavallone2'], [26, 'cavallone3'], [34, 'scende', 'io']], s: 4, a: 13, lim: 'a', d: [110, 125, 140, 160][i], lv: 2, h: 'm', kd: 1, lan: [3.5, [-10, -11, -12, -13][i]], inv: [0, [6, 6, 7, 10][i]], salto: { f: 3, vx: .8, vy: [-11.5, -13, -14.5, -15][i] }, atterra: 12, scia: 'acqua', jg: 1 }) },
        { id: 'speronata', nome: 'Ramming Speed', cmd: 'c46', t: 'K', f: i => ({ anim: [[7, 'speronata_c', 'out'], [10, 'speronata_p', 'snap'], [26, 'speronata_p'], [44, 'guardia', 'io']], s: 10, a: 14, tot: 42, lim: 's', d: [80, 92, 105, 130][i], lv: 2, h: 'm', kd: 1, lan: [8, -5], mov: [[8, 24, [9, 11, 13, 14][i]]], ass: i === 3 ? 2 : 0, scia: 'acqua', jg: 1 }) }
      ],
      sup: { id: 'mare', nome: 'Force Ten', cmd: 'c4646', t: 'P', f: () => ({ anim: [[6, 'onda_c', 'out'], [10, 'onda_p', 'snap'], [40, 'onda_p'], [56, 'guardia', 'io']], tot: 56, inv: [0, 14], proj: { f: 10, k: 'mare', v: 8.5, d: 66, colpi: 6, lv: 2, x: 70, y: 100, kd: 1, tieni: 1 } }) }
    },
    ida: {
      nome: 'Nonna Ida', mestiere: 'Pasta maker', forza: 1.08, vita: 1180, va: 2.9, vi: 1.9, vy: 14.6, vx: 4.6, g: .82, largo: 38, stordi: 118, tinta: '#5b8fbe', arena: 'ida',
      detto: ['You look pale. Have you eaten?', 'At your age I rolled out three sheets of pasta before breakfast.', 'Now you sit down and finish everything.'],
      indole: 'Heft: her heavy punches and kicks absorb one hit without stopping. Up close, her grabs can’t be blocked.',
      n: { ...base, LP: n('schiaffo', 5, 3, 8, 38, 0, 'N', { can: 1 }), MP: n('incrociato', 7, 4, 13, 75, 1, 'N', { can: 1 }), HP: n('martellata', 13, 4, 20, 125, 2, 'N', { ass: 1 }), MK: n('laterale', 8, 4, 15, 75, 1, 'a'), HK: n('ascia', 14, 4, 18, 125, 2, 'a', { ass: 1 }), cHP: n('montante', 8, 6, 22, 115, 2, 'N', { su: 1 }), cHK: n('claterale', 9, 5, 22, 100, 2, 'b', { h: 'b', kd: 1 }), jHP: n('amart', 8, 7, 6, 110, 2, 'N', { h: 'o' }), jHK: n('atuffo', 7, 9, 6, 100, 2, 'a', { h: 'o' }) },
      sp: [
        { id: 'impasto', nome: 'Knead', cmd: '360', t: 'P', f: i => ({ anim: [[3, 'afferra', 'snap'], [12, 'afferra'], [40, 'guardia', 'io']], tot: 42, presa: { f: [4, 4, 4, 3][i], r: [84, 72, 60, 88][i], seq: 'impasto', d: [180, 205, 235, 250][i] }, inv: i === 3 ? [0, 5] : null }) },
        { id: 'mattarello', nome: 'Rolling Pin', cmd: '236', t: 'P', f: i => ({ anim: [[[8, 11, 15, 10][i], 'matt_c', 'out'], [[11, 14, 18, 13][i], 'matt_p', 'snap'], [[17, 20, 25, 19][i], 'matt_s'], [[36, 40, 46, 38][i], 'guardia', 'io']], s: [11, 14, 18, 13][i], a: 5, tot: [36, 40, 46, 38][i], lim: 'N', ext: 74, d: [85, 105, 130, 140][i], lv: 2, h: 'm', kd: i > 1, lan: i > 1 ? [6, -8] : null, para: 1, ass: i === 3 ? 2 : 0, arma: 'mattarello', jg: 1 }) },
        { id: 'ciabatta', nome: 'Flying Slipper', cmd: '214', t: 'K', f: i => ({ anim: [[9, 'ciab_c', 'out'], [13, 'ciab_p', 'snap'], [26, 'ciab_p'], [42, 'guardia', 'io']], tot: 40, proj: { f: 13, k: 'ciabatta', v: [5, 7, 9.2, 8][i], vy: [-9, -8.5, -8, -5][i], g: [.38, .38, .38, .2][i], d: [60, 65, 70, 95][i], colpi: 1, lv: 1, x: 70, y: 190, kd: i === 3 } }) },
        { id: 'panzata', nome: 'Belly Bump', cmd: '63214', t: 'K', f: i => ({ anim: [[9, 'panza_c', 'out'], [13, 'panza_p', 'snap'], [26, 'panza_p'], [46, 'guardia', 'io']], s: 13, a: 10, tot: 46, lim: 's', d: [100, 115, 130, 150][i], lv: 2, h: 'm', kd: 1, lan: [7, -7], ass: 1 + (i === 3), mov: [[8, 22, [6, 8, 10, 11][i]]], jg: 1 }) }
      ],
      sup: { id: 'pranzo', nome: 'Sunday Lunch', cmd: '720', t: 'P', f: () => ({ anim: [[2, 'afferra', 'snap'], [12, 'afferra'], [50, 'guardia', 'io']], tot: 54, inv: [0, 6], presa: { f: 2, r: 88, seq: 'pranzo', d: 400 } }) }
    },
    zip: {
      nome: 'Zip', mestiere: 'Courier', forza: 1.16, vita: 980, va: 4.4, vi: 3.4, vy: 15.6, vx: 6.6, g: .82, largo: 24, stordi: 92, tinta: '#f07c1c', arena: 'zip', catena: 1,
      detto: ['Delivered. Sign here, here and on the black eye.', 'Uphill, you’d be a traffic problem.', 'Twelve parcels, three minutes. You were the fourth.'],
      indole: 'Chain: a hit links into a stronger one: light, medium, heavy.',
      n: { ...base, LP: n('diretto', 3, 3, 6, 28, 0, 'D', { can: 1 }), MP: n('incrociato', 5, 3, 11, 62, 1, 'N', { can: 1 }), HP: n('schiaffo', 8, 4, 17, 100, 2, 'N', { can: 1 }), LK: n('stinco', 4, 3, 7, 32, 0, 'b', { can: 1 }), MK: n('laterale', 6, 4, 12, 66, 1, 'a', { can: 1 }), HK: n('alto', 8, 4, 18, 108, 2, 'a', { can: 1 }), cLP: n('cdiretto', 3, 3, 6, 22, 0, 'D', { can: 1 }), cLK: n('cstinco', 3, 3, 7, 22, 0, 'b', { h: 'b', can: 1 }), cHK: n('spazzata', 7, 4, 21, 85, 2, 'a', { h: 'b', kd: 1 }), cHP: n('montante', 5, 6, 20, 90, 2, 'N', { can: 1, su: 1 }) },
      sp: [
        { id: 'derapata', nome: 'Skid', cmd: '236', t: 'K', f: i => ({ anim: [[4, 'accuccia', 'out'], [8, 'derapata', 'snap'], [[18, 21, 24, 22][i], 'derapata'], [[34, 38, 42, 34][i], 'guardia', 'io']], s: 8, a: [10, 13, 16, 14][i], tot: [34, 38, 42, 34][i], lim: 'b', d: [80, 92, 104, 125][i], lv: 1, h: 'b', kd: 1, lan: [3, -5], mov: [[5, [18, 21, 24, 22][i], [9, 10, 11, 13][i]]], invp: i === 3 ? [0, 22] : [8, 20], scia: 'vento', jg: 1 }) },
        { id: 'impennata', nome: 'Wheelie', cmd: '623', t: 'K', f: i => ({ anim: [[2, 'impenn_c', 'out'], [5, 'impenn1', 'snap'], [12, 'impenn2'], [26, 'impenn2'], [36, 'scende', 'io']], s: 5, a: 13, fin: [[5, 7, { d: [55, 60, 65, 70][i], lan: [2, -13] }], [9, 17, { d: [55, 65, 75, 95][i], lan: [3.6, -13] }]], lim: 'a', d: 60, lv: 1, h: 'm', kd: 1, inv: [0, [4, 5, 6, 8][i]], salto: { f: 4, vx: [1.8, 2.6, 3.4, 3.4][i], vy: [-12, -13.5, -15, -15.5][i] }, atterra: 14, scia: 'vento', jg: 2 }) },
        { id: 'sfreccia', nome: 'Dash Through', cmd: '214', t: 'P', f: i => ({ anim: [[4, 'sfreccia', 'snap'], [[15, 19, 23, 20][i], 'sfreccia'], [[22, 26, 30, 24][i], 'guardia', 'io']], tot: [22, 26, 30, 24][i], mov: [[3, [15, 19, 23, 20][i], [13, 14, 15, 17][i]]], passa: [3, 23], invp: [2, 23], inv: i === 3 ? [2, 18] : null, scia: 'vento' }) },
        { id: 'picchiata', nome: 'Nosedive', cmd: '236', t: 'K', aria: 1, f: i => ({ anim: [[4, 'picchiata', 'snap'], [60, 'picchiata']], tot: 90, s: 5, a: 80, lim: 'a', d: [65, 72, 80, 100][i], lv: 1, h: 'm', tuffo: { f: 4, vx: [7, 8.5, 10, 11][i], vy: [13, 12.5, 12, 13][i] }, atterra: 7, scia: 'vento', jg: 1 }) }
      ],
      sup: { id: 'contromano', nome: 'Wrong Way', cmd: '236236', t: 'K', f: () => ({ anim: [[5, 'bici', 'snap'], [58, 'bici'], [66, 'borsata_c'], [71, 'schiaffo_p', 'snap'], [80, 'schiaffo_p'], [94, 'guardia', 'io']], tot: 94, inv: [0, 12], mov: [[4, 58, 9.5], [59, 73, 11]], bici: [3, 62], fin: [0, 1, 2, 3, 4, 5].map(k => [9 + k * 8, 14 + k * 8, { d: 46, lv: 1, lim: 's', tieni: 2, ext: 40 }]).concat([[71, 76, { d: 120, lv: 2, lim: 'N', ext: 60, kd: 1, lan: [9, -10] }]]), lim: 's', d: 42, lv: 1, h: 'm', scia: 'vento', jg: 9 }) }
    },
    filo: {
      nome: 'Filo', mestiere: 'Tailor', vita: 890, va: 2.7, vi: 2.3, vy: 15.2, vx: 4.8, g: .7, largo: 25, stordi: 96, tinta: '#8e2f45', arena: 'filo',
      detto: ['Sloping shoulders, low guard. An embarrassing cut.', 'Come back Thursday for the fitting.', 'I have your measurements. All of them.'],
      indole: 'Tape: his heavy punches are very long whips. Chalk leaves a mark on the floor that goes off when stepped on.',
      n: { ...base, HP: n('frusta', 13, 5, 21, 90, 2, 'N', { ext: 150, metro: 1 }), cHP: n('frustab', 12, 5, 21, 80, 2, 'N', { ext: 140, metro: 1, h: 'b' }), MK: n('laterale', 8, 4, 15, 62, 1, 'a'), HK: n('alto', 11, 4, 20, 105, 2, 'a'), jHP: n('amart', 7, 6, 6, 88, 2, 'N', { h: 'o' }) },
      sp: [
        { id: 'spilli', nome: 'Pins', cmd: '236', t: 'P', f: i => ({ anim: [[9, 'spilli_c', 'out'], [13, i === 2 ? 'spilli_a' : 'spilli_p', 'snap'], [26, i === 2 ? 'spilli_a' : 'spilli_p'], [43, 'guardia', 'io']], tot: 43, proj: { f: 13, k: 'spilli', v: [7, 9.5, 7.6, 11][i], vy: i === 2 ? -6.2 : 0, d: [48, 53, 58, 45][i], colpi: i === 3 ? 3 : 1, lv: 0, x: 104, y: i === 2 ? 250 : 184 } }) },
        { id: 'gessetto', nome: 'Chalk', cmd: '214', t: 'P', f: i => ({ anim: [[8, 'gesso_c', 'out'], [15, 'gesso_p', 'snap'], [24, 'gesso_p'], [36, 'guardia', 'io']], tot: i === 3 ? 26 : 36, proj: { f: 15, k: 'gesso', v: 0, d: i === 3 ? 80 : 45, colpi: 1, lv: 1, x: [120, 220, 330, 220][i], y: 0, lega: i === 3 ? 60 : 44 } }) },
        { id: 'imbastitura', nome: 'Basting Stitch', cmd: '63214', t: 'K', f: i => ({ anim: [[8, 'frusta_c', 'out'], [13, 'frusta_p', 'snap'], [19, 'frusta_p'], [25, 'tira', 'snap'], [46, 'guardia', 'io']], s: 13, a: 5, tot: 46, lim: 'N', ext: [150, 190, 230, 240][i], metro: 1, d: [50, 55, 60, 90][i], lv: 1, h: 'm', tira: 1 }) },
        { id: 'forbici', nome: 'Scissors', cmd: '623', t: 'P', f: i => ({ anim: [[4, 'forbici_c', 'out'], [6, 'forbici_p', 'snap'], [20, 'forbici_p'], [40, 'guardia', 'io']], s: [6, 6, 7, 4][i], a: 8, tot: [38, 42, 46, 40][i], lim: 'N', ext: 78, d: [90, 105, 120, 150][i], lv: 2, h: 'm', kd: 1, lan: [3, -12], inv: [0, [4, 5, 6, 11][i]], arma: 'forbici', jg: 1, su: 1 }) }
      ],
      sup: { id: 'misura', nome: 'Made to Measure', cmd: '236236', t: 'P', f: () => ({ anim: [[5, 'frusta_c', 'out'], [9, 'frusta_p', 'snap'], [20, 'frusta_p'], [52, 'guardia', 'io']], s: 9, a: 7, tot: 52, inv: [0, 12], lim: 'N', ext: 400, metro: 1, d: 50, lv: 2, h: 'm', seq: 'misura', jg: 9 }) }
    },
    silenzio: {
      nome: 'Silenzio', mestiere: 'Mime', forza: 1.16, vita: 1020, va: 3.6, vi: 3, vy: 15.8, vx: 5.8, g: .76, largo: 25, stordi: 96, tinta: '#c0272d', arena: 'silenzio',
      detto: ['…', '(takes a bow)', '(points at you, then at the floor)'],
      indole: 'Wall: an invisible wall that stops hits and opponents, and that bodies bounce off. Mirror sends everything back.',
      n: { ...base, MP: n('palmo', 5, 4, 12, 72, 1, 'N', { can: 1 }), HP: n('schiaffo', 8, 4, 18, 110, 2, 'N', { can: 1 }), HK: n('ascia', 11, 5, 18, 108, 2, 'a', { h: 'o' }) },
      sp: [
        { id: 'muro', nome: 'Wall', cmd: '236', t: 'P', f: i => ({ anim: [[8, 'muro_c', 'out'], [13, 'muro_p', 'snap'], [24, 'muro_p'], [36, 'guardia', 'io']], tot: 36, s: 13, a: 3, lim: 'N', d: 40, lv: 1, h: 'm', lan: null, proj: { f: 13, k: 'muro', v: i === 3 ? 4 : 0, d: 0, colpi: i === 3 ? 4 : 2, lv: 1, x: [92, 150, 215, 110][i], y: 0, vita: [230, 230, 230, 320][i] } }) },
        { id: 'specchio', nome: 'Mirror', cmd: '214', t: 'P', f: i => ({ anim: [[3, 'specchio', 'snap'], [26, 'specchio'], [44, 'guardia', 'io']], tot: [36, 40, 44, 34][i], specchio: [3, [18, 23, 29, 30][i]], d: [110, 125, 140, 180][i], lv: 2 }) },
        { id: 'scala', nome: 'Ladder', cmd: '623', t: 'K', f: i => ({ anim: [[4, 'scala1', 'snap'], [9, 'scala2'], [14, 'scala1'], [19, 'scala2'], [24, 'piomba', 'snap'], [90, 'piomba']], tot: 120, s: 4, a: 60, fin: [[4, 9, { d: 50, lim: 'a', lan: [2.5, -11] }], [25, 100, { d: [70, 80, 90, 120][i], lim: 'a', h: 'o', lv: 2, lan: [4, -7] }]], lim: 'a', d: 60, lv: 1, h: 'm', kd: 1, inv: [0, [4, 5, 5, 12][i]], sale: { f: 3, fino: 23, vy: -7.5, vx: [1.4, 3, 4.6, 4.6][i], poi: 15 }, atterra: 12, jg: 1 }) },
        { id: 'fune', nome: 'Rope', cmd: '236', t: 'K', f: i => ({ anim: [[8, 'fune_c', 'out'], [12, 'fune_c'], [18, 'fune_p', 'snap'], [28, 'fune_p'], [42, 'guardia', 'io']], s: 13, a: 5, tot: 42, lim: 'D', ext: [130, 175, 225, 240][i], d: [60, 66, 72, 100][i], lv: 1, h: 'b', tira: 1, fune: 1 }) }
      ],
      sup: { id: 'scatola', nome: 'The Box', cmd: '236236', t: 'P', f: () => ({ anim: [[4, 'palmo_c', 'out'], [7, 'palmo_p', 'snap'], [18, 'palmo_p'], [48, 'guardia', 'io']], s: 7, a: 8, tot: 48, inv: [0, 11], mov: [[2, 10, 8]], lim: 'N', ext: 70, d: 40, lv: 2, h: 'm', seq: 'scatola', jg: 9 }) }
    }
  };
  for (const k in C) { C[k].id = k; }
  SG.ORDINE = ['brace', 'sestante', 'ida', 'zip', 'filo', 'silenzio'];

  /* Sequenze guidate (prese e super). A: pose di chi colpisce [f, posa, curva]; y: quota di chi colpisce [f, y];
     V: vittima [f, avanti, su, rotazione, posa]; col: [f, danno, livello]; fine: uscita della vittima. */
  SG.SEQ = {
    lancio: { dur: 44, A: [[6, 'afferra', 'snap'], [16, 'solleva', 'out'], [24, 'lancia', 'snap'], [44, 'guardia', 'io']], V: [[0, 62, 0, 0, 'appeso'], [6, 58, 4, 0, 'appeso'], [16, 18, 118, -12, 'volo1'], [24, 100, 40, -80, 'volo1']], col: [[25, 130, 2]], fine: [24, 9, -7] },
    ribalta: { dur: 48, gira: 1, A: [[6, 'afferra', 'snap'], [15, 'solleva', 'out'], [24, 'ribalta', 'snap'], [48, 'guardia', 'io']], V: [[0, 62, 0, 0, 'appeso'], [6, 56, 4, 0, 'appeso'], [15, 6, 118, 20, 'volo1'], [24, -90, 40, 120, 'volo1']], col: [[25, 130, 2]], fine: [24, -8, -6] },
    impasto: { dur: 70, A: [[5, 'afferra', 'snap'], [14, 'impasto_s', 'out'], [38, 'impasto_s'], [44, 'impasto_g', 'snap'], [58, 'impasto_g'], [70, 'guardia', 'io']], y: [[10, 0], [26, 165], [36, 150], [44, 0]], giro: [14, 42, 2], V: [[0, 62, 0, 0, 'appeso'], [6, 46, 6, 0, 'appeso'], [14, 34, 30, 175, 'appeso'], [40, 34, 40, 180, 'appeso'], [44, 48, 96, 180, 'appeso'], [50, 60, 60, 210, 'volo1']], col: [[44, 1, 3]], fine: [50, 5, -8] },
    colata: { dur: 118, A: [[2, 'incrociato_p', 'snap'], [10, 'sventola_c', 'out'], [15, 'sventola_p', 'snap'], [24, 'laterale_c', 'out'], [30, 'laterale_p', 'snap'], [40, 'martellata_c', 'out'], [48, 'martellata_p', 'snap'], [58, 'maglio_c', 'out'], [70, 'maglio_c'], [74, 'maglio_p', 'snap'], [98, 'maglio_p'], [118, 'guardia', 'io']], y: [[70, 0], [84, 118], [92, 118], [106, 0]], V: [[0, 98, 0, 0, 'pancia1'], [14, 104, 0, 0, 'pancia1'], [16, 112, 0, 0, 'testa2'], [29, 110, 0, 0, 'testa1'], [31, 120, 0, 0, 'pancia2'], [47, 114, 0, 0, 'pancia1'], [49, 110, 0, 0, 'pancia2'], [73, 96, 0, 0, 'stordito1'], [76, 92, 90, -30, 'volo1']], col: [[15, 45, 1], [30, 45, 1], [48, 55, 2], [74, 150, 3]], fine: [76, 6, -17], fx: 'magma' },
    pranzo: { dur: 176, A: [[5, 'afferra', 'snap'], [16, 'solleva', 'out'], [26, 'lancia', 'snap'], [38, 'solleva', 'out'], [48, 'lancia', 'snap'], [60, 'stendi1', 'io'], [70, 'stendi2'], [78, 'stendi1'], [86, 'stendi2'], [94, 'stendi1'], [102, 'stendi2'], [112, 'afferra', 'io'], [122, 'impasto_s', 'out'], [146, 'impasto_s'], [152, 'impasto_g', 'snap'], [166, 'impasto_g'], [176, 'guardia', 'io']], y: [[118, 0], [136, 230], [144, 215], [152, 0]], giro: [122, 150, 3], V: [[0, 62, 0, 0, 'appeso'], [16, 20, 120, -12, 'volo1'], [26, 116, 0, 0, 'terra'], [38, 20, 120, -12, 'volo1'], [48, 116, 0, 0, 'terra'], [50, 104, 0, 0, 'terra'], [104, 104, 0, 0, 'terra'], [114, 46, 20, 90, 'appeso'], [122, 34, 40, 178, 'appeso'], [148, 34, 48, 180, 'appeso'], [152, 48, 96, 180, 'appeso'], [158, 60, 60, 210, 'volo1']], col: [[26, .16, 3], [48, .16, 3], [70, .08, 1], [86, .08, 1], [102, .08, 1], [152, .44, 3]], fine: [158, 5, -9], arma: [58, 106, 'mattarello'] },
    misura: { dur: 138, A: [[4, 'frusta_p'], [14, 'tira', 'snap'], [30, 'tira'], [36, 'frusta_p', 'io'], [44, 'tira', 'snap'], [58, 'forbici_c', 'out'], [64, 'forbid_p', 'snap'], [72, 'forbici_c', 'out'], [78, 'forbid_p', 'snap'], [90, 'forbici_c', 'out'], [104, 'forbici_c'], [108, 'forbici_p', 'snap'], [124, 'forbici_p'], [138, 'guardia', 'io']], V: [[0, null, 0, 0, 'testa1'], [8, null, 0, 0, 'appeso'], [16, 150, 10, 0, 'appeso'], [44, 128, 6, 0, 'appeso'], [63, 128, 0, 0, 'appeso'], [65, 136, 0, 0, 'testa2'], [77, 130, 0, 0, 'appeso'], [79, 138, 0, 0, 'testa2'], [106, 124, 0, 0, 'appeso'], [110, 128, 80, -30, 'volo1']], col: [[16, 45, 1], [44, 45, 1], [64, 55, 2], [78, 55, 2], [108, 130, 3]], fine: [110, 5, -15], lega: [2, 107] },
    scatola: { dur: 150, A: [[4, 'palmo_p'], [18, 'muro_p', 'io'], [30, 'muro_c', 'io'], [36, 'muro_p', 'snap'], [46, 'muro_c', 'io'], [52, 'muro_p', 'snap'], [62, 'muro_c', 'io'], [68, 'muro_p', 'snap'], [84, 'specchio', 'io'], [104, 'specchio'], [110, 'palmo_p', 'snap'], [122, 'vittoria2', 'io'], [138, 'vittoria2'], [150, 'guardia', 'io']], V: [[0, 150, 0, 0, 'testa1'], [16, 156, 0, 0, 'guardia'], [35, 156, 0, 0, 'parata'], [37, 156, 0, 0, 'testa1'], [51, 156, 0, 0, 'accuccia'], [53, 156, 0, 0, 'basso1'], [67, 156, 0, 0, 'accuccia'], [69, 156, 0, 0, 'ko'], [109, 156, 0, 0, 'ko'], [112, 160, 60, -40, 'volo1']], col: [[36, 45, 1], [52, 45, 1], [68, 50, 2], [110, 165, 3]], fine: [112, 7, -14], fx: 'scatola' }
  };

  // Mossa pronta per il motore: tempi totali e chiavi di animazione calcolati una volta sola
  const cache = {};
  const colpi = (m) => { if (!m.fin && m.s !== undefined && m.a) m.fin = [[m.s, m.s + m.a - 1, {}]]; return m; };
  SG.normale = (c, k) => {
    const id = c + k; if (cache[id]) return cache[id];
    const q = { ...C[c].n[k], id: k, tasto: k }, t = q.s + q.a + q.r, z = k[0] === 'c' ? 'accuccia' : k[0] === 'j' ? 'scende' : 'guardia';
    const ha = p => (SG.POSE.S[c] && SG.POSE.S[c][p]) || SG.POSE.T[p];
    q.tot = t; q.anim = [];
    const cc = [q.posa + '_c', { cmontante: 0, adiretto_c: 'cima', aincro_c: 'cima', aginoc_c: 'cima', aspacca_c: 'alater_c', atuffo_c: 'alater_c', cstinco_c: 'cstinco_c' }[q.posa + '_c']].find(p => p && ha(p));
    if (cc) q.anim.push([Math.max(1, Math.round(q.s * .55)), cc, 'out']);
    q.anim.push([q.s, q.posa + '_p', 'snap'], [q.s + q.a + Math.round(q.r * .22), ha(q.posa + '_s') ? q.posa + '_s' : q.posa + '_p', 'lin'], [t, z, 'io']);
    return cache[id] = colpi(q);
  };
  SG.speciale = (c, m, i) => {
    const id = c + m.id + i; if (cache[id]) return cache[id];
    const q = m.f(i); q.id = m.id; q.nome = m.nome; q.spec = 1; q.forza = i; q.ex = i === 3 && !m.sup; q.lv = q.lv || 0;
    q.tot = q.tot || q.anim[q.anim.length - 1][0]; return cache[id] = colpi(q);
  };
  SG.superDi = c => { const q = SG.speciale(c, C[c].sup, 2); q.sup = 1; return q; };
})(typeof window !== 'undefined' ? window : globalThis);
