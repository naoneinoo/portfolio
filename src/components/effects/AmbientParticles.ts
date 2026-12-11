import { prefersReducedMotion } from '../../lib/utils';

export function initAmbientParticles(): void {
  if (prefersReducedMotion()) return;
  if (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 900) {
    // still allow a few on tablets? skip on small touch devices for perf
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
  let particles: Array<{x:number;y:number;r:number;vx:number;vy:number;a:number;tw:number;ph:number}> = [];
  let mouseX = -9999, mouseY = -9999;

  const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';
  const palette = () => isLight()
    ? ['67,139,117','119,139,99','164,119,80','71,126,120']
    : ['66,165,138','89,169,154','117,139,99','195,154,112'];
  const count = () => {
    const small = window.innerWidth < 700;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (small && coarse) return 18;
    if (small) return 26;
    if (coarse) return 28;
    return 42;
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
    particles = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.05 - Math.random() * 0.18,
      a: 0.08 + Math.random() * 0.22,
      tw: 0.4 + Math.random() * 1.2,
      ph: Math.random() * Math.PI * 2,
    }));
  };

  const draw = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    const colors = palette();
    for (let i=0;i<particles.length;i++) { const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.ph += 0.008 * p.tw;
      // gentle mouse repel
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx*dx + dy*dy) || 1;
      if (dist < 120) {
        const force = (120 - dist) / 120 * 0.35;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.y > h + 10) { p.y = -10; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      const alpha = p.a + Math.sin(p.ph) * 0.05;
      ctx.beginPath();
      const color = colors[i % colors.length];
      ctx.fillStyle = `rgba(${color},${Math.max(0.02, Math.min(0.35, alpha)).toFixed(3)})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };

  const onMove = (e: MouseEvent) => { mouseX = e.clientX; mouseY = e.clientY; };
  const onLeave = () => { mouseX = -9999; mouseY = -9999; };

  const onVisibility = () => {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  };

  resize();
  make();
  raf = requestAnimationFrame(draw);
  window.addEventListener('resize', () => { resize(); make(); }, { passive: true });
  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('mouseleave', onLeave);
  document.addEventListener('visibilitychange', onVisibility);
}
