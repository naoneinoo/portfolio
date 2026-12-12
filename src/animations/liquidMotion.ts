import { prefersReducedMotion } from '../lib/utils';

function reduced(): boolean { return prefersReducedMotion(); }
function canHover(): boolean { return window.matchMedia('(hover: hover) and (pointer: fine)').matches; }
function canHoverFine(): boolean { return canHover() && !reduced(); }

/* ---------- organic blob helpers ---------- */
type Pt = { x: number; y: number };

function blobPoints(
  cx: number, cy: number, baseR: number, wobble: number, phase: number, n: number, sx = 1, sy = 1,
): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1
      + wobble * 0.16 * Math.sin(a * 3 + phase)
      + wobble * 0.10 * Math.sin(a * 2 - phase * 1.3 + 1.1)
      + wobble * 0.06 * Math.sin(a * 5 + phase * 0.7 + 0.5);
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

function makeD(cx: number, cy: number, r: number, wobble: number, phase: number, n = 8, sx = 1, sy = 1): string {
  return smoothPath(blobPoints(cx, cy, r, wobble, phase, n, sx, sy));
}

/* ---------- 1. Section Morphing (dividers) ---------- */
interface DividerDef {
  afterSelector: string;
  className: string;
  topColor: string;
  bottomColor: string;
  accent?: string;
}

function buildDividerSvg(className: string, accent: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = `liquid-divider ${className}`;
  wrap.setAttribute('aria-hidden', 'true');
  const uid = `ld-${Math.random().toString(36).slice(2, 8)}`;
  wrap.innerHTML = `
    <svg class="liquid-divider__svg" viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}-g" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.0" />
          <stop offset="50%" stop-color="${accent}" stop-opacity="0.55" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0.0" />
        </linearGradient>
        <linearGradient id="${uid}-fill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.18" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      <path class="liquid-divider__path liquid-divider__path--back" fill="url(#${uid}-fill)" opacity="0.55"></path>
      <path class="liquid-divider__path liquid-divider__path--main" fill="${accent}"></path>
      <path class="liquid-divider__path liquid-divider__path--rim" fill="none" stroke="url(#${uid}-g)" stroke-width="1.2" opacity="0.85"></path>
    </svg>`;
  return wrap;
}

function dividerPath(w: number, h: number, phase: number, wobble: number): string {
  const steps = 12;
  const pts: Pt[] = [];
  const baseY = h * 0.45;
  const amp = h * 0.28 * wobble;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * w;
    const wave = Math.sin(t * Math.PI * 2 + phase) * amp
      + Math.sin(t * Math.PI * 3.2 - phase * 0.8) * amp * 0.45
      + Math.sin(t * Math.PI * 1.3 + phase * 0.5) * amp * 0.25;
    const y = baseY + wave;
    pts.push({ x, y });
  }
  let d = `M 0 0 L ${w.toFixed(1)} 0 L ${w.toFixed(1)} ${pts[pts.length - 1].y.toFixed(2)}`;
  for (let i = pts.length - 2; i >= 0; i--) {
    const p = pts[i];
    const next = pts[i + 1];
    const cx = (p.x + next.x) / 2;
    const cy = (p.y + next.y) / 2;
    d += ` Q ${next.x.toFixed(2)} ${next.y.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)}`;
  }
  d += ` L 0 ${pts[0].y.toFixed(2)} Z`;
  return d;
}

