export function initScrollProgress(): void {
  const bar = document.getElementById('scroll-progress') as HTMLElement | null;
  if (!bar) return;
  if ((bar as any).__bound) { 
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = `${max > 0 ? (h.scrollTop / max) * 100 : 0}%`;
    return;
  }
  (bar as any).__bound = true;
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}
