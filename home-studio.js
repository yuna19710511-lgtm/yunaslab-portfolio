/* HOME v2 preview: wide hero copy + AI core with 5 works floating in place around it, approved wave as live stars.
   Cards do not travel: each keeps its spot and only bobs gently. Hover = card background tint changes.
   Every card position is checked so it never overlaps the core (including its float range). */
(() => {
  const WORKS = [
    { title: 'AI 영상 제작', tag: 'AI VIDEO', img: 'images/cover_video.webp', href: '#/works/video' },
    { title: '앱·프로그램 제작', tag: 'WORKFLOW / APP', img: 'images/cover_apps.webp', href: '#/works/apps' },
    { title: '만세력', tag: 'FOUR PILLARS', img: 'images/thumbnail_04_manse.webp', href: '#/works/manse/app' },
    { title: 'AI 음악 감상실', tag: 'AI MUSIC ROOM', img: 'images/cover_music.webp', href: '#/music' },
    { title: '홈페이지 제작', tag: 'WEBSITE', img: 'images/cover_web.webp', href: '#/works/web/sdhaus' },
  ];
  // fixed spots around the core, deliberately a little irregular. x = share of the usable half-width, y = card heights from the gem centre
  // order: AI 영상, 앱·프로그램, 만세력, AI 음악, 홈페이지
  const SPOTS_WIDE = [[-.6, -.9], [.66, -.6], [-.7, .82], [.93, .62], [.06, 1.58]];    // AI 영상 moved right (12/2), 만세력 a bit left
  const SPOTS_NARROW = [[-.97, -.82], [.97, -.66], [-.96, .86], [.96, .72], [0, 1.95]];
  const SPOTS_PHONE = [[-.8, -1.16], [.8, -1.1], [-.8, 1.28], [.8, 1.34], [0, 2.42]];      // phones: 2 above the core, 2 below, 1 at the bottom — lines fan out cleanly
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = false;

  function build() {
    const page = document.querySelector('#app > .page.home-page'), hero = page && page.querySelector('.home-hero-copy');
    if (!hero || page.dataset.yl) return;
    page.dataset.yl = 1;
    document.documentElement.dataset.ylV2 = '1';
    hero.querySelectorAll('h1 br').forEach(br => br.before(document.createTextNode(' ')));
    if (window.YLWave) YLWave(page);

    const stage = document.createElement('section');
    stage.className = 'yl-orbit'; stage.setAttribute('aria-label', 'AI 창작 작업실');
    stage.innerHTML = `<div class="yl-core"><canvas></canvas><span class="yl-label">AI CREATIVE CORE</span></div>` +
      WORKS.map((w, i) => `<a class="yl-ocard" href="${w.href}" aria-label="${w.title} 보기">
        <span class="yl-thumb"><img src="${w.img}" alt="" loading="eager"></span>
        <span class="yl-meta"><span class="yl-title">${w.title}</span><span class="yl-tag">${w.tag}</span></span></a>`).join('');
    hero.after(stage);
    const coreEl = stage.querySelector('.yl-core'), cards = [...stage.querySelectorAll('.yl-ocard')];
    // hover: the background behind the card softly brightens (round light, no edges)
    const halo = document.createElement('div'); halo.className = 'yl-halo'; halo.setAttribute('aria-hidden', 'true'); stage.prepend(halo);
    let hoverIdx = -1;
    cards.forEach((c, i) => {
      const on = () => { hoverIdx = i; halo.classList.add('on'); }, off = () => halo.classList.remove('on');
      c.addEventListener('pointerenter', on); c.addEventListener('focus', on);
      c.addEventListener('pointerleave', off); c.addEventListener('blur', off);
    });
    const links = document.createElement('canvas'); links.className = 'yl-links'; links.setAttribute('aria-hidden', 'true'); stage.prepend(links);
    const lctx = links.getContext('2d');
    // a line from the gem's edge to the nearest edge of a card, gently curved, with a light pulse travelling outward
    function drawLinks(pos, time) {
      const g = layout.geo, dpr = Math.min(devicePixelRatio || 1, 2), Wd = stage.clientWidth, Hs = stage.clientHeight;
      if (links.width !== Math.round(Wd * dpr) || links.height !== Math.round(Hs * dpr)) { links.width = Wd * dpr; links.height = Hs * dpr; links.style.width = Wd + 'px'; links.style.height = Hs + 'px'; }
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.clearRect(0, 0, Wd, Hs);
      const S = layout.S;
      pos.forEach((p, i) => {
        if (!p) return;                                                   // card not shown on this screen
        const [x, y] = p, dx = x - g.cx, dy = y - g.cy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
        const sx = g.cx + ux * S * 1.05, sy = g.cy + uy * (uy > .7 ? S * 1.4 + 30 : S * 1.15);   // downward links start below the label                    // start at the gem's edge
        const tx = Math.abs(ux) > 1e-6 ? (g.cw / 2) / Math.abs(ux) : 1e9, ty = Math.abs(uy) > 1e-6 ? (g.ch / 2) / Math.abs(uy) : 1e9;
        const back = Math.min(tx, ty), ex = x - ux * back, ey = y - uy * back;          // end at the card's edge
        const mx = (sx + ex) / 2 - uy * len * .12 * (i % 2 ? 1 : -1), my = (sy + ey) / 2 + ux * len * .12 * (i % 2 ? 1 : -1);
        const gr = lctx.createLinearGradient(sx, sy, ex, ey);
        gr.addColorStop(0, 'rgba(225,200,255,.75)'); gr.addColorStop(1, 'rgba(225,200,255,.12)');
        lctx.strokeStyle = gr; lctx.lineWidth = 1; lctx.beginPath(); lctx.moveTo(sx, sy); lctx.quadraticCurveTo(mx, my, ex, ey); lctx.stroke();
        if (!reduce) { const u = (time * .22 + i * .23) % 1, q1 = 1 - u;                // pulse along the curve
          const px = q1 * q1 * sx + 2 * q1 * u * mx + u * u * ex, py = q1 * q1 * sy + 2 * q1 * u * my + u * u * ey;
          const pg = lctx.createRadialGradient(px, py, 0, px, py, 7); pg.addColorStop(0, `rgba(255,235,255,${.9 * (1 - u * .6)})`); pg.addColorStop(1, 'rgba(230,190,255,0)');
          lctx.fillStyle = pg; lctx.fillRect(px - 7, py - 7, 14, 14); }
      });
    }
    let spots = [];

    const labelW = el => { const r = document.createRange(); r.selectNodeContents(el); return Math.ceil(r.getBoundingClientRect().width) || 96; };   // text width, not the block
    function layout() {
      const Wd = stage.clientWidth, mobile = Wd < 560;
      const S = mobile ? Math.round(Math.min(38, Wd * .095)) : Wd < 900 ? 60 : 72;   // phones: core grows with the screen
      if (layout.S !== S) { const old = coreEl.querySelector('canvas'), cv = document.createElement('canvas'); old.replaceWith(cv); layout.S = S; layout.box = YLCore(cv, S); }
      const box = layout.box;
      // 12/2: phone cards as big as fits beside the gem (pinwheel), PC cards +20%
      const pad = mobile ? Math.max(0, Math.round(stage.getBoundingClientRect().left) - 10) : 0;   // phones: cards may use the page's side margin
      const cw = mobile ? Math.min(160, Math.floor(Wd / 2 + pad - Math.max(S + 8, labelW(coreEl.querySelector('.yl-label')) / 2 + 6) - 6)) : Wd < 900 ? 187 : 206;
      cards.forEach(c => c.style.width = cw + 'px');
      const ch = cards[0].offsetHeight || cw * .85;
      const bob = 6, sc = 1.04, label = mobile ? 26 : 22;
      // gem box around its centre (float ±4px included) and card half-size incl. bob/hover
      const gL = S + 4, gT = S * 1.24 + 8, gB = S * 1.4 + label + 8, hw = cw * sc / 2 + 10, hh = ch * sc / 2 + bob + 10;
      const half = Wd / 2 - hw, unit = ch + 8;
      spots = (mobile ? SPOTS_PHONE : Wd < 700 ? SPOTS_NARROW : SPOTS_WIDE).map(([fx, fy]) => ({ x: fx * half, y: fy * unit }));
      if (mobile) {   // phones (compact): 2 cards stacked on each side of the core, 홈페이지 제작 underneath — short page, short lines
        // 12/2: 앱·음악 a little higher, 홈페이지 up and to the right (not in a straight line under the core)
        // 12/2: phones show 4 works (만세력 hidden) as a 2×2 around the core; 홈페이지 takes the left-bottom place
        spots = [{ x: -half, y: -hh - 6 }, { x: half, y: -hh - 16 }, null, { x: half, y: hh - 4 }, { x: -half, y: hh + 6 }];
        // 12/2 (user's sketch): pinwheel — AI 영상 top-left, 앱 right of the gem (a little high),
        // 홈페이지 left of the gem (a little low), 음악 bottom-right. Cards stagger and fill the screen, no empty middle.
        const px = Wd / 2 + pad - cw / 2, u = ch * sc + 2 * bob + 10, k = u * .34;
        spots = [{ x: -px, y: k - u - 8 }, { x: px, y: -k }, null, { x: px, y: u - k + 8 }, { x: -px, y: k }];
        spots.fixed = true;
      }
      cards.forEach((c, i) => { c.hidden = !spots[i]; });
      // safety: nudge any spot that would touch the gem or another card straight down until it is clear
      const hitsGem = s => Math.abs(s.x) < gL + hw && s.y < gB + hh && s.y > -(gT + hh);
      const hitsCard = (s, i) => spots.some((o, j) => o && j < i && Math.abs(o.x - s.x) < 2 * hw && Math.abs(o.y - s.y) < 2 * hh);
      if (!spots.fixed) spots.forEach((s, i) => { if (!s) return; let n = 0; while ((hitsGem(s) || hitsCard(s, i)) && n++ < 400) s.y += 2; });
      const shown = spots.filter(Boolean);
      const top = Math.min(-gT - 30, ...shown.map(s => s.y - hh)), bottom = Math.max(gB, ...shown.map(s => s.y + hh));
      const Hs = Math.ceil(bottom - top + 12), gemY = -top + 6;
      stage.style.height = Hs + 'px';
      const shift = Wd >= 900 ? Math.round(Wd * .07) : 0;    // PC: whole group (core + 5 works) sits left of centre — between the headline and Page Flow (12/2: a little more)
      layout.geo = { cx: Wd / 2 - shift, cy: gemY, cw, ch };
      coreEl.style.left = (Wd / 2 - shift - box.width / 2) + 'px';
      coreEl.style.top = (gemY - box.height * .44) + 'px';
    }
    const par = { x: 0, y: 0, tx: 0, ty: 0 }, ac = new AbortController();   // listeners + loop stop when HOME is left
    addEventListener('pointermove', e => { par.tx = e.clientX / innerWidth - .5; par.ty = e.clientY / innerHeight - .5; }, { passive: true, signal: ac.signal });
    function tick(t) {
      if (!stage.isConnected) { ac.abort(); return; }
      par.x += (par.tx - par.x) * .06; par.y += (par.ty - par.y) * .06;
      const g = layout.geo, time = still || reduce ? 0 : t * .001, pos = [];
      cards.forEach((c, i) => {
        const depth = .6 + (i * 7 % 5) / 10;                           // each card at its own depth → parallax
        const s = spots[i]; if (!s) { pos.push(null); return; }
        const fy = Math.sin(time * (.55 + i * .07) + i * 1.9) * 6 + par.y * 9 * depth, fx = Math.sin(time * (.37 + i * .05) + i) * 2.5 + par.x * 12 * depth;
        c.style.transform = `translate(${g.cx + s.x - g.cw / 2 + fx}px, ${g.cy + s.y - g.ch / 2 + fy}px)`;
        pos.push([g.cx + s.x + fx, g.cy + s.y + fy]);
      });
      drawLinks(pos, still ? .35 : t * .001);
      if (hoverIdx >= 0 && pos[hoverIdx]) halo.style.transform = `translate(${pos[hoverIdx][0]}px, ${pos[hoverIdx][1]}px)`;
      if (!reduce && !still) requestAnimationFrame(tick);
    }
    layout(); addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(() => { if (stage.isConnected) { layout(); tick(performance.now()); } }, 150); }, { signal: ac.signal });
    requestAnimationFrame(tick);
  }
  new MutationObserver(build).observe(document.getElementById('app'), { childList: true });
  addEventListener('load', build);
})();