function rimPath(w: number, h: number, phase: number, wobble: number): string {
  const steps = 20;
  const baseY = h * 0.45;
  const amp = h * 0.28 * wobble;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * w;
    const wave = Math.sin(t * Math.PI * 2 + phase) * amp
      + Math.sin(t * Math.PI * 3.2 - phase * 0.8) * amp * 0.45
      + Math.sin(t * Math.PI * 1.3 + phase * 0.5) * amp * 0.25;
    const y = baseY + wave;
    d += (i === 0 ? 'M ' : ' L ') + `${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

function initSectionDividers(): void {
  const defs: DividerDef[] = [
    // Home
    { afterSelector: '.hero', className: 'liquid-divider--hero-to-star', topColor: '#242321', bottomColor: '#F2EEE5', accent: '#C99B42' },
    { afterSelector: '.northstar', className: 'liquid-divider--star-to-preview', topColor: '#F2EEE5', bottomColor: '#242321', accent: '#782B35' },
    { afterSelector: '.home-preview', className: 'liquid-divider--preview-to-journey', topColor: '#242321', bottomColor: '#2A2927', accent: '#C99B42' },
    { afterSelector: '.home-journey', className: 'liquid-divider--journey-to-explore', topColor: '#2A2927', bottomColor: '#F2EEE5', accent: '#B69A59' },
    // Inner pages: subtle divider between section header band and content (inserted inside section, after header)
    { afterSelector: '.about .section-header', className: 'liquid-divider--about-header', topColor: '#F2EEE5', bottomColor: '#F2EEE5', accent: '#782B35' },
    { afterSelector: '.skills .section-header', className: 'liquid-divider--skills-header', topColor: '#242321', bottomColor: '#242321', accent: '#B69A59' },
    { afterSelector: '.projects .section-header', className: 'liquid-divider--projects-header', topColor: '#242321', bottomColor: '#242321', accent: '#C99B42' },
    { afterSelector: '.journey .section-header', className: 'liquid-divider--journey-header', topColor: '#2A2927', bottomColor: '#2A2927', accent: '#B69A59' },
    { afterSelector: '.contact .section-header', className: 'liquid-divider--contact-header', topColor: '#782B35', bottomColor: '#782B35', accent: '#B69A59' },
    // Journey: flowing transition between education and learning groups
    { afterSelector: '.journey .journey-group:first-of-type', className: 'liquid-divider--journey-groups', topColor: '#2A2927', bottomColor: '#2A2927', accent: '#C99B42' },
  ];

  const created: { wrap: HTMLElement; main: SVGPathElement; rim: SVGPathElement; back: SVGPathElement | null; phaseOffset: number; ampScale: number }[] = [];

  defs.forEach((def, idx) => {
    const anchor = document.querySelector(def.afterSelector);
    if (!anchor || !anchor.parentNode) return;
    if (anchor.nextElementSibling?.classList.contains(def.className)) return;
    if (anchor.nextElementSibling?.classList.contains('liquid-divider') && def.className.startsWith('liquid-divider--hero')) return;
    // avoid duplicates by class
    if (anchor.parentNode.querySelector(`:scope > .${def.className}`)) return;
    const wrap = buildDividerSvg(def.className, def.accent || '#C99B42');
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    const main = wrap.querySelector<SVGPathElement>('.liquid-divider__path--main')!;
    const rim = wrap.querySelector<SVGPathElement>('.liquid-divider__path--rim')!;
    const back = wrap.querySelector<SVGPathElement>('.liquid-divider__path--back');
    const ampScale = def.className.includes('header') || def.className.includes('groups') ? 0.45 : 1;
    created.push({ wrap, main, rim, back, phaseOffset: idx * 1.1, ampScale });
  });

  // Global footer seam (liquid transition into footer) - inserted before .footer
  const footer = document.querySelector<HTMLElement>('.footer');
  if (footer && footer.parentNode && !footer.parentNode.querySelector('.liquid-divider--footer-top')) {
    const wrap = buildDividerSvg('liquid-divider--footer-top', '#C99B42');
    footer.parentNode.insertBefore(wrap, footer);
    const main = wrap.querySelector<SVGPathElement>('.liquid-divider__path--main')!;
    const rim = wrap.querySelector<SVGPathElement>('.liquid-divider__path--rim')!;
    const back = wrap.querySelector<SVGPathElement>('.liquid-divider__path--back');
    created.push({ wrap, main, rim, back, phaseOffset: 7.2, ampScale: 0.7 });
  }

  if (created.length === 0) return;

  const render = (t: number) => {
    created.forEach((item, idx) => {
      const rect = item.wrap.getBoundingClientRect();
      const w = Math.max(320, rect.width || 1440);
      const h = Math.max(36, rect.height || 90);
      const phase = t * 0.00022 + item.phaseOffset;
      const wobble = (0.55 + 0.08 * Math.sin(t * 0.00018 + idx)) * item.ampScale;
      item.main.setAttribute('d', dividerPath(w, h, phase, wobble));
      item.rim.setAttribute('d', rimPath(w, h, phase, wobble));
      if (item.back) item.back.setAttribute('d', dividerPath(w, h, phase + 0.55, wobble * 0.82));
      const svg = item.wrap.querySelector('svg');
      if (svg) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    });
  };

  render(0);
  if (reduced()) return;

  let visibleCount = 0;
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    if (visibleCount <= 0) { raf = 0; return; }
    if (document.documentElement.classList.contains('is-page-leaving') || document.documentElement.classList.contains('is-page-entering')) { raf = requestAnimationFrame(tick); last = now; return; }
    if (now - last > 42) { render(now); last = now; }
    raf = requestAnimationFrame(tick);
  };
  const ensure = () => { if (!raf && visibleCount > 0) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { visibleCount += e.isIntersecting ? 1 : -1; });
    if (visibleCount < 0) visibleCount = 0;
    ensure();
  }, { threshold: 0.01 });
  created.forEach((c) => io.observe(c.wrap));
}

/* ---------- 2. Ambient Liquid Background (per-page) ---------- */
interface AmbientDef {
  sectionSelector: string;
  className: string;
  colors: [string, string];
  size?: 'sm' | 'md' | 'lg';
}

function createAmbientBlob(def: AmbientDef): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = `liquid-ambient ${def.className} liquid-ambient--${def.size || 'md'}`;
  wrap.setAttribute('aria-hidden', 'true');
  const uid = `la-${Math.random().toString(36).slice(2, 8)}`;
  wrap.innerHTML = `
    <svg class="liquid-ambient__svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}-lg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${def.colors[0]}" />
          <stop offset="100%" stop-color="${def.colors[1]}" />
        </linearGradient>
      </defs>
      <path class="liquid-ambient__path" fill="url(#${uid}-lg)"></path>
    </svg>`;
  return wrap;
}

function initAmbientLiquids(): void {
  const defs: AmbientDef[] = [
    // Home (layered environment: large + supporting depth)
    { sectionSelector: '.hero', className: 'liquid-ambient--hero', colors: ['rgba(231,184,63,0.30)', 'rgba(120,31,43,0.12)'], size: 'lg' },
    { sectionSelector: '.hero', className: 'liquid-ambient--hero-b', colors: ['rgba(120,31,43,0.16)', 'rgba(242,235,221,0.04)'], size: 'md' },
    { sectionSelector: '.northstar', className: 'liquid-ambient--northstar', colors: ['rgba(229,57,53,0.18)', 'rgba(231,184,63,0.10)'], size: 'md' },
    { sectionSelector: '.northstar', className: 'liquid-ambient--northstar-b', colors: ['rgba(201,155,66,0.10)', 'rgba(120,31,43,0.06)'], size: 'sm' },
    { sectionSelector: '.home-preview', className: 'liquid-ambient--home-preview', colors: ['rgba(201,155,66,0.18)', 'rgba(120,31,43,0.08)'], size: 'md' },
    { sectionSelector: '.home-preview', className: 'liquid-ambient--home-preview-b', colors: ['rgba(231,184,63,0.10)', 'rgba(242,235,221,0.03)'], size: 'sm' },
    { sectionSelector: '.home-journey', className: 'liquid-ambient--home-journey', colors: ['rgba(231,184,63,0.16)', 'rgba(120,31,43,0.10)'], size: 'md' },
    { sectionSelector: '.home-journey', className: 'liquid-ambient--home-journey-b', colors: ['rgba(242,235,221,0.05)', 'rgba(201,155,66,0.10)'], size: 'sm' },
    { sectionSelector: '.home-explore', className: 'liquid-ambient--home-explore', colors: ['rgba(120,31,43,0.08)', 'rgba(231,184,63,0.12)'], size: 'lg' },
    // About
    { sectionSelector: '.about', className: 'liquid-ambient--about', colors: ['rgba(120,31,43,0.12)', 'rgba(231,184,63,0.14)'], size: 'lg' },
    { sectionSelector: '.about', className: 'liquid-ambient--about-b', colors: ['rgba(231,184,63,0.10)', 'rgba(242,235,221,0.04)'], size: 'sm' },
    { sectionSelector: '.about', className: 'liquid-ambient--about-c', colors: ['rgba(229,57,53,0.06)', 'rgba(201,155,66,0.10)'], size: 'md' },
    // Skills
    { sectionSelector: '.skills', className: 'liquid-ambient--skills', colors: ['rgba(231,184,63,0.18)', 'rgba(120,31,43,0.10)'], size: 'lg' },
    { sectionSelector: '.skills', className: 'liquid-ambient--skills-b', colors: ['rgba(242,235,221,0.04)', 'rgba(201,155,66,0.10)'], size: 'sm' },
    // Projects
    { sectionSelector: '.projects', className: 'liquid-ambient--projects', colors: ['rgba(201,155,66,0.18)', 'rgba(242,235,221,0.04)'], size: 'lg' },
    { sectionSelector: '.projects', className: 'liquid-ambient--projects-b', colors: ['rgba(120,31,43,0.14)', 'rgba(231,184,63,0.08)'], size: 'sm' },
    { sectionSelector: '.projects', className: 'liquid-ambient--projects-c', colors: ['rgba(231,184,63,0.08)', 'rgba(229,57,53,0.06)'], size: 'md' },
    // Journey
    { sectionSelector: '.journey', className: 'liquid-ambient--journey', colors: ['rgba(231,184,63,0.16)', 'rgba(120,31,43,0.10)'], size: 'lg' },
    { sectionSelector: '.journey', className: 'liquid-ambient--journey-b', colors: ['rgba(201,155,66,0.10)', 'rgba(242,235,221,0.03)'], size: 'sm' },
    // Contact
    { sectionSelector: '.contact', className: 'liquid-ambient--contact', colors: ['rgba(231,184,63,0.24)', 'rgba(242,235,221,0.06)'], size: 'lg' },
    { sectionSelector: '.contact', className: 'liquid-ambient--contact-b', colors: ['rgba(120,31,43,0.16)', 'rgba(231,184,63,0.08)'], size: 'md' },
    // Footer
    { sectionSelector: '.footer', className: 'liquid-ambient--footer', colors: ['rgba(231,184,63,0.14)', 'rgba(120,31,43,0.10)'], size: 'lg' },
    { sectionSelector: '.footer', className: 'liquid-ambient--footer-b', colors: ['rgba(242,235,221,0.05)', 'rgba(201,155,66,0.08)'], size: 'sm' },
  ];

  const items: { wrap: HTMLElement; path: SVGPathElement; phase: number; speed: number; cx: number; cy: number; r: number; sx: number; sy: number }[] = [];

  defs.forEach((def, i) => {
    const section = document.querySelector<HTMLElement>(def.sectionSelector);
    if (!section) return;
    // avoid duplicates
    if (section.querySelector(`.${def.className.replace(/\s+/g, '.')}`)) return;
    const pos = window.getComputedStyle(section).position;
    if (pos === 'static') section.style.position = 'relative';
    const wrap = createAmbientBlob(def);
    section.appendChild(wrap);
    const path = wrap.querySelector<SVGPathElement>('.liquid-ambient__path')!;
    items.push({
      wrap, path,
      phase: i * 1.7,
      speed: 0.00016 + (i % 3) * 0.00003,
      cx: 100, cy: 100, r: def.size === 'lg' ? 74 : def.size === 'sm' ? 66 : 70,
      sx: 1 + (i % 2) * 0.06,
      sy: 0.9 + (i % 3) * 0.04,
    });
  });

  if (items.length === 0) return;

  // Pointer-reactive FIELD: directional repulsion (opposite to pointer movement) + proximity push + spring recovery.
  let px = 0, py = 0, vpx = 0, vpy = 0; // smoothed displacement + velocity
  let pointerX = -9999, pointerY = -9999, lastPX = -9999, lastPY = -9999;
  let pointerVX = 0, pointerVY = 0;
  let pointerActive = false;
  if (canHoverFine()) {
    window.addEventListener('pointermove', (e) => {
      if (lastPX > -9000) {
        pointerVX = e.clientX - lastPX;
        pointerVY = e.clientY - lastPY;
        // opposite-direction global impulse (liquid field pushed away from pointer travel)
        vpx += (-pointerVX) * 0.012;
        vpy += (-pointerVY) * 0.012;
        // clamp to avoid wild jumps
        vpx = Math.max(-3.5, Math.min(3.5, vpx));
        vpy = Math.max(-3.5, Math.min(3.5, vpy));
      }
      lastPX = pointerX = e.clientX;
      lastPY = pointerY = e.clientY;
      pointerActive = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      pointerActive = false;
      pointerVX = 0; pointerVY = 0;
      lastPX = lastPY = pointerX = pointerY = -9999;
    }, { passive: true });
  }

  const render = (now: number) => {
    // global spring recovery toward 0; velocity decays
    vpx += (-px) * 0.018;
    vpy += (-py) * 0.018;
    vpx *= 0.86;
    vpy *= 0.86;
    px += vpx;
    py += vpy;
    // decay pointer velocity (so a quick flick leaves an impulse)
    pointerVX *= 0.82;
    pointerVY *= 0.82;

    items.forEach((it, idx) => {
      const depth = 0.35 + (idx % 3) * 0.22;
      const rect = it.wrap.getBoundingClientRect();
      const cxw = rect.left + rect.width * 0.5;
      const cyw = rect.top + rect.height * 0.5;

      // Proximity repulsion: if pointer is near, push blob AWAY from pointer.
      let repelX = 0;
      let repelY = 0;
      let proximity = 0;
      if (pointerActive && pointerX > -9000) {
        const dxp = cxw - pointerX;
        const dyp = cyw - pointerY;
        const dist = Math.hypot(dxp, dyp) || 1;
        const radius = Math.max(180, rect.width * 0.9);
        if (dist < radius) {
          proximity = 1 - dist / radius;
          const force = proximity * proximity * 26 * depth;
          repelX = (dxp / dist) * force;
          repelY = (dyp / dist) * force;
        }
      }

      // Directional velocity push: pointer moving right => liquid pushed left (opposite).
      // Apply more when pointer is active; impulse is based on pointer velocity.
      const velInfluence = pointerActive ? 1 : 0.35;
      const velX = -pointerVX * 0.55 * depth * velInfluence;
      const velY = -pointerVY * 0.55 * depth * velInfluence;

      // Blend global spring displacement + local repulsion + velocity impulse
      const localX = px * (depth * 10) + repelX + velX;
      const localY = py * (depth * 10) + repelY + velY;

      // Organic deformation: wobble increases with proximity / movement
      const energy = Math.min(1, (Math.abs(pointerVX) + Math.abs(pointerVY)) / 28);
      const wobbleBoost = proximity * 0.28 + energy * 0.12;
      const wobble = 0.45 + 0.10 * Math.sin(now * 0.00025 + it.phase) + wobbleBoost;
      const phase = now * it.speed + it.phase + (pointerVX * 0.0008) - (pointerVY * 0.0006);
      const stretchX = 1 + Math.max(-0.18, Math.min(0.22, (-pointerVX * 0.003 + localX * 0.001) * depth));
      const stretchY = 1 + Math.max(-0.18, Math.min(0.22, (-pointerVY * 0.003 + localY * 0.001) * depth));

      const d = makeD(it.cx, it.cy, it.r, wobble, phase, 9, it.sx * stretchX, it.sy * stretchY);
      it.path.setAttribute('d', d);

      const driftX = Math.sin(now * 0.00012 + it.phase) * 10;
      const driftY = Math.cos(now * 0.00010 + it.phase) * 8;
      const rot = Math.sin(now * 0.00007 + it.phase) * 6 + localX * 0.10 - localY * 0.06;
      (it.wrap as HTMLElement).style.transform = `translate3d(${(driftX + localX).toFixed(1)}px, ${(driftY + localY).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(1 + proximity * 0.03).toFixed(3)})`;
    });
  };

  render(0);
  if (reduced()) return;

  let visible = 0;
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    if (visible <= 0) { raf = 0; return; }
    if (document.documentElement.classList.contains('is-page-leaving') || document.documentElement.classList.contains('is-page-entering')) { raf = requestAnimationFrame(tick); last = now; return; }
    if (now - last > 48) { render(now); last = now; }
    raf = requestAnimationFrame(tick);
  };
  const ensure = () => { if (!raf && visible > 0) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { visible += e.isIntersecting ? 1 : -1; });
    if (visible < 0) visible = 0;
    ensure();
  }, { threshold: 0.01 });
  items.forEach((it) => io.observe(it.wrap));
}

/* ---------- 3. Liquid Text Reveal (wavy liquid wipe) ---------- */
function liquidWipeReveal(el: HTMLElement, delay = 0): void {
  if (reduced()) {
    el.style.clipPath = '';
    el.style.opacity = '1';
    el.classList.add('is-liquid-visible');
    return;
  }
  const duration = 1100;
  const start = performance.now() + delay;
  el.style.willChange = 'clip-path';
  el.style.opacity = '1';

  const tick = (now: number) => {
    const t = Math.max(0, now - start);
    const p = Math.min(1, t / duration);
    const e = 1 - Math.pow(1 - p, 3);
    const progress = e * 112;
    const steps = 10;
    const wobble = (1 - e) * 10;
    let poly = 'polygon(0% 0%,';
    for (let i = 0; i <= steps; i++) {
      const y = (i / steps) * 100;
      const wave = Math.sin((i / steps) * Math.PI * 2.2 + p * Math.PI * 2) * wobble;
      const x = Math.min(100, Math.max(0, progress + wave));
      poly += ` ${x.toFixed(2)}% ${y.toFixed(2)}%,`;
    }
    poly += ' 0% 100%)';
    el.style.clipPath = poly;
    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      el.style.clipPath = '';
      el.style.willChange = 'auto';
      el.classList.remove('liquid-reveal-ready');
      el.classList.add('is-liquid-visible');
    }
  };

  el.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
  requestAnimationFrame(tick);
}

function setupLiquidRevealGroup(targets: HTMLElement[], stagger = 180): void {
  const uniq = targets.filter((el, i) => targets.indexOf(el) === i && !el.hasAttribute('data-liquid-reveal') && !el.hasAttribute('data-hero-reveal') && !el.hasAttribute('data-reveal'));
  if (uniq.length === 0) return;
  if (reduced() || !('IntersectionObserver' in window)) {
    uniq.forEach((el) => { el.style.clipPath = ''; el.style.opacity = '1'; el.classList.remove('liquid-reveal-ready'); el.classList.add('is-liquid-visible'); });
    return;
  }
  uniq.forEach((el) => {
    el.setAttribute('data-liquid-reveal', '');
    el.classList.add('liquid-reveal-ready');
    el.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      const idx = uniq.indexOf(el);
      liquidWipeReveal(el, Math.max(0, idx) * stagger);
    });
  }, { threshold: 0.25 });
  uniq.forEach((el) => io.observe(el));
  window.setTimeout(() => {
    uniq.forEach((el) => { if (!el.classList.contains('is-liquid-visible')) { el.style.clipPath = ''; el.style.opacity = '1'; el.classList.remove('liquid-reveal-ready'); el.classList.add('is-liquid-visible'); } });
  }, 3500);
}

function inkWhenVisible(el: HTMLElement, delay = 0): void {
  if (reduced() || !('IntersectionObserver' in window)) { el.classList.add('liquid-text-ink', 'is-inked'); return; }
  el.classList.add('liquid-text-ink');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(el);
      window.setTimeout(() => el.classList.add('is-inked'), delay);
    });
  }, { threshold: 0.3 });
  io.observe(el);
}

function initLiquidTextReveals(): void {
  // NorthStar motto (dramatic, existing) - keep
  const mottoLines = Array.from(document.querySelectorAll<HTMLElement>('.northstar-motto-line'));
  if (mottoLines.length > 0) {
    const mottoContainer = document.querySelector<HTMLElement>('.northstar-motto[data-reveal]');
    if (mottoContainer) {
      mottoContainer.removeAttribute('data-reveal');
      mottoContainer.style.clipPath = '';
      mottoContainer.style.opacity = '1';
      mottoContainer.classList.add('is-visible');
    }
    setupLiquidRevealGroup(mottoLines, 180);
  }

  // About: subtle liquid text reveal on heading muted line
  const aboutMuted = document.querySelector<HTMLElement>('.about-heading-muted');
  if (aboutMuted) setupLiquidRevealGroup([aboutMuted], 0);

  // Contact: elegant liquid reveal on heading muted line
  const contactMuted = document.querySelector<HTMLElement>('.contact-heading-muted');
  if (contactMuted) setupLiquidRevealGroup([contactMuted], 0);

  // Skills: fluid reveal on heading muted
  const skillsMuted = document.querySelector<HTMLElement>('.skills-heading-muted');
  if (skillsMuted) setupLiquidRevealGroup([skillsMuted], 0);

  // Projects: subtle reveal on heading muted
  const projectsMuted = document.querySelector<HTMLElement>('.projects-heading-muted');
  if (projectsMuted) setupLiquidRevealGroup([projectsMuted], 0);

  // Journey: flowing reveal on heading muted
  const journeyMuted = document.querySelector<HTMLElement>('.journey-heading-muted');
  if (journeyMuted) setupLiquidRevealGroup([journeyMuted], 0);

  // Home preview: reveal muted headings
  document.querySelectorAll<HTMLElement>('.home-journey-heading-muted, .home-explore .projects-heading-muted').forEach((el) => {
    setupLiquidRevealGroup([el], 0);
  });

  // Varied per-page liquid text reveals (selective, not uniform)
  // Hero tagline: keep hero reveal system; add ink accent class only (no clip conflict)
  const heroTag = document.querySelector<HTMLElement>('.hero-tagline');
  if (heroTag) inkWhenVisible(heroTag, 900);

  const aboutLead = document.querySelector<HTMLElement>('.about-name');
  if (aboutLead) inkWhenVisible(aboutLead, 300);

  const skillsDesc = document.querySelector<HTMLElement>('.skills .section-desc');
  if (skillsDesc) setupLiquidRevealGroup([skillsDesc], 0);

  const projectsDesc = document.querySelector<HTMLElement>('.projects .section-desc');
  if (projectsDesc) inkWhenVisible(projectsDesc, 200);

  const journeyDesc = document.querySelector<HTMLElement>('.journey .section-desc');
  if (journeyDesc) setupLiquidRevealGroup([journeyDesc], 0);

  const contactLead = document.querySelector<HTMLElement>('.contact-lead');
  if (contactLead) setupLiquidRevealGroup([contactLead], 0);

  const northDestTitle = Array.from(document.querySelectorAll<HTMLElement>('.northstar-destination__title-top, .northstar-destination__title-bottom'));
  if (northDestTitle.length) setupLiquidRevealGroup(northDestTitle, 140);

  // Footer brand name gets a subtle liquid reveal
  const footerName = document.querySelector<HTMLElement>('.footer-name');
  if (footerName) inkWhenVisible(footerName, 150);
}

/* ---------- 4. Liquid Image/Visual Mask (organic blob reveal) ---------- */
function blobClipPath(cx: number, cy: number, r: number, wobble: number, phase: number): string {
  const n = 24;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const w = 1
      + wobble * 0.14 * Math.sin(a * 3 + phase)
      + wobble * 0.10 * Math.sin(a * 2 - phase * 1.2 + 0.8)
      + wobble * 0.06 * Math.sin(a * 5 + phase * 0.6);
    const rr = r * w;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(',')})`;
}

