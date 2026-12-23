/* Sganassone — effetti sonori. Spenti di serie: si accendono solo se l'utente lo chiede. */
(function () {
  const SG = window.SG, N = ['leggero1', 'leggero2', 'medio1', 'medio2', 'forte1', 'forte2', 'forte3', 'parata1', 'parata2', 'legno', 'ferro', 'campana', 'vetro', 'vetro2', 'tonfo', 'schianto', 'passo', 'lama', 'stoffa', 'voce', 'scelta'];
  let ctx, usc, buf = {}, rum;
  const leggi = () => { try { return localStorage.getItem('sganassone.suoni') === 'on'; } catch (e) { return false; } };
  SG.suoniAccesi = leggi();
  const avvia = async () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC();
    const cp = ctx.createDynamicsCompressor(); usc = ctx.createGain(); usc.gain.value = .8; usc.connect(cp); cp.connect(ctx.destination);
    rum = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = rum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const n of N) fetch('suoni/' + n + '.mp3' + SG.V).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a, b => { buf[n] = b; }, () => { })).catch(() => { });
  };
  SG.suoni = on => { SG.suoniAccesi = on; try { localStorage.setItem('sganassone.suoni', on ? 'on' : 'off'); } catch (e) { } if (on) avvia(); };
  addEventListener('pointerdown', () => { if (SG.suoniAccesi) avvia(); }); addEventListener('keydown', () => { if (SG.suoniAccesi) avvia(); });
  SG.suono = (n, v = 1, r = 1) => {
    if (!SG.suoniAccesi || !ctx || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = r * (.95 + Math.random() * .1); g.gain.value = v; s.connect(g); g.connect(usc); s.start();
  };
  // fruscii: rumore filtrato che scorre di frequenza (pugno a vuoto, fuoco, acqua)
  SG.fruscio = (da, a, dur, v, q = 1) => {
    if (!SG.suoniAccesi || !ctx) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = rum; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(da, t); f.frequency.exponentialRampToValueAtTime(a, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(usc); s.start(t); s.stop(t + dur + .02);
  };
  // colpo di grancassa sotto i colpi pesanti
  SG.grancassa = (v, hz = 110) => {
    if (!SG.suoniAccesi || !ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(34, t + .16);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); g.connect(usc); o.start(t); o.stop(t + .26);
  };
})();
