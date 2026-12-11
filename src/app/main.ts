import '../styles/main.css';

import { renderNavbar, initNavigation } from '../components/navigation/Navbar';
import { renderFooter } from '../sections/Footer/Footer';
import { renderHero } from '../sections/Hero/Hero';
import { renderAbout } from '../sections/About/About';
import { renderProjects } from '../sections/Projects/Projects';
import { renderSkills } from '../sections/Skills/Skills';
import { renderJourney } from '../sections/Journey/Journey';
import { renderWorkbench } from '../sections/Workbench/Workbench';
import { renderContact } from '../sections/Contact/Contact';
import { initReveal } from '../animations/reveal';
import { initScrollProgress } from '../components/effects/ScrollProgress';
import { initBackToTop } from '../components/ui/BackToTop';
import { initTerminal } from '../sections/Workbench/terminal';
import { initHeroMotion } from '../animations/heroMotion';
import { initParallax } from '../animations/parallax';
import { initMagnetic } from '../animations/magnetic';
import { initCustomCursor } from '../components/effects/CustomCursor';
import { initI18n, onLangChange, initLangToggle, t } from '../i18n';
import { initTheme } from '../theme';

function mount(): void {
  const header = document.getElementById('site-header');
  const app = document.getElementById('app');
  const footer = document.getElementById('site-footer');

  if (header) header.innerHTML = renderNavbar();
  if (app) {
    app.innerHTML = [
      renderHero(),
      renderAbout(),
      renderProjects(),
      renderSkills(),
      renderJourney(),
      renderWorkbench(),
      renderContact(),
    ].join('\n');
  }
  if (footer) footer.innerHTML = renderFooter();
}

function safe(name: string, fn: () => void): void {
  try { fn(); } catch (err) { console.error(`[init:${name}]`, err); }
}

function initAll(): void {
  safe('theme', initTheme);
  safe('langToggle', initLangToggle);
  safe('heroMotion', initHeroMotion);
  safe('navigation', initNavigation);
  safe('reveal', initReveal);
  safe('scrollProgress', initScrollProgress);
  safe('backToTop', initBackToTop);
  safe('terminal', initTerminal);
  safe('parallax', initParallax);
  safe('magnetic', initMagnetic);
}

function rerenderForLang(): void {
  const y = window.scrollY;
  mount();
  initAll();
  // restore scroll position to avoid jump
  window.scrollTo({ top: y, behavior: 'auto' });
}

initI18n();
mount();
initAll();
safe('customCursor', initCustomCursor); // once

onLangChange(() => {
  rerenderForLang();
});

function syncStaticText(): void {
  const tr = t();
  document.title = tr.meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', tr.meta.description);
  const skip = document.querySelector('.skip-link');
  if (skip) skip.textContent = tr.skip;
}
// set initial meta for default lang
syncStaticText();
onLangChange(syncStaticText);