function animateBlobReveal(el: HTMLElement, duration = 1200): void {
  if (reduced()) { el.style.clipPath = ''; el.classList.remove('liquid-mask-ready'); el.classList.add('is-liquid-visible'); return; }
  const t0 = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    const r = e * 88;
    const wobble = 0.55 * (1 - e * 0.65) + 0.08 * Math.sin(p * Math.PI);
    const phase = p * Math.PI * 1.4;
    const cx = 45 + (50 - 45) * e;
    const cy = 62 - (62 - 50) * e;
    el.style.clipPath = blobClipPath(cx, cy, r, wobble, phase);
    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      el.style.clipPath = '';
      el.classList.remove('liquid-mask-ready');
      el.classList.add('is-liquid-visible');
      el.style.willChange = 'auto';
    }
  };
  el.style.willChange = 'clip-path';
  requestAnimationFrame(tick);
}

function initLiquidImageMasks(): void {
  // About visual (existing)
  const visuals = Array.from(document.querySelectorAll<HTMLElement>('.about-visual'));
  if (visuals.length > 0) {
    visuals.forEach((v) => {
      if (!v.querySelector('.about-visual__liquid-sheen')) {
        const sheen = document.createElement('span');
        sheen.className = 'about-visual__liquid-sheen';
        sheen.setAttribute('aria-hidden', 'true');
        v.appendChild(sheen);
      }
    });
    if (reduced() || !('IntersectionObserver' in window)) {
      visuals.forEach((v) => v.classList.add('is-liquid-visible'));
    } else {
      visuals.forEach((v) => {
        v.classList.add('liquid-mask-ready');
        v.removeAttribute('data-reveal');
        v.style.opacity = '1';
        v.style.clipPath = blobClipPath(50, 60, 0, 0.5, 0);
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          animateBlobReveal(entry.target as HTMLElement);
        });
      }, { threshold: 0.2 });
      visuals.forEach((v) => io.observe(v));
      window.setTimeout(() => { visuals.forEach((v) => { if (!v.classList.contains('is-liquid-visible')) { v.style.clipPath = ''; v.style.opacity = '1'; v.classList.remove('liquid-mask-ready'); v.classList.add('is-liquid-visible'); } }); }, 3000);
    }
  }

  // Projects: organic image masking on decorative visual plates (injected)
  const projectRows = Array.from(document.querySelectorAll<HTMLElement>('.project-row'));
  projectRows.forEach((row, i) => {
    if (row.querySelector('.project-liquid-mask')) return;
    const mask = document.createElement('div');
    mask.className = 'project-liquid-mask';
    mask.setAttribute('aria-hidden', 'true');
    const uid = `pm-${i}-${Math.random().toString(36).slice(2, 6)}`;
    mask.innerHTML = `
      <svg class="project-liquid-mask__svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${uid}-g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="rgba(231,184,63,0.22)" />
            <stop offset="100%" stop-color="rgba(120,31,43,0.18)" />
          </linearGradient>
        </defs>
        <path class="project-liquid-mask__path" fill="url(#${uid}-g)"></path>
      </svg>`;
    row.appendChild(mask);
    const path = mask.querySelector<SVGPathElement>('.project-liquid-mask__path')!;
    // static shape initially
    path.setAttribute('d', makeD(100, 100, 72, 0.35, i * 0.8, 10, 1.05, 0.95));
  });

  // North Star orbit: subtle liquid bloom reveal (decorative visual)
  const orbit = document.querySelector<HTMLElement>('.northstar-orbit');
  if (orbit) {
    if (reduced() || !('IntersectionObserver' in window)) {
      orbit.style.opacity = '';
    } else {
      orbit.style.opacity = '0';
      orbit.style.transform = 'scale(0.92)';
      orbit.style.transition = 'opacity 900ms cubic-bezier(0.16,1,0.3,1), transform 1100ms cubic-bezier(0.16,1,0.3,1), clip-path 1200ms cubic-bezier(0.16,1,0.3,1)';
      orbit.style.clipPath = blobClipPath(50, 60, 0, 0.5, 0);
      orbit.style.willChange = 'opacity, transform, clip-path';
      const oio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          oio.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          el.style.opacity = '1';
          el.style.transform = 'scale(1)';
          // organic open
          const t0 = performance.now();
          const dur = 1200;
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / dur);
            const e = 1 - Math.pow(1 - p, 3);
            const r = e * 88;
            const wobble = 0.45 * (1 - e * 0.7) + 0.06 * Math.sin(p * Math.PI);
            el.style.clipPath = blobClipPath(50, 55, r, wobble, p * Math.PI * 1.2);
            if (p < 1) requestAnimationFrame(tick);
            else { el.style.clipPath = ''; el.style.willChange = 'auto'; }
          };
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.2 });
      oio.observe(orbit);
      window.setTimeout(() => { if (orbit.style.opacity === '0') { orbit.style.opacity = '1'; orbit.style.transform = ''; orbit.style.clipPath=''; } }, 3000);
    }
  }

  // Animate project mask blobs when visible (morphing, not hiding content)
  const projectMasks = Array.from(document.querySelectorAll<HTMLElement>('.project-liquid-mask'));
  if (projectMasks.length > 0 && !reduced()) {
    const items = projectMasks.map((wrap, i) => ({ wrap, path: wrap.querySelector<SVGPathElement>('.project-liquid-mask__path')!, phase: i * 1.1 }));
    const render = (now: number) => {
      items.forEach((it) => {
        const wobble = 0.38 + 0.12 * Math.sin(now * 0.00035 + it.phase);
        it.path.setAttribute('d', makeD(100, 100, 72, wobble, now * 0.00028 + it.phase, 10, 1.05, 0.95));
      });
    };
    render(0);
    let visible = 0; let raf = 0; let last = 0;
    const tick = (now: number) => { if (visible <= 0) { raf = 0; return; } if (document.documentElement.classList.contains('is-page-leaving') || document.documentElement.classList.contains('is-page-entering')) { raf = requestAnimationFrame(tick); last = now; return; } if (now - last > 60) { render(now); last = now; } raf = requestAnimationFrame(tick); };
    const ensure = () => { if (!raf && visible > 0) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver((entries) => { entries.forEach((e) => { visible += e.isIntersecting ? 1 : -1; }); if (visible < 0) visible = 0; ensure(); }, { threshold: 0.01 });
    items.forEach((it) => io.observe(it.wrap));
  }

  // Home project cards: organic mask reveal on a decorative plate
  const homeCards = Array.from(document.querySelectorAll<HTMLElement>('.home-project'));
  homeCards.forEach((card, i) => {
    if (card.querySelector('.home-project__liquid-plate')) return;
    const plate = document.createElement('span');
    plate.className = 'home-project__liquid-plate';
    plate.setAttribute('aria-hidden', 'true');
    card.appendChild(plate);
  });
}

