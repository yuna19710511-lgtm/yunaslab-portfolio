/* The approved wave, made alive.
   - Glow layer: the approved image, softly blurred, with the same placement / dark overlays / opacity as the approved CSS
     → the wave keeps its colour, light and round curve, but its dots are no longer a frozen photo.
   - Wave dots: every bright dot of the image becomes its own star (twinkles, reacts to the pointer).
   - Milky-way dust: many fine stars scattered inside the bright wave.
   Positions change ONLY while the pointer moves nearby; on their own the stars only twinkle. */
window.YLWave = function (host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.className = 'yl-wave'; cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const ctx = cv.getContext('2d');
  const glow = document.createElement('canvas'), gctx = glow.getContext('2d');
  const img = new Image(); img.src = 'images/home-galaxy-approved.png';
  let W = 0, H = 0, dpr = 1, stars = [], src = null, opacity = .72, R = 150, R2 = 0, SIG2 = 0, band = [], lastTouch = -1e9, fdx = -1, fdy = 0;
  const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, seen: false };
  const ac = new AbortController(), sig = { signal: ac.signal };   // everything stops when HOME is left

  function read() {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const { data } = x.getImageData(0, 0, c.width, c.height), w = c.width, h = c.height;
    const L = (i, j) => { const k = (j * w + i) * 4; return .3 * data[k] + .55 * data[k + 1] + .15 * data[k + 2]; };
    const dots = [], mx = Math.round(w * .07), my = Math.round(h * .1);
    for (let j = my; j < h - my; j++) for (let i = mx; i < w - mx; i++) {
      const v = L(i, j); if (v < 60) continue;
      let peak = true;
      for (let dj = -1; dj <= 1 && peak; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && L(i + di, j + dj) > v) { peak = false; break; }
      if (peak) { const k = (j * w + i) * 4; dots.push({ u: i / w, v: j / h, lum: v / 255, col: [data[k], data[k + 1], data[k + 2]] }); }
    }
    return { w, h, data, dots };
  }

  function build() {
    if (!src) return;
    const mobile = innerWidth <= 720;
    const H0 = innerWidth >= 981 ? 730 : mobile ? 440 : Math.min(740, innerWidth * .85);
    // 12/2: phones — a second, mirrored galaxy band continues below, flowing behind the 4 works
    const off = mobile ? H0 - 130 : 0, boxH = mobile ? off + H0 + 20 : H0;
    cv.style.height = boxH + 'px';
    W = cv.clientWidth; H = boxH; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    opacity = mobile ? .58 : .72;
    R = mobile ? 110 : 150; R2 = R * R * 4; SIG2 = 2 * R * R * .45;
    const { w: iw, h: ih, data } = src, s = Math.max(W / iw, H / ih);
    const dw = iw * s, dh = ih * s, ox = (W - dw) * (mobile ? .62 : .5), oy = (H - dh) * (mobile ? .5 : .36);
    const ramp = (t, st) => { for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const [a0, v0] = st[i - 1], [a1, v1] = st[i]; return v0 + (v1 - v0) * (t - a0) / (a1 - a0); } return st[st.length - 1][1]; };
    const vis = (x, y) => (1 - ramp(x / W, [[0, 1], [.24, .855], [.61, .267], [1, .07]])) * (1 - ramp(y / H0, [[0, 0], [.28, 0], [.48, .125], [.98, 1], [1, 1]]));

    // glow: the approved picture, softened, with the approved overlays (static)
    glow.width = cv.width; glow.height = cv.height; gctx.setTransform(dpr, 0, 0, dpr, 0, 0); gctx.clearRect(0, 0, W, H);
    gctx.filter = `blur(${Math.max(14, Math.round(s * 9))}px)`;     // only a faint haze — the visible lines now come from moving particles
    gctx.drawImage(img, iw * .05, ih * .08, iw * .9, ih * .84, ox + dw * .05, oy + dh * .08, dw * .9, dh * .84);
    gctx.filter = 'none';
    const g1 = gctx.createLinearGradient(0, 0, W, 0); g1.addColorStop(0, '#000'); g1.addColorStop(.24, 'rgba(0,0,0,.855)'); g1.addColorStop(.61, 'rgba(0,0,0,.267)'); g1.addColorStop(1, 'rgba(0,0,0,.07)');
    const g2 = gctx.createLinearGradient(0, 0, 0, H0); g2.addColorStop(.28, 'rgba(0,0,0,0)'); g2.addColorStop(.48, 'rgba(0,0,0,.125)'); g2.addColorStop(.98, '#000');
    gctx.globalCompositeOperation = 'destination-out'; gctx.fillStyle = g1; gctx.fillRect(0, 0, W, H); gctx.fillStyle = g2; gctx.fillRect(0, 0, W, H);
    gctx.globalCompositeOperation = 'source-over';

    stars = [];
    // every star reacts in its own way: sensitivity (resp) and a personal deflection angle → neighbours scatter differently
    const add = (x, y, size, col, a, glint, body) => { const ang = (Math.random() - .5) * 1.4;
      stars.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, m: body ? .7 + Math.random() * .5 : .6 + size * .5 + Math.random() * .4,
        resp: Math.random() < .15 ? .15 : .45 + Math.random() * 1.5, ca: Math.cos(ang), sa: Math.sin(ang),
        size, col, cs: `rgb(${col.map(c => c | 0)})`, a, glint, body, ph: Math.random() * 6.283, sp: .5 + Math.random() * 2.2 }); };
    // the wave's body (its luminous lines and ribbons) rebuilt from small light points, so the lines move with the stars
    const step = 3, rad = s * step * .44;
    // copy 0 = the approved wave; copy 1 (phones) = the same band mirrored left↔right, lower down, a little softer,
    // fading in at its top and out at its bottom so the two read as one long milky way
    const copies = [{ mir: false, dy: 0, k: 1, vis }];
    if (mobile) copies.push({ mir: true, dy: off, k: .8, vis: (x, y) => { const ly = (y - off) / H0; return Math.max(0, Math.min(1, ly / .25, (1 - ly) / .3)); } });
    for (const cp of copies) {
      const X = x => cp.mir ? W - x : x, top = cp.dy, bot = cp.dy + H0;
      for (let j = Math.round(ih * .09); j < ih * .91; j += step) for (let i = Math.round(iw * .06); i < iw * .94; i += step) {
        const k = (j * iw + i) * 4, lum = (.3 * data[k] + .55 * data[k + 1] + .15 * data[k + 2]) / 255;
        if (lum < .1) continue;
        const x = X(ox + (i + (Math.random() - .5) * step * 1.7) / iw * dw), y = top + oy + (j + (Math.random() - .5) * step * 1.7) / ih * dh;   // scattered, no grid
        if (x < -rad || x > W + rad || y < top - rad || y > bot + rad) continue;
        const v = cp.vis(x, y), al = Math.min(1, lum * 1.3) * v * .8 * cp.k; if (al < .03) continue;
        add(x, y, rad * (.6 + Math.random() * .55), [data[k], data[k + 1], data[k + 2]], al, false, true);
      }
    }
    stars.sort((a, b) => (b.body ? 1 : 0) - (a.body ? 1 : 0));        // bodies first
    for (const cp of copies) {
      const X = x => cp.mir ? W - x : x, top = cp.dy, bot = cp.dy + H0;
      // the wave's own dots → live stars
      for (const p of src.dots) {
        const x = X(ox + p.u * dw), y = top + oy + p.v * dh; if (x < -4 || x > W + 4 || y < top - 4 || y > bot + 4) continue;
        const v = cp.vis(x, y) * cp.k; if (v < .03) continue;
        const c = p.col.map(c => Math.min(255, c * .7 + 90));
        add(x, y, (.9 + p.lum * 1.6) * Math.min(1.5, s / 2.3), c, Math.min(1, .5 + p.lum) * v, Math.random() < .012);
      }
      // milky-way dust inside the bright wave
      const dust = Math.round(W * H0 / (mobile ? 260 : 190));           // the body particles already add a lot of density
      for (let n = 0, tries = 0; n < dust && tries < dust * 60; tries++) {
        const u = .06 + Math.random() * .88, v = .09 + Math.random() * .82, k = ((v * ih | 0) * iw + (u * iw | 0)) * 4;
        const lum = (.3 * data[k] + .55 * data[k + 1] + .15 * data[k + 2]) / 255;
        if (lum < .17 || Math.random() > Math.pow(lum - .12, 1.4) * 3.2) continue;   // gathered tightly along the bright band
        const x = X(ox + u * dw), y = top + oy + v * dh; if (x < 0 || x > W || y < top || y > bot) continue;
        const vi = cp.vis(x, y) * cp.k; if (vi < .05) continue;
        const r = Math.random(), size = r < .78 ? .35 + Math.random() * .4 : .75 + Math.random() * .55;
        add(x, y, size, [Math.min(255, data[k] * .5 + 150), Math.min(255, data[k + 1] * .5 + 140), Math.min(255, data[k + 2] * .45 + 150)], Math.min(1, .5 + lum) * vi, false);
        n++;
      }
    }
    // the bright band's centre line (for the touch-screen star stream below)
    band = [];
    const cols = 18;
    for (let c = 0; c <= cols; c++) {
      const x0 = W * c / cols, x1 = x0 + W / cols; let sw = 0, sy = 0;
      for (const st of stars) if (st.body && st.hy < H0 && st.hx >= x0 && st.hx < x1) { sw += st.a; sy += st.hy * st.a; }
      if (sw > 2) band.push([x0 + W / cols / 2, sy / sw]);
    }
    if (band.length > 2) { const a = band[band.length - 1], b = band[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; fdx = (b[0] - a[0]) / l; fdy = (b[1] - a[1]) / l; }   // flow direction: along the band, right → left
  }

  // Soft, elastic field: each star has a little mass, a spring to its home and damping.
  // The cursor gently parts the stars around it (smooth gaussian falloff) and its movement leaves a soft wake.
  // When the cursor leaves or stops, stars ease back home within about a second and then stay perfectly still.
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') lastTouch = performance.now();
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (ptr.seen) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; } ptr.x = x; ptr.y = y; ptr.seen = true; ptr.on = 1;
  }, { passive: true, signal: ac.signal });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = 0; }, sig);
  addEventListener('blur', () => { ptr.on = 0; }, sig);
  addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 200); }, sig);

  // soft round light sprites, one per quantised colour (cached)
  const sprites = new Map();
  function sprite(col) {
    const key = (col[0] >> 4) << 8 | (col[1] >> 4) << 4 | (col[2] >> 4);
    let sp = sprites.get(key); if (sp) return sp;
    sp = document.createElement('canvas'); sp.width = sp.height = 32; const g = sp.getContext('2d');
    const r = (col[0] >> 4) * 16 + 8, gg = (col[1] >> 4) * 16 + 8, b = (col[2] >> 4) * 16 + 8;
    const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, `rgba(${r},${gg},${b},1)`); rg.addColorStop(.45, `rgba(${r},${gg},${b},.45)`); rg.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = rg; g.fillRect(0, 0, 32, 32); sprites.set(key, sp); return sp;
  }
  // softer spring + more momentum: stars fly a little, then drift home
  const K = .04, DAMP = .9;                                          // spring, damping (reach R is set per screen in build)
  let presence = 0, wvx = 0, wvy = 0;
  // Touch screens have no hover, so a soft invisible "breeze" travels along the wave every few seconds
  // and the stars stream around it the same way they do around a mouse. A real touch-drag takes over.
  const ambient = matchMedia('(hover: none)').matches, PERIOD = 16000, TRAVEL = 12000;   // slow and graceful: one long glide, then rest
  let gx = 0, gy = 0;
  function breeze(t) {
    if (!ambient || band.length < 3 || reduce || performance.now() - lastTouch < 2500) return;
    const ph = t % PERIOD;
    if (ph > TRAVEL) { ptr.on = 0; return; }
    const u = ph / TRAVEL, e = u * u * (3 - 2 * u), f = (1 - e) * (band.length - 1), i = Math.min(band.length - 2, f | 0), r = f - i;   // right → left, eased
    const x = band[i][0] + (band[i + 1][0] - band[i][0]) * r, y = band[i][1] + (band[i + 1][1] - band[i][1]) * r;
    if (ph < 40) { gx = x; gy = y; }
    ptr.vx = (x - gx) * .8; ptr.vy = (y - gy) * .8; ptr.x = gx = x; ptr.y = gy = y; ptr.on = Math.sin(Math.PI * u) * .75;   // fades in and out softly
  }
  function frame(t) {
    if (!cv.isConnected) {                                              // HOME was left: stop for good
      ac.abort(); if (!document.querySelector('canvas.yl-wave')) delete document.documentElement.dataset.ylLiveWave; return;
    }
    // touch screens: no pushing — the stars just twinkle while light and a soft sway flow along the galaxy band
    const flow = ambient && !reduce, ft = t * .00085;
    presence += ((+ptr.on || 0) - presence) * .12;                 // fades the cursor's influence in/out smoothly
    wvx += (ptr.vx - wvx) * .25; wvy += (ptr.vy - wvy) * .25;          // smoothed cursor velocity (wake)
    ptr.vx *= .6; ptr.vy *= .6;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = opacity * .28; ctx.drawImage(glow, 0, 0, W, H); ctx.globalAlpha = 1;
    let bodyOn = false;
    const wsp = Math.min(30, Math.hypot(wvx, wvy));
    for (const s of stars) {
      const near = presence > .01 && Math.abs(s.x - ptr.x) < 2 * R && Math.abs(s.y - ptr.y) < 2 * R;
      if (!reduce && (near || s.vx || s.vy || s.x !== s.hx || s.y !== s.hy)) {   // resting stars far from the cursor skip physics
        let fx = (s.hx - s.x) * K, fy = (s.hy - s.y) * K;
        const dx = s.x - ptr.x, dy = s.y - ptr.y, d2 = dx * dx + dy * dy;
        if (presence > .01 && d2 < R2) {
          const fall = Math.exp(-d2 / SIG2) * presence, d = Math.sqrt(d2) + 6, k = fall * s.resp / s.m;
          // swept along the stroke (each star deflected by its own angle) + a light parting around the cursor
          const kx = wvx * s.ca - wvy * s.sa, ky = wvx * s.sa + wvy * s.ca;
          fx += kx * .056 * k + dx / d * (.2 + wsp * .025) * k;   // movement strength (approved feel, then -30%, -30%)
          fy += ky * .056 * k + dy / d * (.2 + wsp * .025) * k;
        }
        s.vx = (s.vx + fx) * DAMP; s.vy = (s.vy + fy) * DAMP;
        if (Math.abs(s.vx) + Math.abs(s.vy) < .004 && Math.abs(s.x - s.hx) + Math.abs(s.y - s.hy) < .02 && !(presence > .01 && d2 < R2)) { s.vx = s.vy = 0; s.x = s.hx; s.y = s.hy; }   // fully at rest
        else { s.x += s.vx; s.y += s.vy; }
      }
      let ox = 0, oy = 0, fb = 1;
      if (flow) { const p = (s.hx * fdx + s.hy * fdy) * .011 - ft, sw = Math.sin(p); ox = fdx * sw * 3.2; oy = fdy * sw * 3.2; fb = .62 + .58 * Math.max(0, Math.sin(p * .5 + 1)) ** 2; }
      const spd = s.vx || s.vy ? Math.abs(s.vx) + Math.abs(s.vy) : 0, flare = spd > .3 ? Math.min(1.6, spd * .22) : 0;   // moving stars glitter
      if (s.body) {                                                     // wave body: small additive light points
        if (!bodyOn) { ctx.globalCompositeOperation = 'lighter'; bodyOn = true; }
        const z = s.size * (1 + flare * .25);
        ctx.globalAlpha = Math.min(1, s.a * fb * (1 + flare * 1.4) * (opacity / .72)); ctx.drawImage(sprite(s.col), s.x + ox - z, s.y + oy - z, z * 2, z * 2);
        continue;
      }
      if (bodyOn) { ctx.globalCompositeOperation = 'source-over'; bodyOn = false; }
      const w = Math.sin(t * .001 * s.sp + s.ph), tw = reduce ? .85 : Math.max(.1, .5 + .5 * w) ** 1.5;
      const a = s.a * fb * Math.min(1.8, tw + flare) * (opacity / .72);
      if (s.glint && !reduce) {
        const g = Math.max(0, w) ** 6;
        if (g > .02) { const L = 1.5 + 4.5 * g; ctx.fillStyle = `rgba(255,248,255,${.85 * g})`; ctx.fillRect(s.x + ox - L, s.y + oy - .5, L * 2, 1); ctx.fillRect(s.x + ox - .5, s.y + oy - L, 1, L * 2); }
      }
      ctx.globalAlpha = a > 1 ? 1 : a; ctx.fillStyle = s.cs;            // numeric alpha + cached colour: much cheaper than an rgba() string per star
      if (s.size > 1.1) { ctx.beginPath(); ctx.arc(s.x + ox, s.y + oy, s.size * .53, 0, 6.283); ctx.fill(); } else { const z = s.size * .88; ctx.fillRect(s.x + ox, s.y + oy, z, z); }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  img.onload = () => {
    if (!cv.isConnected) { ac.abort(); return; }
    try { src = YLWave.cache || (YLWave.cache = read()); } catch (e) { cv.remove(); ac.abort(); return; }   // pixels unreadable: keep the approved picture, never a black background
    build();
    document.documentElement.dataset.ylLiveWave = '1';          // only now hide the static ::before picture
    requestAnimationFrame(frame);
  };
};
