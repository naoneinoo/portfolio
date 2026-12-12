import { prefersReducedMotion } from '../lib/utils';

function reduced(): boolean { return prefersReducedMotion(); }
function canHover(): boolean { return window.matchMedia('(hover: hover) and (pointer: fine)').matches; }

/* ---------- organic blob path (small, local copy) ---------- */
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
  flip?: boolean;
}

function buildDividerSvg(def: DividerDef): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = `liquid-divider ${def.className}`;
  wrap.setAttribute('aria-hidden', 'true');
  const uid = `ld-${Math.random().toString(36).slice(2, 8)}`;
  wrap.innerHTML = `
    <svg class="liquid-divider__svg" viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}-g" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${def.accent || def.topColor}" stop-opacity="0.0" />
          <stop offset="50%" stop-color="${def.accent || def.topColor}" stop-opacity="0.55" />
          <stop offset="100%" stop-color="${def.accent || def.topColor}" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path class="liquid-divider__path liquid-divider__path--main" fill="${def.topColor}"></path>
      <path class="liquid-divider__path liquid-divider__path--rim" fill="none" stroke="url(#${uid}-g)" stroke-width="1.2" opacity="0.8"></path>
    </svg>`;
  return wrap;
}

function dividerPath(w: number, h: number, phase: number, wobble: number, flip: boolean): string {
  // A horizontal organic edge: top anchored, bottom edge wobbles.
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
  // build a closed shape covering the "top" color side
  let d = `M 0 0 L ${w.toFixed(1)} 0 L ${w.toFixed(1)} ${pts[pts.length - 1].y.toFixed(2)}`;
  for (let i = pts.length - 2; i >= 0; i--) {
    const p = pts[i];
    const next = pts[i + 1];
    const cx = (p.x + next.x) / 2;
    const cy = (p.y + next.y) / 2;
    d += ` Q ${next.x.toFixed(2)} ${next.y.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)}`;
  }
  d += ` L 0 ${pts[0].y.toFixed(2)} Z`;

  if (flip) {
    // mirror vertically
    return d; // keep simple; we use flip by swapping colors/order
  }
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
    {
      afterSelector: '.hero',
      className: 'liquid-divider--hero-to-star',
      topColor: '#252323',   // hero (dark)
      bottomColor: '#F2EBDD', // northstar (bone)
      accent: '#C99B42',
    },
    {
      afterSelector: '.northstar',
      className: 'liquid-divider--star-to-preview',
      topColor: '#F2EBDD',   // northstar (bone)
      bottomColor: '#252323', // home-preview (dark)
      accent: '#781F2B',
    },
    {
      afterSelector: '.home-journey',
      className: 'liquid-divider--journey-to-explore',
      topColor: '#35302E',   // home-journey (charcoal)
      bottomColor: '#F2EBDD', // home-explore (bone)
      accent: '#E7B83F',
    },
  ];

  const created: { wrap: HTMLElement; main: SVGPathElement; rim: SVGPathElement; phaseOffset: number }[] = [];

  defs.forEach((def, idx) => {
    const anchor = document.querySelector(def.afterSelector);
    if (!anchor || !anchor.parentNode) return;
    // avoid duplicates
    if (anchor.nextElementSibling?.classList.contains('liquid-divider')) return;
    const wrap = buildDividerSvg(def);
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    const main = wrap.querySelector<SVGPathElement>('.liquid-divider__path--main')!;
    const rim = wrap.querySelector<SVGPathElement>('.liquid-divider__path--rim')!;
    created.push({ wrap, main, rim, phaseOffset: idx * 1.3 });
  });

  if (created.length === 0) return;

  const render = (t: number) => {
    created.forEach((item, idx) => {
      const rect = item.wrap.getBoundingClientRect();
      const w = Math.max(320, rect.width || 1440);
      const h = Math.max(56, rect.height || 90);
      const phase = t * 0.00022 + item.phaseOffset;
      const wobble = 0.55 + 0.08 * Math.sin(t * 0.00018 + idx);
      item.main.setAttribute('d', dividerPath(w, h, phase, wobble, false));
      item.rim.setAttribute('d', rimPath(w, h, phase, wobble));
      const svg = item.wrap.querySelector('svg');
      if (svg) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    });
  };

  // initial paint
  render(0);

  if (reduced()) return; // static organic shape is enough

  // Animate only when any divider is visible
  let visibleCount = 0;
  let raf = 0;
  let last = 0;

  const tick = (now: number) => {
    if (visibleCount <= 0) { raf = 0; return; }
    if (now - last > 42) { // ~24fps, light
      render(now);
      last = now;
    }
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

/* ---------- 2. Ambient Liquid Background ---------- */
interface AmbientDef {
  sectionSelector: string;
  className: string;
  colors: [string, string];
  opacity?: number;
  size?: number;
}

function createAmbientBlob(def: AmbientDef): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = `liquid-ambient ${def.className}`;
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
    {
      sectionSelector: '.hero',
      className: 'liquid-ambient--hero',
      colors: ['rgba(231,184,63,0.28)', 'rgba(120,31,43,0.10)'],
    },
    {
      sectionSelector: '.contact',
      className: 'liquid-ambient--contact',
      colors: ['rgba(231,184,63,0.22)', 'rgba(242,235,221,0.06)'],
    },
    {
      sectionSelector: '.northstar',
      className: 'liquid-ambient--northstar',
      colors: ['rgba(229,57,53,0.18)', 'rgba(231,184,63,0.10)'],
    },
  ];

  const items: { wrap: HTMLElement; path: SVGPathElement; phase: number; speed: number; cx: number; cy: number; r: number }[] = [];

  defs.forEach((def, i) => {
    const section = document.querySelector<HTMLElement>(def.sectionSelector);
    if (!section) return;
    // Ensure the section can host absolutely positioned child
    const pos = window.getComputedStyle(section).position;
    if (pos === 'static') section.style.position = 'relative';
    const wrap = createAmbientBlob(def);
    section.appendChild(wrap);
    const path = wrap.querySelector<SVGPathElement>('.liquid-ambient__path')!;
    items.push({
      wrap, path,
      phase: i * 1.7,
      speed: 0.00018 + i * 0.00003,
      cx: 100, cy: 100, r: 72,
    });
  });

  if (items.length === 0) return;

  const render = (now: number) => {
    items.forEach((it) => {
      const wobble = 0.45 + 0.10 * Math.sin(now * 0.00025 + it.phase);
      const phase = now * it.speed + it.phase;
      const d = makeD(it.cx, it.cy, it.r, wobble, phase, 9, 1, 0.92);
      it.path.setAttribute('d', d);
      // very subtle drift via transform (GPU-friendly)
      const dx = Math.sin(now * 0.00012 + it.phase) * 10;
      const dy = Math.cos(now * 0.00010 + it.phase) * 8;
      const rot = Math.sin(now * 0.00007 + it.phase) * 6;
      (it.wrap as HTMLElement).style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    });
  };

  render(0);
  if (reduced()) return;

  let visible = 0;
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    if (visible <= 0) { raf = 0; return; }
    if (now - last > 48) { // ~20fps is enough for ambient
      render(now);
      last = now;
    }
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
    return;
  }
  const reduce = reduced();
  if (reduce) return;

  const duration = 1100;
  const start = performance.now() + delay;
  el.style.willChange = 'clip-path';
  el.style.opacity = '1';

  const tick = (now: number) => {
    const t = Math.max(0, now - start);
    const p = Math.min(1, t / duration);
    // easeOutCubic
    const e = 1 - Math.pow(1 - p, 3);
    // progress of wipe (0 -> 100%)
    const progress = e * 112; // overshoot a bit so wave clears
    // build a wavy right edge using polygon points
    const steps = 10;
    const wobble = (1 - e) * 10; // wave amplitude fades out
    let poly = 'polygon(0% 0%,';
    // top edge goes to right boundary at progress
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
      el.classList.add('is-liquid-visible');
    }
  };

  // initial hidden state
  el.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
  requestAnimationFrame(tick);
}