/* ---------- 5. Liquid Hover Interaction ---------- */
function initLiquidButtonHovers(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLElement>('.btn'));
  buttons.forEach((btn) => {
    if (btn.querySelector('.btn-liquid')) return;
    const blob = document.createElement('span');
    blob.className = 'btn-liquid';
    blob.setAttribute('aria-hidden', 'true');
    btn.prepend(blob);
  });
}

function initOrganicCardHovers(): void {
  // Add a liquid accent blob to selected cards (decorative only)
  const selectors = [
    '.skill-group',
    '.project-row',
    '.journey-item',
    '.home-journey-row',
    '.contact-row',
    '.home-link-row',
  ];
  const cards = Array.from(document.querySelectorAll<HTMLElement>(selectors.join(',')));
  cards.forEach((card) => {
    if (card.querySelector('.liquid-hover-blob')) return;
    const blob = document.createElement('span');
    blob.className = 'liquid-hover-blob';
    blob.setAttribute('aria-hidden', 'true');
    card.appendChild(blob);
  });

  // Elastic morph on pointer move inside cards (subtle, desktop only)
  if (!canHoverFine()) return;
  cards.forEach((card) => {
    const blob = card.querySelector<HTMLElement>('.liquid-hover-blob');
    if (!blob) return;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
        const y = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
        blob.style.setProperty('--hx', `${x.toFixed(1)}%`);
        blob.style.setProperty('--hy', `${y.toFixed(1)}%`);
      });
    };
    const onLeave = () => { blob.style.removeProperty('--hx'); blob.style.removeProperty('--hy'); };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
  });
}

