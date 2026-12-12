import { prefersReducedMotion } from '../lib/utils';

function reduced() { return prefersReducedMotion(); }

const PAGE_COLORS: Record<string, { solid: string; glow: string; bg: string }> = {
  home:      { solid: '#781F2B', glow: '#E7B83F', bg: '#252323' },
  about:     { solid: '#35302E', glow: '#E7B83F', bg: '#252323' },
  projects:  { solid: '#781F2B', glow: '#E53935', bg: '#252323' },
  skills:    { solid: '#511923', glow: '#E7B83F', bg: '#252323' },
  journey:   { solid: '#35302E', glow: '#C99B42', bg: '#252323' },
  workbench: { solid: '#252323', glow: '#E7B83F', bg: '#1E1C1C' },
  contact:   { solid: '#781F2B', glow: '#E7B83F', bg: '#252323' },
};

function getPageFromHref(href: string): string {
  const p = new URL(href, window.location.href).pathname;
  if (p.endsWith('/about.html') || p.endsWith('/about')) return 'about';
  if (p.endsWith('/projects.html') || p.endsWith('/projects')) return 'projects';
  if (p.endsWith('/skills.html') || p.endsWith('/skills')) return 'skills';
  if (p.endsWith('/journey.html') || p.endsWith('/journey')) return 'journey';
  if (p.endsWith('/workbench.html') || p.endsWith('/workbench')) return 'workbench';
  if (p.endsWith('/contact.html') || p.endsWith('/contact')) return 'contact';
  return 'home';
}

function pickLetter(): { char: string; rect: DOMRect; font: string; weight: string; color: string } | null {
  const headings = Array.from(document.querySelectorAll<HTMLElement>('.display, .h2, h1, h2'));
  const heading = headings.find((h) => {
    const r = h.getBoundingClientRect();
    return r.width > 80 && r.height > 30 && r.bottom > 0 && r.top < window.innerHeight;
  }) || headings[0];
  if (!heading) return null;

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  let node: Text | null = null;
  while (walker.nextNode()) {
    const t = walker.currentNode as Text;
    if (t.textContent && t.textContent.trim().length > 0) { node = t; break; }
  }
  if (!node) return null;
  const text = node.textContent || '';
  let idx = 0;
  for (let i = 0; i < text.length; i++) { if (/[A-Za-zÀ-ÿ0-9]/.test(text[i])) { idx = i; break; } }
  const char = text[idx] || text.trim()[0] || 'D';
  const range = document.createRange();
  range.setStart(node, idx);
  range.setEnd(node, Math.min(idx + 1, text.length));
  let rect = range.getBoundingClientRect();
  if (rect.width < 5 || rect.height < 10) rect = heading.getBoundingClientRect();
  const cs = getComputedStyle(heading);
  return { char, rect, font: cs.fontFamily, weight: cs.fontWeight, color: cs.color };
}

