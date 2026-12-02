/* Milky-way star field for HOME background (preview).
   Stars stay where they are: only brightness twinkles. Positions change ONLY while the pointer moves,
   gently drawn toward the cursor and easing home — nothing flows, waves or wriggles on its own. */
window.YLGalaxy = function (host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.className = 'yl-galaxy'; cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const neb = document.createElement('canvas'); // static nebula layer, painted once per resize
  const ctx = cv.getContext('2d'), nctx = neb.getContext('2d');
  let W = 0, H = 0, dpr = 1, stars = [];
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, seen: false };

  // band: a gentle diagonal line across the area (static)
  const band = (x) => H * .30 + (x / W) * H * .38;          // centre-line y at x
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); }

  function build() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    neb.width = cv.width; neb.height = cv.height; nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = W < 720;
    const field = Math.round(W * H / (mobile ? 1900 : 700));   // scattered stars everywhere
    const inBand = Math.round(W * (mobile ? 1.6 : 3.2));       // dense milky-way stars
    stars = [];
    const add = (x, y, bandStar) => {
      const r = Math.random(), size = r < .72 ? .45 + Math.random() * .4 : r < .96 ? .85 + Math.random() * .5 : 1.35 + Math.random() * .7;
      const tint = Math.random(); const col = tint < .12 ? [255, 214, 236] : tint < .26 ? [206, 196, 255] : tint < .34 ? [190, 214, 255] : [255, 255, 255];
      stars.push({ x, y, hx: x, hy: y, size, col, a: (bandStar ? .18 : .1) + Math.random() * (size > 1.3 ? .7 : .45), ph: Math.random() * 6.283, sp: .3 + Math.random() * 1.3 });
    };
    for (let i = 0; i < field; i++) add(Math.random() * W, Math.random() * H, false);
    for (let i = 0; i < inBand; i++) { const x = Math.random() * W; add(x, band(x) + gauss() * H * .085, true); }
    // nebula glow along the band — static, soft-edged (no rectangular edge)
    nctx.clearRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const x = (i / 25) * W, y = band(x) + gauss() * H * .03, rad = H * (.12 + Math.random() * .12);
      const hue = [[150, 110, 230], [200, 120, 210], [110, 130, 230]][i % 3];
      const g = nctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${hue},.085)`); g.addColorStop(1, `rgba(${hue},0)`);
      nctx.fillStyle = g; nctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }

  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (pointer.seen) { pointer.vx = x - pointer.x; pointer.vy = y - pointer.y; }
    pointer.x = x; pointer.y = y; pointer.seen = true;
  }, { passive: true });
  addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 200); });

  let energy = 0;
  function frame(t) {
    const speed = Math.hypot(pointer.vx, pointer.vy);
    energy = Math.max(energy * .85, Math.min(1, speed / 22)); if (energy < .01) energy = 0;
    pointer.vx *= .5; pointer.vy *= .5;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(neb, 0, 0, W, H);
    const R = 160, R2 = R * R;
    for (const s of stars) {
      if (energy && !reduce) {
        const dx = pointer.x - s.x, dy = pointer.y - s.y, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const f = (1 - d2 / R2) * energy; s.x += dx * .014 * f + pointer.vx * .18 * f; s.y += dy * .014 * f + pointer.vy * .18 * f; }
        s.x += (s.hx - s.x) * .018 * energy; s.y += (s.hy - s.y) * .018 * energy;
      }
      const tw = reduce ? .8 : .5 + .5 * Math.sin(t * .001 * s.sp + s.ph);
      ctx.fillStyle = `rgba(${s.col},${s.a * tw})`;
      if (s.size > 1.35) { ctx.beginPath(); ctx.arc(s.x, s.y, s.size * .7, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    requestAnimationFrame(frame);
  }
  build(); requestAnimationFrame(frame);
};