/* ---------- 6. Floating Motion (decorative elements only) ---------- */
function initFloatingMotion(): void {
  if (reduced()) return;
  // Decorative selectors that are safe to float (no text blocks)
  const floaters: { el: HTMLElement; ampX: number; ampY: number; rot: number; speed: number; phase: number }[] = [];
  const defs: Array<{ sel: string; ampX: number; ampY: number; rot: number; speed: number }> = [
    { sel: '.about-visual-big', ampX: 0, ampY: 6, rot: 0.0, speed: 0.00055 },
    { sel: '.about-visual-label', ampX: 2, ampY: 3, rot: 0.0, speed: 0.0007 },
    { sel: '.hero-ambient-line--v', ampX: 0, ampY: 8, rot: 0.0, speed: 0.00035 },
    { sel: '.hero-ambient-line--h', ampX: 6, ampY: 0, rot: 0.0, speed: 0.00032 },
    { sel: '.northstar-orbit__ring--a', ampX: 2, ampY: 4, rot: 1.2, speed: 0.0004 },
    { sel: '.northstar-orbit__ring--b', ampX: -3, ampY: 5, rot: -1.0, speed: 0.00034 },
    { sel: '.northstar-orbit__star', ampX: 1, ampY: 3, rot: 0.0, speed: 0.0005 },
    { sel: '.home-project__liquid-plate', ampX: 2, ampY: 4, rot: 2.5, speed: 0.00045 },
    { sel: '.project-liquid-mask', ampX: 0, ampY: 5, rot: 0.0, speed: 0.00038 },
    { sel: '.footer-mark', ampX: 0, ampY: 4, rot: 0.0, speed: 0.00032 },
    { sel: '.liquid-morph-ring', ampX: 1, ampY: 3, rot: 1.5, speed: 0.00028 },
  ];
  defs.forEach((d, i) => {
    document.querySelectorAll<HTMLElement>(d.sel).forEach((el, j) => {
      el.classList.add('liquid-float');
      floaters.push({ el, ampX: d.ampX, ampY: d.ampY, rot: d.rot, speed: d.speed, phase: i * 0.9 + j * 0.7 });
    });
  });
  if (floaters.length === 0) return;

  // Only animate when visible
  const visible = new Set<HTMLElement>();
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    if (visible.size === 0) { raf = 0; return; }
    if (document.documentElement.classList.contains('is-page-leaving') || document.documentElement.classList.contains('is-page-entering')) { raf = requestAnimationFrame(tick); last = now; return; }
    if (now - last > 40) { // ~25fps
      floaters.forEach((f) => {
        if (!visible.has(f.el)) return;
        const t = now * f.speed + f.phase;
        const y = Math.sin(t) * f.ampY;
        const x = Math.cos(t * 0.85) * f.ampX;
        const r = Math.sin(t * 0.7) * f.rot;
        f.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg)`;
      });
      last = now;
    }
    raf = requestAnimationFrame(tick);
  };
  const ensure = () => { if (!raf && visible.size > 0) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) visible.add(el); else { visible.delete(el); el.style.transform = ''; }
    });
    ensure();
  }, { threshold: 0.01 });
  floaters.forEach((f) => io.observe(f.el));
}

/* ---------- 7. Interactive / pointer-reactive (selective) ---------- */
function initHeroPointerLiquid(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;
  if (!canHoverFine()) return;

  let blob = hero.querySelector<HTMLElement>('.hero-pointer-blob');
  if (!blob) {
    blob = document.createElement('div');
    blob.className = 'hero-pointer-blob';
    blob.setAttribute('aria-hidden', 'true');
    hero.appendChild(blob);
  }

  const orb = hero.querySelector<HTMLElement>('.hero-ambient-orb');
  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  let orbX = 0, orbY = 0, orbTx = 0, orbTy = 0;
  let raf = 0;
  let active = false;

  const rect = () => hero.getBoundingClientRect();
  const onMove = (e: MouseEvent) => {
    const r = rect();
    const localX = e.clientX - r.left;
    const localY = e.clientY - r.top;
    // Directional repulsion: liquid field is pushed AWAY from pointer (opposite side).
    const dx = (localX / r.width - 0.5);
    const dy = (localY / r.height - 0.5);
    targetX = r.width * (0.5 - dx * 0.28);
    targetY = r.height * (0.5 - dy * 0.28);
    orbTx = -dx * 22;
    orbTy = -dy * 18;
    if (!active) { active = true; hero.classList.add('liquid-pointer-active'); }
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const onLeave = () => { active = false; hero.classList.remove('liquid-pointer-active'); orbTx = 0; orbTy = 0; if (!raf) raf = requestAnimationFrame(tick); };

  const tick = () => {
    curX += (targetX - curX) * 0.10;
    curY += (targetY - curY) * 0.10;
    orbX += (orbTx - orbX) * 0.08;
    orbY += (orbTy - orbY) * 0.08;
    if (blob) blob.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${active ? 1 : 0.85})`;
    if (orb) { orb.style.setProperty('--lx', `${orbX.toFixed(2)}px`); orb.style.setProperty('--ly', `${orbY.toFixed(2)}px`); }
    const moving = active || Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5 || Math.abs(orbTx - orbX) > 0.2 || Math.abs(orbTy - orbY) > 0.2;
    if (moving) raf = requestAnimationFrame(tick); else raf = 0;
  };

  hero.addEventListener('mousemove', onMove);
  hero.addEventListener('mouseleave', onLeave);
}

function initNorthStarPointerReaction(): void {
  const section = document.querySelector<HTMLElement>('.northstar');
  const star = section?.querySelector<HTMLElement>('.northstar-orbit__star');
  if (!section || !star) return;
  if (!canHoverFine()) return;

  const onMove = (e: MouseEvent) => {
    const r = star.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (dist < 140) section.classList.add('liquid-pointer-near');
    else section.classList.remove('liquid-pointer-near');
  };
  const onLeave = () => section.classList.remove('liquid-pointer-near');
  section.addEventListener('mousemove', onMove);
  section.addEventListener('mouseleave', onLeave);
}

function initAboutPointerReaction(): void {
  const visual = document.querySelector<HTMLElement>('.about-visual');
  if (!visual) return;
  if (!canHoverFine()) return;
  let raf = 0;
  const onMove = (e: MouseEvent) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = visual.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      visual.style.setProperty('--atx', `${(dx * 6).toFixed(2)}px`);
      visual.style.setProperty('--aty', `${(dy * 6).toFixed(2)}px`);
      visual.classList.add('is-pointer-near');
    });
  };
  const onLeave = () => { visual.classList.remove('is-pointer-near'); visual.style.removeProperty('--atx'); visual.style.removeProperty('--aty'); };
  visual.addEventListener('mousemove', onMove);
  visual.addEventListener('mouseleave', onLeave);
}

