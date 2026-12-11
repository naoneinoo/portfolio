import { prefersReducedMotion } from '../lib/utils';

function reduced() { return prefersReducedMotion(); }

function pickLetter(): { char: string; rect: DOMRect; font: string; weight: string; color: string } | null {
  // Prefer the big hero/display heading on current page
  const headings = Array.from(document.querySelectorAll<HTMLElement>('.display, .h2, h1, h2'));
  const heading = headings.find((h) => {
    const r = h.getBoundingClientRect();
    return r.width > 80 && r.height > 30 && r.bottom > 0 && r.top < window.innerHeight;
  }) || headings[0];
  if (!heading) return null;

  // Find a text node with a meaningful letter
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  let node: Text | null = null;
  while (walker.nextNode()) {
    const t = walker.currentNode as Text;
    if (t.textContent && t.textContent.trim().length > 0) { node = t; break; }
  }
  if (!node) return null;
  const text = node.textContent || '';
  // pick a strong letter (first alphabetic)
  let idx = 0;
  for (let i = 0; i < text.length; i++) { if (/[A-Za-zÀ-ÿ]/.test(text[i])) { idx = i; break; } }
  const char = text[idx] || text.trim()[0] || 'D';

  // Measure the letter using a range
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
    <div class="typo-transition__bg"></div>
    <div class="typo-transition__letter-wrap">
      <span class="typo-transition__letter"></span>
    </div>
    <div class="typo-transition__wash"></div>
  `;
  document.body.appendChild(layer);
  return layer;
}

export function initPageTransitions(): void {
  const layer = ensureLayer();
  const bg = layer.querySelector<HTMLElement>('.typo-transition__bg')!;
  const wrap = layer.querySelector<HTMLElement>('.typo-transition__letter-wrap')!;
  const letterEl = layer.querySelector<HTMLElement>('.typo-transition__letter')!;

  // Entrance reveal (new page)
  const runEntrance = () => {
    layer.classList.add('is-entering');
    layer.classList.remove('is-leaving');
    // show bg then fade it to reveal page content underneath
    bg.style.opacity = '1';
    wrap.style.opacity = '0';
    requestAnimationFrame(() => {
      const anim = bg.animate([
        { opacity: 1 },
        { opacity: 1, offset: 0.25 },
        { opacity: 0 }
      ], { duration: reduced() ? 80 : 1200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
      anim.onfinish = () => {
        layer.classList.remove('is-entering');
        bg.style.opacity = '';
        wrap.style.opacity = '';
      };
    });
  };

  // mark content for staged reveal
  document.documentElement.classList.add('page-enter-ready');
  const markEntering = () => {
    document.documentElement.classList.add('is-page-entering');
    window.setTimeout(() => document.documentElement.classList.remove('is-page-entering'), reduced() ? 50 : 1600);
  };
  markEntering();
  runEntrance();
  window.addEventListener('pageshow', () => { layer.classList.remove('is-leaving'); markEntering(); runEntrance(); });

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

    const picked = pickLetter();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Fallback if no letter found
    if (!picked) {
      layer.classList.add('is-leaving');
      bg.style.opacity = '1';
      window.setTimeout(() => { window.location.href = url.href; }, 500);
      return;
    }

    const { char, rect, font, weight, color } = picked;

    // Position the cloned letter exactly over the original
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
    bg.style.opacity = '0';

    layer.classList.add('is-leaving');

    // Calculate scale needed for the letter to cover the whole viewport
    // Make it huge: cover diagonal
    const targetScale = Math.max((vw * 3) / Math.max(rect.width, 1), (vh * 3) / Math.max(rect.height, 1), 18);
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const moveX = (vw / 2 - centerX);
    const moveY = (vh / 2 - centerY);

    // Phase: letter zooms toward camera (scales up from its real position)
    const letterAnim = wrap.animate([
      { transform: 'translate3d(0,0,0) scale(1)', opacity: 1, filter: 'blur(0px)' },
      { transform: `translate3d(${moveX * 0.18}px, ${moveY * 0.18}px, 0) scale(${targetScale * 0.12})`, opacity: 1, filter: 'blur(0px)', offset: 0.28 },
      { transform: `translate3d(${moveX * 0.55}px, ${moveY * 0.55}px, 0) scale(${targetScale * 0.55})`, opacity: 1, filter: 'blur(0.2px)', offset: 0.62 },
      { transform: `translate3d(${moveX}px, ${moveY}px, 0) scale(${targetScale})`, opacity: 1, filter: 'blur(0px)', offset: 0.86 },
      { transform: `translate3d(${moveX}px, ${moveY}px, 0) scale(${targetScale * 1.04})`, opacity: 1, filter: 'blur(0px)' }
    ], { duration: 1400, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', fill: 'forwards' });

    // As letter grows huge, the atmosphere emerges and the letter becomes the portal
    bg.animate([
      { opacity: 0 },
      { opacity: 0, offset: 0.40 },
      { opacity: 0.9, offset: 0.72 },
      { opacity: 1 }
    ], { duration: 1400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });

    // Shift letter toward verdigris atmosphere as it takes over
    letterEl.animate([
      { color: color, textShadow: '0 0 0 rgba(139,174,155,0)' },
      { color: color, textShadow: '0 0 0 rgba(139,174,155,0)', offset: 0.4 },
      { color: '#8BAE9B', textShadow: '0 0 80px rgba(139,174,155,0.25)' }
    ], { duration: 1400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });

    // Fade the giant letter out once it has taken over (revealing destination atmosphere)
    letterAnim.onfinish = () => {
      letterEl.animate([
        { opacity: 1, filter: 'blur(0px)' },
        { opacity: 0, filter: 'blur(2px)' }
      ], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    };

    window.setTimeout(() => { window.location.href = url.href; }, 1320);
  }, { capture: true });
}
