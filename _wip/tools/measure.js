(() => { try {
  const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)]; };
  const lines = {};
  document.querySelectorAll('.home-hero-copy > *').forEach((el, i) => { const rg = document.createRange(); rg.selectNodeContents(el); let right = 0; for (const c of rg.getClientRects()) right = Math.max(right, c.right); lines[el.className || el.tagName] = [Math.round(right), Math.round(el.getBoundingClientRect().top + scrollY), Math.round(el.getBoundingClientRect().height)]; });
  return { vw: innerWidth, docH: document.documentElement.scrollHeight, heroCopy: r('.home-hero-copy'), lines, sectionHead: r('.home-featured .section-head'), cards: r('.home-cards'), flow: r('.home-stage .flow-rail') };
} catch (e) { return 'ERR ' + e.message; } })()
