export type Theme = 'dark' | 'light';

const KEY = 'portfolio-theme';

export function getStoredTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {}
  return 'dark';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#F2EEE5' : '#171717');
}

export function setTheme(theme: Theme): void {
  applyTheme(theme);
  try { localStorage.setItem(KEY, theme); } catch {}
  syncThemeToggle(theme);
}

function spawnThemeParticles(target: Theme): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const btn = document.getElementById('themeToggle');
  const rect = btn?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
  const y = rect ? rect.top + rect.height / 2 : 36;

  const canvas = document.createElement('canvas');
  canvas.className = 'theme-particles';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  const colors = target === 'light'
    ? ['#B69A59', '#782B35', '#F2EEE5', '#D8D2C8', '#FAF9F6']
    : ['#782B35', '#B69A59', '#242321', '#F2EEE5', '#77775F'];

  const particles = Array.from({ length: 36 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 4.5;
    return {
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (1 + Math.random() * 2),
      r: 1.5 + Math.random() * 3.5,
      life: 1,
      decay: 0.012 + Math.random() * 0.016,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });

  let raf = 0;
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life -= p.decay;
      if (p.life <= 0) continue;
      alive++;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (alive > 0) { raf = requestAnimationFrame(tick); }
    else { cancelAnimationFrame(raf); canvas.remove(); }
  };
  raf = requestAnimationFrame(tick);
}

export function toggleTheme(): void {
  const current = (document.documentElement.getAttribute('data-theme') as Theme) || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  try { spawnThemeParticles(next); } catch {}
  setTheme(next);
}

export function syncThemeToggle(theme?: Theme): void {
  const t = theme || ((document.documentElement.getAttribute('data-theme') as Theme) || 'dark');
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const isDark = t === 'dark';
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  btn.setAttribute('aria-pressed', String(!isDark));
  btn.setAttribute('title', isDark ? 'Light mode' : 'Dark mode');
  const icon = btn.querySelector('.theme-icon');
  const text = btn.querySelector('.theme-text');
  if (icon) icon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
  if (text) text.textContent = isDark ? 'LIGHT' : 'DARK';
}

export function initTheme(): void {
  const t = (document.documentElement.getAttribute('data-theme') as Theme) || getStoredTheme();
  applyTheme(t);
  syncThemeToggle(t);
  const btn = document.getElementById('themeToggle') as any;
  if (btn && !btn.__boundTheme) {
    btn.__boundTheme = true;
    btn.addEventListener('click', toggleTheme);
  }
}

const SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.22 4.22l1.77 1.77M17.01 17.01l1.77 1.77M2 12h2.5M19.5 12H22M4.22 19.78l1.77-1.77M17.01 6.99l1.77-1.77"/></svg>';
const MOON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.79Z"/></svg>';
