import { prefersReducedMotion } from '../lib/utils';

function reduced() { return prefersReducedMotion(); }

const SESSION_KEY = 'pt-liquid';
const COVER_COLOR = '#2A1A1D'; // dark wine-black (burgundy + soft black)
const BLOB_POINTS = 10;

/* ---------- organic blob path ---------- */
type Pt = { x: number; y: number };

function blobPoints(
  cx: number,
  cy: number,
  baseR: number,
  wobble: number,
  phase: number,
  n: number,
  sx = 1,
  sy = 1,
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    // layered sines -> asymmetric, organic (not a perfect circle)
    const w =
      1 +
      wobble * 0.16 * Math.sin(a * 3 + phase) +
      wobble * 0.11 * Math.sin(a * 2 - phase * 1.25 + 1.1) +
      wobble * 0.07 * Math.sin(a * 5 + phase * 0.7 + 0.6) +
      wobble * 0.05 * Math.cos(a * 4 - phase * 0.9 + 2.0);
    const r = Math.max(0, baseR * w);
    pts.push({ x: cx + Math.cos(a) * r * sx, y: cy + Math.sin(a) * r * sy });
  }
  return pts;
}

function smoothPath(pts: Pt[]): string {
  const n = pts.length;
  if (n < 2) return '';
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d + ' Z';
}

function makeD(
  cx: number,
  cy: number,
  baseR: number,
  wobble: number,
  phase: number,
  n = BLOB_POINTS,
  sx = 1,
  sy = 1,
): string {
  if (baseR <= 0.5) {
    // tiny dot, effectively invisible
    const r = Math.max(0, baseR);
    return `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
  }
  return smoothPath(blobPoints(cx, cy, baseR, wobble, phase, n, sx, sy));
}

/* ---------- overlay ---------- */
function ensureLayer(): HTMLElement {
  let layer = document.querySelector<HTMLElement>('.liquid-transition');
  if (layer) return layer;
  layer = document.createElement('div');
  layer.className = 'liquid-transition';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <svg class="liquid-transition__svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="liquid-fill-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#781F2B" />
          <stop offset="55%" stop-color="#511923" />
          <stop offset="100%" stop-color="#252323" />
        </linearGradient>
        <radialGradient id="liquid-glow-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#C99B42" stop-opacity="0.22" />
          <stop offset="60%" stop-color="#781F2B" stop-opacity="0.0" />
          <stop offset="100%" stop-color="#252323" stop-opacity="0.0" />
        </radialGradient>
      </defs>
      <path class="liquid-transition__path-back"></path>
      <path class="liquid-transition__path-main"></path>
      <path class="liquid-transition__path-glow" fill="url(#liquid-glow-grad)"></path>
      <path class="liquid-transition__path-rim"></path>
    </svg>
  `;
  document.body.appendChild(layer);
  return layer;
}

function setSvgSize(svg: SVGSVGElement, w: number, h: number) {
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));
}

function q(sel: string, root: ParentNode): SVGPathElement {
  return root.querySelector(sel) as SVGPathElement;
}

// Prevent flash on incoming transition: cover immediately if flag is set.
(() => {
  const flag = sessionStorage.getItem(SESSION_KEY);
  if (!flag) return;
  const style = document.createElement('style');
  style.id = 'pt-prime';
  style.textContent = `body{background:${COVER_COLOR} !important;} .page-shell{opacity:0 !important;}`;
  document.head.appendChild(style);
  // safety: never leave page hidden if something fails
  window.setTimeout(() => document.getElementById('pt-prime')?.remove(), 6000);
})();

