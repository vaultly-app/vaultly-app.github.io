// Vaultly tanıtım sayfasının hareketi. Ağ, depolama, sensör kullanmaz; çalışmazsa sayfa durağan hâliyle eksiksiz okunur.
'use strict';
(() => {
  const root = document.documentElement, all = q => [...document.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const layers = all('[data-d]').map(el => ({ el, k: +el.dataset.d, mid: 0 })), sky = all('.sky i');
  const main = document.querySelector('.phone.main'), stage = document.querySelector('[data-stage]');
  let on = false, raf = 0, y = scrollY, mx = 0, my = 0, tx = 0, ty = 0, vh = innerHeight, power = 1, before = 0;

  // Yerler yalnız boyut değişince ölçülür; kaydırırken düzen okunmaz.
  function measure() {
    vh = innerHeight; power = innerWidth < 640 ? 0.5 : innerWidth < 992 ? 0.7 : 1;
    for (const l of layers) l.el.style.translate = '';
    for (const l of layers) { const r = l.el.getBoundingClientRect(); l.mid = r.top + scrollY + r.height / 2; }
    place(); go();
  }
  function place() {
    for (const l of layers) {
      const off = l.mid - y - vh / 2; if (Math.abs(off) > vh * 1.6) continue;
      const hero = stage && stage.contains(l.el), from = hero ? l.mid - vh / 2 : 0;
      // Açılış sahnesi sayfa başındayken tasarlandığı yerde durur, kaydıkça katmanlar ayrışır.
      const dy = (hero ? off - Math.max(from, 0) : off) * l.k * power;
      l.el.style.translate = `${(mx * l.k * 70).toFixed(1)}px ${(dy + my * l.k * 50).toFixed(1)}px`;
    }
    sky.forEach((el, i) => { el.style.transform = `translate3d(${(mx * (i - 1) * 26).toFixed(1)}px,${(-y * (0.05 + i * 0.07) * power).toFixed(1)}px,0)`; });
    if (main) { const a = clamp(y / vh, 0, 1); main.style.rotate = `1 ${(-2.2 - mx * 1.4).toFixed(3)} ${(0.32 + my * 0.3).toFixed(3)} ${(17 - a * 13 + my * 3).toFixed(2)}deg`; }
  }
  function frame(now) {
    raf = 0; if (!on || document.hidden) return;
    const f = 1 - Math.pow(0.86, Math.min(now - before || 16, 80) / 16.7); before = now;
    y += (scrollY - y) * f; mx += (tx - mx) * f * 0.5; my += (ty - my) * f * 0.5;
    if (Math.abs(scrollY - y) < 0.3) y = scrollY;
    place();
    if (y !== scrollY || Math.abs(tx - mx) + Math.abs(ty - my) > 0.003) go(); else before = 0;
  }
  const go = () => { if (on && !raf) raf = requestAnimationFrame(frame); };
  const quiet = { passive: true };
  addEventListener('scroll', go, quiet);
  addEventListener('pointermove', e => { if (!mouse.matches) return; tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); ty = clamp(e.clientY / vh * 2 - 1, -1, 1); go(); }, quiet);
  root.addEventListener('pointerleave', () => { tx = ty = 0; go(); }, quiet);
  document.addEventListener('visibilitychange', go);
  for (const el of all('[data-tilt]')) {
    let r = null;
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); }, quiet);
    el.addEventListener('pointermove', e => { if (!on || !mouse.matches || !r) return; const a = (e.clientX - r.left) / r.width - 0.5, b = (e.clientY - r.top) / r.height - 0.5, n = Math.hypot(a, b); el.style.rotate = n > 0.03 ? `${(-b / n).toFixed(3)} ${(a / n).toFixed(3)} 0 ${(n * 15).toFixed(2)}deg` : ''; }, quiet);
    el.addEventListener('pointerleave', () => { r = null; el.style.rotate = ''; }, quiet);
  }

  const late = all('[data-r]');
  const enter = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); enter.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
  // Döngüler yalnız ekrandayken işler.
  const live = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  all('.stage, .gauge, .sync').forEach(el => live.observe(el));
  function start() {
    on = !calm.matches; root.classList.toggle('moves', on);
    if (on) { late.forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('wait'); enter.observe(el); } }); measure(); return; }
    cancelAnimationFrame(raf); raf = 0; late.forEach(el => el.classList.remove('wait'));
    layers.forEach(l => { l.el.style.translate = ''; }); sky.forEach(el => { el.style.transform = ''; }); if (main) main.style.rotate = '';
  }
  start(); calm.addEventListener('change', start);
  new ResizeObserver(() => on && measure()).observe(document.body); addEventListener('resize', () => on && measure(), quiet);
})();
