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
      const speed = parseFloat(el.dataset.parallax || '0.08') || 0.08;
      const rect = el.getBoundingClientRect();
      // Skip if far out of view
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const center = rect.top + rect.height / 2;
      const offset = (center - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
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