function initLiquidTextReveals(): void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('.northstar-motto-line'));
  if (targets.length === 0) return;

  if (reduced() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => { el.style.clipPath = ''; el.style.opacity = '1'; });
    return;
  }

  // Neutralize parent mask reveal so it doesn't double-mask the liquid wipe
  const mottoContainer = document.querySelector<HTMLElement>('.northstar-motto[data-reveal]');
  if (mottoContainer) {
    mottoContainer.removeAttribute('data-reveal');
    mottoContainer.style.clipPath = '';
    mottoContainer.style.opacity = '1';
    mottoContainer.classList.add('is-visible');
  }

  // Mark targets ready
  targets.forEach((el) => {
    el.setAttribute('data-liquid-reveal', '');
    el.classList.add('liquid-reveal-ready');
    el.style.clipPath = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      const idx = targets.indexOf(el);
      liquidWipeReveal(el, Math.max(0, idx) * 180);
    });
  }, { threshold: 0.25 });

  targets.forEach((el) => io.observe(el));

  // Safety fallback: never leave text hidden
  window.setTimeout(() => {
    targets.forEach((el) => {
      if (!el.classList.contains('is-liquid-visible')) {
        el.style.clipPath = '';
        el.style.opacity = '1';
      }
    });
  }, 3000);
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

