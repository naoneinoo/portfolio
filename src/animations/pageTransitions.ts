import { prefersReducedMotion } from '../lib/utils';

export function initPageTransitions(): void {
  if (prefersReducedMotion()) return;

  // Create overlay
  let overlay = document.querySelector<HTMLElement>('.page-transition-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'page-transition-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  // Fade in on load
  overlay.classList.add('is-entering');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay && overlay.classList.remove('is-entering');
    });
  });
  window.addEventListener('pageshow', () => { overlay && overlay.classList.remove('is-leaving'); });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
    // same page hash-only
    if (url.pathname === window.location.pathname && url.hash) return;
    e.preventDefault();
    overlay!.classList.add('is-leaving');
    window.setTimeout(() => { window.location.href = url.href; }, 220);
  });
}
