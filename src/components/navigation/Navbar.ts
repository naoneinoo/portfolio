import { navItems } from '../../data/navigation';
import { profile } from '../../data/profile';

export function renderNavbar(): string {
  const links = navItems.map((item) => `
    <li>
      <a class="nav-link" href="${item.href}" data-nav-link>
        <span class="nav-link-index">${item.index}</span>
        <span class="nav-link-label">${item.label}</span>
      </a>
    </li>`).join('');

  return `
  <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
  <header class="site-header" id="site-header-bar">
    <div class="nav container">
      <a class="nav-brand" href="#top" aria-label="${profile.name} — home">
        <span class="nav-brand-mark" aria-hidden="true">DS</span>
        <span class="nav-brand-name">${profile.handle}</span>
      </a>

      <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-controls="navMenu" aria-expanded="false">
        <span class="nav-toggle-line"></span>
        <span class="nav-toggle-line"></span>
      </button>

      <nav class="nav-menu" id="navMenu" aria-label="Primary navigation">
        <ul class="nav-list">${links}</ul>
        <div class="nav-menu-meta">
          <span class="meta">${profile.location}</span>
          <span class="meta">${profile.role}</span>
        </div>
      </nav>
    </div>
  </header>`;
}

export function initNavigation(): void {
  const toggle = document.getElementById('navToggle') as HTMLButtonElement | null;
  const menu = document.getElementById('navMenu');
  const header = document.getElementById('site-header-bar');
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!open);
  });

  links.forEach((link) => {
    link.addEventListener('click', () => {
      setOpen(false);
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close when clicking outside on mobile
  document.addEventListener('click', (e) => {
    const target = e.target as Node;
    if (toggle.getAttribute('aria-expanded') === 'true' && !menu.contains(target) && !toggle.contains(target)) {
      setOpen(false);
    }
  });

  // Header compact on scroll
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active section
  const sectionIds = links.map((a) => a.getAttribute('href')?.replace('#', '')).filter(Boolean) as string[];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

  const setActive = (id: string) => {
    links.forEach((a) => {
      const match = a.getAttribute('href') === `#${id}`;
      a.classList.toggle('is-active', match);
      if (match) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive((entry.target as HTMLElement).id);
      });
    }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
    sections.forEach((s) => io.observe(s));
  }
}
