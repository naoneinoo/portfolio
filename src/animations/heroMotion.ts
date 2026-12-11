import { prefersReducedMotion } from '../lib/utils';

export function initHeroMotion(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  if (prefersReducedMotion()) {
    hero.classList.add('hero-ready');
    return;
  }

  // Prepare for cinematic entrance, then trigger.
  hero.classList.add('hero-animate');
  // Two rAFs to ensure initial state is painted before transition.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      hero.classList.add('hero-ready');
    });
  });
}