function ensureLayer(): HTMLElement {
  let layer = document.querySelector<HTMLElement>('.typo-transition');
  if (layer) return layer;
  layer = document.createElement('div');
  layer.className = 'typo-transition';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <div class="typo-transition__solid"></div>
    <div class="typo-transition__morph"></div>
    <div class="typo-transition__letter-wrap">
      <span class="typo-transition__letter"></span>
    </div>
  `;
  document.body.appendChild(layer);
  return layer;
}

function pageTheme(): { solid: string; glow: string; bg: string } {
  const page = document.body.dataset.page || 'home';
  return PAGE_COLORS[page] || PAGE_COLORS.home;
}

// Prevent flicker on incoming transition: cover immediately if pt-color is set.
(() => {
  const color = sessionStorage.getItem('pt-color');
  if (!color) return;
  const style = document.createElement('style');
  style.id = 'pt-prime';
  style.textContent = `body{background:${color} !important;} .page-shell{opacity:0 !important;}`;
  document.head.appendChild(style);
})();

export function initPageTransitions(): void {
  const layer = ensureLayer();
  const solid = layer.querySelector<HTMLElement>('.typo-transition__solid')!;
  const morph = layer.querySelector<HTMLElement>('.typo-transition__morph')!;
  const wrap = layer.querySelector<HTMLElement>('.typo-transition__letter-wrap')!;
  const letterEl = layer.querySelector<HTMLElement>('.typo-transition__letter')!;

  const runEntrance = () => {
    const incoming = sessionStorage.getItem('pt-color');
    if (!incoming) {
      // No incoming transition: just make sure overlay is hidden.
      layer.classList.remove('is-entering', 'is-leaving');
      solid.style.opacity = '0';
      morph.style.opacity = '0';
      wrap.style.opacity = '0';
      return;
    }
    const theme = pageTheme();
    const color = incoming || theme.solid;
    sessionStorage.removeItem('pt-color');

    layer.classList.add('is-entering');
    layer.classList.remove('is-leaving');
    document.documentElement.classList.add('is-page-entering');

    // Start fully covered by solid color (no flicker)
    solid.style.background = color;
    solid.style.opacity = '1';
    morph.style.opacity = '0';
    wrap.style.opacity = '0';

    // Particle dissolve layer (subtle) for "pudar partikel"
    const pCanvas = document.createElement('canvas');
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
    pCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    layer.appendChild(pCanvas);
    const pCtx = pCanvas.getContext('2d');
    const dots = pCtx ? Array.from({ length: 90 }, () => ({
      x: Math.random() * pCanvas.width,
      y: Math.random() * pCanvas.height,
      r: 1.5 + Math.random() * 3.5,
      a: 0.25 + Math.random() * 0.55,
      vy: -(0.15 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.35,
    })) : [];

    const holdMs = reduced() ? 0 : 2600;   // pause while one color fills screen
    const fadeMs = reduced() ? 80 : 1800;  // then fade out (particles)
    const start = performance.now() + holdMs;
    const ease = (p: number) => 1 - Math.pow(1 - p, 3);

    const drawParticles = (alpha: number) => {
      if (!pCtx) return;
      pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        pCtx.globalAlpha = Math.max(0, alpha * d.a);
        pCtx.fillStyle = '#F2EBDD';
        pCtx.beginPath();
        pCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        pCtx.fill();
      }
      pCtx.globalAlpha = 1;
    };

    const step = (now: number) => {
      if (now < start) {
        // hold: full solid color, no movement/reveal
        solid.style.opacity = '1';
        morph.style.opacity = '0';
        requestAnimationFrame(step);
        return;
      }
      const p = Math.min(1, (now - start) / fadeMs);
      const e = ease(p);
      // fade the solid color out to reveal the destination page
      solid.style.opacity = String(1 - e);
      morph.style.opacity = '0';
      drawParticles(1 - e);
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        layer.classList.remove('is-entering');
        solid.style.opacity = '0';
        morph.style.opacity = '0';
        pCanvas.remove();
      }
    };
    requestAnimationFrame(step);

    // allow content reveals only after hold + most of fade (no collision)
    const revealAfter = reduced() ? 50 : 9000; // keep delays active long enough for staggered reveals
    window.setTimeout(() => document.documentElement.classList.remove('is-page-entering'), revealAfter);
  };

  document.documentElement.classList.add('page-enter-ready');
  runEntrance();
  document.getElementById('pt-prime')?.remove();
  window.addEventListener('pageshow', () => { layer.classList.remove('is-leaving'); runEntrance(); document.getElementById('pt-prime')?.remove(); });

  document.addEventListener('click', (e) => {
    if (reduced()) return;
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
    if (samePath) return;
    if (layer.classList.contains('is-leaving')) return;

    e.preventDefault();

    const destPage = getPageFromHref(url.href);
    const dest = PAGE_COLORS[destPage] || PAGE_COLORS.home;
    const picked = pickLetter();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!picked) {
      sessionStorage.setItem('pt-color', dest.solid);
      layer.classList.add('is-leaving');
      solid.style.background = dest.solid;
      solid.animate([{opacity:0},{opacity:1}], {duration:500, fill:'forwards', easing:'ease-in-out'});
      window.setTimeout(() => { window.location.href = url.href; }, 500);
      return;
    }

    const { char, rect, font, weight, color } = picked;
    letterEl.textContent = char;
    letterEl.style.fontFamily = font;
    letterEl.style.fontWeight = weight;
    letterEl.style.color = color;
    letterEl.style.lineHeight = '0.82';
    letterEl.style.fontSize = Math.max(rect.height, 40) + 'px';

    wrap.style.left = rect.left + 'px';
    wrap.style.top = rect.top + 'px';
    wrap.style.width = rect.width + 'px';
    wrap.style.height = rect.height + 'px';
    wrap.style.opacity = '1';
    wrap.style.transform = 'translate3d(0,0,0) scale(1)';
    solid.style.background = dest.solid;
    solid.style.opacity = '0';
    morph.style.opacity = '0';

    layer.classList.add('is-leaving');

    // Scale letter so it fully covers viewport (100%+)
    const targetScale = Math.max((vw * 4.5) / Math.max(rect.width, 1), (vh * 4.5) / Math.max(rect.height, 1), 28);
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const moveX = (vw / 2 - centerX);
    const moveY = (vh / 2 - centerY);

    // 1) Letter zooms from real position until it fills the screen (content stays visible behind)
    wrap.animate([
      { transform: 'translate3d(0,0,0) scale(1)', opacity: 1, filter: 'blur(0px)' },
      { transform: `translate3d(${moveX * 0.12}px, ${moveY * 0.12}px, 0) scale(${targetScale * 0.12})`, opacity: 1, filter: 'blur(0px)', offset: 0.18 },
      { transform: `translate3d(${moveX * 0.55}px, ${moveY * 0.55}px, 0) scale(${targetScale * 0.55})`, opacity: 1, filter: 'blur(0px)', offset: 0.52 },
      { transform: `translate3d(${moveX}px, ${moveY}px, 0) scale(${targetScale})`, opacity: 1, filter: 'blur(0px)', offset: 0.78 },
      { transform: `translate3d(${moveX}px, ${moveY}px, 0) scale(${targetScale * 1.02})`, opacity: 1, filter: 'blur(0px)' }
    ], { duration: 2600, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'forwards' });

    // Letter color shifts toward destination solid color as it fills the screen
    letterEl.animate([
      { color: color, opacity: 1 },
      { color: color, opacity: 1, offset: 0.35 },
      { color: dest.glow, opacity: 1, offset: 0.72 },
      { color: dest.solid, opacity: 1 }
    ], { duration: 2600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

    // 2) Solid takes over only after zoom has fully filled the screen, then holds
    solid.animate([
      { opacity: 0 },
      { opacity: 0, offset: 0.82 },
      { opacity: 1, offset: 0.92 },
      { opacity: 1 }
    ], { duration: 3600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });

    // Hide letter once solid has fully covered
    wrap.animate([
      { opacity: 1 },
      { opacity: 1, offset: 0.92 },
      { opacity: 0 }
    ], { duration: 3600, easing: 'ease', fill: 'forwards' });

    // Store destination color for the incoming page to morph from
    sessionStorage.setItem('pt-color', dest.solid);

    // Navigate after full solid hold
    window.setTimeout(() => { window.location.href = url.href; }, 3900);
  }, { capture: true });
}
