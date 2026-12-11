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
  if (meta) meta.setAttribute('content', theme === 'light' ? '#F0F0E8' : '#080B0A');
}

export function setTheme(theme: Theme): void {
  applyTheme(theme);
  try { localStorage.setItem(KEY, theme); } catch {}
  syncThemeToggle(theme);
}

export function toggleTheme(): void {
  const current = (document.documentElement.getAttribute('data-theme') as Theme) || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
}

export function syncThemeToggle(theme?: Theme): void {
  const t = theme || ((document.documentElement.getAttribute('data-theme') as Theme) || 'dark');
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const isDark = t === 'dark';
  btn.setAttribute('aria-label', isDark ? 'Switch to day mode' : 'Switch to night mode');
  btn.setAttribute('aria-pressed', String(!isDark));
  btn.setAttribute('title', isDark ? 'Day mode' : 'Night mode');
  const icon = btn.querySelector('.theme-icon');
  const text = btn.querySelector('.theme-text');
  if (icon) icon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
  if (text) text.textContent = isDark ? 'DAY' : 'NIGHT';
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
