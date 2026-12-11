import { prefersReducedMotion } from '../../lib/utils';

export function initCustomCursor(): void {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if ('ontouchstart' in window) return;

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.append(dot, ring);
  document.body.classList.add('cursor-ready');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let raf = 0;

  const render = () => {
    // Smooth follow for ring
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    raf = requestAnimationFrame(render);
  };

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.body.classList.remove('cursor-hidden');
  }, { passive: true });

  window.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
  window.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));

  const hoverSelector = 'a, button, input, textarea, [role="button"], .project-row';
  document.addEventListener('mouseover', (e) => {
    const t = e.target as HTMLElement;
    if (t && t.closest(hoverSelector)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', (e) => {
    const t = e.target as HTMLElement;
    if (t && t.closest(hoverSelector)) document.body.classList.remove('cursor-hover');
  });

  raf = requestAnimationFrame(render);

  // Cleanup if needed (page hide)
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
}
