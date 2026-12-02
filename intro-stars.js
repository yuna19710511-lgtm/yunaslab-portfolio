/* Opening intro (first visit of a session): the same twinkling milky-way stars as the HOME wave,
   replacing the old blurred light bloom. Stars softly gather into a curved galaxy band around the
   YUNASLAB title, glints sparkle, then the whole intro fades (timing stays with the CSS: 1.95s). */
(() => {
  const intro = document.querySelector('.site-intro');
  if (!intro || document.documentElement.classList.contains('intro-seen')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'intro-stars'; cv.setAttribute('aria-hidden', 'true');
  intro.prepend(cv);
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const PAL = [[255, 250, 255], [236, 226, 255], [205, 186, 255], [238, 196, 232], [182, 198, 255], [255, 236, 222]];
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const N = Math.min(4200, Math.round(W * H / 300)), stars = [], glows = [];
  const m = Math.min(W, H);
  for (let i = 0; i < N; i++) {
    let x, y;
    if (Math.random() < .78) {                       // a gentle galaxy band: bottom-left → top-right, bowed like the HOME wave
      const u = Math.random() * 1.3 - .15, bow = Math.sin(u * Math.PI) * m * .16;
      x = u * W; y = H * (.82 - u * .64) - bow + gauss() * m * (.06 + .08 * Math.random()) * (Math.random() < .5 ? .55 : 1);
    } else { x = Math.random() * W; y = Math.random() * H; }
    const r = Math.random(), size = r < .8 ? .4 + Math.random() * .6 : .9 + Math.random() * 1.1;
    const ang = Math.random() * 6.283, far = (40 + Math.random() * 120) * (m / 800);   // starts a little away, drifts home
    stars.push({ x, y, sx: x + Math.cos(ang) * far, sy: y + Math.sin(ang) * far, size, col: PAL[Math.random() * PAL.length | 0],
      a: .35 + Math.random() * .65, ph: Math.random() * 6.283, sp: 2 + Math.random() * 5, d: Math.random() * .35, glint: Math.random() < .025 });
  }
  // soft coloured light along the band (like the HOME wave's glowing body)
  const bandY = u => H * (.82 - u * .64) - Math.sin(u * Math.PI) * m * .16;
  const sprite = (c) => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, `rgba(${c},.9)`); rg.addColorStop(.4, `rgba(${c},.3)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return s; };
  const SPR = ['168,130,240', '226,150,210', '120,150,250', '200,170,255'].map(sprite);
  for (let i = 0; i < 220; i++) { const u = Math.random() * 1.2 - .1; glows.push({ x: u * W + gauss() * m * .05, y: bandY(u) + gauss() * m * .07, r: m * (.03 + Math.random() * .07), a: .05 + Math.random() * .09, s: SPR[Math.random() * SPR.length | 0], d: Math.random() * .4 }); }
  const t0 = performance.now(), END = 2100, ease = u => 1 - Math.pow(1 - u, 3);
  function frame(now) {
    const t = now - t0;
    if (t > END || !cv.isConnected) { cv.remove(); return; }
    ctx.clearRect(0, 0, W, H);
    // soft lavender heart of the galaxy behind the title (no blur bloom)
    const k = Math.min(1, t / 700), cg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, m * .55);
    cg.addColorStop(0, `rgba(150,120,220,${.16 * k})`); cg.addColorStop(.5, `rgba(110,85,180,${.06 * k})`); cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const g of glows) { const u = Math.max(0, Math.min(1, (t / 1000 - g.d) / .9)); if (u <= 0) continue; ctx.globalAlpha = g.a * ease(u); ctx.drawImage(g.s, g.x - g.r, g.y - g.r, g.r * 2, g.r * 2); }
    ctx.globalCompositeOperation = 'source-over';
    for (const s of stars) {
      const u = Math.max(0, Math.min(1, (t / 1000 - s.d) / .95)); if (u <= 0) continue;
      const e = ease(u), x = s.sx + (s.x - s.sx) * e, y = s.sy + (s.y - s.sy) * e;
      const w = Math.sin(t * .001 * s.sp + s.ph), tw = Math.max(.15, .55 + .45 * w);
      ctx.globalAlpha = Math.min(1, s.a * tw * Math.min(1, u * 2.2)); ctx.fillStyle = `rgb(${s.col[0]},${s.col[1]},${s.col[2]})`;
      if (s.size > 1.1) { ctx.beginPath(); ctx.arc(x, y, s.size * .6, 0, 6.283); ctx.fill(); } else ctx.fillRect(x, y, s.size, s.size);
      if (s.glint) { const g = Math.max(0, w) ** 4 * Math.min(1, u * 1.5); if (g > .03) { const L = 2 + 7 * g; ctx.globalAlpha = .85 * g; ctx.fillStyle = '#fff8ff'; ctx.fillRect(x - L, y - .5, L * 2, 1); ctx.fillRect(x - .5, y - L, 1, L * 2); } }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
