export function initBackToTop(): void {
  const btn = document.getElementById('backToTop') as HTMLElement | null;
  if (!btn) return;
  if ((btn as any).__bound) { btn.classList.toggle('is-visible', window.scrollY > 700); return; }
  (btn as any).__bound = true;
  const toggle = () => {
    btn.classList.toggle('is-visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  btn.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}
