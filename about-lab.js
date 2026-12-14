/* 12/3 ABOUT v2 motion
   1) 행거 명찰: 끈에 매달린 진자. 마우스로 스치면 흔들리고, 잡아서 끌었다 놓으면 휙 흔들리다 멈춤.
   2) 텍스트 마스킹: "SOHN YUNA" 글자 속에서 작업 이미지가 천천히 흐르고 몇 초마다 바뀜.
   3) 레일 카드: CAPABILITY 카드가 레일에 걸려 있고, 마우스가 지나가거나 스크롤하면 관성으로 흔들림.
   페이지를 떠나면 멈춘다. 동작 줄이기 설정이면 흔들림 없이 가만히. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pendulum(el, { k = 22, c = 2.2, max = 1.1 } = {}) {
    return { el, th: 0, w: 0, k, c, max, hold: null,
      step(dt) {
        if (this.hold) return;
        const a = -this.k * Math.sin(this.th) - this.c * this.w;
        this.w += a * dt; this.th += this.w * dt;
        if (this.th > this.max) { this.th = this.max; this.w *= -.4; } if (this.th < -this.max) { this.th = -this.max; this.w *= -.4; }
      },
      kick(v) { if (!reduce) this.w += v; } };
  }

  function mount(page) {
    page.dataset.ab = 1;
    const ac = new AbortController(), signal = ac.signal;

    /* --- badge --- */
    const swing = page.querySelector('.ab-swing'), badge = page.querySelector('.ab-badge');
    const bp = pendulum(swing, { k: 9, c: .9, max: 1.25 });
    let last = null;
    addEventListener('pointermove', e => {
      const v = last ? (e.clientX - last.x) : 0; last = { x: e.clientX, y: e.clientY };
      if (bp.hold) {
        const r = swing.getBoundingClientRect(), ox = r.left + r.width / 2, oy = swing.parentElement.getBoundingClientRect().top;
        const th = Math.atan2(-(e.clientX - ox), e.clientY - oy);          // angle of the pointer from the pivot
        const nt = Math.max(-1.2, Math.min(1.2, th));
        bp.w = (nt - bp.th) * 60; bp.th = nt; return;
      }
      const b = badge.getBoundingClientRect();
      if (e.clientX > b.left - 10 && e.clientX < b.right + 10 && e.clientY > b.top - 10 && e.clientY < b.bottom + 10) bp.kick(-v * .012);
      cards.forEach(cp => { const r = cp.el.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) cp.kick(-v * .02); });
    }, { signal, passive: true });
    badge.addEventListener('pointerdown', e => { if (reduce) return; bp.hold = true; badge.setPointerCapture(e.pointerId); badge.classList.add('hold'); e.preventDefault(); }, { signal });
    const release = () => { if (!bp.hold) return; bp.hold = null; badge.classList.remove('hold'); };
    badge.addEventListener('pointerup', release, { signal }); badge.addEventListener('pointercancel', release, { signal });
    // little greeting swing when the page opens
    bp.kick(reduce ? 0 : 1.6);

    /* --- hanging capability cards --- */
    const cards = [...page.querySelectorAll('.ab-hang')].map((el, i) => { const p = pendulum(el, { k: 26 + i * 3, c: 2.4, max: .5 }); p.kick(reduce ? 0 : (i % 2 ? -.5 : .5)); return p; });
    let lastY = scrollY;
    addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; cards.forEach((cp, i) => cp.kick(d * (.004 + i * .0008) * (i % 2 ? -1 : 1))); bp.kick(d * .002); }, { signal, passive: true });
    page.querySelectorAll('.ab-card').forEach((c, i) => c.addEventListener('click', () => cards[i].kick(i % 2 ? -2.4 : 2.4), { signal }));

    /* --- text mask: images flowing inside SOHN YUNA --- */
    const mask = page.querySelector('.ab-mask'), layers = [...mask.querySelectorAll('.ab-mask-l')], imgs = mask.dataset.imgs.split('|');
    let mi = 0; layers[0].style.backgroundImage = `url(${imgs[0]})`;
    const swap = () => { if (!page.isConnected) return; mi = (mi + 1) % imgs.length; const on = layers.find(l => l.classList.contains('on')), off = layers.find(l => l !== on);
      off.style.backgroundImage = `url(${imgs[mi]})`; off.classList.add('on'); on.classList.remove('on'); };
    const timer = reduce ? 0 : setInterval(swap, 4200);
    imgs.forEach(src => { const im = new Image(); im.src = src; });   // preload

    /* --- loop --- */
    let prev = performance.now();
    function loop(now) {
      if (!page.isConnected) { ac.abort(); clearInterval(timer); return; }
      const dt = Math.min(.033, (now - prev) / 1000); prev = now;
      bp.step(dt); swing.style.transform = `rotate(${bp.th.toFixed(4)}rad)`;
      badge.style.transform = `rotateY(${(bp.w * -6).toFixed(2)}deg)`;
      cards.forEach(cp => { cp.step(dt); cp.el.style.transform = `rotate(${cp.th.toFixed(4)}rad)`; });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // WORKS, 음악, TOOLS도 about-ed 스타일을 쓰므로 명찰이 있는 ABOUT에서만 실행
  function check() { const page = document.querySelector('#app > .page.about-ed'); if (page && !page.dataset.ab && page.querySelector('.ab-badge')) mount(page); }
  new MutationObserver(check).observe(document.getElementById('app'), { childList: true });
  check();
})();
