import { prefersReducedMotion } from '../lib/utils';

type Rect = { left: number; top: number; width: number; height: number };

function getOriginRect(target: HTMLElement): Rect {
  // prefer image/visual focal element, else the link itself
  const focal = target.closest('[data-transition-origin]') as HTMLElement | null
    || target.closest('.project-row, .home-project, .home-link-row, .nav-link, .btn') as HTMLElement | null
    || target;
  const r = focal.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function makeLayer(): HTMLElement {
  let layer = document.querySelector<HTMLElement>('.cinematic-transition');
  if (layer) return layer;
  layer = document.createElement('div');
  layer.className = 'cinematic-transition';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <div class="cinematic-transition__backdrop"></div>
    <div class="cinematic-transition__origin"></div>
    <div class="cinematic-transition__veil"></div>
    <div class="cinematic-transition__sweep"></div>
  `;
  document.body.appendChild(layer);
  return layer;
}

function reduced() { return prefersReducedMotion(); }

export function initPageTransitions(): void {
  const layer = makeLayer();
  const originEl = layer.querySelector<HTMLElement>('.cinematic-transition__origin')!;
  const backdrop = layer.querySelector<HTMLElement>('.cinematic-transition__backdrop')!;
  const veil = layer.querySelector<HTMLElement>('.cinematic-transition__veil')!;

  // Entrance reveal on page load
  const enter = () => {
    layer.classList.add('is-entering');
    layer.classList.remove('is-leaving');
    // reveal sequence
    requestAnimationFrame(() => {
      layer.classList.add('is-entered');
      window.setTimeout(() => {
        layer.classList.remove('is-entering', 'is-entered');
        originEl.style.cssText = '';
        backdrop.style.cssText = '';
        veil.style.cssText = '';
      }, reduced() ? 50 : 900);
    });
  };

  // If coming from a transition, show entrance
  enter();
  window.addEventListener('pageshow', () => {
    layer.classList.remove('is-leaving');
    layer.classList.add('is-entering');
    requestAnimationFrame(() => {
      layer.classList.add('is-entered');
      setTimeout(() => layer.classList.remove('is-entering','is-entered'), reduced() ? 50 : 700);
    });
  });

  // Mark page content for staged reveal
  document.documentElement.classList.add('page-enter-ready');

  document.addEventListener('click', (e) => {
    if (reduced()) return; // simple navigation for reduced motion
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!a) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
    const samePath = url.pathname.replace(/\/$/, '') === window.location.pathname.replace(/\/$/, '');
    if (samePath && url.hash) return;
    if (samePath && !url.hash) return;
    if (layer.classList.contains('is-leaving')) return;

    e.preventDefault();
    const rect = getOriginRect(a);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Set origin block to clicked element position
    originEl.style.left = rect.left + 'px';
    originEl.style.top = rect.top + 'px';
    originEl.style.width = Math.max(rect.width, 80) + 'px';
    originEl.style.height = Math.max(rect.height, 40) + 'px';
    originEl.style.opacity = '0.9';
    layer.classList.add('is-leaving');

    // animate origin expanding to fullscreen
    const targetX = -rect.left;
    const targetY = -rect.top;
    const scaleX = vw / Math.max(rect.width, 80);
    const scaleY = vh / Math.max(rect.height, 40);
    const scale = Math.max(scaleX, scaleY) * 1.05;

    originEl.animate([
      { transform: 'translate3d(0,0,0) scale(1)', borderRadius: '2px', opacity: 0.85, filter: 'blur(0px)' },
      { transform: `translate3d(${targetX * 0.35}px, ${targetY * 0.35}px, 0) scale(${scale * 0.45})`, borderRadius: '2px', opacity: 0.95, filter: 'blur(0px)', offset: 0.45 },
      { transform: `translate3d(${targetX}px, ${targetY}px, 0) scale(${scale})`, borderRadius: '0px', opacity: 1, filter: 'blur(0px)' }
    ], { duration: 760, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', fill: 'forwards' });

    backdrop.animate([
      { opacity: 0 },
      { opacity: 0.25, offset: 0.35 },
      { opacity: 1 }
    ], { duration: 760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

    veil.animate([
      { opacity: 0, transform: 'scaleX(0)' },
      { opacity: 0.0, transform: 'scaleX(0)', offset: 0.35 },
      { opacity: 0.55, transform: 'scaleX(1)', offset: 0.7 },
      { opacity: 0.0, transform: 'scaleX(1)' }
    ], { duration: 820, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

    // Navigate after takeover
    window.setTimeout(() => { window.location.href = url.href; }, 700);
  }, { capture: true });
}
