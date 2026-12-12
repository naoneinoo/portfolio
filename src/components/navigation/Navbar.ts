import { profile } from '../../data/profile';
import { t } from '../../i18n';

export function renderNavbar(currentPage: string = 'home'): string {
  const tr = t();
  const navItems = [
    { label: tr.nav.home, href: './index.html', page: 'home', index: '00' },
    { label: tr.nav.about, href: './about.html', page: 'about', index: '01' },
    { label: tr.nav.projects, href: './projects.html', page: 'projects', index: '02' },
    { label: tr.nav.skills, href: './skills.html', page: 'skills', index: '03' },
    { label: tr.nav.journey, href: './journey.html', page: 'journey', index: '04' },
    { label: tr.nav.workbench, href: './workbench.html', page: 'workbench', index: '05' },
    { label: tr.nav.contact, href: './contact.html', page: 'contact', index: '06' },
  ];

  const links = navItems.map((item) => {
    const active = item.page === currentPage;
    return `
    <li>
      <a class="nav-link${active ? ' is-active' : ''}" href="${item.href}" data-nav-link data-page-link="${item.page}"${active ? ' aria-current="page"' : ''}>
        <span class="nav-link-index">${item.index}</span>
        <span class="nav-link-label">${item.label}</span>
      </a>
    </li>`;
  }).join('');

  return `
  <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
  <header class="site-header" id="site-header-bar">
    <div class="nav container">
      <a class="nav-brand" href="./index.html" data-page-link="home" aria-label="${tr.nav.homeAria}">
        <span class="nav-brand-mark" aria-hidden="true">AH</span>
        <span class="nav-brand-name">${profile.handle}</span>
      </a>

      <div class="nav-controls">
        <button class="nav-control-btn" id="langToggle" type="button" aria-label="${tr.controls.langLabel}" title="Switch language">
          <span class="nav-control-prefix" aria-hidden="true">/</span>
          <span class="lang-toggle-label">ID</span>
        </button>
        <button class="nav-control-btn nav-control-btn--theme" id="themeToggle" type="button" aria-label="Switch to light mode" aria-pressed="false" title="Light mode">
          <span class="theme-icon" aria-hidden="true"></span>
          <span class="theme-text">LIGHT</span>
        </button>
        <button class="nav-toggle" id="navToggle" aria-label="${tr.nav.menuOpen}" aria-controls="navMenu" aria-expanded="false">
          <span class="nav-toggle-line"></span>
          <span class="nav-toggle-line"></span>
        </button>
      </div>

      <nav class="nav-menu" id="navMenu" aria-label="${tr.nav.primaryNav}">
        <ul class="nav-list">${links}</ul>
        <div class="nav-menu-meta">
          <span class="meta">${profile.location}</span>
          <span class="meta">${tr.hero.role}</span>
        </div>
      </nav>
    </div>
  </header>`;
}

let navGlobalsBound = false;

export function initNavigation(): void {
  const toggle = document.getElementById('navToggle') as HTMLButtonElement | null;
  const menu = document.getElementById('navMenu');
  const header = document.getElementById('site-header-bar');
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    const tr = t();
    toggle.setAttribute('aria-label', open ? tr.nav.menuClose : tr.nav.menuOpen);
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  };

  if (!(toggle as any).__boundNav) {
    (toggle as any).__boundNav = true;
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });
  }

  links.forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  if (!navGlobalsBound) {
    navGlobalsBound = true;
    document.addEventListener('keydown', (e) => {
      const tgl = document.getElementById('navToggle') as HTMLButtonElement | null;
      const mn = document.getElementById('navMenu');
      if (!tgl || !mn) return;
      if (e.key === 'Escape' && tgl.getAttribute('aria-expanded') === 'true') {
        tgl.setAttribute('aria-expanded', 'false');
        const tr = t();
        tgl.setAttribute('aria-label', tr.nav.menuOpen);
        mn.classList.remove('is-open');
        document.body.classList.remove('nav-open');
        tgl.focus();
      }
    });

    document.addEventListener('click', (e) => {
      const tgl = document.getElementById('navToggle') as HTMLButtonElement | null;
      const mn = document.getElementById('navMenu');
      if (!tgl || !mn) return;
      const target = e.target as Node;
      if (tgl.getAttribute('aria-expanded') === 'true' && !mn.contains(target) && !tgl.contains(target)) {
        tgl.setAttribute('aria-expanded', 'false');
        const tr = t();
        tgl.setAttribute('aria-label', tr.nav.menuOpen);
        mn.classList.remove('is-open');
        document.body.classList.remove('nav-open');
      }
    });

    window.addEventListener('scroll', () => {
      const hdr = document.getElementById('site-header-bar');
      if (!hdr) return;
      hdr.classList.toggle('is-scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // Always sync header state on (re)init
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);

  // Page-based nav: active state is rendered server-side in markup.
  // Only run section observer for hash links (legacy/same-page).
  const hashLinks = links.filter((a) => (a.getAttribute('href') || '').startsWith('#'));
  if (hashLinks.length > 0) {
    const sectionIds = hashLinks.map((a) => a.getAttribute('href')?.replace('#', '')).filter(Boolean) as string[];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const setActive = (id: string) => {
      hashLinks.forEach((a) => {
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
}
