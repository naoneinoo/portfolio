import { prefersReducedMotion } from '../../lib/utils';

export function initAmbientParticles(): void {
  if (prefersReducedMotion()) return;
  if (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 900) {
    // keep light on small touch devices for perf
  }

  const existing = document.getElementById('ambient-particles');
  if (existing) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-particles';
  canvas.className = 'ambient-particles';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = 1, raf = 0;
  let particles: Array<{x:number;y:number;r:number;vx:number;vy:number;a:number;tw:number;ph:number;hue:number}> = [];
  let ripples: Array<{x:number;y:number;r:number;max:number;a:number;life:number}> = [];
  let mouseX = -9999, mouseY = -9999, pmx = -9999, pmy = -9999;
  let mvx = 0, mvy = 0;

  const palette = () => ['231,184,63','229,57,53','242,235,221','201,155,66','120,31,43'];
  const count = () => {
    const small = window.innerWidth < 700;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (small && coarse) return 14;
    if (small) return 22;
    if (coarse) return 24;
    return 38;
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const make = () => {
    const n = count();
    particles = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.03 - Math.random() * 0.22,
      a: 0.06 + Math.random() * 0.18,
      tw: 0.4 + Math.random() * 1.2,
      ph: Math.random() * Math.PI * 2,
      hue: i % palette().length,
    }));
  };

  const draw = (_t: number) => {
    ctx.clearRect(0, 0, w, h);
    const colors = palette();

    // soft motion trails are implicit via low-alpha dots + independent movement; we keep clear for perf.
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      // autonomous drift
      p.ph += 0.008 * p.tw;
      p.vx += Math.sin(p.ph * 0.7) * 0.002;
      p.vy += Math.cos(p.ph * 0.6) * 0.0015;
      p.x += p.vx;
      p.y += p.vy;

      // Directional cursor repulsion: pointer moving right pushes liquid left (opposite),
      // and proximity also pushes away from cursor position.
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const near = dist < 160 ? (160 - dist) / 160 : 0;
      if (near > 0) {
        const force = near * near * 0.55;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
        // opposite of cursor velocity (directional repulsion)
        p.x += (-mvx) * near * 0.04;
        p.y += (-mvy) * near * 0.04;
      }

      // gentle friction / bounds
      p.vx *= 0.995;
      p.vy *= 0.995;
      if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
      if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w; }
      if (p.x < -12) p.x = w + 12;
      if (p.x > w + 12) p.x = -12;

      const alpha = p.a + Math.sin(p.ph) * 0.04;
      const color = colors[p.hue % colors.length];
      // glow droplet
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},${Math.max(0.02, Math.min(0.32, alpha)).toFixed(3)})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      // tiny liquid tail when cursor is moving nearby
      const speed = Math.min(1, (Math.abs(mvx) + Math.abs(mvy)) / 30);
      if (dist < 180 && speed > 0.05) {
        const tailA = Math.max(0, Math.min(0.14, 0.02 + speed * 0.08 * (0.4 + near)));
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${color},${tailA.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.4, p.r * 0.35);
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - mvx * 0.8, p.y - mvy * 0.8);
        ctx.stroke();
      }
    }

    // Ripples (liquid ripple field)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 2.2 + (1 - rp.life) * 2.2;
      rp.life -= 0.012;
      rp.a = rp.life * 0.16;
      if (rp.life <= 0) { ripples.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.strokeStyle = `rgba(231,184,63,${Math.max(0, rp.a).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = `rgba(120,31,43,${Math.max(0, rp.a * 0.55).toFixed(3)})`;
      ctx.arc(rp.x, rp.y, rp.r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }

    // decay cursor velocity
    mvx *= 0.9;
    mvy *= 0.9;
    raf = requestAnimationFrame(draw);
  };

  function nearSafe(n: number) { return Math.max(0, Math.min(1, n)); }

  const onMove = (e: MouseEvent) => {
    if (pmx > -9000) { mvx = e.clientX - pmx; mvy = e.clientY - pmy; }
    pmx = mouseX = e.clientX;
    pmy = mouseY = e.clientY;
  };
  const onLeave = () => { mouseX = -9999; mouseY = -9999; pmx = pmy = -9999; mvx = mvy = 0; };
  const onDown = (e: MouseEvent) => {
    ripples.push({ x: e.clientX, y: e.clientY, r: 8, max: 140, a: 0.16, life: 1 });
    if (ripples.length > 8) ripples.shift();
  };

  const onVisibility = () => {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  };

  resize();
  make();
  raf = requestAnimationFrame(draw);
  window.addEventListener('resize', () => { resize(); make(); }, { passive: true });
  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('mouseleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
}
