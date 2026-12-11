import { $$, prefersReducedMotion } from '../lib/utils';

export function initReveal(): void {
  const items = $$<HTMLElement>('[data-reveal]');
  if (items.length === 0) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement;
        el.classList.add('is-visible');
        // release will-change after transition
        window.setTimeout(() => { el.style.willChange = 'auto'; }, 800);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  items.forEach((el) => io.observe(el));
}
