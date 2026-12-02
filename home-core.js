/* AI CREATIVE CORE — preview renderer.
   176 facets on a domed 3D gem that slowly sways (rotates) and floats; the neural network lives INSIDE the gem
   (drawn beneath the translucent facets, at its own depth) so it shifts with parallax as the crystal turns. */
window.YLCore = function (canvas, S) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const CW = Math.round(S * 2.9), CH = Math.round(S * 3.05);
  canvas.width = CW * dpr; canvas.height = CH * dpr;
  canvas.style.width = CW + 'px'; canvas.style.height = CH + 'px';
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const CX = CW / 2, CY0 = CH * .44;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const V = [[0,-1.24],[.7,-.9],[1,-.02],[.86,.68],[0,1.4],[-.86,.68],[-1,-.02],[-.7,-.9]];
  const N = 16, RINGS = 6, centre = [0, -.12];
  const onOutline = t => { const e = Math.floor(t / 2) % 8, f = t / 2 - Math.floor(t / 2), a = V[e], b = V[(e + 1) % 8]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const rings = [];
  for (let k = 1; k <= RINGS; k++) { const s = k / RINGS, ring = [];
    for (let i = 0; i < N; i++) { const o = onOutline((i + ((RINGS - k) % 2 ? .5 : 0)) % N);
      let x = centre[0] + (o[0] - centre[0]) * s, y = centre[1] + (o[1] - centre[1]) * s;
      if (k < RINGS) { x += (rnd() - .5) * .07; y += (rnd() - .5) * .07; }
      ring.push([x, y, 1.0 * Math.sqrt(Math.max(0, 1 - s * s)) + .05]); }   // front dome (full depth for a strong 3D read)
    rings.push(ring); }
  const c3 = [centre[0], centre[1], 1.08], tris = [];
  for (let i = 0; i < N; i++) tris.push([c3, rings[0][i], rings[0][(i + 1) % N]]);
  for (let k = 0; k < RINGS - 1; k++) { const A = rings[k], B = rings[k + 1];
    for (let i = 0; i < N; i++) { const i1 = (i + 1) % N;
      if (((RINGS - (k + 1)) % 2) === 0) { tris.push([A[i], B[i], A[i1]]); tris.push([A[i1], B[i], B[i1]]); }
      else { tris.push([A[i], B[i1], A[i1]]); tris.push([A[i], B[i], B[i1]]); } } }
  const facet = tris.map(() => ({ h: rnd(), g: rnd() }));
  const outer = rings[RINGS - 1];
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  // neural network: 3D points inside the gem (depth behind the surface)
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  const nodes = []; while (nodes.length < 80) { const x = gauss() * .25, y = .04 + gauss() * .32, z = (rnd() - .5) * .7;
    if (Math.abs(x) < .66 - Math.max(0, y - .3) * .5 && y > -.75 && y < .95) nodes.push({ p: [x, y, z], ph: rnd() * 6.28, hub: rnd() < .16 }); }
  const edges = []; nodes.forEach((n, i) => { nodes.map((m, j) => [j, Math.hypot(m.p[0] - n.p[0], m.p[1] - n.p[1], m.p[2] - n.p[2])]).filter(d => d[0] !== i && d[1] < .3).sort((a, b) => a[1] - b[1]).slice(0, n.hub ? 4 : 2)
    .forEach(([j]) => { if (!edges.some(e => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i))) edges.push([i, j, rnd()]); }); });
  const mix = (a, b, t) => a + (b - a) * t, k = S / 117;
  let mx = 0, my = 0, lx = -.45, ly = -.55, sway = 0;
  const ac = new AbortController();   // listener + loop stop once this canvas leaves the page
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true, signal: ac.signal });

  function draw(t) {
    if (draw.started && !canvas.isConnected) { ac.abort(); return; }
    draw.started = true;
    const time = reduce ? 0 : t * .001, pulse = .5 + .5 * Math.sin(time * 1.3);
    // motion: slow sway around the vertical axis (+ a little toward the pointer), gentle float
    sway += ((Math.sin(time * .45) * .24 + mx * .1) - sway) * .06;
    const ca = Math.cos(sway), sa = Math.sin(sway), tilt = Math.sin(time * .31) * .06 + my * .04, ct = Math.cos(tilt), st = Math.sin(tilt);
    const R = p => { const x = p[0] * ca + p[2] * sa, z1 = -p[0] * sa + p[2] * ca; const y = p[1] * ct - z1 * st, z = p[1] * st + z1 * ct; return [x, y, z]; };
    const CY = CY0 + Math.sin(time * .8) * 4 * k;
    const P = p => [CX + p[0] * S, CY + p[1] * S];
    lx += ((-.45 + mx * .3) - lx) * .05; ly += ((-.55 + my * .25) - ly) * .05;
    const L = norm([lx, ly, .85]), Hh = norm([L[0], L[1], L[2] + 1]);
    ctx.clearRect(0, 0, CW, CH);
    const halo = ctx.createRadialGradient(CX, CY + 10 * k, 20 * k, CX, CY + 10 * k, Math.min(CW, CH) * .47);
    halo.addColorStop(0, `rgba(190,160,255,${.16 + pulse * .06})`); halo.addColorStop(.6, 'rgba(150,120,220,.05)'); halo.addColorStop(1, 'rgba(150,120,220,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, CW, CH);
    const ol = outer.map(p => P(R(p)));
    const outline = () => { ctx.beginPath(); ol.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); };

    // ---- inside: dark body, inner glow and the neural network (beneath the facets)
    ctx.save(); outline(); ctx.clip();
    ctx.fillStyle = 'rgba(34,24,62,.6)'; ctx.fillRect(0, 0, CW, CH);
    // back side of the crystal seen through the glass: faint facet edges at negative depth → thickness
    ctx.lineWidth = .5; tris.forEach((tri, i) => { if (i % 2) return; const q = tri.map(p => P(R([p[0], p[1], -p[2] * .8])));
      ctx.strokeStyle = 'rgba(200,180,255,.14)'; ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.lineTo(...q[2]); ctx.closePath(); ctx.stroke(); });
    const [gcx, gcy] = P(R([0, .12, 0]));
    const ig = ctx.createRadialGradient(gcx, gcy, 2, gcx, gcy, S * .85);
    ig.addColorStop(0, `rgba(205,140,255,${.42 + pulse * .14})`); ig.addColorStop(.55, 'rgba(140,90,210,.14)'); ig.addColorStop(1, 'rgba(110,70,180,0)');
    ctx.fillStyle = ig; ctx.fillRect(0, 0, CW, CH);
    ctx.globalCompositeOperation = 'lighter';
    const np = nodes.map(n => R(n.p));
    edges.forEach(([i, j, o]) => { const a = P(np[i]), b = P(np[j]);
      const fl = reduce ? .6 : .45 + .35 * Math.sin(time * 1.1 + o * 6.28);
      ctx.strokeStyle = `rgba(255,215,255,${.42 * fl + .18})`; ctx.lineWidth = .7 * Math.max(.8, k); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      if (!reduce && o < .5) { const u = (time * .45 + o * 2.2) % 1, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        const sg = ctx.createRadialGradient(x, y, 0, x, y, 3.2 * Math.max(.8, k)); sg.addColorStop(0, 'rgba(255,235,255,.95)'); sg.addColorStop(1, 'rgba(255,200,255,0)');
        ctx.fillStyle = sg; ctx.fillRect(x - 4, y - 4, 8, 8); } });
    nodes.forEach((nd, i) => { const [x, y] = P(np[i]), kk = reduce ? .8 : .5 + .5 * Math.sin(time * 1.8 + nd.ph), rr = (nd.hub ? 7 : 3.6) * Math.max(.8, k);
      const gg = ctx.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, `rgba(255,225,255,${(nd.hub ? .8 : .55) * kk})`); gg.addColorStop(1, 'rgba(220,150,255,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      ctx.fillStyle = `rgba(255,250,255,${.6 + .4 * kk})`; ctx.beginPath(); ctx.arc(x, y, (nd.hub ? 1.4 : .85) * Math.max(.8, k), 0, 6.283); ctx.fill(); });
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';

    // ---- surface: translucent facets over the network (rotated, re-lit every frame)
    tris.forEach((tri, i) => { const a3 = R(tri[0]), b3 = R(tri[1]), c3_ = R(tri[2]);
      let n = norm(cross(sub(b3, a3), sub(c3_, a3))); if (n[2] < 0) n = n.map(v => -v);
      const f = facet[i], d = Math.max(0, dot(n, L)), sp = Math.pow(Math.max(0, dot(n, Hh)), 28);
      let r = mix(80, 234, d), g = mix(70, 228, d), b = mix(126, 252, d);
      if (f.h < .25) { r += 12; g -= 4; b += 2; } else if (f.h > .82) { r -= 8; g += 4; b += 8; }
      r += sp * 110; g += sp * 110; b += sp * 100;
      const p0 = P(a3), p1 = P(b3), p2 = P(c3_);
      ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.lineTo(...p2); ctx.closePath();
      const fres = Math.pow(1 - Math.abs(n[2]), 1.3);   // glass: clear where we look straight in, denser toward the rim
      ctx.fillStyle = `rgba(${r|0},${g|0},${b|0},${Math.min(.92, .2 + fres * .72 + f.g * .08 + sp * .4)})`; ctx.fill();
      ctx.strokeStyle = `rgba(245,240,255,${.2 + d * .3 + sp * .3})`; ctx.lineWidth = .65; ctx.stroke(); });
    // ---- network seen through the crystal: a crisp, glowing pass above the facets (the deep copy stays beneath)
    ctx.save(); outline(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    const [ncx, ncy] = P(R([0, .1, 0])); const cloud = ctx.createRadialGradient(ncx, ncy, 0, ncx, ncy, S * .5);
    cloud.addColorStop(0, `rgba(220,150,255,${.2 + pulse * .1})`); cloud.addColorStop(1, 'rgba(160,100,230,0)'); ctx.fillStyle = cloud; ctx.fillRect(0, 0, CW, CH);
    edges.forEach(([i, j, o]) => { const a = P(np[i]), b = P(np[j]); const fl = reduce ? .6 : .5 + .4 * Math.sin(time * 1.1 + o * 6.28);
      ctx.strokeStyle = `rgba(255,222,255,${.3 * fl + .1})`; ctx.lineWidth = .55 * Math.max(.8, k); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
      if (!reduce && o < .5) { const u = (time * .45 + o * 2.2) % 1, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        ctx.fillStyle = 'rgba(255,245,255,.95)'; ctx.beginPath(); ctx.arc(x, y, .9 * Math.max(.8, k), 0, 6.283); ctx.fill(); } });
    // neurons fire: a node flashes as a signal arrives along one of its synapses
    const flash = new Float32Array(nodes.length);
    if (!reduce) edges.forEach(([i, j, o]) => { if (o < .5) { const u = (time * .45 + o * 2.2) % 1; if (u > .86) flash[j] = Math.max(flash[j], (u - .86) / .14); } });
    nodes.forEach((nd, i) => { const [x, y] = P(np[i]), kk = Math.min(1, (reduce ? .8 : .5 + .5 * Math.sin(time * 1.8 + nd.ph)) + flash[i]);
      if (flash[i] > .05) { const fr = (4 + 6 * flash[i]) * Math.max(.8, k), fg = ctx.createRadialGradient(x, y, 0, x, y, fr);
        fg.addColorStop(0, `rgba(255,240,255,${.9 * flash[i]})`); fg.addColorStop(1, 'rgba(230,170,255,0)'); ctx.fillStyle = fg; ctx.fillRect(x - fr, y - fr, fr * 2, fr * 2); }
      if (nd.hub) { const rr = 5 * Math.max(.8, k), gg = ctx.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, `rgba(255,230,255,${.7 * kk})`); gg.addColorStop(1, 'rgba(220,150,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
      ctx.fillStyle = `rgba(255,250,255,${.45 + .5 * kk})`; ctx.beginPath(); ctx.arc(x, y, (nd.hub ? 1.3 : .75) * Math.max(.8, k), 0, 6.283); ctx.fill(); });
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    outline(); ctx.save(); ctx.shadowColor = 'rgba(235,215,255,.8)'; ctx.shadowBlur = 8 * k; ctx.strokeStyle = 'rgba(250,246,255,.9)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    if (!reduce) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return { width: CW, height: CH };
};
