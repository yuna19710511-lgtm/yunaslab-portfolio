/* Creative Studio layout preview — injects into the real HOME without touching site files.
   ?mode=A | row | compact  (default: auto by width — A ≥1280, row 981–1279, compact ≤980) */
(() => {
  const WORKS = [
    { title: '안마의자 홍보영상', tag: 'AI PROMO FILM', img: 'images/chair_triptych.webp', href: '#/works/video/chair' },
    { title: 'AI 음악 감상실', tag: 'AI MUSIC ROOM', img: 'images/cover_music.webp', href: '#/music' },
    { title: 'AI 재단노트', tag: 'CUTTING / WORKFLOW', img: null, href: '#/works/apps/cutting' },
    { title: '만세력', tag: 'FOUR PILLARS', img: 'images/thumbnail_04_manse.webp', href: '#/works/manse/app' },
  ];
  const q = new URLSearchParams(location.search);
  const autoMode = () => innerWidth >= 1280 ? 'A' : innerWidth >= 981 ? 'row' : 'compact';
  const card = (w, i) => `<a class="yl-card yl-c${i}" href="${w.href}" aria-label="${w.title} 보기">
      <span class="yl-thumb">${w.img ? `<img src="${w.img}" alt="" loading="eager">`
        : `<span class="yl-ph"><b>AI 재단노트</b><i>745×558 정리본은 노트북에 있음 · 임시 표시</i></span>`}</span>
      <span class="yl-meta"><span class="yl-title">${w.title}</span><span class="yl-tag">${w.tag}</span></span></a>`;
  const coreBox = () => `<div class="yl-core" aria-label="AI CREATIVE CORE"><canvas></canvas><span class="yl-label">AI CREATIVE CORE</span></div>`;

  function textRight(hero) {
    let right = 0;
    hero.querySelectorAll(':scope > *:not(.yl-studio)').forEach(el => { const rg = document.createRange(); rg.selectNodeContents(el); for (const c of rg.getClientRects()) right = Math.max(right, c.right); });
    return right - hero.getBoundingClientRect().left;
  }

  function build() {
    const hero = document.querySelector('.home-hero-copy');
    if (!hero || hero.dataset.yl) return;
    hero.dataset.yl = 1;
    const mode = q.get('mode') || autoMode();
    document.documentElement.dataset.ylMode = mode;
    const hb = hero.getBoundingClientRect();
    const x0 = Math.ceil(textRight(hero)) + 28, W = hb.width - x0, H = hb.height - 6;

    if (mode === 'A') {
      const S = W >= 650 ? 78 : W >= 520 ? 70 : 62, gap = 16;
      const coreCol = 2 * S + 24;
      let cw = Math.min(230, Math.floor((W - coreCol - 2 * gap) / 2));
      let ch = Math.round(cw * .62) + 44;
      if (2 * ch + 18 > H) { ch = Math.floor((H - 18) / 2); cw = Math.floor((ch - 44) / .62); }
      const el = document.createElement('div'); el.className = 'yl-studio yl-A';
      el.style.cssText = `left:${x0}px;width:${W}px;height:${H}px;--cw:${cw}px;--core:${coreCol}px`;
      el.innerHTML = `<div class="yl-col">${card(WORKS[0], 0)}${card(WORKS[2], 2)}</div>${coreBox()}<div class="yl-col">${card(WORKS[1], 1)}${card(WORKS[3], 3)}</div>`;
      hero.appendChild(el); YLCore(el.querySelector('canvas'), S);
      el.dataset.cardWidth = cw;
    } else if (mode === 'row') {
      const S = Math.max(52, Math.min(80, Math.floor((W - 10) / 2.9), Math.floor((H - 30) / 3.05)));
      const el = document.createElement('div'); el.className = 'yl-studio yl-corezone';
      el.style.cssText = `left:${x0}px;width:${W}px;height:${H}px`;
      el.innerHTML = coreBox(); hero.appendChild(el); YLCore(el.querySelector('canvas'), S);
      const strip = document.createElement('div'); strip.className = 'yl-strip';
      strip.innerHTML = WORKS.map(card).join('');
      hero.after(strip);
    } else {
      const S = innerWidth <= 400 ? 36 : innerWidth <= 720 ? 42 : 54;
      const el = document.createElement('div'); el.className = 'yl-compact';
      el.style.setProperty('--core', (2 * S + 18) + 'px');
      el.innerHTML = `${card(WORKS[0], 0)}${coreBox()}${card(WORKS[1], 1)}${card(WORKS[2], 2)}${card(WORKS[3], 3)}`;
      hero.after(el); YLCore(el.querySelector('canvas'), S);
    }
    // gentle float + parallax (cards only; positions only change with pointer or the slow float)
    const cards = [...document.querySelectorAll('.yl-card')];
    let px = 0, py = 0;
    addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && !q.has('still')) (function tick(t) {
      cards.forEach((c, i) => { const f = Math.sin(t * .0006 + i * 1.7) * 3; c.style.setProperty('--fy', (f + py * (6 + i)) + 'px'); c.style.setProperty('--fx', (px * (6 + i)) + 'px'); });
      requestAnimationFrame(tick);
    })(0);
  }
  new MutationObserver(build).observe(document.getElementById('app'), { childList: true });
  addEventListener('load', build);
})();
