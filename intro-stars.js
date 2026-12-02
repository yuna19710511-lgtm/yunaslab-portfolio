/* Opening intro (first visit of a tab): a round bloom like the original intro, now made of the HOME's
   twinkling stars and violet light. From the centre a soft violet glow and a disc of stars open outward
   in a circle (slowly turning), glints sparkle, the title rests in the middle, then the intro fades.
   Length follows the CSS (2.6s). */
(() => {
  const intro = document.querySelector('.site-intro');
  if (!intro || document.documentElement.classList.contains('intro-seen')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'intro-stars'; cv.setAttribute('aria-hidden', 'true');
  intro.prepend(cv);
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const R = Math.hypot(W, H) / 2;                                 // radius that reaches the corners
  const PAL = [[255, 250, 255], [236, 226, 255], [205, 186, 255], [238, 196, 232], [182, 198, 255], [255, 236, 222]];
  const N = Math.min(3800, Math.round(W * H / 320)), stars = [];
  for (let i = 0; i < N; i++) {
    // denser in a luminous ring, plus a fine scatter inside and outside it
    const ring = Math.random() < .62, rr = ring ? .42 + (Math.random() + Math.random() - 1) * .16 : Math.sqrt(Math.random()) * 1.05;
    const r = Math.random(), size = r < .8 ? .4 + Math.random() * .6 : .9 + Math.random() * 1.1;
    stars.push({ ang: Math.random() * 6.283, rr, size, col: PAL[Math.random() * PAL.length | 0], a: .35 + Math.random() * .65,
      ph: Math.random() * 6.283, sp: 2 + Math.random() * 5, d: Math.random() * .25, glint: Math.random() < .02, spin: .08 + Math.random() * .1 });
  }
  // soft coloured light patches on the ring (like the HOME wave's glowing body)
  const sprite = c => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, `rgba(${c},.9)`); rg.addColorStop(.4, `rgba(${c},.3)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return s; };
  const SPR = ['168,130,240', '226,150,210', '120,150,250', '200,170,255'].map(sprite);
  const glows = Array.from({ length: 140 }, () => ({ ang: Math.random() * 6.283, rr: .42 + (Math.random() - .5) * .18, r: .05 + Math.random() * .09, a: .03 + Math.random() * .05, s: SPR[Math.random() * SPR.length | 0] }));
  const t0 = performance.now(), END = 2800, ease = u => 1 - Math.pow(1 - u, 3);
  function frame(now) {
    const t = now - t0;
    if (t > END || !cv.isConnected) { cv.remove(); return; }
    ctx.clearRect(0, 0, W, H);
    // the round bloom: opens from the centre, keeps widening gently (as the original intro did)
    const u = Math.min(1, t / 1500), open = ease(u), grow = open * (1 + t / 1000 * .12);
    const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * Math.max(.02, grow) * .95);
    const ga = Math.min(1, t / 500) * .32;
    gl.addColorStop(0, `rgba(196,170,255,${ga})`); gl.addColorStop(.35, `rgba(140,110,220,${ga * .45})`); gl.addColorStop(1, 'rgba(60,40,110,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    const turn = t / 1000;
    ctx.globalCompositeOperation = 'lighter';
    for (const g of glows) {
      const a = g.ang + turn * .1, rad = g.rr * R * grow, x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * .92, r = g.r * R * Math.max(.2, open);
      ctx.globalAlpha = g.a * open; ctx.drawImage(g.s, x - r, y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const s of stars) {
      const k = Math.max(0, Math.min(1, (t / 1000 - s.d) / 1.3)); if (k <= 0) continue;
      const e = ease(k), a = s.ang + turn * s.spin, rad = s.rr * R * e * (1 + t / 1000 * .12);
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * .92;
      const w = Math.sin(t * .001 * s.sp + s.ph), tw = Math.max(.15, .55 + .45 * w);
      ctx.globalAlpha = Math.min(1, s.a * tw * Math.min(1, k * 2.4)); ctx.fillStyle = `rgb(${s.col[0]},${s.col[1]},${s.col[2]})`;
      if (s.size > 1.1) { ctx.beginPath(); ctx.arc(x, y, s.size * .6, 0, 6.283); ctx.fill(); } else ctx.fillRect(x, y, s.size, s.size);
      if (s.glint) { const g = Math.max(0, w) ** 4 * Math.min(1, k * 1.5); if (g > .03) { const L = 2 + 7 * g; ctx.globalAlpha = .85 * g; ctx.fillStyle = '#fff8ff'; ctx.fillRect(x - L, y - .5, L * 2, 1); ctx.fillRect(x - .5, y - L, 1, L * 2); } }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