function initContactPointerReaction(): void {
  const section = document.querySelector<HTMLElement>('.contact');
  if (!section) return;
  if (!canHoverFine()) return;
  // gentle parallax on ambient blob (handled by CSS vars)
  const blob = section.querySelector<HTMLElement>('.liquid-ambient--contact');
  if (!blob) return;
  let raf = 0;
  const onMove = (e: MouseEvent) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      blob.style.marginLeft = `${(dx * 10).toFixed(1)}px`;
      blob.style.marginTop = `${(dy * 10).toFixed(1)}px`;
    });
  };
  const onLeave = () => { blob.style.marginLeft = ''; blob.style.marginTop = ''; };
  section.addEventListener('mousemove', onMove);
  section.addEventListener('mouseleave', onLeave);
}

/* ---------- 8. Elastic morph on decorative shapes (CSS-driven, JS marks readiness) ---------- */
function initElasticMorphs(): void {
  // Add a morphing decorative ring to northstar destination
  const dest = document.querySelector<HTMLElement>('.northstar-destination__inner');
  if (dest && !dest.querySelector('.liquid-morph-ring')) {
    const ring = document.createElement('span');
    ring.className = 'liquid-morph-ring';
    ring.setAttribute('aria-hidden', 'true');
    dest.appendChild(ring);
  }
  // Add a subtle morph accent to contact
  const contactLeft = document.querySelector<HTMLElement>('.contact-left');
  if (contactLeft && !contactLeft.querySelector('.liquid-morph-ring')) {
    const ring = document.createElement('span');
    ring.className = 'liquid-morph-ring liquid-morph-ring--contact';
    ring.setAttribute('aria-hidden', 'true');
    contactLeft.appendChild(ring);
  }
  // Add morph accent to skills header area
  const skillsHeader = document.querySelector<HTMLElement>('.skills .section-header > div');
  if (skillsHeader && !skillsHeader.querySelector('.liquid-morph-ring')) {
    const ring = document.createElement('span');
    ring.className = 'liquid-morph-ring liquid-morph-ring--skills';
    ring.setAttribute('aria-hidden', 'true');
    skillsHeader.appendChild(ring);
  }
  // Footer autonomous morph accent
  const footerBrand = document.querySelector<HTMLElement>('.footer-brand');
  if (footerBrand && !footerBrand.querySelector('.liquid-morph-ring')) {
    const ring = document.createElement('span');
    ring.className = 'liquid-morph-ring liquid-morph-ring--footer';
    ring.setAttribute('aria-hidden', 'true');
    footerBrand.appendChild(ring);
  }
}

