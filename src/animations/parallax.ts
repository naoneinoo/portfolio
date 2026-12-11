import { $$, prefersReducedMotion } from '../lib/utils';

export function initParallax(): void {
  const items = $$<HTMLElement>('[data-parallax]');
  if (items.length === 0) return;
  if (prefersReducedMotion()) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 1;
    items.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0.06') || 0.06;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const center = rect.top + rect.height / 2;
      const offset = Math.max(-28, Math.min(28, (center - vh / 2) * speed));
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
