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

mount();
safe('heroMotion', initHeroMotion);
safe('navigation', initNavigation);
safe('reveal', initReveal);
safe('scrollProgress', initScrollProgress);
safe('backToTop', initBackToTop);
safe('terminal', initTerminal);
safe('parallax', initParallax);
safe('magnetic', initMagnetic);
safe('customCursor', initCustomCursor);