function initHeroMetaballs(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero || hero.querySelector('.liquid-metaballs')) return;
  const wrap = document.createElement('div');
  wrap.className = 'liquid-metaballs';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <svg class="liquid-metaballs__svg" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="metaball-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -10" result="goo" />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
        <linearGradient id="metaball-fill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(231,184,63,0.55)" />
          <stop offset="100%" stop-color="rgba(120,31,43,0.35)" />
        </linearGradient>
      </defs>
      <g filter="url(#metaball-goo)">
        <circle class="liquid-metaball liquid-metaball--a" cx="260" cy="250" r="78" fill="url(#metaball-fill)"></circle>
        <circle class="liquid-metaball liquid-metaball--b" cx="360" cy="320" r="58" fill="rgba(229,57,53,0.28)"></circle>
        <circle class="liquid-metaball liquid-metaball--c" cx="210" cy="360" r="46" fill="rgba(201,155,66,0.30)"></circle>
        <circle class="liquid-metaball liquid-metaball--d" cx="340" cy="210" r="34" fill="rgba(242,235,221,0.10)"></circle>
      </g>
    </svg>`;
  hero.appendChild(wrap);

  if (reduced()) return;
  const a = wrap.querySelector<SVGCircleElement>('.liquid-metaball--a')!;
  const b = wrap.querySelector<SVGCircleElement>('.liquid-metaball--b')!;
  const c = wrap.querySelector<SVGCircleElement>('.liquid-metaball--c')!;
  const d = wrap.querySelector<SVGCircleElement>('.liquid-metaball--d')!;
  let raf = 0; let last = 0; let visible = true;
  const io = new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); if (visible && !raf) raf = requestAnimationFrame(tick); }, { threshold: 0.05 });
  io.observe(hero);
  const tick = (now: number) => {
    if (!visible || document.hidden) { raf = 0; return; }
    if (now - last > 40) {
      const t = now * 0.00035;
      a.setAttribute('cx', (260 + Math.sin(t) * 42).toFixed(1));
      a.setAttribute('cy', (250 + Math.cos(t * 0.9) * 30).toFixed(1));
      b.setAttribute('cx', (350 + Math.cos(t * 1.1) * 52).toFixed(1));
      b.setAttribute('cy', (320 + Math.sin(t * 0.8) * 36).toFixed(1));
      c.setAttribute('cx', (220 + Math.sin(t * 1.3 + 0.8) * 36).toFixed(1));
      c.setAttribute('cy', (350 + Math.cos(t * 1.0) * 42).toFixed(1));
      d.setAttribute('cx', (340 + Math.cos(t * 1.6) * 28).toFixed(1));
      d.setAttribute('cy', (220 + Math.sin(t * 1.4) * 24).toFixed(1));
      last = now;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

/* ---------- 9. Directional cursor repulsion for decorative liquid elements ---------- */
function initCursorRepulsionField(): void {
  if (!canHoverFine()) return;
  const selectors = [
    '.liquid-ambient',
    '.project-liquid-mask',
    '.home-project__liquid-plate',
    '.footer-mark',
    '.northstar-orbit__ring',
    '.northstar-orbit__star',
    '.liquid-morph-ring',
    '.about-visual-big',
  ];
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(selectors.join(',')))
    .filter((el, i, arr) => arr.indexOf(el) === i);
  if (nodes.length === 0) return;

  type Item = { el: HTMLElement; ox: number; oy: number; vx: number; vy: number; sx: number; sy: number; baseR: number; };
  const items: Item[] = nodes.map((el) => ({ el, ox: 0, oy: 0, vx: 0, vy: 0, sx: 1, sy: 1, baseR: 0 }));
  let pointerX = -9999, pointerY = -9999, pLastX = -9999, pLastY = -9999;
  let pvx = 0, pvy = 0, active = false;
  let raf = 0;

  const measure = () => {
    items.forEach((it) => {
      const r = it.el.getBoundingClientRect();
      it.baseR = Math.max(90, Math.max(r.width, r.height) * 0.9);
    });
  };
  measure();
  window.addEventListener('resize', () => { measure(); }, { passive: true });

  const tick = () => {
    let moving = false;
    pvx *= 0.85;
    pvy *= 0.85;
    items.forEach((it) => {
      const r = it.el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - it.ox;
      const cy = r.top + r.height / 2 - it.oy;
      let tx = 0;
      let ty = 0;
      let near = 0;
      if (active && pointerX > -9000) {
        const dx = cx - pointerX;
        const dy = cy - pointerY;
        const dist = Math.hypot(dx, dy) || 1;
        const radius = it.baseR;
        if (dist < radius) {
          near = 1 - dist / radius;
          const push = near * near * 34;
          tx += (dx / dist) * push;
          ty += (dy / dist) * push;
        }
        // velocity-based directional repulsion (opposite pointer movement)
        if (dist < radius * 1.3) {
          const influence = (1 - Math.min(1, dist / (radius * 1.3))) * 0.9;
          tx += -pvx * 1.2 * influence;
          ty += -pvy * 1.2 * influence;
        }
      }
      // spring toward target offset
      it.vx += (tx - it.ox) * 0.085;
      it.vy += (ty - it.oy) * 0.085;
      it.vx *= 0.78;
      it.vy *= 0.78;
      it.ox += it.vx;
      it.oy += it.vy;

      // elastic deformation (squash/stretch) based on movement/pressure
      const targetSx = 1 + Math.max(-0.12, Math.min(0.16, (-pvx * 0.004) + near * 0.06));
      const targetSy = 1 + Math.max(-0.12, Math.min(0.16, (-pvy * 0.004) - near * 0.04));
      it.sx += (targetSx - it.sx) * 0.12;
      it.sy += (targetSy - it.sy) * 0.12;
      // recover to 1
      it.sx += (1 - it.sx) * 0.04;
      it.sy += (1 - it.sy) * 0.04;

      // Do not fight existing transform on ambient blobs (they animate themselves).
      // For ambient blobs, use CSS variables consumed by inline transform? easier: apply a wrapper-like effect via filter/translate on child not possible.
      // So skip elements whose transform is managed by RAF loops (.liquid-ambient, .project-liquid-mask, .home-project__liquid-plate are already animated) and handle them via their own systems.
      const managed = it.el.classList.contains('liquid-ambient') || it.el.classList.contains('project-liquid-mask') || it.el.classList.contains('home-project__liquid-plate') || it.el.classList.contains('hero-ambient-line') || it.el.classList.contains('northstar-orbit__star');
      if (!managed) {
        it.el.style.translate = `${it.ox.toFixed(2)}px ${it.oy.toFixed(2)}px`;
        it.el.style.scale = `${it.sx.toFixed(3)} ${it.sy.toFixed(3)}`;
      } else {
        // managed elements: expose repulsion as CSS vars for optional use
        it.el.style.setProperty('--repel-x', `${it.ox.toFixed(2)}px`);
        it.el.style.setProperty('--repel-y', `${it.oy.toFixed(2)}px`);
        it.el.style.setProperty('--repel-s', `${((it.sx + it.sy) / 2).toFixed(3)}`);
      }

      if (Math.abs(it.ox) > 0.1 || Math.abs(it.oy) > 0.1 || Math.abs(it.vx) > 0.1 || Math.abs(it.vy) > 0.1 || active) moving = true;
    });
    if (moving) raf = requestAnimationFrame(tick); else raf = 0;
  };

  const ensure = () => { if (!raf) raf = requestAnimationFrame(tick); };
  window.addEventListener('pointermove', (e) => {
    if (pLastX > -9000) { pvx = e.clientX - pLastX; pvy = e.clientY - pLastY; }
    pLastX = pointerX = e.clientX;
    pLastY = pointerY = e.clientY;
    active = true;
    ensure();
  }, { passive: true });
  window.addEventListener('pointerleave', () => { active = false; pLastX = pLastY = pointerX = pointerY = -9999; pvx = pvy = 0; ensure(); }, { passive: true });
}

/* ---------- public init ---------- */
export function initLiquidMotion(): void {
  initSectionDividers();
  initAmbientLiquids();
  initLiquidTextReveals();
  initLiquidImageMasks();
  initLiquidButtonHovers();
  initOrganicCardHovers();
  initFloatingMotion();
  initHeroPointerLiquid();
  initNorthStarPointerReaction();
  initAboutPointerReaction();
  initContactPointerReaction();
  initElasticMorphs();
  initHeroMetaballs();
  initCursorRepulsionField();
}
