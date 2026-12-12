export type Theme = 'dark' | 'light';

export function initTheme(): void {
  document.documentElement.setAttribute('data-theme', 'dark');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#252323');
}