export function initPageTransitions(): void {
  const layer = ensureLayer();
  const svg = layer.querySelector<SVGSVGElement>('.liquid-transition__svg')!;
  const pathBack = q('.liquid-transition__path-back', layer);
  const pathMain = q('.liquid-transition__path-main', layer);
  const pathGlow = q('.liquid-transition__path-glow', layer);
  const pathRim = q('.liquid-transition__path-rim', layer);

  let rafId = 0;
  let navigating = false;

  const stopRaf = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } };

  const resetLayer = () => {
    stopRaf();
    layer.classList.remove('is-entering', 'is-leaving');
    pathBack.setAttribute('d', '');
    pathMain.setAttribute('d', '');
    pathGlow.setAttribute('d', '');
    pathRim.setAttribute('d', '');
    navigating = false;
  };

  const paintFrame = (
    cx: number,
    cy: number,
    r: number,
    wobble: number,
    phase: number,
    w: number,
    h: number,
  ) => {
    setSvgSize(svg, w, h);
    // main cover
    const dMain = makeD(cx, cy, r, wobble, phase, BLOB_POINTS, 1, 1);
    pathMain.setAttribute('d', dMain);
    pathGlow.setAttribute('d', dMain);
    pathRim.setAttribute('d', dMain);
    // back layer: slightly larger, different phase -> liquid depth
    const backR = r > 0 ? r * 1.045 + 18 : 0;
    const dBack = makeD(cx + (w * 0.01), cy + (h * 0.008), backR, wobble * 0.9, phase + 0.7, BLOB_POINTS, 1, 1);
    pathBack.setAttribute('d', dBack);
  };

  const runEntrance = () => {
    const flag = sessionStorage.getItem(SESSION_KEY);
    if (!flag) {
      resetLayer();
      return;
    }
    sessionStorage.removeItem(SESSION_KEY);

    const w = window.innerWidth;
    const h = window.innerHeight;
    const maxR = Math.hypot(w, h) * 0.78;
    // start fully covered: center of screen
    const startCx = w * 0.5;
    const startCy = h * 0.5;
    // recede toward an organic off-screen edge point (top-right bias) -> "opening"
    const endCx = w * 1.08;
    const endCy = -h * 0.08;

    layer.classList.add('is-entering');
    layer.classList.remove('is-leaving');
    document.documentElement.classList.add('is-page-entering');

    // Paint full cover synchronously before removing the prime so no flash.
    paintFrame(startCx, startCy, maxR, 0.55, 0, w, h);
    // remove prime (reveals page-shell underneath, but liquid covers it)
    document.getElementById('pt-prime')?.remove();

    if (reduced()) {
      // Accessibility fallback: simple quick dissolve, no morph motion
      layer.classList.remove('is-entering');
      resetLayer();
      document.documentElement.classList.remove('is-page-entering');
      return;
    }

    const duration = 1150;
    const t0 = performance.now();
    const ease = (p: number) => 1 - Math.pow(1 - p, 3); // easeOutCubic

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = ease(p);
      // shrink/open: radius goes from full to 0
      const r = maxR * (1 - e);
      // drift center toward exit point as it opens
      const cx = startCx + (endCx - startCx) * (e * 0.85);
      const cy = startCy + (endCy - startCy) * (e * 0.85);
      // wobble stays alive so the surface moves organically while receding
      const wobble = 0.55 + 0.25 * Math.sin(p * Math.PI) + 0.10 * (1 - p);
      const phase = p * Math.PI * 1.6;
      paintFrame(cx, cy, r, wobble, phase, w, h);

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        layer.classList.remove('is-entering');
        resetLayer();
      }
    };
    rafId = requestAnimationFrame(tick);

    // Let content reveals start as the liquid opens (tuned to match new duration)
    window.setTimeout(() => {
      document.documentElement.classList.remove('is-page-entering');
    }, 1400);
  };

  document.documentElement.classList.add('page-enter-ready');
  runEntrance();
  document.getElementById('pt-prime')?.remove();

  // bfcache / back-forward restore: ensure no stuck overlay
  window.addEventListener('pageshow', () => {
    resetLayer();
    document.getElementById('pt-prime')?.remove();
    runEntrance();
  });

  // prevent stuck state if navigation is cancelled
  window.addEventListener('pagehide', () => {
    stopRaf();
  });

  document.addEventListener(
    'click',
    (e) => {
      if (reduced()) return; // let native navigation happen; no motion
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
      if (samePath && url.hash) return; // in-page anchor
      if (samePath && !url.hash) return;
      if (navigating || layer.classList.contains('is-leaving')) return;

      e.preventDefault();
      navigating = true;

      const w = window.innerWidth;
      const h = window.innerHeight;
      // Origin: click point, clamped slightly inside viewport for nicer shape
      const originX = Math.min(w * 0.9, Math.max(w * 0.1, e.clientX || w * 0.5));
      const originY = Math.min(h * 0.9, Math.max(h * 0.1, e.clientY || h * 0.5));
      // Radius must cover the farthest corner from origin
      const farthest = Math.max(
        Math.hypot(originX, originY),
        Math.hypot(w - originX, originY),
        Math.hypot(originX, h - originY),
        Math.hypot(w - originX, h - originY),
      );
      const maxR = farthest * 1.25;

      layer.classList.add('is-leaving');
      layer.classList.remove('is-entering');

      const duration = 980;
      const t0 = performance.now();
      // easeInOutCubic-ish for a fluid, natural push
      const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const e = ease(p);
        // grow from 0 to full cover
        const r = maxR * e;
        // slight drift toward center as it fills, feels more organic than static
        const cx = originX + (w * 0.5 - originX) * (e * 0.18);
        const cy = originY + (h * 0.5 - originY) * (e * 0.18);
        // wobble: lively while growing, calms as it fully covers
        const wobble = 0.65 - 0.2 * e + 0.12 * Math.sin(p * Math.PI);
        const phase = p * Math.PI * 1.8;
        paintFrame(cx, cy, r, wobble, phase, w, h);

        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          // hold fully covered for a beat, then navigate
          paintFrame(w * 0.5, h * 0.5, maxR, 0.35, phase, w, h);
          sessionStorage.setItem(SESSION_KEY, '1');
          window.setTimeout(() => {
            window.location.href = url.href;
          }, 90);
        }
      };
      rafId = requestAnimationFrame(tick);
    },
    { capture: true },
  );
}
