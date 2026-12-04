new Promise(res => {
  // sample 4s: card↔gem and card↔card intersections, smallest gaps
  const gemBox = () => { const c = document.querySelector('.yl-orbit .yl-core canvas').getBoundingClientRect(), S = c.width / 2.9;
    const cx = c.left + c.width / 2, cy = c.top + c.height * .44; return { l: cx - S, r: cx + S, t: cy - 1.24 * S, b: cy + 1.4 * S + 22 }; };
  const gap = (a, b) => Math.max(a.l - b.right, b.left - a.r, a.t - b.bottom, b.top - a.b);
  let frames = 0, gemHits = 0, cardHits = 0, minGem = 1e9, minCard = 1e9; const t0 = performance.now();
  (function f() {
    const g = gemBox(); frames++;
    const rs = [...document.querySelectorAll('.yl-ocard')].filter(e => !e.hidden).map(e => e.getBoundingClientRect());
    rs.forEach((r, i) => { const d = gap(g, r); minGem = Math.min(minGem, d); if (d < 0) gemHits++;
      rs.forEach((o, j) => { if (j <= i) return; const dd = Math.max(o.left - r.right, r.left - o.right, o.top - r.bottom, r.top - o.bottom); minCard = Math.min(minCard, dd); if (dd < 0) cardHits++; }); });
    if (performance.now() - t0 < 4000) requestAnimationFrame(f);
    else res({ frames, gemHits, cardHits, minGemGap: Math.round(minGem), minCardGap: Math.round(minCard), stageH: document.querySelector('.yl-orbit').offsetHeight,
      stars: document.querySelector('.yl-wave') ? 'ok' : 'none' });
  })();
})
