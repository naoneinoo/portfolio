import { prefersReducedMotion } from '../lib/utils';

function reduced() { return prefersReducedMotion(); }

const SESSION_KEY = 'pt-liquid';
const COVER_COLOR = '#2A1A1D'; // dark wine-black (burgundy + soft black)
const BLOB_POINTS = 12;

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
      wobble * 0.18 * Math.sin(a * 3 + phase) +
      wobble * 0.12 * Math.sin(a * 2 - phase * 1.25 + 1.1) +
      wobble * 0.08 * Math.sin(a * 5 + phase * 0.7 + 0.6) +
      wobble * 0.06 * Math.cos(a * 4 - phase * 0.9 + 2.0) +
      wobble * 0.04 * Math.sin(a * 7 + phase * 0.45 + 0.3);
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
          <stop offset="0%" stop-color="#8A2433" />
          <stop offset="38%" stop-color="#6D1C2A" />
          <stop offset="68%" stop-color="#3F141B" />
          <stop offset="100%" stop-color="#252323" />
        </linearGradient>
        <radialGradient id="liquid-glow-grad" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#E7B83F" stop-opacity="0.28" />
          <stop offset="35%" stop-color="#C99B42" stop-opacity="0.16" />
          <stop offset="68%" stop-color="#781F2B" stop-opacity="0.0" />
          <stop offset="100%" stop-color="#252323" stop-opacity="0.0" />
        </radialGradient>
        <radialGradient id="liquid-core-grad" cx="45%" cy="45%" r="75%">
          <stop offset="0%" stop-color="#B03A42" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#781F2B" stop-opacity="0.0" />
        </radialGradient>
        <filter id="liquid-goo" x="-10%" y="-10%" width="130%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
        </filter>
      </defs>
      <g class="liquid-transition__goo">
        <path class="liquid-transition__path-back"></path>
        <path class="liquid-transition__path-mid"></path>
        <path class="liquid-transition__path-main"></path>
        <path class="liquid-transition__path-drop liquid-transition__path-drop--a"></path>
        <path class="liquid-transition__path-drop liquid-transition__path-drop--b"></path>
        <path class="liquid-transition__path-drop liquid-transition__path-drop--c"></path>
      </g>
      <path class="liquid-transition__path-glow" fill="url(#liquid-glow-grad)"></path>
      <path class="liquid-transition__path-sheen"></path>
      <path class="liquid-transition__path-rim"></path>
      <path class="liquid-transition__path-vortex" fill="none"></path>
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
  const pathMid = q('.liquid-transition__path-mid', layer);
  const pathMain = q('.liquid-transition__path-main', layer);
  const pathGlow = q('.liquid-transition__path-glow', layer);
  const pathSheen = q('.liquid-transition__path-sheen', layer);
  const pathRim = q('.liquid-transition__path-rim', layer);
  const pathDropA = q('.liquid-transition__path-drop--a', layer);
  const pathDropB = q('.liquid-transition__path-drop--b', layer);
  const pathDropC = q('.liquid-transition__path-drop--c', layer);
  const pathVortex = q('.liquid-transition__path-vortex', layer);

  let rafId = 0;
  let navigating = false;

  const stopRaf = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } };

  const resetLayer = () => {
    stopRaf();
    layer.classList.remove('is-entering', 'is-leaving');
    document.documentElement.classList.remove('is-page-leaving');
    [pathBack, pathMid, pathMain, pathGlow, pathSheen, pathRim, pathDropA, pathDropB, pathDropC, pathVortex].forEach((p) => p.setAttribute('d', ''));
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
    spread = 1,
  ) => {
    setSvgSize(svg, w, h);
    const mainR = Math.max(0, r);
    const backR = mainR > 0 ? mainR * (1.08 + 0.012 * spread) + 26 * spread : 0;
    const midR = mainR > 0 ? mainR * (1.035 + 0.008 * spread) + 12 * spread : 0;
    const sheenR = mainR > 0 ? mainR * 0.965 : 0;

    // Organic drift per layer for depth (not a static concentric scale)
    const backCx = cx + (w * 0.012) * spread;
    const backCy = cy + (h * 0.010) * spread;
    const midCx = cx - (w * 0.006) * spread;
    const midCy = cy + (h * 0.004) * spread;
    const sheenCx = cx - (w * 0.010) * spread;
    const sheenCy = cy - (h * 0.008) * spread;

    pathBack.setAttribute('d', makeD(backCx, backCy, backR, wobble * 0.82, phase + 0.85, BLOB_POINTS, 1.02, 0.98));
    pathMid.setAttribute('d', makeD(midCx, midCy, midR, wobble * 0.92, phase + 0.38, BLOB_POINTS, 1.01, 0.99));
    pathMain.setAttribute('d', makeD(cx, cy, mainR, wobble, phase, BLOB_POINTS, 1, 1));
    pathGlow.setAttribute('d', makeD(cx, cy, mainR * 0.98, wobble * 0.95, phase + 0.12, BLOB_POINTS, 1, 1));
    pathRim.setAttribute('d', makeD(cx, cy, mainR * 0.992, wobble * 0.98, phase + 0.05, BLOB_POINTS, 1, 1));
    pathSheen.setAttribute('d', makeD(sheenCx, sheenCy, sheenR, wobble * 1.05, phase - 0.35, BLOB_POINTS, 0.99, 1.01));

    // Apocalypse satellite droplets: spread from multiple directions and collide/merge into the main mass.
    const dropR = Math.max(0, mainR * 0.34);
    const orbit = mainR * 0.55 + Math.min(w, h) * 0.08;
    const aA = phase * 0.9;
    const aB = phase * 0.9 + Math.PI * 0.72;
    const aC = phase * 0.9 + Math.PI * 1.44;
    const dAx = cx + Math.cos(aA) * orbit * 0.65 - w * 0.18 * (1 - Math.min(1, mainR / (Math.max(w,h) * 0.7)));
    const dAy = cy + Math.sin(aA) * orbit * 0.35 - h * 0.10;
    const dBx = cx + Math.cos(aB) * orbit * 0.55 + w * 0.16 * (1 - Math.min(1, mainR / (Math.max(w,h) * 0.7)));
    const dBy = cy + Math.sin(aB) * orbit * 0.45 + h * 0.08;
    const dCx = cx + Math.cos(aC) * orbit * 0.45 + w * 0.04;
    const dCy = cy + Math.sin(aC) * orbit * 0.60 - h * 0.16;
    const showDrops = mainR > 18;
    pathDropA.setAttribute('d', showDrops ? makeD(dAx, dAy, dropR * 0.85, wobble * 1.15, phase + 1.1, 9, 1.05, 0.95) : '');
    pathDropB.setAttribute('d', showDrops ? makeD(dBx, dBy, dropR * 0.72, wobble * 1.2, phase + 2.0, 9, 0.95, 1.05) : '');
    pathDropC.setAttribute('d', showDrops ? makeD(dCx, dCy, dropR * 0.62, wobble * 1.25, phase + 2.8, 9, 1.0, 1.0) : '');

    // Vortex ring (subtle) to sell the "liquid apocalypse" swirl
    if (mainR > 60) {
      const vr = mainR * 0.72;
      pathVortex.setAttribute('d', makeD(cx, cy, vr, Math.max(0.15, wobble * 0.55), -phase * 0.8, BLOB_POINTS, 1.0, 1.0));
      pathVortex.setAttribute('stroke', 'rgba(231,184,63,0.12)');
      pathVortex.setAttribute('stroke-width', '2');
    } else {
      pathVortex.setAttribute('d', '');
    }
  };

  const paintClosed = (w: number, h: number, wobble = 0.35, phase = 0.6) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(w, h) * 0.9;
    paintFrame(cx, cy, maxR, wobble, phase, w, h, 1);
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
    const maxR = Math.hypot(w, h) * 0.86;
    // start fully covered: center of screen
    const startCx = w * 0.5;
    const startCy = h * 0.5;
    // recede toward an organic off-screen edge point -> "melting/opening"
    const endCx = w * 1.12;
    const endCy = -h * 0.12;

    layer.classList.add('is-entering');
    layer.classList.remove('is-leaving');
    document.documentElement.classList.add('is-page-entering');

    // Paint full cover synchronously before removing the prime so no flash.
    paintClosed(w, h, 0.45, 0.4);
    // remove prime (reveals page-shell underneath, but liquid covers it)
    document.getElementById('pt-prime')?.remove();

    if (reduced()) {
      // Accessibility fallback: simple quick dissolve, no morph motion
      layer.classList.remove('is-entering');
      resetLayer();
      document.documentElement.classList.remove('is-page-entering');
      return;
    }

    const duration = 1350;
    const t0 = performance.now();
    const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = easeOut(p);

      // Main body opens first; back/mid linger slightly for layered "peel/melt" depth.
      const mainP = Math.min(1, p * 1.06);
      const mainE = easeOut(mainP);
      const backP = Math.max(0, Math.min(1, (p - 0.06) / 0.94));
      const backE = easeOut(backP);
      const midP = Math.max(0, Math.min(1, (p - 0.03) / 0.97));
      const midE = easeOut(midP);

      const wobbleMain = 0.62 + 0.28 * Math.sin(p * Math.PI) + 0.10 * (1 - p);
      const phase = p * Math.PI * 2.0;

      setSvgSize(svg, w, h);
      // back layer (lingers)
      {
        const r = maxR * 1.12 * (1 - backE);
        const cx = startCx + (endCx - startCx) * (backE * 0.72);
        const cy = startCy + (endCy - startCy) * (backE * 0.72);
        pathBack.setAttribute('d', makeD(cx + w * 0.012, cy + h * 0.01, r, wobbleMain * 0.78, phase + 0.9, BLOB_POINTS, 1.02, 0.98));
      }
      // mid layer
      {
        const r = maxR * 1.05 * (1 - midE);
        const cx = startCx + (endCx - startCx) * (midE * 0.78);
        const cy = startCy + (endCy - startCy) * (midE * 0.78);
        pathMid.setAttribute('d', makeD(cx - w * 0.006, cy + h * 0.004, r, wobbleMain * 0.9, phase + 0.42, BLOB_POINTS, 1.01, 0.99));
      }
      // main layer (opens)
      {
        const r = maxR * (1 - mainE);
        const cx = startCx + (endCx - startCx) * (mainE * 0.86);
        const cy = startCy + (endCy - startCy) * (mainE * 0.86);
        const d = makeD(cx, cy, r, wobbleMain, phase, BLOB_POINTS, 1, 1);
        pathMain.setAttribute('d', d);
        pathGlow.setAttribute('d', makeD(cx, cy, r * 0.98, wobbleMain * 0.95, phase + 0.12, BLOB_POINTS, 1, 1));
        pathRim.setAttribute('d', makeD(cx, cy, r * 0.992, wobbleMain * 0.98, phase + 0.05, BLOB_POINTS, 1, 1));
        pathSheen.setAttribute('d', makeD(cx - w * 0.012, cy - h * 0.01, r * 0.96, wobbleMain * 1.05, phase - 0.35, BLOB_POINTS, 0.99, 1.01));
      }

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
    }, 1550);
  };

  document.documentElement.classList.add('page-enter-ready');
  runEntrance();
  document.getElementById('pt-prime')?.remove();

  // bfcache / back-forward restore: ensure no stuck overlay
  window.addEventListener('pageshow', () => {
    resetLayer();
    document.getElementById('pt-prime')?.remove();
    // If we arrived via takeover (flag set), run entrance; otherwise just ensure clean state.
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
      if (navigating || layer.classList.contains('is-leaving') || layer.classList.contains('is-entering')) return;

      e.preventDefault();
      navigating = true;

      const w = window.innerWidth;
      const h = window.innerHeight;

      // Origin: emerge from the selected menu/link area (or click point for other links).
      const isNavLink = !!a.closest('.nav-link, [data-nav-link], [data-page-link], .nav-brand, .home-link-row');
      const rect = a.getBoundingClientRect();
      const linkCx = rect.left + rect.width * 0.5;
      const linkCy = rect.top + rect.height * 0.5;
      const clickX = e.clientX || linkCx;
      const clickY = e.clientY || linkCy;
      const originXRaw = isNavLink ? (linkCx * 0.72 + clickX * 0.28) : clickX;
      const originYRaw = isNavLink ? (linkCy * 0.72 + clickY * 0.28) : clickY;
      const originX = Math.min(w * 0.92, Math.max(w * 0.08, originXRaw));
      const originY = Math.min(h * 0.92, Math.max(h * 0.08, originYRaw));

      // Radius must cover the farthest corner from origin
      const farthest = Math.max(
        Math.hypot(originX, originY),
        Math.hypot(w - originX, originY),
        Math.hypot(originX, h - originY),
        Math.hypot(w - originX, h - originY),
      );
      const maxR = farthest * 1.28;

      layer.classList.add('is-leaving');
      layer.classList.remove('is-entering');
      document.documentElement.classList.add('is-page-leaving');

      const duration = 1180;
      const t0 = performance.now();
      // fluid surge: quick response, then powerful expansion, gentle settle
      const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
      const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);

        // "Response first" then takeover surge.
        // 0..0.16: bloom from menu point (small but visible) — tactile response
        // 0.16..1: liquid surges to full-screen takeover
        const bloom = easeOutCubic(Math.min(1, p / 0.16));
        const surge = easeInOut(Math.max(0, (p - 0.10) / 0.90));
        const r = maxR * (0.10 * bloom + 0.90 * surge);

        // Drift toward center as it fills, feels like liquid flooding the space
        const drift = easeOutCubic(p);
        const cx = originX + (w * 0.5 - originX) * (drift * 0.22);
        const cy = originY + (h * 0.5 - originY) * (drift * 0.22);

        // Wobble stays alive during expansion (organic deformation), calms near full cover
        const wobble = 0.78 - 0.26 * easeOutCubic(p) + 0.14 * Math.sin(p * Math.PI * 2.2) * (1 - p * 0.55);
        const phase = p * Math.PI * 2.4;

        paintFrame(cx, cy, r, wobble, phase, w, h, 1);

        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          // hold fully covered for a beat, then navigate
          paintClosed(w, h, 0.32, phase + 0.2);
          sessionStorage.setItem(SESSION_KEY, '1');
          window.setTimeout(() => {
            window.location.href = url.href;
          }, 100);
        }
      };

      // Immediate first frame = instant visual response at menu origin
      paintFrame(originX, originY, Math.max(18, maxR * 0.02), 0.9, 0, w, h, 1);
      rafId = requestAnimationFrame(tick);
    },
    { capture: true },
  );
}