function initLiquidImageMasks(): void {
  const visuals = Array.from(document.querySelectorAll<HTMLElement>('.about-visual'));
  if (visuals.length === 0) return;

  // Add sheen
  visuals.forEach((v) => {
    if (!v.querySelector('.about-visual__liquid-sheen')) {
      const sheen = document.createElement('span');
      sheen.className = 'about-visual__liquid-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      v.appendChild(sheen);
    }
  });

  if (reduced() || !('IntersectionObserver' in window)) {
    // let existing reveal/mask handle it
    visuals.forEach((v) => v.classList.add('is-liquid-visible'));
    return;
  }

  // Take over from the plain mask reveal: we'll use our own clip-path animation
  visuals.forEach((v) => {
    v.classList.add('liquid-mask-ready');
    v.removeAttribute('data-reveal'); // prevent conflict with reveal.ts
    v.style.opacity = '1';
    // start hidden as a small blob
    v.style.clipPath = blobClipPath(50, 60, 0, 0.5, 0);
  });

  const animateReveal = (el: HTMLElement) => {
    const duration = 1200;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      // radius grows from 0 to ~85% (enough to cover rect)
      const r = e * 88;
      // wobble lively early, settles
      const wobble = 0.55 * (1 - e * 0.65) + 0.08 * Math.sin(p * Math.PI);
      const phase = p * Math.PI * 1.4;
      // center drifts slightly upward as it reveals
      const cx = 45 + (50 - 45) * e;
      const cy = 62 - (62 - 50) * e;
      el.style.clipPath = blobClipPath(cx, cy, r, wobble, phase);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        // fully reveal with clean inset
        el.style.clipPath = 'inset(0% 0% 0% 0% round 2px)';
        // after a moment, remove clip-path so it doesn't create a stacking context issue
        window.setTimeout(() => { el.style.clipPath = ''; }, 150);
        el.classList.add('is-liquid-visible');
        el.style.willChange = 'auto';
      }
    };
    el.style.willChange = 'clip-path';
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      animateReveal(el);
    });
  }, { threshold: 0.2 });

  visuals.forEach((v) => io.observe(v));

  window.setTimeout(() => {
    visuals.forEach((v) => {
      if (!v.classList.contains('is-liquid-visible')) {
        v.style.clipPath = '';
        v.style.opacity = '1';
      }
    });
  }, 3000);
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

/* ---------- 6. Interactive Liquid Elements (pointer-reactive) ---------- */
function initHeroPointerLiquid(): void {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;
  if (reduced() || !canHover()) return;

  // Add a pointer-follow blob
  let blob = hero.querySelector<HTMLElement>('.hero-pointer-blob');
  if (!blob) {
    blob = document.createElement('div');
    blob.className = 'hero-pointer-blob';
    blob.setAttribute('aria-hidden', 'true');
    // append inside hero (positioned)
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
    targetX = e.clientX - r.left;
    targetY = e.clientY - r.top;
    // orb drifts opposite/softly
    const dx = (targetX / r.width - 0.5);
    const dy = (targetY / r.height - 0.5);
    orbTx = dx * 18;
    orbTy = dy * 14;
    if (!active) {
      active = true;
      hero.classList.add('liquid-pointer-active');
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const onLeave = () => {
    active = false;
    hero.classList.remove('liquid-pointer-active');
    orbTx = 0; orbTy = 0;
    // let it settle
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const tick = () => {
    // lerp blob toward pointer
    curX += (targetX - curX) * 0.10;
    curY += (targetY - curY) * 0.10;
    orbX += (orbTx - orbX) * 0.08;
    orbY += (orbTy - orbY) * 0.08;

    if (blob) {
      blob.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${active ? 1 : 0.85})`;
    }
    if (orb) {
      orb.style.setProperty('--lx', `${orbX.toFixed(2)}px`);
      orb.style.setProperty('--ly', `${orbY.toFixed(2)}px`);
    }

    const moving = active || Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5 || Math.abs(orbTx - orbX) > 0.2 || Math.abs(orbTy - orbY) > 0.2;
    if (moving) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  };

  hero.addEventListener('mousemove', onMove);
  hero.addEventListener('mouseleave', onLeave);
}

function initNorthStarPointerReaction(): void {
  const section = document.querySelector<HTMLElement>('.northstar');
  const star = section?.querySelector<HTMLElement>('.northstar-orbit__star');
  if (!section || !star) return;
  if (reduced() || !canHover()) return;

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

/* ---------- public init ---------- */
export function initLiquidMotion(): void {
  initSectionDividers();
  initAmbientLiquids();
  initLiquidTextReveals();
  initLiquidImageMasks();
  initLiquidButtonHovers();
  initHeroPointerLiquid();
  initNorthStarPointerReaction();
}
